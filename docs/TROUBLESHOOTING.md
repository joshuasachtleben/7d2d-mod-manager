# Troubleshooting Guide

## Common Issues and Solutions

### Installation Issues

#### Error: "npm install" fails
**Problem**: Package installation errors

**Solutions**:
1. Check Node.js version: `node --version` (need v16+)
2. Clear npm cache: `npm cache clean --force`
3. Delete `node_modules` folder and try again
4. Run PowerShell as Administrator
5. Check internet connection

#### Error: "Cannot find module 'electron'"
**Problem**: Dependencies not installed

**Solution**:
```powershell
npm install
```

---

### Configuration Issues

#### Error: "Game path not configured"
**Problem**: Game installation directory not set

**Solution**:
1. Click Settings icon (⚙️)
2. Click "Browse"
3. Navigate to: `C:\Program Files (x86)\Steam\steamapps\common\7 Days To Die`
   - Or wherever 7DTD is installed
4. Click "Select Folder"
5. Click "Save"

#### Error: "Invalid game directory. Mods folder not found."
**Problem**: Selected wrong folder or game not installed properly

**Solution**:
- Ensure you select the root 7 Days to Die folder
- Verify the folder contains a "Mods" subfolder
- Check game installation through Steam
- Reinstall game if Mods folder is missing

---

### Profile Issues

#### Profiles not appearing
**Problem**: Profile data not loading

**Solutions**:
1. Check `%APPDATA%\7dtd-mod-manager\profiles.json` exists
2. Verify JSON is valid (no corruption)
3. Restart application
4. Create a new profile to test

#### Cannot delete profile
**Problem**: Profile deletion fails

**Solutions**:
1. Close any File Explorer windows showing profile folders
2. Ensure no mods are being applied
3. Check file permissions
4. Try running as Administrator

#### Profile changes not saving
**Problem**: Edits don't persist

**Solutions**:
1. Check write permissions to `%APPDATA%\7dtd-mod-manager\`
2. Ensure disk is not full
3. Close any programs that might lock JSON files
4. Check antivirus isn't blocking writes

---

### Mod Staging Issues

#### Mods not showing after adding to staging folder
**Problem**: App doesn't detect new mods

**Solutions**:
1. Click refresh icon button (circular arrows)
2. Verify mods are in correct staging directory
3. Check folder names (no special characters that Windows can't handle)
4. Ensure files aren't hidden

#### Cannot add archive or folder
**Problem**: "Add Archive" or "Add Folder" button doesn't work

**Solutions**:
1. Ensure game path is configured in Settings
2. Create profile and version group first
3. Check file browser permissions
4. Try clicking the folder icon next to "Staged Mods" instead

#### ZIP files not extracting
**Problem**: ZIP archives don't extract properly

**Solutions**:
1. Verify ZIP file is not corrupted (open with Windows Explorer)
2. Ensure ZIP contains proper mod structure (root folder with ModInfo.xml)
3. Check for adequate disk space in `%TEMP%` and staging directory
4. Try extracting manually first to test
5. Remove password protection if ZIP is encrypted
6. Use "Add Archive" button (package icon with +) not "Add Folder"

---

### Mod Application Issues

#### "Apply Mods" button disabled (grayed out)
**Problem**: Cannot click checkmark icon to apply mods

**Reasons**:
- No mods in staging directory → Add mods and click refresh icon
- No version group selected → Create a version group first
- Game path not configured → Configure in Settings (gear icon)
- Already applied → Use "Restore" (circular arrow icon) first to reapply

#### Error: "No mods found in staging directory"
**Problem**: Staging folder is empty

**Solutions**:
1. Click "Add Archive" (package icon with +) to add ZIP files
2. Click "Add Folder" (folder icon with +) to add mod directories
3. Or click folder icon next to "Staged Mods" heading to open staging folder directly
4. Click refresh icon (circular arrows) after adding mods
5. Try "Apply Mods" again (green checkmark icon)

#### Mods applied but game doesn't show them
**Problem**: Game not loading custom mods

**Solutions**:
1. Verify mods are actually in `Game\Mods\` directory
2. Check mod structure is correct (ModInfo.xml in right place)
3. Ensure game version matches mod compatibility
4. Check game logs for mod loading errors
5. Try with a single simple mod to test

#### Error: "Failed to apply mods"
**Problem**: Copy operation failed

**Solutions**:
1. Check game directory permissions
2. Close the game if running
3. Run mod manager as Administrator
4. Verify antivirus isn't blocking
5. Check disk space
6. Ensure no files are locked

---

### Restore Issues

#### "Restore Original" button disabled (grayed out)
**Problem**: Cannot restore mods - circular arrow icon is disabled

**Reasons**:
- No backup exists → Must apply mods first to create backup
- Game path not configured → Configure in Settings (gear icon)
- No version group selected → Select a version group tab

#### Error: "No backup found for this profile"
**Problem**: Backup directory is empty or doesn't exist

**Explanation**: Backups are created per-version on first "Apply Mods" only

**Solution**:
1. Apply mods at least once with checkmark icon to create backup
2. Check `%APPDATA%\7dtd-mod-manager\profiles\[profile-id]\[version-id]\backup\`
3. Manually backup game Mods folder if needed before first apply

#### Restore completes but mods still in game
**Problem**: Files not being removed/restored properly

**Solutions**:
1. Manually check `Game\Mods\` directory
2. Verify custom mods were removed
3. Verify original mods were restored
4. Close game and try again
5. Check file permissions
6. Try manual file operations to test permissions

---

### UI/Display Issues

#### Window too small or elements cut off
**Problem**: Layout issues

**Solutions**:
1. Resize window (minimum 900x600)
2. Maximize window
3. Check display scaling settings in Windows
4. Restart application

#### Dark theme is hard to read
**Problem**: Personal preference

**Note**: Only dark theme currently available

**Workaround**: Future enhancement planned for light theme

#### Modal dialogs don't close
**Problem**: Stuck in modal view (profile edit, settings, etc.)

**Solutions**:
1. Click X button (close icon) in top-right corner of modal
2. Click outside modal area (on darkened background)
3. Press Escape key
4. Restart application if completely stuck

---

### Performance Issues

#### Application slow to start
**Problem**: Long load time

**Reasons**:
- First run (normal)
- Antivirus scanning
- Large number of profiles
- Slow disk

**Solutions**:
1. Add exception in antivirus
2. Use SSD instead of HDD
3. Clean up old profiles
4. Be patient on first load

#### Lag when switching profiles
**Problem**: Delay loading profile details

**Causes**:
- Large number of staged mods
- Slow disk reads
- Many large ZIP files

**Solutions**:
1. Reduce number of staged mods
2. Remove unnecessary ZIPs
3. Use faster storage

---

### Permission Errors

#### Error: "Access denied" or "Permission denied"
**Problem**: Insufficient permissions

**Solutions**:
1. Run application as Administrator:
   - Right-click `start.ps1`
   - Choose "Run as Administrator"
2. Check folder permissions on:
   - `%APPDATA%\7dtd-mod-manager\`
   - Game installation directory
3. Disable "Controlled Folder Access" temporarily in Windows Security
4. Add exceptions in antivirus software

---

### Data Loss Prevention

#### Worried about losing game files
**Protection**: App automatically backs up before applying mods

**Manual Backup**:
```powershell
# Create your own backup
Copy-Item "C:\Path\To\Game\Mods" "C:\Backup\Mods" -Recurse
```

#### Profile data disappeared
**Recovery**:
1. Check `%APPDATA%\7dtd-mod-manager\profiles.json`
2. Look for backup: `profiles.json.bak` (if exists)
3. Restore from manual backup if available

---

### Advanced Troubleshooting

#### Enable Developer Tools
**View Console Errors**:
1. Start with dev mode: `npm run dev`
2. Press F12 to open DevTools
3. Check Console tab for errors
4. Check Network tab for issues

#### Check Log Files
**Electron Logs** (if configured):
```
%APPDATA%\7dtd-mod-manager\logs\
```

#### Verify File Integrity
**Check JSON Files**:
```powershell
# Check config
Get-Content "$env:APPDATA\7dtd-mod-manager\config.json"

# Check profiles
Get-Content "$env:APPDATA\7dtd-mod-manager\profiles.json"
```

#### Reset Application
**Complete Reset** (warning: deletes all data):
```powershell
# Backup first!
Copy-Item "$env:APPDATA\7dtd-mod-manager" "$env:USERPROFILE\Desktop\7dtd-mod-manager-backup" -Recurse

# Then delete
Remove-Item "$env:APPDATA\7dtd-mod-manager" -Recurse -Force
```

---

### Getting Help

#### Before Reporting Issues
1. ✅ Check this troubleshooting guide
2. ✅ Review README.md
3. ✅ Try with a fresh profile
4. ✅ Test with a simple mod
5. ✅ Check DevTools console (F12 in dev mode)

#### Information to Provide
When seeking help, include:
- Windows version
- Node.js version (`node --version`)
- Error messages (exact text)
- Steps to reproduce
- Screenshots if relevant
- Console errors from DevTools

#### Self-Help Resources
- `README.md` - Overview and quick start
- `.vscode/DEBUG_GUIDE.md` - VS Code debugging
- This file - Troubleshooting guide

---

### Emergency Procedures

#### Game Won't Start After Modding
1. Launch mod manager
2. Select problematic profile
3. Click "Restore Original"
4. Confirm restoration
5. Try starting game
6. If still broken, verify game files through Steam

#### Complete Application Reinstall
```powershell
# 1. Backup your data
Copy-Item "$env:APPDATA\7dtd-mod-manager" "$env:USERPROFILE\Desktop\7dtd-backup" -Recurse

# 2. Delete app folder
cd c:\development\7dtd-mod-manager
Remove-Item node_modules -Recurse -Force

# 3. Reinstall
npm install

# 4. Restore data if needed
Copy-Item "$env:USERPROFILE\Desktop\7dtd-backup\*" "$env:APPDATA\7dtd-mod-manager\" -Recurse -Force
```

---

### Prevention Tips

### Best Practices
1. ✅ Always configure game path first (Settings gear icon)
2. ✅ Test with one mod before adding many
3. ✅ Use "Add Archive" for ZIP files, "Add Folder" for directories
4. ✅ Remove staged mods individually with trash icons when not needed
5. ✅ Keep profiles organized - delete unused ones
6. ✅ Don't manually modify files in backup directories
7. ✅ Close game before applying/restoring mods
8. ✅ Match Steam game version to applied version (Betas tab)
9. ✅ Keep Windows and Node.js updated

### Backup Strategy
1. Let the app handle automatic backups
2. Manually backup `%APPDATA%\7dtd-mod-manager\` periodically
3. Keep original mod ZIPs for redownload capability
4. Document your mod list separately

---

**Last Updated**: November 22, 2025  
**Version**: 1.0.0
