# Features

## Profile Management
- **Multiple Profiles**: Create separate profiles for different mod sets (Overhaul, UI, QoL, etc.)
- **Profile Overview Dashboard**: See all profiles at a glance with version counts and applied status
- **Edit/Delete**: Modify profile name, description, or remove entirely with icon buttons
- **Active Profile Badge**: Header shows currently applied profile and version

## Version Groups
- **Per-Profile Versions**: Each profile can have multiple version groups (e.g., 2.4, alpha21.2)
- **Independent Staging**: Each version has its own isolated staging directory
- **Tab Navigation**: Quick switching between versions within a profile
- **Version-Specific Backups**: Backups are tied to specific versions, not global

## Mod Staging
- **Add Archive**: Dedicated button (package icon with +) to select and add ZIP files
- **Add Folder**: Dedicated button (folder icon with +) to select and add mod directories  
- **Auto-Extract ZIP**: ZIP files automatically extracted to proper folder structure on apply
- **Individual Removal**: Trash icon on each staged mod entry for selective removal
- **Refresh**: Update mod list after external changes to staging folder
- **Direct Folder Access**: Folder icon next to "Staged Mods" opens staging directory

## Mod Application
- **One-Click Apply**: Green checkmark icon button applies all staged mods
- **Automatic Backup**: Original game files backed up before first apply (per version)
- **One-Click Restore**: Circular arrow icon button restores to vanilla state
- **Smart Button States**: Buttons enable/disable based on context (mods staged, backup exists, etc.)
- **Visual Feedback**: Status messages confirm operations and show errors

## User Interface
- **Modern Dark Theme**: Professional dark UI with consistent color scheme
- **Icon-Only Buttons**: Clean, space-efficient interface using SVG icons throughout
  - Green checkmark: Apply Mods
  - Circular arrows: Restore/Refresh
  - Package with +: Add Archive
  - Folder with +: Add Folder
  - Pencil: Edit
  - Trash: Delete/Remove
  - Folder: Open Staging
  - Gear: Settings
- **Quick Start Guide**: Built-in 5-step guide on overview page
- **Responsive Layout**: Minimum 900x600px window size
- **Modal Dialogs**: Clean forms for creating/editing profiles and settings
- **Empty States**: Helpful hints when lists are empty

## Settings
- **Game Path Configuration**: Browse and select 7 Days to Die installation directory
- **Auto-Detection**: Default Steam path pre-filled (`C:\Program Files (x86)\Steam\steamapps\common\7 Days To Die`)
- **Validation**: Ensures selected directory has "Mods" subfolder
- **Icon Buttons**: Browse (folder), Save (floppy), Close (X)

## Data Management
- **JSON Storage**: Profiles and config stored in `%APPDATA%\7dtd-mod-manager\`
- **Isolated Profile Directories**: Each profile has its own folder with staging/backup subdirectories
- **Persistent Settings**: Game path and preferences saved between sessions
- **Profile Stats**: Track version count, applied versions, and total mods per profile

## Safety Features
- **Automatic Backups**: Original mods backed up before any changes
- **Confirmation Dialogs**: Delete and destructive operations require confirmation
- **Profile Isolation**: Mods in different profiles never mix
- **Version Isolation**: Each version group has independent staging and backups
- **Error Handling**: Clear error messages for common issues

## Steam Version Matching
- **Version Reminder**: Steam game version reminder shown when version is applied
- **Beta Instructions**: Guidance to set matching version in Steam's "Betas" tab
- **Version Tracking**: Applied version displayed in header badge and profile overview

## Developer Features
- **VS Code Integration**: Full debug configurations (F5 to launch)
- **Dev Mode**: `npm run dev` runs with nodemon for auto-restart
- **DevTools Access**: F12 in dev mode for console debugging
- **Debug Guide**: Comprehensive `.vscode/DEBUG_GUIDE.md` included

## Planned Features (Future)
- Light theme option
- Drag-and-drop mod files into app window
- Mod conflict detection
- Progress indicators for large file operations
- Mod load order management
- Export/import profile configurations
- Multi-language support
