; Custom installer script for Pharmacy POS

; Modern UI
!include "MUI2.nsh"

; General settings
Name "Pharmacy POS"
OutFile "Pharmacy-POS-Installer.exe"
InstallDir "$PROGRAMFILES\Pharmacy POS"
InstallDirRegKey HKLM "Software\Pharmacy POS" "InstallPath"
RequestExecutionLevel admin

; Interface settings
!define MUI_ABORTWARNING
!define MUI_ICON "assets\icon.ico"
!define MUI_UNICON "assets\icon.ico"

; Pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE.txt"
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_WELCOME
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Languages
!insertmacro MUI_LANGUAGE "English"

; Installer sections
Section "Main Program" SecMain
  SectionIn RO
  
  SetOutPath "$INSTDIR"
  
  ; Main application files
  File /r "dist\*"
  File /r "dist-electron\*"
  File /r "node_modules\*"
  File "package.json"
  
  ; Create shortcuts
  CreateDirectory "$SMPROGRAMS\Pharmacy POS"
  CreateShortCut "$SMPROGRAMS\Pharmacy POS\Pharmacy POS.lnk" "$INSTDIR\main.js" "" "$INSTDIR\assets\icon.ico" 0
  CreateShortCut "$DESKTOP\Pharmacy POS.lnk" "$INSTDIR\main.js" "" "$INSTDIR\assets\icon.ico" 0
  
  ; Registry entries for uninstall
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS" "DisplayName" "Pharmacy POS"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS" "UninstallString" "$INSTDIR\uninstall.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS" "DisplayIcon" "$INSTDIR\assets\icon.ico"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS" "Publisher" "Pharmacy POS"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS" "InstallLocation" "$INSTDIR"
  
  ; Create uninstaller
  WriteUninstaller "$INSTDIR\uninstall.exe"
SectionEnd

Section "Database" SecDatabase
  SetOutPath "$INSTDIR\data"
  
  ; Create data directory if it doesn't exist
  IfFileExists "$INSTDIR\data\pharmacy.db" DatabaseExists
    ; Copy initial database if it doesn't exist
    File "database\pharmacy.db"
  DatabaseExists:
SectionEnd

; Uninstaller section
Section "Uninstall"
  Delete "$INSTDIR\uninstall.exe"
  
  ; Remove shortcuts
  Delete "$SMPROGRAMS\Pharmacy POS\*.*"
  RMDir "$SMPROGRAMS\Pharmacy POS"
  Delete "$DESKTOP\Pharmacy POS.lnk"
  
  ; Remove files and directories
  RMDir /r "$INSTDIR\dist"
  RMDir /r "$INSTDIR\dist-electron"
  RMDir /r "$INSTDIR\node_modules"
  Delete "$INSTDIR\package.json"
  RMDir /r "$INSTDIR"
  
  ; Remove registry entries
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Pharmacy POS"
  DeleteRegKey HKLM "Software\Pharmacy POS"
SectionEnd

; Component descriptions
LangString DESC_SecMain ${LANG_ENGLISH} "Main application files"
LangString DESC_SecDatabase ${LANG_ENGLISH} "Database files and initial data"

!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} $(DESC_SecMain)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDatabase} $(DESC_SecDatabase)
!insertmacro MUI_FUNCTION_DESCRIPTION_END
