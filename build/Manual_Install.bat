@echo off
setlocal
title Direct Uploader Installer

echo ==================================================
echo      Direct Uploader Installation Script
echo ==================================================
echo.

:: 1. Define Install Directory
set "INSTALL_DIR=%LOCALAPPDATA%\Programs\DirectUploader"
echo Installing to: %INSTALL_DIR%
echo.

:: 2. Create Directory
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"

:: 3. Copy Files
echo Copying files...
xcopy /E /I /Y "win-unpacked\*" "%INSTALL_DIR%\" >nul
if %errorlevel% neq 0 (
    echo Error copying files. Make sure you extracted all files properly.
    pause
    exit /b %errorlevel%
)

:: 4. Generate & Run Registry Script
echo Registering context menu...
set "EXE_PATH=%INSTALL_DIR%\direct-uploader.exe"
:: Escape backslashes for REG file
set "ESC_EXE_PATH=%EXE_PATH:\=\\%"

set "REG_FILE=%TEMP%\du_install.reg"

(
echo Windows Registry Editor Version 5.00
echo.
echo [HKEY_CURRENT_USER\Software\Classes\*\shell\DirectUploader]
echo @="Upload to Server"
echo "Icon"="%ESC_EXE_PATH%"
echo.
echo [HKEY_CURRENT_USER\Software\Classes\*\shell\DirectUploader\command]
echo @="\"%ESC_EXE_PATH%\" \"%%1\""
echo.
echo [HKEY_CURRENT_USER\Software\Classes\Directory\shell\DirectUploader]
echo @="Upload to Server"
echo "Icon"="%ESC_EXE_PATH%"
echo.
echo [HKEY_CURRENT_USER\Software\Classes\Directory\shell\DirectUploader\command]
echo @="\"%ESC_EXE_PATH%\" \"%%1\""
echo.
echo [HKEY_CURRENT_USER\Software\Classes\Directory\Background\shell\DirectUploader]
echo @="Upload to Server"
echo "Icon"="%ESC_EXE_PATH%"
echo.
echo [HKEY_CURRENT_USER\Software\Classes\Directory\Background\shell\DirectUploader\command]
echo @="\"%ESC_EXE_PATH%\" \"%%V\""
) > "%REG_FILE%"

reg import "%REG_FILE%"
del "%REG_FILE%"

echo.
echo ==================================================
echo      Installation Complete! 
echo ==================================================
echo.
echo You can now right-click any file/folder and select "Upload to Server".
echo.
pause
