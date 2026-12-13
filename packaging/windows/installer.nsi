; Scrawly Windows setup wizard.
;
; Runs the same PowerShell installer that the one-line install uses, so the
; setup.exe and `irm .../install.ps1 | iex` produce the same install.
;
; Build:  makensis -DROOT=<repo> -DVERSION=<version> packaging\windows\installer.nsi

Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!ifndef VERSION
  !define VERSION "1.3.0"
!endif
!ifndef ROOT
  !define ROOT "..\.."
!endif

!define APPNAME "Scrawly"
!define COMPANY "Sina Ahmadi (farsico)"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Scrawly"

Name "${APPNAME} ${VERSION}"
OutFile "${ROOT}\dist-release\Scrawly-${VERSION}-Windows-Setup.exe"
InstallDir "$PROFILE\Scrawly"
InstallDirRegKey HKCU "Software\Scrawly" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma

!define MUI_ABORTWARNING
!define MUI_ICON "${ROOT}\assets\icons\scrawly.ico"
!define MUI_UNICON "${ROOT}\assets\icons\scrawly.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Scrawly.bat"
!define MUI_FINISHPAGE_RUN_TEXT "Open Scrawly"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\INSTALL.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Show the install notes"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
  SetOutPath "$TEMP\ScrawlySetup"
  File "${ROOT}\install.ps1"
  File "${ROOT}\README.md"
  File "${ROOT}\README.en.md"

  DetailPrint "Installing Scrawly. This downloads Python packages and the crawler browser..."
  DetailPrint "It can take several minutes on the first install."
  nsExec::ExecToLog 'powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$TEMP\ScrawlySetup\install.ps1"'
  Pop $0
  ${If} $0 != 0
    MessageBox MB_ICONSTOP "Scrawly could not be installed (exit code $0).$\r$\n$\r$\nRun PowerShell as a normal user and try again. See https://github.com/farsico/scrawly-seo-crawler for help."
    Abort
  ${EndIf}

  SetOutPath "$INSTDIR"
  File /oname=INSTALL.txt "${ROOT}\packaging\INSTALL.txt"
  File /oname=README.md "${ROOT}\README.md"
  File /oname=README.en.md "${ROOT}\README.en.md"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\Scrawly" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "Scrawly ${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${COMPANY}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\Scrawly.bat"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1

  RMDir /r "$TEMP\ScrawlySetup"
SectionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\Scrawly.lnk"
  Delete "$DESKTOP\Scrawly.lnk"
  DeleteRegKey HKCU "${UNINST_KEY}"
  DeleteRegKey HKCU "Software\Scrawly"
  RMDir /r "$INSTDIR"
  MessageBox MB_ICONINFORMATION "Scrawly was removed. Your audits and settings in %APPDATA%\Scrawly were kept."
SectionEnd
