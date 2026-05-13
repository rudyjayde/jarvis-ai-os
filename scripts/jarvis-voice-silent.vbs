Dim shell
Set shell = CreateObject("WScript.Shell")
Dim root
root = CreateObject("Scripting.FileSystemObject").GetParentFolderName( _
       CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName))
Dim cmd
cmd = "cmd /c cd /d """ & root & "\backend"" && venv\Scripts\python.exe jarvis_voice.py"
shell.Run cmd, 0, False
Set shell = Nothing
