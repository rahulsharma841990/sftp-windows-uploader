!macro customInstall
  DetailPrint "Registering Direct Uploader context menu..."
  
  ; File context menu
  WriteRegStr HKCU "Software\Classes\*\shell\DirectUploader" "" "Upload to Server"
  WriteRegStr HKCU "Software\Classes\*\shell\DirectUploader" "Icon" "$INSTDIR\direct-uploader.exe"
  WriteRegStr HKCU "Software\Classes\*\shell\DirectUploader\command" "" "\"$INSTDIR\direct-uploader.exe\" \"%1\""

  ; Folder context menu
  WriteRegStr HKCU "Software\Classes\Directory\shell\DirectUploader" "" "Upload to Server"
  WriteRegStr HKCU "Software\Classes\Directory\shell\DirectUploader" "Icon" "$INSTDIR\direct-uploader.exe"
  WriteRegStr HKCU "Software\Classes\Directory\shell\DirectUploader\command" "" "\"$INSTDIR\direct-uploader.exe\" \"%1\""

  ; Folder background context menu
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\DirectUploader" "" "Upload to Server"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\DirectUploader" "Icon" "$INSTDIR\direct-uploader.exe"
  WriteRegStr HKCU "Software\Classes\Directory\Background\shell\DirectUploader\command" "" "\"$INSTDIR\direct-uploader.exe\" \"%V\""
!macroend

!macro customUninstall
  DetailPrint "Removing Direct Uploader context menu..."

  ; Remove File context menu
  DeleteRegKey HKCU "Software\Classes\*\shell\DirectUploader"

  ; Remove Folder context menu
  DeleteRegKey HKCU "Software\Classes\Directory\shell\DirectUploader"

  ; Remove Folder background context menu
  DeleteRegKey HKCU "Software\Classes\Directory\Background\shell\DirectUploader"
!macroend
