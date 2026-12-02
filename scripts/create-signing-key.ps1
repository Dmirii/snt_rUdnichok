# Создаёт ключ для подписи Android и значения GitHub Actions secrets.
# Ничего не отправляет в интернет и не записывает в репозиторий.
$ErrorActionPreference = 'Stop'

if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
    throw 'Команда keytool не найдена. Установите JDK 17 и откройте PowerShell заново.'
}

$folder = Join-Path $HOME 'RodnichokSigning'
if (Test-Path -LiteralPath $folder) {
    throw "Папка $folder уже существует. Скрипт не заменяет существующий ключ. Проверьте и сохраните её содержимое."
}

New-Item -ItemType Directory -Path $folder | Out-Null
$keyPath = Join-Path $folder 'rodnichok-release.keystore'
$valuesPath = Join-Path $folder 'github-secrets.txt'

$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $rng.GetBytes($bytes)
} finally {
    $rng.Dispose()
}
$password = [Convert]::ToBase64String($bytes)
$env:RODNICHOK_SIGNING_PASSWORD = $password

try {
    & keytool -genkeypair -keystore $keyPath -storetype PKCS12 `
        -storepass:env RODNICHOK_SIGNING_PASSWORD `
        -keypass:env RODNICHOK_SIGNING_PASSWORD `
        -alias rodnichok -keyalg RSA -keysize 3072 -validity 10000 `
        -dname 'CN=SNT Rodnichok, O=SNT Rodnichok, C=RU' -noprompt
    if ($LASTEXITCODE -ne 0) {
        throw 'Не удалось создать ключ. Проверьте установленный JDK.'
    }

    $keystoreBase64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($keyPath))
    $contents = @(
        'RUSTORE_KEYSTORE_BASE64'
        $keystoreBase64
        ''
        'RUSTORE_KEYSTORE_PASSWORD'
        $password
        ''
        'RUSTORE_KEY_ALIAS'
        'rodnichok'
        ''
        'RUSTORE_KEY_PASSWORD'
        $password
    ) -join "`r`n"
    [System.IO.File]::WriteAllText($valuesPath, $contents, (New-Object System.Text.UTF8Encoding $false))
} finally {
    Remove-Item Env:RODNICHOK_SIGNING_PASSWORD -ErrorAction SilentlyContinue
}

Write-Host "Ключ и значения созданы в папке $folder"
Write-Host "Откройте файл github-secrets.txt на этом компьютере и перенесите значения в GitHub Actions Secrets."
Write-Host 'Не отправляйте ключ, файл со значениями или пароли в чат и не добавляйте их в репозиторий.'
Write-Host 'Сохраните ключ и пароль в надёжном месте: они понадобятся для будущих обновлений.'
