; Scrawly offline Windows setup.
;
; Everything the app needs is inside the installer: a private Python runtime,
; all Python packages and the headless crawler browser. The setup never
; downloads anything, so it also works on a machine without internet.
;
; Build:  makensis -DSTAGE=<staged files> -DVERSION=<version> -DOUTFILE=<setup.exe> offline.nsi
; The build script is scripts/build_offline_windows.py.

Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!ifndef VERSION
  !define VERSION "1.3.0"
!endif
!ifndef STAGE
  !error "STAGE is required (the folder that holds runtime, browsers, src and ui)"
!endif
!ifndef OUTFILE
  !define OUTFILE "Scrawly-Windows-Setup.exe"
!endif
!ifndef APPSIZEKB
  !define APPSIZEKB "1200000"
!endif

!define APPNAME "Scrawly"
!define COMPANY "Sina Ahmadi (farsico)"
!define UNINST_KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Scrawly"

Name "${APPNAME} ${VERSION}"
OutFile "${OUTFILE}"
InstallDir "$PROFILE\Scrawly"
InstallDirRegKey HKCU "Software\Scrawly" "InstallDir"
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 64
CRCCheck on

!define MUI_ABORTWARNING
!define MUI_ICON "${STAGE}\assets\icons\scrawly.ico"
!define MUI_UNICON "${STAGE}\assets\icons\scrawly.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\runtime\pythonw.exe"
!define MUI_FINISHPAGE_RUN_FUNCTION "LaunchScrawly"
!define MUI_FINISHPAGE_RUN_TEXT "Open Scrawly"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Section "Install"
  SetOutPath "$INSTDIR"

  ; Replace the program files of an older install. Audits and settings live in
  ; %APPDATA%\Scrawly and are never touched here.
  RMDir /r "$INSTDIR\runtime"
  RMDir /r "$INSTDIR\browsers"
  RMDir /r "$INSTDIR\src"
  RMDir /r "$INSTDIR\ui"
  RMDir /r "$INSTDIR\assets"
  RMDir /r "$INSTDIR\config"
  RMDir /r "$INSTDIR\docs"
  Delete "$INSTDIR\*.md"
  Delete "$INSTDIR\*.txt"
  Delete "$INSTDIR\*.toml"
  Delete "$INSTDIR\*.bat"

  DetailPrint "Copying Scrawly, its Python runtime and the crawler browser..."
  DetailPrint "Everything is included: this install makes no internet downloads."
  File /r "${STAGE}\*"

  CreateShortCut "$SMPROGRAMS\Scrawly.lnk" "$INSTDIR\runtime\pythonw.exe" \
    '"$INSTDIR\Scrawly.pyw"' "$INSTDIR\assets\icons\scrawly.ico" 0 SW_SHOWNORMAL "" \
    "Scrawly: free SEO and GEO site audit"
  CreateShortCut "$DESKTOP\Scrawly.lnk" "$INSTDIR\runtime\pythonw.exe" \
    '"$INSTDIR\Scrawly.pyw"' "$INSTDIR\assets\icons\scrawly.ico" 0 SW_SHOWNORMAL "" \
    "Scrawly: free SEO and GEO site audit"

  WriteUninstaller "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\Scrawly" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "Scrawly ${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "${COMPANY}"
  WriteRegStr HKCU "${UNINST_KEY}" "DisplayIcon" "$INSTDIR\assets\icons\scrawly.ico"
  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${UNINST_KEY}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1
  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" ${APPSIZEKB}
SectionEnd

Function LaunchScrawly
  Exec '"$INSTDIR\runtime\pythonw.exe" "$INSTDIR\Scrawly.pyw"'
FunctionEnd

Section "Uninstall"
  Delete "$SMPROGRAMS\Scrawly.lnk"
  Delete "$DESKTOP\Scrawly.lnk"
  DeleteRegKey HKCU "${UNINST_KEY}"
  DeleteRegKey HKCU "Software\Scrawly"
  RMDir /r "$INSTDIR"
  IfSilent +2
  MessageBox MB_ICONINFORMATION "Scrawly was removed. Your audits and settings in %APPDATA%\Scrawly were kept."
SectionEnd
