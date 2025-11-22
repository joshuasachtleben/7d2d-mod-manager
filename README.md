# 7 Days to Die Mod Manager

A modern, desktop application for managing mods in 7 Days to Die with support for multiple profiles, version groups, and automatic backups.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)
![Electron](https://img.shields.io/badge/electron-39.2.3-blue.svg)

## 🎮 Overview

Organize your 7 Days to Die mods by type (Overhaul, UI, QoL) and game version (A21.2, 2.4) with an intuitive desktop interface. Safely test mods with automatic backups and version-specific staging directories.

## 📸 Screenshots

### Profile Overview Dashboard
![Profile Overview](./images/screen-1.png)

### Settings
![Settings](./images/screen-2.png)

### Profile Details with Staged Mods
![Profile Details](./images/screen-3.png)

### Mod Management Interface
![Mod Management](./images/screen-4.png)

### Version with No Mods Staged
![No Mods](./images/screen-5.png)

### Profile with No Version Groups
![No Version Groups](./images/screen-6.png)

## ✨ Key Features

### Profile System
- **Logical Grouping**: Organize mods by type (e.g., "Overhaul Mods", "UI Enhancements")
- **Version Groups**: Manage mods for different game versions within each profile (e.g., 2.4, alpha21.2)
- **Independent Staging**: Each version has its own mod staging directory
- **Profile Overview**: Dashboard showing version groups, applied status, and total mod counts

### Mod Management
- **Archive Support**: Add ZIP files via dedicated "Add Archive" button
- **Folder Support**: Add mod folders via dedicated "Add Folder" button
- **Auto-Extract**: ZIP archives automatically extracted to proper folder structure
- **Individual Removal**: Remove specific mods from staging with trash icon button
- **Automatic Backups**: Original game files backed up before applying mods (version-specific)
- **One-Click Apply/Restore**: Apply or restore mods per version group with icon buttons
- **Mod Refresh**: Update staged mods list with refresh button

### Modern Interface
- **Dark Theme**: Professional dark UI with consistent styling
- **Icon-Only Buttons**: Clean, space-efficient interface with SVG icons
- **Visual Status**: See which versions have mods applied with badges
- **Quick Navigation**: Tab-based version switching and overview dashboard
- **Active Profile Badge**: Header shows currently applied profile and version
- **Quick Start Guide**: Built-in 5-step guide for new users
- **Settings Management**: Configure game path with auto-detected Steam defaults

## 📦 Installation

### Prerequisites
- Windows 10/11
- Node.js 18.x or higher
- npm 8.x or higher
- 7 Days to Die installed

### Setup

```powershell
# Clone the repository
git clone https://github.com/joshuasachtleben/7dtd-mod-manager.git
cd 7dtd-mod-manager

# Install dependencies
npm install

# Start the application
npm start
```

## 🚀 Quick Start

1. **First Launch**: Configure your 7 Days to Die installation directory
   - Default path auto-fills: `C:\Program Files (x86)\Steam\steamapps\common\7 Days To Die`
   - Click Browse to select a different location

2. **Create a Profile**: 
   - Click "+ Add Profile"
   - Enter profile name (e.g., "Overhaul Mods")
   - Add description (optional)

3. **Add Version Groups**:
   - Click "+ Add Version" 
   - Enter game version (e.g., "A21.2", "A22.0")
   - Repeat for each version you want to manage

4. **Stage Mods**:
   - Select a version tab
   - Click "+ Add Archive" button (package icon) to add ZIP files
   - Or click "+ Add Folder" button (folder icon) to add mod directories
   - Or click folder icon next to "Staged Mods" to open staging folder directly
   - Remove individual mods using trash icon on each entry

5. **Apply Mods**:
   - Click green checkmark button (Apply Mods) for the selected version
   - Original files are automatically backed up (per version)
   - Staged mods are copied to game directory
   - Active profile badge appears in header

6. **Switch Versions**:
   - Click circular arrow button (Restore Original) to remove current mods
   - Switch to different version tab
   - Apply mods for that version
   - Set matching version in Steam's "Betas" tab

## 📖 Documentation

Additional documentation:

- **[Features](./FEATURES.md)** - Complete feature list
- **[Troubleshooting](./docs/TROUBLESHOOTING.md)** - Common issues and solutions
- **[VS Code Debug Guide](./.vscode/DEBUG_GUIDE.md)** - Debugging with VS Code (F5)

## 🛠️ Development

```powershell
# Run in development mode (with auto-restart)
npm run dev

# Run normally
npm start

# Debug in VS Code
F5 (see .vscode/DEBUG_GUIDE.md)

# Build for production
npm run build
```

## 📝 Project Structure

```
7dtd-mod-manager/
├── src/
│   ├── main.js              # Electron main process
│   ├── preload.js           # IPC bridge
│   └── managers/            # Core business logic
├── ui/
│   ├── index.html           # Main UI
│   ├── styles/              # CSS files
│   └── scripts/             # Frontend JavaScript
├── docs/                    # Documentation
├── .vscode/                 # VS Code configuration
└── package.json             # Dependencies and scripts
```

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- Inspired by the 7 Days to Die modding community and the lack of a simple mod manager

## 🐛 Issues & Support

- Report bugs via [GitHub Issues](https://github.com/joshuasachtleben/7dtd-mod-manager/issues)
- Check [Troubleshooting Guide](./docs/TROUBLESHOOTING.md)
- Join discussions in [GitHub Discussions](https://github.com/joshuasachtleben/7dtd-mod-manager/discussions)

## Building

To build the application for distribution:

```
npm run build
```

## License

MIT
