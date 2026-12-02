!macro customInit
  ReadEnvStr $0 "USERNAME"
  nsExec::ExecToLog '"$SYSDIR\taskkill.exe" /IM "OpenAnchor.exe" /T /FI "USERNAME eq $0"'
  Pop $1
  Sleep 1800
  nsExec::ExecToLog '"$SYSDIR\taskkill.exe" /F /IM "OpenAnchor.exe" /T /FI "USERNAME eq $0"'
  Pop $1
  Sleep 500
!macroend
