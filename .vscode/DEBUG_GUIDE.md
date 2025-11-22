# VS Code Debug Guide

## Quick Start

### Running the Application

**Method 1: Using Debug Panel (F5)**
1. Open VS Code
2. Press `F5` or go to Run → Start Debugging
3. Select "Launch Electron App" from the dropdown
4. Application starts with DevTools open

**Method 2: Using Tasks**
1. Press `Ctrl+Shift+P`
2. Type "Tasks: Run Task"
3. Select "Start Application (Dev Mode)"

**Method 3: Using NPM Scripts**
- Open integrated terminal (`Ctrl+` `)
- Run `npm start` or `npm run dev`

## Debug Configurations

### 1. Launch Electron App
**Purpose**: Quick launch with development tools enabled  
**Usage**: Press `F5`  
**Features**:
- Starts app with `--dev` flag
- Opens DevTools automatically
- Console output in integrated terminal
- Environment set to development

### 2. Launch Electron (Main Process)
**Purpose**: Debug the backend (main process)  
**Usage**: Select from debug dropdown  
**Features**:
- Breakpoints in `src/main.js` and managers
- Step through backend code
- Inspect IPC handlers
- Skip Node.js internals

### 3. Attach to Renderer Process
**Purpose**: Debug the frontend (UI)  
**Usage**: Use compound configuration  
**Features**:
- Debug HTML/CSS/JavaScript
- Breakpoints in `ui/scripts/app.js`
- Inspect DOM elements
- Network monitoring

### 4. Debug Full App (Main + Renderer)
**Purpose**: Debug both backend and frontend simultaneously  
**Usage**: Select compound configuration  
**Features**:
- Complete debugging experience
- Both processes at once
- Full IPC debugging
- Comprehensive troubleshooting

## Available Tasks

Access via `Ctrl+Shift+P` → "Tasks: Run Task"

### Development Tasks
- **Install Dependencies** - Run `npm install`
- **Start Application** - Launch in normal mode
- **Start Application (Dev Mode)** - Launch with DevTools
- **Build Application** - Create installer

### Maintenance Tasks
- **Clean Install** - Remove node_modules and reinstall
- **Open App Data Folder** - Quick access to user data

## Debugging Workflow

### Debug Backend (Main Process)
1. Set breakpoints in `src/main.js` or `src/managers/*.js`
2. Press `F5` and select "Launch Electron (Main Process)"
3. Trigger the functionality
4. VS Code pauses at breakpoints
5. Inspect variables, step through code

**Example**: Debug mod application
```javascript
// src/managers/ModManager.js
async applyMods(profileId) {
  debugger; // Execution will pause here
  const profile = this.profileManager.getProfile(profileId);
  // ... rest of code
}
```

### Debug Frontend (Renderer Process)
1. Set breakpoints in `ui/scripts/app.js`
2. Launch app with "Launch Electron App"
3. Interact with UI
4. Check DevTools console for errors
5. Inspect DOM elements

**Example**: Debug button click
```javascript
// ui/scripts/app.js
async function applyMods() {
  debugger; // Execution will pause here
  if (!currentProfile) return;
  // ... rest of code
}
```

### Debug IPC Communication
1. Set breakpoints on both sides:
   - Main: `ipcMain.handle()` in `src/main.js`
   - Renderer: `window.api.*()` calls in `ui/scripts/app.js`
2. Use compound configuration
3. Step through both processes

**Example**: Debug profile creation
```javascript
// Main Process (src/main.js)
ipcMain.handle('profile:create', async (event, profileData) => {
  debugger; // Backend breakpoint
  return profileManager.createProfile(profileData);
});

// Renderer Process (ui/scripts/app.js)
async function saveProfile() {
  debugger; // Frontend breakpoint
  const result = await window.api.profile.create(profileData);
}
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `F5` | Start Debugging |
| `Ctrl+Shift+D` | Open Debug Panel |
| `F9` | Toggle Breakpoint |
| `F10` | Step Over |
| `F11` | Step Into |
| `Shift+F11` | Step Out |
| `Ctrl+Shift+F5` | Restart Debugging |
| `Shift+F5` | Stop Debugging |
| `Ctrl+` ` | Open Terminal |
| `Ctrl+Shift+P` | Command Palette |

## Debug Console Commands

When debugging, use the Debug Console:

```javascript
// Check variable values
currentProfile

// Execute functions
await window.api.config.get()

// Inspect objects
JSON.stringify(config, null, 2)

// Test IPC calls
await window.api.profile.getAll()
```

## Breakpoints

### Conditional Breakpoints
Right-click in gutter → Add Conditional Breakpoint
```javascript
profileId === 'specific-id'
```

### Logpoints
Right-click in gutter → Add Logpoint
```javascript
Profile loaded: {profileId}
```

## Common Debug Scenarios

### Scenario 1: Profile Not Saving
1. Set breakpoint in `ui/scripts/app.js` → `saveProfile()`
2. Set breakpoint in `src/main.js` → `ipcMain.handle('profile:create')`
3. Set breakpoint in `src/managers/ProfileManager.js` → `createProfile()`
4. Click Save in UI
5. Step through each layer

### Scenario 2: Mods Not Applying
1. Set breakpoint in `ui/scripts/app.js` → `applyMods()`
2. Set breakpoint in `src/managers/ModManager.js` → `applyMods()`
3. Check `getStagedMods()` result
4. Verify file operations with breakpoints

### Scenario 3: UI State Issues
1. Open DevTools (automatic in dev mode)
2. Check Console for errors
3. Inspect `currentProfile` variable
4. Check Elements tab for DOM issues

## Tips & Tricks

### Quick Restart
- Save changes → `Ctrl+Shift+F5` to restart with new code
- Hot reload not supported (Electron limitation)

### Multiple Debug Sessions
- Can run debugger and terminal simultaneously
- Useful for comparing outputs

### DevTools
- Always open in dev mode (`--dev` flag)
- Use Elements, Console, Network, Sources tabs
- Set breakpoints directly in Sources tab

### Console Logging
```javascript
// Main Process logs
console.log('Main:', data); // Appears in VS Code Debug Console

// Renderer Process logs
console.log('Renderer:', data); // Appears in Electron DevTools Console
```

### Watch Expressions
1. Open Debug panel
2. Add to Watch section
3. Monitor values in real-time

**Useful watches**:
```javascript
currentProfile
config.gamePath
profiles.length
elements.btnApplyMods.disabled
```

## Performance Profiling

### CPU Profile
1. Open DevTools → Performance tab
2. Click Record
3. Perform actions
4. Stop recording
5. Analyze flame chart

### Memory Leaks
1. DevTools → Memory tab
2. Take heap snapshot
3. Use app
4. Take another snapshot
5. Compare for leaks

## Configuration Files

### .vscode/launch.json
Defines debug configurations

### .vscode/tasks.json
Defines runnable tasks

### .vscode/settings.json
Project-specific VS Code settings

### .vscode/extensions.json
Recommended extensions for this project

## Recommended Extensions

VS Code will prompt to install these:

1. **ESLint** - JavaScript linting
2. **Prettier** - Code formatting
3. **JavaScript Debugger** - Enhanced debugging
4. **Code Runner** - Quick code execution

Install via: Extensions panel → Search → Install

## Troubleshooting Debug Issues

### Issue: Breakpoints not hitting
- Ensure debug configuration is running
- Check file paths are correct
- Verify code is actually executing
- Try adding `debugger;` statement

### Issue: "Cannot connect to runtime process"
- Ensure no other instance is running
- Kill all node.exe/electron.exe processes
- Restart VS Code
- Reinstall node_modules

### Issue: DevTools not opening
- Check `--dev` flag is in launch config
- Manually open with `Ctrl+Shift+I` in app
- Verify Electron version compatibility

### Issue: Variables show "undefined"
- Wait for async operations to complete
- Check scope (main vs renderer)
- Use await for promises
- Verify variable initialization

## Next Steps

1. **Install recommended extensions**
   - Open Extensions panel (`Ctrl+Shift+X`)
   - Install ESLint, Prettier, etc.

2. **Try a debug session**
   - Press `F5`
   - Set a breakpoint in `src/main.js`
   - Trigger functionality

3. **Explore DevTools**
   - Launch with `npm run dev`
   - Experiment with Console, Elements, Network tabs

4. **Practice IPC debugging**
   - Use compound configuration
   - Debug a profile creation flow
   - Track data from UI to backend

---

**Happy Debugging!** 🐛🔧
