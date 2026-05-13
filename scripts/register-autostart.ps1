# ============================================================
#  JARVIS - Register Windows Auto-Start via Task Scheduler
#  Run this ONCE as Administrator. After that JARVIS starts
#  automatically every time you log in to Windows.
# ============================================================
param(
    [switch]$Remove   # Pass -Remove to unregister
)

$TaskName = "JARVIS-AutoStart"
$VbsPath  = Join-Path $PSScriptRoot "jarvis-silent.vbs"

if ($Remove) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue
    Write-Host "JARVIS auto-start removed." -ForegroundColor Yellow
    exit 0
}

# Verify the VBS launcher exists
if (-not (Test-Path $VbsPath)) {
    Write-Error "jarvis-silent.vbs not found at: $VbsPath"
    exit 1
}

# Build the scheduled task
$Action  = New-ScheduledTaskAction -Execute "wscript.exe" -Argument "`"$VbsPath`""
$Trigger = New-ScheduledTaskTrigger -AtLogOn
$Settings = New-ScheduledTaskSettingsSet `
    -ExecutionTimeLimit (New-TimeSpan -Hours 0) `
    -RestartCount 2 `
    -RestartInterval (New-TimeSpan -Minutes 1) `
    -StartWhenAvailable

# Run as current user (no UAC prompt on start)
$Principal = New-ScheduledTaskPrincipal `
    -UserId ([System.Security.Principal.WindowsIdentity]::GetCurrent().Name) `
    -LogonType Interactive `
    -RunLevel Limited

# Remove old task if it exists
Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction SilentlyContinue

Register-ScheduledTask `
    -TaskName  $TaskName `
    -Action    $Action `
    -Trigger   $Trigger `
    -Settings  $Settings `
    -Principal $Principal `
    -Description "Starts JARVIS AI Assistant silently at Windows login" | Out-Null

Write-Host ""
Write-Host "✓  JARVIS will now start automatically at every Windows login." -ForegroundColor Green
Write-Host ""
Write-Host "   Task name : $TaskName" -ForegroundColor Cyan
Write-Host "   Launcher  : $VbsPath" -ForegroundColor Cyan
Write-Host ""
Write-Host "   To remove auto-start:  .\register-autostart.ps1 -Remove" -ForegroundColor Gray
Write-Host ""
