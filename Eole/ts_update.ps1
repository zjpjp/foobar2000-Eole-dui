# Eole 主题在线更新执行器（由主题设置面板「维护→在线更新」调用）
# 覆盖两个目录：profile\Eole 与 profile\Lxbox（清单里的路径均为“仓库相对路径”）
# 流程：进度窗 → 拉清单 → 比对(MD5) → 下载到临时目录并校验 → 等待 foobar2000 退出
#       → 整份备份 → 重试替换 → 处理 removed → 写日志 + 窗内报告
param(
    [Parameter(Mandatory = $true)][string]$Profile,
    [string]$ManifestUrl  = 'https://raw.githubusercontent.com/zjpjp/foobar2000-Eole-dui/main/update_manifest.json',
    [string]$ManifestUrl2 = 'https://cdn.jsdelivr.net/gh/zjpjp/foobar2000-Eole-dui@main/update_manifest.json',
    [string]$Log = '',
    [int]$AutoRestart = 0,
    [switch]$UiSelfTest
)

$ErrorActionPreference = 'Stop'
$epochUtc = [datetime]::SpecifyKind([datetime]'1970-01-01', [System.DateTimeKind]::Utc)
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 -bor [Net.SecurityProtocolType]::Tls11 } catch { }
$ProgressPreference = 'SilentlyContinue'
$tmpDir = ''

function WriteLog([string]$msg) {
    if ($Log -and $Log.Length -gt 0) {
        try {
            $dir = Split-Path -Parent $Log
            if ($dir -and -not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
            Add-Content -LiteralPath $Log -Value $msg -Encoding UTF8
        } catch { }
    }
}

# ---------- 换行归一 ----------
# 清单 md5 = 本地磁盘字节（Windows 下 CRLF）；md5lf = CRLF→LF 归一后的 MD5，
# 与 GitHub raw / jsDelivr 下发的 LF 版内容一致。校验用 md5lf，写盘时按需补回 CR。
$textExt = @('.js', '.css', '.html', '.htm', '.json', '.md', '.txt', '.ps1', '.xml', '.svg',
             '.fth', '.ini', '.cfg', '.vbs')

# 文本文件才做 CRLF→LF 归一；二进制（png / jpg / ttf / exe / ico）必须按原始字节算，
# 否则内容里偶然出现的 0D0A 会被误删，md5 与清单 md5lf 对不上（load.png 就是这种情况）。
function Get-LfMd5([string]$path) {
    $ext = [System.IO.Path]::GetExtension($path).ToLower()
    if (-not ($textExt -contains $ext)) {
        return (Get-FileHash -LiteralPath $path -Algorithm MD5).Hash.ToLower()
    }
    $bytes = [System.IO.File]::ReadAllBytes($path)
    $buf = New-Object System.Collections.Generic.List[byte]
    for ($i = 0; $i -lt $bytes.Length; $i++) {
        if ($bytes[$i] -eq 13 -and ($i + 1) -lt $bytes.Length -and $bytes[$i + 1] -eq 10) { continue }
        $buf.Add($bytes[$i])
    }
    $md5 = [System.Security.Cryptography.MD5]::Create()
    try {
        $h = $md5.ComputeHash([byte[]]$buf.ToArray())
        return ([BitConverter]::ToString([byte[]]$h) -replace '-', '').ToLower()
    } finally { $md5.Dispose() }
}

# 把裸 LF 补成 CRLF（已是 CRLF 的位置不动），返回字节数组
function Add-CrlfBytes([string]$path) {
    $src = [System.IO.File]::ReadAllBytes($path)
    $buf = New-Object System.Collections.Generic.List[byte]
    $prev = -1
    foreach ($b in $src) {
        if ($b -eq 10 -and $prev -ne 13) { $buf.Add([byte]13) }
        $buf.Add($b)
        $prev = $b
    }
    return $buf.ToArray()
}

# 兜底：GitHub contents API 不走 CDN，返回的是 LF 版 blob(base64)，与 md5lf 同源。
# 只在 raw / jsDelivr 都校验不过时用（未认证限流 60 次/小时，正常更新触发不到）。
function Get-BlobFromApi([string]$rel, [string]$want, [string]$outFile) {
    try {
        $segs = $rel.Split('/')
        $enc = ($segs | ForEach-Object { [uri]::EscapeDataString($_) }) -join '/'
        $uri = 'https://api.github.com/repos/zjpjp/foobar2000-Eole-dui/contents/' + $enc + '?ref=main'
        $resp = Invoke-RestMethod -Uri $uri -TimeoutSec 60 -Headers @{ 'User-Agent' = 'Eole-Theme-Updater'; 'Accept' = 'application/vnd.github+json' }
        if (-not $resp -or -not $resp.content) { return $false }
        $b64 = ($resp.content -replace '\s', '')
        [System.IO.File]::WriteAllBytes($outFile, [Convert]::FromBase64String($b64))
        $h = Get-LfMd5 $outFile
        if ($h -eq $want.ToLower()) { WriteLog ('GET(api) ' + $rel); return $true }
        WriteLog ('WARN api md5 mismatch: ' + $rel)
        return $false
    } catch { WriteLog ('WARN api failed: ' + $rel + ' / ' + $_.Exception.Message); return $false }
}

# 替换成功后把 foobar2000 拉起来。只在 exe 存在、且更新期间没有别的实例
# 被用户手动打开时才启动，避免出现第二个窗口。
function Start-FoobarAfterUpdate {
    try {
        $root = Split-Path -Parent $Profile
        $exe = Join-Path $root 'foobar2000.exe'
        if (-not (Test-Path -LiteralPath $exe)) {
            WriteLog ('RESTART 未找到 ' + $exe)
            return 'nofile'
        }
        $alive = @(Get-Process -Name 'foobar2000' -ErrorAction SilentlyContinue)
        if ($alive.Count -gt 0) {
            $pids = (@($alive | ForEach-Object { $_.Id }) -join ',')
            WriteLog ('RESTART 已有实例在运行（PID ' + $pids + '），跳过')
            return 'running'
        }
        Start-Process -FilePath $exe -WorkingDirectory $root -WindowStyle Normal
        WriteLog 'RESTART 已启动'
        return 'ok'
    } catch {
        WriteLog ('RESTART 失败 ' + $_.Exception.Message)
        return 'fail'
    }
}

# ---------- 进度窗 ----------
# 面板用 sh.Run(cmd, 0, false) 隐藏启动本脚本，因此控制台永远看不到。
# 这里在独立的 STA 线程里跑一个 WinForms 窗（隐藏启动不影响它），主线程只往
# 共享的同步哈希表里写状态。这样即使主线程被 Invoke-WebRequest 阻塞，窗口也不会僵住。
$script:UI = $null
$script:UIPS = $null
$script:UIRS = $null
$script:UIStarted = $false

function Start-UpdUI {
    if ($script:UIStarted) { return }
    try {
        $state = [hashtable]::Synchronized(@{
            Stage = '准备中'; Detail = '正在初始化…'; Cur = 0; Total = 0
            Done = $false; Ok = $true; KeepOpen = $false; Exit = $false; Ready = $false
        })
        $uiScript = @'
param($S)
Add-Type -AssemblyName System.Windows.Forms | Out-Null
Add-Type -AssemblyName System.Drawing | Out-Null

$form = New-Object System.Windows.Forms.Form
$form.Text = 'Eole 主题更新'
$form.ClientSize = New-Object System.Drawing.Size(470, 168)
$form.StartPosition = 'CenterScreen'
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.ControlBox = $false
$form.ShowInTaskbar = $true
$form.TopMost = $true
$form.BackColor = [System.Drawing.Color]::White
$form.Font = New-Object System.Drawing.Font('Microsoft YaHei UI', 9)

$lblStage = New-Object System.Windows.Forms.Label
$lblStage.SetBounds(18, 14, 434, 24)
$lblStage.Font = New-Object System.Drawing.Font('Microsoft YaHei UI', 10, [System.Drawing.FontStyle]::Bold)
$lblStage.Text = '准备中'
$form.Controls.Add($lblStage)

$bar = New-Object System.Windows.Forms.ProgressBar
$bar.SetBounds(18, 44, 434, 18)
$bar.Minimum = 0
$bar.Maximum = 100
$bar.Style = 'Marquee'
$bar.MarqueeAnimationSpeed = 40
$form.Controls.Add($bar)

$lblCount = New-Object System.Windows.Forms.Label
$lblCount.SetBounds(18, 66, 434, 18)
$lblCount.TextAlign = 'MiddleRight'
$lblCount.Text = ''
$form.Controls.Add($lblCount)

$lblDetail = New-Object System.Windows.Forms.Label
$lblDetail.SetBounds(18, 88, 434, 42)
$lblDetail.Text = ''
$form.Controls.Add($lblDetail)

$btn = New-Object System.Windows.Forms.Button
$btn.SetBounds(366, 132, 86, 26)
$btn.Text = '关闭'
$btn.Visible = $false
$btn.Add_Click({ $S.KeepOpen = $false }.GetNewClosure())
$form.Controls.Add($btn)

# 更新没结束时不许关（挡 Alt+F4 和任务栏关闭）；
# 已结束（Done）时允许关，同时把 KeepOpen 归位，避免主线程继续空等。
$form.Add_FormClosing({
    param($sender, $e)
    if (-not $S.Done) { $e.Cancel = $true } else { $S.KeepOpen = $false }
}.GetNewClosure())

$form.Show()
$form.Activate()
$S.Ready = $true

$lastStyle = 'Marquee'
while (-not $S.Exit) {
    try {
        $lblStage.Text = [string]$S.Stage
        $lblDetail.Text = [string]$S.Detail
        if ([int]$S.Total -gt 0) {
            if ($lastStyle -ne 'Continuous') { $bar.Style = 'Continuous'; $lastStyle = 'Continuous' }
            $pct = [int](100.0 * [double]$S.Cur / [double]$S.Total)
            if ($pct -lt 0) { $pct = 0 }
            if ($pct -gt 100) { $pct = 100 }
            try { $bar.Value = $pct } catch { }
            $lblCount.Text = ([string]$S.Cur + ' / ' + [string]$S.Total + '    ' + $pct + '%')
        } else {
            if ($lastStyle -ne 'Marquee') { $bar.Style = 'Marquee'; $bar.MarqueeAnimationSpeed = 40; $lastStyle = 'Marquee' }
            $lblCount.Text = ''
        }
        if ($S.Done) {
            if ($S.Ok) { $lblStage.ForeColor = [System.Drawing.Color]::FromArgb(0, 120, 0) }
            else { $lblStage.ForeColor = [System.Drawing.Color]::FromArgb(190, 0, 0) }
            $btn.Visible = [bool]$S.KeepOpen
            if ($S.KeepOpen) { $form.ControlBox = $true }
        }
        [System.Windows.Forms.Application]::DoEvents()
    } catch { }
    Start-Sleep -Milliseconds 60
}
try { $form.Close(); $form.Dispose() } catch { }
'@
        $rs = [runspacefactory]::CreateRunspace()
        $rs.ApartmentState = 'STA'
        $rs.ThreadOptions = 'ReuseThread'
        $rs.Open()
        $ps = [powershell]::Create()
        $ps.Runspace = $rs
        $ps.AddScript($uiScript) | Out-Null
        $ps.AddArgument($state) | Out-Null
        $null = $ps.BeginInvoke()
        $script:UI = $state
        $script:UIPS = $ps
        $script:UIRS = $rs
        $script:UIStarted = $true
        $w = 0
        while (-not $state.Ready -and $w -lt 80) { Start-Sleep -Milliseconds 50; $w++ }
    } catch {
        $script:UIStarted = $false
        $script:UI = $null
    }
}

function Update-UpdUI([string]$stage, [string]$detail, [int]$cur = -1, [int]$total = -1) {
    if (-not $script:UIStarted) { return }
    try {
        if ($stage) { $script:UI.Stage = $stage }
        $script:UI.Detail = $detail
        if ($cur -ge 0) { $script:UI.Cur = $cur }
        if ($total -ge 0) { $script:UI.Total = $total }
    } catch { }
}

function Stop-UpdUI {
    if (-not $script:UIStarted) { return }
    try { $script:UI.Exit = $true } catch { }
    try { Start-Sleep -Milliseconds 300 } catch { }
    try { if ($script:UIPS) { $null = $script:UIPS.Stop() } } catch { }
    try { if ($script:UIPS) { $script:UIPS.Dispose() } } catch { }
    try { if ($script:UIRS) { $script:UIRS.Close(); $script:UIRS.Dispose() } } catch { }
    $script:UIStarted = $false
}

# 结束态：写最终文字，若还需要用户确认就让窗口留着，直到点「关闭」。
function Wait-UpdUI([string]$title, [string]$msg, [bool]$ok) {
    if (-not $script:UIStarted) { return }
    try {
        $script:UI.Stage = $title
        $script:UI.Detail = $msg
        $script:UI.Done = $true
        $script:UI.Ok = $ok
        $script:UI.KeepOpen = $true
        $n = 0
        while ($script:UI.KeepOpen -and $n -lt 6000) { Start-Sleep -Milliseconds 100; $n++ }
    } catch { }
}

# 窗口没起来时的退路：老版本用的原生 MessageBox。
function Show-UpdPopup([string]$msg) {
    try {
        Add-Type -AssemblyName System.Windows.Forms | Out-Null
        [System.Windows.Forms.MessageBox]::Show($msg, 'Eole 主题更新', 'OK', 'Information') | Out-Null
    } catch { }
}

function ExitFail([string]$msg) {
    WriteLog ('FAIL ' + $msg)
    $full = $msg + [Environment]::NewLine + [Environment]::NewLine + '详细日志见 _update_backup\last_update.log'
    if ($script:UIStarted) {
        Wait-UpdUI '更新失败' $full $false
        Stop-UpdUI
    } else {
        Show-UpdPopup ('主题更新失败：' + $full)
    }
    if ($tmpDir -and (Test-Path -LiteralPath $tmpDir)) { Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue }
    exit 1
}

# 仅供人工自检进度窗：不动任何文件，跑一遍假进度后自动关闭。
if ($UiSelfTest) {
    Start-UpdUI
    Update-UpdUI '获取更新清单' '自检：正在连接来源 1 / 2…' 0 0
    Start-Sleep -Milliseconds 1400
    Update-UpdUI '比对本地文件' '自检：已检查 210 / 785 个文件' 210 785
    Start-Sleep -Milliseconds 1400
    Update-UpdUI '下载更新文件' '自检：正在下载 Eole/js/library_tree.js' 12 35
    Start-Sleep -Milliseconds 1400
    Update-UpdUI '等待 foobar2000 退出' '自检：最多等待 20 秒…' 0 0
    Start-Sleep -Milliseconds 1200
    Update-UpdUI '写入新文件' '自检：第 1 轮重试' 30 35
    Start-Sleep -Milliseconds 1400
    Update-UpdUI '更新完成' '自检结束：进度窗工作正常，窗口将在 2 秒后自动关闭。' 35 35
    Start-Sleep -Milliseconds 2000
    Stop-UpdUI
    exit 0
}

Start-UpdUI

WriteLog ('START ' + (Get-Date).ToString('s'))

$Profile = (Resolve-Path -LiteralPath $Profile).Path.TrimEnd('\')
$tmpDir = Join-Path $Profile '_update_tmp'

# ---------- 1. 拉清单 ----------
# 两个来源依次尝试：GitHub raw → jsDelivr。
$manifestText = $null
$srcIdx = 0
$manifestUrls = @($ManifestUrl, $ManifestUrl2) | Where-Object { $_ }
foreach ($u in $manifestUrls) {
    $srcIdx++
    Update-UpdUI '获取更新清单' ('正在连接更新源 ' + $srcIdx + ' / ' + $manifestUrls.Count + '…') 0 0
    try {
        $resp = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 40 -Headers @{ 'User-Agent' = 'Eole-Theme-Updater' }
        if ($resp.StatusCode -eq 200 -and $resp.Content) { $manifestText = $resp.Content; WriteLog ('MANIFEST from ' + $u); break }
    } catch { WriteLog ('WARN manifest failed: ' + $u + ' / ' + $_.Exception.Message) }
}
if (-not $manifestText) { ExitFail '无法下载更新清单（网络或代理问题）' }
$manifest = $null
try { $manifest = $manifestText | ConvertFrom-Json } catch { ExitFail '更新清单解析失败（JSON 格式错误）' }
$version = [string]$manifest.version
$base = @($manifest.base)
if (-not $base.Count) { ExitFail '清单缺少下载源(base)' }

# ---------- 2. 比对 ----------
$totalFiles = @($manifest.files).Count
Update-UpdUI '比对本地文件' ('正在检查已安装的 ' + $totalFiles + ' 个文件…') 0 $totalFiles
$need = @()
$k = 0
foreach ($f in $manifest.files) {
    $k++
    $rel = [string]$f.path
    $target = Join-Path $Profile ($rel.Replace('/', '\'))
    $same = $false
    if (Test-Path -LiteralPath $target) {
        try { $same = ((Get-FileHash -LiteralPath $target -Algorithm MD5).Hash.ToLower() -eq ([string]$f.md5).ToLower()) } catch { $same = $false }
    }
    if (-not $same) { $need += $f }
    if (($k % 25) -eq 0) { Update-UpdUI '比对本地文件' ('正在检查已安装的文件（' + $k + ' / ' + $totalFiles + '）…') $k $totalFiles }
}
Update-UpdUI '比对本地文件' ('比对完成：' + $need.Count + ' 个文件需要更新') $totalFiles $totalFiles
WriteLog ('PLAN 版本 ' + $version + ' 需处理 ' + $need.Count + ' 个文件')
$iNeed = 0
foreach ($f in $need) {
    WriteLog ('  NEED ' + [string]$f.path)
    $iNeed++
    if ($iNeed -ge 60) { WriteLog ('  … 等共 ' + $need.Count + ' 个'); break }
}

$removed = @()
if ($manifest.removed) { $removed = @($manifest.removed) }

if ($need.Count -eq 0 -and $removed.Count -eq 0) {
    # 只是日期差异 → 把本地时间对齐清单，下次检查不再误报
    foreach ($f in $manifest.files) {
        $target = Join-Path $Profile ([string]$f.path).Replace('/', '\')
        if (Test-Path -LiteralPath $target) {
            try { (Get-Item -LiteralPath $target).LastWriteTimeUtc = $epochUtc.AddSeconds([double]$f.mtime) } catch { }
        }
    }
    WriteLog ('OK 已是最新：' + $version)
    Wait-UpdUI '已是最新' ('当前版本 ' + $version + '，无需更新。') $true
    Stop-UpdUI
    exit 0
}

# ---------- 3. 下载到临时目录并校验 ----------
if (Test-Path -LiteralPath $tmpDir) { Remove-Item -LiteralPath $tmpDir -Recurse -Force }
New-Item -ItemType Directory -Path $tmpDir -Force | Out-Null
$downloaded = @()
$dn = 0
foreach ($f in $need) {
    $dn++
    $rel = [string]$f.path
    Update-UpdUI '下载更新文件' ('正在下载：' + $rel) ($dn - 1) $need.Count
    $tmpFile = Join-Path $tmpDir ($rel.Replace('/', '\'))
    $tmpParent = Split-Path -Parent $tmpFile
    if (-not (Test-Path -LiteralPath $tmpParent)) { New-Item -ItemType Directory -Path $tmpParent -Force | Out-Null }
    $ok = $false
    $lastErr = ''
    $want = if ($f.md5lf) { [string]$f.md5lf } else { [string]$f.md5 }
    foreach ($b in $base) {
        if (-not $b) { continue }
        for ($try = 0; $try -lt 2 -and -not $ok; $try++) {
            # 加时间戳 query 绕开 raw.githubusercontent / jsDelivr 的 CDN 缓存：
            # 两者都按路径缓存，push 完立刻更新会拿到旧文件，校验不过就换源/重试。
            $stamp = [int][Math]::Floor(([datetime]::UtcNow - $epochUtc).TotalSeconds) + $try
            $url = ([string]$b).TrimEnd('/') + '/' + $rel + '?t=' + $stamp
            try {
                Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 60 -OutFile $tmpFile -Headers @{ 'User-Agent' = 'Eole-Theme-Updater' } | Out-Null
                $h = Get-LfMd5 $tmpFile
                if ($h -eq $want.ToLower()) { $ok = $true; break }
                $lastErr = 'md5 不符（' + $h.Substring(0, 8) + ' != ' + $want.Substring(0, 8) + '）来源 ' + $url
                WriteLog ('WARN ' + $lastErr)
            } catch {
                $lastErr = '下载失败：' + $url + ' / ' + $_.Exception.Message
                WriteLog ('WARN ' + $lastErr)
            }
            Start-Sleep -Milliseconds 600
        }
        if ($ok) { break }
    }
    if (-not $ok) { $ok = Get-BlobFromApi $rel $want $tmpFile }
    if (-not $ok) { ExitFail ('下载或校验失败：' + $rel + ' / ' + $lastErr) }
    $downloaded += $f
    WriteLog ('GET ' + $dn + '/' + $need.Count + ' ' + $rel)
    Update-UpdUI '下载更新文件' ('已完成：' + $rel) $dn $need.Count
}

# ---------- 4. 备份 ----------
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$bakRoot = Join-Path $Profile '_update_backup'
$bakDir = Join-Path $bakRoot $stamp
New-Item -ItemType Directory -Path $bakDir -Force | Out-Null
function Backup-Rel([string]$rel) {
    $target = Join-Path $Profile ($rel.Replace('/', '\'))
    if (Test-Path -LiteralPath $target) {
        $bakFile = Join-Path $bakDir ($rel.Replace('/', '\'))
        $bakParent = Split-Path -Parent $bakFile
        if (-not (Test-Path -LiteralPath $bakParent)) { New-Item -ItemType Directory -Path $bakParent -Force | Out-Null }
        Copy-Item -LiteralPath $target -Destination $bakFile -Force
    }
}
$bkTotal = $downloaded.Count + $removed.Count
$bk = 0
foreach ($f in $downloaded) {
    $bk++
    Update-UpdUI '备份原文件' ([string]$f.path) $bk $bkTotal
    Backup-Rel ([string]$f.path)
}
foreach ($r in $removed) {
    $bk++
    $rel = if ($r -is [string]) { [string]$r } else { [string]$r.path }
    Update-UpdUI '备份原文件' $rel $bk $bkTotal
    Backup-Rel $rel
}
WriteLog ('BACKUP ' + $bakDir)

# ---------- 5. 等待 foobar2000 退出（退出后应用） ----------
# 面板先弹窗确认 → 启动本脚本 → foobar2000 自行退出。
# 只等待脚本启动瞬间已存在的实例（按 PID）：更新期间用户新开的实例不阻塞流程。
$startPids = @(Get-Process -Name 'foobar2000' -ErrorAction SilentlyContinue | ForEach-Object { $_.Id })
WriteLog ('WAIT 记录启动时实例 ' + $(if ($startPids.Count) { $startPids -join ',' } else { '（无）' }))
$waited = 0
while ($waited -lt 40) {
    $alive = @(Get-Process -Name 'foobar2000' -ErrorAction SilentlyContinue | Where-Object { $startPids -contains $_.Id })
    if ($alive.Count -eq 0) { break }
    Update-UpdUI '等待 foobar2000 退出' ('文件正被占用，最多再等 ' + [Math]::Ceiling((40 - $waited) / 2) + ' 秒…') $waited 40
    Start-Sleep -Milliseconds 500
    $waited++
}
WriteLog ('WAIT 等待启动时实例退出 ' + ($waited / 2) + ' 秒')

# ---------- 6. 替换（带重试：等文件句柄释放） ----------
$upd = 0; $add = 0
foreach ($f in $downloaded) {
    if (Test-Path -LiteralPath (Join-Path $Profile ([string]$f.path).Replace('/', '\'))) { $upd++ } else { $add++ }
}
$maxRetry = 60; $tried = 0; $fails = @()
while ($true) {
    $fails = @()
    $wr = 0
    foreach ($f in $downloaded) {
        $wr++
        $rel = [string]$f.path
        $target = Join-Path $Profile ($rel.Replace('/', '\'))
        $tmpFile = Join-Path $tmpDir ($rel.Replace('/', '\'))
        $tParent = Split-Path -Parent $target
        if (-not (Test-Path -LiteralPath $tParent)) { New-Item -ItemType Directory -Path $tParent -Force | Out-Null }
        Update-UpdUI ('写入新文件' + $(if ($tried -gt 0) { '（第 ' + ($tried + 1) + ' 轮重试）' } else { '' })) ('正在写入：' + $rel) ($wr - 1) $downloaded.Count
        try {
            if ($f.md5lf -and ([string]$f.md5 -ne [string]$f.md5lf)) {
                # 文本文件：本地是 CRLF，下载来的是 LF，写回时补 CR，保持字节与清单 md5 一致
                [System.IO.File]::WriteAllBytes($target, (Add-CrlfBytes $tmpFile))
            } else {
                Copy-Item -LiteralPath $tmpFile -Destination $target -Force -ErrorAction Stop
            }
            try { (Get-Item -LiteralPath $target).LastWriteTimeUtc = $epochUtc.AddSeconds([double]$f.mtime) } catch { }
        } catch { $fails += ($rel + ' :: ' + $_.Exception.Message) }
    }
    if ($fails.Count -eq 0) { break }
    $tried++
    if ($tried -ge $maxRetry) { break }
    Start-Sleep -Milliseconds 250
}

# ---------- 7. removed / 移动遗留 ----------
$del = 0
$rm = 0
foreach ($r in $removed) {
    $rm++
    $rel = if ($r -is [string]) { [string]$r } else { [string]$r.path }
    Update-UpdUI '删除废弃文件' $rel $rm $removed.Count
    $target = Join-Path $Profile ($rel.Replace('/', '\'))
    if (Test-Path -LiteralPath $target) {
        try { Remove-Item -LiteralPath $target -Force -ErrorAction Stop; $del++ }
        catch { $fails += ($rel + ' :: ' + $_.Exception.Message) }
    }
}

Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue

# 记录当前版本，供面板显示
try {
    if (-not (Test-Path -LiteralPath $bakRoot)) { New-Item -ItemType Directory -Path $bakRoot -Force | Out-Null }
    [System.IO.File]::WriteAllText((Join-Path $bakRoot 'version.txt'), $version, (New-Object System.Text.UTF8Encoding($false)))
} catch { }

# 备份保留最近 10 份（目录名形如 yyyyMMdd_HHmmss），更早的自动清理；日志与 version.txt 不动
try {
    $oldBaks = @(Get-ChildItem -LiteralPath $bakRoot -Directory | Where-Object { $_.Name -match '^\d{8}_\d{6}$' } | Sort-Object Name)
    if ($oldBaks.Count -gt 10) {
        foreach ($d in @($oldBaks | Select-Object -First ($oldBaks.Count - 10))) {
            Remove-Item -LiteralPath $d.FullName -Recurse -Force -ErrorAction SilentlyContinue
        }
        WriteLog ('CLEAN 清理旧备份 ' + ($oldBaks.Count - 10) + ' 份')
    }
} catch { }

if ($fails.Count -gt 0) {
    WriteLog ('FAIL ' + $fails.Count + ' 个文件处理失败（替换已重试 ' + $tried + ' 次）：')
    $i = 0
    foreach ($fl in $fails) {
        WriteLog ('  ' + $fl)
        $i++
        if ($i -ge 10) { WriteLog ('  … 等共 ' + $fails.Count + ' 个'); break }
    }
    Update-UpdUI '更新未完成' ($fails.Count + ' 个文件处理失败') -1 -1
    Wait-UpdUI '更新未完成' ($fails.Count + ' 个文件替换失败。' + [Environment]::NewLine + '详细列表见 _update_backup\last_update.log' + [Environment]::NewLine + [Environment]::NewLine + '可启动 foobar2000 后重新执行一次更新。') $false
    Stop-UpdUI
    exit 2
}

WriteLog ('OK 完成：更新 ' + $upd + ' / 新增 ' + $add + ' / 删除 ' + $del + ' 版本 ' + $version)

# ---------- 8. 自动重启（可选，面板开关 AUTORESTART） ----------
$tail = ''
if ($AutoRestart -ne 0) {
    Update-UpdUI '重启 foobar2000' '正在启动…' 0 0
    switch (Start-FoobarAfterUpdate) {
        'ok'      { $tail = [Environment]::NewLine + [Environment]::NewLine + 'foobar2000 已自动重启。' }
        'running' { $tail = [Environment]::NewLine + [Environment]::NewLine + '检测到 foobar2000 已在运行，未重复启动。' }
        'nofile'  { $tail = [Environment]::NewLine + [Environment]::NewLine + '未找到 foobar2000.exe，请手动启动。' }
        default   { $tail = [Environment]::NewLine + [Environment]::NewLine + '自动重启失败，请手动启动 foobar2000。' }
    }
} else {
    $tail = [Environment]::NewLine + [Environment]::NewLine + '可启动 foobar2000 体验新的版本。'
}

$doneMsg = '更新 ' + $upd + ' / 新增 ' + $add + ' / 删除 ' + $del + [Environment]::NewLine + '版本 ' + $version + $tail
Wait-UpdUI '更新完成' $doneMsg $true
Stop-UpdUI
exit 0
