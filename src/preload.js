const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Config API
  config: {
    get: () => ipcRenderer.invoke('config:get'),
    setGamePath: (gamePath) => ipcRenderer.invoke('config:setGamePath', gamePath),
    selectGamePath: () => ipcRenderer.invoke('config:selectGamePath')
  },
  
  // Profile API
  profile: {
    getAll: () => ipcRenderer.invoke('profile:getAll'),
    create: (profileData) => ipcRenderer.invoke('profile:create', profileData),
    update: (profileId, profileData) => ipcRenderer.invoke('profile:update', profileId, profileData),
    delete: (profileId) => ipcRenderer.invoke('profile:delete', profileId),
    get: (profileId) => ipcRenderer.invoke('profile:get', profileId),
    addVersionGroup: (profileId, version) => ipcRenderer.invoke('profile:addVersionGroup', profileId, version),
    updateVersionGroup: (profileId, versionGroupId, version) => ipcRenderer.invoke('profile:updateVersionGroup', profileId, versionGroupId, version),
    deleteVersionGroup: (profileId, versionGroupId) => ipcRenderer.invoke('profile:deleteVersionGroup', profileId, versionGroupId),
    getStagingDirectory: (profileId, versionGroupId) => ipcRenderer.invoke('profile:getStagingDirectory', profileId, versionGroupId),
    getProfileDirectory: (profileId) => ipcRenderer.invoke('profile:getProfileDirectory', profileId),
    openProfileDirectory: (profileId) => ipcRenderer.invoke('profile:openProfileDirectory', profileId)
  },
  
  // Mod API
  mod: {
    apply: (profileId, versionGroupId) => ipcRenderer.invoke('mod:apply', profileId, versionGroupId),
    restore: (profileId, versionGroupId) => ipcRenderer.invoke('mod:restore', profileId, versionGroupId),
    getStagedMods: (profileId, versionGroupId) => ipcRenderer.invoke('mod:getStagedMods', profileId, versionGroupId),
    openStagingDirectory: (profileId, versionGroupId) => ipcRenderer.invoke('mod:openStagingDirectory', profileId, versionGroupId),
    addModToStaging: (profileId, versionGroupId, type) => ipcRenderer.invoke('mod:addModToStaging', profileId, versionGroupId, type),
    removeModFromStaging: (profileId, versionGroupId, modName) => ipcRenderer.invoke('mod:removeModFromStaging', profileId, versionGroupId, modName),
    getAppliedStatus: (profileId) => ipcRenderer.invoke('mod:getAppliedStatus', profileId)
  }
});
