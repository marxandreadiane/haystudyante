# MySQL Authentication Fix Script
# This script helps fix the authentication plugin issue with MySQL

Write-Host "MySQL Authentication Fix for Prisma" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if mysql command is available
$mysqlPath = Get-Command mysql -ErrorAction SilentlyContinue

if ($mysqlPath) {
    Write-Host "MySQL CLI found. Attempting to fix authentication..." -ForegroundColor Green
    Write-Host ""
    
    $username = Read-Host "Enter MySQL username (default: user)"
    if ([string]::IsNullOrWhiteSpace($username)) { $username = "user" }
    
    $password = Read-Host "Enter MySQL password" -AsSecureString
    $passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
    
    Write-Host ""
    Write-Host "Executing SQL fix..." -ForegroundColor Yellow
    
    # Run the SQL commands
    $sqlCommands = @"
CREATE DATABASE IF NOT EXISTS haystudyante;
ALTER USER '$username'@'localhost' IDENTIFIED WITH mysql_native_password BY '$passwordPlain';
FLUSH PRIVILEGES;
SELECT 'Authentication plugin updated successfully!' as Status;
"@
    
    $sqlCommands | mysql -u $username -p"$passwordPlain" 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✓ MySQL authentication fixed successfully!" -ForegroundColor Green
        Write-Host "You can now run: npx prisma db push" -ForegroundColor Cyan
    } else {
        Write-Host ""
        Write-Host "✗ Failed to update authentication. Please follow manual steps below." -ForegroundColor Red
    }
} else {
    Write-Host "MySQL CLI not found in PATH." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Please follow these manual steps:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Open MySQL Workbench or MySQL Command Line Client" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Run this SQL command:" -ForegroundColor White
    Write-Host ""
    $sqlCommand = "ALTER USER 'user'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Mathmathh8';"
    Write-Host "   $sqlCommand" -ForegroundColor Yellow
    Write-Host "   FLUSH PRIVILEGES;" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "3. Then run: npx prisma db push" -ForegroundColor White
    Write-Host ""
    Write-Host "Alternatively, you can run the SQL file:" -ForegroundColor Cyan
    Write-Host "   fix-mysql-auth.sql" -ForegroundColor Yellow
    Write-Host ""
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
