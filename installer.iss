; ============================================================
; Eole & Lxbox —— Inno Setup 安装脚本（x64 / x86 宿主自适应）
; 安装模式用一个勾选项切换（勾与不勾天然互斥）：
;   勾选 → 标准安装：配置写入 %APPDATA%\foobar2000-v2（程序目录下没有 profile）；主题放 %APPDATA%\foobar2000-v2\themes
;   不勾 → 便携安装：配置写入 <foobar2000 目录>\profile；主题放 <同目录>\themes
; 组件与 payload 按所选目录里 foobar2000.exe 的位数自动二选一。
; ============================================================
#define MyAppName "Eole & Lxbox"
#define MyAppVersion "V2.2.6"
#define MyAppPublisher "zjpjp"
#define MyAppURL "https://github.com/zjpjp/foobar2000-Eole-dui"
#define Src "C:\Users\Administrator\Documents\GitHub\foobar2000-Eole-dui"
#define BuildDate GetDateTimeString('yyyy.mm.dd','-',':')
#define MESS_STD  "标准安装（勾选＝配置写入 AppData\foobar2000-v2，不勾＝写入程序目录下 profile）"

[Setup]
AppId={{8E1F4A52-6B0D-4E6E-9A3B-E01E00000001}
AppName=Eole & Lxbox
AppVersion=V2.2.6
AppVerName=Eole & Lxbox V2.2.6
AppPublisher=zjpjp（qq 414901338）
AppCopyright=(C) 2020-2026 Ottodix & zjpjp (x64/x86)
AppPublisherURL=https://github.com/zjpjp/foobar2000-Eole-dui
VersionInfoVersion=2.2.6.0
VersionInfoProductVersion={#BuildDate}
DefaultDirName={code:GetDefaultFb2kRoot}
UsePreviousAppDir=yes
AppendDefaultDirName=no
DirExistsWarning=no
DisableProgramGroupPage=yes
OutputDir=release
OutputBaseFilename=Eole & Lxbox_setup
SetupIconFile={#Src}\assets\setup.ico
Compression=lzma2/max
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible
WizardStyle=modern
PrivilegesRequired=admin
Uninstallable=yes
CreateUninstallRegKey=no

[Languages]
Name: "chinesesimp"; MessagesFile: "compiler:Languages\ChineseSimplified.isl"

[Types]
Name: "full"; Description: "完整安装（全部组件）"
Name: "custom"; Description: "自定义安装（自行勾选组件）"; Flags: iscustom

[Tasks]
; 安装模式：只有一个勾选项，勾＝标准安装、不勾＝便携安装。
Name: "stdmode"; Description: {#MESS_STD}; GroupDescription: "安装模式："; Flags: unchecked
Name: "openfolder"; Description: "安装完成后打开配置文件夹"; GroupDescription: "附加选项："; Flags: unchecked
Name: "launchfb";   Description: "安装完成后启动 foobar2000";       GroupDescription: "附加选项："; Flags: unchecked

[Components]
Name: "theme";        Description: "Eole 主题核心（必需，脚本 / 图片 / 样式）"; Types: full custom; Flags: fixed
Name: "fontsfluent";  Description: "Segoe Fluent Icons（系统字体版本更低时覆盖安装）"; Types: full custom
Name: "lxbox";        Description: "Lxbox 洛雪音源脚本（必需）"; Types: full custom; Flags: fixed
Name: "eolesettings"; Description: "eole-settings 个人配置面板"; Types: full custom
Name: "jsplitter";    Description: "foo_uie_jsplitter 组件（依赖插件）"; Types: full custom
Name: "eslyric";      Description: "foo_uie_eslyric 组件（歌词）"; Types: full custom
Name: "webview2";     Description: "foo_ui_webview2 组件（视频面板）"; Types: full custom
Name: "playcount";    Description: "foo_playcount 组件（播放统计）"; Types: full custom
Name: "yttm";         Description: "yttm 个人面板配置"; Types: full custom
Name: "cfg";          Description: "组件配置文件（configuration\*.cfg，会覆盖现有组件设置）"; Types: full custom

[Files]
; ---- 主题核心 ----
; profile 类目标走 {code:GetProfileRoot}，主题目录走 {code:GetThemesRoot}，两者都按安装模式自动落位；
; 标准安装落到 AppData 下的 foobar2000-v2（其 themes 就在该目录下），便携安装落到所选程序目录。
Source: "{#Src}\Eole\*"; DestDir: "{code:GetProfileRoot}\Eole"; Components: theme; Flags: recursesubdirs ignoreversion
; install.json 是运行时状态（node 路径 / 端口 / key），装了会带出别人机器的绝对路径，
; 首次运行由 main.js 自己生成；data / logs 同样是运行时数据，不进安装包。
Source: "{#Src}\Lxbox\*"; DestDir: "{code:GetProfileRoot}\Lxbox"; Components: lxbox; Flags: recursesubdirs ignoreversion; Excludes: "online\install.json,online\data\*,online\logs\*"

; ---- 个人配置 ----
Source: "{#Src}\assets\eole-settings\*"; DestDir: "{code:GetProfileRoot}\Eole\eole-settings"; Components: eolesettings; Flags: recursesubdirs ignoreversion
Source: "{#Src}\assets\yttm\*"; DestDir: "{code:GetProfileRoot}\yttm"; Components: yttm; Flags: recursesubdirs ignoreversion

; ---- 用户组件：按宿主位数分流 ----
; 64 位 → profile\user-components-x64\<组件>，源取 components\<组件>\x64\*
; 32 位 → profile\user-components\<组件>，    源取 components\<组件>\*（排除 x64\）
; jsplitter 的 docs / samples / schemes 是两套共用的资源（主题要 samples\jsplaylist-mod\images），
; x64 那条只拷 dll，这里额外补三条；x86 的整目录拷贝已包含它们。
Source: "{#Src}\components\foo_uie_jsplitter\x64\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_uie_jsplitter"; Components: jsplitter; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_uie_jsplitter\samples\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_uie_jsplitter\samples"; Components: jsplitter; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_uie_jsplitter\docs\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_uie_jsplitter\docs"; Components: jsplitter; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_uie_jsplitter\schemes\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_uie_jsplitter\schemes"; Components: jsplitter; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_uie_jsplitter\*"; DestDir: "{code:GetProfileRoot}\user-components\foo_uie_jsplitter"; Components: jsplitter; Check: HostIs86; Flags: recursesubdirs ignoreversion; Excludes: "x64\*"
Source: "{#Src}\components\foo_uie_eslyric\x64\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_uie_eslyric"; Components: eslyric; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_uie_eslyric\*"; DestDir: "{code:GetProfileRoot}\user-components\foo_uie_eslyric"; Components: eslyric; Check: HostIs86; Flags: recursesubdirs ignoreversion; Excludes: "x64\*"
Source: "{#Src}\assets\eslyric-data\layout\Eole_immersed.xml"; DestDir: "{code:GetProfileRoot}\eslyric-data\layout"; Components: eslyric; Flags: ignoreversion
Source: "{#Src}\components\foo_ui_webview2\x64\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_ui_webview2"; Components: webview2; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_ui_webview2\*"; DestDir: "{code:GetProfileRoot}\user-components\foo_ui_webview2"; Components: webview2; Check: HostIs86; Flags: recursesubdirs ignoreversion; Excludes: "x64\*"
Source: "{#Src}\components\foo_playcount\x64\*"; DestDir: "{code:GetProfileRoot}\user-components-x64\foo_playcount"; Components: playcount; Check: HostIs64; Flags: recursesubdirs ignoreversion
Source: "{#Src}\components\foo_playcount\*"; DestDir: "{code:GetProfileRoot}\user-components\foo_playcount"; Components: playcount; Check: HostIs86; Flags: recursesubdirs ignoreversion; Excludes: "x64\*"

; ---- 视频模板 ----
; assets\webview-ui\video\index.html 落到 profile\webview-ui\video。
; 模板必须在 webview-ui 下，页面才走受信虚拟主机 https://foo-ui-webview2.local/，
; media.getStreamUrl 才可用；面板按模板名 "video" 加载它。
Source: "{#Src}\assets\webview-ui\*"; DestDir: "{code:GetProfileRoot}\webview-ui"; Components: webview2; Flags: recursesubdirs ignoreversion

; ---- 其他配置 ----
Source: "{#Src}\assets\configuration\*"; DestDir: "{code:GetProfileRoot}\configuration"; Components: cfg; Flags: ignoreversion

; ---- 附带配置与主题文件（始终安装，按宿主位数二选一）----
; x64 宿主：payload\x64\*（config.sqlite / theme.fth / DUI_Eole_x64.fth）
; x86 宿主：payload 根（config.sqlite / theme.fth / DUI_Eole_x86.fth）
; theme.fth 两侧同名，必须用 Check 分流，否则会互相覆盖。
Source: "{#Src}\assets\payload\x64\config.sqlite"; DestDir: "{code:GetProfileRoot}"; Check: HostIs64; Flags: ignoreversion
Source: "{#Src}\assets\payload\x64\theme.fth"; DestDir: "{code:GetProfileRoot}"; Check: HostIs64; Flags: ignoreversion
Source: "{#Src}\assets\payload\x64\DUI_Eole_x64.fth"; DestDir: "{code:GetThemesRoot}"; Check: HostIs64; Flags: ignoreversion
Source: "{#Src}\assets\payload\config.sqlite"; DestDir: "{code:GetProfileRoot}"; Check: HostIs86; Flags: ignoreversion
Source: "{#Src}\assets\payload\theme.fth"; DestDir: "{code:GetProfileRoot}"; Check: HostIs86; Flags: ignoreversion
Source: "{#Src}\assets\payload\DUI_Eole_x86.fth"; DestDir: "{code:GetThemesRoot}"; Check: HostIs86; Flags: ignoreversion


; ---- 字体（默认勾选，系统级安装，需要管理员）----
; Segoe Fluent Icons 供 Win10 / 旧版 Win11 缺字时补位，默认勾选，装到 {commonfonts}。
; 门控按版本：读 HKLM 里 "Segoe Fluent Icons (TrueType)" 实际指向的文件，读它的 TTF 版本，
;   指向的文件丢了 / 版本 < 包内 1.56 → 安装（同名注册值被本包接管，指向包内文件）
;   版本 >= 1.56 → 整条跳过（不复制、不覆盖、不注册）
; 同一族名在注册表里只有一条值，所以是“接管”而不是“并存”；系统自带的 SegoeIcons.ttf
; 文件本身不动（TrustedInstaller 保护，也不该动）。
; uninsneveruninstall：卸载时保留字体文件和注册值，字体继续可用。
; FontInstall 让 Setup 在本次会话内注册字体，[Registry] 负责持久化；若本次没生效，重启后生效。
Source: "{#Src}\assets\fonts\Segoe Fluent Icons.ttf"; DestDir: "{commonfonts}"; Components: fontsfluent; Check: NeedFontFluent; Flags: ignoreversion uninsneveruninstall; FontInstall: "Segoe Fluent Icons"

[Registry]
; 字体注册（HKLM；[Registry] 默认卸载不删除安装创建的值，故不写任何 uninsdelete* 标志）
; 已设 ArchitecturesInstallIn64BitMode=x64compatible，64 位安装模式下默认写入注册表 64 位视图
; Check 与 [Files] 同源，已装则跳过，避免写入指向不存在文件的路径
Root: HKLM; Subkey: "Software\Microsoft\Windows NT\CurrentVersion\Fonts"; ValueType: string; ValueName: "Segoe Fluent Icons (TrueType)"; ValueData: "{commonfonts}\Segoe Fluent Icons.ttf"; Components: fontsfluent; Check: NeedFontFluent

[Messages]
SelectDirDesc=选择 foobar2000 程序目录
SelectDirLabel3=请选择 foobar2000.exe 所在的目录。“便携安装”会把主题释放到该目录下的 profile；“标准安装”则释放到当前用户 AppData 下的 foobar2000-v2（与所选目录无关）。
SelectDirBrowseLabel=请确认下面的目录是 foobar2000 的根目录（即 foobar2000.exe 所在目录），然后点击“下一步”。

[Code]

const
  TaskStdCaption  = '{#MESS_STD}';

var
  ModeApplied: Boolean;
  LastDetectDir: String;

function AddFontResourceW(lpFilename: String): Integer;
  external 'AddFontResourceW@gdi32.dll stdcall';

// ---- 字体版本门控 ----
// 这两份 Segoe Fluent Icons 都没有版本资源（资源管理器里“文件版本”是空的），
// 版本号只能解析 TTF 的 name 表取 nameID=5（形如 "Version 1.56"），折算成整数比较：1.56 → 1560。

const
  FontRegKey   = 'SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts';
  FontRegValue = 'Segoe Fluent Icons (TrueType)';
  // 包内 assets\fonts\Segoe Fluent Icons.ttf 的版本（Version 1.56）。
  // 换包内字体时必须同步改这个数字，否则门控会按旧版本判断。
  BundledFontVer = 1560;

var
  FontRaw: AnsiString;   // 整个 TTF 的原始字节；AnsiString 按字节存取，不做编码转换

// 取第 Off 个字节（0 基标号；AnsiString 是 1 基）
function FB(Off: Integer): Integer;
begin
  Result := Ord(FontRaw[Off + 1]);
end;

// TTF 内部一律大端（高位在前），这里按大端拼
function FontU16(Off: Integer): LongWord;
begin
  Result := (LongWord(FB(Off)) shl 8) or LongWord(FB(Off + 1));
end;

function FontU32(Off: Integer): LongWord;
begin
  Result := (LongWord(FB(Off)) shl 24)
         or (LongWord(FB(Off + 1)) shl 16)
         or (LongWord(FB(Off + 2)) shl 8)
         or LongWord(FB(Off + 3));
end;

function LoadFontBytes(Path: String): Boolean;
begin
  Result := False;
  FontRaw := '';
  if not FileExists(Path) then
    Exit;
  if not LoadStringFromFile(Path, FontRaw) then
    Exit;
  if (Length(FontRaw) < 32) or (Length(FontRaw) > 16 * 1024 * 1024) then
    Exit;
  Result := True;
end;

// name 表里的字符串：platform 3 是 UTF-16BE，platform 1 是单字节。版本串都是 ASCII，
// 这里只取可打印 ASCII，其余位置补空格，够解析就行。
function FontStrBE(Start, Len: Integer): String;
var
  I, CU: Integer;
begin
  Result := '';
  I := 0;
  while I + 1 < Len do
  begin
    CU := (FB(Start + I) shl 8) or FB(Start + I + 1);
    if (CU >= 32) and (CU < 127) then
      Result := Result + Chr(CU)
    else
      Result := Result + ' ';
    I := I + 2;
  end;
end;

function FontStrANSI(Start, Len: Integer): String;
var
  I, CU: Integer;
begin
  Result := '';
  for I := 0 to Len - 1 do
  begin
    CU := FB(Start + I);
    if (CU >= 32) and (CU < 127) then
      Result := Result + Chr(CU)
    else
      Result := Result + ' ';
  end;
end;

function ParseVerNum(S: String): Integer;
var
  P, L, Major, Minor, Frac: Integer;
begin
  Result := 0;
  L := Length(S);
  P := 1;
  while (P <= L) and ((S[P] < '0') or (S[P] > '9')) do
    P := P + 1;
  if P > L then
    Exit;
  Major := 0;
  while (P <= L) and (S[P] >= '0') and (S[P] <= '9') do
  begin
    Major := Major * 10 + (Ord(S[P]) - 48);
    P := P + 1;
  end;
  Minor := 0;
  Frac := 0;
  while (P <= L) and (S[P] <> '.') do
    P := P + 1;
  if P <= L then
  begin
    P := P + 1;
    while (P <= L) and (S[P] >= '0') and (S[P] <= '9') and (Frac < 3) do
    begin
      Minor := Minor * 10 + (Ord(S[P]) - 48);
      Frac := Frac + 1;
      P := P + 1;
    end;
  end;
  while Frac < 3 do
  begin
    Minor := Minor * 10;
    Frac := Frac + 1;
  end;
  Result := Major * 1000 + Minor;
end;

// 读任一 TTF 的版本，失败返回 0
function FontVersionOf(Path: String): Integer;
var
  I, NumTables, NameOff, Count, StrBase, Rec: Integer;
  PlatID, NameID, Len, SOff, Ver3, Ver1: Integer;
begin
  Result := 0;
  if not LoadFontBytes(Path) then
    Exit;
  if Length(FontRaw) < 12 then
    Exit;
  NumTables := Integer(FontU16(4));
  if Length(FontRaw) < 12 + NumTables * 16 then
    Exit;
  NameOff := 0;
  for I := 0 to NumTables - 1 do
    if (Chr(FB(12 + I * 16)) = 'n')
       and (Chr(FB(12 + I * 16 + 1)) = 'a')
       and (Chr(FB(12 + I * 16 + 2)) = 'm')
       and (Chr(FB(12 + I * 16 + 3)) = 'e') then
    begin
      NameOff := Integer(FontU32(12 + I * 16 + 8));
      Break;
    end;
  if NameOff <= 0 then
    Exit;
  Count := Integer(FontU16(NameOff + 2));
  StrBase := NameOff + Integer(FontU16(NameOff + 4));
  Ver3 := 0;
  Ver1 := 0;
  for I := 0 to Count - 1 do
  begin
    Rec := NameOff + 6 + I * 12;
    if Rec + 11 > Length(FontRaw) then
      Break;
    PlatID := Integer(FontU16(Rec));
    NameID := Integer(FontU16(Rec + 6));
    Len := Integer(FontU16(Rec + 8));
    SOff := Integer(FontU16(Rec + 10));
    if (NameID = 5) and (Len > 0) and (StrBase + SOff + Len <= Length(FontRaw)) then
    begin
      if (PlatID = 3) and (Ver3 = 0) then
        Ver3 := ParseVerNum(FontStrBE(StrBase + SOff, Len))
      else if (PlatID = 1) and (Ver1 = 0) then
        Ver1 := ParseVerNum(FontStrANSI(StrBase + SOff, Len));
    end;
  end;
  if Ver3 > 0 then
    Result := Ver3
  else
    Result := Ver1;
end;

// 注册值实际指向的字体文件；没有注册值返回空串。注册值可能只写文件名，按 Fonts 目录补全。
function FontRegPath: String;
var
  S: String;
begin
  Result := '';
  if not RegQueryStringValue(HKLM, FontRegKey, FontRegValue, S) then
    if not RegQueryStringValue(HKCU, 'Software\Microsoft\Windows NT\CurrentVersion\Fonts', FontRegValue, S) then
      Exit;
  S := Trim(S);
  if S = '' then
    Exit;
  if Pos(':', S) = 0 then
    S := ExpandConstant('{commonfonts}\') + ExtractFileName(S);
  Result := S;
end;

function NeedFontFluent: Boolean;
var
  P: String;
  V, V2: Integer;
begin
  P := FontRegPath;
  if P <> '' then
  begin
    // 注册值指向的文件丢了：直接重装，写入即接管这条注册值
    if not FileExists(P) then
    begin
      Result := True;
      Exit;
    end;
    Result := FontVersionOf(P) < BundledFontVer;
    Exit;
  end;
  // 没有注册值（少见）：取两个常见路径里较高的版本做比较
  V := FontVersionOf(ExpandConstant('{commonfonts}\SegoeIcons.ttf'));
  V2 := FontVersionOf(ExpandConstant('{commonfonts}\Segoe Fluent Icons.ttf'));
  if V2 > V then
    V := V2;
  Result := V < BundledFontVer;
end;

procedure RegisterBundledFonts;
var
  F: String;
begin
  if WizardIsComponentSelected('fontsfluent') then
  begin
    F := ExpandConstant('{commonfonts}\Segoe Fluent Icons.ttf');
    if FileExists(F) then AddFontResourceW(F);
  end;
end;

// ---- 宿主位数探测：读目标目录 foobar2000.exe 的 PE 头 ----
// Machine 字段：0x8664 = x64，0x14C = x86（i386）。读不到 exe 时按 64 位处理。
// 只测一次并缓存：Check 函数在复制每个文件时都会调用，不能每次读 10MB 文件。
var
  HostBitsCache: Integer;   // 0 = 未测，32 / 64 = 已测

function DetectHostBits: Integer;
var
  Path: String;
  B: AnsiString;
  LFANew, Machine: LongWord;
begin
  if HostBitsCache <> 0 then
  begin
    Result := HostBitsCache;
    Exit;
  end;
  HostBitsCache := 64;      // 默认 64 位
  Result := 64;
  Path := AddBackslash(WizardDirValue) + 'foobar2000.exe';
  if not FileExists(Path) then
    Exit;
  if not LoadStringFromFile(Path, B) then
    Exit;
  if Length(B) < 64 then
    Exit;
  // e_lfanew 在 DOS 头 0x3C 处（1 基下标 61..64），小端
  LFANew := Ord(B[61]) or (Ord(B[62]) shl 8) or (Ord(B[63]) shl 16) or (Ord(B[64]) shl 24);
  if (LFANew = 0) or (Int64(LFANew) + 6 > Int64(Length(B))) then
    Exit;
  // PE 签名占 4 字节，Machine 紧随其后（1 基下标 LFANew+5、+6），小端
  Machine := Ord(B[LFANew + 5]) or (Ord(B[LFANew + 6]) shl 8);
  if Machine = $14C then
    HostBitsCache := 32
  else if Machine = $8664 then
    HostBitsCache := 64;
  Result := HostBitsCache;
end;

function HostIs64: Boolean;
begin
  Result := DetectHostBits = 64;
end;

function HostIs86: Boolean;
begin
  Result := DetectHostBits = 32;
end;

function HostDuiName: String;
begin
  if DetectHostBits = 32 then
    Result := 'DUI_Eole_x86.fth'
  else
    Result := 'DUI_Eole_x64.fth';
end;

function GetDefaultFb2kRoot(Param: string): string;
begin
  if DirExists(ExpandConstant('{pf}\foobar2000')) then
    Result := ExpandConstant('{pf}\foobar2000')
  else if DirExists('D:\foobar2k\foobar2000') then
    Result := 'D:\foobar2k\foobar2000'
  else
    Result := ExpandConstant('{userdocs}\foobar2000');
end;

// ---- 安装模式：先按目录证据判定，勾选只用来预置/覆盖 ----
// foobar2000 自身的规则：程序目录下有 profile 就用它（便携），没有才用 AppData 下的 foobar2000-v2。
// 证据取“profile 目录存在”或“configuration\config.sqlite 存在”；两边都有时按 foobar2000 自己的规则优先便携。
// 勾选在进入任务页时按探测结果预置，用户改过就以用户为准（换了目录才重算）；静默安装直接按探测结果落位。

function AppDataRoot: String;
begin
  Result := ExpandConstant('{userappdata}\foobar2000-v2');
end;


function HasPortableProfile(Root: String): Boolean;
begin
  Result := DirExists(AddBackslash(Root) + 'profile')
         or FileExists(AddBackslash(Root) + 'profile\configuration\config.sqlite');
end;

function HasStdProfile: Boolean;
begin
  Result := DirExists(AppDataRoot)
         or FileExists(AddBackslash(AppDataRoot) + 'configuration\config.sqlite');
end;

// 0 = 便携安装，1 = 标准安装，-1 = 两边都没有痕迹（全新）
// 两边都有时取便携：foobar2000 自己就是“程序目录下有 profile 就优先用它”。
function DetectInstallMode(Root: String): Integer;
begin
  if HasPortableProfile(Root) then
    Result := 0
  else if HasStdProfile then
    Result := 1
  else
    Result := -1;
end;

function IsStandardInstall: Boolean;
var
  M: Integer;
begin
  if WizardSilent then
  begin
    M := DetectInstallMode(WizardDirValue);
    if M >= 0 then
    begin
      Result := (M = 1);
      Exit;
    end;
  end;
  Result := WizardIsTaskSelected('stdmode');
end;

function ModeCaption: String;
begin
  if IsStandardInstall then
    Result := '标准安装'
  else
    Result := '便携安装';
end;

function GetProfileRoot(Param: String): String;
begin
  if IsStandardInstall then
    Result := ExpandConstant('{userappdata}\foobar2000-v2')
  else
    Result := AddBackslash(WizardDirValue) + 'profile';
end;

function GetThemesRoot(Param: String): String;
begin
  // 便携安装的 themes 与 profile 同级（程序目录下的 themes），不在 profile 里面；
  // 标准安装的数据根是 AppData 下的 foobar2000-v2，themes 就在它下面。
  if IsStandardInstall then
    Result := ExpandConstant('{userappdata}\foobar2000-v2\themes')
  else
    Result := AddBackslash(WizardDirValue) + 'themes';
end;

// 只预勾 stdmode 一个任务项：勾选状态只有“勾 / 不勾”两态，不可能两项同时勾
procedure SetStdModeChecked(Value: Boolean);
var
  I: Integer;
begin
  for I := 0 to WizardForm.TasksList.Items.Count - 1 do
    if WizardForm.TasksList.Items[I] = TaskStdCaption then
    begin
      WizardForm.TasksList.Checked[I] := Value;
      Exit;
    end;
end;

// 进入“选择任务”页时按目录预置勾选；目录没变就不重设，保留用户的手动选择
procedure ApplyDefaultMode;
var
  M: Integer;
begin
  if ModeApplied and (LastDetectDir = WizardDirValue) then
    Exit;
  LastDetectDir := WizardDirValue;
  // 只有确认存在 AppData\foobar2000-v2 才自动勾选标准安装；
  // 其余情况（便携布局 / 主程序刚装还没运行过）一律不勾，交给客户自己判断。
  M := DetectInstallMode(WizardDirValue);
  SetStdModeChecked(M = 1);
  ModeApplied := True;
end;

function DetectModeHint: String;
var
  M: Integer;
begin
  M := DetectInstallMode(WizardDirValue);
  if M = 0 then
    Result := '（检测到该目录下有 profile，按便携安装）'
  else if M = 1 then
    Result := '（检测到 AppData 下的 foobar2000-v2，按标准安装）'
  else
    Result := '（未检测到 AppData 下的配置，按你勾选的方式）';
end;

procedure CurPageChanged(CurPageID: Integer);
begin
  if CurPageID = wpSelectTasks then
    ApplyDefaultMode
  else if CurPageID = wpReady then
  begin
    WizardForm.ReadyMemo.Lines.Add('');
    WizardForm.ReadyMemo.Lines.Add('安装方式：' + ModeCaption + DetectModeHint);
    WizardForm.ReadyMemo.Lines.Add('配置与主题写入：' + GetProfileRoot(''));
    if DetectHostBits = 32 then
      WizardForm.ReadyMemo.Lines.Add('宿主位数：32 位（组件写入 user-components）')
    else
      WizardForm.ReadyMemo.Lines.Add('宿主位数：64 位（组件写入 user-components-x64）');
  end;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
begin
  Result := True;
  if CurPageID = wpSelectDir then
  begin
    if IsStandardInstall and (not FileExists(AddBackslash(WizardDirValue) + 'foobar2000.exe')) then
      if MsgBox('所选目录下没有找到 foobar2000.exe。' #13#10
        + '标准安装时这里应选择 foobar2000 的程序目录。' #13#10 #13#10
        + '配置将写入：' + GetProfileRoot('') + #13#10 #13#10
        + '仍要继续吗？', mbConfirmation, MB_YESNO) = IDNO then
        Result := False;
  end;
end;

// ---- 正在运行的 foobar2000 检测 ----
// 只关心一件事：目标目录这一份是不是正在运行（写 profile 会冲突）。
// Inno 安装器是 32 位进程，WOW64 下 WMI 的 Win32_Process.ExecutablePath 对 64 位进程恒为空
//（本机实测：32 位宿主 path=[]，64 位宿主正常返回），所以路径比对借道 64 位 PowerShell 宿主，
// 安装器本身只做“有没有实例”的粗判。
function GetRunningFoobarCount: Integer;
var
  WMI, Objs: Variant;
begin
  Result := 0;
  try
    WMI := CreateOleObject('WbemScripting.SWbemLocator');
    Objs := WMI.ConnectServer('.', 'root\cimv2').ExecQuery('SELECT Name FROM Win32_Process WHERE Name=''foobar2000.exe''');
    Result := Objs.Count;
  except
    Result := 0;
  end;
end;

// 返回值：1 = 目标目录正在运行；0 = 不是它；-1 = 探测失败（无法确认）
function ProbeTargetDirInUse: Integer;
var
  PS, Script, Dir, Params, Tmp: String;
  ResultCode, I: Integer;
begin
  Result := -1;
  PS := ExpandConstant('{sysnative}\WindowsPowerShell\v1.0\powershell.exe');
  if not FileExists(PS) then
  begin
    PS := ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe');
    if not FileExists(PS) then
      Exit;
  end;

  Dir := Lowercase(RemoveBackslash(WizardDirValue));
  // 目录里若含单引号，要成对转义，否则会破坏下面 PowerShell 的单引号字符串
  Tmp := '';
  for I := 1 to Length(Dir) do
  begin
    if Dir[I] = '''' then
      Tmp := Tmp + ''''''
    else
      Tmp := Tmp + Dir[I];
  end;
  Dir := Tmp;

  // 一次性脚本：拿每个 foobar2000 进程的映像路径，比较所在目录是否等于目标目录
  Script := '$d=''' + Dir + '''.ToLower().TrimEnd([char]92); '
    + 'foreach($p in @(Get-Process -Name foobar2000 -ErrorAction SilentlyContinue)){ '
    + '$f=$null; try { $f=$p.Path } catch { }; '
    + 'if($f -and ([System.IO.Path]::GetDirectoryName($f)).ToLower().TrimEnd([char]92) -eq $d) { exit 1 } }; '
    + 'exit 0';
  Params := '-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command "' + Script + '"';

  if Exec(PS, Params, '', SW_HIDE, ewWaitUntilTerminated, ResultCode) then
  begin
    if ResultCode = 1 then
      Result := 1
    else if ResultCode = 0 then
      Result := 0;
  end;
end;

// 规则：
//   1) 没有实例在跑 → 放行
//   2) 静默安装 → 放行并写日志（弹不出确认框）
//   3) 别的目录的实例在跑 → 放行（与本目录无关，不打扰）
//   4) 目标目录的实例在跑（或无法确认） → 弹一次确认框，选“是”继续，选“否”中止
function PrepareToInstall(var NeedsRestart: Boolean): string;
var
  N, Probe: Integer;
  Msg: String;
begin
  Result := '';
  N := GetRunningFoobarCount;
  if N <= 0 then
    Exit;

  if WizardSilent then
  begin
    Log('检测到 ' + IntToStr(N) + ' 个 foobar2000 进程在运行，静默安装按放行处理（不做目录判断）。');
    Exit;
  end;

  Probe := ProbeTargetDirInUse;
  if Probe = 0 then
  begin
    Log('检测到 ' + IntToStr(N) + ' 个 foobar2000 进程在运行，均不在目标目录，放行。');
    Exit;
  end;

  if Probe = 1 then
    Msg := '目标目录的 foobar2000 正在运行：' #13#10
      + '    ' + WizardDirValue + #13#10 #13#10
      + '安装会写入它正在使用的配置位置，可能覆盖当前设置与主题。' #13#10 #13#10
      + '选“是”继续安装（不推荐）；选“否”中止，请先关闭 foobar2000 再装。'
  else
    Msg := '检测到 ' + IntToStr(N) + ' 个 foobar2000 进程在运行，但安装程序无法确认它是不是目标目录这一份：' #13#10
      + '    ' + WizardDirValue + #13#10 #13#10
      + '如果它就是这一份，安装可能覆盖正在使用的设置与主题。' #13#10 #13#10
      + '选“是”继续安装；选“否”中止，请先关闭 foobar2000 再装。';

  if MsgBox(Msg, mbConfirmation, MB_YESNO) <> IDYES then
    Result := '安装已中止：请先关闭 foobar2000，然后重新运行安装程序。';
end;
procedure CurStepChanged(CurStep: TSetupStep);
var
  Target, ExePath: String;
  ResultCode: Integer;
begin
  if CurStep = ssPostInstall then
  begin
    RegisterBundledFonts;

    Target := GetProfileRoot('');
    ExePath := AddBackslash(WizardDirValue) + 'foobar2000.exe';

    // 附加选项：打开配置所在文件夹（静默安装不弹）
    if (not WizardSilent) and WizardIsTaskSelected('openfolder') then
      ShellExec('open', Target, '', '', SW_SHOWNORMAL, ewNoWait, ResultCode);

    // 附加选项：启动 foobar2000
    // 走 shell 的 'open' 而不是 Exec，避免子进程继承安装器的管理员令牌
    if (not WizardSilent) and WizardIsTaskSelected('launchfb') then
      if FileExists(ExePath) then
        ShellExec('open', ExePath, '', WizardDirValue, SW_SHOWNORMAL, ewNoWait, ResultCode);

    MsgBox('安装完成！' #13#10 #13#10
      + '安装方式：' + ModeCaption + #13#10
      + '配置与主题写入：' + Target + #13#10 #13#10
      + '请在 foobar2000 中按以下方式导入主题：' #13#10
      + '文件 → 参数选项 → 默认用户界面 → 快速设置 → 选择 ' + HostDuiName + #13#10
      + '（或：参数选项 → 默认用户界面 → 导入主题 → 选同一个文件）' #13#10
      + '主题文件：' + GetThemesRoot('') + '\' + HostDuiName + #13#10 #13#10
      + '若默认字体偏小：Ctrl + 鼠标滚轮 全局缩放，Shift + 鼠标滚轮 调整行间距。',
      mbInformation, MB_OK);
  end;
end;
