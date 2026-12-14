# install-node.ps1 — 下载 / 修复 Lxbox 内置便携 Node（不需要管理员权限）
# 位置：<profile>\Lxbox\node\install-node.ps1   产物：同目录 node.exe
# 只从官方 zip 里解出单个 node.exe，不装 npm、不写注册表、不碰系统 Node。
param(
    [string]$Version = 'v22.14.0'
)

$ErrorActionPreference = 'Stop'
$here     = Split-Path -Parent $MyInvocation.MyCommand.Path
$nodeExe  = Join-Path $here 'node.exe'
$lockFile = Join-Path $here '.installing'
$zipPath  = Join-Path $env:TEMP ('lx-node-' + $Version + '.zip')

function Say($m) { Write-Host "[install-node] $m" }

function Test-NodeOk([string]$exe) {
    if (-not (Test-Path -LiteralPath $exe)) { return '' }
    try { $v = (& $exe --version 2>$null | Out-String).Trim() } catch { return '' }
    if ($v -match '^v\d+\.') { return $v }
    return ''
}

$have = Test-NodeOk $nodeExe
if ($have) { Say "已就绪：$nodeExe ($have)"; exit 0 }

# 并发保护：另一份下载正在跑就退出（超 15 分钟的旧锁视为失效）
if (Test-Path -LiteralPath $lockFile) {
    $age = (Get-Date) - (Get-Item -LiteralPath $lockFile).LastWriteTime
    if ($age.TotalMinutes -lt 15) { Say '已有下载在进行，跳过'; exit 2 }
}
try { Set-Content -LiteralPath $lockFile -Value (Get-Date).ToString('s') -Encoding ascii } catch { }

$arch = 'x64'
if ($env:PROCESSOR_ARCHITECTURE -eq 'x86' -and -not $env:PROCESSOR_ARCHITEW6432) { $arch = 'x86' }
$pkg     = "node-$Version-win-$arch"
$zipName = "$pkg.zip"

$urls = @(
    "https://registry.npmmirror.com/-/binary/node/$Version/$zipName",
    "https://npmmirror.com/mirrors/node/$Version/$zipName",
    "https://nodejs.org/dist/$Version/$zipName"
)

# 下载走 Net.WebClient：比 Invoke-WebRequest 省内存，也不会整包先读进内存再落盘。
function Fetch-Zip([string]$u, [string]$out) {
    $wc = New-Object Net.WebClient
    try {
        try { $wc.Headers.Add('User-Agent', 'Lxbox-install-node/1.0') } catch { }
        $wc.DownloadFile($u, $out)
    } finally { $wc.Dispose() }
}

$ok = $false
foreach ($u in $urls) {
    for ($attempt = 1; $attempt -le 2; $attempt++) {
        try {
            Say "下载 $u（第 $attempt 次）"
            if (Test-Path -LiteralPath $zipPath) { Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue }
            Fetch-Zip $u $zipPath
            if ((Get-Item -LiteralPath $zipPath).Length -gt 20MB) { $ok = $true; break }
            Say '文件过小，换下一个源'
            break
        } catch {
            Say ('失败：' + $_.Exception.Message)
            Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue
        }
    }
    if ($ok) { break }
}
if (-not $ok) {
    Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
    Say '所有下载源都失败'
    exit 1
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
try {
    $zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
    $entry = $zip.Entries | Where-Object { $_.FullName -eq "$pkg/node.exe" } | Select-Object -First 1
    if (-not $entry) { throw '压缩包里没有 node.exe' }
    [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $nodeExe, $true)
    $zip.Dispose()
} catch {
    Say ('解压失败：' + $_.Exception.Message)
    Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
    exit 1
}
Remove-Item -LiteralPath $zipPath -Force -ErrorAction SilentlyContinue

$ver = Test-NodeOk $nodeExe
if (-not $ver) {
    Say '解压出的 node.exe 无法运行，已删除'
    Remove-Item -LiteralPath $nodeExe -Force -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
    exit 1
}

# 顺手把路径写回 online\install.json（只改 node 字段）
$installJson = Join-Path (Split-Path -Parent $here) 'online\install.json'
if (Test-Path -LiteralPath $installJson) {
    try {
        $j = Get-Content -LiteralPath $installJson -Raw -Encoding UTF8 | ConvertFrom-Json
        $j.node = $nodeExe
        ($j | ConvertTo-Json -Depth 5) | Set-Content -LiteralPath $installJson -Encoding utf8
        Say "已写回 $installJson"
    } catch { Say ('install.json 更新失败：' + $_.Exception.Message) }
}

Remove-Item -LiteralPath $lockFile -Force -ErrorAction SilentlyContinue
Say "完成：$nodeExe ($ver)"
exit 0