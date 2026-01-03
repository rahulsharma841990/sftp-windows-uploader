const fs = require('fs');
const path = require('path');

const exePath = path.join(__dirname, 'dist', 'win-unpacked', 'direct-uploader.exe');
const regTemplate = `Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\\*\\shell\\DirectUploader]
@="Upload to Server"
"Icon"="TARGET_EXE"

[HKEY_CLASSES_ROOT\\*\\shell\\DirectUploader\\command]
@="\\"TARGET_EXE\\" \\"%1\\""

[HKEY_CLASSES_ROOT\\Directory\\shell\\DirectUploader]
@="Upload to Server"
"Icon"="TARGET_EXE"

[HKEY_CLASSES_ROOT\\Directory\\shell\\DirectUploader\\command]
@="\\"TARGET_EXE\\" \\"%1\\""

[HKEY_CLASSES_ROOT\\Directory\\Background\\shell\\DirectUploader]
@="Upload to Server"
"Icon"="TARGET_EXE"

[HKEY_CLASSES_ROOT\\Directory\\Background\\shell\\DirectUploader\\command]
@="\\"TARGET_EXE\\" \\"%V\\""
`;

if (!fs.existsSync(exePath)) {
    console.error('Error: direct-uploader.exe not found at:', exePath);
    console.error('Please run "npm run dist" first.');
    process.exit(1);
}

// Escape backslashes for reg file
const escapedPath = exePath.replace(/\\/g, '\\\\');
const regContent = regTemplate.replace(/TARGET_EXE/g, escapedPath);

fs.writeFileSync('install.reg', regContent);

console.log('Successfully created install.reg!');
console.log('Double-click "install.reg" to register the context menu.');
