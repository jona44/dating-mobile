# ============================================================
#  build-both-local.ps1
#  Builds and installs both app variants on a connected device
#  Usage: .\build-both-local.ps1
# ============================================================

$ProjectRoot = $PSScriptRoot
$ErrorActionPreference = "Stop"

function Write-Header($msg) {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  $msg" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
}

function Assert-Device {
    $devices = & adb devices | Select-String "device$"
    if (-not $devices) {
        Write-Host "ERROR: No Android device/emulator connected." -ForegroundColor Red
        exit 1
    }
    Write-Host "Device ready: $devices" -ForegroundColor Green
}

function Build-And-Install($variant, $label, $packageName) {
    Write-Header "Prebuilding $label ($packageName)"
    $env:EXPO_PUBLIC_APP_VARIANT = $variant

    npx expo prebuild --platform android --clean
    if ($LASTEXITCODE -ne 0) {
        Write-Host "$label prebuild FAILED (exit $LASTEXITCODE)" -ForegroundColor Red
        exit $LASTEXITCODE
    }

    Write-Header "Building $label APK"
    Push-Location "$ProjectRoot\android"
    try {
        .\gradlew.bat assembleDebug -PreactNativeArchitectures=arm64-v8a
        if ($LASTEXITCODE -ne 0) {
            Write-Host "$label Gradle build FAILED (exit $LASTEXITCODE)" -ForegroundColor Red
            exit $LASTEXITCODE
        }
    } finally {
        Pop-Location
    }

    Write-Header "Installing $label ($packageName)"
    adb install -r "$ProjectRoot\android\app\build\outputs\apk\debug\app-debug.apk"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "$label adb install FAILED (exit $LASTEXITCODE)" -ForegroundColor Red
        exit $LASTEXITCODE
    }
    Write-Host "$label build & install DONE" -ForegroundColor Green
}

Set-Location $ProjectRoot

# ---- Sanity checks ----
Write-Header "Pre-flight checks"
Assert-Device

# ============================================================
#  VARIANT 1: HivPlus  (GetLovePlus / com.dating.hivplus)
# ============================================================
Build-And-Install "hiv_plus" "HIVPLUS (GetLovePlus)" "com.dating.hivplus"

Start-Sleep -Seconds 2

# ============================================================
#  VARIANT 2: DiverseHearts  (LoveByte / com.dating.diversehearts)
# ============================================================
Build-And-Install "general" "DIVERSEHEARTS (LoveByte)" "com.dating.diversehearts"

# ============================================================
Write-Header "All done!"
Write-Host "Both variants installed on device." -ForegroundColor Green
Write-Host "  - GetLovePlus   -> com.dating.hivplus" -ForegroundColor White
Write-Host "  - LoveByte      -> com.dating.diversehearts" -ForegroundColor White
