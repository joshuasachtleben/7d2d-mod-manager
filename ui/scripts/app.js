// App State
let currentProfile = null;
let currentVersionGroup = null;
let editingVersionGroupId = null;
let profiles = [];
let config = {};

// DOM Elements
const elements = {
  // Header
  appTitle: document.getElementById('appTitle'),
  activeProfileBadge: document.getElementById('activeProfileBadge'),
  activeProfileName: document.getElementById('activeProfileName'),
  activeVersionName: document.getElementById('activeVersionName'),
  
  // Screens
  allProfilesOverview: document.getElementById('allProfilesOverview'),
  allProfilesList: document.getElementById('allProfilesList'),
  welcomeScreen: document.getElementById('welcomeScreen'),
  profileDetail: document.getElementById('profileDetail'),
  
  // Profile List
  profileList: document.getElementById('profileList'),
  
  // Profile Overview
  profileOverview: document.getElementById('profileOverview'),
  overviewProfileName: document.getElementById('overviewProfileName'),
    overviewDescription: document.getElementById('overviewDescription'),
    overviewAppliedVersion: document.getElementById('overviewAppliedVersion'),
    appliedVersionValue: document.getElementById('appliedVersionValue'),
    overviewVersionCount: document.getElementById('overviewVersionCount'),
  overviewAppliedCount: document.getElementById('overviewAppliedCount'),
  overviewTotalMods: document.getElementById('overviewTotalMods'),
  overviewVersionItems: document.getElementById('overviewVersionItems'),
  btnOverviewEdit: document.getElementById('btnOverviewEdit'),
  btnOverviewDelete: document.getElementById('btnOverviewDelete'),
  btnOverviewAddVersion: document.getElementById('btnOverviewAddVersion'),
  
  // Profile Detail
  profileName: document.getElementById('profileName'),
  profileDescription: document.getElementById('profileDescription'),
  modsList: document.getElementById('modsList'),
  statusMessage: document.getElementById('statusMessage'),
  versionTabs: document.getElementById('versionTabs'),
  currentVersionLabel: document.getElementById('currentVersionLabel'),
  
  // Buttons
  btnSettings: document.getElementById('btnSettings'),
  btnAddProfile: document.getElementById('btnAddProfile'),
  btnCreateFirstProfile: document.getElementById('btnCreateFirstProfile'),
  btnEditProfile: document.getElementById('btnEditProfile'),
  btnDeleteProfile: document.getElementById('btnDeleteProfile'),
  btnAddVersion: document.getElementById('btnAddVersion'),
  btnOpenStaging: document.getElementById('btnOpenStaging'),
  btnAddModFile: document.getElementById('btnAddModFile'),
  btnAddModFolder: document.getElementById('btnAddModFolder'),
  btnApplyMods: document.getElementById('btnApplyMods'),
  btnRestoreMods: document.getElementById('btnRestoreMods'),
  btnRefreshMods: document.getElementById('btnRefreshMods'),
  
  // Profile Modal
  profileModal: document.getElementById('profileModal'),
  modalTitle: document.getElementById('modalTitle'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnCancelModal: document.getElementById('btnCancelModal'),
  btnSaveProfile: document.getElementById('btnSaveProfile'),
  profileForm: document.getElementById('profileForm'),
  profileNameInput: document.getElementById('profileNameInput'),
  profileDescInput: document.getElementById('profileDescInput'),
  profileDirectoryGroup: document.getElementById('profileDirectoryGroup'),
  profileDirectoryInput: document.getElementById('profileDirectoryInput'),
  btnOpenProfileDir: document.getElementById('btnOpenProfileDir'),
  
  // Version Modal
  versionModal: document.getElementById('versionModal'),
  versionModalTitle: document.getElementById('versionModalTitle'),
  btnCloseVersionModal: document.getElementById('btnCloseVersionModal'),
  btnCancelVersionModal: document.getElementById('btnCancelVersionModal'),
  btnSaveVersion: document.getElementById('btnSaveVersion'),
  versionForm: document.getElementById('versionForm'),
  versionSelect: document.getElementById('versionSelect'),
  versionInput: document.getElementById('versionInput'),
  
  // Settings Modal
  settingsModal: document.getElementById('settingsModal'),
  btnCloseSettings: document.getElementById('btnCloseSettings'),
  btnCloseSettingsBtn: document.getElementById('btnCloseSettingsBtn'),
  btnSaveSettings: document.getElementById('btnSaveSettings'),
  gamePathInput: document.getElementById('gamePathInput'),
  btnBrowseGamePath: document.getElementById('btnBrowseGamePath'),
  linkSteamDB: document.getElementById('linkSteamDB'),
  linkWiki: document.getElementById('linkWiki'),
  linkGitHub: document.getElementById('linkGitHub')
};

// Initialize App
async function init() {
  await loadConfig();
  await loadProfiles();
  setupEventListeners();
  
  // Show settings if game path not configured
  if (!config.gamePath) {
    showSettings();
  }
}

// Load Configuration
async function loadConfig() {
  config = await window.api.config.get();
  if (elements.gamePathInput) {
    elements.gamePathInput.value = config.gamePath || '';
  }
}

// Load Profiles
async function loadProfiles() {
  profiles = await window.api.profile.getAll();
  renderProfiles();
  updateActiveProfileBadge();
  
  if (profiles.length === 0) {
    showWelcomeScreen();
  } else if (currentProfile) {
    // If a profile is already loaded, keep showing it
    await loadProfileDetail(currentProfile);
  } else if (config.lastProfile) {
    // If there's a last profile, load its overview
    const lastProfile = await window.api.profile.get(config.lastProfile);
    if (lastProfile) {
      await showProfileOverview(lastProfile);
    } else {
      showAllProfilesOverview();
    }
  } else {
    // Default: show all profiles overview
    showAllProfilesOverview();
  }
}

// Render Profiles
function renderProfiles() {
  elements.profileList.innerHTML = '';
  
  profiles.forEach(profile => {
    const div = document.createElement('div');
    div.className = 'profile-item';
    if (currentProfile && currentProfile.id === profile.id) {
      div.classList.add('active');
    }
    
    const versionCount = profile.versionGroups ? profile.versionGroups.length : 0;
    const appliedCount = profile.versionGroups ? profile.versionGroups.filter(vg => vg.modsApplied).length : 0;
    
    div.innerHTML = `
      <div class="profile-item-name">${escapeHtml(profile.name)}</div>
      <div class="profile-item-version">${versionCount} version${versionCount !== 1 ? 's' : ''}</div>
      ${appliedCount > 0 ? `<span class="profile-item-badge">${appliedCount} applied</span>` : ''}
    `;
    
    div.addEventListener('click', () => toggleProfileView(profile.id));
    elements.profileList.appendChild(div);
  });
}

// Toggle Profile View (Overview vs Detail)
async function toggleProfileView(profileId) {
  const profile = await window.api.profile.get(profileId);
  if (!profile) return;
  
  // If clicking the same profile that's already selected in overview, do nothing
  if (currentProfile && currentProfile.id === profileId && elements.profileOverview.style.display === 'block') {
    return;
  }
  
  // If clicking a different profile OR no profile selected, show overview
  if (!currentProfile || currentProfile.id !== profileId) {
    await showProfileOverview(profile);
  } 
  // If clicking same profile while in detail view, go back to overview
  else if (elements.profileDetail.style.display === 'block') {
    await showProfileOverview(profile);
  }
}

// Show Profile Overview
async function showProfileOverview(profile) {
  currentProfile = profile;
  currentVersionGroup = null;
  
  // Update overview UI
  elements.overviewProfileName.textContent = profile.name;
  elements.overviewDescription.textContent = profile.description || 'No description provided.';
  
  // Calculate stats
  const versionCount = profile.versionGroups ? profile.versionGroups.length : 0;
  const appliedCount = profile.versionGroups ? profile.versionGroups.filter(vg => vg.modsApplied).length : 0;
  
  // Count total mods across all versions
  let totalMods = 0;
  if (profile.versionGroups) {
    for (const vg of profile.versionGroups) {
      const result = await window.api.mod.getStagedMods(profile.id, vg.id);
      totalMods += result.mods.length + result.zipFiles.length;
    }
  }
  
  elements.overviewVersionCount.textContent = versionCount;
  elements.overviewAppliedCount.textContent = appliedCount;
  elements.overviewTotalMods.textContent = totalMods;
  
  // Show currently applied version
  const appliedVersion = profile.versionGroups?.find(vg => vg.modsApplied);
  const appliedVersionElement = document.getElementById('overviewAppliedVersion');
  const appliedVersionValue = document.getElementById('appliedVersionValue');
  if (appliedVersion) {
    appliedVersionValue.textContent = appliedVersion.version;
    appliedVersionElement.style.display = 'block';
  } else {
    appliedVersionElement.style.display = 'none';
  }
  
  // Render version group cards
  elements.overviewVersionItems.innerHTML = '';
  if (profile.versionGroups && profile.versionGroups.length > 0) {
    for (const vg of profile.versionGroups) {
      const result = await window.api.mod.getStagedMods(profile.id, vg.id);
      const modCount = result.mods.length + result.zipFiles.length;
      
      const card = document.createElement('div');
      card.className = 'version-card';
      card.innerHTML = `
        <div class="version-card-header">
          <h4>${escapeHtml(vg.version)}</h4>
          ${vg.modsApplied ? '<span class="version-card-badge">Applied</span>' : ''}
        </div>
        <p>${modCount} mod${modCount !== 1 ? 's' : ''}</p>
      `;
      card.addEventListener('click', () => loadProfileDetail(profile, vg.id));
      elements.overviewVersionItems.appendChild(card);
    }
  } else {
    elements.overviewVersionItems.innerHTML = '<p class="empty-state" style="grid-column: 1 / -1;">No version groups exist. Add one to get started.</p>';
  }
  
  // Show overview screen
  elements.allProfilesOverview.style.display = 'none';
  elements.welcomeScreen.style.display = 'none';
  elements.profileDetail.style.display = 'none';
  elements.profileOverview.style.display = 'block';
  
  renderProfiles();
}

// Load Profile Detail
async function loadProfileDetail(profile, selectVersionId = null) {
  if (!profile) {
    profile = await window.api.profile.get(currentProfile?.id);
    if (!profile) return;
  }
  
  currentProfile = profile;
  
  // Update UI
  elements.profileName.textContent = profile.name;
  elements.profileDescription.textContent = profile.description || 'No description provided.';
  
  // Render version group tabs
  renderVersionTabs();
  
  // Select version group
  if (selectVersionId) {
    await selectVersionGroup(selectVersionId);
  } else if (profile.versionGroups && profile.versionGroups.length > 0) {
    await selectVersionGroup(profile.versionGroups[0].id);
  } else {
    currentVersionGroup = null;
    elements.currentVersionLabel.textContent = '(0)';
    elements.modsList.innerHTML = '<div class="empty-state"><p>Add a version group to start staging mods</p></div>';
  }
  
  // Show profile detail screen
  elements.allProfilesOverview.style.display = 'none';
  elements.welcomeScreen.style.display = 'none';
  elements.profileOverview.style.display = 'none';
  elements.profileDetail.style.display = 'block';
  
  // Update active profile in list
  renderProfiles();
}

// Render Version Tabs
function renderVersionTabs() {
  elements.versionTabs.innerHTML = '';
  
  if (!currentProfile.versionGroups || currentProfile.versionGroups.length === 0) {
    return;
  }
  
  currentProfile.versionGroups.forEach(vg => {
    const tab = document.createElement('div');
    tab.className = 'version-tab';
    if (currentVersionGroup && currentVersionGroup.id === vg.id) {
      tab.classList.add('active');
    }
    
    tab.innerHTML = `
      <span class="version-tab-label">${escapeHtml(vg.version)}</span>
      ${vg.modsApplied ? '<span class="version-tab-badge">✓</span>' : ''}
      <button class="version-tab-edit" data-version-id="${vg.id}" title="Edit version">✎</button>
      <button class="version-tab-delete" data-version-id="${vg.id}" title="Delete version">&times;</button>
    `;
    
    tab.addEventListener('click', (e) => {
      if (!e.target.classList.contains('version-tab-delete') && !e.target.classList.contains('version-tab-edit')) {
        selectVersionGroup(vg.id);
      }
    });
    
    const editBtn = tab.querySelector('.version-tab-edit');
    editBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await editVersionGroup(vg);
    });
    
    const deleteBtn = tab.querySelector('.version-tab-delete');
    deleteBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await deleteVersionGroup(vg.id);
    });
    
    elements.versionTabs.appendChild(tab);
  });
}

// Select Version Group
async function selectVersionGroup(versionGroupId) {
  const versionGroup = currentProfile.versionGroups.find(vg => vg.id === versionGroupId);
  if (!versionGroup) return;
  
  currentVersionGroup = versionGroup;
  
  // Re-render tabs to update active state
  renderVersionTabs();
  
  // Load mods for this version
  await loadMods();
  
  // Update button states
  await updateButtonStates();
}

// Load Mods
async function loadMods() {
  if (!currentProfile || !currentVersionGroup) {
    elements.modsList.innerHTML = `
      <div class="empty-state">
        <p>Select a version group to view mods</p>
      </div>
    `;
    elements.currentVersionLabel.textContent = '(0)';
    return;
  }
  
  const result = await window.api.mod.getStagedMods(currentProfile.id, currentVersionGroup.id);
  const totalMods = result.mods.length + result.zipFiles.length;
  
  // Update mod count
  elements.currentVersionLabel.textContent = `(${totalMods})`;
  
  if (totalMods === 0) {
    elements.modsList.innerHTML = `
      <div class="empty-state">
        <p>No mods staged</p>
        <p class="hint">Use the buttons above to add mods from archive files or directories</p>
      </div>
    `;
    return;
  }
  
  elements.modsList.innerHTML = '';
  
  // Render directories
  result.mods.forEach(mod => {
    const div = document.createElement('div');
    div.className = 'mod-item';
    
    // Build title line with author (using displayName if available)
    let titleHtml = '';
    if (mod.displayName) {
      titleHtml = `<div class="mod-display-name">${escapeHtml(mod.displayName)}`;
      if (mod.author) {
        titleHtml += `<span class="mod-author-inline">by ${escapeHtml(mod.author)}</span>`;
      }
      titleHtml += `</div>`;
    }
    
    // Show directory name in monospace
    let directoryHtml = `<div class="mod-directory">${escapeHtml(mod.name)}</div>`;
    
    // Build metadata display (description)
    let metadataHtml = '';
    if (mod.description) {
      metadataHtml += `<div class="mod-description">${escapeHtml(mod.description)}</div>`;
    }
    if (!titleHtml && !metadataHtml) {
      metadataHtml = `<div class="mod-type">Directory</div>`;
    }
    
    div.innerHTML = `
      <div class="mod-icon">📁</div>
      <div class="mod-info">
        ${titleHtml}
        ${directoryHtml}
        ${metadataHtml}
      </div>
      <button class="btn-remove-mod" data-mod-name="${escapeHtml(mod.name)}" title="Remove">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/>
        </svg>
      </button>
    `;
    elements.modsList.appendChild(div);
  });
  
  // Render ZIP files
  result.zipFiles.forEach(zip => {
    const div = document.createElement('div');
    div.className = 'mod-item';
    div.innerHTML = `
      <div class="mod-icon">📦</div>
      <div class="mod-info">
        <div class="mod-name">${escapeHtml(zip.name)}</div>
        <div class="mod-type">ZIP Archive - ${formatBytes(zip.size)}</div>
      </div>
      <button class="btn-remove-mod" data-mod-name="${escapeHtml(zip.name)}" title="Remove">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/>
        </svg>
      </button>
    `;
    elements.modsList.appendChild(div);
  });
  
  // Add click handlers to remove buttons
  document.querySelectorAll('.btn-remove-mod').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const modName = e.currentTarget.getAttribute('data-mod-name');
      if (confirm(`Remove "${modName}" from staging?`)) {
        await removeModFromStaging(modName);
      }
    });
  });
}

async function removeModFromStaging(modName) {
  if (!currentProfile || !currentVersionGroup) return;
  
  const result = await window.api.mod.removeModFromStaging(currentProfile.id, currentVersionGroup.id, modName);
  
  if (result.success) {
    showStatus('Mod removed from staging', 'success');
    await loadStagedMods();
    await updateButtonStates();
  } else {
    showStatus(result.error || 'Failed to remove mod', 'error');
  }
}

// Update Button States
async function updateButtonStates() {
  if (!currentProfile || !currentVersionGroup) {
    elements.btnApplyMods.disabled = true;
    elements.btnRestoreMods.disabled = true;
    return;
  }
  
  const result = await window.api.mod.getStagedMods(currentProfile.id, currentVersionGroup.id);
  const status = await window.api.mod.getAppliedStatus(currentProfile.id);
  
  const hasMods = result.mods.length > 0 || result.zipFiles.length > 0;
  
  elements.btnApplyMods.disabled = !hasMods || !config.gamePath;
  elements.btnRestoreMods.disabled = !status.hasBackup || !config.gamePath;
}

// Show All Profiles Overview (Landing Page)
function showAllProfilesOverview() {
  currentProfile = null;
  currentVersionGroup = null;
  
  // Render profile summary cards
  elements.allProfilesList.innerHTML = '';
  
  if (profiles.length > 0) {
    const header = document.createElement('h3');
    header.textContent = 'Your Profiles';
    header.style.marginTop = '40px';
    header.style.marginBottom = '20px';
    elements.allProfilesList.appendChild(header);
    
    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
    grid.style.gap = '20px';
    
    profiles.forEach(profile => {
      const versionCount = profile.versionGroups ? profile.versionGroups.length : 0;
      const appliedCount = profile.versionGroups ? profile.versionGroups.filter(vg => vg.modsApplied).length : 0;
      
      const card = document.createElement('div');
      card.className = 'profile-summary-card';
      card.innerHTML = `
        <h4>${escapeHtml(profile.name)}</h4>
        <p class="profile-summary-desc">${escapeHtml(profile.description || 'No description')}</p>
        <div class="profile-summary-stats">
          <span>${versionCount} version${versionCount !== 1 ? 's' : ''}</span>
          ${appliedCount > 0 ? `<span class="profile-summary-badge">${appliedCount} applied</span>` : ''}
        </div>
      `;
      card.addEventListener('click', () => toggleProfileView(profile.id));
      grid.appendChild(card);
    });
    
    elements.allProfilesList.appendChild(grid);
  }
  
  // Show all profiles overview
  elements.allProfilesOverview.style.display = 'block';
  elements.welcomeScreen.style.display = 'none';
  elements.profileOverview.style.display = 'none';
  elements.profileDetail.style.display = 'none';
}

// Show Welcome Screen
function showWelcomeScreen() {
  elements.welcomeScreen.style.display = 'flex';
  elements.profileDetail.style.display = 'none';
  currentProfile = null;
}

// Show Profile Modal
async function showProfileModal(editMode = false) {
  if (editMode && currentProfile) {
    elements.modalTitle.textContent = 'Edit Profile';
    elements.profileNameInput.value = currentProfile.name;
    elements.profileDescInput.value = currentProfile.description || '';
    
    // Show and populate directory field
    const profileDir = await window.api.profile.getProfileDirectory(currentProfile.id);
    elements.profileDirectoryInput.value = profileDir;
    elements.profileDirectoryGroup.style.display = 'block';
  } else {
    elements.modalTitle.textContent = 'Create Profile';
    elements.profileForm.reset();
    elements.profileDirectoryGroup.style.display = 'none';
  }
  
  elements.profileModal.classList.add('active');
}

// Hide Profile Modal
function hideProfileModal() {
  elements.profileModal.classList.remove('active');
  elements.profileForm.reset();
}

// Show Settings
function showSettings() {
  const defaultPath = 'C:\\Program Files (x86)\\Steam\\steamapps\\common\\7 Days To Die';
  elements.gamePathInput.value = config.gamePath || defaultPath;
  elements.settingsModal.classList.add('active');
}

// Hide Settings
function hideSettings() {
  elements.settingsModal.classList.remove('active');
}

// Save Profile
async function saveProfile() {
  const name = elements.profileNameInput.value.trim();
  const description = elements.profileDescInput.value.trim();
  
  if (!name) {
    showStatus('Please fill in all required fields', 'error');
    return;
  }
  
  const profileData = { name, description };
  
  let result;
  if (currentProfile && elements.modalTitle.textContent === 'Edit Profile') {
    result = await window.api.profile.update(currentProfile.id, profileData);
  } else {
    result = await window.api.profile.create(profileData);
  }
  
  if (result.success) {
    hideProfileModal();
    await loadProfiles();
    if (result.profile) {
      await loadProfileDetail(result.profile.id);
    }
  } else {
    showStatus(result.error || 'Failed to save profile', 'error');
  }
}

// Show Version Modal
function showVersionModal() {
  editingVersionGroupId = null;
  elements.versionModalTitle.textContent = 'Add Version Group';
  elements.versionSelect.value = '';
  elements.versionInput.value = '';
  elements.versionInput.style.display = 'none';
  elements.versionModal.classList.add('active');
  elements.versionSelect.focus();
}

// Edit Version Group
function editVersionGroup(versionGroup) {
  editingVersionGroupId = versionGroup.id;
  elements.versionModalTitle.textContent = 'Edit Version Group';
  
  // Try to select the version in dropdown
  const option = Array.from(elements.versionSelect.options).find(opt => opt.value === versionGroup.version);
  if (option) {
    elements.versionSelect.value = versionGroup.version;
    elements.versionInput.style.display = 'none';
  } else {
    // Custom version
    elements.versionSelect.value = 'custom';
    elements.versionInput.value = versionGroup.version;
    elements.versionInput.style.display = 'block';
  }
  
  elements.versionModal.classList.add('active');
  elements.versionSelect.focus();
}

// Hide Version Modal
function hideVersionModal() {
  elements.versionModal.classList.remove('active');
  elements.versionForm.reset();
  elements.versionInput.style.display = 'none';
}

// Save Version
async function saveVersion() {
  let version = elements.versionSelect.value.trim();
  
  // If custom is selected, use the custom input
  if (version === 'custom') {
    version = elements.versionInput.value.trim();
  }
  
  if (!version) {
    showStatus('Please select or enter a version', 'error');
    return;
  }
  
  let result;
  if (editingVersionGroupId) {
    // Update existing version
    result = await window.api.profile.updateVersionGroup(currentProfile.id, editingVersionGroupId, version);
  } else {
    // Add new version
    result = await window.api.profile.addVersionGroup(currentProfile.id, version);
  }
  
  if (result.success) {
    hideVersionModal();
    showStatus(`Version ${version} added successfully`, 'success');
    
    // Reload the profile
    const profile = await window.api.profile.get(currentProfile.id);
    
    // If we're in overview mode, refresh the overview
    if (elements.profileOverview.style.display === 'block') {
      await showProfileOverview(profile);
    } else {
      // Otherwise load detail view with the new version
      await loadProfileDetail(profile, result.versionGroupId);
    }
  } else {
    showStatus(result.error || 'Failed to add version', 'error');
  }
}

// Delete Version Group
async function deleteVersionGroup(versionGroupId) {
  const result = await window.api.profile.deleteVersionGroup(currentProfile.id, versionGroupId);
  
  if (result.success) {
    showStatus('Version group deleted', 'success');
    
    // Reload all profiles to update the sidebar and landing page
    await loadProfiles();
    
    // Reload the profile
    const profile = await window.api.profile.get(currentProfile.id);
    
    // If we're in overview mode, refresh the overview
    if (elements.profileOverview.style.display === 'block') {
      await showProfileOverview(profile);
    } else {
      // Otherwise reload detail view
      await loadProfileDetail(profile);
    }
  } else {
    showStatus(result.error || 'Failed to delete version group', 'error');
  }
}

// Delete Profile
async function deleteProfile() {
  if (!currentProfile) return;
  
  const result = await window.api.profile.delete(currentProfile.id);
  
  if (result.success) {
    await loadProfiles();
    if (profiles.length === 0) {
      showWelcomeScreen();
    }
  } else {
    showStatus(result.error || 'Failed to delete profile', 'error');
  }
}

// Apply Mods
async function applyMods() {
  if (!currentProfile || !currentVersionGroup) return;
  
  elements.btnApplyMods.disabled = true;
  
  const result = await window.api.mod.apply(currentProfile.id, currentVersionGroup.id);
  
  elements.btnApplyMods.disabled = false;
  
  if (result.success) {
    showStatus(result.message, 'success');
    await loadProfiles();
    await loadProfileDetail(currentProfile.id);
    updateActiveProfileBadge();
  } else {
    showStatus(result.error || 'Failed to apply mods', 'error');
  }
}

// Restore Mods
async function restoreMods() {
  if (!currentProfile || !currentVersionGroup) return;
  
  elements.btnRestoreMods.disabled = true;
  elements.btnRestoreMods.textContent = 'Restoring...';
  
  const result = await window.api.mod.restore(currentProfile.id, currentVersionGroup.id);
  
  elements.btnRestoreMods.disabled = false;
  elements.btnRestoreMods.textContent = 'Restore Original';
  
  if (result.success) {
    showStatus(result.message, 'success');
    await loadProfiles();
    await loadProfileDetail(currentProfile.id);
  } else if (result.message !== 'Cancelled') {
    showStatus(result.error || 'Failed to restore mods', 'error');
  }
}

// Open Staging Directory
async function openStagingDirectory() {
  if (!currentProfile || !currentVersionGroup) return;
  await window.api.mod.openStagingDirectory(currentProfile.id, currentVersionGroup.id);
}

// Add Mod to Staging
async function addModToStaging(type = 'file') {
  if (!currentProfile || !currentVersionGroup) return;
  
  const result = await window.api.mod.addModToStaging(currentProfile.id, currentVersionGroup.id, type);
  
  if (result.success) {
    showStatus(`Added: ${result.fileName}`, 'success');
    await refreshMods();
  } else if (result.error && result.error !== 'Cancelled') {
    showStatus(result.error, 'error');
  }
}

// Refresh Mods
async function refreshMods() {
  await loadMods();
  await updateButtonStates();
}

// Browse Game Path
async function browseGamePath() {
  const path = await window.api.config.selectGamePath();
  if (path) {
    elements.gamePathInput.value = path;
  }
}

// Save Settings
async function saveSettings() {
  const gamePath = elements.gamePathInput.value.trim();
  
  if (!gamePath) {
    showStatus('Please select a game directory', 'error');
    return;
  }
  
  const result = await window.api.config.setGamePath(gamePath);
  
  if (result.success) {
    config.gamePath = gamePath;
    hideSettings();
    await updateButtonStates();
  } else {
    showStatus(result.error || 'Invalid game directory', 'error');
  }
}

// Show Status Message
function showStatus(message, type = 'success') {
  elements.statusMessage.textContent = message;
  elements.statusMessage.className = `status-message ${type}`;
  
  setTimeout(() => {
    elements.statusMessage.className = 'status-message';
  }, 5000);
}

// Setup Event Listeners
function setupEventListeners() {
  // Header
  elements.appTitle.addEventListener('click', () => {
    if (profiles.length > 0) {
      showAllProfilesOverview();
    }
  });
  
  // Profile buttons
  elements.btnAddProfile.addEventListener('click', () => showProfileModal(false));
  elements.btnCreateFirstProfile.addEventListener('click', () => showProfileModal(false));
  elements.btnEditProfile.addEventListener('click', () => showProfileModal(true));
  elements.btnDeleteProfile.addEventListener('click', deleteProfile);
  elements.btnOverviewEdit.addEventListener('click', () => showProfileModal(true));
  elements.btnOverviewDelete.addEventListener('click', deleteProfile);
  elements.btnOverviewAddVersion.addEventListener('click', showVersionModal);
  elements.btnAddVersion.addEventListener('click', showVersionModal);
  elements.btnOpenProfileDir.addEventListener('click', () => {
    if (currentProfile) {
      window.api.profile.openProfileDirectory(currentProfile.id);
    }
  });
  
  // Version select dropdown handler
  elements.versionSelect.addEventListener('change', (e) => {
    if (e.target.value === 'custom') {
      elements.versionInput.style.display = 'block';
      elements.versionInput.focus();
      elements.versionInput.required = true;
    } else {
      elements.versionInput.style.display = 'none';
      elements.versionInput.required = false;
    }
  });
  
  // Mod buttons
  elements.btnOpenStaging.addEventListener('click', openStagingDirectory);
  elements.btnAddModFile.addEventListener('click', () => addModToStaging('file'));
  elements.btnAddModFolder.addEventListener('click', () => addModToStaging('folder'));
  elements.btnApplyMods.addEventListener('click', applyMods);
  elements.btnRestoreMods.addEventListener('click', restoreMods);
  elements.btnRefreshMods.addEventListener('click', refreshMods);
  
  // Profile modal
  elements.btnCloseModal.addEventListener('click', hideProfileModal);
  elements.btnCancelModal.addEventListener('click', hideProfileModal);
  elements.btnSaveProfile.addEventListener('click', saveProfile);
  
  // Version modal
  elements.btnCloseVersionModal.addEventListener('click', hideVersionModal);
  elements.btnCancelVersionModal.addEventListener('click', hideVersionModal);
  elements.btnSaveVersion.addEventListener('click', saveVersion);
  
  // Settings
  elements.btnSettings.addEventListener('click', showSettings);
  elements.btnCloseSettings.addEventListener('click', hideSettings);
  elements.btnCloseSettingsBtn.addEventListener('click', hideSettings);
  elements.btnBrowseGamePath.addEventListener('click', browseGamePath);
  elements.btnSaveSettings.addEventListener('click', saveSettings);
  
  // Resource Links
  elements.linkSteamDB.addEventListener('click', (e) => {
    e.preventDefault();
    window.api.shell.openExternal('https://steamdb.info/app/251570/');
  });
  elements.linkWiki.addEventListener('click', (e) => {
    e.preventDefault();
    window.api.shell.openExternal('https://7daystodie.fandom.com/wiki/Version_history');
  });
  elements.linkGitHub.addEventListener('click', (e) => {
    e.preventDefault();
    window.api.shell.openExternal('https://github.com/joshuasachtleben/7dtd-mod-manager');
  });
  
  // Close modals on outside click
  elements.profileModal.addEventListener('click', (e) => {
    if (e.target === elements.profileModal) {
      hideProfileModal();
    }
  });
  
  elements.versionModal.addEventListener('click', (e) => {
    if (e.target === elements.versionModal) {
      hideVersionModal();
    }
  });
  
  elements.settingsModal.addEventListener('click', (e) => {
    if (e.target === elements.settingsModal) {
      hideSettings();
    }
  });
}

// Update Active Profile Badge
function updateActiveProfileBadge() {
  // Find any profile with an applied version
  let activeProfile = null;
  let activeVersion = null;
  
  for (const profile of profiles) {
    if (profile.versionGroups) {
      const appliedVG = profile.versionGroups.find(vg => vg.modsApplied);
      if (appliedVG) {
        activeProfile = profile;
        activeVersion = appliedVG;
        break;
      }
    }
  }
  
  if (activeProfile && activeVersion) {
    elements.activeProfileName.textContent = activeProfile.name;
    elements.activeVersionName.textContent = activeVersion.version;
    elements.activeProfileBadge.style.display = 'flex';
  } else {
    elements.activeProfileBadge.style.display = 'none';
  }
}

// Utility Functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
