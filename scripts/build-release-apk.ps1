param(
    [string]$KeystorePath = (Join-Path $PSScriptRoot '..\android\release-keystore\nuer-sda-hymnal-release.jks'),
    [string]$PasswordBlobPath = (Join-Path $PSScriptRoot '..\android\release-keystore\release-password.dat')
)

$ErrorActionPreference = 'Stop'
$KeystorePath = [System.IO.Path]::GetFullPath($KeystorePath)
$PasswordBlobPath = [System.IO.Path]::GetFullPath($PasswordBlobPath)
$KeystoreDirectory = Split-Path -Parent $KeystorePath
$Keytool = 'C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe'
$Java = 'C:\Program Files\Android\Android Studio\jbr\bin\java.exe'

if (-not (Test-Path $Keytool)) {
    throw "Android Studio JDK keytool was not found at $Keytool"
}

New-Item -ItemType Directory -Force -Path $KeystoreDirectory | Out-Null

if (-not (Test-Path $KeystorePath)) {
    $randomBytes = New-Object byte[] 32
    $rng = New-Object System.Security.Cryptography.RNGCryptoServiceProvider
    $rng.GetBytes($randomBytes)
    $rng.Dispose()
    $password = [Convert]::ToBase64String($randomBytes)

    & $Keytool '-genkeypair' '-v' '-keystore' $KeystorePath '-alias' 'nuer-sda-hymnal' '-keyalg' 'RSA' '-keysize' '2048' '-validity' '10000' '-storetype' 'PKCS12' '-storepass' $password '-keypass' $password '-dname' 'CN=Bol Gatluak Thoan, OU=Nuer SDA Hymnal, O=Nuer SDA Hymnal, L=Juba, C=SS'
    if ($LASTEXITCODE -ne 0) { throw 'Failed to generate the Android release keystore.' }

    Add-Type -AssemblyName System.Security
    $passwordBytes = [System.Text.Encoding]::UTF8.GetBytes($password)
    $protectedBytes = [System.Security.Cryptography.ProtectedData]::Protect($passwordBytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
    [System.IO.File]::WriteAllBytes($PasswordBlobPath, $protectedBytes)
}

if (-not (Test-Path $PasswordBlobPath)) {
    throw 'The keystore exists but its protected password file is missing. Restore both files or create a new keystore.'
}

Add-Type -AssemblyName System.Security
$protectedBytes = [System.IO.File]::ReadAllBytes($PasswordBlobPath)
$passwordBytes = [System.Security.Cryptography.ProtectedData]::Unprotect($protectedBytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser)
$password = [System.Text.Encoding]::UTF8.GetString($passwordBytes)

Set-Location (Join-Path $PSScriptRoot '..')
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'The web production build failed.' }

npm.cmd exec -- cap sync android
if ($LASTEXITCODE -ne 0) { throw 'Capacitor Android sync failed.' }

npm.cmd run export:android-hymns --prefix ../server
if ($LASTEXITCODE -ne 0) { throw 'The offline Android hymn export failed.' }

npm.cmd run export:android-public-assets --prefix ../server
if ($LASTEXITCODE -ne 0) { throw 'The offline Android public asset export failed.' }

$env:JAVA_HOME = Split-Path -Parent (Split-Path -Parent $Java)
$env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:RELEASE_KEYSTORE_FILE = $KeystorePath
$env:RELEASE_STORE_PASSWORD = $password
$env:RELEASE_KEY_ALIAS = 'nuer-sda-hymnal'
$env:RELEASE_KEY_PASSWORD = $password

Set-Location (Join-Path $PSScriptRoot '..\android')
& '.\gradlew.bat' assembleRelease --console=plain --no-daemon --no-parallel
if ($LASTEXITCODE -ne 0) { throw 'The signed Android release build failed.' }

$apk = Join-Path $PSScriptRoot '..\android\app\build\outputs\apk\release\app-release.apk'
if (-not (Test-Path $apk)) { throw "Release APK was not produced at $apk" }

Write-Host "SIGNED_APK=$apk"
