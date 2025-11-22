const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const ConfigManager = require('./managers/ConfigManager');
const ProfileManager = require('./managers/ProfileManager');
const ModManager = require('./managers/ModManager');

let mainWindow;
let configManager;
let profileManager;
let modManager;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png'),
    backgroundColor: '#1e1e1e',
    show: false,
    autoHideMenuBar: true
  });

  mainWindow.loadFile(path.join(__dirname, '../ui/index.html'));
  
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  // Initialize managers
  configManager = new ConfigManager();
  profileManager = new ProfileManager();
  modManager = new ModManager(configManager, profileManager);

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers

// Config handlers
ipcMain.handle('config:get', async () => {
  return configManager.getConfig();
});

ipcMain.handle('config:setGamePath', async (event, gamePath) => {
  return configManager.setGamePath(gamePath);
});

ipcMain.handle('config:selectGamePath', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select 7 Days to Die Installation Directory'
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

// Profile handlers
ipcMain.handle('profile:getAll', async () => {
  return profileManager.getAllProfiles();
});

ipcMain.handle('profile:create', async (event, profileData) => {
  return profileManager.createProfile(profileData);
});

ipcMain.handle('profile:update', async (event, profileId, profileData) => {
  return profileManager.updateProfile(profileId, profileData);
});

ipcMain.handle('profile:delete', async (event, profileId) => {
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    buttons: ['Cancel', 'Delete'],
    defaultId: 0,
    title: 'Confirm Delete',
    message: 'Are you sure you want to delete this profile?',
    detail: 'This will remove the profile and all staged mods. Applied mods will remain in the game directory.'
  });
  
  if (result.response === 1) {
    return profileManager.deleteProfile(profileId);
  }
  return { success: false, message: 'Cancelled' };
});

ipcMain.handle('profile:get', async (event, profileId) => {
  return profileManager.getProfile(profileId);
});

// Version group handlers
ipcMain.handle('profile:addVersionGroup', async (event, profileId, version) => {
  return profileManager.addVersionGroup(profileId, version);
});

ipcMain.handle('profile:updateVersionGroup', async (event, profileId, versionGroupId, version) => {
  return profileManager.updateVersionGroup(profileId, versionGroupId, version);
});

ipcMain.handle('profile:deleteVersionGroup', async (event, profileId, versionGroupId) => {
  return profileManager.deleteVersionGroup(profileId, versionGroupId);
});

ipcMain.handle('profile:getStagingDirectory', async (event, profileId, versionGroupId) => {
  return profileManager.getStagingDirectory(profileId, versionGroupId);
});

ipcMain.handle('profile:getProfileDirectory', async (event, profileId) => {
  return profileManager.getProfileDirectory(profileId);
});

ipcMain.handle('profile:openProfileDirectory', async (event, profileId) => {
  const profileDir = profileManager.getProfileDirectory(profileId);
  shell.openPath(profileDir);
});

// Mod handlers
ipcMain.handle('mod:apply', async (event, profileId, versionGroupId) => {
  try {
    const result = await modManager.applyMods(profileId, versionGroupId);
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('mod:restore', async (event, profileId, versionGroupId) => {
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'question',
    buttons: ['Cancel', 'Restore'],
    defaultId: 0,
    title: 'Confirm Restore',
    message: 'Restore original mods?',
    detail: 'This will remove all custom mods and restore the original game files for this version.'
  });
  
  if (result.response === 1) {
    try {
      const restoreResult = await modManager.restoreOriginalMods(profileId, versionGroupId);
      return restoreResult;
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
  return { success: false, message: 'Cancelled' };
});

ipcMain.handle('mod:getStagedMods', async (event, profileId, versionGroupId) => {
  return modManager.getStagedMods(profileId, versionGroupId);
});

ipcMain.handle('mod:openStagingDirectory', async (event, profileId, versionGroupId) => {
  const stagingDir = modManager.getStagingDirectory(profileId, versionGroupId);
  shell.openPath(stagingDir);
});

ipcMain.handle('mod:removeModFromStaging', async (event, profileId, versionGroupId, modName) => {
  return await modManager.removeModFromStaging(profileId, versionGroupId, modName);
});

ipcMain.handle('mod:addModToStaging', async (event, profileId, versionGroupId, type) => {
  const dialogOptions = {
    title: type === 'folder' ? 'Add Mod Folder to Staging' : 'Add Archive to Staging',
    properties: type === 'folder' ? ['openDirectory', 'multiSelections'] : ['openFile', 'multiSelections']
  };
  
  if (type === 'file') {
    dialogOptions.filters = [
      { name: 'Mod Archives', extensions: ['zip', 'rar', '7z'] },
      { name: 'All Files', extensions: ['*'] }
    ];
  }
  
  const result = await dialog.showOpenDialog(mainWindow, dialogOptions);
  
  if (result.canceled || result.filePaths.length === 0) {
    return { success: false, error: 'Cancelled' };
  }
  
  // Handle multiple selections
  const results = [];
  for (const filePath of result.filePaths) {
    const addResult = await modManager.addModToStaging(profileId, versionGroupId, filePath);
    if (addResult.success) {
      results.push(addResult.fileName);
    }
  }
  
  if (results.length > 0) {
    return { success: true, fileName: results.join(', ') };
  }
  
  return { success: false, error: 'No files were added' };
});

ipcMain.handle('mod:getAppliedStatus', async (event, profileId) => {
  return modManager.getAppliedStatus(profileId);
});

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  dialog.showErrorBox('Application Error', error.message);
});
