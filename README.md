# Direct Uploader

**Author:** Rahul Sharma <rahulsharma841990@gmail.com>

A lightweight Windows developer utility to upload files/folders to a server via SFTP using VS Code's `.vscode/sftp.json` configuration.

## Features
- Integrates with Windows Explorer Right-Click Menu.
- Automatically finds `.vscode/sftp.json` in parent directories.
- Remote path calculation acts same as VS Code SFTP: `remote_root + relative_path`.
- Progress monitoring in a small floating window.
- Auto-closes on success.

## Installation

### User Installation (Universal)
1. Unzip the provided package.
2. Double-click **`Manual_Install.bat`**.
3. The application is now installed and ready to use. Right-click any file and select **"Upload to Server"**.

### Developer Build
1. **Build the Application**:
   Run the following command to generate the executable:
   ```bash
   npm run pack
   ```
   This will create a `dist/win-unpacked` folder.

2. **Register Context Menu**:
   - Run the setup script to generate the registry file:
     ```bash
     node setup_reg.js
     ```
   - This will create `install.reg`.
   - Double-click `install.reg` to apply settings to Windows Registry.

## details
**Author:** Rahul Sharma
**Contact:** rahulsharma841990@gmail.com

## Configuration (`.vscode/sftp.json`)

Supports standard options:
```json
{
  "host": "example.com",
  "port": 22,
  "username": "user",
  "privateKey": "C:/kp.pem",
  "remotePath": "/var/www/html"
}
```
