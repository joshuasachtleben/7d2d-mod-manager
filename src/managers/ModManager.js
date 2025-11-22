const fs = require('fs-extra');
const path = require('path');
const extract = require('extract-zip');

class ModManager {
  constructor(configManager, profileManager) {
    this.configManager = configManager;
    this.profileManager = profileManager;
  }

  async parseModInfo(modPath) {
    const modInfoPath = path.join(modPath, 'ModInfo.xml');
    
    if (!fs.existsSync(modInfoPath)) {
      return null;
    }

    try {
      const xmlContent = await fs.readFile(modInfoPath, 'utf-8');
      
      // Parse XML with value attributes (e.g., <DisplayName value="Name" />)
      const displayNameMatch = xmlContent.match(/<DisplayName[^>]*value\s*=\s*["']([^"']+)["']/i) || 
                              xmlContent.match(/<DisplayName[^>]*>([^<]+)<\/DisplayName>/i) ||
                              xmlContent.match(/<Name[^>]*value\s*=\s*["']([^"']+)["']/i) ||
                              xmlContent.match(/<Name[^>]*>([^<]+)<\/Name>/i);
      const authorMatch = xmlContent.match(/<Author[^>]*value\s*=\s*["']([^"']+)["']/i) ||
                         xmlContent.match(/<Author[^>]*>([^<]+)<\/Author>/i);
      const descriptionMatch = xmlContent.match(/<Description[^>]*value\s*=\s*["']([^"']+)["']/i) ||
                              xmlContent.match(/<Description[^>]*>([^<]+)<\/Description>/i);
      const versionMatch = xmlContent.match(/<Version[^>]*value\s*=\s*["']([^"']+)["']/i) ||
                          xmlContent.match(/<Version[^>]*>([^<]+)<\/Version>/i);

      return {
        displayName: displayNameMatch ? displayNameMatch[1].trim() : null,
        author: authorMatch ? authorMatch[1].trim() : null,
        description: descriptionMatch ? descriptionMatch[1].trim() : null,
        version: versionMatch ? versionMatch[1].trim() : null
      };
    } catch (error) {
      console.error('Error parsing ModInfo.xml:', error);
      return null;
    }
  }

  getStagingDirectory(profileId, versionGroupId) {
    return this.profileManager.getStagingDirectory(profileId, versionGroupId);
  }

  getBackupDirectory(profileId, versionGroupId) {
    return this.profileManager.getBackupDirectory(profileId, versionGroupId);
  }

  async getStagedMods(profileId, versionGroupId) {
    const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
    
    if (!fs.existsSync(stagingDir)) {
      return { mods: [], zipFiles: [] };
    }

    try {
      const items = await fs.readdir(stagingDir);
      const mods = [];
      const zipFiles = [];

      for (const item of items) {
        const itemPath = path.join(stagingDir, item);
        const stats = await fs.stat(itemPath);

        if (stats.isDirectory()) {
          const modInfo = await this.parseModInfo(itemPath);
          mods.push({
            name: item,
            type: 'directory',
            path: itemPath,
            displayName: modInfo?.displayName || item,
            author: modInfo?.author || null,
            description: modInfo?.description || null,
            version: modInfo?.version || null
          });
        } else if (path.extname(item).toLowerCase() === '.zip') {
          zipFiles.push({
            name: item,
            type: 'zip',
            path: itemPath,
            size: stats.size
          });
        }
      }

      return { mods, zipFiles };
    } catch (error) {
      console.error('Error getting staged mods:', error);
      return { mods: [], zipFiles: [], error: error.message };
    }
  }

  async addModToStaging(profileId, versionGroupId, sourcePath) {
    try {
      const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
      fs.ensureDirSync(stagingDir);
      
      const fileName = path.basename(sourcePath);
      const fileExt = path.extname(sourcePath).toLowerCase();
      const isArchive = ['.zip', '.rar', '.7z'].includes(fileExt);
      
      const stats = await fs.stat(sourcePath);
      
      if (stats.isDirectory()) {
        // Copy directory
        const baseFileName = fileName;
        const destPath = path.join(stagingDir, baseFileName);
        
        if (fs.existsSync(destPath)) {
          return { success: false, error: `${baseFileName} already exists in staging` };
        }
        
        await fs.copy(sourcePath, destPath);
        return { success: true, fileName: baseFileName };
      } else if (fileExt === '.zip') {
        // Extract ZIP archive to a temporary location first
        const tempDir = path.join(stagingDir, `.temp_${Date.now()}`);
        await fs.ensureDir(tempDir);
        await extract(sourcePath, { dir: path.resolve(tempDir) });
        
        // Check if archive contains a single root directory (expected structure)
        const extractedItems = await fs.readdir(tempDir);
        
        if (extractedItems.length === 1) {
          const rootDir = extractedItems[0];
          const rootPath = path.join(tempDir, rootDir);
          const rootStat = await fs.stat(rootPath);
          
          if (rootStat.isDirectory()) {
            // Archive has proper structure with root folder
            const destPath = path.join(stagingDir, rootDir);
            
            if (fs.existsSync(destPath)) {
              await fs.remove(tempDir);
              return { success: false, error: `${rootDir} already exists in staging` };
            }
            
            // Move the root directory to staging
            await fs.move(rootPath, destPath);
            await fs.remove(tempDir);
            return { success: true, fileName: rootDir };
          }
        }
        
        // Archive doesn't have proper structure, use archive name as folder
        const baseFileName = path.basename(sourcePath, fileExt);
        const destPath = path.join(stagingDir, baseFileName);
        
        if (fs.existsSync(destPath)) {
          await fs.remove(tempDir);
          return { success: false, error: `${baseFileName} already exists in staging` };
        }
        
        await fs.move(tempDir, destPath);
        return { success: true, fileName: baseFileName };
      } else if (isArchive) {
        // For RAR and 7Z, we need to copy as-is for now
        return { success: false, error: `${fileExt.toUpperCase()} extraction not yet supported. Please extract manually and use "+ Add Folder" instead.` };
      } else {
        // Copy other files as-is
        const destPath = path.join(stagingDir, fileName);
        
        if (fs.existsSync(destPath)) {
          return { success: false, error: `${fileName} already exists in staging` };
        }
        
        await fs.copyFile(sourcePath, destPath);
        return { success: true, fileName };
      }
    } catch (error) {
      console.error('Error adding mod to staging:', error);
      return { success: false, error: error.message };
    }
  }

  async removeModFromStaging(profileId, versionGroupId, modName) {
    try {
      const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
      const modPath = path.join(stagingDir, modName);
      
      if (!fs.existsSync(modPath)) {
        return { success: false, error: `${modName} not found in staging` };
      }
      
      await fs.remove(modPath);
      return { success: true };
    } catch (error) {
      console.error('Error removing mod from staging:', error);
      return { success: false, error: error.message };
    }
  }

  async applyMods(profileId, versionGroupId) {
    const profile = this.profileManager.getProfile(profileId);
    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const config = this.configManager.getConfig();
    if (!config.gamePath) {
      return { success: false, error: 'Game path not configured' };
    }

    const gameModsPath = this.configManager.getGameModsPath();
    const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
    const backupDir = this.getBackupDirectory(profileId, versionGroupId);

    try {
      // Extract any ZIP files first
      await this.extractZipFiles(profileId, versionGroupId);

      // Get staged mods
      const { mods } = await this.getStagedMods(profileId, versionGroupId);
      
      if (mods.length === 0) {
        return { success: false, error: 'No mods found in staging directory' };
      }

      // Backup original mods if not already backed up
      if (!fs.existsSync(backupDir) || (await fs.readdir(backupDir)).length === 0) {
        await this.backupOriginalMods(profileId, versionGroupId, gameModsPath, mods);
      }

      // Apply each mod
      let appliedCount = 0;
      for (const mod of mods) {
        const sourcePath = mod.path;
        const destPath = path.join(gameModsPath, mod.name);

        // Remove existing mod if present
        if (fs.existsSync(destPath)) {
          await fs.remove(destPath);
        }

        // Copy mod to game directory
        await fs.copy(sourcePath, destPath);
        appliedCount++;
      }

      // Update version group status
      this.profileManager.setModsApplied(profileId, versionGroupId, true);

      return { 
        success: true, 
        message: `Successfully applied ${appliedCount} mod(s)`,
        appliedCount 
      };
    } catch (error) {
      console.error('Error applying mods:', error);
      return { success: false, error: error.message };
    }
  }

  async extractZipFiles(profileId, versionGroupId) {
    const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
    const items = await fs.readdir(stagingDir);

    for (const item of items) {
      if (path.extname(item).toLowerCase() === '.zip') {
        const zipPath = path.join(stagingDir, item);
        const extractPath = path.join(stagingDir, path.basename(item, '.zip'));

        try {
          // Check if already extracted
          if (fs.existsSync(extractPath)) {
            continue;
          }

          // Extract ZIP
          await extract(zipPath, { dir: extractPath });
          
          // Check if the ZIP contains a single root folder with the actual mod
          const extractedItems = await fs.readdir(extractPath);
          if (extractedItems.length === 1) {
            const innerPath = path.join(extractPath, extractedItems[0]);
            const stats = await fs.stat(innerPath);
            
            if (stats.isDirectory()) {
              // Move contents up one level
              const tempPath = path.join(stagingDir, '_temp_' + Date.now());
              await fs.move(innerPath, tempPath);
              await fs.remove(extractPath);
              await fs.move(tempPath, extractPath);
            }
          }

          // Optionally remove ZIP after extraction
          // await fs.remove(zipPath);
        } catch (error) {
          console.error(`Error extracting ${item}:`, error);
        }
      }
    }
  }

  async backupOriginalMods(profileId, versionGroupId, gameModsPath, modsToBackup) {
    const backupDir = this.getBackupDirectory(profileId, versionGroupId);
    await fs.ensureDir(backupDir);

    for (const mod of modsToBackup) {
      const gameModPath = path.join(gameModsPath, mod.name);
      
      // Only backup if the mod exists in the game directory
      if (fs.existsSync(gameModPath)) {
        const backupPath = path.join(backupDir, mod.name);
        await fs.copy(gameModPath, backupPath);
      }
    }
  }

  async restoreOriginalMods(profileId, versionGroupId) {
    const profile = this.profileManager.getProfile(profileId);
    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const config = this.configManager.getConfig();
    if (!config.gamePath) {
      return { success: false, error: 'Game path not configured' };
    }

    const gameModsPath = this.configManager.getGameModsPath();
    const backupDir = this.getBackupDirectory(profileId, versionGroupId);

    if (!fs.existsSync(backupDir)) {
      return { success: false, error: 'No backup found for this profile' };
    }

    try {
      const { mods } = await this.getStagedMods(profileId, versionGroupId);
      
      // Remove custom mods from game directory
      for (const mod of mods) {
        const gameModPath = path.join(gameModsPath, mod.name);
        if (fs.existsSync(gameModPath)) {
          await fs.remove(gameModPath);
        }
      }

      // Restore backed up mods
      const backedUpMods = await fs.readdir(backupDir);
      let restoredCount = 0;

      for (const modName of backedUpMods) {
        const backupPath = path.join(backupDir, modName);
        const destPath = path.join(gameModsPath, modName);

        await fs.copy(backupPath, destPath);
        restoredCount++;
      }

      // Update version group status
      this.profileManager.setModsApplied(profileId, versionGroupId, false);

      return { 
        success: true, 
        message: `Successfully restored ${restoredCount} original mod(s)`,
        restoredCount 
      };
    } catch (error) {
      console.error('Error restoring mods:', error);
      return { success: false, error: error.message };
    }
  }

  async getAppliedStatus(profileId) {
    const profile = this.profileManager.getProfile(profileId);
    if (!profile) {
      return { applied: false };
    }

    const backupDir = this.getBackupDirectory(profileId);
    const hasBackup = fs.existsSync(backupDir) && (await fs.readdir(backupDir)).length > 0;

    return {
      applied: profile.modsApplied,
      hasBackup
    };
  }
}

module.exports = ModManager;
