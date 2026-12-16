; Ordem Foco — assistente de instalação completo (referência/reserva).
;
; No GitHub Actions quem gera o instalador é o electron-builder direto
; (electron-builder --win nsis, ver .github/workflows/gerar-instalador-windows.yml
; e windows/package.json, com atalho na Área de Trabalho criado).
; Este arquivo é o mesmo assistente usado na geração local/manual:
; depois de "electron-builder --win dir" dentro de windows/, rodar
; makensis em windows/build/installer.nsi gera dist/Ordem-Foco-Instalador-1.0.0.exe
; a partir de dist/win-unpacked (precisa de build/icon.ico ao lado).
;
Unicode True
RequestExecutionLevel user
SetCompressor /SOLID lzma

!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

Name "Ordem Foco"
OutFile "..\dist\Ordem-Foco-Instalador-1.0.0.exe"
InstallDir "$LOCALAPPDATA\Programs\Ordem Foco"
InstallDirRegKey HKCU "Software\Ordem Foco" "InstallDir"
BrandingText "Ordem Foco 1.0.0"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Ordem Foco.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o Ordem Foco agora"

Var ApOptDesktop
Var ApOptStartup
Var ApChkDesktop
Var ApChkStartup

; ---------- páginas do assistente ----------
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
Page custom ApOptionsPageCreate ApOptionsPageLeave
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

!insertmacro MUI_LANGUAGE "PortugueseBR"

; ---------- página de opções adicionais ----------
Function ApOptionsPageCreate
  !insertmacro MUI_HEADER_TEXT "Escolha o Local da Instalação" "Escolha as opções adicionais de instalação do Ordem Foco."
  nsDialogs::Create 1018
  Pop $0
  ${If} $0 == error
    Abort
  ${EndIf}

  ${NSD_CreateLabel} 0 0 100% 22u "Escolha as opções adicionais de instalação do Ordem Foco:"
  Pop $1

  ${NSD_CreateCheckbox} 12u 28u 100% 14u "Criar atalho na Área de Trabalho (Desktop)"
  Pop $ApChkDesktop
  ${NSD_Check} $ApChkDesktop

  ${NSD_CreateCheckbox} 12u 50u 100% 14u "Iniciar o Ordem Foco junto com o Windows"
  Pop $ApChkStartup

  ${NSD_CreateLabel} 12u 78u 96% 42u "O aplicativo abre o Ordem Foco do site em janela própria, sempre na versão mais nova, sem precisar reinstalar. Precisa de internet para abrir."
  Pop $1

  nsDialogs::Show
FunctionEnd

Function ApOptionsPageLeave
  ${NSD_GetState} $ApChkDesktop $ApOptDesktop
  ${NSD_GetState} $ApChkStartup $ApOptStartup
FunctionEnd

; ---------- instalação ----------
Section "Ordem Foco" SecMain
  SetOutPath "$INSTDIR"
  File /r "..\dist\win-unpacked\*.*"

  WriteUninstaller "$INSTDIR\Desinstalar Ordem Foco.exe"
  WriteRegStr HKCU "Software\Ordem Foco" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "DisplayName" "Ordem Foco 1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "UninstallString" '"$INSTDIR\Desinstalar Ordem Foco.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "DisplayIcon" "$INSTDIR\Ordem Foco.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "Publisher" "Wéverton"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco" "NoRepair" 1

  CreateDirectory "$SMPROGRAMS\Ordem Foco"
  CreateShortcut "$SMPROGRAMS\Ordem Foco\Ordem Foco.lnk" "$INSTDIR\Ordem Foco.exe" "" "$INSTDIR\icon.ico" 0

  ; --- opção: atalho na Área de Trabalho ---
  ${If} $ApOptDesktop != ${BST_UNCHECKED}
    CreateShortcut "$DESKTOP\Ordem Foco.lnk" "$INSTDIR\Ordem Foco.exe" "" "$INSTDIR\icon.ico" 0
  ${Else}
    Delete "$DESKTOP\Ordem Foco.lnk"
  ${EndIf}

  ; --- opção: iniciar junto com o Windows ---
  ${If} $ApOptStartup != ${BST_UNCHECKED}
    WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Ordem Foco" '"$INSTDIR\Ordem Foco.exe"'
  ${Else}
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Ordem Foco"
  ${EndIf}
SectionEnd

; ---------- desinstalação ----------
Section "Uninstall"
  Delete "$DESKTOP\Ordem Foco.lnk"
  Delete "$SMPROGRAMS\Ordem Foco\Ordem Foco.lnk"
  RMDir "$SMPROGRAMS\Ordem Foco"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "Ordem Foco"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\Ordem Foco"
  DeleteRegKey HKCU "Software\Ordem Foco"
  RMDir /r "$INSTDIR"
SectionEnd
