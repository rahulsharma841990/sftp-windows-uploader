const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const SftpClient = require('ssh2-sftp-client');

let mainWindow;

// Prevent multiple instances if you want, but for a context menu tool, 
// allowing parallel uploads (multiple windows) might be fine or even desired.
// For now, we'll allow multiple instances.

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
  const windowWidth = 300;
  const windowHeight = 100;

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: screenWidth - windowWidth - 20, // 20px padding from right
    y: screenHeight - windowHeight - 20, // 20px padding from bottom
    frame: false,
    transparent: true, // simplified aesthetic
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false // For simplicity in this small internal tool
    },
    show: false // Show only when ready
  });

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

function getTargetPath() {
  // Production: exe path_to_file
  // Dev: electron . path_to_file
  // We need to find the first argument that is a valid filesystem path and not the executable or script
  
  const args = process.argv;
  // Naive filter: look for the last argument usually, or one that isn't a flag
  // In packaged app, args[1] is usually the argument passed
  // In dev, args[2] might be it.
  
  // Let's iterate backwards.
  for (let i = args.length - 1; i >= 0; i--) {
     if (args[i] && !args[i].startsWith('--') && args[i] !== '.' && args[i] !== process.execPath && !args[i].endsWith('main.js')) {
         // rudimentary check if looking like a path
         return args[i];
     }
  }
  return null;
}

async function findSftpConfig(startPath) {
  let currentDir = fs.lstatSync(startPath).isDirectory() ? startPath : path.dirname(startPath);
  const { root } = path.parse(currentDir);

  while (true) {
    const configPath = path.join(currentDir, '.vscode', 'sftp.json');
    if (fs.existsSync(configPath)) {
      try {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        return { config, projectRoot: currentDir };
      } catch (e) {
        throw new Error('Invalid sftp.json format');
      }
    }

    if (currentDir === root) break;
    currentDir = path.dirname(currentDir);
  }
  return null;
}

// Main logic
app.whenReady().then(async () => {
  const targetPath = getTargetPath();
  
  createWindow();

  // Wait for window to be ready to receive messages
  mainWindow.webContents.on('did-finish-load', async () => {
    if (!targetPath) {
        mainWindow.webContents.send('status', { type: 'error', message: 'No file selected.' });
         setTimeout(() => app.quit(), 3000);
         return;
    }

    try {
        mainWindow.webContents.send('status', { type: 'info', message: 'Looking for config...' });
        
        const configData = await findSftpConfig(targetPath);
        if (!configData) {
            mainWindow.webContents.send('status', { type: 'error', message: 'No .vscode/sftp.json found.' });
             setTimeout(() => app.quit(), 3000);
             return;
        }

        const { config, projectRoot } = configData;
        
        // Calculate remote path
        // remotePath in config is usually the root of the project on server
        // We need to append the relative path from projectRoot to targetPath
        const relativePath = path.relative(projectRoot, targetPath);
        // Normalize windows path to slashes
        const remoteRelPath = relativePath.split(path.sep).join('/');
        const remoteFull = path.posix.join(config.remotePath, remoteRelPath);

        await upload(config, targetPath, remoteFull);

    } catch (error) {
        console.error(error);
        if (mainWindow && !mainWindow.isDestroyed()) {
             mainWindow.webContents.send('status', { type: 'error', message: error.message });
             setTimeout(() => app.quit(), 4000);
        }
    }
  });
});

async function upload(config, localPath, remotePath) {
    const sftp = new SftpClient();
    mainWindow.webContents.send('status', { type: 'info', message: 'Connecting...' });

    try {
        await sftp.connect({
            host: config.host,
            port: config.port || 22,
            username: config.username,
            password: config.password,
            privateKey: config.privateKey ? fs.readFileSync(config.privateKey) : undefined,
            // Add other supported options if needed
        });

        mainWindow.webContents.send('status', { type: 'info', message: 'Uploading...' });

        const isDir = fs.lstatSync(localPath).isDirectory();

        if (isDir) {
             // Upload directory
             // ssh2-sftp-client's uploadDir is handy
             sftp.on('upload', (info) => {
                 mainWindow.webContents.send('progress', { 
                     message: `Uploading ${info.source}`,
                     percent: null // sftp client doesn't give easy total percent for dir, maybe just show file name
                 });
             });
             
             await sftp.uploadDir(localPath, remotePath);
        } else {
            // Upload single file
            // fastPut or put
            await sftp.put(localPath, remotePath);
        }

        mainWindow.webContents.send('status', { type: 'success', message: 'Upload Complete' });
        
        // Auto close
        setTimeout(() => {
            app.quit();
        }, 2000);

    } catch (err) {
        throw err;
    } finally {
        await sftp.end();
    }
}
