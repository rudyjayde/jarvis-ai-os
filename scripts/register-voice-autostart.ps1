param([switch]$Remove)

$TaskName = "JARVIS-Voice"
$VbsPath  = Join-Path $PSScriptRoot "jarvis-voice-silent.vbs"

if ($Remove) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "JARVIS Voice auto-start removido." -ForegroundColor Yellow
    exit 0
}

$Action    = New-ScheduledTaskAction -Execute "wscript.exe" -Argument "`"$VbsPath`""
$Trigger   = New-ScheduledTaskTrigger -AtLogOn
$Settings  = New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Hours 0) -StartWhenAvailable
$Principal = New-ScheduledTaskPrincipal `
    -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) `
    -LogonType Interactive -RunLevel Limited

Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
Register-ScheduledTask -TaskName $TaskName -Action $Action -Trigger $Trigger `
    -Settings $Settings -Principal $Principal `
    -Description "Inicia JARVIS Voice Assistant al encender Windows" | Out-Null

Write-Host ""
Write-Host "JARVIS Voice arrancara solo al encender la PC." -ForegroundColor Green
Write-Host "Para quitarlo: .\register-voice-autostart.ps1 -Remove" -ForegroundColor Gray
Write-Host ""
