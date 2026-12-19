# 生成主题在线更新清单 update_manifest.json（覆盖 Eole、Lxbox、webview-ui 三个目录）
# 用法：powershell -NoProfile -ExecutionPolicy Bypass -File .\make_update_manifest.ps1
param(
    [string]$RepoDir = $PSScriptRoot,
    [string]$Version = ''
)

$ErrorActionPreference = 'Stop'
$RepoDir = (Resolve-Path -LiteralPath $RepoDir).Path.TrimEnd('\')
if (-not $Version) { $Version = (Get-Date -Format 'yyyy.MM.dd-HHmm') }

# 参与同步的目录（src = 仓库内来源，out = 清单里的 profile 相对路径前缀）。
# Eole 与 Lxbox 直接同名；视频模板放在 assets\webview-ui 里，清单路径仍按 profile\webview-ui 记录。
$targets = @(
    @{ src = 'Eole';               out = 'Eole' },
    @{ src = 'Lxbox';              out = 'Lxbox' },
    @{ src = 'assets\webview-ui';  out = 'webview-ui' }
)

# 不参与同步：本地缓存 / 设置 / 备份 / 编辑器备份 / 用户数据
$excludeDirNames = @('eole-img-cache', 'eole-settings', '_update_backup', '_update_tmp', '.git',
                     '.probe', 'playlists', 'nowplaying', 'data')
# 文档与废弃文件不进 profile：README.md、*.notused
$excludeExt = @('.md', '.notused')
function Test-Excluded([string]$rel) {
    $parts = $rel -split '/'
    foreach ($p in $parts) {
        if ($excludeDirNames -contains $p) { return $true }
    }
    $leaf = $parts[-1]
    if ($rel -match '\.bak') { return $true }
    if ($leaf -eq 'update_manifest.json') { return $true }
    # install.json 是运行时状态（node 路径 / 端口 / key），每台机器不同：
    # 进了清单会把它从本机覆盖下来，或者反过来把别人机器的绝对路径推下去。
    if ($rel -eq 'Lxbox/online/install.json') { return $true }
    # 国旗图标（Biography 艺人资料）基本稳定、不再修改：不进在线更新清单，
    # 注意：这里的 $rel 是相对各 target 源目录的路径（Eole 下即 Biography/...，不带 Eole/ 前缀）。
    if ($rel -like 'Biography/assets/images/flags/*') { return $true }
    # 电台封面图标（Lxbox/resources/radio-logos）：本地资源，不进在线更新清单。
    if ($rel -like 'resources/radio-logos/*') { return $true }
    if ($excludeExt -contains [System.IO.Path]::GetExtension($leaf).ToLower()) { return $true }
    return $false
}

# ---------- 文本文件与换行归一 ----------
# .gitattributes 是 * text=auto：仓库里存 LF，Windows 工作区是 CRLF，
# 于是 GitHub raw / jsDelivr 下发的是 LF 版，而本地磁盘是 CRLF 版。
# 清单的 md5 继续记录“本地磁盘字节”（面板与 need 判断直接比它），
# 另加 md5lf = CRLF→LF 归一后的 MD5，等于远端 blob 的 MD5，供更新器下载后校验。
$textExt = @('.js', '.css', '.html', '.htm', '.json', '.md', '.txt', '.ps1', '.xml', '.svg',
             '.fth', '.ini', '.cfg', '.vbs')

# 读文件 → 按字节做 CRLF→LF（保留 BOM 与编码）→ MD5，一步完成，避免数组在管道里被展开
function Get-LfMd5OfPath([string]$path) {
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $buf = New-Object System.Collections.Generic.List[byte]
    for ($i = 0; $i -lt $bytes.Length; $i++) {
        if ($bytes[$i] -eq 13 -and ($i + 1) -lt $bytes.Length -and $bytes[$i + 1] -eq 10) { continue }
        $buf.Add($bytes[$i])
    }
    $arr = [byte[]]$buf.ToArray()
    $md5 = [System.Security.Cryptography.MD5]::Create()
    try {
        $h = $md5.ComputeHash($arr)
        return ([BitConverter]::ToString([byte[]]$h) -replace '-', '').ToLower()
    } finally { $md5.Dispose() }
}

$files = @()
$epoch = [datetime]::SpecifyKind([datetime]'1970-01-01', [System.DateTimeKind]::Utc)
foreach ($t in $targets) {
    $srcDir = Join-Path $RepoDir ($t.src -replace '\\', '\')
    if (-not (Test-Path -LiteralPath $srcDir)) { continue }
    Get-ChildItem -LiteralPath $srcDir -Recurse -File -Force | ForEach-Object {
        # 仓库内的相对路径（用于排除判断），以及清单里的 profile 相对路径（out 前缀 + 目录内相对部分）
        $relInSrc = $_.FullName.Substring($srcDir.Length).TrimStart('\', '/').Replace('\', '/')
        $rel = ($t.out.Replace('\', '/') + '/' + $relInSrc)
        if (Test-Excluded $relInSrc) { return }
        if ($t.out -eq 'Eole' -and $relInSrc -eq 'preview.png') { return }   # README 预览图，不进 profile
        $mtime = [int][Math]::Floor(($_.LastWriteTimeUtc - $epoch).TotalSeconds)
        $md5 = (Get-FileHash -LiteralPath $_.FullName -Algorithm MD5).Hash.ToLower()
        $ext = $_.Extension.ToLower()
        $md5lf = if ($textExt -contains $ext) { Get-LfMd5OfPath $_.FullName } else { $md5 }
        $files += [ordered]@{
            path  = $rel
            mtime = $mtime
            md5   = $md5
            md5lf = $md5lf
        }
    }
}

$manifestPath = Join-Path $RepoDir 'update_manifest.json'

# removed：不再下发自动删除项，历史废弃文件由用户自行删除，清单恒为空数组。
$removed = @()

$manifest = [ordered]@{
    version   = $Version
    generated = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')
    base      = @(
        'https://raw.githubusercontent.com/zjpjp/foobar2000-Eole-dui/main/',
        'https://cdn.jsdelivr.net/gh/zjpjp/foobar2000-Eole-dui@main/'
    )
    files     = $files
    removed   = $removed
}

$json = $manifest | ConvertTo-Json -Depth 5
# UTF-8 无 BOM（JSON.parse 在旧 JS 引擎里对 BOM 不友好）
[System.IO.File]::WriteAllText($manifestPath, $json, (New-Object System.Text.UTF8Encoding($false)))
"已写入: $manifestPath  文件数: $($files.Count)  版本: $Version"
