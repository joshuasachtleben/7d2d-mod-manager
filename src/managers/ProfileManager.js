const fs = require('fs-extra');
const path = require('path');
const { app } = require('electron');
const { v4: uuidv4 } = require('crypto');

class ProfileManager {
  constructor() {
    this.userDataPath = app.getPath('userData');
    this.profilesPath = path.join(this.userDataPath, 'profiles');
    this.profilesFile = path.join(this.userDataPath, 'profiles.json');
    this.ensureDirectories();
    this.profiles = this.loadProfiles();
  }

  ensureDirectories() {
    fs.ensureDirSync(this.profilesPath);
  }

  loadProfiles() {
    try {
      if (fs.existsSync(this.profilesFile)) {
        const data = fs.readJsonSync(this.profilesFile);
        // Ensure we always return an array
        if (Array.isArray(data)) {
          return data;
        } else if (data && typeof data === 'object') {
          // If it's a single object, wrap it in an array
          return [data];
        }
      }
    } catch (error) {
      console.error('Error loading profiles:', error);
    }
    return [];
  }

  saveProfiles() {
    try {
      fs.writeJsonSync(this.profilesFile, this.profiles, { spaces: 2 });
      return { success: true };
    } catch (error) {
      console.error('Error saving profiles:', error);
      return { success: false, error: error.message };
    }
  }

  getAllProfiles() {
    return this.profiles;
  }

  getProfile(profileId) {
    return this.profiles.find(p => p.id === profileId);
  }

  createProfile(profileData) {
    const profile = {
      id: this.generateId(),
      name: profileData.name,
      description: profileData.description || '',
      createdAt: new Date().toISOString(),
      modifiedAt: new Date().toISOString(),
      versionGroups: [] // Array of {id, version, modsApplied, mods[]}
    };

    // Create initial version group if gameVersion provided (backward compatibility)
    if (profileData.gameVersion) {
      profile.versionGroups.push(this.createVersionGroup(profileData.gameVersion));
    }

    this.profiles.push(profile);
    
    // Create base directory for this profile
    const profileDir = path.join(this.profilesPath, profile.id);
    fs.ensureDirSync(profileDir);

    const result = this.saveProfiles();
    if (result.success) {
      return { success: true, profile };
    }
    return result;
  }

  updateProfile(profileId, profileData) {
    const profileIndex = this.profiles.findIndex(p => p.id === profileId);
    if (profileIndex === -1) {
      return { success: false, error: 'Profile not found' };
    }

    this.profiles[profileIndex] = {
      ...this.profiles[profileIndex],
      ...profileData,
      modifiedAt: new Date().toISOString()
    };

    return this.saveProfiles();
  }

  deleteProfile(profileId) {
    const profileIndex = this.profiles.findIndex(p => p.id === profileId);
    if (profileIndex === -1) {
      return { success: false, error: 'Profile not found' };
    }

    // Remove entire profile directory
    const profileDir = path.join(this.profilesPath, profileId);
    try {
      fs.removeSync(profileDir);
    } catch (error) {
      console.error('Error removing profile directory:', error);
    }

    this.profiles.splice(profileIndex, 1);
    return this.saveProfiles();
  }

  getStagingDirectory(profileId, versionGroupId) {
    return path.join(this.profilesPath, profileId, versionGroupId || 'default', 'staging');
  }

  getProfileDirectory(profileId) {
    return path.join(this.profilesPath, profileId);
  }

  createVersionGroup(version) {
    const versionGroup = {
      id: this.generateId(),
      version: version,
      modsApplied: false,
      createdAt: new Date().toISOString()
    };
    return versionGroup;
  }

  addVersionGroup(profileId, version) {
    const profile = this.getProfile(profileId);
    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    // Check if version already exists
    if (profile.versionGroups.find(vg => vg.version === version)) {
      return { success: false, error: 'Version group already exists' };
    }

    const versionGroup = this.createVersionGroup(version);
    profile.versionGroups.push(versionGroup);

    // Create staging directory for this version group
    const stagingDir = this.getStagingDirectory(profileId, versionGroup.id);
    fs.ensureDirSync(stagingDir);

    profile.modifiedAt = new Date().toISOString();
    const result = this.saveProfiles();
    if (result.success) {
      return { success: true, versionGroup };
    }
    return result;
  }

  updateVersionGroup(profileId, versionGroupId, newVersion) {
    const profile = this.getProfile(profileId);
    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const versionGroup = profile.versionGroups.find(vg => vg.id === versionGroupId);
    if (!versionGroup) {
      return { success: false, error: 'Version group not found' };
    }

    versionGroup.version = newVersion;
    profile.modifiedAt = new Date().toISOString();
    
    return this.saveProfiles();
  }

  deleteVersionGroup(profileId, versionGroupId) {
    const profile = this.getProfile(profileId);
    if (!profile) {
      return { success: false, error: 'Profile not found' };
    }

    const index = profile.versionGroups.findIndex(vg => vg.id === versionGroupId);
    if (index === -1) {
      return { success: false, error: 'Version group not found' };
    }

    profile.versionGroups.splice(index, 1);

    // Remove staging directory
    const stagingDir = this.getStagingDirectory(profileId, versionGroupId);
    if (fs.existsSync(stagingDir)) {
      fs.removeSync(stagingDir);
    }

    profile.modifiedAt = new Date().toISOString();
    return this.saveProfiles();
  }

  getBackupDirectory(profileId) {
    return path.join(this.profilesPath, profileId, 'backup');
  }

  generateId() {
    // Simple ID generation
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  setModsApplied(profileId, versionGroupId, applied) {
    const profile = this.getProfile(profileId);
    if (profile) {
      const versionGroup = profile.versionGroups.find(vg => vg.id === versionGroupId);
      if (versionGroup) {
        versionGroup.modsApplied = applied;
        profile.modifiedAt = new Date().toISOString();
        this.saveProfiles();
      }
    }
  }

  getBackupDirectory(profileId, versionGroupId) {
    return path.join(this.profilesPath, profileId, versionGroupId || 'default', 'backup');
  }
}

module.exports = ProfileManager;
