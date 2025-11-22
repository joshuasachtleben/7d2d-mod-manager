const fs = require('fs-extra');
const path = require('path');
const { app } = require('electron');

class ConfigManager {
  constructor() {
    this.userDataPath = app.getPath('userData');
    this.configPath = path.join(this.userDataPath, 'config.json');
    this.config = this.loadConfig();
  }

  loadConfig() {
    try {
      if (fs.existsSync(this.configPath)) {
        return fs.readJsonSync(this.configPath);
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
    
    // Default config
    return {
      gamePath: '',
      lastProfile: null,
      theme: 'dark'
    };
  }

  saveConfig() {
    try {
      fs.ensureDirSync(this.userDataPath);
      fs.writeJsonSync(this.configPath, this.config, { spaces: 2 });
      return { success: true };
    } catch (error) {
      console.error('Error saving config:', error);
      return { success: false, error: error.message };
    }
  }

  getConfig() {
    return this.config;
  }

  setGamePath(gamePath) {
    // Validate game path
    const modsPath = path.join(gamePath, 'Mods');
    if (!fs.existsSync(modsPath)) {
      return { 
        success: false, 
        error: 'Invalid game directory. Mods folder not found.' 
      };
    }

    this.config.gamePath = gamePath;
    return this.saveConfig();
  }

  setLastProfile(profileId) {
    this.config.lastProfile = profileId;
    this.saveConfig();
  }

  getGameModsPath() {
    if (!this.config.gamePath) {
      throw new Error('Game path not configured');
    }
    return path.join(this.config.gamePath, 'Mods');
  }
}

module.exports = ConfigManager;
