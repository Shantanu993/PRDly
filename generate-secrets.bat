@echo off
REM Generate JWT Secrets for .env file
echo ========================================
echo JWT Secret Generator
echo ========================================
echo.
echo Generating random JWT secrets...
echo.

REM Generate random JWT secrets using PowerShell
powershell -Command "$secret1 = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_}); $secret2 = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_}); Write-Host ''; Write-Host 'Copy these to your apps/api/.env file:'; Write-Host ''; Write-Host 'JWT_SECRET='$secret1; Write-Host 'JWT_REFRESH_SECRET='$secret2; Write-Host ''"

echo.
echo ========================================
pause
