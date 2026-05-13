' Launches JARVIS silently — no console window.
' Used by Task Scheduler at Windows login.
Dim shell
Set shell = CreateObject("WScript.Shell")
Dim scriptDir
scriptDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
Dim ps1Path
ps1Path = scriptDir & "\start.ps1"
shell.Run "powershell.exe -WindowStyle Hidden -ExecutionPolicy Bypass -File """ & ps1Path & """", 0, False
Set shell = Nothing
