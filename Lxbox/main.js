/*
 * Lxbox · main.js 结构索引（JSplitter 面板入口，单文件维护）
 * 版本 2.2.8 · 15687 行（含本索引 36 行） · 824 个顶层函数 · 2026-12-12
 * 行号会随改动漂移，检索优先 Grep 函数名；本表给功能域起点与代表函数。
 * 同目录依赖：JavaScript\crypto.js、tagwriter.js、lx.js、providers.js（loadModule 加载，共享全局作用域）。
 *
 * 01 入口与模块加载  APP_VERSION 38 / getP 41 / collectModuleDirs 72 / loadModule 130
 *     模块清单 MODULE_NAMES 在同段，新增 js 需同步 MODULE_NAMES 与 JavaScript\lx.js 的 MODULE_FILES
 * 02 主题与配色  initTheme 917 / applyTheme 1102 / applyHueTint 1214
 *     颜色变量 C、字体 F、图标 NM 的来源
 * 03 背景与封面特效  buildBackdrop 1279 / queueBackdrop 1353
 *     模糊/取色/伪透明，改这里要连同 Eole 的 EraseOnRepaint 一起看
 * 04 布局计算  computeLayout 3132
 *     所有面板矩形、行高、栏宽的唯一来源
 * 05 列表与播放  addToFoobar 6003 / playTrack 6312 / downloadTracks 6614 / importSourceScript 6799 / lxSweepStaleUrls 5660
 *     缓存目录、边下边播、队列、音源脚本导入
 * 06 搜索  runSearch 3639 / runBrowseSearch 3804 / openSearchAgain 15494
 *     本地过滤 + 在线搜索两条路径
 * 07 标签与封面写入  txMetaOf 4945 / tagMetaOf 4997 / prepareTagData 5102 / writeTags 5128
 *     写 tag 与封面嵌入，含腾讯数据补 %date%/%album%
 * 08 评论与简介  openOverlay 7235 / showComments 8178 / showBio 8352
 *     只走网易云，无来源切换
 * 09 音源检测  probeSaveRes 7391 / probeOneCell 7662 / probeStart 7779 / drawProbeBody 12596
 *     检测引擎 + 结果表格 + 上次结果落盘
 * 10 维护与在线桥  openDiagnostics 7298 / buildDiagnosticLines 9257 / bridgeInfo 11227 / nodeDoctor 11558 / pushViaBridge 11718
 *     Node 安装检测、桥信息、推流外发、诊断文本
 * 11 设置面板  openSettings 12878 / settingsSections 13012 / lookSections 13022 / tagSections 13172 / maintSections 13204 / srcSections 13254 / settingsSig 13552 / settingsLayout 13563 / drawSettings 13639 / drawSettingRow 13699 / settingsHit 13900 / resetSettingCat 14060 / runSettingsButton 14118
 *     5 个分类的分区数据按 look/tag/maint/src 顺序排列
 * 12 绘制  drawHeader 9512 / drawRightPanel 10932 / drawButtons 12049 / drawSearchBox 12003 / drawTrackList 12102 / drawCollList 11050
 *     纯绘制，不改状态；命中判定在事件段
 * 13 事件与入口  on_paint 14209 / fw_onBusMessage 14334 / on_mouse_move 14579 / on_mouse_lbtn_up 14907 / on_key_down 15271 / init 15520 / on_playback_new_track 15612 / on_script_unload 15659
 *     鼠标/键盘分发在 on_mouse_move 与 on_mouse_lbtn_up，最后是 init 与卸载清理
 *
 * 改代码时的顺序约定：状态与常量 → 工具 → 布局 → 绘制 → 面板/功能 → 事件入口；
 * 面板属性靠 getP/setP 存取，新增属性名一律 lx. 前缀。
 */

window.DrawMode = 0;

var APP_VERSION = '2.2.8';
window.DefineScript('Lxbox', { version: APP_VERSION });

function getP(k, d) {
  try { return window.GetProperty(k, d); } catch (e) { return d; }
}

function setP(k, v) {
  try { window.SetProperty(k, v); } catch (e) {}
}

window.lxCookieOf = function (source) {
  try { return String(getP('lx.cookie.' + String(source || '').toLowerCase(), '') || '').trim(); } catch (e) { return ''; }
};

var lxRoot = '';
try {
  lxRoot = String(fb.ProfilePath || '').replace(/[\\\/]+$/, '') + '\\Lxbox';
} catch (eRoot) { lxRoot = ''; }

var MODULE_DIRS = [];
var MODULE_NAMES = ['crypto.js', 'tagwriter.js', 'lx.js', 'lyric-codec.js', 'providers.js', 'main.js'];

function addModuleDir(p) {
  p = String(p || '').replace(/[\\\/]+$/, '');
  if (p && MODULE_DIRS.indexOf(p) < 0) MODULE_DIRS.push(p);
}

function joinPath(a, b) {
  a = String(a == null ? '' : a).replace(/[\\\/]+$/, '');
  b = String(b == null ? '' : b).replace(/^[\\\/]+/, '');
  if (!a) return b;
  if (!b) return a;
  return a + '\\' + b;
}

function collectModuleDirs() {
  
  if (lxRoot) addModuleDir(joinPath(lxRoot, 'JavaScript'));
  addModuleDir(getP('lx.moduleDir', ''));
  try { if (fb.ComponentPath) addModuleDir(joinPath(fb.ComponentPath, 'net')); } catch (e) {}
  try { if (fb.ComponentPath) addModuleDir(joinPath(fb.ComponentPath, 'net\\sources')); } catch (e) {}

  var prof = '';
  try { prof = String(fb.ProfilePath || ''); } catch (e) { prof = ''; }
  if (prof) {
    addModuleDir(joinPath(prof, 'Lxbox'));
    addModuleDir(joinPath(prof, 'Lxbox\\sources'));

    ['crypto.js', '*\\crypto.js', '*\\*\\crypto.js', '*\\*\\*\\crypto.js'].forEach(function (pat) {
      try {
        (utils.Glob(joinPath(prof, pat)) || []).forEach(function (p) {
          var dir = String(p).replace(/[\\\/][^\\\/]*$/, '');
          addModuleDir(dir);
          addModuleDir(joinPath(dir, 'sources'));
        });
      } catch (e) {}
    });
  }
}

function isModuleFile(name) {
  return MODULE_NAMES.indexOf(String(name || '').toLowerCase()) >= 0;
}

function hasSourceScript(dir) {
  var dirs = [dir, joinPath(dir, 'resources'), joinPath(dir, 'sources')];
  for (var d = 0; d < dirs.length; d++) {
    var files = [];
    try { files = utils.Glob(dirs[d] + '\\*.js') || []; } catch (e) { files = []; }
    for (var i = 0; i < files.length; i++) {
      if (!isModuleFile(String(files[i]).replace(/^.*[\\\/]/, ''))) return true;
    }
  }
  return false;
}

function sourcesDirFor(dir) {
  return dir ? joinPath(dir, 'resources') : '';
}

function detectModuleDir() {
  var fallback = '';
  for (var i = 0; i < MODULE_DIRS.length; i++) {
    var d = MODULE_DIRS[i];
    var ok = false;
    try { ok = utils.FileExists(d + '\\crypto.js'); } catch (e) {}
    if (!ok) continue;
    if (hasSourceScript(d)) return d;
    if (!fallback) fallback = d;
  }
  return fallback;
}

function loadModule(name) {
  try {
    include(name, { always_evaluate: true });
    return '';
  } catch (e) {
  }

  for (var i = 0; i < MODULE_DIRS.length; i++) {
    var p = MODULE_DIRS[i] + '\\' + name;
    var exists = false;
    try { exists = utils.FileExists(p); } catch (e) {}
    if (!exists) continue;
    try {
      include(p, { always_evaluate: true });
      return MODULE_DIRS[i];
    } catch (e2) {
      throw new Error('加载模块失败 ' + p + '：' + ((e2 && e2.message) || e2));
    }
  }

  throw new Error('找不到模块 ' + name +
    '（已尝试默认路径与：' + (MODULE_DIRS.join('；') || '无') +
    '）。请把脚本放在 JSplitter\\net 下，或在面板属性 lx.moduleDir 指定目录。');
}

collectModuleDirs();
var moduleDir = '';
['crypto.js', 'lx.js', 'lyric-codec.js', 'providers.js'].forEach(function (name) {
  var d = loadModule(name);
  if (!moduleDir && d) moduleDir = d;
});

var tagWriterDir = '';
try {
  tagWriterDir = loadModule('tagwriter.js');
} catch (eTag) {
}
if (!moduleDir && tagWriterDir) moduleDir = tagWriterDir;

var NM = window.NM;
if (!NM) {
  throw new Error('模块已加载但 NM 未初始化（检查 crypto.js / lx.js / providers.js 是否完整）');
}

if (!moduleDir) moduleDir = detectModuleDir();
if (moduleDir) {
  try { setP('lx.moduleDir', moduleDir); } catch (e) {}
  NM.moduleDir = moduleDir;
}

if (lxRoot) { try { NM.lxRoot = lxRoot; } catch (eRoot2) {} }

var PAD = 10;
var HEAD_H = 62;
var FOOT_H = 24;
var ROW_H = 44;
var ROW_H_ONE = 30;
var BOARD_W = 130;
var BOARD_ROW_H = 27;
var SIDE_RAIL_W = 26;
var RIGHT_W = 260;
var RIGHT_ROW_H = 40;
var RIGHT_GAP_MIN = -8;
var RIGHT_GAP_MAX = 36;
var rightRowGapCache = null;

function rightRowGap() {
  if (rightRowGapCache === null || rightRowGapCache === undefined) {
    var v = parseInt(getP('lx.rightRowGap', 0), 10);
    if (!isFinite(v)) v = 0;
    rightRowGapCache = clamp(v, RIGHT_GAP_MIN, RIGHT_GAP_MAX);
  }
  return rightRowGapCache;
}

function rightRowBase() {
  return Math.max(36, Math.round((FONT_BASE || 12) * 3.25));
}

function rightRowMinH() {
  var lineH = Math.max(14, Math.min(24, Math.round((FONT_BASE || 12) * 1.35)));
  return lineH * 2 + 4;
}

function rightRowHeight() {
  return Math.max(rightRowMinH(), rightRowBase() + rightRowGap());
}
var RIGHT_HEAD_H = 26;
var RIGHT_MIN_W = 700;
var PLAYLIST_NAME = '洛雪缓存音乐';
var PLAYLIST_TRY = '洛雪试听音乐';
var PLAYLIST_RADIO = '网络电台';
var RADIO_IMPORT_TMP = '网络电台导入暂存';
var PLAYLIST_OLD = '洛雪音源';
var TRY_LIST_MAX = 100;

var TAB_DEFS = [
  { key: 'board', label: '榜单' },
  { key: 'search', label: '搜索' },
  { key: 'playlist', label: '歌单' },
  { key: 'artist', label: '歌手' },
  { key: 'fav', label: '收藏' }
];
var TAB_GAP = 6;
var TAB_MIN_W = 42;
var TAB_MAX_W = 54;
var TAB_BOX_PAD = 3;      
var HB_BOX_PAD = 3;       
var TAB_BOX_ARC = 8;      
var TAB_SEG_ARC = 6;      

function hdRow1H() { return Math.max(26, FONT_BASE + 8); }
function hdRow2H() { return clamp(FONT_BASE + 10, 22, 28); }
function brandW() { return Math.max(40, Math.round(hdRow1H() * 2)); }  

function pfBoxW() { return HEAD_SEL_W; }

function pfInlineW() {
  return (W >= HEAD_PF_MIN_W) ? (pfBoxW() + 8) : 0;
}

var HEAD_SEARCH_MIN_W = 120;

/* 搜索框可用区域：左边避让入口 tabs 的最小宽度，右边避让音源/音质框或右侧按钮 */
function headSearchLeftLimit() {
  return tabsX() + TAB_DEFS.length * TAB_MIN_W + TAB_BOX_PAD * 2 + 12;
}

function headSearchRightEdge() {
  var sb = scriptBoxRect();
  if (sb) return sb.x - 12;
  var q = qualityBoxRect();
  if (q) return q.x - 12;
  var sr = similarRawRect();
  return (sr ? sr.x : W - PAD) - HB_BOX_PAD - 12;
}

function headSearchInfo() {
  var left = headSearchLeftLimit();
  var right = headSearchRightEdge();
  var avail = right - left;
  var desired = clamp(Math.round(W * 0.24), HEAD_SEARCH_MIN_W, 300);

  if (avail >= HEAD_SEARCH_MIN_W) {
    var bw = Math.min(desired, avail);
    return { rect: { x: right - bw, y: headBtnY(), w: bw, h: headBtnH() } };
  }
  return { rect: null };
}

function headSearchRect() {
  return headSearchInfo().rect;
}

function tabsX() { return 12 + brandW() + 6 + pfInlineW(); }

function headGrid() {
  var x0 = tabsX() + TAB_BOX_PAD;
  var right;
  if (L.headFallback) {
    var sc = L.fbScript || { x: W - PAD - SCRIPT_SEL_W };
    right = Math.min(W - PAD, sc.x - 12);
  } else {
    var brG = bioRawRect();
    var srG = similarRawRect();
    if (srG && srG.x < brG.x) brG = srG;
    right = Math.min(W - PAD, brG.x - HB_BOX_PAD - 12);
    var sb = scriptBoxRect();
    if (sb) right = Math.min(right, sb.x - 12);
    var hs = null;
    try { hs = headSearchRect(); } catch (eHG) { hs = null; }
    if (hs) right = Math.min(right, hs.x - 12);
  }
  var avail = Math.max(0, right - TAB_BOX_PAD - x0);
  var cw = Math.floor(avail / TAB_DEFS.length);
  cw = Math.max(TAB_MIN_W, Math.min(TAB_MAX_W, cw));
  return { x: x0, w: cw, gap: 0 };
}

function tabsBoxRect() {
  var g = headGrid();
  return { x: g.x - TAB_BOX_PAD, y: 8, w: TAB_DEFS.length * g.w + TAB_BOX_PAD * 2, h: hdRow1H() };
}

function tabRect(i) {
  var g = headGrid();
  return { x: g.x + i * (g.w + g.gap), y: 8, w: g.w, h: hdRow1H() };
}

function tabsEnd() {
  var r = tabRect(TAB_DEFS.length - 1);
  return r.x + r.w;
}

function clampTab(n) {
  n = parseInt(n, 10);
  if (!(n >= 0)) n = 0;
  return n > TAB_DEFS.length - 1 ? TAB_DEFS.length - 1 : n;
}

function isBrowseTab() {
  return tab >= 2;
}

function isFavTab() {
  return tab === 4;
}

var rowLinesCache = 0;

function rowLines() {
  if (!rowLinesCache) {
    rowLinesCache = Number(getP('lx.rowLines', 2)) === 1 ? 1 : 2;
  }
  return rowLinesCache;
}

var ROW_GAP_MIN = -12;
var ROW_GAP_MAX = 36;
var rowGapCache = null;

function rowGap() {
  if (rowGapCache === null) {
    var v = parseInt(getP('lx.rowGap', 0), 10);
    if (isNaN(v)) v = 0;
    rowGapCache = clamp(v, ROW_GAP_MIN, ROW_GAP_MAX);
  }
  return rowGapCache;
}

function boardRowH() {
  return Math.max(18, BOARD_ROW_H + rowGap());
}

function rowH() {
  var f = FONT_BASE || 12;
  var base = rowLines() === 1 ? Math.max(ROW_H_ONE, Math.round(f * 2.3))
                              : Math.max(ROW_H, trackLineH1() + trackLineH2() + 6);
  return Math.max(18, base + rowGap());
}

function toggleRowLines() {
  var next = rowLines() === 1 ? 2 : 1;
  rowLinesCache = 0;
  setProp('lx.rowLines', next);
  trackScroll = 0;
  clampScroll();
  setStatus('曲目清单：' + (next === 1 ? '单行显示' : '双行显示'));
  repaint();
}

var multiSel = {};
var multiAnchor = -1;
var multiOwner = null;

function syncMulti() {
  if (multiOwner === tracks) return;
  multiOwner = tracks;
  multiSel = {};
  multiAnchor = -1;
}

function multiCount() {
  syncMulti();
  var n = 0;
  for (var k in multiSel) { if (multiSel[k]) n++; }
  return n;
}

function multiList() {
  var out = [];
  for (var i = 0; i < tracks.length; i++) if (multiSel[i]) out.push(tracks[i]);
  return out;
}

function multiClear(silent) {
  multiSel = {};
  multiAnchor = -1;
  if (!silent) { setStatus('已取消全部勾选'); repaint(); }
}

function multiSelectAll() {
  syncMulti();
  multiSel = {};
  for (var i = 0; i < tracks.length; i++) multiSel[i] = true;
  multiAnchor = tracks.length ? 0 : -1;
  setStatus(tracks.length ? ('已勾选 ' + tracks.length + ' 首，右键可批量加入播放列表 / 下载') : '列表是空的');
  repaint();
}

function checkRect(i) {
  var rh = rowH();
  var cr = trackColRect(trackColOf(i));
  var ry = L.track.y + (trackRowOf(i) - trackScroll) * rh;
  return { x: cr.x + 9, y: ry + Math.round((rh - 12) / 2), w: 12, h: 12 };
}

function checkAt(x, y) {
  var i = trackAt(x, y);
  if (i < 0) return -1;
  var r = checkRect(i);
  if (x >= r.x - 4 && x <= r.x + r.w + 4 && y >= r.y - 4 && y <= r.y + r.h + 4) return i;
  return -1;
}

function multiToggle(i, range) {
  syncMulti();
  if (i < 0 || i >= tracks.length) return;
  if (range && multiAnchor >= 0 && multiAnchor < tracks.length) {
    var a = Math.min(multiAnchor, i), b = Math.max(multiAnchor, i);
    var want = !multiSel[i];
    for (var k = a; k <= b; k++) {
      if (want) multiSel[k] = true;
      else delete multiSel[k];
    }
  } else if (multiSel[i]) {
    delete multiSel[i];
  } else {
    multiSel[i] = true;
  }
  multiAnchor = i;
  var n = multiCount();
  setStatus(n ? ('已勾选 ' + n + ' 首，右键可批量加入播放列表 / 下载') : '已取消勾选');
  repaint();
}

function addManyViaBridge(list) {
  list = (list || []).slice();
  if (!list.length) { setStatus('没有勾选曲目'); return; }
  var pname = PLAYLIST_NAME;
  setStatus('正在通过桥加入「' + pname + '」：' + list.length + ' 首 …');
  bridgeEnsureStarted().then(function (up) {
    if (!up) { setStatus('桥没启动成功，未加入', true); return; }
    pushViaBridge(list, { playlistName: pname, append: true }).then(function (ok) {
      if (!ok) { setStatus('桥请求失败，正在重起…', true); bridgeRecover(); return; }
      multiClear(true);
      repaint();
    });
  });
}

var DT_SINGLELINE = 0x20;
var DT_NOPREFIX = 0x800;
var DT_END_ELLIPSIS = 0x8000;
var DT_VCENTER = 0x4;
var DT_CENTER = 0x1;
var DT_RIGHT = 0x2;
var DT_CALCRECT = 0x400;

var FLAG_LEFT = DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS | DT_VCENTER;
var FLAG_CENTER = DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS | DT_VCENTER | DT_CENTER;
var FLAG_RIGHT = DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS | DT_VCENTER | DT_RIGHT;

var MF_STRING = 0x00000000;
var MF_GRAYED = 0x00000001;
var MF_CHECKED = 0x00000008;

var PALETTE = {
  dark: {
    bg: 0xFF0B0E14,
    panel: 0xFF11151D,
    panel2: 0xFF171D27,
    hover: 0xFF1E2633,
    sel: 0xFF14303A,
    line: 0xFF232A36,
    text: 0xFFC8C8C8,
    dim: 0xFF8A96A8,
    accent: 0xFF4CD6FF,
    accentDim: 0xFF163642,
    warn: 0xFFFFB86B,
    err: 0xFFFF7B8A,
    btn: 0xFF1B2230,
    btnHot: 0xFF244052,
    scroll: 0xFFFFFFFF
  },
  light: {
    bg: 0xFFF2F4F8,
    panel: 0xFFFDFEFF,
    panel2: 0xFFE8EDF5,
    hover: 0xFFE2E9F3,
    sel: 0xFFD3EBF7,
    line: 0xFFD3DBE6,
    text: 0xFF1B2028,
    dim: 0xFF66707F,
    accent: 0xFF0E7BA6,
    accentDim: 0xFFCBE7F3,
    warn: 0xFFA96300,
    err: 0xFFC0392B,
    btn: 0xFFEDF1F7,
    btnHot: 0xFFD8E7F2,
    scroll: 0xFF000000
  }
};

var THEME = '';
var C = {};

try { window.UseUpdateRegion = true; } catch (eUseUR) {}
function lxSetResizeBg() {
  var c = 0x1e1e1e;
  try { if (C && typeof C.bg === 'number') c = C.bg & 0xffffff; } catch (eRBgC) {}
  try { window.ResizeBackgroundColor = ((c | 0xff000000) >>> 0); } catch (eRBgS) {}
}

function A(colour, alpha) {
  alpha = clamp(Math.round(alpha), 0, 255);
  return ((alpha << 24) | (colour & 0x00FFFFFF)) >>> 0;
}

var F = {};

var W = 0;
var H = 0;
var L = {};

var tab = clampTab(getP('lx.tab', 0));
var fadeBottom = !!Number(getP('lx.fadeBottom', 1) || 0);
var altRows = !!Number(getP('lx.altRows', 1) || 0);
var fixedPlatform = String(getP('lx.fixedPlatform', 'wy') || 'wy');

function platformKnown(p) {
  var order = (NM && NM.providers && NM.providers.order) || [];
  var i;
  for (i = 0; i < order.length; i++) if (order[i] === p) return p;
  for (i = 0; i < order.length; i++) if (order[i] === 'wy') return 'wy';
  return order[0] || p;
}

var platform = platformKnown(fixedPlatform);
fixedPlatform = platformKnown(fixedPlatform);
var qualityAll = String(getP('lx.quality', '320k') || '320k');
var quality = qualityAll;

function syncQuality() {
  quality = qualityAll;
  return quality;
}

function qualityName(q) {
  return QUALITY_LABEL[q] || q || '自动';
}

var searchKeyword = '';

var editKind = '';
var editText = '';
var editPos = 0;
var editAll = false;
var editBlinkOn = true;
var editBlinkTimer = 0;
var setEditRow = null;
var boards = [];
var boardIndex = 0;
var tracks = [];
var trackTitle = '';
var viewMode = 'board';
var trackScroll = 0;
var boardScroll = 0;
var selected = -1;
var hoverRow = -1;
var hoverKind = '';
var hoverBtn = '';
var mouseX = 0;

var sideCollapsed = !!Number(getP('lx.sideCollapsed', 0));
var sideTogHot = false;
var hbtnHot = false;
var rightCollapsed = !!Number(getP('lx.rightCollapsed', 1));
var sideWUser = Math.max(100, Number(getP('lx.sideW', BOARD_W)) || BOARD_W);
var rightWUser = Math.max(160, Number(getP('lx.rightW', RIGHT_W)) || RIGHT_W);
var colDrag = null;          
var colHotEdge = '';
var rightTogHot = false;
var rightScroll = 0;
var rightHoverRow = -1;
var rightSel = -1;
var mouseY = 0;
var cursorHand = false;
var busy = false;
var status = '正在加载音源脚本…';
var lastProblem = '';
var footLeftHot = false;
var footRightHot = false;
function setLastProblem(text) {
  lastProblem = String(text == null ? '' : text);
}
var reqSeq = 0;
var playSeq = 0;
var batchSeq = 0;

function tokenAlive(t) {
  if (t == null) return true;
  if (typeof t === 'number') return t === playSeq;
  if (t.kind === 'batch') return t.id === batchSeq;
  return t.id === playSeq;
}

function finishOnce(opts, ok, err) {
  if (!opts || typeof opts.onDone !== 'function') return;
  if (opts.__done) return;
  opts.__done = true;
  try { opts.onDone(!!ok, err ? String(err) : ''); } catch (e) {}
}

var lastTrack = null;

var collMode = 'top';
var collKeyword = '';
var collItems = [];
var collIndex = -1;
var collScroll = 0;
var collLoading = false;
var collTopCache = {};
var COLL_TOP_TTL = 10 * 60 * 1000;

var HOT_BOARDS = {
  tx: [{ id: '26', name: 'QQ音乐热歌榜' }, { id: '27', name: 'QQ音乐新歌榜' }, { id: '62', name: 'QQ音乐飙升榜' }],
  wy: [{ id: '3778678', name: '网易云热歌榜' }, { id: '3779629', name: '网易云新歌榜' }, { id: '19723756', name: '网易云飙升榜' }],
  kw: [{ id: '16', name: '酷我热歌榜' }, { id: '17', name: '酷我新歌榜' }, { id: '93', name: '酷我飙升榜' }],
  kg: [{ id: '8888', name: '酷狗TOP500' }, { id: '6666', name: '酷狗飙升榜' }, { id: '52144', name: '酷狗抖音热歌榜' }],
  mg: [{ id: '27186466', name: '咪咕尖叫热歌榜' }, { id: '27553319', name: '咪咕尖叫新歌榜' }, { id: '27553408', name: '咪咕尖叫原创榜' }],
  qs: [{ id: 'hot', name: '汽水热搜' }]
};
var hotBoardIndex = parseInt(getP('lx.hotBoard', 0), 10);
var hotTracks = [];
var hotPlatform = '';
var hotAt = 0;
var hotLoading = false;
var hotMode = false;
var HOT_TTL = 10 * 60 * 1000;

var similarSnap = null;
var similarSeed = null;
var similarBusy = false;
var similarToken = 0;

var collKeywordMem = {};
var favAllItems = [];
var favBusy = false;

function collKeywordOf(kind) {
  return String(collKeywordMem[kind] || '');
}

function setCollKeywordOf(kind, kw) {
  collKeywordMem[kind] = String(kw || '');
}

var overlay = '';          

var overlayName = '';
var overlaySubject = '';
var overlayHot = '';
var overlayItems = null;
var overlayText = '';
var overlayCols = [];
var overlayWrapKey = '';
var overlayScroll = 0;
var overlayLoading = false;
var overlayError = '';
var overlayCommentsKey = '';
var overlayBioName = '';
var bioViewToken = 0;

var BIO_PAGE = 15;
var bioTracks = [];
var bioTotal = 0;
var bioShow = BIO_PAGE;
var bioSongScroll = 0;
var bioMoreHot = false;
var bioSongSel = -1;
var bioPicPath = '';
var bioPic = null;
var bioPicFor = '';
var bioPicLoading = false;
var bioPicClickTimer = 0;
var bioPicDblAt = 0;
var bioId = 0;
var bioSongsFile = '';
var bioSongsBusy = false;
var bioSongsFull = false;

var QUALITIES = ['auto', '128k', '320k', 'flac', 'flac24bit',
                 'hires', 'atmos', 'atmos_plus', 'master'];
var QUALITY_LABEL = { auto: '自动', '128k': '128K', '320k': '320K', flac: 'FLAC',
                      'flac24bit': 'FLAC 24', hires: 'Hi-Res',
                      atmos: '全景声', 'atmos_plus': '全景声+', master: '母带' };

var QUALITY_DESC = {
  auto: '按脚本能力挑最高的',
  '128k': '低码率 mp3',
  '320k': '高码率 mp3',
  flac: '16bit 无损',
  'flac24bit': '24bit 无损',
  hires: '24bit 以上高解析',
  atmos: '杜比空间音频',
  'atmos_plus': '杜比全景声增强',
  master: '平台最高规格'
};

function qualityHint(q) {
  return QUALITY_DESC[q] || '';
}

var UI_S = 1;
var UI_AUTO = 1;

function quantUiScale(v) {
  var steps = [1, 1.1, 1.25, 4 / 3, 1.5, 5 / 3, 1.75, 2, 2.25, 2.5, 3];
  var best = 1, d = 1e9;
  for (var i = 0; i < steps.length; i++) {
    var dd = Math.abs(v - steps[i]);
    if (dd < d) { d = dd; best = steps[i]; }
  }
  return best;
}

function detectUiScale() {
  var s = 0;

  try {
    var d = window.DlgFont;
    var n = d ? Number(d.Size) : 0;
    if (n >= 12 && n <= 48) s = Math.max(s, n / 12);
    else if (n >= 8 && n < 12) s = Math.max(s, n / 9);
  } catch (e) {}

  try {
    var v = Number(utils.GetSystemMetrics(2));
    if (v >= 10 && v <= 80) s = Math.max(s, v / 17);
  } catch (e) {}

  try {
    var ic = Number(utils.GetSystemMetrics(49));
    if (ic >= 10 && ic <= 96) s = Math.max(s, ic / 16);
  } catch (e) {}

  if (!(s > 0.5)) s = 1;
  return quantUiScale(clamp(s, 1, 3));
}

var UI_SCALE_STEPS = [100, 110, 125, 133, 150, 166, 175, 200, 225, 250, 300];

function uiScaleStepOptions() {
  var out = ['auto'];
  for (var i = 0; i < UI_SCALE_STEPS.length; i++) out.push(String(UI_SCALE_STEPS[i]));
  return out;
}

function uiScaleStepIndex() {
  var opts = uiScaleStepOptions();
  var cur = uiScaleProp();
  for (var i = 0; i < opts.length; i++) if (opts[i] === cur) return i;
  return 0;
}

function uiScaleStepLabel(v) {
  var opts = uiScaleStepOptions();
  var i = Math.round(Number(v) || 0);
  if (i < 0) i = 0;
  if (i > opts.length - 1) i = opts.length - 1;
  return opts[i] === 'auto' ? '自动' : (opts[i] + '%');
}

function applyUiScaleChoice(v) {
  setProp('lx.uiScale', v);
  applyUiScale();
  setStatus('界面缩放：' + Math.round(UI_S * 100) + '%（' +
            (v === 'auto' ? '自动探测' : '手动指定') + '）');
}

function uiScaleProp() {
  var v = String(getP('lx.uiScale', 'auto') || 'auto').toLowerCase();
  if (v === 'auto') return 'auto';
  var n = Math.round(parseFloat(v));
  for (var i = 0; i < UI_SCALE_STEPS.length; i++) if (n === UI_SCALE_STEPS[i]) return String(n);
  return 'auto';
}

function uiScale() {
  var p = uiScaleProp();
  if (p === 'auto') return detectUiScale();
  return clamp(parseInt(p, 10) / 100, 1, 3);
}

var FONT_BASE = 12;
var FONT_MIN = 9;
var FONT_MAX = 18;
var FONT_DEF = 12;

function fbDlgFont() {
  var size = 0, name = '';
  try {
    var o = window.DlgFont;
    if (o) {
      size = Number(o.Size) || 0;
      try { name = String(o.Name || o.Face || o.Family || ''); } catch (e2) { name = ''; }
    }
  } catch (e) {}
  if (size >= 8 && size < 12) size = size * 96 / 72;
  if (!(size >= 8 && size <= 60)) size = 0;
  return { size: Math.round(size), name: name };
}

function fbFontName() {
  var n = fbDlgFont().name;
  return (n && n.length >= 2 && n.length <= 64) ? n : 'Microsoft YaHei UI';
}

function fontSrcMode() {
  var v = '';
  try { v = String(getP('lx.fontSrc', '') || '').trim().toLowerCase(); } catch (e) { v = ''; }
  return (v === 'def' || v === 'dui' || v === 'custom') ? v : 'dui';
}

function fontSrcName(m) {
  return m === 'def' ? '默认' : m === 'custom' ? '自定义' : '跟随DUI';
}

function customFontName() {
  var n = '';
  try { n = String(getP('lx.fontCustom', '') || '').trim(); } catch (e) { n = ''; }
  return (n.length >= 2 && n.length <= 64) ? n : '';
}

function uiFontName() {
  var m = fontSrcMode();
  if (m === 'def') return 'Microsoft YaHei UI';
  if (m === 'custom') return customFontName() || fbFontName();
  return fbFontName();
}

function fontSizeProp() {
  var n = parseInt(getP('lx.fontSize', -1), 10);
  if (n >= FONT_MIN && n <= FONT_MAX) return n;
  return FONT_DEF;
}

function fpx(v) {
  return Math.max(6, Math.round(v * UI_S));
}

function trackLineH1() { return Math.round(FONT_BASE * 1.7); }
function trackLineH2() { return Math.round(FONT_BASE * 1.4); }

function overlayLineH() { return Math.max(14, Math.round(FONT_BASE * 1.6)); }

function refreshUiScale() {
  var s = uiScale(), old = UI_S;
  UI_S = s;
  var f = fontSizeProp();
  UI_AUTO = detectUiScale();
  if (Math.abs(s - old) < 0.005 && f === FONT_BASE) { UI_S = old; return false; }
  FONT_BASE = f;
  initTheme();
  return true;
}
function scaledGraphics(g) {
  var s = UI_S;
  if (!g) return g;
  if (Math.abs(s - 1) < 0.005) return g;

  function X(v) {
    v = Number(v);
    if (!isFinite(v)) return 0;
    return v * s;
  }
  function LW(v) {
    var w = X(v == null ? 1 : v);
    return w < 1 ? 1 : w;
  }

  var p = {
    FillSolidRect: function (x, y, w, h, c) {
      return g.FillSolidRect(X(x), X(y), X(w), X(h), c);
    },
    FillGradRect: function (x, y, w, h, ang, c1, c2, gamma) {
      return g.FillGradRect(X(x), X(y), X(w), X(h), ang, c1, c2, gamma);
    },
    DrawRect: function (x, y, w, h, lw, c) {
      return g.DrawRect(X(x), X(y), X(w), X(h), LW(lw), c);
    },
    DrawLine: function (x1, y1, x2, y2, lw, c) {
      return g.DrawLine(X(x1), X(y1), X(x2), X(y2), LW(lw), c);
    },
    DrawText: function (t, f, c, x, y, w, h, fl) {
      return g.DrawText(t, f, c, X(x), X(y), X(w), X(h), fl == null ? 0 : fl);
    },
    DrawImage: function (img, dx, dy, dw, dh, sx, sy, sw, sh, ang, a) {
      return g.DrawImage(img, X(dx), X(dy), X(dw), X(dh), sx, sy, sw, sh, ang, a);
    },
    CalcTextWidth: function (t, f) {
      return g.CalcTextWidth(t, f) / s;
    },
    CalcTextHeight: function (t, f) {
      return g.CalcTextHeight(t, f) / s;
    },
    FillRoundRect: function (x, y, w, h, rw, rh, c) {
    return g.FillRoundRect(X(x), X(y), X(w), X(h), X(rw), X(rh), c);
  },
  DrawRoundRect: function (x, y, w, h, rw, rh, lw, c) {
    return g.DrawRoundRect(X(x), X(y), X(w), X(h), X(rw), X(rh), LW(lw), c);
  },
  SetTextRenderingHint: function (v) { return g.SetTextRenderingHint(v); },
    SetSmoothingMode: function (v) { return g.SetSmoothingMode(v); },
    SetInterpolationMode: function (v) { return g.SetInterpolationMode(v); },
    SetTextContrast: function (v) { return g.SetTextContrast(v); }
  };

  try {
    for (var k in g) {
      if (p[k]) continue;
      var v = g[k];
      if (typeof v === 'function') p[k] = (function (fn) {
        return function () { return fn.apply(g, arguments); };
      })(v);
      else p[k] = v;
    }
  } catch (e) {}

  return p;
}

var IC_CLOSE = '\uE711';
var IC_CHEV_LEFT = '\uE76B';
var IC_SEARCH = '\uE721';
var IC_CHEV_RIGHT = '\uE76C';

function initTheme() {
  var name = uiFontName();
  var px = fpx(FONT_BASE);

  ['head', 'hdrB', 'normal', 'small', 'tiny', 'hdr', 'mdl2', 'rowSub', 'rx'].forEach(function (k) {
    disposeObj(F[k]);
    F[k] = null;
  });

  function mk(face, bold) {
    var w = bold ? 1 : 0;
    try { return gdi.Font(face, px, w); }
    catch (e) { return gdi.Font('Segoe UI', px, w); }
  }

  F.head = mk(name, true);
  F.hdrB = mk(name, true);
  F.normal = mk(name, false);
  F.small = mk(name, false);
  F.tiny = mk(name, false);
  F.hdr = mk(name, false);

  try { F.mdl2 = gdi.Font('Segoe Fluent Icons', Math.max(10, fpx((FONT_BASE || 12) * 1.25)), 0); }
  catch (eM) { F.mdl2 = F.hdr; }

  try { F.knob = gdi.Font('Segoe Fluent Icons', Math.max(10, fpx((FONT_BASE || 12) * 1.05)), 0); }
  catch (eK) { F.knob = F.mdl2; }

  try { F.rowSub = gdi.Font(name, Math.max(9, px - 1), 0); }
  catch (eRS) { F.rowSub = F.small; }

  RIGHT_ROW_H = rightRowHeight();
  HEAD_H = headHeight();
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

var ColorTypeCUI = {
  text: 0, selection_text: 1, inactive_selection_text: 2,
  background: 3, selection_background: 4,
  inactive_selection_background: 5, active_item_frame: 6
};
var ColorTypeDUI = { text: 0, background: 1, highlight: 2, selection: 3 };
var COLOR_WINDOW = 5;
function luminanceOf(colour) {
  var r = (colour >> 16) & 0xFF;
  var g = (colour >> 8) & 0xFF;
  var b = colour & 0xFF;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function tableRuleCol(strong) {
  return mixColour(C.text, C.bg, strong ? 0.30 : 0.60);
}

function readColour(getter) {
  if (typeof getter !== 'function') return null;
  try {
    var c = getter();
    if (typeof c === 'number' && isFinite(c)) return c;
  } catch (e) {}
  return null;
}

function uiBackgroundColour() {
  var inst = -1;
  try { inst = Number(window.InstanceType); } catch (e) { inst = -1; }

  var c = null;
  if (inst === 0) {
    c = readColour(function () { return window.GetColourCUI(ColorTypeCUI.background); });
  } else if (inst === 1) {
    c = readColour(function () { return window.GetColourDUI(ColorTypeDUI.background); });
  }
  if (c == null) c = readColour(function () { return window.GetColourCUI(ColorTypeCUI.background); });
  if (c == null) c = readColour(function () { return window.GetColourDUI(ColorTypeDUI.background); });
  if (c == null) c = readColour(function () { return utils.GetSysColour(COLOR_WINDOW); });
  return c;
}

function themeMode() {
  var m = String(getP('lx.theme', 'auto') || 'auto').toLowerCase();
  return (m === 'dark' || m === 'light') ? m : 'auto';
}

function themeLabel(mode) {
  return mode === 'dark' ? '深色' : (mode === 'light' ? '浅色' : '跟随系统');
}

function detectTheme() {
  var mode = themeMode();
  if (mode !== 'auto') return mode;
  var c = uiBackgroundColour();
  if (c == null) return 'dark';
  return luminanceOf(c) >= 0.5 ? 'light' : 'dark';
}

function mixColour(a, b, t) {
  t = clamp(t, 0, 1);
  var ar = (a >>> 16) & 0xFF, ag = (a >>> 8) & 0xFF, ab = a & 0xFF;
  var br = (b >>> 16) & 0xFF, bg2 = (b >>> 8) & 0xFF, bb = b & 0xFF;
  var r = Math.round(ar + (br - ar) * t);
  var g = Math.round(ag + (bg2 - ag) * t);
  var bl = Math.round(ab + (bb - ab) * t);
  return (0xFF000000 | (r << 16) | (g << 8) | bl) >>> 0;
}

var altRowColourKey = null;
var altRowColourValid = false;
var altRowColourVal = 0;

function altRowColour() {
  var bg = C.bg;
  if (altRowColourValid && altRowColourKey === bg) return altRowColourVal;
  altRowColourKey = bg;
  altRowColourValid = true;
  try {
    altRowColourVal = A(0x000000, luminanceOf(bg) < 0.5 ? 30 : 3);
  } catch (e) {
    altRowColourVal = A(0x000000, 3);
  }
  return altRowColourVal;
}

function fbUiColours() {
  var inst = -1;
  try { inst = Number(window.InstanceType); } catch (e) { inst = -1; }
  function dui(t) { return readColour(function () { return window.GetColourDUI(t); }); }
  function cui(t) { return readColour(function () { return window.GetColourCUI(t); }); }

  var bg = null, fg = null, sel = null, hl = null;
  if (inst === 1) {
    fg = dui(ColorTypeDUI.text); bg = dui(ColorTypeDUI.background);
    hl = dui(ColorTypeDUI.highlight); sel = dui(ColorTypeDUI.selection);
  } else if (inst === 0) {
    fg = cui(ColorTypeCUI.text); bg = cui(ColorTypeCUI.background);
    hl = cui(ColorTypeCUI.active_item_frame); sel = cui(ColorTypeCUI.selection_background);
  }
  if (bg == null) bg = dui(ColorTypeDUI.background);
  if (bg == null) bg = cui(ColorTypeCUI.background);
  if (fg == null) fg = dui(ColorTypeDUI.text);
  if (fg == null) fg = cui(ColorTypeCUI.text);
  if (hl == null) hl = dui(ColorTypeDUI.highlight);
  if (hl == null) hl = cui(ColorTypeCUI.active_item_frame);
  if (sel == null) sel = dui(ColorTypeDUI.selection);
  if (sel == null) sel = cui(ColorTypeCUI.selection_background);
  if (hl == null) hl = sel;
  if (bg == null) bg = readColour(function () { return utils.GetSysColour(COLOR_WINDOW); });
  if (bg == null) return null;

  bg = bg & 0xFFFFFF;
  if (fg == null) fg = luminanceOf(bg) >= 0.5 ? 0x1B2028 : 0xE8EEF7;

  return { bg: bg, fg: fg & 0xFFFFFF,
           sel: sel == null ? null : (sel & 0xFFFFFF),
           hl: hl == null ? null : (hl & 0xFFFFFF) };
}
function paletteFromFb(fbc) {
  var bg = fbc.bg, fg = fbc.fg;
  var light = luminanceOf(bg) >= 0.5;

  var accent = (fbc.hl != null) ? (fbc.hl & 0xFFFFFF)
             : ((fbc.sel != null) ? (fbc.sel & 0xFFFFFF)
             : (light ? 0x0E7BA6 : 0x4CD6FF));

  return {
    bg: (0xFF000000 | bg) >>> 0,
    panel: mixColour(bg, fg, light ? 0.045 : 0.07),
    panel2: mixColour(bg, fg, light ? 0.085 : 0.115),
    hover: mixColour(bg, fg, light ? 0.13 : 0.16),
    sel: mixColour(bg, accent, light ? 0.26 : 0.32),
    line: mixColour(bg, fg, light ? 0.16 : 0.2),
    text: (0xFF000000 | fg) >>> 0,
    dim: mixColour(fg, bg, 0.42),
    accent: (0xFF000000 | accent) >>> 0,
    accentDim: mixColour(bg, accent, 0.28),
    btn: mixColour(bg, fg, light ? 0.06 : 0.09),
    btnHot: mixColour(bg, fg, light ? 0.14 : 0.17),
    scroll: light ? 0xFF000000 : 0xFFFFFFFF
  };
}

var THEME_SIG = '';

function parseColourValue(v) {
  if (typeof v === 'number' && isFinite(v) && v >= 0) return v & 0xFFFFFF;
  var s = String(v == null ? '' : v).trim();
  if (!s) return null;
  var m, hex;
  if ((m = s.match(/^(?:#|0x)([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i))) {
    hex = m[1];
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    return parseInt(hex, 16) & 0xFFFFFF;
  }
  if (/^\d+$/.test(s)) {
    var dec = parseInt(s, 10);
    if (isFinite(dec) && dec >= 0) return dec & 0xFFFFFF;
  }
  if ((m = s.match(/^([0-9a-f]{6}|[0-9a-f]{8})$/i)) && /[a-f]/i.test(m[1])) {
    return parseInt(m[1], 16) & 0xFFFFFF;
  }
  return null;
}

function customTextColour() {
  try { return parseColourValue(getP('lx.fontColor', '')); } catch (e) { return null; }
}

function fbTextColour(fbc) {
  if (!fbc) fbc = fbUiColours();
  if (fbc && typeof fbc.fg === 'number' && isFinite(fbc.fg)) return fbc.fg & 0xFFFFFF;
  return -1;
}

function applyFontColour(fbc) {
  var fc = customTextColour();
  if (fc == null) fc = fbTextColour(fbc);
  if (fc == null || fc < 0) return;
  var bg = C.bg & 0xFFFFFF;
  C.text = (0xFF000000 | fc) >>> 0;
  C.dim = mixColour(fc, bg, 0.42);
}

function applyTheme(force) {
  var t = detectTheme();
  THEME = t;

  var fbc = fbUiColours();
  var artOn = bgArtEnabled();
  var sig;
  if (artOn) {
    sig = 'art|' + t;
  } else {
    sig = fbc ? ('fb|' + fbc.bg + ',' + fbc.fg + ',' + fbc.sel + ',' + fbc.hl) : ('own|' + t);
  }
  sig += '|h' + bgHue();
  sig += '|t' + (fbc && fbc.fg != null ? (fbc.fg & 0xFFFFFF) : -1);
  sig += '|fc' + customTextColour();
  if (!force && sig === THEME_SIG && C.text) return false;
  THEME_SIG = sig;

  var p = PALETTE[t] || PALETTE.dark;
  for (var k in p) { if (p.hasOwnProperty(k)) C[k] = p[k]; }

  if (fbc) {
    var fp = paletteFromFb(fbc);
    if (artOn) {

      C.accent = fp.accent;
      C.accentDim = fp.accentDim;
    } else {
      for (var k2 in fp) { if (fp.hasOwnProperty(k2)) C[k2] = fp[k2]; }
    }
  }
  if (artOn) applyHueTint();
  applyFontColour(fbc);
  return true;
}

var bgArt = null;
var bgBackdrop = null;
var bgBackdropKey = '';
var bgArtKey = '';

function bgArtEnabled() {
  return String(getP('lx.bgArt', '1')) !== '0';
}

function bgHue() {
  var v = parseInt(getP('lx.bgHue', -1), 10);
  if (!(v >= 0 && v <= 359)) return -1;
  return v;
}

function bgArtAlpha() {
  var v = parseInt(getP('lx.bgArtAlpha', -1), 10);
  if (!(v >= 0)) return -1;
  return clamp(v, 0, 255);
}

function bgVeil() {
  var v = parseInt(getP('lx.bgVeil', -1), 10);
  if (v >= 0) return clamp(v, 0, 100);
  var old = bgArtAlpha();
  if (old >= 0) return clamp(Math.round(100 - old / 255 * 100), 0, 100);
  return 50;
}

function bgBlur() {
  var v = parseInt(getP('lx.bgBlur', 20), 10);
  if (!(v >= 0)) v = 20;
  return clamp(v, 0, 40);
}

function bgLum() {
  var v = parseInt(getP('lx.bgLum', 100), 10);
  if (!(v >= 40)) v = 100;
  return clamp(v, 40, 160);
}

function bgSat() {
  var v = parseInt(getP('lx.bgSat', 50), 10);
  if (!(v >= 0)) v = 50;
  return clamp(v, 0, 100);
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  var p = 2 * l - q;
  function f(t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  var r = Math.round(f(h + 1 / 3) * 255);
  var g = Math.round(f(h) * 255);
  var b = Math.round(f(h - 1 / 3) * 255);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function hueBase(hue) {
  return THEME === 'light' ? hslToRgb(hue, 0.30, 0.92) : hslToRgb(hue, 0.45, 0.16);
}

function hueSwatch(hue) {
  return THEME === 'light' ? hslToRgb(hue, 0.42, 0.86) : hslToRgb(hue, 0.50, 0.34);
}

var HUE_BG_KEYS = ['bg', 'panel', 'panel2', 'hover', 'sel', 'line',
                   'btn', 'btnHot', 'accentDim', 'scroll'];
var HUE_FG_KEYS = ['text', 'dim', 'accent', 'warn', 'err'];

function applyHueTint() {
  var hue = bgHue();
  if (hue < 0) return;
  var base = hueBase(hue);
  var i, k, a, c;
  for (i = 0; i < HUE_BG_KEYS.length; i++) {
    k = HUE_BG_KEYS[i];
    if (C[k] == null) continue;
    a = (C[k] >>> 24) & 0xFF;
    c = mixColour(C[k] & 0xFFFFFF, base, 0.5);
    C[k] = A(c, a);
  }
  for (i = 0; i < HUE_FG_KEYS.length; i++) {
    k = HUE_FG_KEYS[i];
    if (C[k] == null) continue;
    a = (C[k] >>> 24) & 0xFF;
    c = mixColour(C[k] & 0xFFFFFF, base, 0.12);
    C[k] = A(c, a);
  }
}

function handleKey(h) {
  if (!h) return '';
  var p = '';
  try { p = h.RawPath || h.Path || h.rawpath || h.path || ''; } catch (e) { p = ''; }
  return String(p || '');
}

function nowPlayingHandle() {
  try { return fb.GetNowPlaying(); } catch (e) { return null; }
}

function imageSize(img) {
  var w = 0, h = 0;
  if (!img) return [0, 0];
  try { w = img.Width || img.width || 0; } catch (e) {}
  try { h = img.Height || img.height || 0; } catch (e) {}
  return [w, h];
}

function backdropKeyOf() {
  return bgArtKey + '@' + W + 'x' + H + '#' + THEME +
         '|b' + bgBlur() + '|h' + bgHue() +
         '|v' + bgVeil() + '|l' + bgLum() + '|s' + bgSat() +
         '|g' + (glassOn() ? 1 : 0) +
         '|c' + ((C && C.bg) ? C.bg : 0);
}

var artAvg = 0x808080;
function artAverage() {
  var c = -1;
  try {
    var one = bgArt.Resize(1, 1, 2);
    if (one) {
      var px = -1;
      try {
        if (typeof one.GetPixel === 'function') {
          px = one.GetPixel(0, 0);
          if (!(px >= 0)) px = one.GetPixel(0, 0, true);
        }
      } catch (e1) { px = -1; }
      if (!(px >= 0)) {
        try {
          var data = one.GetPixelData('bgra32');
          if (data && data.length >= 3) {
            px = ((data[2] << 16) | (data[1] << 8) | data[0]) >>> 0;
          }
        } catch (e3) { px = -1; }
      }
      if (px >= 0) c = px & 0xFFFFFF;
    }
  } catch (e) { c = -1; }
  return c >= 0 ? c : 0x808080;
}

function buildBackdrop() {
  if (!bgArtEnabled() || W <= 0 || H <= 0) { dropBackdrop(); return; }
  if (!bgArt) { dropBackdrop(); return; }

  var bmp = null, small = null, cover = null;
  try {
    bmp = gdi.CreateImage(W, H);
    if (!bmp) return;
    var g = bmp.GetGraphics();

    if (bgArt) {
      var size = imageSize(bgArt);
      var iw = size[0], ih = size[1];
      if (iw && ih) {
        var sc = 192 / Math.max(iw, ih);
        var bw = Math.max(16, Math.round(iw * sc));
        var bh = Math.max(16, Math.round(ih * sc));
        small = bgArt.Resize(bw, bh, 2);
        if (small) {
          var blur = bgBlur();
          if (blur > 0) {
            try { small.StackBlur(clamp(blur, 1, 40)); } catch (eB) {}
          }
          cover = small.Resize(W, H, 2);
        }
        artAvg = artAverage();
      }
    }

    if (cover) {
      g.FillSolidRect(0, 0, W, H, A(artAvg, 255));
      var satA = Math.round(bgSat() / 100 * 255);
      if (satA > 0) g.DrawImage(cover, 0, 0, W, H, 0, 0, W, H, 0, satA);

      var lum = bgLum();
      if (lum < 100) {
        g.FillSolidRect(0, 0, W, H, A(0x000000, Math.round((100 - lum) / 100 * 210)));
      } else if (lum > 100) {
        g.FillSolidRect(0, 0, W, H, A(0xFFFFFF, Math.round((lum - 100) / 60 * 210)));
      }
    } else {
      bmp.ReleaseGraphics(g);
      disposeObj(bmp);
      bmp = null;
      dropBackdrop();
      return;
    }

    var veil = bgVeil();
    if (veil > 0) {
      g.FillSolidRect(0, 0, W, H, A(C.bg, Math.round(clamp(veil, 0, 100) / 100 * 238)));
    }
    bmp.ReleaseGraphics(g);

    var prevBmp = bgBackdrop;
    bgBackdrop = bmp;
    bgBackdropKey = backdropKeyOf();
    bmp = null;
    disposeObj(prevBmp);
  } catch (e) {
  } finally {
    disposeObj(small);
    disposeObj(cover);
    disposeObj(bmp);
  }
}

function disposeObj(o) {
  try { if (o && typeof o.Dispose === 'function') o.Dispose(); } catch (e) {}
}

var bgFxTimer = 0;

function queueBackdrop(ms) {
  if (bgFxTimer) return;
  bgFxTimer = setTimeout(function () {
    bgFxTimer = 0;
    buildBackdrop();
    repaint();
  }, ms == null ? 90 : ms);
}

function flushBackdrop() {
  if (bgFxTimer) {
    try { clearTimeout(bgFxTimer); } catch (e) {}
    bgFxTimer = 0;
  }
  buildBackdrop();
  repaint();
}

function dropBackdrop() {
  var prev = bgBackdrop;
  bgBackdrop = null;
  bgBackdropKey = '';
  disposeObj(prev);
}

function ensureBackdrop() {
  if (!bgArtEnabled()) return;
  if (bgFxTimer) return;
  if (glassOn() && !bgArt) {
    if (bgBackdrop) dropBackdrop();
    return;
  }
  if (bgBackdropKey !== backdropKeyOf()) buildBackdrop();
}

function refreshBackground(force) {
  if (!bgArtEnabled()) {
    var oldArt = bgArt;
    bgArt = null; bgArtKey = '';
    disposeObj(oldArt);
    dropBackdrop();
    return;
  }

  var h = nowPlayingHandle();
  var path = handleKey(h);
  var low = path.toLowerCase();
  var img = null;
  var bgFileKey = '';

  if (coverFile && coverPath && low && low === coverPath && fileReady(coverFile)) {
    img = loadImageFile(coverFile);
  }
  if (!img) img = albumArtOf(h);
  if (!img && h && (pathIsStream(low) || isStreamHandle(h))) {
    var streamCf = '';
    if (LAST_STREAM_COVER && LAST_STREAM_COVER_PATH === low && fileReady(LAST_STREAM_COVER)) {
      streamCf = LAST_STREAM_COVER;
    }
    if (!streamCf && lastTrack && lxCurrentIsOurs(h)) {
      streamCf = coverFileForTrack(lastTrack);
    }
    if (streamCf) {
      img = loadImageFile(streamCf);
      if (img) bgFileKey = streamCf;
    }
  }
  if (!img && coverFile && fileReady(coverFile)) {
    if (inCacheDir(low) || sameTitle(h)) img = loadImageFile(coverFile);
  }

  var key = low + '|' + (img ? (bgFileKey || (coverFile && fileReady(coverFile) ? coverFile : 'tag')) : 'none');
  if (!force && key === bgArtKey) {
    disposeObj(img);
    ensureBackdrop();
    return;
  }

  bgArtKey = key;
  var prevArt = bgArt;
  bgArt = img;
  disposeObj(prevArt);
  buildBackdrop();
  repaint();
}

function sameTitle(h) {
  if (!h || !coverTitle) return false;
  var t = '';
  try { t = fb.TitleFormat('%title%').EvalWithMetadb(h) || ''; } catch (e) { t = ''; }
  return !!t && t === coverTitle;
}

var themeTimer = 0;

function watchTheme() {
  if (!applyTheme(false)) return;
  buildBackdrop();
  setStatus(bgArtEnabled()
    ? ('配色已切换：' + themeLabel(THEME))
    : '配色已跟随 foobar2000');
  repaint();
}

function startThemeWatch() {
  stopThemeWatch();
  themeTimer = setTimeout(function () {
    themeTimer = 0;
    try { watchTheme(); } catch (e) {}
    startThemeWatch();
  }, 1200);
}

function stopThemeWatch() {
  if (!themeTimer) return;
  try { clearTimeout(themeTimer); } catch (e) {}
  themeTimer = 0;
}

var coverUrl = '';
var coverFile = '';
var coverPath = '';
var coverTitle = '';

function coverCacheDir() {
  var dir = '';
  try { dir = cacheDir(); } catch (e) { dir = ''; }
  if (!dir) return '';
  var d = dir + '\\covers';
  try { utils.CreateFolder(d); } catch (e) {}
  return d;
}

function coverHash(url) {
  var s = String(url || '');
  try { if (NM.crypto && NM.crypto.md5) return NM.crypto.md5(s); } catch (e) {}
  var h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return 'c' + (h >>> 0).toString(16);
}

function loadImageFile(file) {
  var img = null;
  try { img = gdi.Image(file); } catch (e) { img = null; }
  return img || null;
}

function albumArtOf(handle) {
  if (!handle) return null;
  var img = null;
  try { img = utils.GetAlbumArtV2(handle, 0, false); } catch (e) { img = null; }
  if (!img) { try { img = utils.GetAlbumArtV2(handle, 4, false); } catch (e) {} }
  return img || null;
}

function inCacheDir(path) {
  if (!path) return false;
  var low = String(path).toLowerCase();
  var dirs = [];
  try { if (cacheRoot()) dirs.push(cacheRoot()); } catch (e) {}
  try { dirs = dirs.concat(cacheAllDirs()); } catch (e) { return false; }
  for (var i = 0; i < dirs.length; i++) {
    if (low.indexOf(dirs[i].toLowerCase()) === 0) return true;
  }
  return false;
}

var coverPending = {};

var coverMem = Object.create(null);
var coverMemDirty = false;
var coverMemFile = '';
var coverMemSaveTimer = 0;

function coverCacheFile() {
  if (coverMemFile) return coverMemFile;
  var dir = coverCacheDir();
  coverMemFile = dir ? dir + '\\urls.json' : '';
  return coverMemFile;
}

function coverCacheLoad() {
  if (coverCacheFile() === '') return;
  if (coverMem._loaded) return;
  coverMem._loaded = true;
  try {
    var f = coverCacheFile();
    if (!f || !utils.FileExists(f)) return;
    var j = JSON.parse(String(utils.ReadTextFile(f, 65001) || '{}').replace(/^\uFEFF/, ''));
    if (j && typeof j === 'object') {
      Object.keys(j).forEach(function (k) {
        if (k !== '_loaded' && typeof j[k] === 'string') coverMem[k] = j[k];
      });
    }
  } catch (e) {}
}

function coverCacheSave() {
  coverMemSaveTimer = 0;
  if (!coverMemDirty) return;
  coverMemDirty = false;
  var f = coverCacheFile();
  if (!f) return;
  try {
    var keys = Object.keys(coverMem).filter(function (k) { return k !== '_loaded'; });
    if (keys.length > 500) {
      keys.slice(0, keys.length - 500).forEach(function (k) { delete coverMem[k]; });
    }
    utils.WriteTextFile(f, JSON.stringify(coverMem));
  } catch (e) {}
}

function scheduleCoverCacheSave() {
  coverMemDirty = true;
  if (coverMemSaveTimer) return;
  coverMemSaveTimer = setTimeout(coverCacheSave, 1200);
}

function coverCacheKeyOf(track) {
  if (!track) return '';
  var id = track.songmid || track.hash || track.rid || track.id || '';
  if (!id && !track.title) return '';
  return String(track.source || '') + '|' + id + '|' + String(track.title || '');
}

function trackCoverUrl(track) {
  if (track && track._coverP) return track._coverP;

  var ck = coverCacheKeyOf(track);
  if (ck) {
    coverCacheLoad();
    if (coverMem[ck]) {
      track.pic = coverMem[ck];
      var pk = Promise.resolve(coverMem[ck]);
      track._coverP = pk;
      return pk;
    }
  }

  var p = Promise.resolve('');
  try {
    p = NM.providers.cover(track);
  } catch (e) {
    p = Promise.resolve(String((track && track.pic) || ''));
  }
  p = p.then(function (u) {
    if (u) track.pic = u;
    var out = String((track && track.pic) || '');
    if (out && ck && /^https?:\/\//i.test(out)) {
      coverMem[ck] = out;
      scheduleCoverCacheSave();
    }
    return out;
  }, function () {
    return String((track && track.pic) || '');
  });
  if (track) track._coverP = p;
  return p;
}

function isJpegFile(file) {
  try {
    var b = utils.ReadBinaryFile(file);
    return !!(b && b.length > 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF);
  } catch (e) {
    return false;
  }
}

function fitCoverWidth(file, target) {
  var img = loadImageFile(file);
  if (!img) return file;

  var w = 0, h = 0, out = null;
  try { w = img.Width; h = img.Height; } catch (e) { w = 0; }

  if (!w || !h) {
    try { img.Dispose(); } catch (e) {}
    return file;
  }

  var needResize = (w !== target);
  var needJpeg = !isJpegFile(file);
  if (!needResize && !needJpeg) {
    try { img.Dispose(); } catch (e) {}
    return file;
  }

  var nh = needResize ? Math.max(1, Math.round(h * target / w)) : h;
  if (needResize) {
    try { out = img.Resize(target, nh, 2); } catch (e) { out = null; }
  }
  var src = out || img;

  var tmp = file + '.fit';
  var ok = false;
  try { src.SaveAs(tmp, 'jpg'); } catch (e) { ok = false; }
  try { ok = !!ok && utils.FileExists(tmp); } catch (e) { ok = false; }

  if (ok) {
    try { utils.RemovePath(file); } catch (e) {}
    try {
      if (!utils.RenamePath(tmp, file)) file = tmp;
    } catch (e) {
      file = tmp;
    }
  } else {
    try { utils.RemovePath(tmp); } catch (e) {}
  }

  if (out) { try { out.Dispose(); } catch (e) {} }
  try { img.Dispose(); } catch (e) {}
  return file;
}

function coverDownload(url, target) {
  url = String(url || '');
  if (!url) return Promise.resolve('');
  var dir = coverCacheDir();
  if (!dir) return Promise.resolve('');

  var tw = Number(target) > 0 ? Math.max(120, Math.min(2400, Math.round(target))) : 600;

  var file = dir + '\\' + coverHash(url) + '.jpg';
  if (fileReady(file)) return Promise.resolve(fitCoverWidth(file, tw));
  if (coverPending[url]) return coverPending[url];

  var part = file + '.' + String(Date.now() % 100000) + '.part';
  var p = NM.lx.download(safeUrl(url), part).then(function () {
    var ok = false;
    try { ok = utils.RenamePath(part, file); } catch (e) {}
    if (!ok) {
      try { utils.RemovePath(part); } catch (e2) {}
      return '';
    }
    return fitCoverWidth(file, tw);
  }, function () {
    try { utils.RemovePath(part); } catch (e) {}
    return '';
  });

  coverPending[url] = p;
  p.then(function () { delete coverPending[url]; }, function () { delete coverPending[url]; });
  return p;
}

var CVR_IDX = null;
var CVR_IDX_FILE = '';
var CVR_IDX_TIMER = 0;
var CVR_IDX_DIRTY = false;

var CVR_LIMIT_BYTES = 100 * 1024 * 1024;
var CVR_LIMIT_AT = 0;
var CVR_WARM_MAX = 500;
var CVR_MAX = 3;
var CVR_ACTIVE = 0;
var CVR_Q = [];
var CVR_Q_KEYS = Object.create(null);
var CVR_FAIL = Object.create(null);
var CVR_FAIL_MS = 10 * 60 * 1000;
var CVR_ATTACHED = Object.create(null);
var CVR_PATH_TR = Object.create(null);

var CVR_WARM_LEFT = 0;
var CVR_ANNOUNCE_TIMER = 0;
var CVR_ANNOUNCE_AT = 0;
var CVR_DONE_ALL = 0;

function cvrAnnounce(force) {
  var now = Date.now();
  if (!force && now - CVR_ANNOUNCE_AT < 5000) return;
  CVR_ANNOUNCE_AT = now;

  var mf = '';
  try { mf = cvrWriteMap(); } catch (eW) { mf = ''; }
  if (mf) { try { fw_notify('lx_cover_map_file', mf); } catch (e1) {} }

  try { fw_notify('lx_cover_warm', true); } catch (e) {}
}

function cvrWarmDone() {
  if (CVR_WARM_LEFT > 0) CVR_WARM_LEFT--;
  if (CVR_WARM_LEFT > 0) return;
  if (CVR_ANNOUNCE_TIMER) { clearTimeout(CVR_ANNOUNCE_TIMER); CVR_ANNOUNCE_TIMER = 0; }
  cvrAnnounce(true);
}

function cvrIndexFile() {
  if (CVR_IDX_FILE) return CVR_IDX_FILE;
  var d = coverCacheDir();
  CVR_IDX_FILE = d ? (d + '\\index.json') : '';
  return CVR_IDX_FILE;
}

function cvrNorm(s) {
  s = String(s == null ? '' : s);
  if (!s) return '';
  s = s.replace(/[\uFF01-\uFF5E]/g, function (c) {
    return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
  }).replace(/\u3000/g, ' ');
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, '');
  s = s.toLowerCase();
  s = s.replace(/\s+/g, ' ');
  return s.replace(/^\s+|\s+$/g, '');
}

function cvrKey(track) {
  if (!track) return '';
  var t = cvrNorm(track.title);
  if (!t) return '';
  var a = cvrNorm(track.artist);
  return (a || '未知歌手') + ' - ' + t;
}

var CVR_DIR = '';

function cvrPathOf(hash) {
  if (!hash) return '';
  if (!CVR_DIR) {
    try { CVR_DIR = coverCacheDir(); } catch (e) { CVR_DIR = ''; }
  }
  return CVR_DIR ? (CVR_DIR + '\\' + hash + '.jpg') : '';
}

function cvrIndexLoad() {
  if (CVR_IDX) return CVR_IDX;
  CVR_IDX = { v: 1, m: Object.create(null) };
  var f = cvrIndexFile();
  if (!f) return CVR_IDX;
  try {
    if (!utils.FileExists(f)) return CVR_IDX;
    var j = JSON.parse(String(utils.ReadTextFile(f, 65001) || '{}').replace(/^\uFEFF/, ''));
    if (j && j.m && typeof j.m === 'object') CVR_IDX.m = j.m;
    else if (j && typeof j === 'object') CVR_IDX.m = j;
  } catch (e) {
    CVR_IDX = { v: 1, m: Object.create(null) };
  }
  return CVR_IDX;
}

function cvrEntriesOf(e) {
  if (!e) return [];
  if (Object.prototype.toString.call(e) === '[object Array]') return e;
  return e.h ? [e] : [];
}

function cvrLatestT(e) {
  var arr = cvrEntriesOf(e), m = 0;
  for (var i = 0; i < arr.length; i++) {
    var t = Number(arr[i] && arr[i].t) || 0;
    if (t > m) m = t;
  }
  return m;
}

function cvrIndexSave() {
  if (!CVR_IDX_DIRTY) return;
  CVR_IDX_DIRTY = false;
  var f = cvrIndexFile();
  if (!f || !CVR_IDX) return;
  var idx = CVR_IDX;
  var keys = Object.keys(idx.m);
  if (keys.length > 5000) {
    keys.sort(function (a, b) { return cvrLatestT(idx.m[a]) - cvrLatestT(idx.m[b]); });
    keys.slice(0, 1000).forEach(function (k) { delete idx.m[k]; });
  }
  try { utils.WriteTextFile(f, JSON.stringify(idx)); } catch (e) {}
  try { cvrWriteMap(); } catch (eW2) {}
}

function cvrWriteMap() {
  if (!CVR_DIR || !CVR_IDX) return '';
  var m = {}, n = 0;

  try {
    Object.keys(CVR_PATH_TR).forEach(function (p) {
      if (n >= 800) return;
      var arr = cvrEntriesOf(CVR_IDX.m[cvrKey(CVR_PATH_TR[p])]);
      for (var i = 0; i < arr.length; i++) {
        var e = arr[i];
        if (!e || !e.h) continue;
        var f = cvrPathOf(e.h);
        if (!f || !fileReady(f)) continue;
        m[p] = f;
        n++;
        var km = /\/lx\/play\/([^?]+)/i.exec(p);
        if (km) {
          var k2 = km[1];
          try { k2 = decodeURIComponent(k2).toLowerCase(); } catch (eD) { k2 = k2.toLowerCase(); }
          m['@' + k2] = f;
        }
        break;
      }
    });
  } catch (e) {}

  if (!n) return '';
  var mf = CVR_DIR + '\\map.json';
  var tmp = mf + '.tmp';
  try {
    if (utils.WriteTextFile(tmp, JSON.stringify(m)) === false) return '';
    try { utils.RemovePath(mf); } catch (eR) {}
    if (!utils.RenamePath(tmp, mf)) return '';
    return mf;
  } catch (e2) { return ''; }
}

function cvrIndexDirty() {
  CVR_IDX_DIRTY = true;
  if (CVR_IDX_TIMER) return;
  CVR_IDX_TIMER = setTimeout(function () {
    CVR_IDX_TIMER = 0;
    cvrIndexSave();
  }, 1500);
}

function cvrLookup(track) {
  var key = cvrKey(track);
  if (!key) return '';
  var idx = cvrIndexLoad();
  var arr = cvrEntriesOf(idx.m[key]);
  if (!arr.length) return '';

  var d2 = Number(track && track.duration) || 0;
  var dead = false, hit = '', hitAt = 0;

  for (var i = 0; i < arr.length; i++) {
    var e = arr[i];
    if (!e || !e.h) { dead = true; continue; }
    var f = cvrPathOf(e.h);
    if (!f || !fileReady(f)) { dead = true; continue; }

    var d1 = Number(e.d) || 0;
    if (d1 > 0 && d2 > 0 && Math.abs(d1 - d2) > 3) continue;

    hit = f; hitAt = i;
    break;
  }

  if (dead) {
    var keep = arr.filter(function (e0) {
      var p0 = (e0 && e0.h) ? cvrPathOf(e0.h) : '';
      return !!(p0 && fileReady(p0));
    });
    if (keep.length) idx.m[key] = keep; else delete idx.m[key];
    cvrIndexDirty();
  }
  if (!hit) return '';

  var now = Date.now();
  var e1 = arr[hitAt];
  if (e1 && now - (Number(e1.t) || 0) > 3600000) {
    e1.t = now;
    cvrIndexDirty();
  }
  return hit;
}

function cvrRemember(track, url, file) {
  var key = cvrKey(track);
  if (!key || !url || !file) return;
  var hash = coverHash(url);
  var want = (hash + '.jpg').toLowerCase();
  if (baseName(file).toLowerCase() !== want) return;

  var idx = cvrIndexLoad();
  var arr = cvrEntriesOf(idx.m[key]).slice(0);
  var d = Math.max(0, Math.round(Number(track && track.duration) || 0));

  var slot = -1;
  for (var i = 0; i < arr.length; i++) {
    var e = arr[i];
    if (!e || !e.h) continue;
    var d1 = Number(e.d) || 0;
    if (e.h === hash || (d1 > 0 && d > 0 && Math.abs(d1 - d) <= 3)) { slot = i; break; }
  }
  var rec = { h: hash, d: d, t: Date.now() };
  if (slot >= 0) arr[slot] = rec; else arr.push(rec);
  if (arr.length > 3) arr = arr.slice(arr.length - 3);

  idx.m[key] = arr;
  cvrIndexDirty();
  cvrEnforceLimit();
}

function cvrAttach(track, handle, file) {
  if (!handle || !file) return;
  var hp = '';
  try { hp = String(handle.Path || ''); } catch (e) { hp = ''; }
  var k = hp ? (hp.toLowerCase() + '|' + String(file).toLowerCase()) : '';
  if (k) {
    if (CVR_ATTACHED[k]) return;
    CVR_ATTACHED[k] = true;
  }
  attachToHandle(handle, file, '列表预挂', true);

  setTimeout(function () {
    try {
      var k2 = handleKey(handle);
      if (k2 && Object.prototype.hasOwnProperty.call(rightCoverCache, k2)) {
        disposeObj(rightCoverCache[k2]);
        delete rightCoverCache[k2];
      }
      try { window.Repaint(); } catch (eR) {}
    } catch (e1) {}
  }, 900);
}

function cvrQueuePush(track, handle, pri) {
  var key = cvrKey(track);
  if (!key) return false;
  if (CVR_Q_KEYS[key]) return false;
  var failAt = Number(CVR_FAIL[key]) || 0;
  if (failAt && Date.now() - failAt < CVR_FAIL_MS) return false;
  CVR_Q_KEYS[key] = true;
  var job = { track: track, handle: handle || null, key: key, warm: !!pri };
  if (pri) CVR_Q.unshift(job); else CVR_Q.push(job);
  return true;
}

function cvrDoOne(job) {
  var tr = job.track;
  var f0 = cvrLookup(tr);
  if (f0) { cvrAttach(tr, job.handle, f0); return Promise.resolve(true); }

  return trackCoverUrl(tr).then(function (url) {
    if (!url) { CVR_FAIL[job.key] = Date.now(); return false; }
    var f1 = cvrPathOf(coverHash(url));
    if (f1 && fileReady(f1)) {
      try { cvrRemember(tr, url, f1); } catch (eR0) {}
      cvrAttach(tr, job.handle, f1);
      return true;
    }
    return coverDownload(url).then(function (f) {
      if (!f) { CVR_FAIL[job.key] = Date.now(); return false; }
      try { cvrRemember(tr, url, f); } catch (eR) {}
      cvrAttach(tr, job.handle, f);
      return true;
    }, function () { CVR_FAIL[job.key] = Date.now(); return false; });
  }, function () { CVR_FAIL[job.key] = Date.now(); return false; });
}

function cvrPump() {
  while (CVR_ACTIVE < CVR_MAX && CVR_Q.length) {
    (function (job) {
      CVR_ACTIVE++;
      var done = function () {
        CVR_ACTIVE--;
        delete CVR_Q_KEYS[job.key];
        if (job.warm) cvrWarmDone();
        CVR_DONE_ALL++;
        if (CVR_DONE_ALL % 5 === 0) cvrAnnounce(false);
        cvrPump();
      };
      cvrDoOne(job).then(done, done);
    })(CVR_Q.shift());
  }
}

function cvrEnforceLimit() {
  var dir = coverCacheDir();
  if (!dir) return;
  var now = Date.now();
  if (now - CVR_LIMIT_AT < 60000) return;
  CVR_LIMIT_AT = now;

  try {
    Object.keys(CVR_FAIL).forEach(function (k) {
      if (now - (Number(CVR_FAIL[k]) || 0) > CVR_FAIL_MS) delete CVR_FAIL[k];
    });
  } catch (eF) {}

  var files = [];
  try { files = utils.Glob(dir + '\\*.jpg') || []; } catch (e) { files = []; }
  if (!files.length) return;

  var total = 0, rows = [];
  for (var i = 0; i < files.length; i++) {
    var sz = 0;
    try { sz = Number(utils.GetFileSize(files[i])) || 0; } catch (e1) { sz = 0; }
    if (!sz) continue;
    total += sz;
    rows.push({ f: files[i], s: sz });
  }
  if (total <= CVR_LIMIT_BYTES) return;

  var idx = cvrIndexLoad();
  var lastOf = Object.create(null);
  Object.keys(idx.m).forEach(function (k) {
    var arr = cvrEntriesOf(idx.m[k]);
    for (var i = 0; i < arr.length; i++) {
      var e = arr[i];
      if (!e || !e.h) continue;
      var fk = (e.h + '.jpg').toLowerCase();
      var t = Number(e.t) || 0;
      if (!lastOf[fk] || t > lastOf[fk]) lastOf[fk] = t;
    }
  });

  rows.sort(function (a, b) {
    var ka = baseName(a.f).toLowerCase(), kb = baseName(b.f).toLowerCase();
    return (lastOf[ka] || 0) - (lastOf[kb] || 0);
  });

  var over = total - CVR_LIMIT_BYTES;
  for (var k = 0; k < rows.length && over > 0; k++) {
    var ok = false;
    try { ok = !!utils.RemovePath(rows[k].f); } catch (e2) { ok = false; }
    if (ok) over -= rows[k].s;
  }

  Object.keys(idx.m).forEach(function (key) {
    var arr = cvrEntriesOf(idx.m[key]);
    var keep = arr.filter(function (e) {
      var p = (e && e.h) ? cvrPathOf(e.h) : '';
      if (!p) return false;
      try { return utils.FileExists(p); } catch (e3) { return false; }
    });
    if (keep.length) idx.m[key] = keep; else delete idx.m[key];
  });
  cvrIndexDirty();
}

function cvrWarmPlaylist(idx, preN) {
  if (idx == null || idx < 0) return;
  preN = Number(preN) > 0 ? Number(preN) : 20;

  var handles = [], paths = [];
  var list = null;
  try { list = plman.GetPlaylistItems(idx); } catch (e) { list = null; }

  if (list) {
    try {
      var arr = (typeof list.Convert === 'function') ? list.Convert() : null;
      if (arr && typeof arr.length === 'number' && arr.length > 0) {
        for (var a = 0; a < arr.length; a++) {
          handles.push(arr[a]);
          paths.push(lxPathOfHandle(arr[a]));
        }
      }
    } catch (e1) {}
    if (!handles.length) {
      var cnt = -1;
      try { cnt = lxItemCount(idx); } catch (e2) { cnt = -1; }
      for (var i = 0; i < cnt; i++) {
        var h = null;
        try { h = plman.GetPlaylistItemHandle(idx, i); } catch (e3) { h = null; }
        handles.push(h);
        paths.push(lxPathOfHandle(h));
      }
    }
  }
  if (!handles.length) return;

  var info = null;
  try { info = nowInfoRead(); } catch (e4) { info = null; }
  var items = (info && info.items) || {};

  var queued = 0;
  var warmHit = 0;
  CVR_WARM_LEFT = 0;
  var scanMax = Math.min(handles.length, 2000);
  for (var k = 0; k < scanMax; k++) {
    var h = handles[k];
    var p = String(paths[k] || '').toLowerCase();
    var tr = null;
    try { tr = lxUrlMapGet(paths[k]); } catch (e5) { tr = null; }
    if (!tr) {
      var it = items[p];
      if (it && it.title) {
        tr = {
          title: it.title, artist: it.artist || '', album: it.album || '',
          pic: it.cover || '', duration: Number(it.duration) || 0
        };
      }
    }
    if (!tr || !tr.title) continue;
    if (p) CVR_PATH_TR[p] = tr;

    var f = cvrLookup(tr);
    if (f) {
      if (k < preN) { cvrAttach(tr, h, f); warmHit++; }
      continue;
    }
    if (queued >= CVR_WARM_MAX) continue;
    if (cvrQueuePush(tr, h, k < preN)) {
      queued++;
      if (k < preN) CVR_WARM_LEFT++;
    }
  }
  if (queued) cvrPump();

  if (CVR_WARM_LEFT > 0) {
    if (CVR_ANNOUNCE_TIMER) clearTimeout(CVR_ANNOUNCE_TIMER);
    CVR_ANNOUNCE_TIMER = setTimeout(function () {
      CVR_ANNOUNCE_TIMER = 0;
      cvrAnnounce(true);
    }, 8000);
  } else if (warmHit > 0) {
    cvrAnnounce(true);
  }

  try { rightCoverCacheClear(); } catch (eRC) {}
  try { window.Repaint(); } catch (eRP) {}
}

var coverToken = 0;
var coverFileToken = 0;

function rememberCover(track, audioPath) {
  if (audioPath) coverPath = String(audioPath).toLowerCase();
  coverTitle = String((track && track.title) || '');

  var tok = ++coverToken;
  if (track) {
    try {
      Object.defineProperty(track, '__coverToken',
        { value: tok, writable: true, configurable: true, enumerable: false });
    } catch (e) { try { track.__coverToken = tok; } catch (e2) {} }
  }

  trackCoverUrl(track).then(function (url) {
    if (!url) return;
    if (lastTrack && lastTrack !== track) return;
    if (url === coverUrl) {
      if (coverFile) {
        coverFileToken = tok;
        if (lastTrack === track) {
          if (LAST_PLAY_URL) {
            LAST_STREAM_COVER = coverFile;
            LAST_STREAM_COVER_PATH = String(LAST_PLAY_URL).toLowerCase();
          }
          try { notifyCoverReady(coverFile, track); } catch (eNC0) { }
        }
        refreshBackground(true);
      }
      return;
    }
    coverUrl = url;
    coverFile = '';
    coverDownload(url).then(function (f) {
      if (!f) return;
      if (url !== coverUrl) return;
      coverFile = f;
      coverFileToken = tok;
      if (lastTrack === track) {
        if (LAST_PLAY_URL) {
          LAST_STREAM_COVER = f;
          LAST_STREAM_COVER_PATH = String(LAST_PLAY_URL).toLowerCase();
        }
        try { notifyCoverReady(f, track); } catch (eNC) { }
      }
      refreshBackground(true);
    });
  });
}

function coverFileForTrack(track) {
  if (!track || !coverFile || !fileReady(coverFile)) return '';
  var tok = track.__coverToken || 0;
  if (!tok || tok !== coverFileToken) return '';
  return coverFile;
}

var NOWPLAY_KEY = '';
var NOW_PLAY_DIR = '';
var NOW_PLAY_DIR_KEY = '';

function streamCoverOn() {
  return false;
}

function nowPlayDir() {
  var root = '';
  try { root = cacheDir(); } catch (e) { root = ''; }
  if (!root) return '';
  if (NOW_PLAY_DIR && NOW_PLAY_DIR_KEY === root) return NOW_PLAY_DIR;
  var d = root + '\\nowplaying';
  try { utils.CreateFolder(d); } catch (e2) {}
  NOW_PLAY_DIR = d;
  NOW_PLAY_DIR_KEY = root;
  return d;
}

function nowPlayCoverFile() {
  var d = nowPlayDir();
  return d ? (d + '\\cover.jpg') : '';
}

function streamCoverKey(track) {
  if (!track) return '';
  return String(track.source || '') + '|' +
         String(track.songmid || track.hash || track.rid || track.id || '') + '|' +
         String(track.title || '');
}

function pushStreamCover(track) {
  if (!streamCoverOn()) return;
  var dest = nowPlayCoverFile();
  if (!dest) return;

  if (!track) {
    ATTACH_KEY = '';
    if (!NOWPLAY_KEY) return;
    NOWPLAY_KEY = '';
    try { utils.RemovePath(dest); } catch (e) {}
    return;
  }

  var key = streamCoverKey(track);
  if (key === NOWPLAY_KEY) return;
  NOWPLAY_KEY = key;

  ensureCoverFile(track).then(function (cf) {
    if (!cf || key !== NOWPLAY_KEY) return;
    if (copyBytesFile(cf, dest)) {
      NM.lx.pushLog('info', '流播封面已推送：' + baseName(dest) + ' ← ' + baseName(cf));
      attachToHandle(nowPlayingHandle(), dest, '推送后');
    } else {
      NOWPLAY_KEY = '';
      NM.lx.pushLog('warn', '流播封面推送失败（写不进 ' + dest + '）');
    }
  }, function () {});
}

var ATTACH_KEY = '';
var ATTACH_PENDING = Object.create(null);
var PRE_ATTACH_KEYS = Object.create(null);
var LAST_STREAM_COVER = '';
var LAST_STREAM_COVER_PATH = '';
var LAST_PLAY_URL = '';

function attachOn() {
  return true;
}

function pathIsStream(p) {
  var s = String(p || '').toLowerCase();
  return s.indexOf('http://') === 0 || s.indexOf('https://') === 0 ||
         s.indexOf('rtsp://') === 0 || s.indexOf('mms://') === 0;
}

function isStreamHandle(handle) {
  if (!handle) return false;
  var p = '';
  try { p = String(handle.Path || ''); } catch (e) { p = ''; }
  if (p && pathIsStream(p)) return true;
  var len = null;
  try { len = fb.TitleFormat('%length%').EvalWithMetadb(handle); } catch (e) { return false; }
  return String(len || '') === '';
}

function attachToHandle(handle, file, why, quiet) {
  if (!attachOn() || !handle || !file) return;
  if (!fileReady(file)) return;
  if (!isStreamHandle(handle)) return;

  var hp = '';
  try { hp = String(handle.Path || ''); } catch (e) { hp = ''; }
  var hCur = nowPlayingHandle();
  var curPath = '';
  try { curPath = hCur ? String(hCur.Path || '').toLowerCase() : ''; } catch (eCur) { curPath = ''; }
  var isCurrent = !!curPath && curPath === hp.toLowerCase();
  var stale = !!(curPath && hp && curPath !== hp.toLowerCase());

  var key = String(file).toLowerCase() + '|' + hp;
  if (key === ATTACH_KEY || ATTACH_PENDING[key]) {
    if (isCurrent) {
      LAST_STREAM_COVER = String(file);
      LAST_STREAM_COVER_PATH = hp.toLowerCase();
    }
    return;
  }
  ATTACH_PENDING[key] = true;
  if (isCurrent) {
    LAST_STREAM_COVER = String(file);
    LAST_STREAM_COVER_PATH = hp.toLowerCase();
  }

  if (!quiet && !stale) notifyCoverReady(file, null, handle);

  attachImageAsync(handle, file, why || '').then(function (r) {
    delete ATTACH_PENDING[key];
    if (r && r.ok) {
      ATTACH_KEY = key;
      if (!quiet) NM.lx.pushLog('info', '封面已挂到播放项（' + (r.how || 'AttachImage') + '）：' + baseName(file));
    } else {
      if (!quiet) NM.lx.pushLog('warn', '封面挂载失败：' + ((r && r.reason) || '未知原因') + '（面板仍可直接读文件）');
    }
    if (!quiet) {
      try { refreshBackground(false); } catch (eBG) { }
    }
    repaint();
  }, function () {
    delete ATTACH_PENDING[key];
  });
}

function notifyCoverReady(file, track, handle) {
  var p = String(file || '');
  var hp = '';
  if (handle) { try { hp = String(handle.Path || ''); } catch (eH0) { hp = ''; } }
  if (!hp) {
    try { var hNow = nowPlayingHandle(); hp = hNow ? String(hNow.Path || '') : ''; } catch (eH1) { hp = ''; }
  }
  var payload = {
    path: p,
    how: 'attach',
    url: hp,
    title: String((track && track.title) || ''),
    artist: String((track && track.artist) || '')
  };
  try { fw_notify('lx_cover_ready', payload); } catch (e) {}
  try { fw_notify('lx_cover_path', payload); } catch (e2) {}
  try { lxRefreshNowCover(p); } catch (e3) {}
  if (propStr('lx.streamWake', '0') !== '1') return;
  try { fw_notify('rigthsidebar_shownowplaying', true); } catch (e2) {}
}

function lxRefreshNowCover(file) {
  var f = String(file || '');
  if (!f || !broadcastOn()) return;
  var h = nowPlayingHandle();
  if (!h) return;
  var hp = '';
  try { hp = String(h.Path || '').toLowerCase(); } catch (e) { return; }
  if (!hp) return;
  var matched = !!(LAST_STREAM_COVER && LAST_STREAM_COVER === f && LAST_STREAM_COVER_PATH === hp);
  if (!matched && lastTrack) {
    try { matched = (coverFileForTrack(lastTrack) === f); } catch (e2) {}
  }
  if (!matched) {
    try {
      var li = lxInfoOf(h);
      if (li && String(li.cover || '') === f) matched = true;
    } catch (e3) {}
  }
  if (!matched) return;
  NOW_INFO_KEY = '';
  setTimeout(function () { try { lxPublishNow(0); } catch (e4) {} }, 20);
}

function lxCoverFileForNow(h, track) {
  var hp = '';
  try { hp = String(h && h.Path || '').toLowerCase(); } catch (e0) { hp = ''; }
  var cf = '';
  try { cf = coverFileForTrack(track); } catch (e1) { cf = ''; }
  if (cf && fileReady(cf)) return cf;
  if (hp && LAST_STREAM_COVER && LAST_STREAM_COVER_PATH === hp && fileReady(LAST_STREAM_COVER)) {
    return LAST_STREAM_COVER;
  }
  try {
    var cv = cvrLookup(track);
    if (cv && fileReady(cv)) return cv;
  } catch (e2) {}
  try {
    var li = lxInfoOf(h);
    if (li && li.cover && !/^https?:\/\//i.test(String(li.cover)) && fileReady(String(li.cover))) {
      return String(li.cover);
    }
  } catch (e3) {}
  return '';
}

function preAttachCover(track, handle) {
  if (!attachOn() || !handle) return;
  var f = coverFileForTrack(track);
  if (!f) return;
  attachToHandle(handle, f, '抢跑');
}

function attachLastTrack(why) {
  if (!attachOn()) return;
  var tr = lastTrack;
  var h = nowPlayingHandle();
  if (!h || !isStreamHandle(h)) return;

  var hp = '';
  try { hp = String(h.Path || ''); } catch (e) { hp = ''; }
  var mapped = null;
  if (hp && (!tr || !lxCurrentIsOurs(h))) {
    try { mapped = lxUrlMapGet(hp); } catch (eMap) { mapped = null; }
    if (mapped) tr = mapped;
  }

  var want = String((tr && tr.title) || '');
  var own = (!!tr && !!NOWPLAY_KEY && NOWPLAY_KEY === streamCoverKey(tr));

  var urlOk = !!LAST_PLAY_URL && !!hp &&
              (hp === LAST_PLAY_URL || hp.indexOf(LAST_PLAY_URL) >= 0 ||
               LAST_PLAY_URL.indexOf(hp) >= 0);

  var t = '';
  try { t = String(fb.TitleFormat('%title%').EvalWithMetadb(h) || ''); } catch (e) { t = ''; }
  var titleOk = !!want && !!t && (t === want || t.indexOf(want) >= 0);

  var info0 = null;
  try { info0 = lxInfoOf(h); } catch (eI0) { info0 = null; }
  var cu0 = String((info0 && info0.cover) || '');

  if (!own && !urlOk && !titleOk && !mapped) {
    tr = null;
    if (!/^https?:\/\//i.test(cu0)) return;
  }

  var f = own ? nowPlayCoverFile() : '';
  if (f && fileReady(f)) { attachToHandle(h, f, why || ''); return; }
  var cf0 = coverFileForTrack(tr);
  if (cf0) { attachToHandle(h, cf0, why || ''); return; }
  if (!tr) {
    if (/^https?:\/\//i.test(cu0)) {
      coverDownload(cu0).then(function (cfI) {
        if (cfI) attachToHandle(h, cfI, why || '');
      }, function () {});
    }
    return;
  }
  ensureCoverFile(tr).then(function (cf) {
    if (!cf) return;
    attachToHandle(h, cf, why || '');
  }, function () {});
}

var NEXT_COVER_KEY = '';

function playingItemLoc() {
  var pl = -1, it = -1;
  try {
    var loc = plman.GetPlayingItemLocation();
    if (loc && loc.IsValid && Number(loc.PlaylistIndex) >= 0) {
      pl = Number(loc.PlaylistIndex);
      it = Number(loc.PlaylistItemIndex);
      if (!(it >= 0)) it = Number(loc.ItemIndex);
      if (!(it >= 0)) { pl = -1; it = -1; }
    }
  } catch (e0) { }
  if (pl < 0 || it < 0) {
    try {
      if (!!fb.IsPlaying) {
        pl = Number(plman.PlayingPlaylist);
        it = Number(plman.PlayingItemIndex);
      }
    } catch (e1) { }
  }
  return { pl: pl, it: it };
}

function attachPreload(handle, file, key) {
  if (!handle || !fileReady(file) || !isStreamHandle(handle)) return;
  var hp = '';
  try { hp = String(handle.Path || ''); } catch (e0) { hp = ''; }
  if (!hp) return;
  var k = String(key || '') + '|' + hp.toLowerCase();
  if (PRE_ATTACH_KEYS[k]) return;
  PRE_ATTACH_KEYS[k] = true;
  attachImageAsync(handle, file, '预加载下一首').then(function (r) {
    if (r && r.ok) {
      NM.lx.pushLog('info', '下一首封面已预挂：' + baseName(file));
    } else {
      delete PRE_ATTACH_KEYS[k];
    }
  }, function () {
    delete PRE_ATTACH_KEYS[k];
  });
}

function prefetchNextCover() {
  var loc = playingItemLoc();
  if (loc.pl < 0 || loc.it < 0) return;
  var n = lxItemCount(loc.pl);
  if (n < 0 || loc.it + 1 >= n) return;

  var h = null;
  try { h = plman.GetPlaylistItemHandle(loc.pl, loc.it + 1); } catch (e0) { h = null; }
  if (!h) return;

  var path = '';
  try { path = lxPathOfHandle(h); } catch (e1) { path = ''; }
  if (!path || !pathIsStream(path)) return;

  var tr = null;
  try {
    var hit = lxUrlMapLookup(path);
    tr = (hit && hit.tr) || null;
  } catch (e2) { tr = null; }

  var info = null;
  try { info = lxInfoOf(h); } catch (e3) { info = null; }

  var coverUrl = '';
  if (!tr && info) coverUrl = String(info.cover || '');
  if (!tr && !/^https?:\/\//i.test(coverUrl)) return;

  var key = String((tr && (tr.source || '')) || '') + '|' +
            String((tr && (tr.id || tr.songmid || tr.hash || tr.rid || '')) || '') + '|' +
            String((tr && tr.title) || (info && info.title) || '') + '|' + path.toLowerCase();
  if (key === NEXT_COVER_KEY) return;
  NEXT_COVER_KEY = key;

  var p;
  if (tr) p = ensureCoverFile(tr);
  else p = coverDownload(coverUrl);

  p.then(function (cf) {
    if (key !== NEXT_COVER_KEY) return;
    var hp = '';
    try { hp = String(h.Path || ''); } catch (e4) { hp = ''; }
    if (!hp || hp.toLowerCase() !== path.toLowerCase()) return;
    if (!cf || !fileReady(cf)) { if (key === NEXT_COVER_KEY) NEXT_COVER_KEY = ''; return; }
    attachPreload(h, cf, key);
  }, function () {
    if (key === NEXT_COVER_KEY) NEXT_COVER_KEY = '';
  });
}

function openNowPlayDir() {
  var dir = nowPlayDir();
  if (!dir) { setStatus('缓存目录还没确定，先在「音源」页选缓存目录', true); return; }
  if (openDirWithShell(dir)) {
    setStatus('已打开流播封面文件夹：' + dir + '（封面由面板自动挂到播放项，这里只是留档）');
    return;
  }
  setStatus('打不开目录：' + dir, true);
}

var NOW_INFO_VER = 1;
var NOW_INFO_KEY = '';
var NOW_INFO_CACHE = null;
var NOW_INFO_CACHE_AT = 0;
var NOW_INFO_CACHE_FILE = '';
var NOW_INFO_TTL = 350;
var LX_REQ_LAST = 0;
var LX_CACHE_REQ_LAST = 0;
var LX_LYRIC_DIR_REQ_LAST = 0;
var NOW_ITEMS_MAX = 400;

function broadcastOn() {
  return true;
}

function nowInfoFile() {
  var d = '';
  try { d = nowPlayDir(); } catch (e) { d = ''; }
  return d ? (d + '\\info.json') : '';
}

function nowInfoRead(force) {
  var f = nowInfoFile();
  if (!f) return { v: NOW_INFO_VER, now: null, items: {} };

  var now = Date.now();
  if (!force && NOW_INFO_CACHE && NOW_INFO_CACHE_FILE === f &&
      (now - NOW_INFO_CACHE_AT) < NOW_INFO_TTL) {
    return NOW_INFO_CACHE;
  }

  var out = { v: NOW_INFO_VER, now: null, items: {} };
  try {
    if (utils.FileExists(f)) {
      var j = JSON.parse(String(utils.ReadTextFile(f, 65001) || '{}').replace(/^\uFEFF/, ''));
      if (j && j.items && typeof j.items === 'object') {
        Object.keys(j.items).forEach(function (k) {
          var v = j.items[k];
          if (v && (v.title || v.artist)) out.items[k] = v;
        });
      }
      if (j && j.now && (j.now.title || j.now.artist)) out.now = j.now;
    }
  } catch (e2) {}

  NOW_INFO_CACHE = out;
  NOW_INFO_CACHE_AT = now;
  NOW_INFO_CACHE_FILE = f;
  return out;
}

function lxInfoOf(h) {
  var p = '';
  try { p = String(h && h.Path || ''); } catch (e0) { p = ''; }
  if (!p) return null;
  var db = null;
  try { db = nowInfoRead(); } catch (e1) { db = null; }
  if (!db || !db.items) return null;
  return db.items[p.toLowerCase()] || null;
}

function lxInfoSharedFile() {
  var prof = '';
  try { prof = String(fb.ProfilePath || ''); } catch (e) { prof = ''; }
  if (!prof) return '';
  return prof.replace(/[\\\/]+$/, '') + '\\Lxbox\\nowplaying\\info.json';
}

function nowInfoWrite(obj) {
  var txt = JSON.stringify(obj);
  var ok = false;
  var f = nowInfoFile();
  if (f) { try { ok = utils.WriteTextFile(f, txt) !== false; } catch (e) { } }
  var f2 = lxInfoSharedFile();
  if (f2) {
    try { ensureFolder(dirOfFile(f2)); utils.WriteTextFile(f2, txt); } catch (e2) { }
  }
  
  try {
    NOW_INFO_CACHE = obj;
    NOW_INFO_CACHE_AT = Date.now();
    NOW_INFO_CACHE_FILE = f || '';
  } catch (eWc) {}
  return ok;
}

function lxCurrentIsOurs(h) {
  if (!h || !lastTrack) return false;
  var hp = '';
  try { hp = String(h.Path || ''); } catch (e) { hp = ''; }
  if (LAST_PLAY_URL && hp &&
      (hp === LAST_PLAY_URL || hp.indexOf(LAST_PLAY_URL) >= 0 || LAST_PLAY_URL.indexOf(hp) >= 0)) return true;
  var shown = '';
  try { shown = String(fb.TitleFormat('%title%').EvalWithMetadb(h) || ''); } catch (e2) { shown = ''; }
  var want = String(lastTrack.title || '');
  return !!(want && shown && shown.indexOf(want) >= 0);
}

function lxPublishNow(tries) {
  if (!broadcastOn()) return;
  tries = tries || 0;

  var h = nowPlayingHandle();
  if (!h) { lxClearNow(); return; }
  if (!isStreamHandle(h)) { lxClearNow(); return; }
  if (!lastTrack) return;

  if (!lxCurrentIsOurs(h)) {
    if (tries < 2) setTimeout(function () { try { lxPublishNow(tries + 1); } catch (e) {} }, 1500);
    return;
  }

  var hp = '';
  try { hp = String(h.Path || ''); } catch (e2) { hp = ''; }
  var artist = '';
  try { artist = String(artistText(lastTrack) || ''); } catch (e3) { artist = ''; }
  var info = {
    url: hp,
    artist: artist,
    title: String(lastTrack.title || ''),
    album: String(lastTrack.album || ''),
    cover: '',
    file: nowInfoFile(),
    ts: Date.now()
  };
  try { info.cover = lxCoverFileForNow(h, lastTrack) || ''; } catch (e4) {}

  var key = hp + '|' + info.artist + '|' + info.title + '|' + info.album + '|' + info.cover;
  if (key === NOW_INFO_KEY) return;
  NOW_INFO_KEY = key;

  var db = nowInfoRead();
  db.now = info;
  if (hp) db.items[hp.toLowerCase()] = { artist: info.artist, title: info.title, album: info.album, cover: info.cover, ts: info.ts };
  var keys = Object.keys(db.items);
  if (keys.length > NOW_ITEMS_MAX) {
    keys.sort(function (a, b) { return Number(db.items[b].ts || 0) - Number(db.items[a].ts || 0); });
    keys.slice(NOW_ITEMS_MAX).forEach(function (k) { delete db.items[k]; });
  }
  nowInfoWrite(db);

  try { fw_notify('lx_now_info', info); } catch (e5) {}
  try { fw_notify('lx_now_json', JSON.stringify(info)); } catch (e6) {}
  try { fw_notify('lx_now_text', (info.artist ? info.artist + ' - ' : '') + info.title); } catch (e7) {}

  NM.lx.pushLog('info', '已广播曲目信息：' + (info.artist ? info.artist + ' - ' : '') + info.title);

  if (!info.cover && lastTrack) {
    var zTrack = lastTrack;
    var zHp = hp;
    var zLow = String(hp || '').toLowerCase();
    try {
      ensureCoverFile(zTrack).then(function (cf) {
        if (!cf || !fileReady(cf)) return;
        if (lastTrack !== zTrack) return;
        var curH = nowPlayingHandle();
        var curP = '';
        try { curP = curH ? String(curH.Path || '').toLowerCase() : ''; } catch (eC0) { curP = ''; }
        if (!curP || curP !== zLow) return;
        LAST_STREAM_COVER = String(cf);
        LAST_STREAM_COVER_PATH = curP;
        NOW_INFO_KEY = '';
        try { lxPublishNow(0); } catch (eC1) {}
      }, function () {});
    } catch (eC2) {}
  }
}

function lxClearNow() {
  if (NOW_INFO_KEY === '') return;
  NOW_INFO_KEY = '';
  var db = nowInfoRead();
  if (!db.now) return;
  db.now = null;
  nowInfoWrite(db);
  try { fw_notify('lx_now_clear', true); } catch (e) {}
}

function lxBroadcastNow() {
  if (!broadcastOn()) { setStatus('先打开「把曲目信息广播给皮肤面板」', true); return; }
  var h = nowPlayingHandle();
  if (!h) { setStatus('现在没有在播放的曲目', true); return; }
  if (!isStreamHandle(h)) { setStatus('当前是本地文件，皮肤直接读 metadb 就行，不需要广播', true); return; }
  if (!lastTrack || !lxCurrentIsOurs(h)) { setStatus('当前播放项不是从 Lxbox 点的，没有歌手 / 歌名可发', true); return; }
  NOW_INFO_KEY = '';
  lxPublishNow();
  var info = nowInfoRead().now;
  setStatus(info ? ('已广播：' + (info.artist ? info.artist + ' - ' : '') + info.title)
                 : '广播没发出（看诊断日志）');
}

var ESL_CTL = null;
var ESL_TRIED = false;
var ESL_VER = '';
var ESL_KEY = '';
var ESL_AT = 0;

function eslRequestOn() {
  return true;
}

function eslControl() {
  if (ESL_TRIED) return ESL_CTL;
  ESL_TRIED = true;
  try { fb.TitleFormat('%esl_expose_api%').Eval(true); } catch (e) {}
  try { ESL_CTL = new ActiveXObject('ESLyric'); } catch (e2) { ESL_CTL = null; }
  if (ESL_CTL) {
    try { ESL_VER = String(ESL_CTL.Version || ''); } catch (e3) { ESL_VER = ''; }
    NM.lx.pushLog('info', 'ESLyric 控制接口已连上' + (ESL_VER ? '（版本 ' + ESL_VER + '）' : ''));
  } else {
    NM.lx.pushLog('warn', '连不上 ESLyric 控制接口（没装 / 脚本接口没开），流播时不会代搜歌词');
  }
  return ESL_CTL;
}

function eslRequestLyric(track, force) {
  if (!eslRequestOn() || !track) return false;
  var t = String(track.title || '').trim();
  var a = '';
  try { a = String(artistText(track) || '').trim(); } catch (e) { a = ''; }
  if (!t && !a) return false;

  var key = a + '|' + t;
  if (!force && key === ESL_KEY && Date.now() - ESL_AT < 4000) return true;

  var ctl = eslControl();
  if (!ctl) return false;

  try {
    ctl.RequestLyric(t, a);
    ESL_KEY = key;
    ESL_AT = Date.now();
    NM.lx.pushLog('info', 'ESLyric 按面板信息搜词：' + (a ? a + ' - ' : '') + t);
    return true;
  } catch (e2) {
    NM.lx.pushLog('warn', 'ESLyric RequestLyric 调用失败（' + (ESL_VER || '版本未知') + '）：' +
                  ((e2 && e2.message) || e2) + '；很老的版本没有这个接口');
    return false;
  }
}

function eslAutoRequest(tries) {
  if (!eslRequestOn()) return;
  tries = tries || 0;
  var h = nowPlayingHandle();
  if (!h || !isStreamHandle(h)) return;
  if (!lastTrack) return;

  if (!lxCurrentIsOurs(h)) {
    if (tries < 2) setTimeout(function () { try { eslAutoRequest(tries + 1); } catch (e3) {} }, 1500);
    return;
  }
  eslRequestLyric(lastTrack);
}

function eslRequestNow() {
  if (!eslRequestOn()) { setStatus('先打开「流播时让 ESLyric 按面板信息搜词」', true); return; }
  var h = nowPlayingHandle();
  if (!h) { setStatus('现在没有在播放的曲目', true); return; }
  if (!isStreamHandle(h)) { setStatus('当前是本地文件，ESLyric 自己有标签可读，不需要代搜', true); return; }
  if (!lastTrack) { setStatus('当前播放项不是从 Lxbox 点的，没有歌手 / 歌名可发', true); return; }
  if (!eslControl()) { setStatus('连不上 ESLyric 控制接口（检查是否安装 / 脚本接口是否开启）', true); return; }
  if (eslRequestLyric(lastTrack, true)) {
    setStatus('已让 ESLyric 按「' + (artistText(lastTrack) || '') + ' - ' + (lastTrack.title || '') + '」搜词');
  } else {
    setStatus('ESLyric 搜词调用失败，详情看诊断日志', true);
  }
}

var AUDIO_EXT = ['mp3', 'flac', 'm4a', 'aac', 'ogg', 'wav', 'ape'];

function dirOfFile(p) {
  var s = String(p || '');
  var i = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
  return i > 0 ? s.slice(0, i) : '';
}

function ensureFolder(dir) {
  if (!dir) return false;
  try { if (utils.IsDirectory(dir)) return true; } catch (e) {}
  try { utils.CreateFolder(dir); return true; } catch (e) { return false; }
}

function copyBytesFile(from, to) {
  if (!from || !to) return false;
  var ok = false;
  try { if (typeof utils.CopyFile === 'function') ok = utils.CopyFile(from, to) !== false; } catch (e) { ok = false; }
  if (ok) return true;
  try {
    var data = utils.ReadBinaryFile(from);
    if (!data) return false;
    return utils.WriteBinaryFile(to, data) !== false;
  } catch (e2) { return false; }
}

function dirAudioCount(dir) {
  if (!dir) return 0;
  var n = 0;
  for (var i = 0; i < AUDIO_EXT.length; i++) {
    var hit = [];
    try { hit = utils.Glob(dir + '\\*.' + AUDIO_EXT[i]) || []; } catch (e) { hit = []; }
    n += hit.length;
  }
  return n;
}

function writeCoverSidecar(audioPath, coverFile) {
  if (!PUSH_COVER) return 0;
  if (!audioPath || !coverFile) return 0;
  if (!fileReady(coverFile)) return 0;

  var dir = dirOfFile(audioPath);
  if (!dir) return 0;

  var base = baseName(audioPath).replace(/\.[^.\\\/]+$/, '');
  if (!base) return 0;
  var dst = dir + '\\' + base + '.jpg';
  if (fileReady(dst)) return 1;
  return copyBytesFile(coverFile, dst) ? 1 : 0;
}

var TAG_WRITER = (NM && NM.tag) ? NM.tag : null;

function embedCoverToFile(track, path, coverFile, fields) {
  if (!TAG_WRITER) {
    return { ok: false, unsupported: true, reason: '没有加载 tagwriter.js' };
  }
  return TAG_WRITER.embedCoverToFile(track, path, coverFile, fields);
}

function pushCoverTo(track, dest, handle) {
  if (!PUSH_COVER || !dest) return Promise.resolve(0);

  var path = String(dest).toLowerCase();
  var title = String((track && track.title) || '');
  var p;
  if (coverFile && fileReady(coverFile) && (path === coverPath || (!!title && title === coverTitle))) {
    p = Promise.resolve(coverFile);
  } else {
    try { p = ensureCoverFile(track); } catch (e) { p = Promise.resolve(''); }
  }

  return p.then(function (cf) {
    var n = writeCoverSidecar(dest, cf);
    if (n) { try { if (handle) handle.RefreshStats(); } catch (e) {} }
    return n;
  }, function () { return 0; });
}

function pushCoverForHandle(handle) {
  if (!PUSH_COVER || !handle) return false;
  if (!coverFile || !fileReady(coverFile)) return false;

  var path = '';
  try { path = String(handle.Path || ''); } catch (e) { path = ''; }
  if (!path) return false;
  var low = path.toLowerCase();
  if (!inCacheDir(low)) return false;
  if (!(low === coverPath || sameTitle(handle))) return false;

  var n = writeCoverSidecar(path, coverFile);
  if (n) { try { handle.RefreshStats(); } catch (e) {} }
  return n > 0;
}

function reembedCurrentCover() {
  if (!EMBED_COVER) {
    setStatus('封面嵌入已关掉（lx.embedCover=0）', true);
    return;
  }

  var h = null;
  try { h = fb.GetNowPlaying(); } catch (e) { h = null; }
  if (!h) { setStatus('没有正在播放的曲目', true); return; }

  var path = '';
  try { path = String(h.Path || ''); } catch (e) { path = ''; }
  if (!path) { setStatus('拿不到当前曲目的文件路径', true); return; }

  var ext = extOfPath(path);
  if (ext !== '.mp3' && ext !== '.flac') {
    setStatus('内嵌只支持 mp3 / flac，当前是 ' + (ext || '未知格式'), true);
    return;
  }

  var track = lastTrack;
  if (!track) {
    setStatus('先点一首网络歌曲播起来，再对这个文件补封面', true);
    return;
  }

  setStatus('正在重新嵌入封面：' + (track.title || baseName(path)) + ' …');
  var p;
  try { p = ensureCoverFile(track); } catch (e) { p = Promise.resolve(''); }
  p.then(function (cf) {
    if (!cf || !fileReady(cf)) {
      setStatus('没取到封面图（网络没拿到），稍后再试', true);
      return;
    }
    var fields = {
      TITLE: String(track.title || ''),
      ARTIST: artistText(track),
      ALBUM: String(track.album || ''),
      DATE: dateOf(track),
      GENRE: genreOf(track),
      LYRICS: ''
    };
    var r = embedCoverToFile(track, path, cf, fields);
    if (r && r.ok) {
      try { h.RefreshStats(); } catch (e) {}
      var key = cacheKeyOf(track, quality);
      var hit = indexGet(key);
      if (hit) indexPut(key, hit.f, 1, 1);
      NM.lx.pushLog('ok', '手动重嵌封面成功（' + r.how + '）：' + baseName(path));
      setStatus('封面已嵌入（' + r.how + '）：' + baseName(path));
    } else {
      NM.lx.pushLog('err', '手动重嵌封面失败：' + ((r && r.reason) || '未知'));
      setStatus('嵌入失败：' + ((r && r.reason) || '未知'), true);
    }
  }, function (e) {
    setStatus('取封面失败：' + ((e && e.message) || e), true);
  });
}

var BG_A = {
  header: 112,
  side: 108,
  field: 116,
  fieldHot: 150,
  tabHot: 116,
  chip: 140,
  rowHot: 140
};

function ctrlBaseFill() { return THEME === 'light' ? A(0x000000, 10) : A(0xFFFFFF, 14); }
function ctrlHoverOverlay() { return THEME === 'light' ? A(0x000000, 24) : A(0xFFFFFF, 30); }
function ctrlHoverFill() { return THEME === 'light' ? A(0x000000, 33) : A(0xFFFFFF, 42); }
function tableFill() { return ctrlBaseFill(); }
function btnFill(hot) { return hot ? ctrlHoverFill() : ctrlBaseFill(); }
var BORDER_A = 42;
var BORDER_HOT_A = 80;
var BORDER_ACTIVE_A = 110;
function edgeCol(a) { return THEME === 'light' ? A(0x000000, a) : A(0xFFFFFF, a); }
function btnEdgeA(hot) { return edgeCol(hot ? BORDER_HOT_A : BORDER_A); }
function btnEdge(hot, on) { return on ? A(C.accent, BORDER_ACTIVE_A) : btnEdgeA(hot); }
function cpFill(hot) { return hot ? ctrlHoverFill() : ctrlBaseFill(); }
function segBtnFill(hot) { return hot ? ctrlHoverOverlay() : 0; }

var FR = { art: false, hover: false };

function beginFrame() {
  FR.art   = bgArtEnabled() && !!bgBackdrop;
  FR.hover = true;
}

var lastMoveX = -1, lastMoveY = -1, moveRepaintAt = 0;

function hoverOn(r) {
  if (!r) return false;
  return inRect(r, mouseX, mouseY);
}

function tint(colour, alpha) {
  if (!FR.art) return colour;
  return A(colour, clamp(Math.round(alpha), 0, 255));
}

function solidTint(colour, alpha) {
  return A(colour, clamp(Math.round(alpha), 0, 255));
}

var SEL_FADE = 13;
var SEL_LINE_A = 150;

function selLine(gr, x, y, w, col) {
  if (!(w > 0)) return;
  var c = A(col, SEL_LINE_A), t = A(col, 0);
  var f = Math.min(SEL_FADE, Math.floor(w / 3));
  if (f < 3) { gr.FillSolidRect(x, y, w, 1, c); return; }
  gr.FillGradRect(x, y, f, 1, 0, t, c, 1.0);
  gr.FillSolidRect(x + f, y, w - f * 2, 1, c);
  gr.FillGradRect(x + w - f, y, f, 1, 0, c, t, 1.0);
}

function drawSelFrame(gr, x, y, w, h, col) {
  selLine(gr, x, y, w, col);
  selLine(gr, x, y + h - 1, w, col);
}

function glassOn() {
  return window.IsTransparent === true;
}

function paintPanelBg(gr) {
  if (glassOn()) return;
  try { gr.FillSolidRect(0, 0, W, H, C.bg); } catch (ePB) {}
}

var g_eraseOwn = null;
function syncEraseMode() {
  var own = false;
  try { own = !glassOn() && bgArtEnabled(); } catch (e) { own = false; }
  if (g_eraseOwn === own) return;
  g_eraseOwn = own;
  try { window.EraseOnRepaint = !own; } catch (e2) {}
}

function drawBackdrop(gr) {
  if (bgArtEnabled()) {
    ensureBackdrop();
    if (bgBackdrop) {
      try {
        gr.DrawImage(bgBackdrop, 0, 0, W, H, 0, 0, W, H, 0, 255);
        return;
      } catch (e) {}
    }
  }
  if (glassOn()) return;
  paintPanelBg(gr);
}
function sideW() {
  return sideCollapsed ? 0 : sideWUser;
}

function colEdgeAt(x, y) {
  var st = sideToggleRect();
  if (st && inRect(st, x, y)) return '';
  if (L.board && !sideCollapsed && L.board.w > SIDE_RAIL_W + 10) {
    var ex = L.board.x + L.board.w;
    if (x >= ex - 1 && x <= ex + 3 && y >= L.board.y && y <= L.board.y + L.board.h) return 'left';
  }
  if (L.right && !rightCollapsed && L.right.w > SIDE_RAIL_W + 10) {
    var ex2 = L.right.x;
    if (x >= ex2 - 1 && x <= ex2 + 3 && y >= L.right.y && y <= L.right.y + L.right.h) {
      var rt = rightToggleRect();
      if (rt && inRect(rt, x, y)) return '';
      return 'right';
    }
  }
  return '';
}

function colDragTo(x) {
  if (!colDrag) return;
  var d = Math.round(x - colDrag.x0);

  if (colDrag.side === 'left') {
    var maxL = Math.min(420, Math.max(120, W - rightW() - 200));
    sideWUser = clamp(colDrag.w0 + d, 100, maxL);
  } else {
    var maxR = Math.min(560, Math.max(180, W - sideW() - 200));
    rightWUser = clamp(colDrag.w0 - d, 160, maxR);
  }

  computeLayout();
  clampScroll();
  repaint();
}

function endColDrag() {
  if (!colDrag) return;
  if (colDrag.side === 'left') setP('lx.sideW', Math.round(sideWUser));
  else setP('lx.rightW', Math.round(rightWUser));
  colDrag = null;
  sbGeom = {};
  sbDrag = null;
  repaint();
}

function mbtnMode() {
  var v = String(getP('lx.mbtn', 'left'));
  return (v === 'right' || v === 'none' || v === 'off') ? v : 'left';
}

function mbtnLabel(v) {
  if (v === 'right') return '弹右栏';
  if (v === 'none') return '都不弹';
  if (v === 'off') return '禁用';
  return '弹左栏';
}

function rightW() {
  if (!(W >= RIGHT_MIN_W)) return 0;
  return rightCollapsed ? 0 : rightWUser;
}

function rightToggleRect() {
  if (!L.track || L.trackHeaderY == null || !(W >= RIGHT_MIN_W)) return null;
  return { x: L.track.x + L.track.w - 22, y: L.trackHeaderY + 4, w: 18, h: 18 };
}

function toggleRight() {
  rightCollapsed = !rightCollapsed;
  try { setP('lx.rightCollapsed', rightCollapsed ? 1 : 0); } catch (e) {}
  computeLayout();
  clampScroll();
  sbGeom = {};
  sbDrag = null;
  var r = rightToggleRect();
  rightTogHot = !!(r && inRect(r, mouseX, mouseY));
  repaint();
}

function applyRightPanel() {
  var rw = rightW();
  if (rw <= 0) { L.right = null; return 0; }

  var ry0 = (L.contentTop != null) ? L.contentTop : L.bodyTop;
  L.right = {
    x: Math.max(0, W - rw),
    y: ry0,
    w: rw,
    h: Math.max(0, L.bodyBottom - ry0)
  };
  L.rightHeadY = ry0;
  L.rightListY = ry0 + RIGHT_HEAD_H;
  L.rightListH = Math.max(0, L.bodyBottom - L.rightListY);

  if (L.search && !L.headSearch && !L.headFallback) L.search.w = Math.max(80, L.search.w - rw);
  if (L.track) L.track.w = Math.max(80, L.track.w - rw);
  return rw;
}

function sideToggleRect() {
  if (tab === 1 || !L.board || !L.track || L.trackHeaderY == null) return null;
  return { x: L.track.x + 4, y: L.trackHeaderY + 4, w: 18, h: 18 };
}

function toggleSide() {
  sideCollapsed = !sideCollapsed;
  try { setP('lx.sideCollapsed', sideCollapsed ? 1 : 0); } catch (e) {}
  computeLayout();
  clampScroll();
  sbGeom = {};
  sbDrag = null;
  var r = sideToggleRect();
  sideTogHot = !!(r && inRect(r, mouseX, mouseY));
  repaint();
}

function collHeadH() {
  return Math.min(24, Math.max(20, (FONT_BASE || 12) + 4));
}

/* 第二行：搜索框 + 右上角四个按钮 + 音质下拉框；音源框保留在第一行右侧 */
function buildHeadFallbackRow() {
  var y = L.bodyTop;
  var h = headBtnH();
  var q = { x: W - PAD - HEAD_SEL_W, y: y, w: HEAD_SEL_W, h: h };
  var boxW = HEAD_BTNS.length * HEAD_BTN_W_COMPACT + (HEAD_BTNS.length - 1) * HB_GAP + HB_BOX_PAD * 2;
  var boxX = q.x - HB_GAP - boxW;
  var box = { x: boxX, y: y, w: boxW, h: h };
  var sW = HEAD_BTN_W_COMPACT;
  var st = { x: box.x + box.w - HB_BOX_PAD - sW, y: y, w: sW, h: h };
  var cm = { x: st.x - HB_GAP - sW, y: y, w: sW, h: h };
  var bi = { x: cm.x - HB_GAP - sW, y: y, w: sW, h: h };
  var si = { x: bi.x - HB_GAP - sW, y: y, w: sW, h: h };

  L.fbButtonBox = box;
  L.fbSettings = st;
  L.fbComments = cm;
  L.fbBio = bi;
  L.fbSimilar = si;
  L.fbQuality = q;
  L.fbScript = { x: W - PAD - SCRIPT_SEL_W, y: headBtnY(), w: SCRIPT_SEL_W, h: headBtnH() };

  var right = box.x - 12 - 4;
  return { x: 4, y: y, w: Math.max(80, Math.min(410, right)), h: h };
}

function computeLayout() {
  L.bodyTop = HEAD_H;
  L.bodyBottom = Math.max(HEAD_H, H - FOOT_H);

  var hsInfo = null;
  try { hsInfo = headSearchInfo(); } catch (eHS) { hsInfo = null; }
  var hs = hsInfo ? hsInfo.rect : null;
  L.headSearch = hs;
  L.headFallback = !hs;
  L.fbQuality = null;
  L.fbScript = null;
  L.fbButtonBox = null;
  L.fbSettings = null;
  L.fbComments = null;
  L.fbBio = null;
  L.fbSimilar = null;
  L.search = hs || buildHeadFallbackRow();
  L.contentTop = L.bodyTop + (L.headFallback ? L.search.h : 0);
  L.collSearch = null;
  L.collHeadY = null;

  if (tab === 0) {
    var sw0 = sideW();
    var top0 = L.contentTop;
    L.board = { x: 0, y: top0, w: sw0, h: Math.max(0, L.bodyBottom - top0) };
    L.boardListY = top0 + 26;
    L.boardListH = Math.max(0, L.bodyBottom - L.boardListY);
    L.track = {
      x: sw0,
      y: L.boardListY,
      w: Math.max(80, W - sw0),
      h: Math.max(0, L.bodyBottom - L.boardListY)
    };
    L.trackHeaderY = top0;
  } else if (isBrowseTab()) {
    var top = L.contentTop;
    var sw1 = sideW();
    L.board = { x: 0, y: top, w: sw1, h: Math.max(0, L.bodyBottom - top) };
    if (!sideCollapsed) {
      L.collSearch = { x: 8, y: top + 6, w: Math.max(60, sw1 - 16), h: headBtnH() };
      L.collHeadY = L.collSearch.y + L.collSearch.h + 6;
      L.boardListY = L.collHeadY + collHeadH();
    } else {
      L.boardListY = top + 26;
    }
    L.boardListH = Math.max(0, L.bodyBottom - L.boardListY);
    L.track = {
      x: sw1,
      y: top + 26,
      w: Math.max(80, W - sw1),
      h: Math.max(0, L.bodyBottom - (top + 26))
    };
    L.trackHeaderY = top;
  } else {
    L.board = null;
    L.trackHeaderY = L.contentTop;
    L.track = {
      x: 0,
      y: L.contentTop + 26,
      w: Math.max(80, W),
      h: Math.max(0, L.bodyBottom - (L.contentTop + 26))
    };
  }

  var rw = 0;
  try { rw = applyRightPanel(); } catch (eRP) { rw = 0; }

  var cx0 = (L.board ? L.board.x + L.board.w : 0);
  var cy0 = L.contentTop;
  L.content = { x: cx0, y: cy0, w: Math.max(0, W - cx0 - rw), h: Math.max(0, L.bodyBottom - cy0) };

  L.hbtnPlay = null;
  var allBtnOn = (tab === 0) || (isBrowseTab() && collMode !== 'search');
  if (allBtnOn && L.trackHeaderY != null && L.track) {
    var hpad = sideCollapsed ? PAD : 0;
    if (rightToggleRect()) hpad = Math.max(hpad, 26);
    var hright = L.track.x + L.track.w - hpad - 2;
    L.hbtnPlay = { x: hright - 86, y: L.trackHeaderY, w: 86, h: 26 };
  }
  L.hbtnBack = null;
  if (viewMode === 'similar' && tab === 1 && L.trackHeaderY != null && L.track) {
    L.hbtnBack = { x: L.track.x + (sideCollapsed ? PAD : 0) + 2, y: L.trackHeaderY, w: 26, h: 26 };
  }

  var ovRight = (L.right && L.right.w > 0) ? L.right.x : W;
  var ovY = L.contentTop;
  L.overlay = { x: 0, y: ovY, w: Math.max(80, Math.min(W, ovRight)), h: Math.max(0, L.bodyBottom - ovY) };
}

var TRACK_COL_MIN_W = 620;

function trackColCount() {
  if (tab !== 1 || !L.track) return 1;
  return L.track.w >= TRACK_COL_MIN_W ? 2 : 1;
}

function trackRowOf(i) {
  var n = trackColCount();
  return n > 1 ? Math.floor(i / n) : i;
}

function trackColOf(i) {
  var n = trackColCount();
  return n > 1 ? (i % n) : 0;
}

function trackRowCount() {
  var n = trackColCount();
  return n > 1 ? Math.ceil(tracks.length / n) : tracks.length;
}

function trackColRect(col) {
  var n = trackColCount();
  if (n <= 1) return L.track;
  var cw = Math.floor(L.track.w / n);
  var w = (col === n - 1) ? (L.track.w - cw * (n - 1)) : cw;
  return { x: L.track.x + col * cw, y: L.track.y, w: w, h: L.track.h };
}

function visTrackRows() {
  return Math.max(0, Math.floor(L.track.h / rowH()));
}

function visBoardRows() {
  if (!L.board) return 0;
  return Math.max(0, Math.floor(L.boardListH / boardRowH()));
}

function clampScroll() {
  var maxT = Math.max(0, trackRowCount() - visTrackRows());
  trackScroll = clamp(trackScroll, 0, maxT);
  var list = tab === 0 ? boards : collItems;
  var maxB = Math.max(0, list.length - visBoardRows());
  boardScroll = clamp(boardScroll, 0, maxB);
  collScroll = clamp(collScroll, 0, maxB);
  var maxO = Math.max(0, overlayRowCount() - visOverlayLines());
  overlayScroll = clamp(overlayScroll, 0, maxO);
  var maxR = Math.max(0, rightTotal - (L.right ? rightVisRows() : 1));
  rightScroll = clamp(rightScroll, 0, maxR);
}

function repaint() {
  window.Repaint();
}

var statusIsError = false;

function setStatus(text, isError) {
  status = String(text == null ? '' : text);
  statusIsError = !!isError;
  repaint();
}

var boardCache = {};
var boardLoading = {};
var BOARD_CACHE_TTL = 10 * 60 * 1000;

function fetchDynamicBoards(p) {
  if (!NM.providers || typeof NM.providers.loadBoards !== 'function') return;
  if (boardLoading[p]) return;
  boardLoading[p] = true;
  var pr;
  try { pr = NM.providers.loadBoards(p); } catch (e) { boardLoading[p] = false; return; }
  Promise.resolve(pr).then(function (list) {
    boardLoading[p] = false;
    if (!Array.isArray(list) || !list.length) return;
    boardCache[p] = { list: list.slice(), at: Date.now() };
    if (platform !== p) return;
    var cur = boards[boardIndex];
    var curId = cur && cur.id != null ? String(cur.id) : '';
    var keep = -1;
    if (curId) {
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === curId) { keep = i; break; }
      }
    }
    boards = list.slice();
    if (keep >= 0) {
      boardIndex = keep;
    } else {
      boardIndex = 0;
      boardScroll = 0;
      if (tab === 0 && viewMode === 'board') loadBoard();
    }
    repaint();
  }, function () {
    boardLoading[p] = false;
  });
}

function refreshBoards() {
  var p = platform;
  var cached = boardCache[p];
  var list = cached && cached.list && cached.list.length ? cached.list : (NM.providers.boards[p] || []);
  boards = list.slice();
  boardIndex = clamp(boardIndex, 0, Math.max(0, boards.length - 1));
  boardScroll = 0;
  if (!cached || Date.now() - cached.at >= BOARD_CACHE_TTL) fetchDynamicBoards(p);
}

function loadBoard() {
  if (tab !== 0) return;
  var b = boards[boardIndex];
  if (!b) return;

  var token = ++reqSeq;
  busy = true;
  viewMode = 'board';
  setStatus('正在加载「' + b.name + '」…');
  NM.providers.loadBoard(platform, b.id, 100).then(function (res) {
    if (token !== reqSeq) return;
    busy = false;
    trackTitle = b.name;
    if (!res || !res.ok) {
      tracks = [];
      selected = -1;
      setStatus('榜单加载失败：' + ((res && res.error) || '未知错误'), true);
      return;
    }
    tracks = res.tracks || [];
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    setStatus(b.name + ' · ' + tracks.length + ' 首');
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = [];
    selected = -1;
    setStatus('榜单加载失败：' + ((e && e.message) || e), true);
  });
}

function hotBoardList() {
  return HOT_BOARDS[platform] || HOT_BOARDS.wy;
}

function hotBoardDef() {
  var list = hotBoardList();
  if (!(hotBoardIndex >= 0 && hotBoardIndex < list.length)) hotBoardIndex = 0;
  var b = list[hotBoardIndex];
  return { platform: platform, id: b.id, name: b.name };
}

function hotTitle() {
  return '热门推荐 · ' + hotBoardDef().name;
}

function loadHot(force) {
  if (tab !== 1) return;
  similarToken++;
  similarBusy = false;
  similarSnap = null;
  similarSeed = null;
  var b = hotBoardDef();
  var fresh = hotTracks.length && hotPlatform === platform && (Date.now() - hotAt) < HOT_TTL;

  if (fresh && !force) {
    hotMode = true;
    viewMode = 'search';
    tracks = hotTracks.slice();
    trackScroll = 0;
    computeLayout();
    if (selected < 0 || selected >= tracks.length) selected = tracks.length ? 0 : -1;
    trackTitle = hotTitle();
    setStatus(hotTitle() + ' · ' + tracks.length + ' 首');
    repaint();
    return;
  }

  var token = ++reqSeq;
  busy = true;
  hotLoading = true;
  hotMode = true;
  viewMode = 'search';
  computeLayout();
  tracks = [];
  trackTitle = hotTitle();
  selected = -1;
  trackScroll = 0;
  setStatus('正在加载热门推荐（' + b.name + '）…');
  repaint();

  NM.providers.loadBoard(b.platform, b.id, 60).then(function (res) {
    if (token !== reqSeq) return;
    busy = false;
    hotLoading = false;
    if (!res || !res.ok) {
      tracks = [];
      selected = -1;
      setLastProblem('热门推荐加载失败（' + b.name + '）\n' + ((res && res.error) || '没有返回原因'));
      setStatus('热门推荐加载失败：' + String((res && res.error) || '').slice(0, 30) + '（点状态栏看原因）', true);
      return;
    }
    hotTracks = res.tracks || [];
    hotPlatform = platform;
    hotAt = Date.now();
    tracks = hotTracks.slice();
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    setStatus(hotTitle() + ' · ' + tracks.length + ' 首');
    repaint();
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    hotLoading = false;
    tracks = [];
    selected = -1;
    setStatus('热门推荐加载失败：' + ((e && e.message) || e), true);
  });
}

function switchHotBoard() {
  hotBoardIndex = (hotBoardIndex + 1) % hotBoardList().length;
  try { setP('lx.hotBoard', String(hotBoardIndex)); } catch (e) {}
  hotTracks = [];
  hotAt = 0;
  loadHot(true);
}

function textWidthOf(gr, s, font) {
  s = String(s == null ? '' : s);
  try {
    if (gr && typeof gr.CalcTextWidth === 'function') return gr.CalcTextWidth(s, font);
  } catch (e) {}
  var w = 0;
  for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2E80 ? 13 : 7;
  return w;
}

function scheduleEditBlink() {
  if (editBlinkTimer) return;
  editBlinkTimer = setTimeout(function () {
    editBlinkTimer = 0;
    if (!editKind) return;
    editBlinkOn = !editBlinkOn;
    repaint();
    scheduleEditBlink();
  }, 520);
}

function stopEditBlink() {
  if (editBlinkTimer) {
    try { clearTimeout(editBlinkTimer); } catch (e) {}
    editBlinkTimer = 0;
  }
}

function startEdit(kind) {
  editKind = kind === 'coll' ? 'coll' : 'search';
  enableCharInput();

  if (editKind === 'search') {
    if (tab !== 1) {
      tab = 1;
      try { setP('lx.tab', tab); } catch (e) {}
      tracks = [];
      trackTitle = '';
      selected = -1;
      trackScroll = 0;
      computeLayout();
      clampScroll();
    }
    editText = searchKeyword;
  } else {
    editText = collKeywordOf(browseKind());
  }

  editPos = editText.length;
  editAll = editText.length > 0;
  editBlinkOn = true;
  scheduleEditBlink();
  setStatus(panelFocused()
    ? '直接打字，回车搜索；中文打不进面板时用右键「输入关键词」'
    : '点一下面板再打字；中文用右键「输入关键词（中文输入法）」');
  repaint();
}

function endEdit() {
  editKind = '';
  editText = '';
  editPos = 0;
  editAll = false;
  setEditRow = null;
  stopEditBlink();
  repaint();
}

function startSettingEdit(row) {
  editKind = 'setting';
  setEditRow = row;
  enableCharInput();
  editText = String(row.value == null ? '' : row.value);
  editPos = editText.length;
  editAll = editText.length > 0;
  editBlinkOn = true;
  scheduleEditBlink();
  setStatus('改完回车生效，Esc 取消');
  repaint();
}

function cancelEdit() {
  if (!editKind) return;
  endEdit();
  setStatus('已取消输入');
}

function commitEdit() {
  if (!editKind) return;
  var kind = editKind;
  var row = setEditRow;
  var text = String(editText || '').replace(/\s+/g, ' ').trim();
  endEdit();

  if (kind === 'setting') {
    if (row && typeof row.onCommit === 'function') row.onCommit(text);
    return;
  }

  if (kind === 'search') {
    if (!text) { setStatus('关键词为空，没有搜索'); return; }
    searchKeyword = text;
    runSearch(text);
    return;
  }

  if (!text) {
    var hadKw = !!(collKeyword || collKeywordOf(browseKind()));
    collKeyword = '';
    try { setCollKeywordOf(browseKind(), ''); } catch (eCE) {}
    if (!hadKw) { repaint(); return; }
    if (isFavTab()) { applyFavFilter(); return; }
    loadRecommend(true);
    return;
  }
  collKeyword = text;
  setCollKeywordOf(browseKind(), text);
  runBrowseSearch();
}

function editInsert(ch) {
  if (!editKind || !ch) return;
  if (editAll) { editText = ''; editPos = 0; editAll = false; }
  editText = editText.slice(0, editPos) + ch + editText.slice(editPos);
  editPos += ch.length;
  editBlinkOn = true;
  repaint();
}

var DLGC_WANTARROWS = 0x0001;
var DLGC_WANTCHARS = 0x0080;

function enableCharInput() {
  var code = DLGC_WANTARROWS | DLGC_WANTCHARS;
  try {
    if (typeof window.DlgCode === 'function') { window.DlgCode(code); return true; }
  } catch (e) {}
  try {
    var cur = 0;
    try { cur = Number(window.DlgCode) || 0; } catch (e0) {}
    window.DlgCode = cur | code;
    return true;
  } catch (e2) {}
  return false;
}

function panelFocused() {
  try { if (typeof window.IsFocused !== 'undefined') return !!window.IsFocused; } catch (e) {}
  return true;
}

var shiftDown = false;
var ctrlDown = false;
var keyGuard = '';
var imeHinted = false;

function keyPressed(vk) {
  try {
    if (typeof utils !== 'undefined' && utils && typeof utils.IsKeyPressed === 'function') {
      return !!utils.IsKeyPressed(vk);
    }
  } catch (e) {}
  if (vk === 0x10) return shiftDown;
  if (vk === 0x11) return ctrlDown;
  return false;
}

var VK_CHARS = {
  0x20: [' ', ' '], 0xBA: [';', ':'], 0xBB: ['=', '+'], 0xBC: [',', '<'],
  0xBD: ['-', '_'], 0xBE: ['.', '>'], 0xBF: ['/', '?'], 0xC0: ['`', '~'],
  0xDB: ['[', '{'], 0xDC: ['\\', '|'], 0xDD: [']', '}'], 0xDE: ["'", '"'],
  0x6A: ['*', '*'], 0x6B: ['+', '+'], 0x6D: ['-', '-'], 0x6E: ['.', '.'], 0x6F: ['/', '/']
};
var VK_SHIFT_DIGITS = ')!@#$%^&*(';

function vkChar(vkey) {
  var sh = keyPressed(0x10);
  if (vkey >= 0x41 && vkey <= 0x5A) {                 
    var c = String.fromCharCode(vkey);
    return sh ? c : c.toLowerCase();
  }
  if (vkey >= 0x30 && vkey <= 0x39) {                 
    return sh ? VK_SHIFT_DIGITS.charAt(vkey - 0x30) : String.fromCharCode(vkey);
  }
  if (vkey >= 0x60 && vkey <= 0x69) return String.fromCharCode(vkey - 0x30);
  var p = VK_CHARS[vkey];
  return p ? (sh ? p[1] : p[0]) : '';
}

function clipboardText() {
  var s = '';
  try {
    if (typeof utils !== 'undefined' && utils && typeof utils.GetClipboardText === 'function') {
      s = utils.GetClipboardText() || '';
    }
  } catch (e) { s = ''; }
  return String(s).replace(/[\r\n\t]+/g, ' ').trim();
}

function editKey(vkey) {
  if (!editKind) return false;

  if (vkey === 0x0D) { commitEdit(); return true; }
  if (vkey === 0x1B) { cancelEdit(); return true; }

  if (vkey === 0x08) {          
    if (editAll) { editText = ''; editPos = 0; editAll = false; }
    else if (editPos > 0) {
      editText = editText.slice(0, editPos - 1) + editText.slice(editPos);
      editPos--;
    }
    editBlinkOn = true; repaint(); return true;
  }
  if (vkey === 0x2E) {          
    if (editAll) { editText = ''; editPos = 0; editAll = false; }
    else if (editPos < editText.length) {
      editText = editText.slice(0, editPos) + editText.slice(editPos + 1);
    }
    editBlinkOn = true; repaint(); return true;
  }
  if (vkey === 0x25) { editPos = Math.max(0, editPos - 1); editAll = false; editBlinkOn = true; repaint(); return true; }
  if (vkey === 0x27) { editPos = Math.min(editText.length, editPos + 1); editAll = false; editBlinkOn = true; repaint(); return true; }
  if (vkey === 0x24) { editPos = 0; editAll = false; editBlinkOn = true; repaint(); return true; }
  if (vkey === 0x23) { editPos = editText.length; editAll = false; editBlinkOn = true; repaint(); return true; }

  if (vkey === 0x56 && keyPressed(0x11)) {
    var pasted = clipboardText();
    if (pasted) { editInsert(pasted); setStatus('已粘贴：' + pasted); }
    return true;
  }

  if (vkey === 0xE5) {
    if (!imeHinted) {
      imeHinted = true;
      setStatus('中文输入法打不进面板：请切英文输入法，或右键「输入关键词（输入法）」', true);
    }
    return true;
  }

  var ch = vkChar(vkey);
  if (ch) { editInsert(ch); keyGuard = ch; return true; }

  return true;
}

function runSearch(kw) {
  tab = 1;
  hotMode = false;
  similarToken++;
  similarBusy = false;
  similarSnap = null;
  similarSeed = null;
  try { setP('lx.tab', tab); } catch (e) {}
  computeLayout();
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;

  var token = ++reqSeq;
  busy = true;
  viewMode = 'search';
  setStatus('正在搜索「' + kw + '」…');
  NM.providers.search([platform], kw, 1, 50).then(function (list) {
    if (token !== reqSeq) return;
    busy = false;
    var res = list && list[0];
    trackTitle = '搜索：' + kw;
    if (!res) {
      tracks = [];
      selected = -1;
      setStatus('搜索没有返回结果', true);
      return;
    }
    if (!res.ok) {
      tracks = [];
      selected = -1;
      setLastProblem('搜索「' + kw + '」失败（平台：' + platform + '）\n' + (res.error || '没有返回原因'));
      setStatus('搜索失败：' + String(res.error || '').slice(0, 40) + '（点状态栏看原因）', true);
      return;
    }
    tracks = res.tracks || [];
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    if (!tracks.length) {
      setLastProblem('搜索「' + kw + '」没有结果（平台：' + platform + '）\n' +
        '平台接口返回空列表，通常是限流；换个关键词、换平台或稍后重试。');
      setStatus('「' + kw + '」 · 0 首（点状态栏看原因）', true);
      return;
    }
    setStatus('「' + kw + '」 · ' + tracks.length + ' 首');
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = [];
    selected = -1;
    setStatus('搜索失败：' + ((e && e.message) || e), true);
  });
}

function openSearch() {
  startEdit('search');
}

function promptKeyword(kind) {
  var owner = 0;
  try { owner = window.ID || 0; } catch (e) {}
  var def = kind === 'coll' ? collKeywordOf(browseKind()) : searchKeyword;
  var v = '';
  try {
    v = utils.InputBox(owner, '输入关键词（可以用输入法打中文）：', '搜索', def || '', false) || '';
  } catch (e) {
    v = '';
  }
  v = String(v).replace(/^\s+|\s+$/g, '');
  if (!v) { setStatus('已取消输入'); return; }
  if (kind === 'coll') {
    collKeyword = v;
    setCollKeywordOf(browseKind(), v);
    runBrowseSearch();
  } else {
    searchKeyword = v;
    runSearch(v);
  }
}

function browseKind() {
  if (isFavTab()) return 'fav';
  return tab === 2 ? 'playlist' : 'artist';
}

function browseLabel() {
  if (isFavTab()) return '收藏';
  return tab === 2 ? '歌单' : '歌手';
}

function browseHint() {
  if (isFavTab()) return platformName() + ' · 收藏歌单，点选左侧歌单查看曲目，右键曲目可增删并回传';
  return platformName() + ' · ' + collTopName() + '，点搜索框可输入' + browseLabel() + '关键词';
}

function collTopName(kind) {
  kind = kind || browseKind();
  if (kind === 'playlist') return '推荐歌单';
  if (kind === 'fav') return '收藏歌单';
  return '推荐歌手';
}

function platformName(p) {
  var m = (NM.providers.meta || {})[p || platform];
  return (m && m.name) || (p || platform);
}

function collTopLoader(kind) {
  if (kind === 'playlist') return NM.providers.topPlaylists(platform, 30);
  return NM.providers.topArtists(platform, 60);
}

function applyCollItems(items) {
  collItems = items || [];
  collIndex = collItems.length ? 0 : -1;
  collScroll = 0;
  setStatus(platformName() + collTopName() + ' · ' + collItems.length + ' 个');
  repaint();
  if (collIndex >= 0) loadCollTracks(collIndex);
}

function loadRecommend(force) {
  var kind = browseKind();
  var cacheKey = platform + ':' + kind;
  var cache = collTopCache[cacheKey];
  var fresh = cache && (Date.now() - cache.at) < COLL_TOP_TTL && (cache.items || []).length;

  collMode = 'top';
  collKeyword = '';
  viewMode = 'browse';

  if (fresh && !force) {
    tracks = [];
    trackTitle = '';
    selected = -1;
    trackScroll = 0;
    applyCollItems(cache.items);
    return;
  }

  var token = ++reqSeq;
  busy = true;
  collLoading = true;
  collItems = [];
  collIndex = -1;
  collScroll = 0;
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;
  setStatus('正在拉取' + platformName() + collTopName() + '…');
  repaint();

  Promise.resolve(collTopLoader(kind)).then(function (items) {
    if (token !== reqSeq) return;
    busy = false;
    collLoading = false;
    collTopCache[cacheKey] = { at: Date.now(), items: items || [] };
    applyCollItems(items);
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    collLoading = false;
    collItems = [];
    collIndex = -1;
    setStatus(((e && e.message) || (collTopName() + '加载失败')), true);
  });
}

function openBrowseSearch() {
  startEdit('coll');
}

function runBrowseSearch() {
  var kw = collKeyword;
  if (!kw) {
    setStatus(browseHint());
    return;
  }
  if (isFavTab()) {
    collKeyword = kw;
    setCollKeywordOf('fav', kw);
    collMode = 'fav';
    viewMode = 'browse';
    applyFavFilter();
    return;
  }
  var kind = browseKind();
  var collPlats = NM.providers.collectionPlatforms || [];
  if (kind === 'playlist' && collPlats.indexOf(platform) < 0) {
    setStatus(platformName() + '暂不支持搜索歌单，切到 QQ / 网易云 / 汽水 试试', true);
    repaint();
    return;
  }
  if (kind !== 'playlist' && platform !== 'wy' && platform !== 'qs') {
    setStatus(platformName() + '暂不支持搜索歌手，切到网易云 / 汽水 试试', true);
    repaint();
    return;
  }

  var token = ++reqSeq;
  collMode = 'search';
  busy = true;
  collLoading = true;
  viewMode = 'browse';
  collItems = [];
  collIndex = -1;
  collScroll = 0;
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;
  setStatus('正在搜索' + browseLabel() + '「' + kw + '」…');
  repaint();

  var p;
  if (kind === 'playlist') {
    p = NM.providers.searchPlaylists(platform, kw, 1, 30).then(function (r) {
      if (!r || (!r.ok && !(r.items || []).length)) throw new Error((r && r.error) || '没有结果');
      return (r.items || []).map(function (it) { it.platform = it.platform || r.platform; return it; });
    });
  } else {
    p = NM.providers.searchArtists(kw, 30, platform);
  }

  Promise.resolve(p).then(function (items) {
    if (token !== reqSeq) return;
    busy = false;
    collLoading = false;
    collItems = items || [];
    collIndex = collItems.length ? 0 : -1;
    collScroll = 0;
    setStatus(browseLabel() + '「' + kw + '」 · ' + collItems.length + ' 个');
    repaint();
    if (collIndex >= 0) loadCollTracks(collIndex);
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    collLoading = false;
    setStatus(browseLabel() + '搜索失败：' + ((e && e.message) || e), true);
  });
}

var PLAYLIST_DETAIL_PLATFORMS = ['tx', 'wy', 'kg', 'qs'];

function loadCollTracks(i) {
  var item = collItems[i];
  if (!item) return;
  var kind = browseKind();

  if (kind === 'playlist' && PLAYLIST_DETAIL_PLATFORMS.indexOf(item.platform || platform) < 0) {
    tracks = [];
    trackTitle = item.name || '';
    selected = -1;
    setStatus(platformName(item.platform) + '没有公开的歌单内容接口，切到 QQ / 网易云 / 酷狗 / 汽水 可以打开', true);
    repaint();
    return;
  }

  var token = ++reqSeq;
  busy = true;
  setStatus('正在加载：' + (item.name || '') + ' …');

  var p;
  if (kind === 'playlist') p = NM.providers.playlistTracks(item);
  else p = NM.providers.artistSongs(item);

  Promise.resolve(p).then(function (r) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = (r && r.tracks) || [];
    trackTitle = (r && r.name) || item.name || '';
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    setStatus(trackTitle + ' · ' + tracks.length + ' 首');
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = [];
    selected = -1;
    setStatus('加载失败：' + ((e && e.message) || e), true);
  });
}

function favCurrentPlaylist() {
  if (!isFavTab()) return null;
  if (collIndex < 0 || collIndex >= collItems.length) return null;
  return collItems[collIndex] || null;
}

function applyFavFilter() {
  var kwRaw = String(collKeywordOf('fav') || '');
  var kw = kwRaw.replace(/^\s+|\s+$/g, '').toLowerCase();
  var all = favAllItems || [];
  var list = [];
  if (kw) {
    all.forEach(function (it) {
      var hay = String((it.name || '') + ' ' + (it.artist || '') + ' ' + (it.readonlyReason || '')).toLowerCase();
      if (hay.indexOf(kw) >= 0) list.push(it);
    });
  } else {
    list = all.slice();
  }
  collItems = list;
  collIndex = collItems.length ? 0 : -1;
  collScroll = 0;
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;
  setStatus(platformName() + ' · 收藏歌单' + (kw ? '筛选「' + kwRaw + '」' : '') + ' · ' + collItems.length + ' 个');
  repaint();
  if (collIndex >= 0) loadFavTracks(collIndex);
}

function loadFavorites(force) {
  if (!isFavTab()) return;
  collMode = 'fav';
  viewMode = 'browse';
  collKeyword = collKeywordOf('fav');
  favAllItems = [];
  var token = ++reqSeq;
  busy = true;
  collLoading = true;
  collItems = [];
  collIndex = -1;
  collScroll = 0;
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;
  var ck = '';
  try { ck = typeof window.lxCookieOf === 'function' ? String(window.lxCookieOf(platform) || '') : ''; } catch (eF0) { ck = ''; }
  if (!ck) {
    busy = false;
    collLoading = false;
    setStatus('请先到「设置 → 账号」登录' + platformName() + '，再查看收藏歌单', true);
    repaint();
    return;
  }
  setStatus('正在拉取' + platformName() + '收藏歌单…');
  repaint();
  Promise.resolve(NM.providers.userPlaylists(platform)).then(function (items) {
    if (token !== reqSeq || !isFavTab()) return;
    busy = false;
    collLoading = false;
    favAllItems = items || [];
    var warn = favAllItems && favAllItems.warnings;
    if (warn && warn.length) {
      try { if (typeof console !== 'undefined' && console.warn) console.warn('[favorites] ' + warn.join('; ')); } catch (eW) {}
    }
    applyFavFilter();
  }, function (e) {
    if (token !== reqSeq || !isFavTab()) return;
    busy = false;
    collLoading = false;
    collItems = [];
    favAllItems = [];
    collIndex = -1;
    setStatus('收藏歌单加载失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function loadFavTracks(i) {
  var item = collItems[i];
  if (!item) return;
  var token = ++reqSeq;
  busy = true;
  setStatus('正在加载：' + (item.name || '') + ' …');
  repaint();
  Promise.resolve(NM.providers.userPlaylistTracks(platform, item)).then(function (r) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = (r && r.tracks) || [];
    trackTitle = (r && r.name) || item.name || '';
    if (r && r.name) item.name = r.name;
    item.count = tracks.length;
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    var ro = item.editable === false;
    setStatus(trackTitle + ' · ' + tracks.length + ' 首' + (ro ? '（只读：' + (item.readonlyReason || '不可回传') + '）' : ' · 右键可增删并回传'));
    repaint();
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    tracks = [];
    selected = -1;
    setStatus('加载失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function favConfirm(message, title) {
  if (typeof utils === 'undefined' || typeof utils.MessageBox !== 'function') return true;
  try { return utils.MessageBox(message, title || '收藏歌单回传', 4, 32) === 6; } catch (eC) { return true; }
}

function favEditTracks(op, list) {
  var item = favCurrentPlaylist();
  if (!item) { setStatus('请先选择一个收藏歌单', true); repaint(); return; }
  if (item.editable === false) { setStatus('当前歌单只读：' + (item.readonlyReason || '平台不支持回传'), true); repaint(); return; }
  if (favBusy) { setStatus('正在回传平台，请稍候…'); repaint(); return; }
  list = (list || []).filter(Boolean);
  if (!list.length) { setStatus('没有可操作的曲目', true); repaint(); return; }
  var verb = op === 'add' ? '添加' : '移除';
  var names = list.slice(0, 3).map(function (t) { return '· ' + (t.title || '') + (t.artist ? ' - ' + t.artist : ''); }).join('\n');
  if (list.length > 3) names += '\n· 等共 ' + list.length + ' 首';
  var ok = favConfirm(verb + ' ' + list.length + ' 首曲目' + (op === 'remove' ? '并从「' : '到「') + (item.name || '') + '」' + (op === 'remove' ? '移除？' : '？') + '\n\n' + names + '\n\n将同步回传到 ' + platformName() + ' 平台。', '收藏歌单回传');
  if (!ok) { setStatus('已取消' + verb); repaint(); return; }
  favBusy = true;
  setStatus('正在回传 ' + platformName() + '：' + verb + ' ' + list.length + ' 首…');
  repaint();
  Promise.resolve(NM.providers.favoriteEdit(platform, item, op, list)).then(function () {
    favBusy = false;
    var idx = collIndex;
    setStatus('已回传' + platformName() + '：' + verb + ' ' + list.length + ' 首，正在刷新…');
    repaint();
    if (idx >= 0 && idx < collItems.length) loadFavTracks(idx);
  }, function (e) {
    favBusy = false;
    setStatus(verb + '失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function favPromptAddTrack(px, py) {
  var item = favCurrentPlaylist();
  if (!item) { setStatus('请先选择一个收藏歌单', true); repaint(); return; }
  if (item.editable === false) { setStatus('当前歌单只读：' + (item.readonlyReason || '平台不支持回传'), true); repaint(); return; }
  if (favBusy) { setStatus('正在回传平台，请稍候…'); repaint(); return; }
  var owner = 0;
  try { owner = window.ID || 0; } catch (eO) { owner = 0; }
  var kw = '';
  try { kw = utils.InputBox(owner, '搜索要添加到「' + (item.name || '') + '」的曲目：', '添加到收藏歌单', '', false) || ''; } catch (eI) { kw = ''; }
  kw = String(kw).replace(/^\s+|\s+$/g, '');
  if (!kw) { setStatus('已取消添加'); repaint(); return; }
  var token = ++reqSeq;
  busy = true;
  setStatus('正在搜索「' + kw + '」…');
  repaint();
  Promise.resolve(NM.providers.search([platform], kw, 1, 12)).then(function (list) {
    if (token !== reqSeq) return;
    busy = false;
    var res = list && list[0];
    var found = (res && res.ok && res.tracks) || [];
    if (!found.length) {
      setStatus('搜索无结果' + (res && res.error ? '：' + res.error : ''), true);
      repaint();
      return;
    }
    found = found.slice(0, 12);
    var m = window.CreatePopupMenu();
    for (var k = 0; k < found.length; k++) {
      var t = found[k] || {};
      var label = (k + 1) + '. ' + (t.title || '') + (t.artist ? ' - ' + t.artist : '');
      m.AppendMenuItem(MF_STRING, 200 + k, label);
    }
    var picked = m.TrackPopupMenu(px, py);
    if (!picked || picked < 200 || picked >= 200 + found.length) { setStatus('已取消添加'); repaint(); return; }
    favEditTracks('add', [found[picked - 200]]);
  }, function (e) {
    if (token !== reqSeq) return;
    busy = false;
    setStatus('搜索失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function formatDuration(sec) {
  sec = Math.max(0, parseInt(sec, 10) || 0);
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function subtitleOf(t) {
  if (!t) return '';
  var artist = t.artist || '';
  var album = t.album || '';
  var duration = t.duration || 0;
  var c = t._lxSubCache;
  if (c && c.artist === artist && c.album === album && c.duration === duration) return c.text;

  var text = '';
  if (artist) text = String(artist);
  if (album) text += (text ? ' · ' : '') + album;
  if (duration) text += (text ? ' · ' : '') + formatDuration(duration);

  var cache = { artist: artist, album: album, duration: duration, text: text };
  try {
    Object.defineProperty(t, '_lxSubCache', {
      value: cache, writable: true, configurable: true, enumerable: false
    });
  } catch (e) {
    try { t._lxSubCache = cache; } catch (e2) {}
  }
  return text;
}

function buildMusicInfo(track) {
  if (!track) return null;
  var base = track.raw && typeof track.raw === 'object' ? track.raw : {};
  var info = {};

  Object.keys(base).forEach(function (k) {
    var v = base[k];
    if (v == null || typeof v === 'object') return;
    info[k] = v;
  });

  info.source = track.source;
  info.name = track.title;
  info.songName = track.title;
  info.title = track.title;
  info.singer = track.artist;
  info.singerName = track.artist;
  info.albumName = track.album;
  info.album = track.album;
  info.interval = String(track.duration || 0);
  info.duration = track.duration || 0;
  info.picUrl = track.pic || '';

  if (track.source === 'tx') {
    info.songmid = track.songmid;
    info.songId = track.songId || track.songmid;
    info.mediaMid = track.mediaMid;
    info.strMediaMid = track.mediaMid;
    info.media_mid = track.mediaMid;
    info.albumId = track.albumId;
    info._types = track.types || {};
  } else if (track.source === 'wy') {
    info.id = track.id;
    info.songmid = track.id;
    info.songId = track.id;
    info.albumId = track.albumId;
    info._types = track.types || {};
  } else if (track.source === 'kg') {
    info.hash = track.hash;
    info.songmid = track.hash;
    info.albumId = track.albumId;
    info._types = track.types || { '128k': { hash: track.hash } };
  } else if (track.source === 'kw') {
    info.rid = track.rid;
    info.musicrid = 'MUSIC_' + track.rid;
    info.songmid = track.rid;
    info.albumId = track.albumId;
    info._types = track.types || {};
  } else if (track.source === 'mg') {
    info.songmid = track.songmid;
    info.id = track.id;
    info.copyrightId = track.songmid;
    info.albumId = track.albumId;
    info._types = track.types || {};
  } else if (track.source === 'qs') {
    info.id = track.id;
    info.songmid = track.songmid || track.id;
    info.songId = track.songId || track.id;
    info.trackId = track.id;
    info.albumId = track.albumId;
    info._types = track.types || {};
  }

  Object.keys(info).forEach(function (k) {
    if (info[k] === '' || info[k] == null) delete info[k];
  });

  return info;
}

function safeUrl(url) {
  var u = String(url || '');
  return /[^\x00-\x7F]/.test(u) ? encodeURI(u) : u;
}

var CACHE_ROOT = '';
var CACHE_DIR = '';
var CACHE_INDEX = null;

var PLAY_MODES = ['stream', 'hybrid', 'cache'];

function playMode() {
  var v = '';
  try { v = String(getP('lx.playMode', '') || '').trim(); } catch (e) { v = ''; }
  if (PLAY_MODES.indexOf(v) >= 0) return v;
  return String(getP('lx.download', '0')) !== '0' ? 'cache' : 'stream';
}

function playModeName(v) {
  v = v || playMode();
  return v === 'stream' ? '在线流播' : (v === 'hybrid' ? '边下边播' : '下完再播');
}

function downloadEnabled() {
  return playMode() !== 'stream';
}

function resolveUserPath(p) {
  var v = String(p == null ? '' : p).trim();
  if (!v) return '';
  var prof = '';
  try { prof = String(fb.ProfilePath || ''); } catch (eRP) { prof = ''; }
  prof = prof.replace(/[\\\/]+$/, '');
  if (prof) v = v.replace(/%profile%/ig, prof);
  if (v && prof && !/^(?:[A-Za-z]:[\\\/]|\\\\|\\|\/)/.test(v)) {
    v = prof + '\\' + v;
  }
  return v.replace(/[\\\/]+$/, '');
}

function cacheRoot() {
  if (CACHE_ROOT) return CACHE_ROOT;

  var custom = resolveUserPath(getP('lx.cacheDir', ''));
  if (custom) {
    CACHE_ROOT = custom;
  } else {
    var prof = '';
    try { prof = String(fb.ProfilePath || ''); } catch (e) { prof = ''; }
    CACHE_ROOT = prof ? joinPath(prof, 'Lxbox') : '';
  }
  return CACHE_ROOT;
}

function cacheDir() {
  if (CACHE_DIR) return CACHE_DIR;

  var custom = resolveUserPath(getP('lx.cacheDir', ''));
  if (custom) {
    CACHE_DIR = custom;
  } else {
    var root = cacheRoot();
    CACHE_DIR = root ? joinPath(root, 'cache') : '';
  }

  if (CACHE_DIR) {
    try { utils.CreateFolder(CACHE_DIR); } catch (e) {}
  }
  return CACHE_DIR;
}

var AUDIO_DIRS = { mp3: '', flac: '' };

function audioKindForExt(ext) {
  return String(ext || '').toLowerCase() === '.flac' ? 'flac' : 'mp3';
}

function audioDirProp(kind) {
  return (kind === 'flac') ? 'lx.cacheDirFlac' : 'lx.cacheDirMp3';
}

function audioDir(kind) {
  kind = (kind === 'flac') ? 'flac' : 'mp3';
  if (AUDIO_DIRS[kind]) return AUDIO_DIRS[kind];

  var custom = resolveUserPath(getP(audioDirProp(kind), ''));
  var dir = '';
  if (custom) {
    dir = custom;
  } else if (kind === 'flac') {
    var cd = cacheDir();
    dir = cd ? joinPath(cd, 'flac') : '';
  } else {
    var root = cacheRoot();
    dir = root ? joinPath(root, kind) : '';
  }

  AUDIO_DIRS[kind] = dir;
  if (dir) { try { utils.CreateFolder(dir); } catch (e) {} }
  return dir;
}

function audioDirForExt(ext) {
  return audioDir(audioKindForExt(ext));
}

function resetCachePaths() {
  CACHE_ROOT = '';
  CACHE_DIR = '';
  AUDIO_DIRS.mp3 = '';
  AUDIO_DIRS.flac = '';
  CACHE_INDEX = null;
  coverMemFile = '';
  CVR_IDX = null;
  CVR_IDX_FILE = '';
  CVR_DIR = '';
  NOW_PLAY_DIR = '';
  NOW_PLAY_DIR_KEY = '';
  NOW_INFO_CACHE = null;
  NOW_INFO_CACHE_AT = 0;
  NOW_INFO_CACHE_FILE = '';
  resetDurCache();
  try { if (coverMem) coverMem._loaded = false; } catch (e) {}
}

function cacheAllDirs() {
  var out = [];
  [cacheDir(), audioDir('mp3'), audioDir('flac')].forEach(function (d) {
    d = String(d || '').replace(/[\\\/]+$/, '');
    if (!d) return;
    var low = d.toLowerCase();
    for (var i = 0; i < out.length; i++) if (out[i].toLowerCase() === low) return;
    out.push(d);
  });
  return out;
}

function cacheSubDir(name) {
  var dir = cacheDir();
  if (!dir) return '';
  var p = dir + '\\' + name;
  try { utils.CreateFolder(p); } catch (e) {}
  return p;
}

function publishCacheDir() {
  var dir = '';
  try { dir = cacheSubDir('artist'); } catch (e) { dir = ''; }
  try { fw_notify('lx_cache_dir', dir || ''); } catch (e2) {}
  var mapFile = '';
  try { var cd = cacheSubDir('covers'); mapFile = cd ? (cd + '\\map.json') : ''; } catch (e3) { mapFile = ''; }
  if (mapFile) { try { fw_notify('lx_cover_map_file', mapFile); } catch (e4) {} }
}

function publishLyricDir() {
  var dir = '';
  try { dir = profileLyricsDir(); } catch (e) { dir = ''; }
  try { fw_notify('lx_lyric_dir', dir || ''); } catch (e2) {}
}

function cleanName(s, max) {
  var t = String(s == null ? '' : s)
    .replace(/[\\\/:*?"<>|]/g, ' ')
    .replace(/[\x00-\x1F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[. ]+$/, '');
  max = max || 60;
  if (t.length > max) t = t.slice(0, max).replace(/[. ]+$/, '');
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(t)) t = '_' + t;
  return t;
}

function artistText(track) {
  var a = String((track && track.artist) || '').trim();
  return a || '未知歌手';
}

function docBase(track) {
  var raw = artistText(track).replace(/\s*[\/]\s*/g, '、').replace(/\s*、\s*/g, '、');
  var a = cleanName(raw, 40) || '未知歌手';
  var t = cleanName((track && track.title) || '', 60) || '未知曲目';
  return a + ' - ' + t;
}

function baseName(p) {
  return String(p == null ? '' : p).replace(/^.*[\\\/]/, '');
}

function losslessQuality(q) {
  var s = String(q || '');
  return s === 'flac' || s === 'flac24bit' || s === 'hires' || s === 'master';
}

function extFor(q, url) {
  var m = /\.(flac|mp3|m4a|aac|ogg|wav|ape)(?:$|[?#])/i.exec(String(url || ''));
  if (m) return '.' + m[1].toLowerCase();
  if (/^(flac|flac24bit|hires|master)$/i.test(q)) return '.flac';
  if (/^atmos/i.test(q)) return '.m4a';
  return '.mp3';
}

function cacheKeyOf(track, q) {
  var id = (track && (track.songmid || track.hash || track.rid || track.id)) || '';
  return String((track && track.source) || '') + '|' + id + '|' + (q || 'auto');
}

function cacheIndexFile() {
  var dir = cacheDir();
  return dir ? dir + '\\index.json' : '';
}

function cacheIndex() {
  if (CACHE_INDEX) return CACHE_INDEX;
  CACHE_INDEX = {};

  var f = cacheIndexFile();
  if (!f) return CACHE_INDEX;

  var txt = null;
  try { if (utils.FileExists(f)) txt = utils.ReadTextFile(f, 65001); } catch (e) { txt = null; }

  if (txt == null) {
    var legacy = '';
    try {
      var root = cacheRoot();
      legacy = root ? root + '\\index.json' : '';
    } catch (e2) { legacy = ''; }
    if (legacy && legacy.toLowerCase() !== f.toLowerCase()) {
      try { if (utils.FileExists(legacy)) txt = utils.ReadTextFile(legacy, 65001); } catch (e3) { txt = null; }
    }
  }

  if (txt == null) return CACHE_INDEX;
  try {
    var j = JSON.parse(String(txt).replace(/^\uFEFF/, '') || '{}');
    if (j && typeof j === 'object' && !(j instanceof Array)) CACHE_INDEX = j;
  } catch (e) {
    CACHE_INDEX = {};
  }
  return CACHE_INDEX;
}

function saveCacheIndex() {
  var f = cacheIndexFile();
  if (!f) return;
  try { utils.WriteTextFile(f, JSON.stringify(cacheIndex())); } catch (e) {}
}

function pruneCacheIndex() {
  var dir = cacheDir();
  if (!dir) return;
  var idx = cacheIndex();
  var dirty = 0;
  Object.keys(idx).forEach(function (k) {
    var f = String((idx[k] && idx[k].f) || '');
    if (!f) { delete idx[k]; dirty++; return; }
    var p = cacheAbsPath(f);
    var s = 0;
    try { s = utils.GetFileSize(p); } catch (e) { s = 0; }
    if (s <= 0) { delete idx[k]; dirty++; }
  });
  if (dirty) {
    saveCacheIndex();
    try { NM.lx.pushLog('info', '缓存索引清掉 ' + dirty + ' 条失效记录'); } catch (e2) {}
  }
}

function indexGet(key) {
  var it = cacheIndex()[key];
  return it && it.f ? it : null;
}

function indexPut(key, file, tagged, art) {
  var idx = cacheIndex();
  var it = idx[key] || {};
  it.f = file;
  it.tagged = tagged ? 1 : 0;
  it.v = TAG_VERSION;
  it.at = Date.now();
  if (art != null) it.art = art ? 1 : 0;
  idx[key] = it;
  saveCacheIndex();
}

function indexOwnerOf(name) {
  var idx = cacheIndex();
  var low = String(name || '').toLowerCase();
  if (!low) return '';
  var keys = Object.keys(idx);
  var dirty = false;
  for (var i = 0; i < keys.length; i++) {
    var f = String((idx[keys[i]] && idx[keys[i]].f) || '');
    if (!f || baseName(f).toLowerCase() !== low) continue;
    if (!fileReady(cacheAbsPath(f))) { delete idx[keys[i]]; dirty = true; continue; }
    if (dirty) saveCacheIndex();
    return keys[i];
  }
  if (dirty) saveCacheIndex();
  return '';
}

function cachePathFor(track, q, url) {
  var ext = extFor(q, url);
  var dir = audioDirForExt(ext);
  if (!dir) return '';
  var key = cacheKeyOf(track, q);

  var hit = indexGet(key);
  if (hit && hit.f) {
    var cur = cacheAbsPath(hit.f);
    if (cur && fileReady(cur)) {
      if (dirOfFile(cur).toLowerCase() === dir.toLowerCase()) return cur;
      var moved0 = adoptOldCache(track, hit, key);
      return moved0 || cur;
    }

    var moved = adoptOldCache(track, hit, key);
    if (moved) return moved;
  }

  var base = docBase(track);
  var same = dir + '\\' + base + ext;
  var exists = false;
  try { exists = utils.FileExists(same); } catch (e) { exists = false; }
  if (exists && fileReady(same) && sniffAudio(same).ok) {
    try { NM.lx.pushLog('info', '缓存里已有同名同扩展名的文件，直接复用：' + baseName(same)); } catch (e0) {}
    return reuseCacheFile(track, q, same);
  }

  if (!checkExtOn()) {
    var any = sameNameInDir(dir, base, ext);
    if (any) {
      try { NM.lx.pushLog('info', '不检测扩展名，直接复用同名文件：' + baseName(any)); } catch (e1) {}
      return reuseCacheFile(track, q, any);
    }
  }

  return dir + '\\' + targetName(track, ext, key);
}

function reuseCacheFile(track, q, path) {
  try {
    indexPut(cacheKeyOf(track, q), relCachePath(path), 1, EMBED_COVER ? 1 : 0);
  } catch (e) {}
  return path;
}

function targetName(track, ext, key) {
  var base = docBase(track);
  var name = base + ext;
  var n = 1;
  while (n < 50) {
    var owner = indexOwnerOf(name);
    if (!owner || owner === key) return name;
    n++;
    name = base + ' (' + n + ')' + ext;
  }
  return base + ext;
}

function relCachePath(p) {
  var s = String(p || '');
  if (!s) return '';

  var root = '', dir = '';
  try { root = String(cacheRoot() || ''); } catch (e) { root = ''; }
  try { dir = String(cacheDir() || ''); } catch (e) { dir = ''; }

  if (dir) {
    var pre0 = dir.replace(/[\\\/]+$/, '') + '\\';
    if (s.toLowerCase().indexOf(pre0.toLowerCase()) === 0) {
      return s.slice(pre0.length);
    }
  }
  if (root) {
    var pre = root.replace(/[\\\/]+$/, '') + '\\';
    if (s.toLowerCase().indexOf(pre.toLowerCase()) === 0) {
      var rel = s.slice(pre.length);
      if (/^cache[\\\/]/i.test(rel)) rel = rel.slice(6);
      return rel;
    }
  }
  return s.replace(/^[\\\/]+/, '');
}

function cacheAbsPath(f) {
  var s = String(f || '');
  if (!s) return '';
  if (/^[a-zA-Z]:[\\\/]/.test(s) || /^\\\\/.test(s)) return s;
  var root = '', dir = '';
  try { root = String(cacheRoot() || '').replace(/[\\\/]+$/, ''); } catch (eR) { root = ''; }
  try { dir = String(cacheDir() || '').replace(/[\\\/]+$/, ''); } catch (eD) { dir = ''; }
  function exists(x) { try { return !!x && utils.FileExists(x); } catch (eX) { return false; } }
  var cands = [];
  if (dir) cands.push(dir + '\\' + s);
  if (/^cache[\\\/]/i.test(s)) {
    if (dir) cands.push(dir + '\\' + s.replace(/^cache[\\\/]/i, ''));
    if (root) cands.push(root + '\\' + s);
  }
  if (root && (!dir || root.toLowerCase() !== dir.toLowerCase())) cands.push(root + '\\' + s);
  for (var i = 0; i < cands.length; i++) {
    if (exists(cands[i])) return cands[i];
  }
  if (/^mp3[\\\/]/i.test(s) && root) return root + '\\' + s;
  if (/^flac[\\\/]/i.test(s) && dir) return dir + '\\' + s;
  if (dir) return dir + '\\' + s;
  return root ? (root + '\\' + s) : s;
}

function adoptOldCache(track, hit, key) {
  var file = String((hit && hit.f) || '');
  if (!file) return '';

  var cdir = cacheDir();
  if (!cdir) return '';
  var root = cacheRoot();
  var leaf = baseName(file);

  var cands = [cacheAbsPath(file), cdir + '\\' + file];
  if (leaf !== file) cands.push(cdir + '\\' + leaf);
  if (root) {
    cands.push(root + '\\' + file);
    cands.push(root + '\\music\\' + file);
    if (leaf !== file) cands.push(root + '\\music\\' + leaf);
  }

  var src = '';
  for (var i = 0; i < cands.length; i++) {
    if (fileReady(cands[i])) { src = cands[i]; break; }
  }
  if (!src) return '';

  var m = /\.[^.\\\/]+$/.exec(leaf);
  var ext = m ? m[0].toLowerCase() : '.mp3';
  var tdir = audioDirForExt(ext);
  if (!tdir) return src;

  var srcDir = dirOfFile(src);
  if (srcDir.toLowerCase() === tdir.toLowerCase()) return src;

  var name = targetName(track, ext, key);
  var dst = tdir + '\\' + name;
  if (!ensureFolder(tdir)) return src;

  if (!fileReady(dst)) {
    var ok = false;
    try { ok = utils.RenamePath(src, dst); } catch (e) { ok = false; }
    if (!ok || !fileReady(dst)) {
      if (!copyBytesFile(src, dst) || !fileReady(dst)) return src;
    }
  }

  cleanupOldDir(srcDir);
  try { indexPut(key, relCachePath(dst), Number(hit.tagged || 0) === 1, hit.art); } catch (e2) {}
  return dst;
}

function cleanupOldDir(dir) {
  if (!dir) return;

  var low = dir.toLowerCase();
  var cdir = String(cacheDir() || '').toLowerCase();
  var root = String(cacheRoot() || '').toLowerCase();
  if (!cdir || !root) return;
  if (low === cdir || low === root || low === root + '\\music') return;
  var a1 = String(audioDir('mp3') || '').toLowerCase();
  var a2 = String(audioDir('flac') || '').toLowerCase();
  if (low === a1 || low === a2) return;
  if (low.indexOf(cdir + '\\') !== 0 && low.indexOf(root + '\\') !== 0) return;

  if (dirAudioCount(dir) > 0) return;

  var exts = ['jpg', 'jpeg', 'png'];
  for (var i = 0; i < exts.length; i++) {
    var list = [];
    try { list = utils.Glob(dir + '\\*.' + exts[i]) || []; } catch (e) { list = []; }
    for (var k = 0; k < list.length; k++) {
      try { utils.RemovePath(list[k]); } catch (e2) {}
    }
  }

  removeTree(dir);
}

function fileReady(p) {
  var size = 0;
  try { size = utils.GetFileSize(p); } catch (e) { size = 0; }
  return size > 1024;
}

var AUDIO_MIN_BYTES = 4096;
var AUDIO_READ_MAX = 96 * 1024 * 1024;

var AUDIO_EXT_KIND = {
  '.mp3': 'mp3', '.flac': 'flac', '.m4a': 'm4a', '.mp4': 'm4a',
  '.aac': 'aac', '.ogg': 'ogg', '.oga': 'ogg', '.opus': 'ogg',
  '.wav': 'wav', '.ape': 'ape', '.wv': 'wv', '.aiff': 'aiff', '.aif': 'aiff',
  '.wma': 'wma'
};
var AUDIO_KIND_EXT = {
  mp3: '.mp3', flac: '.flac', m4a: '.m4a', aac: '.aac',
  ogg: '.ogg', wav: '.wav', ape: '.ape', wv: '.wv', aiff: '.aiff', wma: '.wma'
};

function extOfPath(p) {
  var m = /\.([a-z0-9]+)$/i.exec(String(p || ''));
  return m ? '.' + m[1].toLowerCase() : '';
}

function audioKindOf(b) {
  if (!b || b.length < 4) return '';
  var b0 = b[0] & 0xFF, b1 = b[1] & 0xFF, b2 = b[2] & 0xFF, b3 = b[3] & 0xFF;
  if (b0 === 0x49 && b1 === 0x44 && b2 === 0x33) return 'mp3';        
  if (b0 === 0x66 && b1 === 0x4C && b2 === 0x61 && b3 === 0x43) return 'flac';  
  if (b0 === 0x4F && b1 === 0x67 && b2 === 0x67 && b3 === 0x53) return 'ogg';   
  if (b0 === 0x52 && b1 === 0x49 && b2 === 0x46 && b3 === 0x46) return 'wav';   
  if (b0 === 0x4D && b1 === 0x41 && b2 === 0x43 && b3 === 0x20) return 'ape';   
  if (b0 === 0x77 && b1 === 0x76 && b2 === 0x70 && b3 === 0x6B) return 'wv';    
  if (b0 === 0x46 && b1 === 0x4F && b2 === 0x52 && b3 === 0x4D) return 'aiff';  
  if (b0 === 0x30 && b1 === 0x26 && b2 === 0xB2 && b3 === 0x75) return 'wma';   
  if (b0 === 0xFF && (b1 & 0xE0) === 0xE0) return 'mp3';
  if (b.length >= 12 && b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) return 'm4a';
  return '';
}

function sniffHint(b) {
  var s = '';
  for (var i = 0; i < Math.min(16, b.length); i++) {
    var c = b[i] & 0xFF;
    s += (c >= 0x20 && c < 0x7F) ? String.fromCharCode(c) : '.';
  }
  var low = s.toLowerCase().replace(/^[.\s]+/, '');
  if (low.indexOf('<!do') === 0 || low.indexOf('<htm') === 0 || low.indexOf('<?xm') === 0) return '网页';
  if (low.charAt(0) === '{' || low.charAt(0) === '[') return 'JSON';
  if (/[a-z]/i.test(s)) return '文本「' + s.trim() + '」';
  return '未知数据 ' + s;
}

function readHead(p, n) {
  n = n || 64;
  try {
    if (typeof utils.OpenBinaryReader !== 'function') return null;
    var rd = utils.OpenBinaryReader(p);
    if (!rd) return null;
    var buf = new Uint8Array(n);
    var got = 0;
    try { got = Number(rd.Read(buf, 0, n)) || 0; } catch (e0) { got = 0; }
    try { rd.Close(); } catch (e1) {}
    if (got <= 0) return null;
    return got >= n ? buf : buf.subarray(0, got);
  } catch (e) { return null; }
}

function sniffAudio(p) {
  var size = 0;
  try { size = utils.GetFileSize(p); } catch (e) { size = 0; }
  if (!size) return { ok: false, size: 0, why: '文件是 0 字节' };
  if (size < AUDIO_MIN_BYTES) return { ok: false, size: size, why: '文件只有 ' + size + ' 字节' };

  var ext = extOfPath(p);
  var extKind = AUDIO_EXT_KIND[ext] || '';

  var b = readHead(p, 64);
  if (!b) {
    if (size > AUDIO_READ_MAX) {
      if (extKind) return { ok: true, size: size, kind: extKind };
      return { ok: false, size: size, why: '文件很大但扩展名不是音频（' + (ext || '无') + '）' };
    }
    try { b = utils.ReadBinaryFile(p); } catch (e) { b = null; }
  }
  if (!b || !b.length) {
    if (extKind) return { ok: true, size: size, kind: extKind };
    return { ok: false, size: size, why: '读不了文件内容，扩展名也不是音频' };
  }

  var kind = audioKindOf(b);
  if (kind) return { ok: true, size: size, kind: kind };
  return { ok: false, size: size, why: '内容不是音频（开头是' + sniffHint(b) + '）' };
}

function ensureAudioExt(track, path, kind, q) {
  var want = AUDIO_KIND_EXT[kind] || '';
  if (!want) return path;
  var cur = extOfPath(path);
  if (cur === want) return path;

  var src = String(path);
  var stem = cur ? src.slice(0, src.length - cur.length) : src;
  var next = stem + want;
  var n = 1;
  while (n < 20) {
    var exists = false;
    try { exists = utils.FileExists(next); } catch (e) { exists = false; }
    if (!exists || next.toLowerCase() === src.toLowerCase()) break;
    n++;
    next = stem + ' (' + n + ')' + want;
  }

  var ok = false;
  try { ok = utils.RenamePath(src, next); } catch (e) { ok = false; }
  if (!ok) return path;

  var key = cacheKeyOf(track, q);
  var idx = cacheIndex();
  if (idx[key]) { idx[key].f = relCachePath(next); saveCacheIndex(); }
  try {
    NM.lx.pushLog('info', '扩展名与内容不符，已改名：' + baseName(src) + ' → ' + baseName(next));
  } catch (e2) {}
  return next;
}

function dropCacheFile(path, key) {
  var rel = relCachePath(path).toLowerCase();
  try { utils.RemovePath(path); } catch (e) {}
  var idx = cacheIndex();
  var dirty = false;
  Object.keys(idx).forEach(function (k) {
    var f = String((idx[k] && idx[k].f) || '').toLowerCase();
    if ((key && k === key) || (rel && f === rel)) { delete idx[k]; dirty = true; }
  });
  if (dirty) saveCacheIndex();
}

function cachePlaylistIndex() {
  try {
    if (!plman || typeof plman.FindPlaylist !== 'function') return -1;
    return plman.FindPlaylist(PLAYLIST_NAME);
  } catch (e) { return -1; }
}

function cleanPlaylistDeadCache() {
  var dirs = cacheAllDirs();
  var idx = cachePlaylistIndex();
  if (!dirs.length || idx < 0) return;

  var prefixes = [];
  for (var d = 0; d < dirs.length; d++) prefixes.push((dirs[d] + '\\').toLowerCase());
  var total = 0;
  try { total = lxItemCount(idx); } catch (e) { return; }
  if (!total) return;

  var dead = [];
  for (var i = 0; i < total; i++) {
    var p = '';
    try {
      var h = plman.GetPlaylistItemHandle(idx, i);
      p = h ? String(h.Path || '') : '';
    } catch (e) { p = ''; }
    if (!p) continue;
    var low = p.toLowerCase();
    var inCache = false;
    for (var q2 = 0; q2 < prefixes.length; q2++) {
      if (low.indexOf(prefixes[q2]) === 0) { inCache = true; break; }
    }
    if (!inCache) continue;
    if (fileReady(p)) continue;
    dead.push(i);
  }
  if (!dead.length) return;

  try { if (plman.UndoBackup) plman.UndoBackup(idx); } catch (e) {}

  var selSnap = lxSnapshotSelection(idx);
  try {
    plman.ClearPlaylistSelection(idx);
    dead.forEach(function (n) { plman.SetPlaylistSelectionSingle(idx, n, true); });
    plman.RemovePlaylistSelection(idx);
    NM.lx.pushLog('info', '已从「' + PLAYLIST_NAME + '」清掉 ' + dead.length + ' 条失效缓存条目');
  } catch (e) {
    NM.lx.pushLog('warn', '清理失效播放列表条目失败：' + ((e && e.message) || e));
  }
  lxRestoreSelection(selSnap);
}

function cachedFileFor(track, q) {
  var dir = cacheDir();
  if (!dir) return null;
  var id = String((track && (track.songmid || track.hash || track.rid || track.id)) || '');
  if (!id) return null;
  var head = String((track && track.source) || '') + '|' + id + '|';
  var idx = cacheIndex();
  var keys = Object.keys(idx);
  var exact = [], other = [];
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k.indexOf(head) !== 0) continue;
    if (k === head + (q || 'auto')) exact.push(k); else other.push(k);
  }
  var all = exact.concat(other);
  for (var j = 0; j < all.length; j++) {
    var f = String((idx[all[j]] && idx[all[j]].f) || '');
    if (!f) continue;
    var p = cacheAbsPath(f);
    if (!p || !fileReady(p)) continue;
    if (!sniffAudio(p).ok) { dropCacheFile(p, all[j]); continue; }
    return { path: p, quality: String(all[j]).slice(head.length) || q };
  }
  return null;
}

function checkExtOn() {
  return propStr('lx.checkExt', '1') !== '0';
}

var SAME_NAME_EXTS = ['.mp3', '.flac', '.m4a', '.aac', '.ogg', '.wav', '.ape',
                      '.mp4', '.oga', '.opus', '.wv', '.aiff', '.aif', '.wma'];

function sameNameInDir(dir, base, preferExt) {
  if (!dir || !base) return '';
  var first = String(preferExt || '').toLowerCase();
  var exts = [], i;
  if (first) exts.push(first);
  for (i = 0; i < SAME_NAME_EXTS.length; i++) {
    if (SAME_NAME_EXTS[i] !== first) exts.push(SAME_NAME_EXTS[i]);
  }
  for (i = 0; i < exts.length; i++) {
    var p = dir + '\\' + base + exts[i];
    var exists = false;
    try { exists = utils.FileExists(p); } catch (e) { exists = false; }
    if (!exists || !fileReady(p)) continue;
    if (!sniffAudio(p).ok) continue;
    return p;
  }
  return '';
}

function cachedByName(track) {
  if (!track) return null;
  var base = docBase(track);
  if (!base) return null;

  var preferFlac = losslessQuality(quality);
  var wantExt = extFor(quality, '');

  if (!checkExtOn()) {
    var kinds = preferFlac ? ['flac', 'mp3'] : ['mp3', 'flac'];
    for (var d = 0; d < kinds.length; d++) {
      var dirAny = audioDir(kinds[d]);
      if (!dirAny) continue;
      var got = sameNameInDir(dirAny, base, wantExt);
      if (got) return { path: got, ext: extOfPath(got) };
    }
    return null;
  }

  var order = [wantExt];
  (preferFlac ? ['.flac'] : ['.mp3', '.flac']).forEach(function (e) {
    if (order.indexOf(e) < 0) order.push(e);
  });
  for (var i = 0; i < order.length; i++) {
    var dir = audioDirForExt(order[i]);
    if (!dir) continue;
    var p = dir + '\\' + base + order[i];
    var exists = false;
    try { exists = utils.FileExists(p); } catch (e) { continue; }
    if (!exists || !fileReady(p)) continue;
    if (!sniffAudio(p).ok) continue;
    return { path: p, ext: order[i] };
  }
  return null;
}

function queryValue(url, name) {
  var m = new RegExp('[?&]' + name + '=([^&#]*)', 'i').exec(String(url || ''));
  return m ? m[1] : null;
}

function urlLacksTicket(url) {
  var vk = queryValue(url, 'vkey');
  return vk !== null && !vk;
}

function looksTrialUrl(url) {
  return /RS0[12][0-9A-Za-z]{5,}/i.test(String(url || ''));
}

function shortUrl(url) {
  var u = String(url || '');
  var q = u.indexOf('?');
  if (q < 0) return u.length > 100 ? u.slice(0, 100) + '…' : u;
  return u.slice(0, Math.min(q, 96)) + '?…（' + (u.length - q - 1) + ' 字节参数）';
}

function badMediaHint(track, url) {
  var src = platformName(track && track.source);
  var out = [];
  out.push('这条直链拿回来的不是能播的音频，' + src + ' 那边多半已经拒绝（HTTP 403 / 需要登录 / 会员专享 / 链接过期）。');
  if (urlLacksTicket(url)) {
    out.push('直链里的 vkey 是空的 —— 平台根本没下发播放凭据，这种链接在 CDN 上必然 403。');
  }
  var enc = (NM.lx && typeof NM.lx.encryptedExt === 'function')
    ? NM.lx.encryptedExt(url) : '';
  if (enc) {
    out.push('这条链接是 QQ 音乐加密格式（' + enc + '），只有 QQ 音乐客户端能解，foobar2000 播不了。');
    out.push('换一个音源脚本，或右键「换源」到别的平台。');
  }
  out.push('坏缓存已经删掉，下次点播会重新下载，不会一直卡在这份坏文件上。');
  out.push('链接：' + shortUrl(url));
  return out.join('\n');
}

function removeTree(p) {
  if (!p) return false;
  var isDir = false;
  try { isDir = !!utils.IsDirectory(p); } catch (e) { isDir = false; }
  if (isDir) {
    var kids = [];
    try { kids = utils.Glob(p + '\\*') || []; } catch (e) { kids = []; }
    for (var i = 0; i < kids.length; i++) removeTree(kids[i]);
  }
  try { return !!utils.RemovePath(p); } catch (e) { return false; }
}

function clearCache() {
  var dirs = cacheAllDirs();
  if (!dirs.length) {
    setStatus('缓存目录不可用', true);
    return;
  }

  var n = 0;
  var seen = Object.create(null);
  var exts = /\.(mp3|flac|m4a|aac|ogg|oga|opus|wav|ape|wv|aiff|aif|wma|part)$/i;
  var skipDirs = { review: 1, bio: 1, artist: 1, covers: 1, doctor: 1, probe: 1, nowplaying: 1, proxy: 1, '.tag': 1 };
  function isDirPath(p) { try { return !!utils.IsDirectory(p); } catch (e) { return false; } }
  function walk(dir) {
    var items = [];
    try { items = utils.Glob(dir + '\\*') || []; } catch (e) { items = []; }
    for (var i = 0; i < items.length; i++) {
      var p = String(items[i] || '');
      if (!p) continue;
      if (isDirPath(p)) {
        var bn = baseName(p).toLowerCase();
        if (skipDirs[bn]) continue;
        walk(p);
        continue;
      }
      var low = p.toLowerCase();
      if (!exts.test(low)) continue;
      if (seen[low]) continue;
      seen[low] = 1;
      if (removeTree(p)) n++;
    }
  }
  for (var di = 0; di < dirs.length; di++) {
    var d = String(dirs[di] || '').replace(/[\\\/]+$/, '');
    if (d) walk(d);
  }

  var idx = cacheIndexFile();
  if (idx) { try { utils.RemovePath(idx); } catch (e) {} }
  var rt = '';
  try { rt = String(cacheRoot() || '').replace(/[\\\/]+$/, ''); } catch (eR) {}
  var legacyIdx = rt ? (rt + '\\index.json') : '';
  if (legacyIdx && (!idx || legacyIdx.toLowerCase() !== idx.toLowerCase())) {
    try { if (utils.FileExists(legacyIdx)) utils.RemovePath(legacyIdx); } catch (e3) {}
  }
  CACHE_INDEX = null;
  setStatus('已清空播放缓存：' + n + ' 项');
}

var withTimeout = NM.lx.withTimeout;

var TAG_TOOL = null;

function tagScriptPath() {
  if (TAG_TOOL !== null) return TAG_TOOL;
  var dirs = [];
  if (lxRoot) dirs.push(lxRoot);
  if (moduleDir) dirs.push(moduleDir);
  var md = String(getP('lx.moduleDir', '') || '').replace(/[\\\/]+$/, '');
  if (md && dirs.indexOf(md) < 0) dirs.push(md);
  for (var i = 0; i < dirs.length; i++) {
    var cands = [dirs[i] + '\\tools\\lx_tag.ps1', dirs[i] + '\\lx_tag.ps1'];
    for (var j = 0; j < cands.length; j++) {
      var exists = false;
      try { exists = utils.FileExists(cands[j]); } catch (e) {}
      if (exists) { TAG_TOOL = cands[j]; return TAG_TOOL; }
    }
  }
  TAG_TOOL = '';
  return '';
}

function powershellExe() {
  var p = 'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
  try { if (utils.FileExists(p)) return p; } catch (e) {}
  return 'powershell.exe';
}

function dateOf(track) {
  if (track && track.source === 'wy') return '';
  var raw = (track && track.raw) || {};
  var album = raw.album || {};
  var list = [raw.time_public, raw.publishTime, raw.publish_time, raw.releaseDate, raw.publish_date,
              album.time_public, album.publishTime, album.publish_time, album.releaseDate];
  for (var i = 0; i < list.length; i++) {
    var v = niceDate(list[i]);
    if (v) return v;
  }
  return '';
}

function niceDate(v) {
  var s = String(v == null ? '' : v).trim();
  if (!s || s === '0' || s === 'null' || s === 'undefined') return '';
  var y = 0, mo = 0, d = 0, m;

  if (/^\d{13}$/.test(s)) {
    var dt = new Date(Number(s));
    if (!isNaN(dt.getTime())) { y = dt.getFullYear(); mo = dt.getMonth() + 1; d = dt.getDate(); }
  } else if (/^\d{10}$/.test(s)) {
    var dt2 = new Date(Number(s) * 1000);
    if (!isNaN(dt2.getTime())) { y = dt2.getFullYear(); mo = dt2.getMonth() + 1; d = dt2.getDate(); }
  } else if ((m = /^(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})/.exec(s))) {
    y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]);
  } else if ((m = /^(\d{4})(\d{2})(\d{2})$/.exec(s))) {
    y = Number(m[1]); mo = Number(m[2]); d = Number(m[3]);
  } else if ((m = /^(\d{4})$/.exec(s))) {
    y = Number(m[1]);
  } else if ((m = /^(\d{4})[-.\/](\d{1,2})/.exec(s))) {
    y = Number(m[1]); mo = Number(m[2]);
  }

  var nowY = new Date().getFullYear();
  if (!y || y < 1900 || y > nowY + 1) return '';
  if (mo < 1 || mo > 12) mo = 0;
  if (d < 1 || d > 31) d = 0;
  if (!mo) return String(y);
  var mm = (mo < 10 ? '0' : '') + mo;
  if (!d) return y + '-' + mm;
  return y + '-' + mm + '-' + ((d < 10 ? '0' : '') + d);
}

function genreOf(track) {
  var raw = (track && track.raw) || {};
  var album = raw.album || {};
  var list = [raw.genre, raw.genreName, album.genre, (track && track.genre)];
  for (var i = 0; i < list.length; i++) {
    var v = String(list[i] == null ? '' : list[i]).trim();
    if (v) return v;
  }
  return '';
}

function tagOn(key, def) { return propOn('lx.' + key, def) ? true : false; }

function tagFlags() {
  return {
    title: tagOn('tagTitle', 1),
    artist: tagOn('tagArtist', 1),
    album: tagOn('tagAlbum', 1),
    albumArtist: tagOn('tagAlbumArtist', 1),
    date: tagOn('tagDate', 1),
    genre: tagOn('tagGenre', 1),
    wordLyric: tagOn('tagWordLyric', 0)
  };
}

var albumArtistCache = Object.create(null);
var ALBUM_ARTIST_TTL = 7 * 24 * 3600 * 1000;

function albumArtistOf(track) {
  if (!track || track.source !== 'wy') return Promise.resolve('');
  var raw = track.raw || {};
  var id = Number(track.albumId || (raw.al && raw.al.id) || (raw.album && raw.album.id) || 0);
  if (!(id > 0)) return Promise.resolve('');
  var key = String(id);
  var hit = albumArtistCache[key];
  if (hit && (Date.now() - hit.at) < ALBUM_ARTIST_TTL) return Promise.resolve(hit.v);
  if (!NM.providers || typeof NM.providers.albumArtist !== 'function') return Promise.resolve('');

  var p = null;
  try { p = NM.providers.albumArtist(id); } catch (e) { return Promise.resolve(''); }
  if (!p || typeof p.then !== 'function') return Promise.resolve('');

  return p.then(function (v) {
    v = String(v || '').trim();
    if (v) albumArtistCache[key] = { at: Date.now(), v: v };
    return v;
  }, function () { return ''; });
}

function lyricAutoOn() { return propOn('lx.lyricAuto', 1); }
function lyricWordFirst() { return propStr('lx.lyricWordFirst', 'word') !== 'line'; }
function lyricPlatformSel() { return String(getP('lx.lyricPlatform', '') || '').trim(); }
function lyricMergeTrans() { return propOn('lx.lyricMergeTrans', 1); }

var lyricInflightMap = Object.create(null);

function lyricTrackKey(track) {
  if (!track) return '';
  return [String(track.source || ''), String(track.id || track.songmid || track.hash || ''), String(track.title || ''), String(track.artist || '')].join('|').toLowerCase();
}

function expandProfilePath(s) {
  return resolveUserPath(s);
}

function profileLyricsDir() {
  var custom = expandProfilePath(getP('lx.lyricDir', ''));
  if (custom) return custom.replace(/[\\\/]+$/, '');
  var prof = String((function () { try { return fb.ProfilePath || ''; } catch (e) { return ''; } })() || '');
  if (prof && !/[\\\/]$/.test(prof)) prof += '\\';
  return prof ? prof + 'lyrics' : '';
}

function profileLyricFile(track) {
  var dir = profileLyricsDir();
  if (!dir) return '';
  var title = String((track && track.title) || '').trim();
  var artist = String((track && track.artist) || '').trim();
  var name = (artist && title) ? (artist + ' - ' + title) : (title || artist || 'track');
  name = name.replace(/[\\\/:*?"<>|]/g, '_').replace(/[\r\n]+/g, ' ').trim();
  if (name.length > 120) name = name.slice(0, 120);
  return name ? (dir + '\\' + name + '.lrc') : '';
}

function saveProfileLyric(track, text) {
  text = String(text || '').trim();
  if (!text) return '';
  var dir = profileLyricsDir();
  var file = profileLyricFile(track);
  if (!dir || !file) return '';
  try { if (!utils.FileExists(dir)) utils.CreateFolder(dir); } catch (eDir) {}
  try {
    if (utils.FileExists(file)) {
      var old = '';
      try { old = String(utils.ReadTextFile(file, 65001) || ''); } catch (eOld) {}
      if (old.replace(/^\uFEFF/, '').trim() === text) return file;
    }
  } catch (eChk) {}
  try {
    if (utils.WriteTextFile(file, text) === false) return '';
  } catch (eW) { return ''; }
  return file;
}

function notifyLyricReady(track, file) {
  try {
    fw_notify('lx_lyric_ready', {
      title: String((track && track.title) || ''),
      artist: String((track && track.artist) || ''),
      source: String((track && track.source) || ''),
      path: String(file || '')
    });
  } catch (eN) {}
}

function lyricNormName(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
}

function lyricBaseNoExt(p) {
  var s = String(p || '');
  var slash = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
  if (slash >= 0) s = s.substring(slash + 1);
  var q = s.lastIndexOf('.');
  if (q > 0) s = s.substring(0, q);
  return s;
}

function lyricStripTrackNo(s) {
  return String(s || '').replace(/^\s*\d{1,3}\s*[._\-、]?\s+/, '');
}

function lyricNameScore(base, title, artist) {
  if (!base) return 0;
  var b = lyricStripTrackNo(base);
  var full = (artist && title) ? (artist + ' - ' + title) : '';
  var full2 = (artist && title) ? (artist + '-' + title) : '';
  if (full && (base === full || b === full || b === full2)) return 9;
  if (title && (base === title || b === title)) return 8;
  if (full && (b.indexOf(full) === 0 || b.indexOf(full) >= 0)) return 7;
  if (artist && title && base.indexOf(artist) >= 0 && base.indexOf(title) >= 0) return 6;
  if (title && base.indexOf(title) >= 0) return 5;
  if (title && title.length >= 4 && base.indexOf(title.substring(0, Math.min(title.length, 8))) >= 0) return 2;
  return 0;
}

function eslProfileLyricHit(track) {
  if (!track) return null;
  var title = lyricNormName(track.title);
  var artist = lyricNormName(track.artist);
  if (!title && !artist) return null;

  var dirs = [];
  var cdir = profileLyricsDir();
  if (cdir) dirs.push(cdir);
  var prof = '';
  try { prof = String(fb.ProfilePath || ''); } catch (eP0) { prof = ''; }
  if (prof) {
    var defDir = prof.replace(/[\\\/]+$/, '') + '\\lyrics';
    if (dirs.length === 0 || dirs[0].toLowerCase() !== defDir.toLowerCase()) dirs.push(defDir);
  }
  function readHit(f) {
    if (!f) return null;
    try {
      if (!utils.FileExists(f)) return null;
      var raw = String(utils.ReadTextFile(f, 65001) || '').replace(/^\uFEFF/, '');
      if (!raw.trim()) return null;
      return { file: f, text: raw };
    } catch (eR) { return null; }
  }
  var direct = profileLyricFile(track);
  var dh = readHit(direct);
  if (dh) return dh;

  var best = '', bestScore = 0;
  for (var di = 0; di < dirs.length; di++) {
    var files = null;
    try { files = utils.Glob(dirs[di] + '\\*'); } catch (eG) { files = null; }
    if (!files || !files.length) continue;
    for (var i = 0; i < files.length; i++) {
      var f = String(files[i] || '');
      var lf = f.toLowerCase();
      if (lf.length < 5) continue;
      var ext = lf.substring(lf.length - 4);
      if (ext !== '.lrc' && ext !== '.txt') continue;
      var base = lyricNormName(lyricBaseNoExt(f));
      var sc = lyricNameScore(base, title, artist);
      if (sc > bestScore) { bestScore = sc; best = f; }
    }
  }
  if (!best || bestScore < 5) return null;
  return readHit(best);
}

function lyricTrackIsNowPlaying(track) {
  if (!track) return false;
  var h = null;
  try { h = nowPlayingHandle(); } catch (eH) { h = null; }
  if (!h) return false;
  var ct = { title: '', artist: '' };
  try { ct.title = String(fb.TitleFormat('%title%').Eval(true) || ''); } catch (eT1) {}
  try { ct.artist = String(fb.TitleFormat('%artist%').Eval(true) || ''); } catch (eT2) {}
  if (ct.title && sameTrackAs(track, ct)) return true;
  try {
    if (isStreamHandle(h) && lxCurrentIsOurs(h) && lastTrack && sameTrackAs(track, lastTrack)) return true;
  } catch (eT3) {}
  return false;
}

function waitEslLyric(track, ms) {
  var deadline = Date.now() + ms;
  return new Promise(function (resolve) {
    (function poll() {
      var hit = eslProfileLyricHit(track);
      if (hit) { resolve(hit); return; }
      if (Date.now() >= deadline) { resolve(null); return; }
      setTimeout(poll, 350);
    })();
  });
}

function tagLyricText(track) {
  if (!track || !lyricAutoOn()) return Promise.resolve('');
  var key = lyricTrackKey(track);
  if (key && lyricInflightMap[key]) return lyricInflightMap[key];

  var hit0 = eslProfileLyricHit(track);
  if (hit0) {
    notifyLyricReady(track, hit0.file);
    return Promise.resolve(hit0.text);
  }

  var eslReq = false;
  if (lyricTrackIsNowPlaying(track) && eslControl()) {
    try { eslReq = eslRequestLyric(track, false); } catch (eER) { eslReq = false; }
  }
  var eslP = eslReq ? waitEslLyric(track, 5000).then(function (hit) {
    if (hit) { notifyLyricReady(track, hit.file); return hit.text; }
    return '';
  }, function () { return ''; }) : Promise.resolve('');

  var outP = eslP.then(function (eslText) {
    if (eslText) return eslText;

    var late = eslProfileLyricHit(track);
    if (late) { notifyLyricReady(track, late.file); return late.text; }

    var opts = {
      wordFirst: lyricWordFirst(),
      platform: lyricPlatformSel(),
      mergeTranslation: lyricMergeTrans()
    };
    var p = null;
    try {
      if (NM.providers && typeof NM.providers.lyricEx === 'function') p = NM.providers.lyricEx(track, opts);
      else if (NM.providers && typeof NM.providers.lyric === 'function') p = NM.providers.lyric(track);
    } catch (e) { p = null; }
    if (!p || typeof p.then !== 'function') return '';
    return withTimeout(p, 12000, '取歌词').then(function (r) {
      var late2 = eslProfileLyricHit(track);
      if (late2) { notifyLyricReady(track, late2.file); return late2.text; }
      var text = String((r && r.lyric) || '').trim();
      if (!text) return '';
      var saved = saveProfileLyric(track, text);
      notifyLyricReady(track, saved);
      return text;
    }, function () { return ''; });
  });
  if (key) lyricInflightMap[key] = outP;
  outP.then(function () { if (key) delete lyricInflightMap[key]; },
            function () { if (key) delete lyricInflightMap[key]; });
  return outP;
}

function prefetchCurrentLyric() {
  if (!lyricAutoOn()) return;
  var t = null;
  try { t = targetTrack(); } catch (e) { t = null; }
  if (!t) {
    try { if (lastTrack) t = lastTrack; } catch (e2) {}
  }
  if (!t || (!t.title && !t.artist)) return;
  try { prepareTagData(t); } catch (e3) {}
}

var txMetaCache = Object.create(null);
var txMetaInflight = Object.create(null);
var TX_META_TTL = 7 * 24 * 3600 * 1000;

function txMetaOf(track) {
  if (!track || !track.title) return Promise.resolve(null);
  var key = normLoose(track.title) + '|' + normLoose(track.artist || '');
  var hit = txMetaCache[key];
  if (hit && (Date.now() - hit.at) < TX_META_TTL) return Promise.resolve(hit);
  if (txMetaInflight[key]) return txMetaInflight[key];
  if (!NM.providers || typeof NM.providers.searchOne !== 'function') return Promise.resolve(null);

  var kw = [track.title, track.artist].filter(Boolean).join(' ');
  var p = null;
  try { p = NM.providers.searchOne('tx', kw, 1, 8); } catch (e) { return Promise.resolve(null); }
  if (!p || typeof p.then !== 'function') return Promise.resolve(null);

  p = p.then(function (list) {
    list = list || [];
    var t1 = normLoose(track.title);
    var a2 = normLoose(track.artist || '');
    var d2 = Number(track.duration) || 0;
    var best = null, bestScore = 0;
    for (var i = 0; i < list.length; i++) {
      var t = list[i] || {};
      var tname = normLoose(t.title);
      var score = 0;
      if (tname && tname === t1) score += 2.2;
      else if (tname && t1 && tname.indexOf(t1) >= 0) score += 1.2;
      var a1 = normLoose(t.artist || '');
      if (a1 && a2 && (a1.indexOf(a2) >= 0 || a2.indexOf(a1) >= 0)) score += 1.0;
      var d1 = Number(t.duration) || 0;
      if (d1 && d2) {
        var dd = Math.abs(d1 - d2);
        score += dd <= 3 ? 1.0 : (dd <= 8 ? 0.3 : -1.2);
      }
      if (score > bestScore) { bestScore = score; best = t; }
    }
    if (!best || bestScore < 1.8) return null;
    var raw = best.raw || {};
    var alb = raw.album || {};
    var rec = {
      at: Date.now(),
      DATE: niceDate(raw.time_public || raw.publishTime),
      ALBUM: String(alb.name || '').replace(/<[^>]+>/g, '').trim()
    };
    if (!rec.DATE && !rec.ALBUM) return null;
    txMetaCache[key] = rec;
    return rec;
  }, function () { return null; });

  txMetaInflight[key] = p;
  p.then(function () { delete txMetaInflight[key]; }, function () { delete txMetaInflight[key]; });
  return p;
}

function tagMetaOf(track) {
  var out = { fields: {}, source: '' };
  if (!track || (track.source !== 'wy' && !track._needTxDate)) return Promise.resolve(out);
  return txMetaOf(track).then(function (tx) {
    if (!tx) return out;
    if (tx.DATE && !dateOf(track)) out.fields.DATE = tx.DATE;
    if (tx.ALBUM && !String((track && track.album) || '').trim()) out.fields.ALBUM = tx.ALBUM;
    if (out.fields.DATE || out.fields.ALBUM) out.source = 'tx';
    return out;
  }, function () { return out; });
}

var IC_CHECK = '\uE73A';
var IC_BOX = '\uE739';

function drawCheckGlyphAt(gr, x, y, w, h, on, hot) {
  var col = on ? C.accent : (hot ? C.accent : C.text);
  var sz = Math.max(w, h) + 8;
  gr.DrawText(on ? IC_CHECK : IC_BOX, F.mdl2, col,
                 x + Math.round((w - sz) / 2), y + Math.round((h - sz) / 2),
                 sz, sz, FLAG_CENTER);
}

function drawCheckGlyph(gr, r, on, hot) {
  if (!r) return;
  drawCheckGlyphAt(gr, r.x, r.y, r.w, r.h, on, hot);
}

function fetchLyricText(track) {
  return tagLyricText(track);
}

function ensureCoverFile(track) {
  return trackCoverUrl(track).then(function (url) {
    if (!url) return '';
    return coverDownload(url);
  });
}

function softTimeout(pr, ms) {
  return new Promise(function (resolve) {
    var done = false;
    var t = setTimeout(function () {
      if (done) return;
      done = true;
      resolve(null);
    }, ms);
    pr.then(function (v) {
      if (done) return;
      done = true;
      clearTimeout(t);
      resolve(v);
    }, function () {
      if (done) return;
      done = true;
      clearTimeout(t);
      resolve(null);
    });
  });
}

function prepareTagData(track) {
  var tf = tagFlags();
  var lyr = Promise.resolve('');
  var cov = Promise.resolve('');
  var aa = Promise.resolve('');
  try { lyr = tagLyricText(track); } catch (e) { lyr = Promise.resolve(''); }
  try { cov = (EMBED_COVER || PUSH_COVER) ? ensureCoverFile(track) : Promise.resolve(''); } catch (e) { cov = Promise.resolve(''); }
  try { aa = tf.albumArtist ? albumArtistOf(track) : Promise.resolve(''); } catch (e) { aa = Promise.resolve(''); }
  lyr = lyr.then(null, function () { return ''; });
  cov = cov.then(null, function () { return ''; });
  aa = aa.then ? aa.then(null, function () { return ''; }) : Promise.resolve('');

  var needMeta = !!(track && (track.source === 'wy' || track._needTxDate));
  var metaP = needMeta ? softTimeout(tagMetaOf(track), 4500) : Promise.resolve(null);

  return Promise.all([lyr, cov, metaP, aa]).then(function (a) {
    var m = a[2] || null;
    var lyric = String(a[0] || '');
    var cover = String(a[1] || '');
    var fields = (m && m.fields) || {};
    return { lyric: lyric, cover: cover, fields: fields, albumArtist: String(a[3] || '') };
  }, function () {
    return { lyric: '', cover: '', fields: {}, albumArtist: '' };
  });
}

function writeTags(track, dest, preset) {
  var tool = tagScriptPath();
  if (!tool) return Promise.resolve({ ok: false, missing: true, reason: '未找到 tools\\lx_tag.ps1' });
  var dir = cacheDir();
  if (!dir) return Promise.resolve({ ok: false, reason: '缓存目录不可用' });

  var work = dir + '\\.tag';
  try { utils.CreateFolder(work); } catch (e) {}
  var jobFile = work + '\\job.json';
  var lyricFile = work + '\\lyric.txt';

  preset = preset || {};
  var tf = tagFlags();
  var lyrP = (typeof preset.lyric === 'string')
    ? Promise.resolve(preset.lyric)
    : tagLyricText(track);
  var covP = (typeof preset.cover === 'string')
    ? Promise.resolve(preset.cover)
    : (EMBED_COVER ? ensureCoverFile(track) : Promise.resolve(''));
  var aaP = (typeof preset.albumArtist === 'string')
    ? Promise.resolve(preset.albumArtist)
    : (tf.albumArtist ? albumArtistOf(track) : Promise.resolve(''));

  return lyrP.then(function (lrc) {
    var lf = '';
    if (lrc) {
      try { if (utils.WriteTextFile(lyricFile, lrc) !== false) lf = lyricFile; } catch (e) { lf = ''; }
    }
    return covP.then(function (c) {
      return { lf: lf, cover: c || '' };
    });
  }).then(function (f) {
    return (aaP.then ? aaP : Promise.resolve('')).then(function (aa) {
    var job = {
      file: dest,
      title: tf.title ? String(track.title || '') : '',
      artist: tf.artist ? artistText(track) : '',
      album: tf.album ? String(track.album || '') : '',
      albumArtist: tf.albumArtist ? String(aa || '') : '',
      date: tf.date ? (dateOf(track) || String((preset.fields && preset.fields.DATE) || '')) : '',
      genre: tf.genre ? genreOf(track) : '',
      lyricFile: f.lf,
      coverFile: f.cover
    };
    try {
      if (utils.WriteTextFile(jobFile, JSON.stringify(job)) === false) throw new Error('写入失败');
    } catch (e) {
      return { ok: false, reason: '写 job.json 失败' };
    }

    return NM.sys.run(powershellExe(),
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', tool, '-job', jobFile],
      45000).then(function (r) {
      var out = String((r && r.stdout) || '');
      var errText = String((r && r.stderr) || '');
      if (/^OK/m.test(out)) {
        var mc = /cover=(\d+)/.exec(out);
        return { ok: true, cover: !!(mc && Number(mc[1]) > 0) };
      }
      if (/^SKIP/m.test(out)) {
        var m2 = /^SKIP:?\s*(.*)$/m.exec(out);
        return { ok: false, skip: true, reason: (m2 && m2[1]) || '该格式暂不支持写标签' };
      }
      return {
        ok: false,
        reason: (out || errText || ('powershell exit ' + (r && r.exitCode))).replace(/\s+/g, ' ').slice(0, 160)
      };
    }, function (e) {
      return { ok: false, reason: (e && e.message) || String(e) };
    });
    });
  });
}

function embedCoverEnabled() {
  try { return Number(getP('lx.embedCover', 1)) !== 0; } catch (e) { return true; }
}
var EMBED_COVER = embedCoverEnabled();

function pushCoverEnabled() {
  try { return Number(getP('lx.pushCover', 0)) !== 0; } catch (e) { return false; }
}
var PUSH_COVER = pushCoverEnabled();

var TAG_VERSION = 4;

function fbHandleListOf(handle) {
  var hl = null;
  try { hl = new FbMetadbHandleList(); } catch (e) { hl = null; }
  if (hl && handle) {
    var added = false;
    try { if (typeof hl.Add === 'function') { hl.Add(handle); added = true; } } catch (eAdd) { }
    if (!added) hl = null;
  }
  if (!hl) {
    try {
      hl = fb.CreateHandleList();
      if (hl && handle) hl.Add(handle);
    } catch (e2) { hl = null; }
  }
  return hl;
}

function fbTagName(k) {
  if (k === 'TRACK') return 'TRACKNUMBER';
  if (k === 'TRACKTOTAL') return 'TOTALTRACKS';
  if (k === 'DISCTOTAL') return 'TOTALDISCS';
  return k;
}

function buildTagFields(track, data) {
  var fields = {};
  var tf = tagFlags();
  var title = String((track && track.title) || '').trim();
  var artist = artistText(track).trim();
  var album = String((track && track.album) || '').trim();
  var aa = String((data && data.albumArtist) || '').trim();
  var date = dateOf(track);
  var genre = genreOf(track);
  var lyric = String((data && data.lyric) || '').trim();
  if (tf.title && title) fields.TITLE = title;
  if (tf.artist && artist) fields.ARTIST = artist;
  if (tf.album && album) fields.ALBUM = album;
  if (tf.albumArtist && aa) fields.ALBUMARTIST = aa;
  if (tf.date && date) fields.DATE = date;
  if (tf.genre && genre) fields.GENRE = genre;
  if (lyric) fields.LYRICS = lyric;

  var extra = (data && data.fields) || null;
  if (extra) {
    Object.keys(extra).forEach(function (k) {
      var v = extra[k] == null ? '' : String(extra[k]).trim();
      if (v) fields[fbTagName(k)] = v;
    });
  }

  return fields;
}

function writeTagsByFoobar(handle, track, data) {
  if (!handle) return { ok: false, reason: '还没进播放列表' };
  if (typeof FbMetadbHandleList === 'undefined') {
    return { ok: false, reason: '当前 JSplitter 没有 FbMetadbHandleList' };
  }

  var fields = buildTagFields(track, data);
  var keys = Object.keys(fields);
  if (!keys.length) return { ok: false, reason: '没有可写的字段' };

  var hl = fbHandleListOf(handle);
  if (!hl) return { ok: false, reason: '拿不到 FbMetadbHandleList' };

  try {
    hl.UpdateFileInfoFromJSON(JSON.stringify(fields));
  } catch (e) {
    return { ok: false, reason: 'UpdateFileInfoFromJSON：' + ((e && e.message) || e) };
  }

  return { ok: true, fields: keys.length };
}

function embedCover(handle, track, dest, data) {
  if (!EMBED_COVER) return Promise.resolve({ ok: false, skipped: true, reason: '没开启封面嵌入（lx.embedCover=0）' });
  var cf = String((data && data.cover) || '');
  if (!cf || !fileReady(cf)) return Promise.resolve({ ok: false, reason: '没取到封面（网络没拿到图）' });

  var path = String(dest || '');
  if (!path) {
    try { path = String(handle && handle.Path || ''); } catch (e) { path = ''; }
  }
  if (!path) return attachImageAsync(handle, cf, '没有缓存文件路径');

  var tf0 = tagFlags();
  var fields = {};
  if (tf0.title) fields.TITLE = String((track && track.title) || '');
  if (tf0.artist) fields.ARTIST = artistText(track);
  if (tf0.album) fields.ALBUM = String((track && track.album) || '');
  if (tf0.albumArtist) fields.ALBUMARTIST = String((data && data.albumArtist) || '');
  if (tf0.date) fields.DATE = dateOf(track);
  if (tf0.genre) fields.GENRE = genreOf(track);
  fields.LYRICS = String((data && data.lyric) || '');
  var xf = (data && data.fields) || null;
  if (xf) {
    Object.keys(xf).forEach(function (k) {
      var v = xf[k] == null ? '' : String(xf[k]).trim();
      if (v) fields[k] = v;
    });
  }

  return new Promise(function (resolve) {
    var tries = 0;
    (function attempt() {
      var js = null;
      try { js = embedCoverToFile(track, path, cf, fields); }
      catch (e) { js = { ok: false, reason: (e && e.message) || String(e) }; }
      if (js && js.ok) { resolve(js); return; }

      if (js && js.busy && ++tries < 3) { setTimeout(attempt, 180); return; }

      NM.lx.pushLog('warn', '内置写入器没成功（' + ((js && js.reason) || '未知') + '），改试 PowerShell');

      if (tagScriptPath()) {
        writeTags(track, path, data).then(function (r) {
          if (r && r.ok && r.cover) resolve({ ok: true, how: 'PowerShell 写入器' });
          else resolve(attachImageAsync(handle, cf, (r && r.reason) || 'PowerShell 写入器没写入封面'));
        }, function (e) {
          resolve(attachImageAsync(handle, cf, (e && e.message) || 'PowerShell 写入器异常'));
        });
        return;
      }

      resolve(attachImageAsync(handle, cf, '内置写入器：' + ((js && js.reason) || '失败')));
    })();
  });
}

function attachImageAsync(handle, coverFile, why) {
  var pre = why ? why + '；' : '';
  if (!handle || typeof FbMetadbHandleList === 'undefined') {
    return Promise.resolve({ ok: false, reason: pre + '没有 FbMetadbHandleList' });
  }
  var hl = fbHandleListOf(handle);
  if (!hl || typeof hl.AttachImage !== 'function') {
    return Promise.resolve({ ok: false, reason: pre + '组件没有 AttachImage' });
  }

  var ok = false;
  try { ok = hl.AttachImage(coverFile, 0) !== false; } catch (e) { ok = false; }
  if (!ok) return Promise.resolve({ ok: false, reason: pre + 'AttachImage 调用失败' });

  return new Promise(function (resolve) {
    setTimeout(function () {
      try { hl.RefreshStats(); } catch (e) {}
      resolve({ ok: true, how: 'AttachImage（异步）' });
    }, 700);
  });
}

function lxItemCount(idx) {
  var n = null;
  try { n = plman.GetPlaylistItemCount(idx); } catch (e1) { n = null; }
  if (typeof n === 'number' && n >= 0) return n;
  try { n = plman.PlaylistItemCount(idx); } catch (e2) { n = null; }
  if (typeof n === 'number' && n >= 0) return n;
  try { n = plman.PlaylistItemCount; } catch (e3) { n = null; }
  if (typeof n === 'number' && n >= 0) return n;
  return -1;
}

function lxPathOfHandle(h) {
  var p = '';
  try { p = h ? String(h.Path || '') : ''; } catch (e0) { p = ''; }
  if (!p) { try { p = h ? String(h.RawPath || '') : ''; } catch (e1) { p = ''; } }
  return p;
}

function lxPlaylistPaths(idx) {
  var out = [];
  if (idx == null || idx < 0) return out;

  var list = null;
  try { list = plman.GetPlaylistItems(idx); } catch (eL) { list = null; }

  if (list) {
    try {
      var arr = (typeof list.Convert === 'function') ? list.Convert() : null;
      if (arr && typeof arr.length === 'number' && arr.length > 0) {
        out = [];
        for (var a = 0; a < arr.length; a++) out.push(lxPathOfHandle(arr[a]));
        if (out.length) return out;
      }
    } catch (e1) { }

    try {
      var cnt = 0;
      try { cnt = Number(list.Count); } catch (e2) { cnt = 0; }
      if (!(cnt > 0)) { try { cnt = Number(list.Count()); } catch (e3) { cnt = 0; } }
      if (cnt > 0) {
        out = [];
        for (var i = 0; i < cnt; i++) {
          var h = null;
          try { h = list.Item(i); } catch (e4) { h = null; }
          if (!h) { try { h = list.get_Item(i); } catch (e5) { h = null; } }
          out.push(lxPathOfHandle(h));
        }
        if (out.length) return out;
      }
    } catch (e6) { }
  }

  var n = lxItemCount(idx);
  if (n < 0) n = 0;
  out = [];
  for (var k = 0; k < n; k++) {
    var pth = '';
    try { pth = lxPathOfHandle(plman.GetPlaylistItemHandle(idx, k)); } catch (e7) { pth = ''; }
    out.push(pth);
  }
  return out;
}

function playlistIndexOfPath(idx, path) {
  var low = String(path || '').toLowerCase();
  if (!low) return -1;
  var paths = lxPlaylistPaths(idx);
  for (var i = 0; i < paths.length; i++) {
    if (paths[i] && paths[i].toLowerCase() === low) return i;
  }
  return -1;
}

function lxBaseOfPath(p) {
  var s = String(p || '');
  if (!s) return '';
  s = s.replace(/[?#].*$/, '');
  var i = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
  var name = i >= 0 ? s.slice(i + 1) : s;
  return name.replace(/\.[A-Za-z0-9]{1,5}$/, '');
}

function playlistIndexOfBase(idx, base) {
  var b = String(base || '').toLowerCase();
  if (!b) return -1;
  var paths = lxPlaylistPaths(idx);
  for (var i = 0; i < paths.length; i++) {
    var pth = paths[i];
    if (!pth) continue;
    if (/^https?:\/\//i.test(pth)) continue;
    if (lxBaseOfPath(pth).toLowerCase() === b) return i;
  }
  return -1;
}

var LX_URL_MAP = null;
var LX_URL_MAP_BASE = null;

function lxUrlMapFile() {
  var d = cacheDir();
  return d ? (d + '\\urlmap.json') : '';
}

function lxUrlMapLoad() {
  if (LX_URL_MAP) return LX_URL_MAP;
  LX_URL_MAP = {};
  LX_URL_MAP_BASE = null;
  var f = lxUrlMapFile();
  if (!f) return LX_URL_MAP;
  try {
    if (!utils.FileExists(f)) return LX_URL_MAP;
    var j = JSON.parse(String(utils.ReadTextFile(f, 65001) || '{}').replace(/^﻿/, ''));
    if (j && j.items && typeof j.items === 'object') LX_URL_MAP = j.items;
  } catch (e) { }
  return LX_URL_MAP;
}

function lxUrlFileKey(u) {
  var s = String(u || '');
  if (!s) return '';
  s = s.replace(/[?#].*$/, '');
  try { s = decodeURIComponent(s); } catch (e0) { }
  var i = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
  var n = (i >= 0 ? s.slice(i + 1) : s).toLowerCase();
  if (!n || !/\.(mp3|flac|m4a|aac|ogg|opus|wav|wma|ape)$/.test(n)) return '';
  return n;
}

function lxUrlMapBaseIndex() {
  if (LX_URL_MAP_BASE) return LX_URL_MAP_BASE;
  var out = {};
  var m = lxUrlMapLoad();
  Object.keys(m).forEach(function (k) {
    var b = lxUrlFileKey(k);
    if (b && !out[b]) out[b] = k;
  });
  LX_URL_MAP_BASE = out;
  return out;
}

function lxUrlMapLookup(url) {
  var m = lxUrlMapLoad();
  var p = String(url || '');
  if (!p) return null;
  var cands = [p, p.toLowerCase()];
  try {
    var dec = decodeURIComponent(p);
    if (dec !== p) cands.push(dec, dec.toLowerCase());
  } catch (e1) { }
  try {
    var enc = encodeURI(p);
    if (enc !== p) cands.push(enc, enc.toLowerCase());
  } catch (e2) { }
  for (var i = 0; i < cands.length; i++) {
    var hit = m[cands[i]];
    if (hit && hit.tr) return hit;
  }
  var b = lxUrlFileKey(p);
  if (b) {
    var bk = lxUrlMapBaseIndex()[b];
    if (bk) {
      var hit2 = m[bk];
      if (hit2 && hit2.tr) return hit2;
    }
  }
  return null;
}

function lxUrlMapSave() {
  var f = lxUrlMapFile();
  if (!f) return;
  try {
    ensureFolder(dirOfFile(f));
    utils.WriteTextFile(f, JSON.stringify({ v: 1, items: LX_URL_MAP }));
  } catch (e) { }
}

function lxSlimTrack(t) {
  var o = {};
  ['source', 'songmid', 'songId', 'mediaMid', 'albumId', 'id', 'hash', 'rid', 'types',
   'title', 'artist', 'album', 'duration', 'pic', 'cover', 'raw'].forEach(function (k) {
    if (t[k] != null) o[k] = t[k];
  });
  return o;
}

function nowInfoRemember(url, track) {
  var u = String(url || '');
  if (!u || !/^https?:\/\//i.test(u) || !track) return;
  var artist = '';
  try { artist = String(track.artist || ''); } catch (e0) { artist = ''; }
  var title = String(track.title || '');
  if (!artist && !title) return;
  var db = nowInfoRead();
  if (!db.items) db.items = {};
  db.items[u.toLowerCase()] = {
    artist: artist,
    title: title,
    album: String(track.album || ''),
    cover: String(track.cover || track.pic || ''),
    ts: Date.now()
  };
  var keys = Object.keys(db.items);
  if (keys.length > NOW_ITEMS_MAX) {
    keys.sort(function (a, b) { return (Number(db.items[b].ts) || 0) - (Number(db.items[a].ts) || 0); });
    keys.slice(NOW_ITEMS_MAX).forEach(function (k) { delete db.items[k]; });
  }
  try { nowInfoWrite(db); } catch (e1) { }
}

var LX_QUEUED = {};
var LX_QUEUED_MAX = 300;

function lxQueueRemember(url, track) {
  var k = String(url || '').toLowerCase();
  if (!k || !track) return;
  try { LX_QUEUED[k] = lxSlimTrack(track); } catch (e) { return; }
  var keys = Object.keys(LX_QUEUED);
  var over = keys.length - LX_QUEUED_MAX;
  if (over > 0) {
    for (var i = 0; i < over && i < keys.length; i++) delete LX_QUEUED[keys[i]];
  }
}

function lxUrlMapPut(url, track) {
  var u = String(url || '');
  if (!track || !/^https?:\/\//i.test(u)) return;
  var m = lxUrlMapLoad();
  try {
    m[u] = { t: Date.now(), tr: lxSlimTrack(track) };
  } catch (e) { return; }
  LX_URL_MAP_BASE = null;
  var keys = Object.keys(m);
  if (keys.length > 400) {
    keys.sort(function (a, b) { return (m[b].t || 0) - (m[a].t || 0); });
    keys.slice(400).forEach(function (k) { delete m[k]; });
  }
  lxUrlMapSave();
}

var LX_URL_TTL = 30 * 60 * 1000;
var LX_URL_MAP_MAX = 100;
var lxSweepAt = 0;

function lxSnapshotSelection(idx) {
  var snap = { idx: idx, paths: [], focusPath: '' };
  if (idx == null || idx < 0) return snap;
  try {
    var n = lxItemCount(idx);
    if (n <= 0) return snap;
    for (var i = 0; i < n; i++) {
      var sel = false;
      try { sel = plman.IsPlaylistItemSelected(idx, i); } catch (e1) { sel = false; }
      if (!sel) continue;
      var h = null;
      try { h = plman.GetPlaylistItemHandle(idx, i); } catch (e2) { h = null; }
      var p = lxPathOfHandle(h);
      if (p) snap.paths.push(p);
    }
    try {
      var fi = plman.GetPlaylistFocusItemIndex(idx);
      if (fi >= 0 && fi < n) snap.focusPath = lxPathOfHandle(plman.GetPlaylistItemHandle(idx, fi));
    } catch (e3) { }
  } catch (e4) { }
  return snap;
}

function lxRestoreSelection(snap) {
  if (!snap || !snap.paths.length) return 0;
  var idx = snap.idx;
  var restored = 0, focusRow = -1;
  try {
    if (idx == null || idx < 0 || idx >= plman.PlaylistCount) return 0;
    var want = {};
    for (var k = 0; k < snap.paths.length; k++) want[snap.paths[k]] = 1;
    var n = lxItemCount(idx);
    for (var i = 0; i < n; i++) {
      var h = null;
      try { h = plman.GetPlaylistItemHandle(idx, i); } catch (e1) { h = null; }
      var p = lxPathOfHandle(h);
      if (!p || !want[p]) continue;
      try { plman.SetPlaylistSelectionSingle(idx, i, true); } catch (e2) { continue; }
      if (focusRow < 0 || (snap.focusPath && p === snap.focusPath)) focusRow = i;
      restored++;
    }
    if (focusRow > -1) {
      try { plman.SetPlaylistFocusItem(idx, focusRow); } catch (e3) { }
    }
  } catch (e4) { }
  return restored;
}

function lxSweepStaleUrls(force) {
  var now = Date.now();
  if (!force && now - lxSweepAt < 60 * 1000) return;
  lxSweepAt = now;

  var m = lxUrlMapLoad();
  var keys = Object.keys(m);
  if (!keys.length) return;

  var keepTry = {};
  try {
    var tidx = playlistIndexByName(PLAYLIST_TRY, false);
    if (tidx >= 0) {
      var tps = lxPlaylistPaths(tidx);
      for (var ti = 0; ti < tps.length; ti++) {
        var tu = String(tps[ti] || '').toLowerCase();
        if (tu) keepTry[tu] = 1;
      }
    }
  } catch (eTK) { }

  var idx = -1;
  try { idx = plman.FindPlaylist(PLAYLIST_NAME); } catch (e0) { idx = -1; }

  var playingPath = '';
  if (idx >= 0) {
    try {
      if (plman.PlayingPlaylist === idx && plman.PlayingItemIndex >= 0) {
        var ph = plman.GetPlaylistItemHandle(idx, plman.PlayingItemIndex);
        if (ph) playingPath = String(ph.Path || '');
      }
    } catch (e1) { }
  }

  var dead = {};
  keys.forEach(function (k) {
    if (k === playingPath) return;
    var it = m[k] || {};
    if (now - (Number(it.t) || 0) > LX_URL_TTL) dead[k] = 1;
  });

  var alive = [];
  keys.forEach(function (k) { if (!dead[k]) alive.push(k); });
  if (alive.length > LX_URL_MAP_MAX) {
    alive.sort(function (a, b) { return (Number(m[a].t) || 0) - (Number(m[b].t) || 0); });
    var over = alive.length - LX_URL_MAP_MAX;
    for (var oi = 0; oi < over; oi++) {
      if (alive[oi] === playingPath) continue;
      if (keepTry[String(alive[oi]).toLowerCase()]) continue;
      dead[alive[oi]] = 1;
    }
  }

  var deadKeys = Object.keys(dead);
  if (!deadKeys.length) return;

  var removed = 0;
  if (idx >= 0) {
    var n = 0;
    try { n = lxItemCount(idx); } catch (e2) { n = 0; }
    var bad = [];
    for (var i = 0; i < n; i++) {
      var h = null;
      try { h = plman.GetPlaylistItemHandle(idx, i); } catch (e3) { h = null; }
      if (!h) continue;
      var pth = '';
      try { pth = String(h.Path || ''); } catch (e4) { pth = ''; }
      if (pth && dead[pth]) bad.push(i);
    }
    if (bad.length) {
      var selSnap = lxSnapshotSelection(idx);
      try {
        plman.UndoBackup(idx);
        plman.ClearPlaylistSelection(idx);
        for (var b = 0; b < bad.length; b++) {
          try { plman.SetPlaylistSelectionSingle(idx, bad[b], true); } catch (e5) { }
        }
        plman.RemovePlaylistSelection(idx, false);
        removed = bad.length;
      } catch (e6) { removed = 0; }
      lxRestoreSelection(selSnap);
    }
  }

  deadKeys.forEach(function (k) {
    if (!keepTry[String(k).toLowerCase()]) delete m[k];
  });
  LX_URL_MAP_BASE = null;
  lxUrlMapSave();

  if (removed) {
    try {
      NM.lx.pushLog('info', '清理过期直链：' + removed + ' 条（超过 ' + Math.round(LX_URL_TTL / 60000) + ' 分钟）');
    } catch (e7) { }
  }
}

var LX_LIST_KEEP = 30;
var lxTrimBusy = false;

function lxItemIsOurs(path, um, paths) {
  var pth = String(path || '');
  if (!pth) return false;

  if (/^https?:\/\//i.test(pth)) return true;

  var low = pth.toLowerCase();
  if (paths[low]) return true;

  var dirs = [];
  try { dirs.push(String(cacheDir() || '')); } catch (e1) { }
  try { dirs.push(String(cacheRoot() || '')); } catch (e2) { }
  for (var i = 0; i < dirs.length; i++) {
    var d = dirs[i].replace(/[\\\/]+$/, '').toLowerCase();
    if (d.length < 4) continue;
    if (low.indexOf(d + '\\') === 0 || low.indexOf(d + '/') === 0) return true;
  }
  return false;
}

function lxTrimPlaylist(idx) {
  if (idx == null || idx < 0 || lxTrimBusy) return 0;

  var allPaths = lxPlaylistPaths(idx);
  var n = allPaths.length;
  if (n <= LX_LIST_KEEP) return 0;

  var um = null, paths = null;
  try { um = lxUrlMapLoad(); } catch (eU) { um = {}; }
  try { paths = lxPathKeyMap(); } catch (eP) { paths = {}; }

  var playingItem = -1;
  try {
    if (plman.PlayingPlaylist === idx) playingItem = plman.PlayingItemIndex;
  } catch (e1) { }

  var ours = [];
  for (var i = 0; i < n; i++) {
    var pth = allPaths[i] || '';
    if (!pth) continue;
    if (lxItemIsOurs(pth, um, paths)) ours.push(i);
  }

  var over = ours.length - LX_LIST_KEEP;
  if (over <= 0) return 0;

  var bad = [];
  for (var k = 0; k < ours.length && bad.length < over; k++) {
    if (ours[k] === playingItem) continue;
    bad.push(ours[k]);
  }
  if (!bad.length) return 0;

  lxTrimBusy = true;
  var removed = 0;
  var selSnap = lxSnapshotSelection(idx);
  try {
    var cntBefore = 0;
    try { cntBefore = lxItemCount(idx); } catch (eB) { cntBefore = 0; }
    plman.UndoBackup(idx);
    plman.ClearPlaylistSelection(idx);
    for (var b = 0; b < bad.length; b++) {
      try { plman.SetPlaylistSelectionSingle(idx, bad[b], true); } catch (e3) { }
    }
    plman.RemovePlaylistSelection(idx, false);
    var cntAfter = cntBefore;
    try { cntAfter = lxItemCount(idx); } catch (eA) { cntAfter = cntBefore; }
    removed = cntBefore - cntAfter;
  } catch (e4) { removed = 0; }
  lxTrimBusy = false;
  lxRestoreSelection(selSnap);

  if (removed > 0) {
    try {
      NM.lx.pushLog('info', '播放列表只保留最近 ' + LX_LIST_KEEP + ' 条，已清掉 ' + removed + ' 条');
    } catch (e5) { }
    try { lxPathKeyCache = null; } catch (e6) { }
  } else if (bad.length) {
    try { NM.lx.pushLog('warn', '播放列表裁剪没生效（选中 ' + bad.length + ' 条，实际删掉 0 条）'); } catch (e7) { }
  }
  return removed;
}

function lxUrlMapGet(url) {
  var hit = lxUrlMapLookup(url);
  if (!hit || !hit.tr) return null;
  var tr = hit.tr;
  return (tr.songmid || tr.id || tr.hash || tr.rid) ? tr : null;
}

var lxPathKeyCache = null, lxPathKeyAt = 0;

function lxPathKeyMap() {
  var now = Date.now();
  if (lxPathKeyCache && now - lxPathKeyAt < 30000) return lxPathKeyCache;
  var out = {};
  try {
    var ci = cacheIndex();
    Object.keys(ci).forEach(function (k) {
      var it = ci[k];
      if (!it || !it.f) return;
      var abs = '';
      try { abs = cacheAbsPath(it.f); } catch (e) { abs = ''; }
      if (abs) out[abs.toLowerCase()] = k;
    });
  } catch (e) { }
  lxPathKeyCache = out;
  lxPathKeyAt = now;
  return out;
}

function lxTrackIdOf(t) {
  if (!t) return '';
  var id = t.songmid || t.id || t.hash || t.rid || '';
  return id ? (String(t.source || '') + '|' + id) : '';
}

function lxDedupeTrack(idx, track, keepPath) {
  var id = lxTrackIdOf(track);
  if (!id) return 0;
  var allPaths = lxPlaylistPaths(idx);
  var n = allPaths.length;
  if (n < 2) return 0;

  var um = lxUrlMapLoad();
  var paths = lxPathKeyMap();
  var keepLow = String(keepPath || '').toLowerCase();
  var baseWanted = '';
  try { baseWanted = docBase(track).toLowerCase(); } catch (eBW) { baseWanted = ''; }

  var playingItem = -1;
  try {
    if (plman.PlayingPlaylist === idx) playingItem = plman.PlayingItemIndex;
  } catch (e0) { }

  var bad = [];
  var keepIdx = -1;

  if (playingItem >= 0 && keepLow) {
    var ppth = allPaths[playingItem] || '';
    if (ppth && ppth.toLowerCase() === keepLow) keepIdx = playingItem;
  }

  for (var i = 0; i < n; i++) {
    if (i === playingItem) continue;
    var pth = allPaths[i] || '';
    if (!pth) continue;

    if (pth.toLowerCase() === keepLow) {
      if (keepIdx < 0) { keepIdx = i; continue; }
      bad.push(i);
      continue;
    }

    var other = '';
    if (/^https?:\/\//i.test(pth)) {
      var rec = um[pth];
      if (rec && rec.tr) other = lxTrackIdOf(rec.tr);
    } else {
      var ck = paths[pth.toLowerCase()];
      if (ck) {
        var seg = String(ck).split('|');
        other = seg[0] + '|' + seg[1];
      } else if (baseWanted && lxBaseOfPath(pth).toLowerCase() === baseWanted) {
        other = id;
      }
    }
    if (other && other === id) bad.push(i);
  }
  if (!bad.length) return 0;

  var removed = 0;
  var selSnap = lxSnapshotSelection(idx);
  try {
    var cntBefore = 0;
    try { cntBefore = lxItemCount(idx); } catch (eB) { cntBefore = 0; }
    plman.UndoBackup(idx);
    plman.ClearPlaylistSelection(idx);
    for (var b = 0; b < bad.length; b++) {
      try { plman.SetPlaylistSelectionSingle(idx, bad[b], true); } catch (e2) { }
    }
    plman.RemovePlaylistSelection(idx, false);
    var cntAfter = cntBefore;
    try { cntAfter = lxItemCount(idx); } catch (eA) { cntAfter = cntBefore; }
    removed = cntBefore - cntAfter;
    if (removed < bad.length) {
      NM.lx.pushLog('warn', '去重只删掉 ' + removed + '/' + bad.length + ' 条（列表可能正在播放或被锁定）');
    }
  } catch (e3) { removed = 0; }
  lxRestoreSelection(selSnap);
  return removed;
}

function playlistNewestFirst(idx, from) {
  try {
    var cnt = lxItemCount(idx);
    if (!(cnt > from) || from <= 0) return from;
    var items = [], i;
    for (i = from; i < cnt; i++) items.push(i);
    plman.ClearPlaylistSelection(idx);
    plman.SetPlaylistSelection(idx, items, true);
    var ok = plman.MovePlaylistSelection(idx, -from);
    if (ok === false) return from;
    return 0;
  } catch (e) {
    NM.lx.pushLog('warn', '列表置顶失败：' + ((e && e.message) || e));
    return from;
  }
}

function playlistTrimOver(idx, max) {
  try {
    var cnt = lxItemCount(idx);
    if (!(max > 0) || cnt <= max) return 0;
    var playIdx = -1;
    try {
      if (Number(plman.PlayingPlaylist) === Number(idx)) playIdx = Number(plman.PlayingItemIndex);
    } catch (eP) { playIdx = -1; }
    var items = [], i;
    for (i = max; i < cnt; i++) { if (i !== playIdx) items.push(i); }
    if (!items.length) return 0;
    plman.ClearPlaylistSelection(idx);
    plman.SetPlaylistSelection(idx, items, true);
    plman.RemovePlaylistSelection(idx, false);
    return items.length;
  } catch (e) { return 0; }
}

var OLD_MIGRATED = false;

function migrateOldPlaylist() {
  if (OLD_MIGRATED) return;
  OLD_MIGRATED = true;
  try {
    if (plman.FindPlaylist(PLAYLIST_NAME) >= 0) return;
    var old = plman.FindPlaylist(PLAYLIST_OLD);
    if (old < 0) return;
    if (plman.RenamePlaylist(old, PLAYLIST_NAME)) {
      NM.lx.pushLog('info', '播放列表「' + PLAYLIST_OLD + '」已改名「' + PLAYLIST_NAME + '」');
    }
  } catch (e) {}
}

function addToFoobar(url, enqueue, track, q, local, opts) {
  opts = opts || {};
  var pname = opts.playlistName || (local ? PLAYLIST_NAME : PLAYLIST_TRY);
  var idx;
  try {
    idx = plman.FindOrCreatePlaylist(pname, true);
  } catch (e) {
    setStatus('创建播放列表失败：' + ((e && e.message) || e), true);
    finishOnce(opts, false, '创建播放列表失败');
    return;
  }

  if (pname === PLAYLIST_NAME) {
    try {
      var dd = lxDedupeTrack(idx, track, url);
      if (dd) {
        NM.lx.pushLog('info', '播放列表去重：清掉 ' + dd + ' 条同名项（' + (track.title || '') + '）');
        lxPathKeyCache = null;
      }
    } catch (eDD) { }
  }

  if (local) {
    var at = playlistIndexOfPath(idx, url);
    if (at < 0) {
      try { at = playlistIndexOfBase(idx, docBase(track)); } catch (eFB) { at = -1; }
    }
    if (at >= 0) {
      if (!tokenAlive(opts.token)) { finishOnce(opts, false, '已被新的播放请求取消'); return; }
      try {
        plman.SetPlaylistFocusItem(idx, at);
        plman.SetPlaylistSelectionSingle(idx, at, true);
      } catch (e) {}
      if (!enqueue) {
        try {
          var rr = plman.ExecutePlaylistDefaultAction(idx, at);
          if (rr === -1) fb.Play();
        } catch (e2) { try { fb.Play(); } catch (e3) {} }
        setStatus('播放（缓存）：' + track.title + ' · ' + (QUALITY_LABEL[q] || q || ''));
        setTimeout(function () { refreshBackground(false); }, 80);
      } else if (!opts.silentStatus) {
        setStatus('已在「' + pname + '」里：' + track.title);
      }
      finishOnce(opts, true);
      return;
    }
  }

  var before = 0;
  try { before = lxItemCount(idx); } catch (e) {}

  var addUrl = local ? String(url) : safeUrl(url);
  if (!local) {
    try { lxUrlMapPut(addUrl, track); } catch (eUM) { }
    try { nowInfoRemember(addUrl, track); } catch (eNI) { }
  }
  if (!enqueue) LAST_PLAY_URL = addUrl;
  if (!enqueue && lastTrack === track) {
    var cfAdd = coverFileForTrack(track);
    if (cfAdd && fileReady(cfAdd)) {
      LAST_STREAM_COVER = cfAdd;
      LAST_STREAM_COVER_PATH = String(addUrl).toLowerCase();
    }
  }
  try {
    plman.AddLocations(idx, [addUrl], !enqueue);
  } catch (e) {
    setStatus('加入播放列表失败：' + ((e && e.message) || e), true);
    finishOnce(opts, false, '加入播放列表失败');
    return;
  }

  if (enqueue) {
    if (!opts.silentStatus) setStatus('已加入「' + pname + '」：' + track.title);
    try {
      lxQueueRemember(url, track);
      if (addUrl !== url) lxQueueRemember(addUrl, track);
    } catch (eQR) { }
    setTimeout(function () {
      try {
        var cnt = lxItemCount(idx);
        if (cnt > before) {
          var top = playlistNewestFirst(idx, before);
          var hq = plman.GetPlaylistItemHandle(idx, top);
          if (hq) preAttachCover(track, hq);
          if (pname === PLAYLIST_TRY) {
            var cut = playlistTrimOver(idx, TRY_LIST_MAX);
            if (cut > 0) NM.lx.pushLog('info', '试听列表超上限，清掉最旧 ' + cut + ' 首');
          }
          rightInvalidate();
        }
      } catch (eQC) { }
    }, 300);
    finishOnce(opts, true);
    return;
  }

  setTimeout(function () {
    try {
      if (pname === PLAYLIST_TRY) {
        var cut = playlistTrimOver(idx, TRY_LIST_MAX);
        if (cut > 0) NM.lx.pushLog('info', '试听列表超上限，清掉最旧 ' + cut + ' 首');
      } else {
        lxTrimPlaylist(idx);
      }
    } catch (eTp3) { }
    try { rightInvalidate(); } catch (eRI) { }
  }, 3000);

  setStatus('正在添加到播放列表…');
  var tries = 0;
  (function waitAdded() {
    var count = 0;
    try { count = lxItemCount(idx); } catch (e) {}
    if (count > before) {
      var top = playlistNewestFirst(idx, before);
      try { rightInvalidate(); } catch (eRI2) { }
      afterAdded(idx, top);
      return;
    }
    if (++tries > 50) {
      setStatus('加入播放列表超时，请检查播放列表状态', true);
      finishOnce(opts, false, '加入播放列表超时');
      return;
    }
    setTimeout(waitAdded, 100);
  })();

  function afterAdded(idx, item) {
    var handle = null;
    try { handle = plman.GetPlaylistItemHandle(idx, item); } catch (e) { handle = null; }

    function playNow() {
      if (!tokenAlive(opts.token)) { finishOnce(opts, false, '已被新的播放请求取消'); return; }
      try {
        plman.SetPlaylistFocusItem(idx, item);
        plman.SetPlaylistSelectionSingle(idx, item, true);
      } catch (e) {}
      try {
        var r = plman.ExecutePlaylistDefaultAction(idx, item);
        if (r === -1) fb.Play();
      } catch (e) {
        try { fb.Play(); } catch (e2) {}
      }
      setStatus((local ? '播放（缓存）：' : '播放：') + track.title + ' · ' + (QUALITY_LABEL[q] || q || ''));
      setTimeout(function () { refreshBackground(false); }, 80);
      finishOnce(opts, true);
    }

    try { preAttachCover(track, handle); } catch (ePA) {}

    if (!opts.prep) { playNow(); return; }

    setStatus('正在写入标签：' + track.title + ' …');
    opts.prep.then(function (d) {
      if (!tokenAlive(opts.token)) { finishOnce(opts, false, '已被新的播放请求取消'); return; }

      if (PUSH_COVER && d && d.cover && opts.dest) {
        if (writeCoverSidecar(opts.dest, d.cover)) {
          NM.lx.pushLog('ok', '封面已推到音轨目录（cover.jpg）：' + (opts.name || ''));
        }
      }

      var r = writeTagsByFoobar(handle, track, { lyric: d && d.lyric });
      if (r && !r.ok) {
        NM.lx.pushLog('warn', 'foobar2000 写文本标签失败（' + ((r.reason) || '') + '）：' + opts.name);
      }

      var hadCover = !!(d && d.cover);
      if (!EMBED_COVER) {
        finish(r, { ok: true, skipped: true, how: '未嵌入封面' });
        return;
      }
      if (!hadCover) {
        finish(r, { ok: true, how: '无封面可写' });
        return;
      }
      setStatus('正在嵌入封面：' + track.title + ' …');
      embedCover(handle, track, opts.dest, d).then(function (c) {
        finish(r, c);
      }, function (e) {
        finish(r, { ok: false, reason: (e && e.message) || '嵌入封面异常' });
      });

      function finish(tr, c) {
        if (!tokenAlive(opts.token)) { finishOnce(opts, false, '已被新的播放请求取消'); return; }
        var byWriter = !!(c && c.ok && String(c.how || '').indexOf('AttachImage') < 0);
        var textOk = !!((tr && tr.ok) || byWriter);
        var coverOk = !!(c && c.ok);
        var coverSkipped = !!(c && c.skipped);
        if (opts.key != null) {
          var taggedOk = textOk && (coverSkipped || coverOk || !hadCover) ? 1 : 0;
          indexPut(opts.key, opts.rel || opts.name, taggedOk, (coverOk || !EMBED_COVER) ? 1 : 0);
        }
        if (coverSkipped) {
          if (textOk) NM.lx.pushLog('ok', '已写入标签（不嵌封面）：' + opts.name);
          else NM.lx.pushLog('warn', '标签写入失败（不影响播放）：' + ((tr && tr.reason) || ''));
        } else if (textOk && coverOk) {
          NM.lx.pushLog('ok', '已写入标签 + 内嵌封面（' + c.how + '）：' + opts.name);
        } else if (textOk) {
          NM.lx.pushLog('warn', '标签已写，封面未嵌入（' + ((c && c.reason) || '') + '）：' + opts.name);
        } else {
          NM.lx.pushLog('warn', '标签写入失败（不影响播放）：' + ((tr && tr.reason) || ''));
        }
        try { if (handle) handle.RefreshStats(); } catch (e) {}
        playNow();
      }
    }, function () {
      playNow();
    });
  }
}

function playCachedFile(track, dest, quality, enqueue, token, onDone, extra) {
  extra = extra || {};
  if (!enqueue) pushStreamCover(null);
  var key = cacheKeyOf(track, quality);
  var hit = indexGet(key);
  var rel = relCachePath(dest);
  var name = baseName(dest);

  var ready = !!(hit && hit.tagged && Number(hit.v || 0) === TAG_VERSION &&
                 (hit.art || !EMBED_COVER));

  if (ready) {
    pushCoverTo(track, dest, null);
    if (!enqueue && lyricAutoOn()) { try { prepareTagData(track); } catch (ePL) {} }
    addToFoobar(dest, enqueue, track, quality, true,
                { token: token, onDone: onDone, playlistName: extra.playlistName });
    return;
  }

  if (enqueue) {
    indexPut(key, rel, 0, 0);
    addToFoobar(dest, true, track, quality, true,
                { token: token, onDone: onDone, playlistName: extra.playlistName });
    return;
  }

  setStatus('正在准备封面与歌词：' + track.title + ' …');
  addToFoobar(dest, false, track, quality, true, {
    token: token,
    onDone: onDone,
    playlistName: extra.playlistName,
    key: key,
    name: name,
    rel: rel,
    dest: dest,
    prep: prepareTagData(track)
  });
}

function txNativeEnabled() {
  return String(getP('lx.txNative', '1')) !== '0';
}

function txTrialEnabled() {
  return String(getP('lx.txTrial', '1')) !== '0';
}

function raceTimeout(pr, ms) {
  return new Promise(function (resolve, reject) {
    var t = setTimeout(function () { reject(new Error('超时')); }, ms);
    pr.then(function (v) { clearTimeout(t); resolve(v); },
            function (e) { clearTimeout(t); reject(e); });
  });
}

function txResolve(track, want) {
  function byScript() {
    return NM.lx.resolve(track.source, buildMusicInfo(track), want || quality);
  }

  if (!track || track.source !== 'tx') return byScript();
  if (!txNativeEnabled()) return byScript();
  if (!NM.providers || typeof NM.providers.txUrl !== 'function') return byScript();

  return NM.providers.txUrl(track, want).then(function (nat) {
    if (!nat) return byScript();

    if (!nat.trial) {
      NM.lx.pushLog('ok', '内置取链 ' + nat.quality + '（' + track.title + '）');
      if (want && want !== 'auto' && want !== nat.quality) {
        NM.lx.pushLog('info', '腾讯免登录只给到 ' + nat.quality + '，想要 ' + want + ' 需要登录或换音源');
      }
      return nat;
    }

    if (!txTrialEnabled()) {
      var eNoTrial = new Error('这首歌腾讯只给 30 秒试听（VIP 专享），已关闭试听兜底');
      throw eNoTrial;
    }

    return raceTimeout(byScript(), 12000).then(function (r) {
      if (looksTrialUrl(r.url)) {
        NM.lx.pushLog('warn', '脚本也只给到 30 秒试听，改用官方试听：' + track.title);
        return nat;
      }
      NM.lx.pushLog('ok', '脚本取到了完整版，用脚本的：' + track.title);
      return r;
    }, function (e) {
      NM.lx.pushLog('warn', '脚本没解锁（' + ((e && e.message) || e) + '），改播 30 秒试听');
      return nat;
    });
  }, function (e) {
    NM.lx.pushLog('warn', '内置取链失败（' + ((e && e.message) || e) + '），改用音源脚本');
    return byScript();
  });
}

function bridgePlayableId(t) {
  if (!t) return '';
  return t.songmid || t.hash || t.rid || t.id || t.songId || t.musicId || t.copyrightId || '';
}

function playSingleViaBridge(track, enqueue, opts, token) {
  opts = opts || {};
  if (!track || !track.source || !bridgePlayableId(track)) return false;
  setStatus('正在通过桥取链：' + (track.title || '') + ' …');
  bridgeEnsureStarted().then(function (up) {
    if (!tokenAlive(token)) { finishOnce(opts, false, '已被新的播放请求取消'); return; }
    if (!up) {
      setStatus('桥没启动成功，未播放', true);
      finishOnce(opts, false, '桥没启动成功');
      return;
    }
    pushViaBridge([track], {
      playlistName: PLAYLIST_TRY,
      append: true,
      autoplay: !enqueue,
      playLast: true,
      token: token
    }).then(function (ok) {
      if (!ok) {
        setStatus('桥播放请求失败', true);
        finishOnce(opts, false, '桥播放请求失败');
        return;
      }
      if (!enqueue && !tokenAlive(token)) {
        finishOnce(opts, false, '已被新的播放请求取消');
        return;
      }
      if (!enqueue) {
        try { pushStreamCover(track); } catch (eSC) {}
        if (lyricAutoOn()) { try { prepareTagData(track); } catch (ePL) {} }
        setStatus('播放：' + (track.title || '') + '（在线桥）');
      } else {
        setStatus('已加入「' + PLAYLIST_TRY + '」：' + (track.title || ''));
      }
      finishOnce(opts, true);
    }, function () {
      setStatus('桥播放请求失败', true);
      finishOnce(opts, false, '桥播放请求失败');
    });
  });
  return true;
}

function playTrack(track, enqueue, opts) {
  if (!track) return;
  opts = opts || {};
  var token = opts.silent
    ? { kind: 'batch', id: (opts.batch != null ? opts.batch : batchSeq) }
    : { kind: 'play', id: ++playSeq };
  lastTrack = track;
  if (!enqueue) rememberCover(track, '');

  function dead() {
    if (tokenAlive(token)) return false;
    finishOnce(opts, false, '已被新的请求取消');
    return true;
  }

  var pre0 = (playMode() === 'stream') ? null : cachedByName(track);
  if (pre0) {
    var q0 = quality;
    reuseCacheFile(track, q0, pre0.path);
    if (!enqueue) rememberCover(track, pre0.path);
    NM.lx.pushLog('info', '本地已有同名同扩展名缓存，直接播放：' + baseName(pre0.path));
    setStatus('播放缓存：' + track.title + ' · ' + baseName(pre0.path));
    playCachedFile(track, pre0.path, q0, enqueue, token, opts.onDone, { playlistName: opts.playlistName });
    return;
  }

  if (playSingleViaBridge(track, enqueue, opts, token)) return;

  setStatus('正在取链：' + track.title + ' …');
  txResolve(track, quality).then(function (res) {
    if (dead()) return;

    if (res && looksTrialUrl(res.url)) res.trial = true;

    var enc = (NM.lx && typeof NM.lx.encryptedExt === 'function')
      ? NM.lx.encryptedExt(res.url) : '';
    if (enc) {
      NM.lx.pushLog('err', '取链返回加密格式 ' + enc + ' ' + (track.title || '') +
                    '：' + shortUrl(res.url));
      setLastProblem('音源返回的是加密格式 ' + enc + '，foobar2000 播不了：' +
                     (track.title || '') + '\n换一个音源脚本，或右键「换源」到别的平台。');
      setStatus('音源返回的是加密格式（' + enc + '），foobar2000 播不了（点底栏看原因）', true);
      finishOnce(opts, false, '加密格式 ' + enc);
      return;
    }

    var dest = (res.trial ? '' : (downloadEnabled() ? cachePathFor(track, res.quality, res.url) : ''));
    if (dest) ensureFolder(dirOfFile(dest));
    if (!enqueue) rememberCover(track, dest);

    if (dest) {
      var has = false;
      try { has = !!utils.FileExists(dest); } catch (e) { has = false; }
      if (has) {
        var sn0 = sniffAudio(dest);
        if (sn0.ok) {
          var fixed0 = ensureAudioExt(track, dest, sn0.kind, res.quality);
          playCachedFile(track, fixed0, res.quality, enqueue, token, opts.onDone, { playlistName: opts.playlistName });
          return;
        }
        NM.lx.pushLog('warn', '缓存不是音频（' + sn0.why + '），删掉重下：' + baseName(dest));
        dropCacheFile(dest, cacheKeyOf(track, res.quality));
      }
    }

    if (urlLacksTicket(res.url)) {
      var tmsg = badMediaHint(track, res.url);
      NM.lx.pushLog('err', '取链无效（vkey 为空）' + (track.title || '') + '：' + shortUrl(res.url));
      setLastProblem('取链无效：' + (track.title || '') + '\n' + tmsg);
      setStatus('平台没下发播放凭据（vkey 为空），链接必然 403（点底栏看原因）', true);
      finishOnce(opts, false, 'vkey 为空');
      return;
    }

    if (!dest) {
      if (res.trial) {
        NM.lx.pushLog('warn', 'VIP 歌曲，只播 30 秒试听：' + (track.title || ''));
        setStatus('VIP 歌曲：只播放 30 秒试听（换平台可听完整版）', true);
      }
      addToFoobar(res.url, enqueue, track, res.quality, false, { token: token, onDone: opts.onDone, playlistName: opts.playlistName });
      if (!enqueue) pushStreamCover(track);
      if (!enqueue && lyricAutoOn()) { try { prepareTagData(track); } catch (ePLs) {} }
      return;
    }

    if (playMode() === 'hybrid') {
      NM.lx.pushLog('info', '边下边播，后台缓存：' + (track.title || ''));
      addToFoobar(res.url, enqueue, track, res.quality, false,
                  { token: token, onDone: opts.onDone, playlistName: opts.playlistName || PLAYLIST_NAME });
      if (!enqueue) pushStreamCover(track);
      if (!enqueue && lyricAutoOn()) { try { prepareTagData(track); } catch (ePLh) {} }
      bgCacheTrack(track, res.url, dest, res.quality);
      return;
    }

    setStatus('正在缓存：' + track.title + ' …');
    var part = dest + '.part';
    NM.lx.download(safeUrl(res.url), part).then(function () {
      if (dead()) return;
      var ok = false;
      try { ok = utils.RenamePath(part, dest); } catch (e) {}
      if (!ok) {
        NM.lx.pushLog('warn', '缓存文件改名失败，改为直接播放');
        try { utils.RemovePath(part); } catch (e2) {}
        addToFoobar(res.url, enqueue, track, res.quality, false,
                    { token: token, onDone: opts.onDone, playlistName: opts.playlistName || PLAYLIST_NAME });
        return;
      }

      var sn = sniffAudio(dest);
      if (!sn.ok) {
        NM.lx.pushLog('err', '缓存校验失败 ' + (track.title || '') + '：' + sn.why + '，' + shortUrl(res.url));
        dropCacheFile(dest, cacheKeyOf(track, res.quality));
        setLastProblem('下载回来的不是音频：' + (track.title || '') + '\n' +
                       sn.why + '\n\n' + badMediaHint(track, res.url));
        setStatus('平台返回的不是音频文件（点底栏看原因）', true);
        finishOnce(opts, false, sn.why);
        return;
      }
      playCachedFile(track, ensureAudioExt(track, dest, sn.kind, res.quality),
                     res.quality, enqueue, token, opts.onDone, { playlistName: opts.playlistName });
    }, function (e) {
      if (dead()) return;
      var emsg = (e && e.message) || String(e);
      NM.lx.pushLog('warn', '缓存失败：' + emsg + '，' + shortUrl(res.url));
      try { utils.RemovePath(part); } catch (e2) {}

      if (queryValue(res.url, 'vkey') !== null) {
        setLastProblem('下载失败：' + (track.title || '') + '\n' + emsg + '\n\n' + badMediaHint(track, res.url));
        setStatus('缓存失败，链接很可能被平台拒绝了（点底栏看原因）', true);
        finishOnce(opts, false, emsg);
        return;
      }
      addToFoobar(res.url, enqueue, track, res.quality, false,
                  { token: token, onDone: opts.onDone, playlistName: opts.playlistName || PLAYLIST_NAME });
    });
  }, function (e) {
    if (dead()) return;

    var pre = downloadEnabled() ? cachedFileFor(track, quality) : null;
    if (pre) {
      NM.lx.pushLog('warn', '取链失败，改播本地缓存：' + baseName(pre.path));
      setStatus('平台取链失败，播放本地缓存：' + track.title);
      playCachedFile(track, pre.path, pre.quality, enqueue, token, opts.onDone, { playlistName: opts.playlistName });
      return;
    }

    var msg = (e && e.message) || String(e);
    NM.lx.pushLog('err', '取链失败 ' + (track.title || '') + '（' + (track.source || '?') + '）：' + msg);
    setLastProblem('取链失败：' + (track.title || '') + '（' + (track.source || '?') + '）\n' + msg +
      (track.source === 'tx'
        ? '\n\n腾讯这次连内置取链也没给直链，通常是 VIP 专享 / 已下架 / 地区限制。\n'
          + '可以右键「换源」到其它平台播放，或者换一个音源脚本试试。'
        : ''));
    setStatus('取链失败：' + (track.title || '') + '（点状态栏看原因）', true);
    finishOnce(opts, false, msg);
  });
}

var BG_CACHE_MAX = 2;
var bgActive = 0;
var bgQueue = [];
var bgInflight = {};

function bgCacheTrack(track, url, dest, quality, cb) {
  if (!track || !url || !dest) return false;
  var k = String(dest).toLowerCase();
  if (bgInflight[k]) return false;
  bgInflight[k] = 1;
  bgQueue.push({ track: track, url: url, dest: dest, quality: quality, cb: cb });
  bgPump();
  return true;
}

function bgPump() {
  while (bgActive < BG_CACHE_MAX && bgQueue.length) {
    bgActive++;
    (function (job) {
      function release() {
        bgActive--;
        try { delete bgInflight[String(job.dest).toLowerCase()]; } catch (e) {}
        bgPump();
      }
      var pr;
      try { pr = bgRun(job); } catch (e) { pr = Promise.resolve(); }
      pr.then(release, release);
    })(bgQueue.shift());
  }
}

function bgRun(job) {
  var track = job.track, dest = job.dest;
  var key = cacheKeyOf(track, job.quality);
  var part = dest + '.bgpart';
  try { ensureFolder(dirOfFile(dest)); } catch (eE) {}

  return NM.lx.download(safeUrl(job.url), part).then(function () {
    var ok = false;
    try { ok = utils.RenamePath(part, dest); } catch (e) {}
    if (!ok) {
      try { utils.RemovePath(part); } catch (e2) {}
      NM.lx.pushLog('warn', '缓存文件改名失败：' + (track.title || ''));
      if (job.cb) job.cb(false, '改名失败');
      return;
    }

    var sn = sniffAudio(dest);
    if (!sn.ok) {
      dropCacheFile(dest, key);
      NM.lx.pushLog('warn', '缓存的不是音频（' + sn.why + '）：' + (track.title || ''));
      if (job.cb) job.cb(false, sn.why);
      return;
    }

    var path = ensureAudioExt(track, dest, sn.kind, job.quality);
    var rel = relCachePath(path);
    indexPut(key, rel, 0, 0);
    NM.lx.pushLog('ok', '已缓存：' + baseName(path));
    setStatus('已缓存：' + (track.title || '') + '（下次直接播本地）');
    bgTagFile(track, path, key, rel, job.cb);
  }, function (e) {
    var msg = (e && e.message) || String(e);
    if (msg.indexOf('正在下载') < 0) {
      try { utils.RemovePath(part); } catch (e2) {}
    }
    NM.lx.pushLog('warn', '缓存失败（' + msg + '）：' + (track.title || ''));
    if (job.cb) job.cb(false, msg);
  });
}

function bgTagFile(track, path, key, rel, cb) {
  function fin() { if (cb) { var f = cb; cb = null; f(true); } }
  if (!EMBED_COVER && !PUSH_COVER && !lyricAutoOn()) { fin(); return; }
  prepareTagData(track).then(function (d) {
    if (PUSH_COVER && d && d.cover) {
      try { writeCoverSidecar(path, d.cover); } catch (eS) {}
    }
    if (!EMBED_COVER || !d || !d.cover) { fin(); return; }

    var r = null;
    try { r = embedCoverToFile(track, path, d.cover, buildTagFields(track, d)); }
    catch (e) { r = { ok: false, reason: (e && e.message) || String(e) }; }

    if (r && r.ok) {
      indexPut(key, rel, 1, 1);
      NM.lx.pushLog('ok', '已写入标签 + 封面：' + baseName(path));
    } else {
      NM.lx.pushLog('warn', '标签没写成（' + ((r && r.reason) || '内置写入器不支持') +
                    '），下次播放时再补：' + baseName(path));
    }
    fin();
  }, function () { fin(); });
}

function pickDownloadQuality(x, y, cb) {
  var last = propStr('lx.dlQuality', '');
  if (QUALITIES.indexOf(last) < 0) last = '';
  var cur = last || quality;

  var m = window.CreatePopupMenu();
  m.AppendMenuItem(MF_STRING | MF_GRAYED, 0, '选择下载音质（只影响这次下载）');
  for (var i = 0; i < QUALITIES.length; i++) {
    var q = QUALITIES[i];
    var label = (q === 'auto')
      ? '自动（按脚本能力挑最高的）'
      : (qualityName(q) + (qualityHint(q) ? '　' + qualityHint(q) : ''));
    if (q === qualityAll) label += '　← 跟全局一样';
    m.AppendMenuItem(MF_STRING | (q === cur ? MF_CHECKED : 0), 10 + i, label);
  }
  var sel = m.TrackPopupMenu(x, y);
  var idx = sel - 10;
  if (idx < 0 || idx >= QUALITIES.length) return false;
  var pick = QUALITIES[idx];
  setProp('lx.dlQuality', pick);
  cb(pick);
  return true;
}

function addCachedFileToPlaylist(path, track, q) {
  path = String(path || '');
  if (!path || !track) return false;
  try {
    addToFoobar(path, true, track, q || quality, true, { silentStatus: true });
    return true;
  } catch (e) {
    NM.lx.pushLog('warn', '缓存入列表失败：' + ((e && e.message) || e));
    return false;
  }
}

function addCachedTrackToList(track, q, knownPath) {
  if (!track) return false;
  var path = String(knownPath || '');
  var realQ = q || quality;
  if (!path) {
    var hit = null;
    try { hit = cachedFileFor(track, realQ) || cachedByName(track); } catch (e) { hit = null; }
    if (hit && hit.path) {
      path = String(hit.path);
      if (hit.quality) realQ = hit.quality;
    }
  }
  if (!path) return false;
  return addCachedFileToPlaylist(path, track, realQ);
}

function downloadTracks(list, wantQ) {
  var q0 = wantQ || quality;
  list = (list || []).filter(function (t) { return t && t.title; });
  if (!list.length) { setStatus('没有可下载的曲目', true); return; }

  var todo = [], skippedItems = [];
  list.forEach(function (t) {
    var hit = null;
    try { hit = cachedFileFor(t, q0) || cachedByName(t); } catch (e) { hit = null; }
    if (hit) {
      skippedItems.push({ t: t, path: String(hit.path || ''), q: hit.quality || q0 });
      NM.lx.pushLog('info', '缓存里已有，跳过下载：' + (t.title || ''));
      return;
    }
    todo.push(t);
  });
  var skipped = skippedItems.length;

  skippedItems.forEach(function (it) {
    try { addCachedFileToPlaylist(it.path, it.t, it.q); } catch (eS) { }
  });

  if (!todo.length) {
    setStatus('已在缓存里，不用再下：' + skipped + ' 首（已加入「' + PLAYLIST_NAME + '」）');
    return;
  }

  var total = todo.length, done = 0, okN = 0, failN = 0;

  function finishOne(ok) {
    if (ok) okN++; else failN++;
    done++;
    if (done < total) {
      setStatus('下载中 ' + done + '/' + total + '（成功 ' + okN + '，失败 ' + failN + '）…');
      return;
    }
    var msg = '下载完成（' + qualityName(q0) + '）：成功 ' + okN + ' 首' +
              (failN ? '，失败 ' + failN + ' 首' : '') +
              (skipped ? '，已在缓存 ' + skipped + ' 首' : '');
    NM.lx.pushLog(failN ? 'warn' : 'ok', msg + '（' + (cacheDir() || '?') + '）');
    setStatus(msg, failN > 0);
  }

  var i = 0;
  function next() {
    if (i >= todo.length) return;
    var t = todo[i++];
    var fired = false;
    function once(ok) {
      if (fired) return;
      fired = true;
      if (ok) { try { addCachedTrackToList(t, q0); } catch (eAdd) { } }
      finishOne(ok);
    }
    function fail(why) {
      NM.lx.pushLog('warn', '下载失败（' + why + '）：' + (t.title || ''));
      once(false);
    }

    function queue(url, q) {
      var dest = '';
      try { dest = cachePathFor(t, q, url); } catch (e) { dest = ''; }
      if (!dest) { fail('缓存目录没定'); next(); return; }
      try { ensureFolder(dirOfFile(dest)); } catch (e2) {}
      if (!bgCacheTrack(t, url, dest, q, once)) {
        NM.lx.pushLog('info', '这首正在下载，跳过：' + (t.title || ''));
        once(true);
      }
      next();
    }

    txResolve(t, q0).then(function (res) {
      if (!res || !res.url) { fail('没取到直链'); next(); return; }
      if (looksTrialUrl(res.url)) { fail('VIP 只有 30 秒试听'); next(); return; }
      var enc = (NM.lx && typeof NM.lx.encryptedExt === 'function') ? NM.lx.encryptedExt(res.url) : '';
      if (enc) { fail('加密格式 ' + enc); next(); return; }
      if (urlLacksTicket(res.url)) { fail('平台没下发 vkey'); next(); return; }
      queue(res.url, res.quality);
    }, function (e) {
      fail((e && e.message) || String(e));
      next();
    });
  }

  setStatus('开始下载 ' + total + ' 首到缓存（' + qualityName(q0) + '）' +
            (skipped ? '，另 ' + skipped + ' 首已在缓存' : '') + ' …');
  NM.lx.pushLog('info', '手动下载 ' + total + ' 首（' + qualityName(q0) + '）→ ' + (cacheDir() || '?'));
  next();
}

function downloadOne(t) {
  if (!t || !t.title) { setStatus('这首没有歌名，下不了', true); return; }
  var q = propStr('lx.dlQuality', '');
  if (QUALITIES.indexOf(q) < 0) q = quality;
  downloadTracks([t], q);
}

function sourcesFailText() {
  var st = (NM.lx && NM.lx.state) || {};
  var out = [];
  out.push('音源脚本目录：' + (st.dir || '（没找到）'));
  try {
    out.push('模块目录：' + (NM.moduleDir || getP('lx.moduleDir', '') || '（没找到）'));
  } catch (e) {}
  if (st.error) out.push('加载错误：' + st.error);
  (st.runtimes || []).forEach(function (r) {
    if (!r.sources) out.push('× ' + r.name + '：' + (r.error || r.status || '未初始化'));
  });
  out.push('');
  out.push('排查：面板属性 lx.scriptDir / lx.moduleDir 可手动指定；');
  out.push('或把音源脚本放到「模块目录\resources」下，再右键「重新加载音源脚本」。');
  return out.join('\n');
}

function reloadSources(doneText) {
  setStatus('正在重新加载音源脚本…');
  NM.lx.loadAll({ delay: 30 }).then(function (runtimes) {
    var ok = (runtimes || []).filter(function (r) { return r.sources; }).length;
    if (ok) {
      setStatus((doneText ? doneText + '，' : '') + '音源已就绪：' + ok + ' 个脚本可用');
    } else {
      setLastProblem('没有可用的音源脚本\n' + sourcesFailText());
      setStatus((doneText ? doneText + '，但没有可用音源' : '没有可用的音源脚本') + '（点状态栏看原因）', true);
    }
    repaint();
  }, function (e) {
    setStatus('音源加载失败：' + ((e && e.message) || e), true);
  });
}

function trimDirPath(p) {
  return String(p == null ? '' : p).replace(/[\\\/]+$/, '');
}

function importTargetDir() {
  var custom = trimDirPath(String(getP('lx.scriptDir', '') || '').trim());
  if (custom) return custom;
  var active = trimDirPath(NM.lx.state && NM.lx.state.dir);
  if (active && /[\\\/](resources|sources)$/i.test(active)) return active;
  
  var root = trimDirPath(NM.lxRoot || lxRoot || '');
  if (root) return sourcesDirFor(root);
  var mod = trimDirPath(NM.moduleDir || moduleDir || '');
  var std = sourcesDirFor(mod);
  if (std) return std;
  return active || mod;
}

function scriptDirForOpen() {
  var cands = [];
  var add = function (p) {
    var v = trimDirPath(String(p == null ? '' : p).trim());
    if (v && cands.indexOf(v) < 0) cands.push(v);
  };
  try { add(NM.lx && NM.lx.state && NM.lx.state.dir); } catch (e) {}
  try { add(getP('lx.scriptDir', '')); } catch (e2) {}
  try { add(importTargetDir()); } catch (e3) {}
  for (var i = 0; i < cands.length; i++) {
    var ok = false;
    try { ok = !!utils.IsDirectory(cands[i]); } catch (e4) { ok = false; }
    if (ok) return cands[i];
  }
  return cands[0] || '';
}

function openScriptDirAction() {
  var dir = scriptDirForOpen();
  var dirOk = false;
  try { dirOk = !!utils.IsDirectory(cleanPath(dir)); } catch (e) { dirOk = false; }
  if (!dir) {
    setStatus('没找到音源脚本目录，可在 设置 → 音源 → 音源目录 里指定', true);
    return;
  }
  if (!dirOk) {
    setStatus('音源脚本目录不存在：' + dir, true);
    return;
  }
  if (openDirWithShell(dir)) {
    setStatus('已打开音源脚本目录：' + dir);
    return;
  }
  setStatus('打不开目录：' + dir, true);
}

function importSourceScript() {
  var dir = importTargetDir();
  if (!dir) {
    setStatus('找不到音源脚本目录，请先在属性 lx.scriptDir 指定', true);
    return;
  }
  try { if (!utils.IsDirectory(dir)) utils.CreateFolder(dir); } catch (e) {}

  var owner = 0;
  try { owner = window.ID || 0; } catch (e2) {}

  var picked = '';
  if (typeof utils.FilePicker === 'function') {
    try {
      picked = utils.FilePicker('选择音源脚本（.js）', dir,
                                '音源脚本 (*.js)|*.js|所有文件 (*.*)|*.*', 0, owner) || '';
    } catch (e3) {
      setStatus('打开文件选择框失败：' + ((e3 && e3.message) || e3), true);
      return;
    }
  } else {
    var input = '';
    try {
      input = utils.InputBox(owner, '输入音源脚本的完整路径：', '导入音源脚本', dir + '\\', false) || '';
    } catch (e4) {
      input = '';
    }
    picked = String(input).replace(/^"|"$/g, '').trim();
  }

  picked = String(picked || '').trim();
  if (!picked) { setStatus('已取消导入'); return; }

  var name = baseName(picked);
  if (!/\.js$/i.test(name)) {
    setStatus('只支持 .js 音源脚本：' + name, true);
    return;
  }
  if (MODULE_NAMES.indexOf(name.toLowerCase()) >= 0) {
    setStatus('这是面板模块文件，不能作为音源导入：' + name, true);
    return;
  }

  var exists = false;
  try { exists = utils.FileExists(picked); } catch (e5) {}
  if (!exists) { setStatus('文件不存在：' + picked, true); return; }

  var text = '';
  try { text = utils.ReadTextFile(picked, 65001); } catch (e6) { text = ''; }
  if (typeof text !== 'string') text = String(text == null ? '' : text);
  if (!text.replace(/^\uFEFF/, '').replace(/\s+/g, '')) {
    setStatus('脚本内容为空或无法读取：' + name, true);
    return;
  }

  var dest = dir + '\\' + name;
  if (picked.toLowerCase() === dest.toLowerCase()) {
    setStatus('该脚本已在音源目录中：' + name);
    return;
  }

  if (utils.FileExists(dest)) {
    var overwrite = true;
    if (typeof utils.MessageBox === 'function') {
      try {
        overwrite = utils.MessageBox('音源目录已有同名脚本：\n' + name + '\n\n是否覆盖？',
                                     '导入音源脚本', 4, 32) === 6;
      } catch (e7) { overwrite = true; }
    }
    if (!overwrite) { setStatus('已取消导入'); return; }
  }

  var copied = false;
  try { copied = utils.CopyFile(picked, dest, true) !== false; } catch (e8) { copied = false; }
  if (!copied) {
    try { copied = utils.WriteTextFile(dest, text) !== false; } catch (e9) { copied = false; }
  }
  if (!copied) {
    setStatus('写入失败（可能没有权限）：' + dir, true);
    return;
  }

  setProp('lx.scriptDir', dir);
  reloadSources('已导入 ' + name);
}

var onlineCheckBusy = false;

function onlineScriptUrl() {
  return String(propStr('lx.onlineScriptUrl', '') || '').trim();
}

function onlineScriptName(url) {
  var s = String(url || '').replace(/[?#].*$/, '');
  var name = s.replace(/^.*[\\\/]/, '');
  try { name = decodeURIComponent(name); } catch (e) {}
  name = String(name || '').replace(/[<>:"\/\\|?*\x00-\x1F]/g, '_')
                            .replace(/^\.+/, '').replace(/[. ]+$/, '');
  if (!name) name = 'online-source.js';
  if (!/\.js$/i.test(name)) name += '.js';
  if (isModuleFile(name)) name = 'online-' + name;
  return name;
}

function onlineScriptBody(text) {
  return String(text == null ? '' : text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function onlineHeader(headers, name) {
  if (!headers) return '';
  var want = String(name || '').toLowerCase();
  var keys = Object.keys(headers);
  for (var i = 0; i < keys.length; i++) {
    if (String(keys[i]).toLowerCase() === want) return String(headers[keys[i]] || '');
  }
  return '';
}

function reloadAfterOnline(text) {
  var loading = NM.lx && NM.lx.state && NM.lx.state.loading;
  if (loading && typeof loading.then === 'function') {
    loading.then(function () { reloadSources(text); },
                 function () { reloadSources(text); });
    return;
  }
  reloadSources(text);
}

function checkOnlineScript(opt) {
  opt = opt || {};
  var url = onlineScriptUrl();
  if (!url) {
    if (opt.manual) setStatus('在线音源网址为空，已关闭自动更新');
    return;
  }
  if (!/^https?:\/\//i.test(url)) {
    setStatus('在线音源网址必须以 http:// 或 https:// 开头', true);
    return;
  }
  if (onlineCheckBusy) {
    if (opt.manual) setStatus('正在检查在线音源，请稍候…');
    return;
  }
  if (!NM.http || typeof NM.http.request !== 'function') {
    setStatus('当前组件不支持网络请求，无法检查在线音源', true);
    return;
  }

  var name = onlineScriptName(url);
  var dir = importTargetDir();
  if (!dir) {
    setStatus('找不到音源脚本目录，无法保存在线音源', true);
    return;
  }
  try { if (!utils.IsDirectory(dir)) utils.CreateFolder(dir); } catch (e) {}

  onlineCheckBusy = true;
  if (opt.manual) setStatus('正在检查在线音源：' + name + ' …');

  NM.http.request({
    url: url,
    timeout: 30000,
    headers: {
      'Accept': 'application/javascript,text/javascript,*/*',
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache'
    }
  }).then(function (r) {
    var code = (r && r.status) || 0;
    if (code && (code < 200 || code > 299)) throw new Error('HTTP ' + code);

    var body = String((r && r.body) || '').replace(/^\uFEFF/, '');
    var ctype = onlineHeader(r && r.headers, 'content-type');
    if (/text\/html|application\/xhtml/i.test(ctype) ||
        /^\s*<(?:!doctype|html|head|body|!--)/i.test(body)) {
      throw new Error('网址返回的是网页，不是音源脚本');
    }
    if (/application\/json/i.test(ctype)) {
      throw new Error('网址返回的是 JSON，不是音源脚本');
    }
    var head0 = body.replace(/^\s+/, '');
    if (head0.charAt(0) === '{' || head0.charAt(0) === '[') {
      var isJson = false;
      try { JSON.parse(head0); isJson = true; } catch (eJson) {}
      if (isJson) throw new Error('网址返回的是 JSON，不是音源脚本');
    }

    var text = onlineScriptBody(body);
    if (!text.replace(/\s+/g, '')) throw new Error('网址返回空内容');
    if (text.length > 2 * 1024 * 1024) throw new Error('脚本太大（超过 2 MB）');

    if (onlineScriptUrl() !== url) {
      onlineCheckBusy = false;
      setTimeout(function () { checkOnlineScript({ manual: true }); }, 0);
      return;
    }

    var dest = joinPath(dir, name);
    var old = '';
    try {
      if (utils.FileExists(dest)) old = String(utils.ReadTextFile(dest, 65001) || '');
    } catch (e2) { old = ''; }

    if (old && onlineScriptBody(old) === text) {
      onlineCheckBusy = false;
      if (opt.manual) setStatus('在线音源已是最新：' + name);
      else if (NM.lx && NM.lx.pushLog) NM.lx.pushLog('info', '在线音源已是最新：' + name);
      return;
    }

    var wrote = false;
    var part = dest + '.part';
    try {
      wrote = utils.WriteTextFile(part, text) !== false;
      if (wrote) {
        try { wrote = utils.CopyFile(part, dest, true) !== false; } catch (e3) { wrote = false; }
      }
    } catch (e4) { wrote = false; }
    try { if (utils.FileExists(part)) utils.RemovePath(part); } catch (e5) {}
    if (!wrote) {
      try { wrote = utils.WriteTextFile(dest, text) !== false; } catch (e6) { wrote = false; }
    }
    if (!wrote) throw new Error('写入失败（可能没有权限）：' + dest);

    onlineCheckBusy = false;
    reloadAfterOnline((old ? '在线音源已更新：' : '在线音源已下载：') + name);
  }).then(null, function (e) {
    onlineCheckBusy = false;
    if (onlineScriptUrl() !== url) {
      setTimeout(function () { checkOnlineScript({ manual: true }); }, 0);
      return;
    }
    var msg = (e && e.message) || String(e);
    if (NM.lx && NM.lx.pushLog) NM.lx.pushLog('warn', '在线音源检查失败：' + msg);
    if (opt.manual) setStatus('在线音源检查失败：' + msg, true);
    else if (opt.startup) setStatus('在线音源检查失败，继续使用本地脚本（详情见诊断日志）');
  });
}

function sourceCount() {
  var n = 0;
  (NM.lx.state.runtimes || []).forEach(function (r) { if (r.sources) n++; });
  return n;
}

var COMMENT_TTL = 7 * 24 * 3600 * 1000;
var BIO_TTL = 30 * 24 * 3600 * 1000;
var BIO_PREFETCH_TIMER = 0;
var BIO_PREFETCH_LAST_AT = 0;
var BIO_PREFETCH_INFLIGHT = {};
var BIO_PREFETCH_DONE_AT = {};
var BIO_PREFETCH_FAIL_AT = {};
var COMMENT_PREFETCH_INFLIGHT = {};
var COMMENT_PREFETCH_DONE_AT = {};
var COMMENT_PREFETCH_FAIL_AT = {};

function bioAutoOn() {
  return String(getP('lx.bioAuto', '1')) !== '0';
}
function commentAutoOn() {
  return String(getP('lx.commentAuto', '1')) !== '0';
}

function artistPicFresh(picFile) {
  if (!fileReady(picFile)) return false;
  var meta = picFile + '.meta';
  var txt = '';
  try { txt = String(utils.ReadTextFile(meta, 65001) || ''); } catch (e) { }
  if (!txt) {
    try { utils.WriteTextFile(meta, String(Date.now())); } catch (e2) { }
    return true;
  }
  var t = parseInt(txt, 10);
  if (!t || isNaN(t)) return true;
  return (Date.now() - t) < BIO_TTL;
}

function prefetchArtistBioNow(handle) {
  if (!bioAutoOn()) return;
  var name = '';
  try { name = String(fb.TitleFormat('%artist%').EvalWithMetadb(handle) || '').trim(); } catch (e) { }
  if (!name) {
    try { if (lastTrack && lastTrack.artist) name = String(lastTrack.artist).trim(); } catch (e2) { }
  }
  if (!name) return;
  var safe = cleanName(name, 40);
  if (!safe) return;
  var bioDir = cacheSubDir('bio');
  var artDir = cacheSubDir('artist');
  if (!bioDir || !artDir) return;
  var bioFile = bioDir + '\\' + safe + '.txt';
  var picFile = artDir + '\\' + safe + '.jpg';
  var needBio = !readCacheText(bioFile, BIO_TTL);
  var picFresh = artistPicFresh(picFile);
  var needPic = !picFresh;
  if (!needBio && !needPic) return;
  var now = Date.now();
  if (BIO_PREFETCH_INFLIGHT[name]) return;
  if (BIO_PREFETCH_DONE_AT[name] && now - BIO_PREFETCH_DONE_AT[name] < 6 * 3600 * 1000) return;
  if (BIO_PREFETCH_FAIL_AT[name] && now - BIO_PREFETCH_FAIL_AT[name] < 10 * 60 * 1000) return;
  if (now - BIO_PREFETCH_LAST_AT < 30 * 1000) return;
  if (!NM || !NM.providers || typeof NM.providers.artistInfo !== 'function') return;
  BIO_PREFETCH_LAST_AT = now;
  BIO_PREFETCH_INFLIGHT[name] = true;
  withTimeout(NM.providers.artistInfo(name), 25000, '预取艺人资料').then(function (info) {
    delete BIO_PREFETCH_INFLIGHT[name];
    if (!info) {
      BIO_PREFETCH_FAIL_AT[name] = Date.now();
      return;
    }
    if (!info.name) info.name = name;
    if (needBio) {
      try { var text = formatBio(info); if (text) writeCacheText(bioFile, text); } catch (eB) { }
    }
    if (needPic) {
      var picScheduled = false;
      try {
        var url = artistPicUrl(info && info.pic);
        if (url) { downloadBioPic(url, picFile, name, !picFresh); picScheduled = true; }
      } catch (eP) { }
      if (!picScheduled) {
        BIO_PREFETCH_FAIL_AT[name] = Date.now();
        return;
      }
    }
    BIO_PREFETCH_DONE_AT[name] = Date.now();
  }, function () {
    delete BIO_PREFETCH_INFLIGHT[name];
    BIO_PREFETCH_FAIL_AT[name] = Date.now();
  });
}

function prefetchTrackCommentsNow() {
  if (!commentAutoOn()) return;
  var track = null;
  try { track = targetTrack(); } catch (eCT0) { track = null; }
  if (!track || (!track.title && !track.artist)) return;
  var dir = cacheSubDir('review');
  if (!dir) return;
  var base = docBase(track);
  var file = dir + '\\' + base + '.json';
  var cached = readCacheJson(file, COMMENT_TTL);
  if (cached && cached.items && cached.items.length) return;
  var key = base;
  var now = Date.now();
  if (COMMENT_PREFETCH_INFLIGHT[key]) return;
  if (COMMENT_PREFETCH_DONE_AT[key] && now - COMMENT_PREFETCH_DONE_AT[key] < 6 * 3600 * 1000) return;
  if (COMMENT_PREFETCH_FAIL_AT[key] && now - COMMENT_PREFETCH_FAIL_AT[key] < 10 * 60 * 1000) return;
  if (!NM || !NM.providers || typeof NM.providers.comments !== 'function') return;
  var req = null;
  try { req = NM.providers.comments(track, 'wy'); } catch (eCT1) {
    COMMENT_PREFETCH_FAIL_AT[key] = now;
    return;
  }
  COMMENT_PREFETCH_INFLIGHT[key] = true;
  withTimeout(req, 25000, '预取评论').then(function (items) {
    delete COMMENT_PREFETCH_INFLIGHT[key];
    if (!items || !items.length) {
      COMMENT_PREFETCH_FAIL_AT[key] = Date.now();
      return;
    }
    writeCacheJson(file, { at: Date.now(), items: items });
    COMMENT_PREFETCH_DONE_AT[key] = Date.now();
  }, function () {
    delete COMMENT_PREFETCH_INFLIGHT[key];
    COMMENT_PREFETCH_FAIL_AT[key] = Date.now();
  });
}

function scheduleBioPrefetch() {
  if (BIO_PREFETCH_TIMER) {
    clearTimeout(BIO_PREFETCH_TIMER);
    BIO_PREFETCH_TIMER = 0;
  }
  if (!bioAutoOn() && !commentAutoOn()) return;
  BIO_PREFETCH_TIMER = setTimeout(function () {
    BIO_PREFETCH_TIMER = 0;
    var h = null;
    try { h = fb.GetNowPlaying(); } catch (e) { }
    if (h) {
      try { prefetchArtistBioNow(h); } catch (eBioP) { }
    }
    try { prefetchTrackCommentsNow(); } catch (eCmtP) { }
  }, 2500);
}

var commentLoadId = 0;

function readCacheJson(file, ttl) {
  if (!file) return null;
  try {
    if (!utils.FileExists(file)) return null;
    var txt = utils.ReadTextFile(file, 65001);
    var j = JSON.parse(String(txt == null ? '' : txt).replace(/^\uFEFF/, ''));
    if (!j || typeof j !== 'object') return null;
    if (ttl && j.at && (Date.now() - j.at) > ttl) return null;
    return j;
  } catch (e) {
    return null;
  }
}

function writeCacheJson(file, obj) {
  if (!file) return;
  try { utils.WriteTextFile(file, JSON.stringify(obj)); } catch (e) {}
}

function readCacheText(file, ttl) {
  if (!file) return null;
  try {
    if (!utils.FileExists(file)) return null;
    var size = 0;
    try { size = utils.GetFileSize(file); } catch (e) {}
    if (!size) return null;
    if (ttl) {
      var txt0 = String(utils.ReadTextFile(file, 65001) || '');
      var m = /^#lx-at:(\d+)\r?\n/.exec(txt0);
      if (m && (Date.now() - Number(m[1])) > ttl) return null;
      return txt0.replace(/^#lx-at:\d+\r?\n/, '');
    }
    return String(utils.ReadTextFile(file, 65001) || '');
  } catch (e) {
    return null;
  }
}

function writeCacheText(file, text) {
  if (!file) return;
  try {
    utils.WriteTextFile(file, '#lx-at:' + Date.now() + '\n' + String(text == null ? '' : text));
  } catch (e) {}
}

function normLoose(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[\s·・.\-_'’"“”()（）\[\]【】、,，;；\/&＋+]/g, '');
}

function sameTrackAs(a, b) {
  if (!a || !b) return false;
  var t1 = normLoose(a.title);
  var t2 = normLoose(b.title);
  if (!t1 || !t2 || t1 !== t2) return false;
  var a1 = normLoose(a.artist);
  var a2 = normLoose(b.artist);
  if (a1 && a2 && a1 !== a2) return false;
  return true;
}

function targetTrack() {
  var h = nowPlayingHandle();
  if (h && lastTrack && isStreamHandle(h) && lxCurrentIsOurs(h)) return lastTrack;
  if (h && isStreamHandle(h)) {
    var hp = '';
    try { hp = String(h.Path || ''); } catch (e0) { hp = ''; }
    if (hp) {
      try {
        var hit = lxUrlMapLookup(hp);
        if (hit && hit.tr) return hit.tr;
      } catch (e1) { }
      try {
        var info = lxInfoOf(h);
        if (info && (info.artist || info.title)) {
          return {
            title: String(info.title || ''), artist: String(info.artist || ''),
            album: String(info.album || ''), source: '', id: '', songmid: '', hash: '', rid: ''
          };
        }
      } catch (e2) { }
    }
  }
  var cur = null;
  if (h) {
    var t = '', a = '', al = '';
    try { t = String(fb.TitleFormat('%title%').EvalWithMetadb(h) || ''); } catch (e) { t = ''; }
    try { a = String(fb.TitleFormat('%artist%').EvalWithMetadb(h) || ''); } catch (e) { a = ''; }
    try { al = String(fb.TitleFormat('%album%').EvalWithMetadb(h) || ''); } catch (e) { al = ''; }
    if (t || a) cur = { title: t, artist: a, album: al, source: '', id: '', songmid: '', hash: '', rid: '' };
  }
  if (cur && lastTrack && sameTrackAs(cur, lastTrack)) return lastTrack;
  if (cur) return cur;
  return lastTrack;
}

function similarSeedAvailable() {
  if (lastTrack && (lastTrack.title || lastTrack.artist)) return true;
  if (selected >= 0 && tracks[selected] && (tracks[selected].title || tracks[selected].artist)) return true;
  try { if (nowPlayingHandle()) return true; } catch (eSL0) {}
  return false;
}

function similarSeedTrack() {
  var t = targetTrack();
  if (t && (t.title || t.artist || t.id || t.songmid)) return t;
  if (selected >= 0 && tracks[selected]) return tracks[selected];
  return null;
}

function similarSnapshot() {
  return {
    tab: tab, viewMode: viewMode, tracks: tracks, trackTitle: trackTitle,
    selected: selected, trackScroll: trackScroll, boardIndex: boardIndex,
    boardScroll: boardScroll, collMode: collMode, collKeyword: collKeyword,
    collItems: collItems, collIndex: collIndex, collScroll: collScroll,
    hotMode: hotMode, searchKeyword: searchKeyword,
    hotTracks: hotTracks, hotPlatform: hotPlatform, hotAt: hotAt
  };
}

function openSimilarSongs(seed, opts) {
  opts = opts || {};
  if (editKind) endEdit();
  if (overlay) closeOverlay();
  if (setOpen) setOpen = false;
  seed = seed || similarSeedTrack();
  if (!seed || (!seed.title && !seed.artist && !seed.id && !seed.songmid)) {
    setStatus('没有当前曲目，先播放或选中一首再点「相似」', true);
    return;
  }
  if (viewMode !== 'similar') similarSnap = similarSnapshot();
  var token = ++similarToken;
  reqSeq++;
  similarSeed = seed;
  similarBusy = true;
  busy = true;
  hotMode = false;
  hotLoading = false;
  tab = 1;
  viewMode = 'similar';
  tracks = [];
  trackTitle = '相似歌曲 · ' + docBase(seed);
  selected = -1;
  trackScroll = 0;
  computeLayout();
  clampScroll();
  setStatus('正在拉取相似歌曲：' + docBase(seed) + ' …');
  repaint();

  var p;
  try { p = NM.providers.similarSongs(seed, 30); } catch (eCall) { p = Promise.reject(eCall); }
  Promise.resolve(p).then(function (res) {
    if (token !== similarToken || viewMode !== 'similar') return;
    similarBusy = false;
    busy = false;
    var list = (res && res.tracks) || [];
    tracks = list;
    selected = tracks.length ? 0 : -1;
    trackScroll = 0;
    var used = (res && res.platform === 'tx') ? 'QQ音乐' : '网易云';
    trackTitle = '相似歌曲 · ' + docBase(seed) + ' · ' + used;
    computeLayout();
    clampScroll();
    if (!tracks.length) {
      setStatus('没有找到「' + docBase(seed) + '」的相似歌曲', true);
    } else {
      setStatus('相似歌曲（' + used + '）· ' + tracks.length + ' 首' + (res && res.fallback ? '（已回退网易云）' : ''));
    }
    repaint();
  }, function (e) {
    if (token !== similarToken || viewMode !== 'similar') return;
    similarBusy = false;
    busy = false;
    tracks = [];
    selected = -1;
    setStatus('取相似歌曲失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function closeSimilarView() {
  if (viewMode !== 'similar') return;
  similarToken++;
  similarBusy = false;
  busy = false;
  var s = similarSnap;
  similarSnap = null;
  similarSeed = null;
  if (!s) {
    viewMode = 'search';
    trackTitle = '';
    tracks = [];
    selected = -1;
    trackScroll = 0;
    computeLayout();
    clampScroll();
    repaint();
    return;
  }
  tab = s.tab; viewMode = s.viewMode; tracks = s.tracks; trackTitle = s.trackTitle;
  selected = s.selected; trackScroll = s.trackScroll; boardIndex = s.boardIndex;
  boardScroll = s.boardScroll; collMode = s.collMode; collKeyword = s.collKeyword;
  collItems = s.collItems; collIndex = s.collIndex; collScroll = s.collScroll;
  hotMode = s.hotMode; searchKeyword = s.searchKeyword;
  hotTracks = s.hotTracks; hotPlatform = s.hotPlatform; hotAt = s.hotAt;
  computeLayout();
  clampScroll();
  setStatus('已返回');
  repaint();
}

function openOverlay(kind, name, subject) {
  if (editKind) endEdit();
  if (overlay === 'probe' && kind !== 'probe' && probeBusy) probeCancel();
  setOpen = false;
  if (kind !== 'comments') overlayCommentsKey = '';
  if (kind !== 'bio') overlayBioName = '';
  overlay = kind;
  overlayName = name || '';
  overlaySubject = subject || '';
  overlayItems = null;
  overlayText = '';
  overlayCols = [];
  overlayWrapKey = '';
  overlayScroll = 0;
  overlayError = '';
  overlayLoading = true;
  overlayHot = '';
  resetBioState();
  try { refreshBackground(false); } catch (eBG0) { }
  repaint();
}

function resetBioState() {
  bioTracks = [];
  bioTotal = 0;
  bioShow = BIO_PAGE;
  bioSongScroll = 0;
  bioMoreHot = false;
  bioSongSel = -1;
  bioId = 0;
  bioPicLoading = false;
  bioPicPath = '';
  bioSongsBusy = false;
  bioSongsFull = false;
}

function closeOverlay() {
  g_needClear = true;
  if (overlay === 'probe') {
    if (probeBusy) probeCancel();
    probeHot = false;
    probePickHot = false;
    probeStopHot = false;
  }
  commentLoadId++;
  bioViewToken++;
  overlayCommentsKey = '';
  overlayBioName = '';
  overlay = '';
  overlayItems = null;
  overlayText = '';
  overlayCols = [];
  overlayWrapKey = '';
  overlayScroll = 0;
  overlayLoading = false;
  overlayError = '';
  overlayHot = '';
  if (bioPicClickTimer) { clearTimeout(bioPicClickTimer); bioPicClickTimer = 0; }
  scriptHot = false;
  resetBioState();
  repaint();
}

function openDiagnostics() {
  openOverlay('logs', '诊断 / 日志', lastProblem ? '含最近一次失败原因' : '当前没有失败记录');
  overlayLoading = false;
  rebuildOverlayLines(true);
  repaint();
}

var PROBE_SRC = ['tx', 'wy', 'kw', 'kg', 'mg', 'qs'];
var PROBE_Q = ['128k', '320k', 'flac', 'hires'];
var PROBE_Q_LABEL = { '128k': '128Kbps', '320k': '320Kbps', flac: 'FLAC',
                      hires: 'Hi-Res' };
var PROBE_Q_SHORT = { '128k': '128K', '320k': '320K', flac: 'FLAC',
                      hires: 'Hi-Res' };
var PROBE_SAMPLES = 2;
var PROBE_KEYWORD = '两只老虎';
var PROBE_TIMEOUT = 15000;

var probeRun = 0;
var probeBusy = false;
var probeAt = 0;
var probeFromSaved = false;
var probeRes = {};
var probeSampleCache = {};
var probeMsg = '还没检测过';
var probeNote = '';
var probeHot = false;
var probePickHot = false;
var probeStopHot = false;

function probeSel(key, list) {
  var raw = propStr(key, '').trim();
  if (!raw) return list.slice();
  var parts = raw.split(',');
  var out = [];
  for (var i = 0; i < list.length; i++) {
    if (parts.indexOf(list[i]) >= 0) out.push(list[i]);
  }
  return out;
}

function probeQTiers() { return probeSel('lx.probeQ', PROBE_Q); }
function probePSrcs() { return probeSel('lx.probeSrc', PROBE_SRC); }
function probeQOn(q) { return probeQTiers().indexOf(q) >= 0; }
function probePOn(p) { return probePSrcs().indexOf(p) >= 0; }

function probeSaveSel(key, on, list) {
  var out = [];
  for (var i = 0; i < list.length; i++) {
    if (on.indexOf(list[i]) >= 0) out.push(list[i]);
  }
  setProp(key, out.join(','));
}

function probeToggleQ(q) {
  if (probeBusy) { setStatus('正在检测，等这一轮跑完再改勾选', true); return; }
  var on = probeQTiers();
  var i = on.indexOf(q);
  if (i >= 0) {
    if (on.length <= 1) { setStatus('至少要留一档，全不勾就没东西可测了', true); return; }
    on.splice(i, 1);
  } else {
    on.push(q);
  }
  probeSaveSel('lx.probeQ', on, PROBE_Q);
  var lab = on.map(function (x) { return PROBE_Q_LABEL[x] || x; });
  setStatus('检测档位：' + (lab.length ? lab.join(' / ') : '一档都没勾'));
  repaint();
}

function probeToggleP(p) {
  if (probeBusy) { setStatus('正在检测，等这一轮跑完再改勾选', true); return; }
  var on = probePSrcs();
  var i = on.indexOf(p);
  if (i >= 0) {
    if (on.length <= 1) { setStatus('至少要留一个平台，全不勾就没东西可测了', true); return; }
    on.splice(i, 1);
  } else {
    on.push(p);
  }
  probeSaveSel('lx.probeSrc', on, PROBE_SRC);
  var lab = on.map(probeName);
  setStatus('检测平台：' + (lab.length ? lab.join(' / ') : '一个都没勾'));
  repaint();
}

function probeSavedFile() {
  var dir = cacheSubDir('probe');
  if (!dir) return '';
  var id = probeScriptId();
  if (id) id = id.replace(/[\\\/:*?"<>|\s]/g, '_');
  return dir + '\\' + (id || 'all') + '.json';
}

function probeSaveRes() {
  try {
    var file = probeSavedFile();
    if (!file) return;
    var cells = [];
    PROBE_SRC.forEach(function (p) {
      PROBE_Q.forEach(function (q) {
        var c = probeCell(p, q);
        if (c.st === 'wait' || c.st === 'run' || c.st === 'na') return;
        cells.push([p, q, c.st, Math.round(c.ms || 0), c.via || '']);
      });
    });
    if (!cells.length) return;
    writeCacheJson(file, { at: probeAt || Date.now(), qs: PROBE_Q.join(','), cells: cells });
  } catch (e) {}
}

function probeLoadSaved() {
  probeResetRes();
  probeAt = 0;
  probeFromSaved = false;
  probeNote = '';
  probeMsg = '还没检测过';

  var j = readCacheJson(probeSavedFile(), 0);
  if (!j || !j.at || !j.cells || !j.cells.length) return false;
  if (String(j.qs || '') !== PROBE_Q.join(',')) return false;

  probeAt = Number(j.at) || 0;
  probeFromSaved = true;
  probeMsg = '上次检测';
  j.cells.forEach(function (a) {
    if (!a) return;
    var p = a[0], q = a[1];
    if (!probeRes[p] || !probeRes[p][q]) return;
    var st = a[2] || 'na';
    if (st === 'addr') st = 'ok';
    probeRes[p][q] = { st: st, ms: Number(a[3]) || 0,
                       why: '', via: a[4] || '', url: '' };
  });
  return true;
}

function probeResetRes() {
  var qs = probeQTiers(), ps = probePSrcs();
  probeRes = {};
  PROBE_SRC.forEach(function (p) {
    probeRes[p] = {};
    var pOn = ps.indexOf(p) >= 0;
    PROBE_Q.forEach(function (q) {
      probeRes[p][q] = { st: (pOn && qs.indexOf(q) >= 0) ? 'wait' : 'na',
                         ms: 0, why: '', via: '', url: '' };
    });
  });
}
probeResetRes();

function probeName(p) {
  var meta = (NM.providers && NM.providers.meta) || {};
  return (meta[p] && (meta[p].short || meta[p].name)) || p;
}

function probeCell(p, q) {
  return (probeRes[p] || {})[q] || { st: 'na', ms: 0, why: '', via: '', url: '' };
}

function probeReady() {
  return !!(NM.lx && typeof NM.lx.probeUrl === 'function' &&
            NM.providers && typeof NM.providers.search === 'function');
}

function probeScriptId() {
  try { return String(getP('lx.probeScript', '') || ''); } catch (e) { return ''; }
}

function probeScriptRuntime() {
  var id = probeScriptId();
  if (!id) return null;
  var list = scriptRuntimes();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return null;
}

function probeScriptLabel() {
  var id = probeScriptId();
  if (!id) return '全部脚本';
  var rt = probeScriptRuntime();
  return rt ? scriptName(rt) : ('已移除的脚本：' + id);
}

function setProbeScript(id) {
  setProp('lx.probeScript', id || '');
  probeRun++;
  probeBusy = false;
  probeLoadSaved();
  setStatus('音质检测范围：' + probeScriptLabel() + (probeAt ? '（下面显示上次结果）' : '') +
            '，点「开始检测」开始');
  repaint();
}

function probeClock(ts) {
  var d = new Date(ts || Date.now());
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  return p2(d.getHours()) + ':' + p2(d.getMinutes()) + ':' + p2(d.getSeconds());
}

function probeSummary() {
  var qs = probeQTiers(), ps = probePSrcs();
  var okN = 0, total = 0, undecl = 0, hit = [];
  ps.forEach(function (p) {
    var n = 0, tried = 0;
    qs.forEach(function (q) {
      var st = probeCell(p, q).st;
      if (st === 'wait' || st === 'run' || st === 'na') return;
      if (st === 'undecl') { undecl++; return; }
      tried++;
      if (st === 'ok') { okN++; n++; }
    });
    if (!tried) return;
    total += tried;
    if (n) hit.push(probeName(p) + ' ' + n + ' 档');
  });
  if (!total && !undecl) return '没有结果';
  return okN + '/' + total + ' 格可用' +
         (hit.length ? '（' + hit.join('、') + '）' : '') +
         (undecl ? '，' + undecl + ' 格未声明（—）' : '');
}

function probeSamplesOf(p) {
  if (probeSampleCache[p]) return Promise.resolve(probeSampleCache[p]);
  var search = (NM.providers && NM.providers.search) || null;
  if (!search) { probeSampleCache[p] = []; return Promise.resolve([]); }

  function ask(kw) {
    return NM.lx.withTimeout(Promise.resolve(search([p], kw, 1, 24)), 15000, '搜索样本')
      .then(function (res) {
        var one = res && res[0] != null ? res[0] : res;
        if (Array.isArray(one)) return one;
        return (one && one.ok && Array.isArray(one.tracks)) ? one.tracks : [];
      }, function () { return []; });
  }

  return ask(PROBE_KEYWORD).then(function (list) {
    if (list.length) return list;
    return ask('热门');
  }).then(function (list) {
    probeSampleCache[p] = list || [];
    return probeSampleCache[p];
  });
}

function probeTypeHas(t, q) {
  var ty = t && t.types;
  if (!ty) return false;
  if (ty[q]) return true;
  if (q === 'hires') return !!(ty.hires || ty.flac24bit || ty.master);
  return false;
}

function probeTyped(t) {
  var ty = t && t.types;
  if (!ty) return false;
  for (var k in ty) { if (ty[k] != null) return true; }
  return false;
}

function probeQMatch(ql, q) {
  if (ql.indexOf(q) >= 0) return true;
  if (q === 'hires') return ql.indexOf('flac24bit') >= 0 || ql.indexOf('master') >= 0;
  return false;
}

function probeDeclaredQ(p, q) {
  var only = probeScriptId();
  var list = scriptRuntimes();
  var any = false, sawList = false;
  for (var i = 0; i < list.length; i++) {
    var rt = list[i];
    if (only && rt.id !== only) continue;
    var s = rt.sources && rt.sources[p];
    if (!s) continue;
    if ((s.actions || ['musicUrl']).indexOf('musicUrl') < 0) continue;
    any = true;
    var ql = (s.qualitys || []).slice();
    if (!ql.length) return true;
    sawList = true;
    if (probeQMatch(ql, q)) return true;
  }
  if (!any) return false;
  if (!sawList) return true;
  return false;
}

function probeSamplesFor(p, q) {
  var all = probeSampleCache[p] || [];
  var typed = [], marked = [];
  all.forEach(function (t) {
    if (!t) return;
    if (probeTyped(t)) typed.push(t);
    if (probeTypeHas(t, q)) marked.push(t);
  });
  if (marked.length) return { list: marked.slice(0, PROBE_SAMPLES), why: '' };
  if (typed.length) {
    return { list: [], why: '样本里没有声明支持这一档的曲子（显示 —）' };
  }
  return { list: all.slice(0, PROBE_SAMPLES), why: '' };
}

function probeResolveOnce(p, track, q) {
  var only = probeScriptId();
  function byScript() {
    var opt = { timeout: PROBE_TIMEOUT };
    if (only) opt.script = only;
    return NM.lx.probeUrl(p, buildMusicInfo(track), q, opt)
      .then(function (r) { return { url: r.url, via: r.script || '脚本' }; });
  }
  var nativeOk = !only && p === 'tx' && txNativeEnabled() && NM.providers &&
                 typeof NM.providers.txUrlExact === 'function';
  if (!nativeOk) return byScript();
  return NM.providers.txUrlExact(track, q).then(function (r) {
    return { url: r.url, via: '内置' };
  }, byScript);
}

function probeLosslessQ(q) {
  return q === 'flac' || q === 'flac24bit' || q === 'hires' || q === 'master';
}

var probeLastFlac = null;
var probeLastHttp = 0;

function flacInfoOf(b) {
  if (!b || b.length < 42) return null;
  if ((b[0] & 0xFF) !== 0x66 || (b[1] & 0xFF) !== 0x4C ||
      (b[2] & 0xFF) !== 0x61 || (b[3] & 0xFF) !== 0x43) return null;
  if ((b[4] & 0x7F) !== 0) return null;
  var d = 8;
  var rate = ((b[d + 10] & 0xFF) << 12) | ((b[d + 11] & 0xFF) << 4) |
             ((b[d + 12] & 0xFF) >> 4);
  var bits = (((b[d + 12] & 0x01) << 4) | ((b[d + 13] & 0xFF) >> 4)) + 1;
  var ch = (((b[d + 12] & 0xFF) >> 1) & 0x07) + 1;
  if (!rate || !bits) return null;
  return { rate: rate, bits: bits, ch: ch };
}

function probeVerify(url, q) {
  probeLastFlac = null;
  probeLastHttp = 0;
  if (NM.lx && typeof NM.lx.encryptedExt === 'function' && NM.lx.encryptedExt(url)) {
    return 'enc';
  }
  if (looksTrialUrl(url)) return 'trial';
  if (!NM.http || typeof NM.http.probe !== 'function') return 'probe';
  return NM.http.probe(url, 8000).then(function (r) {
    var st = (r && (r.statusCode || r.status)) || 0;
    probeLastHttp = st;
    if (st && st >= 400) return 'probe';
    var body = (r && (r.body || r.raw)) || null;
    if (!body || !body.length) return 'probe';
    var kind = audioKindOf(body);
    if (!kind) return 'probe';
    if (probeLosslessQ(q) && kind !== 'flac') return 'low';
    if (q === 'hires') {
      probeLastFlac = flacInfoOf(body);
      if (!probeLastFlac) return 'probe';
      if (probeLastFlac.bits < 24 && probeLastFlac.rate <= 48000) return 'low16';
    }
    return 'ok';
  }, function () { return 'probe'; });
}

function probeOneCell(p, q, run) {
  var cell = probeRes[p][q];
  if (!cell) return Promise.resolve();
  cell.st = 'run';
  cell.why = '';
  cell.url = '';
  repaint();

  if (!probeDeclaredQ(p, q)) {
    cell.st = 'undecl';
    cell.why = '脚本没声明这一档（显示 —）';
    repaint();
    return Promise.resolve();
  }

  var info = probeSamplesFor(p, q);
  var list = info.list;
  if (!list.length) {
    cell.st = 'undecl';
    cell.why = info.why || '没有可用样本（显示 —）';
    repaint();
    return Promise.resolve();
  }

  var t0 = Date.now();
  var lastAddr = null;
  var lastLow = null;
  var lastErr = '';

  function say(why) {
    probeNote = probeName(p) + ' ' + (PROBE_Q_LABEL[q] || q) + '：' + why;
    repaint();
  }

  function at(i) {
    if (run !== probeRun) return Promise.resolve();
    if (i >= list.length) {
      cell.ms = Date.now() - t0;
      if (lastAddr) {
        cell.st = 'ok';
        cell.why = lastAddr.why;
        cell.via = lastAddr.via;
        cell.url = lastAddr.url;
        say(lastAddr.why);
      } else {
        cell.st = 'fail';
        cell.why = (lastLow && lastLow.why) || lastErr || cell.why || '取链失败';
        cell.ms = Date.now() - t0;
        say(cell.why);
      }
      return Promise.resolve();
    }

    return probeResolveOnce(p, list[i], q).then(function (r) {
      return probeVerify(r.url, q).then(function (v) {
        if (run !== probeRun) return;
        cell.ms = Date.now() - t0;
        cell.via = r.via || '';
        cell.url = r.url;

        if (v === 'ok') {
          cell.st = 'ok';
          cell.why = '';
          repaint();
          return;
        }

        if (v === 'probe') {
          lastAddr = {
            why: '直链可用' + (probeLastHttp ? '（探测 HTTP ' + probeLastHttp + '，未证实内容）'
                                            : '（探测没证实内容）'),
            via: r.via, url: r.url
          };
          say(lastAddr.why + '，再试下一首');
          return at(i + 1);
        }

        var lowWhy = '';
        if (v === 'enc') lowWhy = '脚本给的是加密格式，foobar2000 播不了';
        else if (v === 'trial') lowWhy = '只拿到 30 秒试听，不算完整这一档';
        else if (v === 'low16') {
          lowWhy = '只拿到 ' + (probeLastFlac ? probeLastFlac.bits + 'bit / ' +
                   (probeLastFlac.rate / 1000).toFixed(probeLastFlac.rate % 1000 ? 1 : 0) +
                   'kHz' : '16bit') + ' 的 FLAC，不够 Hi-Res';
        } else if (v === 'low') lowWhy = '只拿到有损格式，不是 FLAC';

        lastLow = { why: lowWhy || '这一档没取到', via: r.via, url: r.url };
        say(lastLow.why + '，换下一首再试');
        return at(i + 1);
      });
    }, function (e) {
      lastErr = (e && e.message) || String(e);
      cell.why = lastErr;
      return at(i + 1);
    });
  }

  return at(0);
}

function probeCancel() {
  probeRun++;
  probeBusy = false;
  probeMsg = '已取消（只留下已经测到的）';
  PROBE_SRC.forEach(function (p) {
    PROBE_Q.forEach(function (q) {
      var c = (probeRes[p] || {})[q];
      if (c && (c.st === 'run' || c.st === 'wait')) c.st = 'na';
    });
  });
  probeAt = Date.now();
  probeFromSaved = false;
  probeSaveRes();
  setStatus('已停止检测：' + probeSummary());
  repaint();
}

function probeStart() {
  if (probeBusy) return;
  if (!probeReady()) {
    setStatus('音源脚本还没加载好，先「重载音源」再检测', true);
    probeMsg = '音源脚本没就绪';
    repaint();
    return;
  }

  var qs = probeQTiers(), ps = probePSrcs();
  if (!qs.length) {
    setStatus('一档都没勾：把 128Kbps / 320Kbps / FLAC / Hi-Res 里的勾选框勾上再检测', true);
    probeMsg = '没有勾选任何档位';
    repaint();
    return;
  }
  if (!ps.length) {
    setStatus('一个平台都没勾：把要测的平台勾上再检测', true);
    probeMsg = '没有勾选任何平台';
    repaint();
    return;
  }

  var only = probeScriptId();
  var onlyRt = null;
  if (only) {
    onlyRt = probeScriptRuntime();
    if (!onlyRt) {
      setStatus('选中的检测音源脚本不在了，请在设置里重新选择', true);
      probeMsg = '检测音源脚本不存在';
      repaint();
      return;
    }
  }

  var run = ++probeRun;
  probeResetRes();
  probeSampleCache = {};
  probeBusy = true;
  probeAt = 0;
  probeFromSaved = false;
  probeNote = '';
  probeMsg = (only ? '只测 ' + probeScriptLabel() + ' · ' : '') + '正在搜索样本歌曲…';
  repaint();

  var todo = [];
  for (var i0 = 0; i0 < PROBE_SRC.length; i0++) {
    if (ps.indexOf(PROBE_SRC[i0]) >= 0) todo.push(PROBE_SRC[i0]);
  }

  function step(i) {
    if (run !== probeRun) return Promise.resolve();
    if (i >= todo.length) return Promise.resolve();
    var p = todo[i];

    var psrc = onlyRt && onlyRt.sources && onlyRt.sources[p];
    if (onlyRt && (!psrc || (psrc.actions || ['musicUrl']).indexOf('musicUrl') < 0)) {
      PROBE_Q.forEach(function (q) {
        var c = (probeRes[p] || {})[q];
        if (!c) return;
        c.st = 'undecl';
        c.why = '该脚本没声明支持' + probeName(p);
      });
      probeNote = onlyRt.name + ' 没声明支持' + probeName(p) + '，这一行标 —';
      repaint();
      return step(i + 1);
    }

    probeMsg = '正在检测 ' + (only ? probeScriptLabel() + ' · ' : '') +
               probeName(p) + ' …（' + (i + 1) + '/' + todo.length + '）';
    repaint();

    return probeSamplesOf(p).then(function () {
      if (run !== probeRun) return;
      var queue = [];
      PROBE_Q.forEach(function (q) {
        var c = (probeRes[p] || {})[q];
        if (!c) return;
        if (qs.indexOf(q) < 0) return;
        if (!probeDeclaredQ(p, q)) {
          c.st = 'undecl';
          c.why = '脚本没声明这一档';
          return;
        }
        var s = probeSamplesFor(p, q);
        if (!s.list.length) {
          c.st = 'undecl';
          c.why = s.why || '没有样本声明这一档';
          return;
        }
        queue.push(q);
      });
      if (!queue.length) {
        repaint();
        return;
      }
      var workers = [];
      for (var k = 0; k < Math.min(2, queue.length); k++) {
        workers.push((function loop() {
          if (run !== probeRun) return Promise.resolve();
          var q = queue.shift();
          if (!q) return Promise.resolve();
          return probeOneCell(p, q, run).then(loop);
        })());
      }
      return Promise.all(workers);
    }).then(function () { return step(i + 1); });
  }

  step(0).then(function () {
    if (run !== probeRun) return;
    probeBusy = false;
    probeAt = Date.now();
    probeMsg = '检测完成';
    probeSaveRes();
    setStatus('音源音质检测完成' + (only ? '（只测 ' + probeScriptLabel() + '）' : '') +
              '：' + probeSummary());
    repaint();
  });
}

function openProbeScriptMenu(x, y) {
  var list = scriptRuntimes();
  var cur = probeScriptId();
  var m = window.CreatePopupMenu();
  var ids = {};
  var next = 100;

  m.AppendMenuItem(MF_STRING | (cur ? 0 : MF_CHECKED), 1, '全部脚本（按加载顺序）');
  m.AppendMenuSeparator();

  for (var i = 0; i < list.length; i++) {
    var rt = list[i];
    var sup = [];
    PROBE_SRC.forEach(function (p) {
      var s = rt.sources && rt.sources[p];
      if (s && (s.actions || ['musicUrl']).indexOf('musicUrl') >= 0) {
        sup.push(probeName(p));
      }
    });
    var label = scriptName(rt);
    label += sup.length ? ('（' + sup.join('/') + '）') : '（没有可检测的平台）';
    m.AppendMenuItem(MF_STRING | (sup.length ? 0 : MF_GRAYED) |
                     (rt.id === cur ? MF_CHECKED : 0), next, label);
    if (sup.length) ids[next] = rt.id;
    next++;
  }
  if (!list.length) m.AppendMenuItem(MF_GRAYED, 2, '还没有加载到音源脚本');

  m.AppendMenuSeparator();
  m.AppendMenuItem(MF_STRING, 3, '重新加载音源脚本');
  m.AppendMenuItem(MF_STRING, 4, '打开音源脚本目录…');

  var sel = m.TrackPopupMenu(x, y);
  if (!sel) return;
  if (sel === 1) { setProbeScript(''); return; }
  if (ids[sel]) { setProbeScript(ids[sel]); return; }
  if (sel === 3) { reloadSources('音源脚本已重新加载'); repaint(); return; }
  if (sel === 4) { openScriptDirAction(); return; }
}

var PROBE_LEGEND_H = 16;
var PROBE_PICK_H = 38;
var PROBE_PICK_GAP = 8;
var PROBE_BTN_W = 96;
var PROBE_BTN_GAP = 8;
var PROBE_PICK_MIN = 168;
var PROBE_CHECK = 13;
var PROBE_CHECK_GAP = 6;

function probeLegendLines() {
  return [
    '√ 可用 = 脚本给出了直链（试听 / 加密 / 与档位不符的会判 ×）',
    '× 失败 = 这一档没取到，或拿到的不是这一档',
    '— = 脚本或样本没声明这一档（不硬测），或没勾选'
  ];
}

function probeNoteLines(width) {
  var scope = probeScriptId() ? ('只测脚本：' + probeScriptLabel() + '。') : '';
  var text = probeNote
    ? '最近一条：' + probeNote
    : (scope + '样本：每个平台先搜「' + PROBE_KEYWORD + '」，再按档位挑：' +
       '优先用搜索结果里声明支持该档的曲子（每档最多 ' + PROBE_SAMPLES + ' 首），' +
       '没有声明的档位显示 —，不去硬测；每个平台串行、平台内 2 档并行。');
  var raw = wrapNoteText(text, Math.max(120, width - 6));
  var out = [];
  for (var i = 0; i < raw.length && i < 3; i++) out.push({ t: raw[i], c: 'dim' });
  return out;
}

function probeWhen(ts) {
  var d = new Date(ts || Date.now());
  var now = new Date();
  var same = d.getFullYear() === now.getFullYear() &&
             d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  return (same ? '' : ((d.getMonth() + 1) + '-' + d.getDate() + ' ')) + probeClock(ts);
}

function probeInfoText() {
  var scope = probeScriptId() ? ('只测 ' + probeScriptLabel() + ' · ') : '全部脚本 · ';
  if (probeBusy) return '音质检测：' + scope + probeMsg;
  if (!probeAt) {
    return '音质检测：' + scope + '还没检测过。上面每个平台、每一档前面都有勾选框，' +
           '不想测的可以勾掉；「检测音源」可选只测哪个脚本，然后点「开始检测」。';
  }
  return '音质检测：' + scope + (probeFromSaved ? '上次检测 ' : '') +
         probeWhen(probeAt) + ' · ' + probeSummary();
}

function probeInfoLines(width) {
  var raw = wrapNoteText(probeInfoText(), Math.max(120, width - 6));
  var out = [];
  for (var i = 0; i < raw.length && i < 4; i++) out.push({ t: raw[i], c: 'dim' });
  return out;
}

var PROBE_COL_MIN = 44;
var PROBE_COL_MAX = 190;
var PROBE_HEAD_H1 = 38;
var PROBE_HEAD_H2 = 38;

function probeHeadWide(colW) {
  var room = colW - PROBE_CHECK - PROBE_CHECK_GAP - 6;
  return room >= btnTextNeed(PROBE_Q_LABEL[PROBE_Q[PROBE_Q.length - 1]] || 'Hi-Res');
}

function probeRowH() {
  return 38;
}

function probeBlocks(x0, w, top0, stretch) {
  var nameW = Math.max(46, Math.min(112, Math.round(w * 0.22)));
  var colW = Math.floor((w - nameW) / PROBE_Q.length);
  if (stretch) colW = Math.max(PROBE_COL_MIN, Math.min(PROBE_COL_MAX, colW));
  else colW = Math.max(60, Math.min(132, colW));
  var tw = Math.min(w, nameW + colW * PROBE_Q.length);
  var headRowH = probeHeadWide(colW) ? PROBE_HEAD_H1 : PROBE_HEAD_H2;
  var rowH = probeRowH();

  var btnH = 38;
  var pairW = PROBE_BTN_W * 2 + PROBE_BTN_GAP;
  var inline = (tw - pairW - 10) >= PROBE_PICK_MIN;
  var pickX = inline ? (x0 + pairW + 10) : x0;
  var pickW = inline ? (tw - pairW - 10) : tw;
  var pickY = top0;
  var btnY = inline ? top0 : (top0 + PROBE_PICK_H + PROBE_PICK_GAP);
  var top = btnY + btnH + 12;

  var tableH = headRowH + PROBE_SRC.length * rowH;
  var legendH = probeLegendLines().length * PROBE_LEGEND_H;
  var noteH = Math.max(1, probeNoteLines(w).length) * PROBE_LEGEND_H;
  var legendY = top + tableH + 10;
  var infoY = legendY + legendH + 6 + noteH + 8;
  var infoH = probeInfoLines(w).length * PROBE_LEGEND_H;
  var bodyH = infoY + infoH - top0;
  return { x0: x0, w: w, tw: tw, nameW: nameW, colW: colW, headRowH: headRowH,
           rowH: rowH, pickX: pickX, pickY: pickY, pickW: pickW, pickH: PROBE_PICK_H,
           top: top, tableH: tableH, legendY: legendY, legendH: legendH, noteH: noteH,
           btnY: btnY, btnH: btnH, inlinePick: inline, infoY: infoY, infoH: infoH, h: bodyH };
}

function probeShift(g, dy) {
  if (!dy) return g;
  var o = {};
  for (var k in g) o[k] = g[k];
  o.pickY += dy;
  o.top += dy;
  o.legendY += dy;
  o.btnY += dy;
  o.infoY += dy;
  return o;
}

function probeGeom() {
  var r = L.overlay;
  if (!r) return null;
  var top0 = overlayTopY();
  var g0 = probeBlocks(r.x + 16, Math.max(180, r.w - 32), top0, false);
  var oy = Math.max(0, Math.min(36, Math.floor((r.y + r.h - 8 - (top0 + g0.h)) / 2)));
  return probeShift(g0, oy);
}

function probeRunRectOf(g) {
  return g ? { x: g.x0, y: g.btnY, w: PROBE_BTN_W, h: g.btnH } : null;
}

function probeStopRectOf(g) {
  return g ? { x: g.x0 + PROBE_BTN_W + PROBE_BTN_GAP, y: g.btnY,
               w: PROBE_BTN_W, h: g.btnH } : null;
}

function probePickRectOf(g) {
  return g ? { x: g.pickX == null ? g.x0 : g.pickX, y: g.pickY,
               w: g.pickW == null ? g.tw : g.pickW, h: g.pickH } : null;
}

function probeQHeadRect(g, i) {
  var bx = g.x0 + g.nameW + i * g.colW;
  var lab = PROBE_Q_LABEL[PROBE_Q[i]] || PROBE_Q[i];
  var short = PROBE_Q_SHORT[PROBE_Q[i]] || lab;
  var twoLine = !probeHeadWide(g.colW);
  var lw = btnTextNeed(twoLine ? short : lab) + 2;
  var gw = PROBE_CHECK + PROBE_CHECK_GAP + lw;
  var gx = twoLine ? (bx + Math.round((g.colW - PROBE_CHECK) / 2))
                   : (bx + Math.max(1, Math.round((g.colW - gw) / 2)));
  var tx = gx + PROBE_CHECK + PROBE_CHECK_GAP;
  return {
    twoLine: twoLine,
    box: { x: gx, y: twoLine ? (g.top + 3) : (g.top + Math.round((g.headRowH - PROBE_CHECK) / 2)),
           w: PROBE_CHECK, h: PROBE_CHECK },
    label: twoLine
      ? { x: bx + 1, y: g.top + 3 + PROBE_CHECK + 1,
          w: Math.max(10, g.colW - 2), h: Math.max(10, g.headRowH - PROBE_CHECK - 4) }
      : { x: tx, y: g.top, w: Math.max(10, bx + g.colW - tx - 2), h: g.headRowH },
    hit: { x: bx, y: g.top, w: g.colW, h: g.headRowH }
  };
}

function probeHeadLabel(gr, g, i) {
  var q = PROBE_Q[i];
  var long = PROBE_Q_LABEL[q] || q;
  var short = PROBE_Q_SHORT[q] || long;
  var room = Math.max(12, g.colW - PROBE_CHECK - PROBE_CHECK_GAP - 6);
  if (textWidthOf(gr, long, F.small) <= room) return long;
  if (textWidthOf(gr, short, F.small) <= room) return short;
  return probeFitText(short, room);
}

function probePNameRect(g, si) {
  var y = g.top + g.headRowH + si * g.rowH;
  return {
    box: { x: g.x0 + g.nameW - 16 - PROBE_CHECK, y: y + Math.round((g.rowH - PROBE_CHECK) / 2),
           w: PROBE_CHECK, h: PROBE_CHECK },
    label: { x: g.x0, y: y, w: g.nameW, h: g.rowH },
    hit: { x: g.x0 + 4, y: y + 1, w: Math.max(24, g.nameW - 6), h: g.rowH - 2 }
  };
}

function probeAgainRect() { return probeRunRectOf(probeGeom()); }

function probeStopRect() { return probeStopRectOf(probeGeom()); }

function probePickRect() { return probePickRectOf(probeGeom()); }

function overlayTrackKeyOf(track) {
  if (!track) return '';
  return [
    String(track.source || ''),
    String(track.uid || track.id || track.songmid || track.hash || track.rid || ''),
    String(track.artist || ''),
    String(track.title || '')
  ].join('|').toLowerCase();
}

function showOverlayEmpty(kind, msg) {
  if (kind === 'comments') {
    commentLoadId++;
    overlayCommentsKey = '';
  } else {
    bioViewToken++;
    overlayBioName = '';
  }
  openOverlay(kind, kind === 'bio' ? '艺人介绍' : '歌曲评论', msg);
  overlayLoading = false;
  overlayError = msg;
  rebuildOverlayLines(true);
  repaint();
}

function refreshOpenOverlayForPlayback() {
  if (overlay !== 'comments' && overlay !== 'bio') return;

  var track = null;
  try { track = targetTrack(); } catch (e0) { track = null; }

  if (overlay === 'comments') {
    if (!track || (!track.title && !track.artist)) {
      showOverlayEmpty('comments', '当前曲目没有可用的评论信息');
      return;
    }
    var ckey = overlayTrackKeyOf(track);
    if (ckey && ckey !== overlayCommentsKey) showComments();
    return;
  }

  var name = String((track && track.artist) || '').trim();
  if (!name) {
    showOverlayEmpty('bio', '当前曲目没有歌手信息');
    return;
  }
  if (name !== overlayBioName) showBio();
}

function toggleComments() {
  if (overlay === 'comments') { closeOverlay(); return; }
  showComments();
}

function showComments() {
  var track = targetTrack();
  if (!track || (!track.title && !track.artist)) {
    setStatus('没有正在播放的曲目，先播一首再点「评论」', true);
    return;
  }

  var cid = ++commentLoadId;
  openOverlay('comments', '歌曲评论', docBase(track) + ' · 网易云');

  overlayCommentsKey = overlayTrackKeyOf(track);
  setStatus('正在取网易云评论：' + docBase(track) + ' …');

  var file = '';
  var dir = cacheSubDir('review');
  if (dir) file = dir + '\\' + docBase(track) + '.json';

  var cached = readCacheJson(file, COMMENT_TTL);
  if (cached && cached.items && cached.items.length) {
    overlayLoading = false;
    overlayItems = cached.items;
    overlaySubject = docBase(track) + ' · 网易云' + ' · 缓存 ' + commentTimeText(cached.at);
    rebuildOverlayLines(true);
    setStatus('评论（缓存）：' + cached.items.length + ' 条');
    repaint();
    return;
  }

  withTimeout(NM.providers.comments(track, 'wy'), 25000, '取评论').then(function (items) {
    if (cid !== commentLoadId || overlay !== 'comments') return;
    overlayLoading = false;
    overlayItems = items || [];
    writeCacheJson(file, { at: Date.now(), items: overlayItems });
    overlaySubject = docBase(track) + ' · 网易云';
    rebuildOverlayLines(true);
    setStatus('评论：' + overlayItems.length + ' 条');
    repaint();
  }, function (e) {
    if (cid !== commentLoadId || overlay !== 'comments') return;
    overlayLoading = false;

    overlayError = '取网易云评论失败：' + ((e && e.message) || e);
    rebuildOverlayLines(true);
    setStatus(overlayError, true);
    repaint();
  });
}

function commentTimeText(t) {
  if (!t) return '未知时间';
  try {
    var d = new Date(Number(t));
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + ' ' +
           d.getHours() + ':' + (d.getMinutes() < 10 ? '0' : '') + d.getMinutes();
  } catch (e) {
    return '未知时间';
  }
}

function artistPicUrl(url) {
  var u = String(url || '').trim();
  if (!u) return '';
  if (u.indexOf('//') === 0) u = 'https:' + u;
  if (!/music\.126\.net/i.test(u)) return u;
  u = u.split('?')[0];
  return u + '?param=600y600';
}

function slimTrack(t) {
  return {
    uid: t.uid, source: t.source, id: t.id, songmid: t.songmid, mediaMid: t.mediaMid,
    albumId: t.albumId, hash: t.hash, rid: t.rid,
    title: t.title, artist: t.artist, album: t.album,
    duration: t.duration, pic: t.pic, types: t.types || {}
  };
}

function loadBioPic(file, who) {
  bioPicPath = file || '';
  if (!file || !fileReady(file)) return false;
  if (bioPic && bioPicFor === who) return true;
  disposeObj(bioPic);
  bioPic = loadImageFile(file);
  bioPicFor = bioPic ? who : '';
  return !!bioPic;
}

function loadBioSongs(name, id, fromInfo, songsFile, total) {
  var cached = readCacheJson(songsFile, BIO_TTL);
  if (cached && cached.tracks && cached.tracks.length) {
    bioTracks = cached.tracks;
    bioTotal = Number(cached.total) || bioTracks.length;
    bioId = Number(cached.id) || Number(id) || 0;
    return true;
  }
  if (fromInfo && fromInfo.length) {
    bioTracks = fromInfo;
    bioTotal = Math.max(Number(total) || 0, fromInfo.length);
    writeCacheJson(songsFile, {
      at: Date.now(), id: bioId || 0, total: bioTotal,
      tracks: fromInfo.map(slimTrack)
    });
    return true;
  }
  if (!id) return false;
  bioId = Number(id) || 0;
  withTimeout(NM.providers.artistHotSongs(id, 50), 20000, '取热门歌曲').then(function (list) {
    if (overlay !== 'bio' || name !== overlayBioName) return;
    bioTracks = list || [];
    bioTotal = Math.max(Number(total) || 0, bioTracks.length);
    writeCacheJson(songsFile, {
      at: Date.now(), id: bioId, total: bioTotal,
      tracks: bioTracks.map(slimTrack)
    });
    rebuildOverlayLines(true);
    repaint();
  }, function (e) {
    NM.lx.pushLog('warn', '取热门歌曲失败（' + name + '）：' + ((e && e.message) || e));
  });
  return false;
}

function downloadBioPic(pic, picFile, name, force) {
  if (!pic || !picFile || (!force && fileReady(picFile)) || bioPicLoading) return;
  var part = picFile + '.part';
  bioPicLoading = true;
  repaint();
  NM.lx.download(safeUrl(pic), part).then(function () {
    bioPicLoading = false;
    var ok = false;
    var backup = picFile + '.old';
    if (force) {
      try { utils.RemovePath(backup); } catch (eB0) { }
      try { utils.RenamePath(picFile, backup); } catch (eB1) { }
    }
    try { ok = utils.RenamePath(part, picFile); } catch (e) {}
    if (!ok) {
      try { utils.RemovePath(part); } catch (e2) {}
      if (force) { try { utils.RenamePath(backup, picFile); } catch (eB2) { } }
    } else {
      if (force) { try { utils.RemovePath(backup); } catch (eB3) { } }
      try { utils.WriteTextFile(picFile + '.meta', String(Date.now())); } catch (eMeta) { }
      if (overlay === 'bio' && name === overlayBioName) {
        loadBioPic(picFile, name);
        repaint();
      }
    }
  }, function () {
    bioPicLoading = false;
    try { utils.RemovePath(part); } catch (e) {}
    NM.lx.pushLog('warn', '歌手图片下载失败：' + name);
  });
}

function ensureBioRemote(name, picFile, songsFile) {
  withTimeout(NM.providers.artistInfo(name), 25000, '取艺人资料').then(function (info) {
    if (overlay !== 'bio' || name !== overlayBioName) return;
    bioId = Number((info && info.id) || 0) || bioId;
    loadBioSongs(name, bioId, (info && info.tracks) || null, songsFile, info && info.songs);
    if (!bioPic) downloadBioPic(artistPicUrl(info && info.pic), picFile, name);
    setStatus('艺人介绍：' + name);
    rebuildOverlayLines(true);
    repaint();
  }, function () {
    setStatus('艺人介绍（缓存）：' + name);
  });
}

function toggleBio() {
  if (overlay === 'bio') { closeOverlay(); return; }
  if (editKind) commitEdit();
  showBio();
}

function showBio() {
  var track = targetTrack();
  var name = String((track && track.artist) || '').trim();
  if (!name) {
    setStatus('不知道歌手是谁，先播一首再按 F4（或点顶栏「简介」）看艺人介绍', true);
    return;
  }

  bioViewToken++;
  var bioView = bioViewToken;
  overlayBioName = name;
  openOverlay('bio', '艺人介绍', name + ' · 网易云');

  setStatus('正在取网易云艺人资料：' + name + ' …');

  if (bioPic && bioPicFor !== name) {
    disposeObj(bioPic);
    bioPic = null;
    bioPicFor = '';
  }

  var safeArtist = cleanName(name, 40) || '未知歌手';
  var bioDir = cacheSubDir('bio');
  var artDir = cacheSubDir('artist');
  var bioFile = bioDir ? bioDir + '\\' + safeArtist + '.txt' : '';
  var picFile = artDir ? artDir + '\\' + safeArtist + '.jpg' : '';
  var songsFile = artDir ? artDir + '\\' + safeArtist + '.songs.json' : '';
  bioSongsFile = songsFile;

  var cached = readCacheText(bioFile, BIO_TTL);
  if (cached && cached.trim()) {
    overlayLoading = false;
    overlayText = cached;
    overlaySubject = name + ' · 网易云 · 缓存';
    loadBioPic(picFile, name);
    if (!loadBioSongs(name, 0, null, songsFile)) ensureBioRemote(name, picFile, songsFile);
    rebuildOverlayLines(true);
    setStatus('艺人介绍（缓存）：' + name);
    repaint();
    return;
  }

  withTimeout(NM.providers.artistInfo(name), 25000, '取艺人资料').then(function (info) {
    if (bioView !== bioViewToken || overlay !== 'bio' || name !== overlayBioName) return;
    overlayLoading = false;
    var text = formatBio(info);
    overlayText = text;
    writeCacheText(bioFile, text);
    overlaySubject = String((info && info.name) || name) + ' · 网易云';
    setStatus('艺人介绍：' + overlaySubject);

    bioId = Number((info && info.id) || 0) || bioId;
    downloadBioPic(artistPicUrl(info && info.pic), picFile, name);
    loadBioSongs(name, bioId, (info && info.tracks) || null, songsFile, info && info.songs);
    rebuildOverlayLines(true);
    repaint();
  }, function (e) {
    if (bioView !== bioViewToken || overlay !== 'bio' || name !== overlayBioName) return;
    overlayLoading = false;

    overlayError = '取网易云艺人资料失败：' + ((e && e.message) || e);
    rebuildOverlayLines(true);
    setStatus(overlayError, true);
    repaint();
  });
}

function formatBio(info) {
  if (!info) return '';
  var out = [];
  var meta = [];
  if (info.songs) meta.push('单曲 ' + info.songs);
  if (info.albums) meta.push('专辑 ' + info.albums);
  if (meta.length) out.push(meta.join(' · '));
  out.push('');
  if (info.brief) { out.push(String(info.brief)); out.push(''); }
  (info.sections || []).forEach(function (s) {
    if (s && s.text) {
      if (s.title) out.push('【' + s.title + '】');
      out.push(String(s.text));
      out.push('');
    }
  });
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
function inRect(r, x, y) {
  return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function switchPlatform(p) {
  p = platformKnown(p);
  if (platform === p) return;
  if (viewMode === 'similar') {
    similarToken++;
    similarBusy = false;
    similarSnap = null;
    similarSeed = null;
    viewMode = 'search';
  }
  platform = p;
  boardIndex = 0;
  refreshBoards();
  tracks = [];
  trackTitle = '';
  selected = -1;
  trackScroll = 0;
  if (tab === 0) loadBoard();
  else if (tab === 1 && searchKeyword) openSearchAgain();
  else if (tab === 1) loadHot(true);
  else if (isBrowseTab()) {
    if (isFavTab()) loadFavorites(true);
    else if (collMode === 'search' && collKeyword) runBrowseSearch();
    else loadRecommend(false);
  }
  repaint();
}

var HB_GAP = 6;
var HEAD_BTN_W_COMPACT = 32;

var HEAD_BTNS = [
  { key: 'settings', label: '设置', icon: '' },
  { key: 'comments', label: '评论', icon: '' },
  { key: 'bio', label: '简介', icon: '' },
  { key: 'similar', label: '相似', icon: '' }
];

var HEAD_BTN_GLYPH = { settings: '\uE713', comments: '\uE8BD', bio: '\uE77B', similar: '\uE9A3' };

function headBtnY() { return 8; }
function headBtnH() { return hdRow1H(); }

function headHeight() {
  return Math.max(40, 8 + hdRow1H() + 6);
}

function settingsRawRect() {
  var w = Math.min(HEAD_BTN_W_COMPACT, Math.max(0, W - PAD));
  var x = W - PAD - HB_BOX_PAD - w;
  return { x: x, y: headBtnY(), w: w, h: headBtnH() };
}

function commentsRawRect() {
  var w = HEAD_BTN_W_COMPACT;
  var x = settingsRawRect().x - HB_GAP - w;
  return { x: x, y: headBtnY(), w: w, h: headBtnH() };
}

function bioRawRect() {
  var c = commentsRawRect();
  var w = HEAD_BTN_W_COMPACT;
  var x = c.x - HB_GAP - w;
  return { x: x, y: 8, w: w, h: hdRow1H() };
}

function similarRawRect() {
  var b = bioRawRect();
  var w = HEAD_BTN_W_COMPACT;
  var x = b.x - HB_GAP - w;
  return { x: x, y: b.y, w: w, h: b.h };
}

function headerButtonRawRect(key) {
  if (key === 'settings') return settingsRawRect();
  if (key === 'comments') return commentsRawRect();
  if (key === 'bio') return bioRawRect();
  if (key === 'similar') return similarRawRect();
  return null;
}

function headerButtonRawVisible(key) {
  var r = headerButtonRawRect(key);
  if (!r) return false;
  if (key === 'settings') return r.x >= PAD;
  return r.x >= tabsEnd() + 8;
}

function settingsRect() {
  return L.headFallback ? (L.fbSettings || settingsRawRect()) : settingsRawRect();
}

function commentsRect() {
  return L.headFallback ? (L.fbComments || commentsRawRect()) : commentsRawRect();
}

function bioRect() {
  return L.headFallback ? (L.fbBio || bioRawRect()) : bioRawRect();
}

function similarRect() {
  return L.headFallback ? (L.fbSimilar || similarRawRect()) : similarRawRect();
}

/* 右侧按钮共用的胶囊容器（与左侧入口同构） */
function headerButtonsBoxRect() {
  if (L.headFallback) return L.fbButtonBox || null;
  var s = settingsRawRect();
  var left = s.x, seen = 0, i, r;
  for (i = 0; i < HEAD_BTNS.length; i++) {
    if (!headerButtonRawVisible(HEAD_BTNS[i].key)) continue;
    r = headerButtonRawRect(HEAD_BTNS[i].key);
    if (r && r.x < left) left = r.x;
    seen++;
  }
  if (!seen) return null;
  var right = s.x + s.w + HB_BOX_PAD;
  return { x: left - HB_BOX_PAD, y: s.y, w: right - (left - HB_BOX_PAD), h: s.h };
}

function headerButtonActive(key) {
  if (key === 'settings') return !!setOpen;
  if (key === 'comments') return overlay === 'comments';
  if (key === 'bio') return overlay === 'bio';
  if (key === 'similar') return tab === 1 && viewMode === 'similar';
  return false;
}

function headerButtonEnabled(key) {
  if (key === 'similar') return similarSeedAvailable();
  return true;
}

var HEAD_SEL_W = 60;
var SCRIPT_SEL_W = 60;
var HEAD_SEL_MIN_W = 540;
var HEAD_PF_MIN_W = 620;

function headSelOn() {
  return W >= HEAD_SEL_MIN_W;
}

function qualityBoxRect() {
  if (!headSelOn()) return null;
  var brQ = bioRawRect();
  var srQ = similarRawRect();
  if (srQ && srQ.x < brQ.x) brQ = srQ;
  var x = brQ.x - HB_GAP - HEAD_SEL_W;
  if (x < tabsX() + 60) return null;
  return { x: x, y: headBtnY(), w: HEAD_SEL_W, h: headBtnH() };
}

function scriptBoxRect() {
  var q = qualityBoxRect();
  if (!q) return null;
  var w = SCRIPT_SEL_W;
  var x = q.x - HB_GAP - w;
  if (x < tabsX() + 40) return null;
  return { x: x, y: headBtnY(), w: w, h: headBtnH() };
}

function platformBoxRect() {
  if (W < HEAD_PF_MIN_W) return null;
  var r = { x: 12 + brandW() + 6, y: headBtnY(), w: pfBoxW(), h: headBtnH() };
  if (r.x + r.w > tabsX() - 8) return null;
  return r;
}

function platformBoxText() {
  var m = (NM.providers.meta || {})[platform] || {};
  return m.short || m.name || String(platform || '');
}

function platformBoxHot(x, y) {
  var r = platformBoxRect();
  return !!(r && inRect(r, x, y));
}

function openPlatformMenu(x, y) {
  var order = (NM.providers.order || []).slice();
  if (!order.length) return;
  var m = window.CreatePopupMenu();
  for (var i = 0; i < order.length; i++) {
    var p = order[i];
    var mt = NM.providers.meta[p] || {};
    m.AppendMenuItem(MF_STRING | (p === platform ? MF_CHECKED : 0), 10 + i,
                     mt.short || mt.name || p);
  }
  var sel = m.TrackPopupMenu(x, y);
  var idx = sel - 10;
  if (idx >= 0 && idx < order.length) {
    setP('lx.fixedPlatform', order[idx]);
    setP('lx.platform', order[idx]);
    fixedPlatform = order[idx];
    switchPlatform(order[idx]);
    repaint();
  }
}

function qualityRect() {
  if (L.headFallback) return L.fbQuality || null;
  return qualityBoxRect();
}

function headerButtonRect(key) {
  if (key === 'settings') return settingsRect();
  if (key === 'comments') return commentsRect();
  if (key === 'bio') return bioRect();
  if (key === 'similar') return similarRect();
  return null;
}

function headerButtonVisible(key) {
  if (L.headFallback) return !!L.fbButtonBox;
  return headerButtonRawVisible(key);
}

function iconRect(b) {
  var s = iconSize();
  return { x: b.x + Math.round((b.w - s) / 2),
           y: b.y + Math.round((b.h - s) / 2),
           w: s, h: s };
}

function iconSize() {
  return clamp(Math.round((FONT_BASE || 12) * 1.2), 14, 21);
}

function importRect() {
  return { x: PAD, y: 36, w: brandW(), h: hdRow2H() };
}

function boardAt(x, y) {
  if (tab !== 0 || sideCollapsed) return -1;
  if (x < L.board.x || x >= L.board.x + L.board.w) return -1;
  if (y < L.boardListY || y >= L.boardListY + L.boardListH) return -1;
  var i = boardScroll + Math.floor((y - L.boardListY) / boardRowH());
  return i >= 0 && i < boards.length ? i : -1;
}

function collAt(x, y) {
  if (!isBrowseTab() || sideCollapsed) return -1;
  if (x < L.board.x || x >= L.board.x + L.board.w) return -1;
  if (y < L.boardListY || y >= L.boardListY + L.boardListH) return -1;
  var i = collScroll + Math.floor((y - L.boardListY) / boardRowH());
  return i >= 0 && i < collItems.length ? i : -1;
}

function trackAt(x, y) {
  if (!inRect(L.track, x, y)) return -1;
  var n = trackColCount();
  var row = trackScroll + Math.floor((y - L.track.y) / rowH());
  var col = 0;
  if (n > 1) {
    var cw = Math.max(1, Math.floor(L.track.w / n));
    col = Math.floor((x - L.track.x) / cw);
    if (col > n - 1) col = n - 1;
    if (col < 0) col = 0;
  }
  var i = row * n + col;
  return i >= 0 && i < tracks.length ? i : -1;
}

var ROWBTN_THREE_W = 210;
var ROWBTN_TWO_W   = 154;

var ROWBTN_GLYPH = { play: '\uE768', queue: '\uE710', download: '\uE896' };

function rowButtonRects(i) {
  var rh = rowH();
  var cr = trackColRect(trackColOf(i));
  var ry = L.track.y + (trackRowOf(i) - trackScroll) * rh;
  var bh = 22;
  var by = ry + Math.round((rh - bh) / 2);
  var bw = 22;
  var gap = 1;
  var pad = 8;
  var out = {};
  if (cr.w >= ROWBTN_THREE_W) {
    var dx = cr.x + cr.w - pad - bw;
    out.download = { x: dx, y: by, w: bw, h: bh };
    out.queue = { x: dx - gap - bw, y: by, w: bw, h: bh };
    out.play = { x: dx - 2 * (gap + bw), y: by, w: bw, h: bh };
  } else if (cr.w >= ROWBTN_TWO_W) {
    var qx = cr.x + cr.w - pad - bw;
    out.queue = { x: qx, y: by, w: bw, h: bh };
    out.play = { x: qx - gap - bw, y: by, w: bw, h: bh };
  }
  return out;
}

function buttonAt(x, y) {
  var i = trackAt(x, y);
  if (i < 0) return '';
  var r = rowButtonRects(i);
  if (r.play && inRect(r.play, x, y)) return 'play';
  if (r.queue && inRect(r.queue, x, y)) return 'queue';
  if (r.download && inRect(r.download, x, y)) return 'download';
  return '';
}

function bioIconBar() {
  if (overlay !== 'bio') return null;
  var r = L.overlay;
  if (!r) return null;
  var g = bioLayout();
  if (g.split) return { x: g.rightX, y: g.top, w: g.rightW, h: 26 };
  return { x: g.x, y: g.top, w: g.w, h: 26 };
}

function overlayCloseRect() {
  var r = L.overlay;
  if (!r) return null;
  if (overlay === 'bio') {
    var bar = bioIconBar();
    if (bar) return { x: bar.x + bar.w - 24, y: bar.y + 1, w: 24, h: 24 };
  }
  if (overlayHeadH(r) > 0) return { x: r.x + r.w - 34, y: r.y + 4, w: 28, h: 26 };
  return { x: r.x + r.w - 34, y: r.y + 4, w: 24, h: 24 };
}

function ensureVisible() {
  if (selected < 0) return;
  var vis = visTrackRows();
  var row = trackRowOf(selected);
  if (row < trackScroll) trackScroll = row;
  if (row >= trackScroll + vis) trackScroll = row - vis + 1;
  clampScroll();
}

function setQuality(q) {
  qualityAll = (QUALITIES.indexOf(q) < 0) ? 'auto' : q;
  setProp('lx.quality', qualityAll);
  syncQuality();
  setStatus('全局音质：' + qualityName(qualityAll));
}

function estimateTextWidth(text, size) {
  var s = String(text == null ? '' : text);
  var w = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    w += (c > 0x2E80) ? (size || FONT_BASE) : (size || FONT_BASE) * 0.55;
  }
  return w;
}

function textWidth(gr, text, font, size) {
  if (gr) {
    try {
      var w = Number(gr.CalcTextWidth(String(text == null ? '' : text), font));
      if (w > 0) return w;
    } catch (e) {}
  }
  return estimateTextWidth(text, size || FONT_BASE);
}

var titleWidthCacheFont = null;
var titleWidthCacheSize = -1;
var titleWidthCacheScale = -1;
var titleWidthCache = Object.create(null);
var titleWidthCacheCount = 0;
var TITLE_WIDTH_CACHE_MAX = 5000;

function titleWidthOf(gr, text) {
  var s = String(text == null ? '' : text);
  if (titleWidthCacheFont !== F.normal || titleWidthCacheSize !== FONT_BASE ||
      titleWidthCacheScale !== UI_S) {
    titleWidthCacheFont = F.normal;
    titleWidthCacheSize = FONT_BASE;
    titleWidthCacheScale = UI_S;
    titleWidthCache = Object.create(null);
    titleWidthCacheCount = 0;
  }
  var w = titleWidthCache[s];
  if (w !== undefined) return w;
  if (titleWidthCacheCount >= TITLE_WIDTH_CACHE_MAX) {
    titleWidthCache = Object.create(null);
    titleWidthCacheCount = 0;
  }
  w = textWidth(gr, s, F.normal, FONT_BASE);
  titleWidthCache[s] = w;
  titleWidthCacheCount++;
  return w;
}

function wrapInto(out, text, width, size, cls) {
  var s = String(text == null ? '' : text).replace(/\r/g, '');
  var base = size || FONT_BASE;
  var line = '';
  var w = 0;

  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    if (ch === '\n') {
      out.push({ t: line, c: cls });
      line = ''; w = 0;
      continue;
    }
    w += (ch.charCodeAt(0) > 0x2E80) ? base : base * 0.55;
    line += ch;
    if (w > width) {
      out.push({ t: line, c: cls });
      line = ''; w = 0;
    }
  }
  out.push({ t: line, c: cls });
}

var NOTE_BREAK_CH = ' \t，。、；：！？）】》」』,;:!?)/\\|-';

function noteCharW(ch) {
  return ch.charCodeAt(0) > 0x2E80 ? FONT_BASE : FONT_BASE * 0.55;
}

function wrapNoteText(text, width) {
  var s = String(text == null ? '' : text).replace(/\r/g, '');
  var max = Math.max(40, width);
  var out = [], line = '', w = 0, brk = -1;
  var i, j, ch;

  for (i = 0; i < s.length; i++) {
    ch = s.charAt(i);
    if (ch === '\n') { out.push(line); line = ''; w = 0; brk = -1; continue; }
    line += ch;
    w += noteCharW(ch);
    if (NOTE_BREAK_CH.indexOf(ch) >= 0) brk = line.length;
    if (w <= max) continue;
    if (brk > 0 && brk < line.length) {
      out.push(line.slice(0, brk));
      line = line.slice(brk);
      w = 0;
      for (j = 0; j < line.length; j++) w += noteCharW(line.charAt(j));
      brk = -1;
    } else {
      out.push(line); line = ''; w = 0; brk = -1;
    }
  }
  if (line) out.push(line);
  if (!out.length) out.push('');
  return out;
}

function visOverlayLines() {
  var r = L.overlay;
  if (!r) return 0;
  return Math.max(1, Math.floor((overlayBottomY() - overlayTopY()) / overlayLineH()));
}

var OVERLAY_COL_MIN_W = 700;

function overlayColCount() {
  if (overlay !== 'comments') return 1;
  var w = (L.overlay ? L.overlay.w : W) - 34;
  return w >= OVERLAY_COL_MIN_W ? 2 : 1;
}

function overlayColGeom() {
  var r = L.overlay || { x: 0, w: W, h: 0 };
  var avail = Math.max(60, r.w - 34);
  var n = overlayColCount();
  if (n < 2) return { n: 1, x0: r.x + 16, colW: avail, gap: 0 };
  var gap = 18;
  return { n: 2, x0: r.x + 16, colW: Math.max(80, Math.floor((avail - gap) / 2)), gap: gap };
}

var BIO_PIC_MAX = 600;
var BIO_ROW_H = 22;
var BIO_MORE_H = 26;
var BIO_LIST_HEAD = 20;
var BIO_GAP = 16;
var BIO_PAD = 14;

function bioSplitOn() {
  var r = L.overlay;
  if (!r) return false;
  return r.w >= 520 && (r.h - 18) >= 210;
}

function bioLayout() {
  var r = L.overlay || { x: 0, y: 0, w: W, h: 0 };
  var top = overlayTopY();
  var bottom = overlayBottomY();
  var h = Math.max(0, bottom - top);
  var availW = Math.max(120, r.w - BIO_PAD * 2);

  if (!bioSplitOn()) {
    return { split: false, x: r.x + BIO_PAD, y: top, w: availW, h: h,
             top: top, bottom: bottom, rightX: r.x + BIO_PAD, rightW: availW, rightH: h };
  }

  var leftWc = Math.round(availW * 0.52);
  var maxLeft = availW - BIO_GAP - 260;
  if (leftWc > maxLeft) leftWc = Math.max(140, maxLeft);
  leftWc = clamp(leftWc, 140, BIO_PIC_MAX);

  var minRows = h >= 520 ? 8 : 4;
  var minListH = BIO_LIST_HEAD + BIO_ROW_H * minRows + BIO_MORE_H + 4;
  var side = Math.min(BIO_PIC_MAX, leftWc, h - minListH - 10);
  if (side < 96) side = Math.max(48, Math.min(96, Math.round(h * 0.5)));
  var leftW = clamp(Math.max(side, 220), 140, leftWc);

  return {
    split: true,
    top: top, bottom: bottom,
    leftX: r.x + BIO_PAD, leftW: leftW,
    pic: { x: r.x + BIO_PAD, y: top, w: side, h: side },
    listX: r.x + BIO_PAD,
    listY: top + side + 10,
    listW: leftW,
    rightX: r.x + BIO_PAD + leftW + BIO_GAP,
    rightW: Math.max(140, availW - leftW - BIO_GAP),
    rightY: top,
    rightH: h,
    sepX: Math.round(r.x + BIO_PAD + leftW + BIO_GAP / 2)
  };
}

function bioSongVis(g) {
  if (!g || !g.split) return 0;
  var listH = Math.max(0, g.bottom - g.listY);
  return Math.max(0, Math.floor((listH - BIO_LIST_HEAD - BIO_MORE_H - 4) / BIO_ROW_H));
}

function bioShowCount() {
  return Math.min(bioShow, bioTracks.length);
}

function bioSongClamp(g) {
  var vis = bioSongVis(g);
  var maxS = Math.max(0, bioShowCount() - vis);
  bioSongScroll = clamp(bioSongScroll, 0, maxS);
}

function bioSongAt(x, y) {
  if (overlay !== 'bio') return -1;
  var g = bioLayout();
  if (!g.split) return -1;
  var vis = bioSongVis(g);
  var rowsTop = g.listY + BIO_LIST_HEAD;
  if (!vis) return -1;
  if (x < g.listX || x > g.listX + g.listW) return -1;
  if (y < rowsTop || y >= rowsTop + vis * BIO_ROW_H) return -1;
  var idx = bioSongScroll + Math.floor((y - rowsTop) / BIO_ROW_H);
  return idx < bioShowCount() ? idx : -1;
}

function bioHasMore() {
  if (bioShowCount() < bioTracks.length) return true;
  return !!bioId && bioTotal > bioTracks.length && !bioSongsFull;
}

function bioPicAt(x, y) {
  if (overlay !== 'bio' || !bioSplitOn()) return null;
  var g = bioLayout();
  if (!g.split || !g.pic) return null;
  return inRect(g.pic, x, y) ? g.pic : null;
}

function togglePlayback() {
  var wasPlaying = false;
  try { wasPlaying = !!fb.IsPlaying; } catch (e) {}
  try {
    fb.PlayOrPause();
    setStatus(wasPlaying ? '已暂停' : '播放');
    return true;
  } catch (e2) {}

  try {
    var pl = plman.ActivePlaylist;
    if (pl >= 0 && lxItemCount(pl) > 0) {
      var f = plman.GetPlaylistFocusItemIndex(pl);
      if (f < 0) f = 0;
      plman.SetPlaylistFocusItem(pl, f);
      plman.ExecutePlaylistDefaultAction(pl, f);
      setStatus('播放');
      return true;
    }
  } catch (e3) {}
  setStatus('没有可播放的内容', true);
  return false;
}

function toFileUrl(p) {
  var s = String(p == null ? '' : p).replace(/\\/g, '/');
  s = s.replace(/%(?![0-9a-fA-F]{2})/g, '%25')
       .replace(/#/g, '%23')
       .replace(/\?/g, '%3F')
       .replace(/ /g, '%20');
  if (!s) return '';
  if (s.slice(0, 2) === '//') return 'file://' + s.replace(/^\/+/, '');   
  if (/^[a-zA-Z]:/.test(s)) return 'file:///' + s;                        
  return s.charAt(0) === '/' ? 'file://' + s : 'file:///' + s;
}

function runShellOpen(exe, args) {
  try {
    if (typeof utils.RunCmdAsync === 'function') {
      utils.RunCmdAsync(exe, args, '', 1, 8000);
      return true;
    }
  } catch (e) {}
  try {
    if (typeof utils.RunCmd === 'function') { utils.RunCmd(exe, args, '', 1); return true; }
  } catch (e2) {}
  return false;
}

function cleanPath(p) {
  var s = String(p == null ? '' : p).trim();
  s = s.replace(/^["']+|["']+$/g, '').trim();
  s = trimDirPath(s);
  return /^[a-zA-Z]:$/.test(s) ? s + '\\' : s;
}

function openFileWithShell(path) {
  var p = cleanPath(path);
  if (!p) return false;
  try {
    if (typeof utils.RunFile === 'function') { utils.RunFile(p); return true; }
  } catch (e) {}
  var url = toFileUrl(p);
  if (url && runShellOpen('rundll32.exe', ['url.dll,FileProtocolHandler', url])) return true;
  if (runShellOpen('explorer.exe', [p])) return true;
  return false;
}

function openUrlWithShell(url) {
  var u = String(url == null ? '' : url).trim();
  if (!/^https?:\/\//i.test(u)) return false;

  try {
    if (typeof utils.Run === 'function') {
      var r = utils.Run(u);
      if (r && r.OK) return true;
    }
  } catch (e) {
  }

  try {
    var sh = new ActiveXObject('Shell.Application');
    sh.ShellExecute(u, '', '', 'open', 1);
    return true;
  } catch (e2) {
  }

  try {
    if (typeof utils.Run === 'function') {
      var r2 = utils.Run('explorer.exe', [u]);
      if (r2 && r2.OK) return true;
    }
  } catch (e4) {}

  if (runShellOpen('cmd.exe', '/c start "" "' + u.replace(/&/g, '^&') + '"')) return true;
  if (runShellOpen('rundll32.exe', ['url.dll,FileProtocolHandler', u])) return true;
  return false;
}

function openDirWithShell(dir) {
  var p = cleanPath(dir);
  if (!p) return false;
  var isDir = false;
  try { isDir = !!utils.IsDirectory(p); } catch (e) { isDir = false; }
  if (!isDir) return false;
  var url = toFileUrl(p);
  if (url && runShellOpen('rundll32.exe', ['url.dll,FileProtocolHandler', url])) return true;
  if (runShellOpen('explorer.exe', [p])) return true;
  try {
    if (typeof utils.RunFile === 'function') { utils.RunFile(p); return true; }
  } catch (e2) {}
  return false;
}

function openArtistPic() {
  if (!bioPicPath || !fileReady(bioPicPath)) {
    setStatus('歌手图片还没准备好，稍后再双击', true);
    return;
  }
  if (openFileWithShell(bioPicPath)) setStatus('已打开歌手图片：' + bioPicPath);
  else setStatus('打不开这张图片：' + bioPicPath, true);
}

function bioMoreRect(g) {
  if (!g || !g.split) return null;
  if (!bioHasMore()) return null;
  var vis = bioSongVis(g);
  var y = g.listY + BIO_LIST_HEAD + vis * BIO_ROW_H + 2;
  return { x: g.listX, y: y, w: Math.min(g.listW, 140), h: BIO_MORE_H - 6 };
}

function bioMoreClick() {
  var g = bioLayout();
  if (!g.split) return;
  if (bioShowCount() >= bioTracks.length && bioTotal > bioTracks.length && !bioSongsFull) {
    loadMoreBioSongs();
    return;
  }
  bioShow = Math.min(bioTracks.length, bioShowCount() + BIO_PAGE);
  bioSongClamp(g);
  setStatus('热门歌曲：显示前 ' + bioShowCount() + ' 首' +
            (bioTotal > bioTracks.length ? '（已取 ' + bioTracks.length + ' / 共 ' + bioTotal + '）' : ''));
  repaint();
}

function loadMoreBioSongs() {
  if (!bioId || bioSongsBusy) return;
  bioSongsBusy = true;
  setStatus('正在取更多热门歌曲…');
  withTimeout(NM.providers.artistSongs(bioId), 20000, '取歌手歌曲').then(function (res) {
    bioSongsBusy = false;
    bioSongsFull = true;
    if (overlay !== 'bio') return;
    var list = (res && res.tracks) || [];
    var seen = Object.create(null);
    bioTracks.forEach(function (t) { seen[t.uid || (t.source + ':' + t.id)] = 1; });
    var add = list.filter(function (t) {
      return t && !seen[t.uid || (t.source + ':' + t.id)];
    });
    if (!add.length) {
      setStatus('网易云只提供到这 ' + bioTracks.length + ' 首');
      repaint();
      return;
    }
    bioTracks = bioTracks.concat(add);
    bioTotal = Math.max(bioTotal, bioTracks.length);
    bioShow = Math.min(bioTracks.length, bioShowCount() + BIO_PAGE);
    writeCacheJson(bioSongsFile, {
      at: Date.now(), id: bioId, total: bioTotal,
      tracks: bioTracks.map(slimTrack)
    });
    bioSongClamp(bioLayout());
    setStatus('热门歌曲：显示前 ' + bioShowCount() + ' 首（已取 ' + bioTracks.length + ' 首）');
    repaint();
  }, function (e) {
    bioSongsBusy = false;
    setStatus('取更多歌曲失败：' + ((e && e.message) || e), true);
    repaint();
  });
}

function durText(sec) {
  var s = Math.max(0, Math.round(Number(sec) || 0));
  var m = Math.floor(s / 60);
  var r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}

function overlayRowCount() {
  var n = 0;
  for (var i = 0; i < overlayCols.length; i++) {
    if (overlayCols[i].length > n) n = overlayCols[i].length;
  }
  return n;
}

function commentColumns(width, cols) {
  var blocks = [];

  if (overlayError) {
    var err = [];
    wrapInto(err, overlayError, width, FONT_BASE, 'err');
    blocks.push(err);
  } else if (!overlayItems || !overlayItems.length) {
    blocks.push([{ t: overlayLoading ? '正在加载评论…' : '还没有评论', c: 'dim' }]);
  } else {
    overlayItems.forEach(function (c) {
      var ls = [{ t: '@' + (c.user || '匿名') + '    ♥ ' + (c.likes || 0), c: 'head' }];
      wrapInto(ls, String(c.text || ''), width, FONT_BASE, 'text');
      ls.push({ t: '', c: 'text' });
      blocks.push(ls);
    });
  }

  var i, k, one = [];
  if (cols < 2 || blocks.length < 2) {
    for (i = 0; i < blocks.length; i++) one = one.concat(blocks[i]);
    return [one];
  }

  var total = 0;
  for (i = 0; i < blocks.length; i++) total += blocks[i].length;
  var cut = 1, bestDiff = 1e9, acc = 0;
  for (i = 0; i < blocks.length - 1; i++) {
    acc += blocks[i].length;
    var diff = Math.abs(acc * 2 - total);
    if (diff < bestDiff) { bestDiff = diff; cut = i + 1; }
  }

  var c0 = [], c1 = [];
  for (k = 0; k < cut; k++) c0 = c0.concat(blocks[k]);
  for (k = cut; k < blocks.length; k++) c1 = c1.concat(blocks[k]);
  return [c0, c1];
}

function overlayTextGeom() {
  if (overlay === 'bio') {
    var b = bioLayout();
    var w = Math.max(60, b.split ? b.rightW : b.w);
    return { n: 1, x0: b.split ? b.rightX : b.x, colW: w, gap: 0, bio: b };
  }
  return overlayColGeom();
}

function rebuildOverlayLines(force) {
  if (overlay === 'probe') { overlayCols = []; return; }
  var g = overlayTextGeom();
  var key = g.n + '|' + g.colW;
  if (overlay === 'logs') force = true;
  if (!force && overlayWrapKey === key) return;
  overlayWrapKey = key;

  var width = Math.max(60, g.colW);

  if (overlay === 'comments') {
    overlayCols = commentColumns(width, g.n);
  } else {
    var out = [];
    if (overlay === 'bio') {
      if (overlayError) out.push({ t: overlayError, c: 'err' });
      else if (!overlayText) {
        out.push({ t: overlayLoading ? '正在加载艺人介绍…' : '没有这位歌手的介绍', c: 'dim' });
      } else {
        String(overlayText).split(/\r?\n/).forEach(function (line) {
          if (!String(line).trim()) { out.push({ t: '', c: 'text' }); return; }
          var head = /^【.*】$/.test(String(line).trim());
          wrapInto(out, line, width, FONT_BASE, head ? 'head' : 'text');
        });
      }
    } else if (overlay === 'logs') {
      buildDiagnosticLines(out, width);
    }
    overlayCols = [out];
  }

  var maxO = Math.max(0, overlayRowCount() - visOverlayLines());
  overlayScroll = clamp(overlayScroll, 0, maxO);
}

function buildDiagnosticLines(out, width) {
  var st = (NM.lx && NM.lx.state) || {};
  var runtimes = st.runtimes || [];
  var usable = runtimes.filter(function (r) { return r.sources; });

  out.push({ t: '【环境】', c: 'head' });
  out.push({ t: '音源脚本目录：' + (st.dir || '（没找到）'), c: st.dir ? 'text' : 'err' });
  out.push({ t: '模块目录：' + (NM.moduleDir || getP('lx.moduleDir', '') || '（没找到）'), c: 'text' });
  out.push({ t: '缓存目录：' + (cacheDir() || '（不可用）') + '（索引 / 评论 / 封面）', c: 'text' });
  out.push({ t: 'MP3 缓存：' + (audioDir('mp3') || '（不可用）'), c: 'text' });
  out.push({ t: 'FLAC 缓存：' + (audioDir('flac') || '（不可用）'), c: 'text' });
  out.push({
    t: '封面：' + (EMBED_COVER ? '嵌入音频文件（MP3→APIC / FLAC→PICTURE）' : '不嵌入（lx.embedCover=0）') +
       ' ｜ 旁边同名 jpg：' + (PUSH_COVER ? '开' : '关'),
    c: 'text'
  });
  out.push({
    t: '音源脚本：' + usable.length + '/' + runtimes.length + ' 可用' +
       (usable.length ? '（' + usable.map(function (r) {
         return r.name + (r.version ? ' v' + r.version : '');
       }).join('、') + '）' : ''),
    c: usable.length ? 'text' : 'err'
  });
  runtimes.forEach(function (r) {
    if (r.sources) return;
    out.push({ t: '  × ' + r.name + '：' + (r.error || r.status || '未初始化'), c: 'err' });
  });
  if (st.error) out.push({ t: '加载错误：' + st.error, c: 'err' });

  var hits = (NM.lx && NM.lx.encHits) || [];
  if (!hits.length) {
    wrapInto(out, 'QQ 加密格式：没遇到过（.mflac / .mgg / .qmc* 取链层一律不收）',
             width, FONT_BASE, 'dim');
  } else {
    var el = hits[hits.length - 1];
    var ed = new Date(el.t || Date.now());
    var eh = ('0' + ed.getHours()).slice(-2) + ':' + ('0' + ed.getMinutes()).slice(-2);
    var who = [];
    if (el.source) who.push(platformName(el.source));
    if (el.quality) who.push(qualityName(el.quality));
    wrapInto(out,
      'QQ 加密格式：已拒收 ' + hits.length + ' 次 ｜ 最近 ' + eh + ' ' +
      (who.length ? who.join(' ') + ' ' : '') + (el.where || '取链') +
      ' 返回 ' + el.ext + '（已跳过换档' + (el.script ? ' · ' + el.script : '') + '）',
      width, FONT_BASE, 'text');
  }

  out.push({ t: '', c: 'text' });

  if (lastProblem) {
    out.push({ t: '【最近一次失败】', c: 'head' });
    wrapInto(out, lastProblem, width, FONT_BASE, 'err');
    out.push({ t: '', c: 'text' });
  }

  var logs = (NM.lx && NM.lx.logs) || [];
  out.push({ t: '【日志】最新在上，共 ' + logs.length + ' 条', c: 'head' });
  if (!logs.length) {
    out.push({ t: '还没有日志', c: 'dim' });
    return;
  }
  logs.slice(-100).reverse().forEach(function (l) {
    var d = new Date(l.t || Date.now());
    var hh = ('0' + d.getHours()).slice(-2) + ':' +
             ('0' + d.getMinutes()).slice(-2) + ':' +
             ('0' + d.getSeconds()).slice(-2);
    var tag = l.kind === 'err' ? '错误' : (l.kind === 'warn' ? '警告' : (l.kind === 'ok' ? '成功' : '信息'));
    out.push({ t: hh + ' ' + tag, c: l.kind === 'err' ? 'err' : (l.kind === 'warn' ? 'head' : 'dim') });
    wrapInto(out, String(l.text || ''), width, FONT_BASE, l.kind === 'err' ? 'err' : 'text');
  });
}

function iconEllipse(gr, cx, cy, r, col, yMin, yMax, ry) {
  ry = ry || r;
  var y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry);
  if (yMin != null) y0 = Math.max(y0, yMin);
  if (yMax != null) y1 = Math.min(y1, yMax);
  for (var yy = y0; yy <= y1; yy++) {
    var dy = ((yy + 0.5) - cy) / ry;
    var q = 1 - dy * dy;
    if (q <= 0) continue;
    var hw = Math.round(r * Math.sqrt(q) * 2) / 2;
    if (hw < 1) continue;
    var xa = Math.round(cx - hw), xb = Math.round(cx + hw);
    if (xb - xa < 1) continue;
    gr.FillSolidRect(xa, yy, xb - xa, 1, col);
  }
}

function iconCircle(gr, cx, cy, r, col, yMin, yMax) {
  iconEllipse(gr, cx, cy, r, col, yMin, yMax, r);
}

function drawUserIcon(gr, x, y, s, col) {
  var k = s / 14;
  var cx = x + s / 2;
  iconEllipse(gr, cx, y + 4.5 * k, 3.6 * k, col, null, null, 3.4 * k);
  iconCircle(gr, cx, y + 12.6 * k, 5.4 * k, col,
             Math.round(y + 8.2 * k), Math.round(y + 12.3 * k));
}

function drawChatIcon(gr, x, y, s, col) {
  var k = s / 14;
  var lh = Math.max(1, Math.round(k));
  var rows = 6;
  for (var row = 0; row < rows; row++) {
    var inset = (row === 0 || row === rows - 1) ? 1 : 0;
    var bx = Math.round(x + (1.5 + inset) * k);
    var bw = Math.round((11 - inset * 2) * k);
    if (bw < 1) continue;
    gr.FillSolidRect(bx, Math.round(y + (3 + row) * k), bw, lh, col);
  }
  gr.FillSolidRect(Math.round(x + 2.5 * k), Math.round(y + 9 * k), Math.round(4 * k), lh, col);
  gr.FillSolidRect(Math.round(x + 2.5 * k), Math.round(y + 10 * k), Math.round(2 * k), lh, col);
}

function drawButtonIcon(gr, kind, b, col) {
  var ir = iconRect(b);
  if (kind === 'user') drawUserIcon(gr, ir.x, ir.y, ir.w, col);
  else if (kind === 'chat') drawChatIcon(gr, ir.x, ir.y, ir.w, col);
}

function drawHeaderButtons(gr) {
  var box = headerButtonsBoxRect();
  if (box) {
    try { gr.SetSmoothingMode(2); } catch (eB0) {}
    try {
      gr.FillRoundRect(box.x, box.y, box.w, box.h, TAB_BOX_ARC, TAB_BOX_ARC, cpFill(false));
    } catch (eB1) {
      gr.FillSolidRect(box.x, box.y, box.w, box.h, cpFill(false));
    }
    try {
      gr.DrawRoundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1,
                       TAB_BOX_ARC, TAB_BOX_ARC, 1, edgeCol(BORDER_A));
    } catch (eB2) {}
  }

  for (var i = 0; i < HEAD_BTNS.length; i++) {
    var btn = HEAD_BTNS[i];
    if (!headerButtonVisible(btn.key)) continue;
    var b = headerButtonRect(btn.key);
    var hot = hoverOn(b);
    var active = headerButtonActive(btn.key);
    var enabled = headerButtonEnabled(btn.key);
    if (box) {
      var sx = b.x + 2, sy = b.y + 3, sw = b.w - 4, sh = b.h - 6;
      if (active) {
        try {
          gr.FillRoundRect(sx, sy, sw, sh, TAB_SEG_ARC, TAB_SEG_ARC, A(C.accent, 40));
        } catch (eB3) {
          gr.FillSolidRect(sx, sy, sw, sh, A(C.accent, 40));
        }
      } else if (hot) {
        try {
          gr.FillRoundRect(sx, sy, sw, sh, TAB_SEG_ARC, TAB_SEG_ARC, ctrlHoverOverlay());
        } catch (eB4) {
          gr.FillSolidRect(sx, sy, sw, sh, ctrlHoverOverlay());
        }
      }
    } else if (hot) {
      gr.FillSolidRect(b.x, b.y, b.w, b.h, ctrlHoverFill());
    }
    ctrText(gr, HEAD_BTN_GLYPH[btn.key], F.mdl2,
            !enabled ? A(C.dim, 140) : ((active || hot) ? C.accent : C.text), b);
  }
  if (box) { try { gr.SetSmoothingMode(0); } catch (eB5) {} }
}

var BRAND = '网络音乐';
var BRAND_ASPECT = 2;          

var brandLogo = null;
var brandLogoChecked = false;

function brandRect() {
  var ir = importRect();
  return { x: ir.x, y: 8, w: ir.w, h: hdRow1H() };   
}

function brandLogoRect(r) {
  var h = Math.max(6, r.h);
  var w = Math.round(h * BRAND_ASPECT);
  if (w > r.w) { w = Math.max(6, r.w); h = Math.round(w / BRAND_ASPECT); }
  return {
    x: r.x,
    y: r.y + Math.round((r.h - h) / 2),
    w: w, h: h
  };
}

function brandLogoPath() {
  
  var root = lxRoot || (NM && NM.lxRoot) || '';
  if (root) {
    var p = root + '\\tools\\logo.svg';
    try { if (utils.FileExists(p)) return p; } catch (e) {}
  }
  return '';
}

function loadBrandLogo() {
  if (brandLogoChecked) return brandLogo;
  brandLogoChecked = true;

  var p = brandLogoPath();
  if (!p) return null;
  try {
    
    if (typeof gdi.LoadSVG === 'function') {
      brandLogo = gdi.LoadSVG(p, 800);
    } else {
      brandLogo = gdi.Image(p);
    }
  } catch (e) { brandLogo = null; }
  if (!brandLogo) {
  }
  return brandLogo;
}

var footClickTimer = 0;
var footDblAt = 0;

function drawBrand(gr) {
  var r = brandRect();
  var lg = loadBrandLogo();

  if (lg) {
    var sz = imageSize(lg);
    if (sz[0] && sz[1]) {
      var lr = brandLogoRect(r);
      try {
        try { gr.SetInterpolationMode(7); } catch (eI) {}
        gr.DrawImage(lg, lr.x, lr.y, lr.w, lr.h, 0, 0, sz[0], sz[1], 0, 255);
        try { gr.SetInterpolationMode(0); } catch (eI2) {}
        return;
      } catch (e) {}
    }
  }

  gr.DrawText(BRAND, F.hdrB, C.text, r.x, r.y, r.w, r.h, FLAG_LEFT);
}

function drawHeader(gr) {
  drawBrand(gr);

  var tb = tabsBoxRect();
  try { gr.SetSmoothingMode(2); } catch (eSMt) {}
  try {
    gr.FillRoundRect(tb.x, tb.y, tb.w, tb.h, TAB_BOX_ARC, TAB_BOX_ARC, cpFill(false));
  } catch (eTB) {
    gr.FillSolidRect(tb.x, tb.y, tb.w, tb.h, cpFill(false));
  }
  try {
    gr.DrawRoundRect(tb.x + 0.5, tb.y + 0.5, tb.w - 1, tb.h - 1,
                     TAB_BOX_ARC, TAB_BOX_ARC, 1, edgeCol(BORDER_A));
  } catch (eTBR) {}

  for (var i = 0; i < TAB_DEFS.length; i++) {
    var r = tabRect(i);
    var active = tab === i;
    var hot = hoverOn(r);
    var sx = r.x + 2, sy = r.y + 3, sw = r.w - 4, sh = r.h - 6;
    if (active) {
      try {
        gr.FillRoundRect(sx, sy, sw, sh, TAB_SEG_ARC, TAB_SEG_ARC, A(C.accent, 40));
      } catch (eTBS) {
        gr.FillSolidRect(sx, sy, sw, sh, A(C.accent, 40));
      }
    } else if (hot) {
      try {
        gr.FillRoundRect(sx, sy, sw, sh, TAB_SEG_ARC, TAB_SEG_ARC, ctrlHoverOverlay());
      } catch (eTSH) {
        gr.FillSolidRect(sx, sy, sw, sh, ctrlHoverOverlay());
      }
    }
    ctrText(gr, TAB_DEFS[i].label, F.hdr, active ? C.accent : C.text, r);
  }
  try { gr.SetSmoothingMode(0); } catch (eSMt2) {}

  drawQualityBar(gr);
  drawScriptBar(gr);
  drawPlatformBar(gr);

  drawHeaderButtons(gr);
}

var sbGeom = {};        
var sbDrag = null;
var sbGuard = false;
var sbHotId = '';

function sbHoverAt(id, x, y, h) {
  if (sbDrag && sbDrag.id === id) return true;
  return mouseX >= x - 7 && mouseX <= x + 6 && mouseY >= y && mouseY <= y + h;
}

function updateScrollbarHot(x, y, id) {
  var now = (id === undefined) ? scrollbarHit(x, y) : id;
  if (now !== sbHotId) {
    sbHotId = now;
    repaint();
  }
}

function scrollbarParts(g) {
  var maxOff = Math.max(1, g.total - g.visible);
  var thumbH = Math.min(g.h, Math.max(40, Math.round(g.h * g.visible / g.total)));
  var maxY = Math.max(0, g.h - thumbH);
  var thumbY = g.y + Math.round(maxY * clamp(g.offset / maxOff, 0, 1));
  return { maxOff: maxOff, thumbH: thumbH, maxY: maxY, thumbY: thumbY };
}

function drawScrollbar(gr, id, x, y, h, total, visible, offset) {
  sbGeom[id] = { x: x, y: y, h: h, total: total, visible: visible, offset: offset };
  if (total <= visible || h <= 0) return;

  var p = scrollbarParts(sbGeom[id]);
  var hot = sbHoverAt(id, x, y, h);
  var wide = hot ? 6 : 2;
  var right = x + 3;
  var rx = Math.round(right - wide);
  var vh = Math.max(2, p.thumbH - 6);
  var vy = Math.round(p.thumbY + (p.thumbH - vh) / 2);
  var light = (C.scroll === 0xFF000000);
  var alpha = light ? (hot ? 175 : 120) : (hot ? 160 : 60);
  var col = A(C.scroll, alpha);
  gr.FillSolidRect(rx, vy, wide, vh, col);
}

function activeScrollIds() {
  if (overlay) {
    if (overlay === 'probe') return [];   
    if (overlay === 'bio' && bioSplitOn()) return ['biosongs', 'overlay'];
    return ['overlay'];
  }
  var ids = [];
  if (tab === 0) { if (!sideCollapsed) ids.push('board'); }
  else if (isBrowseTab()) { if (!sideCollapsed) ids.push('coll'); }
  ids.push('track');
  if (L.right && !rightCollapsed) ids.push('right');
  return ids;
}

function scrollbarHit(x, y) {
  var ids = activeScrollIds();
  for (var i = 0; i < ids.length; i++) {
    var g = sbGeom[ids[i]];
    if (!g || g.total <= g.visible || g.h <= 0) continue;
    if (x >= g.x - 7 && x <= g.x + 6 && y >= g.y && y <= g.y + g.h) return ids[i];
  }
  return '';
}

function scrollSet(id, v) {
  var g = sbGeom[id];
  if (!g) return;
  v = clamp(Math.round(v), 0, Math.max(0, g.total - g.visible));
  if (id === 'board') boardScroll = v;
  else if (id === 'coll') collScroll = v;
  else if (id === 'track') trackScroll = v;
  else if (id === 'overlay') overlayScroll = v;
  else if (id === 'biosongs') bioSongScroll = v;
  else if (id === 'set') setScroll = v;
  else if (id === 'right') rightScroll = v;
  else return;
  g.offset = v;
  repaint();
}

function scrollDragTo(y) {
  if (!sbDrag) return;
  var g = sbGeom[sbDrag.id];
  if (!g) return;
  var p = scrollbarParts(g);
  if (p.maxY <= 0) { scrollSet(sbDrag.id, 0); return; }
  var ty = clamp(y - sbDrag.grab, g.y, g.y + p.maxY) - g.y;
  scrollSet(sbDrag.id, ty / p.maxY * p.maxOff);
}

function drawContentToggles(gr) {
  var sr = sideToggleRect();
  if (sr) ctrText(gr, sideCollapsed ? IC_CHEV_RIGHT : IC_CHEV_LEFT, F.mdl2,
                  sideTogHot ? C.accent : C.dim, sr);
  var rr = rightToggleRect();
  if (rr) ctrText(gr, rightCollapsed ? IC_CHEV_LEFT : IC_CHEV_RIGHT, F.mdl2,
                  rightTogHot ? C.accent : C.dim, rr);
}

var rightHandles = null;
var rightPaths = null;
var rightTotal = 0;
var rightSig = '';
var RIGHT_COVER = 40;
var RIGHT_COVER_GLYPH = '\uE716';
var RIGHT_NP_GLYPH0 = '\uE992';
var RIGHT_NP_GLYPH1 = '\uE993';
var rightNpFrame = 0;
var rightCoverCache = Object.create(null);
var tfRArtist = null, tfRTitle = null, tfRLen = null, tfRAlbum = null;
var PL_LEN = {};

function rebuildPlLen() {
  PL_LEN = {};
  if (!tfRLen) { try { tfRLen = fb.TitleFormat('%length%'); } catch (e0) { return; } }

  var pl = -1;
  try { pl = Number(plman.ActivePlaylist); } catch (e1) { pl = -1; }
  if (!(pl >= 0)) return;

  var arr = null;
  try {
    var list = plman.GetPlaylistItems(pl);
    arr = (list && typeof list.Convert === 'function') ? list.Convert() : null;
  } catch (e2) { arr = null; }
  if (!arr || !arr.length) return;

  for (var i = 0; i < arr.length; i++) {
    var hp = '';
    try { hp = String(lxPathOfHandle(arr[i]) || ''); } catch (e3) { hp = ''; }
    if (!hp) continue;
    var d = '';
    try { d = String(tfRLen.EvalWithMetadb(arr[i]) || ''); } catch (e4) { d = ''; }
    if (!d || d === '0:00' || d === '?') continue;
    PL_LEN[hp.toLowerCase()] = d;
    var bn2 = '';
    try { bn2 = String(baseName(hp) || '').toLowerCase(); } catch (e5) { bn2 = ''; }
    if (bn2 && !PL_LEN['n:' + bn2]) PL_LEN['n:' + bn2] = d;
  }
}

var rightMode = 'cache';
var rightTabHot = '';
var rightTabLast = { mode: '', x: 0, y: 0, w: 0, h: 0 };
var rightTabAnim = null;
var rightTabAnimTimer = 0;
var TRY_REFRESH = {};

function rightPlayingPlaylistIndex() {
  try {
    var loc = plman.GetPlayingItemLocation();
    if (loc && loc.IsValid && Number(loc.PlaylistIndex) >= 0) return Number(loc.PlaylistIndex);
  } catch (e0) { }
  try {
    if (!!fb.IsPlaying) {
      var pp = Number(plman.PlayingPlaylist);
      if (pp >= 0) return pp;
    }
  } catch (e1) { }
  try {
    var ap = Number(plman.ActivePlaylist);
    if (ap >= 0) return ap;
  } catch (e2) { }
  try {
    var pp2 = Number(plman.PlayingPlaylist);
    if (pp2 >= 0) return pp2;
  } catch (e3) { }
  return -1;
}

function rightPlayingPlaylistName() {
  var idx = rightPlayingPlaylistIndex();
  if (idx < 0) return '当前列表';
  try { return String(plman.GetPlaylistName(idx) || '当前列表'); } catch (e) { return '当前列表'; }
}

function rightListName(m) {
  if (m === 'try') return PLAYLIST_TRY;
  if (m === 'playing') return rightPlayingPlaylistName();
  if (m === 'radio') return PLAYLIST_RADIO;
  return PLAYLIST_NAME;
}

function playlistIndexByName(nm, create) {
  var idx = -1;
  try { idx = plman.FindPlaylist(nm); } catch (e0) { idx = -1; }
  if (idx < 0 && create) {
    try { idx = plman.FindOrCreatePlaylist(nm, false); } catch (e1) { idx = -1; }
  }
  return (idx >= 0) ? Number(idx) : -1;
}

var RADIO_LOGO_MAP = null;
var RADIO_LOGO_PATH_CACHE = Object.create(null);
var RADIO_LOGO_ATTACHED = Object.create(null);
var RADIO_TF_TITLE = null;
var RADIO_TF_FILENAME = null;
var RADIO_TF_ARTIST = null;

function radioLogoDir() {
  return lxRoot + '\\resources\\radio-logos';
}

function radioLogoNorm(s) {
  s = String(s || '');
  s = s.replace(/\.(jpe?g|png|webp|bmp|gif)$/i, '');
  try { s = s.normalize('NFKC'); } catch (e0) {}
  s = s.toLowerCase();
  s = s.replace(/[\s\u3000·•\-_—–#＃:：,，.。!！?？'"“”‘’()（）\[\]【】{}<>&＆\/\\|]/g, '');
  return s;
}

function radioLogoVariants(s) {
  var base = radioLogoNorm(s);
  var out = [];
  var seen = Object.create(null);
  function add(v) {
    if (v && !seen[v]) { seen[v] = true; out.push(v); }
  }
  add(base);
  add(base.replace(/^(cri|cnr|bnr|rthk|rti)/, ''));
  add(base.replace(/综合|资讯|信息/g, ''));
  add(base.split('·')[0]);
  var first = out.slice(0);
  for (var i = 0; i < first.length; i++) {
    var y = first[i];
    for (var k = 0; k < 2; k++) y = y.replace(/(广播|电台|之声|调频|音乐台|交通广播网|广播网)$/, '');
    add(y);
    add(y.replace(/^(cri|cnr|bnr|rthk|rti)/, ''));
  }
  return out;
}

function radioLogoPrefer(a, b) {
  if (!b) return a;
  if (!a) return b;
  var ap = /\.png$/i.test(a);
  var bp = /\.png$/i.test(b);
  if (bp && !ap) return b;
  return a;
}

function radioLogoMapBuild() {
  var map = { exact: Object.create(null), alias: Object.create(null) };
  var files = [];
  try { files = utils.Glob(radioLogoDir() + '\\*') || []; } catch (e0) { files = []; }
  for (var i = 0; i < files.length; i++) {
    var fp = String(files[i] || '');
    var bn = fp.replace(/^.*[\\\/]/, '');
    if (!/\.(jpe?g|png|webp|bmp|gif)$/i.test(bn)) continue;
    var stem = bn.replace(/\.[^.]+$/, '');
    var ex = radioLogoNorm(stem);
    if (!ex) continue;
    map.exact[ex] = radioLogoPrefer(map.exact[ex], fp);
    var vs = radioLogoVariants(stem);
    for (var j = 0; j < vs.length; j++) {
      if (vs[j] !== ex) map.alias[vs[j]] = radioLogoPrefer(map.alias[vs[j]], fp);
    }
  }
  RADIO_LOGO_MAP = map;
}

function radioLogoForTitle(title) {
  if (!RADIO_LOGO_MAP) radioLogoMapBuild();
  var t = String(title || '').replace(/^\s+|\s+$/g, '');
  if (!t || /^https?:\/\//i.test(t)) return '';
  var ex = radioLogoNorm(t);
  if (!ex) return '';
  if (RADIO_LOGO_MAP.exact[ex]) return RADIO_LOGO_MAP.exact[ex];
  var vs = radioLogoVariants(t);
  for (var i = 0; i < vs.length; i++) {
    var v = vs[i];
    if (RADIO_LOGO_MAP.exact[v]) return RADIO_LOGO_MAP.exact[v];
    if (RADIO_LOGO_MAP.alias[v]) return RADIO_LOGO_MAP.alias[v];
  }
  return '';
}

function radioLogoForHandle(handle) {
  if (!handle) return '';
  var hp = '';
  try { hp = String(handle.Path || '').toLowerCase(); } catch (e0) { hp = ''; }
  if (hp && Object.prototype.hasOwnProperty.call(RADIO_LOGO_PATH_CACHE, hp)) {
    return RADIO_LOGO_PATH_CACHE[hp];
  }
  var title = '';
  try {
    if (!RADIO_TF_TITLE) RADIO_TF_TITLE = fb.TitleFormat('%title%');
    title = String(RADIO_TF_TITLE.EvalWithMetadb(handle) || '');
  } catch (e1) { title = ''; }
  if (!title || /^https?:\/\//i.test(title)) {
    try {
      if (!RADIO_TF_ARTIST) RADIO_TF_ARTIST = fb.TitleFormat('%artist%');
      var ar = String(RADIO_TF_ARTIST.EvalWithMetadb(handle) || '');
      if (ar && !/^https?:\/\//i.test(ar)) title = ar;
    } catch (e2) {}
  }
  if (!title || /^https?:\/\//i.test(title)) {
    try {
      if (!RADIO_TF_FILENAME) RADIO_TF_FILENAME = fb.TitleFormat('%filename%');
      title = String(RADIO_TF_FILENAME.EvalWithMetadb(handle) || '').replace(/\.(m3u8?|pls|aac|mp3)$/i, '');
    } catch (e3) { title = ''; }
  }
  var logo = radioLogoForTitle(title);
  if (hp) RADIO_LOGO_PATH_CACHE[hp] = logo;
  return logo;
}

function radioAttachLogosToList(idx) {
  if (!(idx >= 0) || typeof attachImageAsync !== 'function') return;
  var n = lxItemCount(idx);
  if (!(n > 0)) return;
  var jobs = [];
  for (var i = 0; i < n; i++) {
    var h = null;
    try { h = plman.GetPlaylistItemHandle(idx, i); } catch (e0) { h = null; }
    if (!h) continue;
    var logo = radioLogoForHandle(h);
    if (!logo) continue;
    var hp = '';
    try { hp = String(h.Path || '').toLowerCase(); } catch (e1) { hp = ''; }
    if (!hp) continue;
    var key = hp + '|' + String(logo).toLowerCase();
    if (RADIO_LOGO_ATTACHED[key]) continue;
    RADIO_LOGO_ATTACHED[key] = true;
    jobs.push({ h: h, logo: logo });
  }
  if (!jobs.length) return;
  var at = 0;
  function step() {
    var end = Math.min(jobs.length, at + 10);
    for (; at < end; at++) {
      try { attachImageAsync(jobs[at].h, jobs[at].logo, '电台 logo'); } catch (e2) {}
    }
    if (at < jobs.length) setTimeout(step, 80);
  }
  setTimeout(step, 100);
}

function radioApplyPlayingLogo(handle) {
  if (!handle) return;
  var p = '';
  try { p = String(handle.Path || ''); } catch (e0) { return; }
  if (!p || !pathIsStream(p)) return;
  var logo = radioLogoForHandle(handle);
  if (!logo) return;
  var low = p.toLowerCase();
  LAST_STREAM_COVER = String(logo);
  LAST_STREAM_COVER_PATH = low;
  try { attachToHandle(handle, logo, '电台 logo'); } catch (e1) {}
  try { refreshBackground(false); } catch (e2) {}
}

function radioPlaylistIndex(create, excludeIdx) {
  var pc = 0;
  try { pc = Number(plman.PlaylistCount) || 0; } catch (e0) { pc = 0; }
  var first = -1, nonEmpty = -1;
  for (var i = 0; i < pc; i++) {
    if (excludeIdx != null && i === Number(excludeIdx)) continue;
    var nm = '';
    try { nm = String(plman.GetPlaylistName(i) || ''); } catch (e1) { nm = ''; }
    if (nm !== PLAYLIST_RADIO) continue;
    if (first < 0) first = i;
    if (nonEmpty < 0) {
      var n = lxItemCount(i);
      if (n > 0) nonEmpty = i;
    }
  }
  if (nonEmpty >= 0) return nonEmpty;
  if (first >= 0) return first;
  if (create) {
    var cnt = 0;
    try { cnt = Number(plman.PlaylistCount) || 0; } catch (e2) { cnt = 0; }
    try {
      var idx = plman.CreatePlaylist(cnt, PLAYLIST_RADIO);
      return (idx >= 0) ? Number(idx) : -1;
    } catch (e3) { return -1; }
  }
  return -1;
}

function rightTargetPlaylist(create) {
  if (rightMode === 'playing') return rightPlayingPlaylistIndex();
  if (rightMode === 'radio') return radioPlaylistIndex(create);
  return playlistIndexByName(rightListName(rightMode), create);
}

function setRightMode(m) {
  if (m !== 'try' && m !== 'playing' && m !== 'radio') m = 'cache';
  if (m === 'playing' && rightPlayingPlaylistIndex() < 0) m = 'cache';
  rightMode = m;
  rightHandles = null;
  rightPaths = null;
  rightCoverCacheClear();
  rightTotal = 0;
  rightSig = '';
  rightScroll = 0;
  rightSel = -1;
  rightHoverRow = -1;
  rightEnsure();
  clampScroll();
  repaint();
}

function rightModeCycle() {
  if (rightMode === 'cache') return 'try';
  if (rightMode === 'try') {
    return (rightPlayingPlaylistIndex() >= 0) ? 'playing' : 'radio';
  }
  if (rightMode === 'playing') return 'radio';
  return 'cache';
}

function toggleCacheView() {
  var to = rightModeCycle();
  setRightMode(to);
  var nm = rightListName(rightMode);
  var extra = (rightMode === 'try') ? ('（上限 ' + TRY_LIST_MAX + ' 首）')
            : (rightMode === 'playing' ? '（当前播放）' : '');
  setStatus('已切到「' + nm + '」：' + rightTotal + ' 首' + extra);
}

function showPlayingPlaylist() {
  setRightMode('playing');
}

function autoFollowPlayingPlaylist() {
  if (rightMode === 'playing') return;
  var idx = -1;
  try {
    var loc = plman.GetPlayingItemLocation();
    if (loc && loc.IsValid && Number(loc.PlaylistIndex) >= 0) idx = Number(loc.PlaylistIndex);
  } catch (e0) { }
  if (idx < 0) return;
  var ci = playlistIndexByName(PLAYLIST_NAME, false);
  var ti = playlistIndexByName(PLAYLIST_TRY, false);
  var ri = radioPlaylistIndex(false);
  if (idx === ci || idx === ti || idx === ri) return;
  showPlayingPlaylist();
}

function rightModeBtns() {
  var r = L.right;
  if (!r || r.w <= 0 || rightCollapsed) return [];
  var pad = 8, gap = 4;
  var total = r.w - pad * 2;
  if (!(total > 60)) return [];
  var bw = Math.floor((total - gap * 3) / 4);
  if (bw < 20) return [];
  var wide = bw >= 70;
  var modes = ['try', 'playing', 'cache', 'radio'];
  var out = [];
  for (var i = 0; i < modes.length; i++) {
    out.push({
      mode: modes[i],
      label: rightModeLabel(modes[i], wide),
      x: r.x + pad + i * (bw + gap),
      y: r.y + 3,
      w: bw,
      h: 18
    });
  }
  return out;
}

function rightModeLabel(m, wide) {
  if (m === 'try') return wide ? '试听音乐' : '试听';
  if (m === 'playing') return wide ? '当前播放' : '当前';
  if (m === 'radio') return wide ? '网络电台' : '电台';
  return wide ? '缓存音乐' : '缓存';
}

function rightModeBtnAt(x, y) {
  var list = rightModeBtns();
  for (var i = 0; i < list.length; i++) if (inRect(list[i], x, y)) return list[i].mode;
  return '';
}

function onRightModeBtnClick(m) {
  if (m !== 'try' && m !== 'playing' && m !== 'cache' && m !== 'radio') return;
  if (m !== rightMode) setRightMode(m);
  var nm = rightListName(rightMode);
  var extra = (rightMode === 'try') ? ('（上限 ' + TRY_LIST_MAX + ' 首）')
            : (rightMode === 'playing' ? '（当前播放）' : '');
  setStatus('已切到「' + nm + '」：' + rightTotal + ' 首' + extra);
}

function addPathToPlaylist(path, pl) {
  path = String(path || '');
  if (!path || !(pl >= 0)) return -1;

  var ps = [];
  try { ps = lxPlaylistPaths(pl); } catch (e1) { ps = []; }
  var low = path.toLowerCase();
  for (var i = 0; i < ps.length; i++) {
    if (String(ps[i]).toLowerCase() === low) return i;
  }

  var n0 = 0;
  try { n0 = lxItemCount(pl); } catch (e2) { n0 = 0; }
  var added = true;
  try { plman.AddLocations(pl, [path], false); } catch (e3) { added = false; }
  if (!added) return -1;

  rightInvalidate();
  var n1 = 0;
  try { n1 = lxItemCount(pl); } catch (e4) { n1 = 0; }
  if (n1 > n0) return playlistNewestFirst(pl, n0);
  return -1;
}

function playRightPath(path, pl) {
  path = String(path || '');
  if (!path || !(pl >= 0)) { setStatus('没有活动播放列表', true); return; }

  var ps = [];
  try { ps = lxPlaylistPaths(pl); } catch (e0) { ps = []; }
  var low = path.toLowerCase(), idx = -1;
  for (var i = 0; i < ps.length; i++) {
    if (String(ps[i]).toLowerCase() === low) { idx = i; break; }
  }

  if (idx < 0) {
    var n0 = 0;
    try { n0 = lxItemCount(pl); } catch (eN) { n0 = 0; }
    var ok = true;
    try { plman.AddLocations(pl, [path], true); } catch (e1) { ok = false; }
    if (!ok) { setStatus('加不进播放列表，播不了这首', true); return; }
    try { playlistNewestFirst(pl, n0); } catch (eT) {}
    rightInvalidate();
    repaint();
    return;
  }

  try {
    plman.SetPlaylistFocusItem(pl, idx);
    plman.ClearPlaylistSelection(pl);
    plman.SetPlaylistSelectionSingle(pl, idx, true);
    plman.ExecutePlaylistDefaultAction(pl, idx);
  } catch (e2) {}
  repaint();
}

function tryUrlRecord(url) {
  var m = lxUrlMapLoad();
  var k = String(url || '');
  return m[k] || m[k.toLowerCase()] || null;
}

function tryUrlIsStale(url, rec) {
  var u = String(url || '');
  if (!/^https?:\/\//i.test(u)) return false;
  if (/^http:\/\/127\.0\.0\.1:/i.test(u)) return false;
  if (urlLacksTicket(u)) return true;
  if (!rec || !rec.t) return true;
  return (Date.now() - Number(rec.t)) > LX_URL_TTL;
}

function storeTryUrlInfo(url, track) {
  try { lxUrlMapPut(url, track); } catch (e0) { }
  try {
    var db = nowInfoRead();
    if (!db || !db.items) db = { v: NOW_INFO_VER, now: null, items: {} };
    db.items[String(url).toLowerCase()] = {
      artist: String(track.artist || ''),
      title: String(track.title || ''),
      album: String(track.album || ''),
      cover: String(track.pic || track.picUrl || ''),
      ts: Date.now()
    };
    nowInfoWrite(db);
  } catch (e1) { }
}

function removePlaylistUrl(pl, url) {
  var idx = playlistIndexOfPath(pl, url);
  if (idx < 0) return false;
  try {
    plman.ClearPlaylistSelection(pl);
    plman.SetPlaylistSelectionSingle(pl, idx, true);
    plman.RemovePlaylistSelection(pl, false);
    rightInvalidate();
    return true;
  } catch (e) { return false; }
}

function deleteTryRow(row) {
  row = Number(row);
  if (!(row >= 0) || row >= rightTotal) return false;
  var pl = rightTargetPlaylist(false);
  if (pl < 0) {
    setStatus('试听列表不存在，无法删除', true);
    return false;
  }
  var title = '';
  try { title = String(rightRowAt(row).t || ''); } catch (e0) { title = ''; }
  if (!title) { try { title = lxBaseOfPath(rightPaths[row]); } catch (e1) { title = ''; } }
  var ok = false;
  try {
    plman.ClearPlaylistSelection(pl);
    plman.SetPlaylistSelectionSingle(pl, row, true);
    plman.RemovePlaylistSelection(pl, false);
    ok = true;
  } catch (e2) { ok = false; }

  if (ok) {
    rightInvalidate();
    rightEnsure();
    if (rightTotal > 0) {
      if (rightSel < 0 || rightSel >= rightTotal) rightSel = rightTotal - 1;
    } else {
      rightSel = -1;
    }
    rightHoverRow = -1;
    repaint();
    setStatus('已从试听列表删除：' + (title || '这一项'));
  } else {
    setStatus('删除试听项失败', true);
  }
  return ok;
}

function playTryPath(path, pl) {
  path = String(path || '');
  if (!path || !(pl >= 0)) { setStatus('没有可播放的项', true); return; }

  var rec = null;
  try { rec = tryUrlRecord(path); } catch (eR) { rec = null; }
  var track = (rec && rec.tr) ? rec.tr : null;

  if (!tryUrlIsStale(path, rec)) { playRightPath(path, pl); return; }

  if (!track) {
    setStatus('这一项直链已过期，且没有曲目记录，无法自动重取；请回左侧重新搜索播放', true);
    return;
  }

  var key = path.toLowerCase();
  if (TRY_REFRESH[key]) { setStatus('这首正在重新取链，稍候…'); return; }
  TRY_REFRESH[key] = 1;
  setStatus('直链已过期，正在重新取链：' + (track.title || '') + ' …');

  var token = { kind: 'play', id: ++playSeq };
  raceTimeout(txResolve(track, quality), 20000).then(function (res) {
    delete TRY_REFRESH[key];
    if (!tokenAlive(token)) return;
    try {
      if (!res || !res.url || !/^https?:\/\//i.test(res.url)) throw new Error('没有取到直链');
      var enc = (NM.lx && typeof NM.lx.encryptedExt === 'function') ? NM.lx.encryptedExt(res.url) : '';
      if (enc) throw new Error('新链接是加密格式 ' + enc);

      storeTryUrlInfo(res.url, track);
      addToFoobar(res.url, false, track, res.quality || quality, false, {
        token: token,
        onDone: function (ok) {
          if (!ok) return;
          if (String(res.url).toLowerCase() !== String(path).toLowerCase()) {
            try { removePlaylistUrl(pl, path); } catch (eRM) { }
          }
          try { rightEnsure(); } catch (eRE) { }
          setStatus('已重新取链并播放：' + (track.title || ''));
          repaint();
        }
      });
    } catch (e2) {
      setStatus('重新取链失败（直链已过期）：' + ((e2 && e2.message) || e2), true);
    }
  }, function (e) {
    delete TRY_REFRESH[key];
    setStatus('重新取链失败（直链已过期）：' + ((e && e.message) || e), true);
  });
}

function scanCachedAudioFiles() {
  var out = [], seen = {};
  var dirs = [];
  try { dirs = cacheAllDirs(); } catch (e0) { dirs = []; }
  for (var d = 0; d < dirs.length; d++) {
    var base = String(dirs[d] || '').replace(/[\\\/]+$/, '');
    if (!base) continue;
    for (var e = 0; e < AUDIO_EXT.length; e++) {
      var hit = [];
      try { hit = utils.Glob(base + '\\*.' + AUDIO_EXT[e]) || []; } catch (e1) { hit = []; }
      for (var i = 0; i < hit.length; i++) {
        var p = String(hit[i] || '');
        if (!p) continue;
        var low = p.toLowerCase();
        if (seen[low]) continue;
        seen[low] = 1;
        if (!fileReady(p)) continue;
        out.push(p);
      }
    }
  }
  return out;
}

function addCachedMusicToList() {
  var idx = playlistIndexByName(PLAYLIST_NAME, true);
  if (!(idx >= 0)) { setStatus('找不到「' + PLAYLIST_NAME + '」列表', true); return; }

  var files = scanCachedAudioFiles();
  if (!files.length) { setStatus('缓存文件夹里没有可添加的音频', true); return; }

  var ps = [];
  try { ps = lxPlaylistPaths(idx); } catch (e0) { ps = []; }
  var um = null, infoDb = null;
  try { um = lxUrlMapLoad(); } catch (eU) { um = {}; }
  try { infoDb = nowInfoRead(); } catch (eI) { infoDb = { items: {} }; }
  function entryBase(p) {
    p = String(p || '');
    if (!p) return '';
    if (/^https?:\/\//i.test(p)) {
      var rec = um && (um[p] || um[p.toLowerCase()]);
      if (rec && rec.tr) {
        try { return docBase(rec.tr).toLowerCase(); } catch (eD) { }
      }
      var it = (infoDb && infoDb.items) ? infoDb.items[p.toLowerCase()] : null;
      if (it && (it.title || it.artist)) {
        return ((it.artist ? it.artist + ' - ' : '') + (it.title || '')).toLowerCase();
      }
      return '';
    }
    try { return lxBaseOfPath(p).toLowerCase(); } catch (eB) { return ''; }
  }

  var byBase = {};
  for (var i = 0; i < ps.length; i++) {
    var p0 = String(ps[i] || '');
    if (!p0) continue;
    var b0 = entryBase(p0);
    if (!b0) continue;
    if (!byBase[b0]) byBase[b0] = [];
    byBase[b0].push({ i: i, url: /^https?:\/\//i.test(p0), path: p0 });
  }

  var add = [], removeIdx = [], used = {}, skipped = 0, replaced = 0;
  files.forEach(function (f) {
    var b = '';
    try { b = lxBaseOfPath(f).toLowerCase(); } catch (e2) { b = ''; }
    if (!b || used[b]) return;
    used[b] = 1;
    var ex = byBase[b];
    if (ex && ex.length) {
      var keepLocal = false;
      ex.forEach(function (it) {
        if (!it.url) {
          var alive = false;
          try { alive = utils.FileExists(it.path) && fileReady(it.path); } catch (e3) { alive = false; }
          if (alive) { keepLocal = true; return; }
        }
        removeIdx.push(it.i);
        if (it.url) replaced++;
      });
      if (keepLocal) { skipped++; return; }
    }
    add.push(f);
  });

  if (removeIdx.length) {
    try {
      var playingIdx = -1;
      try {
        if (Number(plman.PlayingPlaylist) === Number(idx)) playingIdx = Number(plman.PlayingItemIndex);
      } catch (eP) { playingIdx = -1; }
      plman.ClearPlaylistSelection(idx);
      for (var r = 0; r < removeIdx.length; r++) {
        if (removeIdx[r] === playingIdx) continue;
        try { plman.SetPlaylistSelectionSingle(idx, removeIdx[r], true); } catch (eR) { }
      }
      plman.RemovePlaylistSelection(idx, false);
    } catch (eRm) { NM.lx.pushLog('warn', '清理旧直链条目失败：' + ((eRm && eRm.message) || eRm)); }
  }

  if (!add.length) {
    rightInvalidate(); rightEnsure(); repaint();
    setStatus('缓存里的音乐都已在这个列表里：' + skipped + ' 首（清掉旧直链 ' + replaced + ' 条）');
    return;
  }

  var before = 0;
  try { before = lxItemCount(idx); } catch (eB) { before = 0; }
  try {
    plman.AddLocations(idx, add, false);
  } catch (eAdd) {
    setStatus('添加缓存音乐失败：' + ((eAdd && eAdd.message) || eAdd), true);
    return;
  }
  try { playlistNewestFirst(idx, before); } catch (eTop) { }

  rightInvalidate();
  try { rightEnsure(); } catch (eRE) { }
  repaint();
  setStatus('已添加 ' + add.length + ' 首缓存音乐' +
            (skipped ? '，已有 ' + skipped + ' 首跳过' : '') +
            (replaced ? '，替换旧直链 ' + replaced + ' 条' : ''));
}

var CTX_BASE = 2;

function nativeMenuContext(path, pl) {
  path = String(path || '');
  if (!path || !(pl >= 0)) return null;

  var ps = [];
  try { ps = lxPlaylistPaths(pl); } catch (e0) { ps = []; }
  var low = path.toLowerCase(), idx = -1;
  for (var i = 0; i < ps.length; i++) {
    if (String(ps[i]).toLowerCase() === low) { idx = i; break; }
  }
  if (idx < 0) idx = addPathToPlaylist(path, pl);
  if (idx < 0) return null;

  try {
    plman.ClearPlaylistSelection(pl);
    plman.SetPlaylistSelectionSingle(pl, idx, true);
  } catch (e1) { }

  var items = null;
  try { items = plman.GetPlaylistSelectedItems(pl); } catch (e2) { items = null; }
  if (!items) return null;

  var cnt = 0;
  try { cnt = Number(items.Count); } catch (e3) { cnt = 0; }
  if (!(cnt > 0)) { try { cnt = Number(items.Count()); } catch (e4) { cnt = 0; } }
  if (!(cnt > 0)) return null;

  var ctx = null;
  try {
    ctx = fb.CreateContextMenuManager();
    ctx.InitContext(items);
  } catch (e5) { return null; }

  try { ctx._keep = items; } catch (e6) { }
  return ctx;
}

function rightContextMenu(x, y) {
  var ri = rightRowAtY(y, x);
  var isCache = (rightMode === 'cache');
  var path = (ri >= 0 && rightPaths) ? String(rightPaths[ri] || '') : '';

  var pl = rightTargetPlaylist(false);
  var otherName = rightListName(rightModeCycle());

  var m = window.CreatePopupMenu();
  var ctx = null;
  var ctxWhy = '';

  if (ri >= 0 && path) {
    var nm = '';
    try { nm = rightRowAt(ri).t; } catch (e1) { nm = ''; }
    if (!nm) { try { nm = lxBaseOfPath(path); } catch (e2) { nm = ''; } }
    m.AppendMenuItem(MF_STRING, 801, '播放：' + nm);
    if (rightMode === 'try') m.AppendMenuItem(MF_STRING, 803, '从试听列表删除');
    m.AppendMenuSeparator();

    ctx = nativeMenuContext(path, pl);
    if (ctx) {
      try { ctx.BuildMenu(m, CTX_BASE, -1); }
      catch (e3) { ctx = null; ctxWhy = (e3 && e3.message) || String(e3); }
    } else {
      ctxWhy = '拿不到选中项或没有 ContextMenuManager';
    }
    if (!ctx) m.AppendMenuItem(MF_GRAYED, 900, '（原生菜单不可用：' + ctxWhy + '）');
    m.AppendMenuSeparator();
  } else {
    if (isCache) m.AppendMenuItem(MF_STRING, 808, '打开缓存文件夹');
    m.AppendMenuSeparator();
  }
  if (isCache) m.AppendMenuItem(MF_STRING, 810, '添加已缓存音乐');
  if (rightMode === 'radio') m.AppendMenuItem(MF_STRING, 811, '打开电台文件');
  m.AppendMenuItem(MF_STRING, 805, '切换到「' + otherName + '」');
  m.AppendMenuItem(MF_STRING, 806, '刷新当前列表');
  m.AppendMenuItem(MF_STRING, 809, '定位播放曲目');

  var id = m.TrackPopupMenu(x, y);
  if (!id) return true;

  if (ctx && id > 1 && id < 800) {
    try { ctx.ExecuteByID(id - CTX_BASE); } catch (e9) { }
    repaint();
    return true;
  }

  if (id === 801) {
    if (rightMode === 'try') playTryPath(path, pl);
    else playRightPath(path, pl);
  }
  else if (id === 803) deleteTryRow(ri);
  else if (id === 810) addCachedMusicToList();
  else if (id === 811) openRadioFileDialog();
  else if (id === 805) toggleCacheView();
  else if (id === 809) locatePlayingInRight();
  else if (id === 808) {
    var cd0 = '';
    try { cd0 = String(cacheDir() || ''); } catch (e8) { cd0 = ''; }
    if (!cd0) setStatus('缓存目录还没确定，先在「音源」页选目录', true);
    else if (openDirWithShell(cd0)) setStatus('已打开缓存文件夹：' + cd0);
    else setStatus('打不开目录：' + cd0, true);
  }
  else if (id === 806) {
    rightInvalidate();
    rightEnsure();
    repaint();
    setStatus('已刷新：' + rightListName(rightMode) + '（' + rightTotal + '）');
  }
  return true;
}

function rightEnsure() {
  try { migrateOldPlaylist(); } catch (eMG) {}
  var pl = rightTargetPlaylist(true);

  var sig = rightMode + '|' + ((pl < 0) ? 'none' : (pl + '|' + lxItemCount(pl)));
  if (rightHandles && sig === rightSig) return;

  rightSig = sig;
  rightHandles = [];
  rightPaths = [];
  rightTotal = 0;
  CVR_PATH_TR = Object.create(null);
  CVR_ATTACHED = Object.create(null);
  if (pl < 0) return;

  var list = null;
  try { list = plman.GetPlaylistItems(pl); } catch (e1) { list = null; }

  if (list) {
    try {
      var arr = (typeof list.Convert === 'function') ? list.Convert() : null;
      if (arr && typeof arr.length === 'number' && arr.length > 0) {
        for (var a = 0; a < arr.length; a++) {
          rightHandles.push(arr[a]);
          rightPaths.push(lxPathOfHandle(arr[a]));
        }
      }
    } catch (e2) { }

    if (!rightHandles.length) {
      try {
        var cnt = 0;
        try { cnt = Number(list.Count); } catch (e3) { cnt = 0; }
        if (!(cnt > 0)) { try { cnt = Number(list.Count()); } catch (e4) { cnt = 0; } }
        for (var i = 0; i < cnt; i++) {
          var h = null;
          try { h = list.Item(i); } catch (e5) { h = null; }
          if (!h) { try { h = list.get_Item(i); } catch (e6) { h = null; } }
          rightHandles.push(h);
          rightPaths.push(lxPathOfHandle(h));
        }
      } catch (e7) { }
    }

    if (!rightHandles.length) {
      var ps = [];
      try { ps = lxPlaylistPaths(pl); } catch (e8) { ps = []; }
      for (var k = 0; k < ps.length; k++) {
        var hk = null;
        try { hk = plman.GetPlaylistItemHandle(pl, k); } catch (e9) { hk = null; }
        rightHandles.push(hk);
        rightPaths.push(ps[k]);
      }
    }
  }

  rightTotal = rightHandles.length;
  if (rightMode === 'radio' && rightTotal > 0) {
    try { radioAttachLogosToList(pl); } catch (eRL0) {}
  }
  var visR = 1;
  try {
    if (L.right && L.right.w > 0 && L.rightListH > 0) visR = rightVisRows();
  } catch (eVis) { visR = 1; }
  var maxOff = Math.max(0, rightTotal - visR);
  if (rightScroll > maxOff) rightScroll = maxOff;
  rebuildPlLen();
  try {
    setTimeout(function () {
      if (sig !== rightSig) return;
      try { cvrWarmPlaylist(pl, 20); } catch (eW2) {}
    }, 0);
  } catch (eWarm) {}
}

function rightInvalidate() {
  rightSig = '';
  rightHandles = null;
  rightPaths = null;
  rightCoverCacheClear();
  CVR_ATTACHED = Object.create(null);
  CVR_PATH_TR = Object.create(null);
  rightTotal = 0;
}

function rightPlayingRow() {
  var pl = rightTargetPlaylist(false);

  var loc = null;
  try { loc = plman.GetPlayingItemLocation(); } catch (e1) { loc = null; }
  if (loc && loc.IsValid && pl >= 0 && Number(loc.PlaylistIndex) === pl) {
    return Number(loc.PlaylistItemIndex);
  }

  var pp = '';
  try { pp = String(fb.GetNowPlaying().Path || '').toLowerCase(); } catch (e2) { pp = ''; }
  if (!pp) return -1;
  if (!rightPaths) return -1;
  var n = Math.min(rightTotal, rightPaths.length);
  for (var i = 0; i < n; i++) {
    if (String(rightPaths[i] || '').toLowerCase() === pp) return i;
  }
  return -1;
}

function drawRowProgress(gr, x, y, w, h) {
  var len = 0, cur = 0;
  try { len = Number(fb.PlaybackLength) || 0; } catch (e0) { len = 0; }
  if (!(len > 0)) return;
  try { cur = Number(fb.PlaybackTime) || 0; } catch (e1) { cur = 0; }

  var ratio = clamp(cur / len, 0, 1);
  if (!(ratio > 0)) return;

  var dark = luminanceOf(C.bg) < 0.5;
  var pb = dark ? A(0xFFFFFF, 45) : A(0x000000, 70);
  var pbOn = dark ? A(0xFFFFFF, 20) : A(0xFFFFFF, 60);
  var pbOff = dark ? A(0x000000, 0) : A(0xFFFFFF, 0);
  var pbSh = dark ? A(0x000000, 15) : A(0x000000, 5);

  var gsz = Math.min(13, Math.max(5, Math.round(w * 0.05)));
  var fw = gsz + Math.round((w - gsz) * ratio);
  if (fw > w) fw = w;
  if (fw < 1) return;

  var gw = Math.min(gsz, fw);

  gr.FillGradRect(x, y, gw, 1, 0, pbOff, pb, 1.0);
  if (fw > gsz) gr.FillSolidRect(x + gsz, y, fw - gsz, 1, pb);
  gr.FillGradRect(x, y + h - 1, gw, 1, 0, pbOff, pb, 1.0);
  if (fw > gsz) gr.FillSolidRect(x + gsz, y + h - 1, fw - gsz, 1, pb);

  gr.FillGradRect(x, y + 1, gw, h - 2, 0, pbOff, pbOn, 1.0);
  if (fw > gsz) gr.FillSolidRect(x + gsz, y + 1, fw - gsz, h - 2, pbOn);

  if (fw > 2 && fw < w - 3) {
    gr.FillSolidRect(x + fw - 1, y + 1, 1, h - 2, pb);
    gr.FillSolidRect(x + fw, y + 1, 2, h - 2, pbSh);
  } else if (fw > 2) {
    gr.FillSolidRect(x + fw - 1, y + 1, 1, h - 2, pb);
  }
}

var PROG_TIMER = 0;

function ensureProgressTimer() {
  if (PROG_TIMER) return;
  PROG_TIMER = setInterval(function () {
    var playing = false;
    try { playing = !!fb.IsPlaying && !fb.IsPaused; } catch (e0) { playing = false; }
    if (!playing) { stopProgressTimer(); return; }
    rightNpFrame ^= 1;
    var rc = rightPlayingRowRect();
    if (!rc) return;
    var s = UI_S;
    try {
      window.RepaintRect(Math.round(rc.x * s), Math.round(rc.y * s),
                         Math.max(1, Math.round(rc.w * s)), Math.max(1, Math.round(rc.h * s)));
    } catch (eR) {
      repaint();
    }
  }, 800);
}
function stopProgressTimer() {
  if (PROG_TIMER) { clearInterval(PROG_TIMER); PROG_TIMER = 0; }
}
function on_visibility_changed(is_visible) {
  try {
    if (!is_visible) { stopProgressTimer(); return; }
    var playing = false;
    try { playing = !!fb.IsPlaying && !fb.IsPaused; } catch (ePVP) { playing = false; }
    if (playing) ensureProgressTimer();
    repaint();
  } catch (eVisCh) { }
}

function rightRowAt(i) {
  var h = rightHandles && rightHandles[i];
  var p = (rightPaths && rightPaths[i]) || '';
  if (!p && h) {
    try { p = lxPathOfHandle(h); } catch (eP0) { p = ''; }
  }
  if (!h && !p) return { a: '', t: '', d: '', al: '' };
  if (!tfRArtist) tfRArtist = fb.TitleFormat('%artist%');
  if (!tfRTitle) tfRTitle = fb.TitleFormat('%title%');
  if (!tfRLen) tfRLen = fb.TitleFormat('%length%');
  if (!tfRAlbum) tfRAlbum = fb.TitleFormat('%album%');

  var bn = '';
  try { bn = lxBaseOfPath(p); } catch (eB0) { bn = ''; }
  var rawBase = '';
  try { rawBase = baseName(String(p).replace(/[?#].*$/, '')); } catch (eB1) { rawBase = ''; }

  var a = '', t = '', d = '', al = '';
  try {
    var info = lxInfoOf(h);
    if (info) {
      a = String(info.artist || '');
      t = String(info.title || '');
      al = String(info.album || '');
    }
  } catch (e1) { }
  if (!a) { try { a = String(tfRArtist.EvalWithMetadb(h) || ''); } catch (e2) { a = ''; } }
  if (!t) { try { t = String(tfRTitle.EvalWithMetadb(h) || ''); } catch (e3) { t = ''; } }
  if (!al) { try { al = String(tfRAlbum.EvalWithMetadb(h) || ''); } catch (e4) { al = ''; } }
  try { d = String(tfRLen.EvalWithMetadb(h) || ''); } catch (e5) { d = ''; }
  if (d === '0:00' || d === '?') d = '';

  if (!d) {
    try {
      var lc0 = String(p).toLowerCase();
      d = PL_LEN[lc0] || PL_LEN['n:' + String(baseName(p) || '').toLowerCase()] || '';
    } catch (e4a) { d = ''; }
  }

  if (!d) {
    var hv = 0;
    try {
      var lv = h && h.Length;
      hv = Number(lv);
      if (!(hv > 0) && typeof lv === 'string' && /^\d+:\d\d$/.test(lv)) { d = lv; hv = 0; }
    } catch (e4b) { hv = 0; }
    if (!d && hv > 0) d = durText(hv);

    if (!d) {
      var psec = durProbe(p);
      if (psec > 0) d = durText(psec);
    }
  }

  if (/^https?:\/\//i.test(p)) {
    try {
      var rec = lxUrlMapLookup(p);
      if (rec && rec.tr) {
        if (!a || /^https?:\/\//i.test(a)) a = String(rec.tr.artist || '');
        if (!al) al = String(rec.tr.album || '');
        var badT = !t || t === p || /^https?:\/\//i.test(t) ||
                   (rawBase && t === rawBase) || (bn && t === bn) ||
                   /^\S+\.(mp3|flac|m4a|aac|ogg|opus|wav|wma|ape)$/i.test(t);
        if (badT) t = String(rec.tr.title || '');
      }
    } catch (eU) { }
    if (!t || /^https?:\/\//i.test(t)) t = (rightMode === 'radio') ? '网络电台' : ((rightMode === 'playing') ? '在线曲目' : '在线直链');
  }

  if (rightMode === 'cache' && bn) {
    var m2 = /^(.+?)\s+-\s+(.+)$/.exec(bn);
    if (m2) {
      if (!a) a = m2[1];
      if (!t || t === bn) t = m2[2];
    }
  }

  if (!t) t = bn || '(未知曲目)';
  return { a: a, t: t, d: d, al: al, h: h };
}

function cvrFileForHandle(handle) {
  var p = '';
  try { p = String(handle && handle.Path || '').toLowerCase(); } catch (e) { p = ''; }
  if (!p) return '';
  var tr = CVR_PATH_TR[p];
  if (!tr) return '';
  return cvrLookup(tr);
}

function rightCoverThumb(handle, titleOverride) {
  var key = handleKey(handle);
  if (!key) return null;
  var cacheKey = key + (titleOverride ? '|r' : '');
  if (Object.prototype.hasOwnProperty.call(rightCoverCache, cacheKey)) return rightCoverCache[cacheKey];
  var art = null;
  if (titleOverride) {
    var logo = '';
    try { logo = radioLogoForTitle(titleOverride); } catch (eL0) { logo = ''; }
    if (logo) { try { art = loadImageFile(logo); } catch (eL1) { art = null; } }
  }
  if (!art) {
    try { art = albumArtOf(handle); } catch (eA) { art = null; }
  }
  if (!art) {
    var f = '';
    try { f = cvrFileForHandle(handle); } catch (eF) { f = ''; }
    if (f) { try { art = loadImageFile(f); } catch (eG) { art = null; } }
  }
  var thumb = null;
  if (art) {
    try { thumb = art.Resize(RIGHT_COVER, RIGHT_COVER, 2); } catch (eR) { thumb = null; }
    try { art.Dispose(); } catch (eD) {}
  }
  rightCoverCache[cacheKey] = thumb;
  return thumb;
}

function rightCoverCacheClear() {
  for (var k in rightCoverCache) {
    if (Object.prototype.hasOwnProperty.call(rightCoverCache, k)) disposeObj(rightCoverCache[k]);
  }
  rightCoverCache = Object.create(null);
}

var DUR_CACHE = {};
var DUR_CACHE_COUNT = 0;
var DUR_MAX_CACHE = 20000;

var DUR_SR = {
  3: [44100, 48000, 32000],
  2: [22050, 24000, 16000],
  0: [11025, 12000, 8000]
};
var DUR_BR_M1 = [
  [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448],
  [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384],
  [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]
];
var DUR_BR_M2 = [
  [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256],
  [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160],
  [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]
];

var DUR_SEEK_OK = true;

function durRead(path, pos, n) {
  var rd = null;
  try { rd = utils.OpenBinaryReader(path); } catch (e) { rd = null; }
  if (!rd) return null;
  var buf = new Uint8Array(n);
  var got = 0;
  try {
    if (pos > 0) {
      if (DUR_SEEK_OK) { try { rd.Seek(pos, 0); } catch (e0) { DUR_SEEK_OK = false; } }
    }
    got = Number(rd.Read(buf, 0, n)) || 0;
  } catch (e1) { got = 0; }
  try { rd.Close(); } catch (e2) { }
  if (!got) return null;
  return got >= n ? buf : buf.subarray(0, got);
}

function durFlac(b) {
  if (b.length < 8 + 18) return 0;
  var type = b[4] & 0x7F;
  if (type !== 0) return 0;
  var d = 8;
  var rate = (b[d + 10] << 12) | (b[d + 11] << 4) | (b[d + 12] >> 4);
  var total = (b[d + 13] & 0x0F) * 4294967296 +
              b[d + 14] * 16777216 + b[d + 15] * 65536 + b[d + 16] * 256 + b[d + 17];
  if (!rate || !total) return 0;
  return total / rate;
}

function durWav(b) {
  var byteRate = 0, dataSize = 0, p = 12;
  while (p + 8 <= b.length) {
    var id = String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3]);
    var sz = b[p + 4] + (b[p + 5] << 8) + (b[p + 6] << 16) + b[p + 7] * 16777216;
    if (id === 'fmt ' && p + 19 < b.length) {
      byteRate = b[p + 16] + (b[p + 17] << 8) + (b[p + 18] << 16) + b[p + 19] * 16777216;
    } else if (id === 'data') {
      dataSize = sz;
      break;
    }
    if (!(sz > 0)) break;
    p += 8 + sz + (sz & 1);
  }
  if (!byteRate || !dataSize) return 0;
  return dataSize / byteRate;
}

function durApe(b) {
  if (b.length < 56) return 0;
  var blocksPerFrame = b[36] + (b[37] << 8) + (b[38] << 16) + b[39] * 16777216;
  var finalFrame = b[40] + (b[41] << 8) + (b[42] << 16) + b[43] * 16777216;
  var totalFrames = b[44] + (b[45] << 8) + (b[46] << 16) + b[47] * 16777216;
  var rate = b[52] + (b[53] << 8) + (b[54] << 16) + b[55] * 16777216;
  if (!rate || !totalFrames || !blocksPerFrame) return 0;
  var samples = (totalFrames - 1) * blocksPerFrame + finalFrame;
  if (!(samples > 0)) return 0;
  return samples / rate;
}

function mp4MvhdAt(b, start, end, depth) {
  if (depth > 4) return -1;
  var i = start;
  while (i + 8 <= end) {
    var sz = b[i] * 16777216 + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
    var type = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
    var body = i + 8;
    if (sz === 1) {
      sz = b[i + 8] * 16777216 + (b[i + 9] << 16) + (b[i + 10] << 8) + b[i + 11];
      body = i + 16;
    } else if (sz === 0) {
      sz = end - i;
    }
    if (sz < 8) return -1;
    if (type === 'mvhd') return body;
    if (type === 'moov' || type === 'trak' || type === 'mdia') {
      var r = mp4MvhdAt(b, body, Math.min(end, i + sz), depth + 1);
      if (r >= 0) return r;
    }
    i += sz;
  }
  return -1;
}

function durMp4(b) {
  var at = mp4MvhdAt(b, 0, b.length, 0);
  if (at < 0 || at + 20 >= b.length) return 0;
  var ver = b[at];
  if (ver === 1) {
    if (at + 32 >= b.length) return 0;
    var ts1 = b[at + 20] * 16777216 + (b[at + 21] << 16) + (b[at + 22] << 8) + b[at + 23];
    var du1 = b[at + 28] * 16777216 + (b[at + 29] << 16) + (b[at + 30] << 8) + b[at + 31];
    if (!ts1) return 0;
    return du1 / ts1;
  }
  var ts = b[at + 12] * 16777216 + (b[at + 13] << 16) + (b[at + 14] << 8) + b[at + 15];
  var du = b[at + 16] * 16777216 + (b[at + 17] << 16) + (b[at + 18] << 8) + b[at + 19];
  if (!ts) return 0;
  return du / ts;
}

function durMp3(b, size) {
  var i = 0;
  if (b.length > 10 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
    var tag = (b[6] & 0x7F) * 2097152 + (b[7] & 0x7F) * 16384 + (b[8] & 0x7F) * 128 + (b[9] & 0x7F);
    i = 10 + tag;
  }

  var rate = 0, br = 0, layer = 0, ver = 0, at = -1;
  for (; i < b.length - 4; i++) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) continue;
    var v = (b[i + 1] >> 3) & 0x03;
    var l = (b[i + 1] >> 1) & 0x03;
    var bi = (b[i + 2] >> 4) & 0x0F;
    var si = (b[i + 2] >> 2) & 0x03;
    if (v === 1 || l === 0 || bi === 0 || bi === 15 || si === 3) continue;
    var rt = DUR_SR[v] && DUR_SR[v][si];
    var bt = (v === 3 ? DUR_BR_M1 : DUR_BR_M2)[3 - l] && (v === 3 ? DUR_BR_M1 : DUR_BR_M2)[3 - l][bi];
    if (!rt || !bt) continue;
    rate = rt; br = bt; layer = l; ver = v; at = i;
    break;
  }
  if (at < 0 || !rate) return 0;

  var lim = Math.min(at + 64, b.length - 12);
  for (var k = at + 4; k < lim; k++) {
    var isX = (b[k] === 0x58 && b[k + 1] === 0x69 && b[k + 2] === 0x6E && b[k + 3] === 0x67);
    var isI = (b[k] === 0x49 && b[k + 1] === 0x6E && b[k + 2] === 0x66 && b[k + 3] === 0x6F);
    if (!isX && !isI) continue;
    var flags = b[k + 4] * 16777216 + (b[k + 5] << 16) + (b[k + 6] << 8) + b[k + 7];
    if (!(flags & 0x01)) break;
    var frames = b[k + 8] * 16777216 + (b[k + 9] << 16) + (b[k + 10] << 8) + b[k + 11];
    if (!frames) break;
    var spf = (layer === 3) ? 384 : ((layer === 2) ? 1152 : (ver === 3 ? 1152 : 576));
    return frames * spf / rate;
  }

  if (size > at && br > 0) return (size - at) * 8 / (br * 1000);
  return 0;
}

var DUR_QUEUE = [];
var DUR_QUEUED = Object.create(null);
var DUR_TIMER = 0;
var DUR_REPAINT_TIMER = 0;
var DUR_PROBE_DELAY = 20;

function durCachePut(key, sec) {
  if (DUR_CACHE[key] === undefined) DUR_CACHE_COUNT++;
  DUR_CACHE[key] = sec;
  if (DUR_CACHE_COUNT > DUR_MAX_CACHE) {
    var keys = Object.keys(DUR_CACHE);
    var drop = keys.length - Math.floor(DUR_MAX_CACHE * 0.8);
    for (var i = 0; i < drop; i++) {
      if (DUR_CACHE[keys[i]] !== undefined) {
        delete DUR_CACHE[keys[i]];
        DUR_CACHE_COUNT--;
      }
    }
  }
}

function durProbeStop() {
  if (DUR_TIMER) { clearTimeout(DUR_TIMER); DUR_TIMER = 0; }
  if (DUR_REPAINT_TIMER) { clearTimeout(DUR_REPAINT_TIMER); DUR_REPAINT_TIMER = 0; }
  DUR_QUEUE = [];
  DUR_QUEUED = Object.create(null);
}

function resetDurCache() {
  durProbeStop();
  DUR_CACHE = {};
  DUR_CACHE_COUNT = 0;
}

function durProbeRepaint() {
  if (DUR_REPAINT_TIMER) return;
  DUR_REPAINT_TIMER = setTimeout(function () {
    DUR_REPAINT_TIMER = 0;
    try {
      var r = L.right;
      if (overlay || !r || r.w <= 0 || r.h <= 0) return;
      var s = UI_S;
      window.RepaintRect(Math.round(r.x * s), Math.round(r.y * s),
                         Math.max(1, Math.round(r.w * s)), Math.max(1, Math.round(r.h * s)));
    } catch (e) {
      repaint();
    }
  }, 120);
}

function durProbeSchedule(key, path) {
  if (DUR_QUEUED[key]) return;
  DUR_QUEUED[key] = 1;
  DUR_QUEUE.push({ k: key, p: path });
  if (!DUR_TIMER) DUR_TIMER = setTimeout(durProbeWorker, DUR_PROBE_DELAY);
}

function durProbeWorker() {
  DUR_TIMER = 0;
  var job = DUR_QUEUE.shift();
  if (job) {
    delete DUR_QUEUED[job.k];
    if (DUR_CACHE[job.k] === undefined) {
      durCachePut(job.k, durProbeRead(job.p));
      durProbeRepaint();
    }
  }
  if (DUR_QUEUE.length) DUR_TIMER = setTimeout(durProbeWorker, DUR_PROBE_DELAY);
}

function durProbeRead(p) {
  var sec = 0;
  try {
    var size = Number(utils.GetFileSize(p)) || 0;

    var pos = 0;
    var head = durRead(p, 0, 16);
    if (head && head.length >= 10 &&
        head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) {
      var tag = (head[6] & 0x7F) * 2097152 + (head[7] & 0x7F) * 16384 +
                (head[8] & 0x7F) * 128 + (head[9] & 0x7F);
      pos = 10 + tag;
    }

    var base = pos;
    var b = durRead(p, pos, 128 * 1024);

    if (b && b.length > 10 &&
        b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) {
      var tag2 = (b[6] & 0x7F) * 2097152 + (b[7] & 0x7F) * 16384 +
                 (b[8] & 0x7F) * 128 + (b[9] & 0x7F);
      if (10 + tag2 < 6 * 1024 * 1024) {
        var big = durRead(p, 0, 10 + tag2 + 256 * 1024);
        if (big && big.length > b.length) { b = big; base = 0; }
      }
    }

    if (b && b.length > 12) {
      if (b[0] === 0x66 && b[1] === 0x4C && b[2] === 0x61 && b[3] === 0x43) sec = durFlac(b);
      else if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
               b[8] === 0x57 && b[9] === 0x41 && b[10] === 0x56 && b[11] === 0x45) sec = durWav(b);
      else if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70) {
        sec = durMp4(b);
        if (!(sec > 0) && size > 256 * 1024) {
          var tail = durRead(p, Math.max(0, size - 512 * 1024), 512 * 1024);
          if (tail) sec = durMp4(tail);
        }
      }
      else if (b[0] === 0x4D && b[1] === 0x41 && b[2] === 0x43 && b[3] === 0x20) sec = durApe(b);
      else sec = durMp3(b, size - base);
    }
  } catch (e) { sec = 0; }

  if (!(sec > 0) || !isFinite(sec)) sec = 0;
  return sec;
}

function durProbe(path) {
  var p = String(path || '');
  if (!p) return 0;
  if (/^https?:/i.test(p)) return 0;
  var key = p.toLowerCase();
  if (DUR_CACHE[key] !== undefined) return DUR_CACHE[key];
  durProbeSchedule(key, p);
  return 0;
}

function rightRowLabel(n) {
  if (n <= 99) {
    return (n < 10 ? '00' : '0') + n;
  }
  var k = n - 100;
  var gi = Math.floor(k / 100);
  if (gi > 25) return String(n);
  var rem = k % 100;
  return String.fromCharCode(65 + gi) + (rem < 10 ? '0' : '') + rem;
}

function rightNumWidth(gr) {
  var w = 0;
  try { if (gr && typeof gr.CalcTextWidth === 'function') w = gr.CalcTextWidth('A00', F.rowSub); } catch (eNW) { w = 0; }
  if (!(w > 0)) w = Math.round(FONT_BASE * 1.7);
  return Math.ceil(w);
}

function rightCols(gr) {
  var r = L.right;
  var pad = 8, gap = 3, wNum = rightNumWidth(gr), wCover = RIGHT_COVER;
  var w = Math.max(20, r.w - pad * 2);
  var wDur = Math.max(30, Math.min(44, Math.round(w * 0.19)));
  var numX = r.x + pad;
  var coverX = numX + wNum + gap;
  var xTitle = coverX + wCover + gap;
  var titleOff = xTitle - (r.x + pad);
  return {
    num:   { x: numX, w: wNum },
    cover: { x: coverX, w: wCover },
    title: { x: xTitle, w: Math.max(16, w - titleOff - wDur - gap) },
    dur:   { x: r.x + pad + w - wDur, w: wDur },
    meta:  { x: xTitle, w: Math.max(16, w - titleOff) }
  };
}

function rightVisRows() {
  return Math.max(1, Math.floor(L.rightListH / RIGHT_ROW_H));
}

function rightPlayingRowRect() {
  if (!L.right || L.right.w <= 0 || rightCollapsed || !rightTotal) return null;
  var row = rightPlayingRow();
  if (row < 0) return null;
  var vis = rightVisRows();
  if (row < rightScroll || row >= rightScroll + vis) return null;
  var y = L.rightListY + (row - rightScroll) * RIGHT_ROW_H;
  var h = Math.min(RIGHT_ROW_H, L.rightListY + L.rightListH - y);
  if (h <= 0) return null;
  return { x: L.right.x, y: y, w: L.right.w, h: h };
}

var rightFlashRow = -1;
var rightFlashAt = 0;
var rightFlashTimer = 0;

function flashRightRow(row) {
  rightFlashRow = row;
  rightFlashAt = Date.now();
  if (rightFlashTimer) { clearTimeout(rightFlashTimer); rightFlashTimer = 0; }
  rightFlashTimer = setTimeout(function () {
    rightFlashTimer = 0;
    rightFlashRow = -1;
    rightFlashAt = 0;
    repaint();
  }, 1200);
  repaint();
}

function rightPlayingMode() {
  try {
    var loc = plman.GetPlayingItemLocation();
    if (loc && loc.IsValid) {
      var li = Number(loc.PlaylistIndex);
      if (li === playlistIndexByName(PLAYLIST_TRY, false)) return 'try';
      if (li === playlistIndexByName(PLAYLIST_NAME, false)) return 'cache';
      if (li === radioPlaylistIndex(false)) return 'radio';
      if (li >= 0) return 'playing';
    }
  } catch (eRPM) {}
  return '';
}

function footerRightSingleClick() {
  if (!L.right || rightCollapsed) return;
  var want = rightPlayingMode();
  if (!want) {
    setStatus('没有正在播放的曲目', true);
    repaint();
    return;
  }
  if (want !== rightMode) setRightMode(want);
  else { rightEnsure(); clampScroll(); repaint(); }
  var extra = (rightMode === 'try') ? ('（上限 ' + TRY_LIST_MAX + ' 首）')
            : (rightMode === 'playing' ? '（当前播放）' : '');
  setStatus('右侧列表：' + rightListName(rightMode) + '（' + rightTotal + ' 首）' + extra);
}

function locatePlayingInRight() {
  if (!(W >= RIGHT_MIN_W)) {
    setStatus('右侧播放列表没显示（面板宽于 ' + RIGHT_MIN_W + ' 才展开），拉宽面板再点', true);
    return;
  }
  if (rightCollapsed) {
    rightCollapsed = false;
    try { setP('lx.rightCollapsed', 0); } catch (e0) {}
    computeLayout();
    clampScroll();
  }
  var want = rightPlayingMode() || rightMode;
  if (want !== rightMode) setRightMode(want);
  rightEnsure();

  var vis = rightVisRows();
  var row = rightPlayingRow();
  if (row < 0 || row >= rightTotal) {
    var why = '没有正在播放的曲目';
    try {
      var loc = plman.GetPlayingItemLocation();
      var cur = rightTargetPlaylist(false);
      if (loc && loc.IsValid && Number(loc.PlaylistIndex) !== cur) {
        why = '正在播放的曲目不在「' + rightListName(rightMode) + '」里（在另一个播放列表）';
      }
    } catch (e1) {}
    setStatus(why, true);
    repaint();
    return;
  }

  rightScroll = clamp(row - Math.floor((vis - 1) / 2), 0, Math.max(0, rightTotal - vis));
  flashRightRow(row);
  var title = '';
  try { title = String(fb.GetNowPlaying().Title || ''); } catch (e2) { title = ''; }
  setStatus('已定位到正在播放：' + (title || ('第 ' + (row + 1) + ' 首')));
}

function rightRowAtY(y, x) {
  if (!L.right || !L.rightListH) return -1;
  if (x !== undefined && (x < L.right.x || x >= L.right.x + L.right.w)) return -1;
  if (y < L.rightListY || y >= L.rightListY + L.rightListH) return -1;
  var i = rightScroll + Math.floor((y - L.rightListY) / RIGHT_ROW_H);
  return (i >= 0 && i < rightTotal) ? i : -1;
}

function cancelRightTabAnim() {
  if (rightTabAnimTimer) { clearTimeout(rightTabAnimTimer); rightTabAnimTimer = 0; }
  rightTabAnim = null;
}

function rightTabAnimTick() {
  rightTabAnimTimer = 0;
  if (!rightTabAnim) return;
  if (!L.right || L.right.w <= 0 || rightCollapsed) { rightTabAnim = null; return; }
  if (Date.now() - rightTabAnim.start >= rightTabAnim.dur) {
    rightTabAnim = null;
    repaint();
    return;
  }
  repaint();
  rightTabAnimTimer = setTimeout(rightTabAnimTick, 16);
}

function rightModePillRect(gr, b) {
  var tw = 0;
  try { tw = textWidthOf(gr, b.label, F.small); } catch (eTW) { tw = 0; }
  var pw = Math.min(b.w - 2, Math.max(12, Math.round(tw) + 16));
  var px = b.x + Math.round((b.w - pw) / 2);
  return { x: px, y: b.y, w: pw, h: b.h };
}

function drawRightModeBtns(gr) {
  var list = rightModeBtns();
  var active = null;
  var i;
  for (i = 0; i < list.length; i++) if (list[i].mode === rightMode) active = list[i];
  if (!active) {
    cancelRightTabAnim();
    rightTabLast = { mode: '', x: 0, y: 0, w: 0, h: 0 };
    return;
  }
  var tp = rightModePillRect(gr, active);
  var now = Date.now();
  var anim = rightTabAnim;
  if (rightTabLast.mode && rightTabLast.mode !== rightMode) {
    rightTabAnim = {
      from: { x: rightTabLast.x, y: rightTabLast.y, w: rightTabLast.w, h: rightTabLast.h },
      to: { x: tp.x, y: tp.y, w: tp.w, h: tp.h },
      mode: rightMode,
      start: now,
      dur: 200
    };
    if (rightTabAnimTimer) { clearTimeout(rightTabAnimTimer); rightTabAnimTimer = 0; }
    rightTabAnimTimer = setTimeout(rightTabAnimTick, 16);
  } else if (anim && anim.mode === rightMode) {
    var moved = Math.abs(tp.x - anim.to.x) > 0.5 || Math.abs(tp.y - anim.to.y) > 0.5 ||
                Math.abs(tp.w - anim.to.w) > 0.5 || Math.abs(tp.h - anim.to.h) > 0.5;
    if (moved) {
      cancelRightTabAnim();
    } else {
      anim.to.x = tp.x; anim.to.y = tp.y; anim.to.w = tp.w; anim.to.h = tp.h;
    }
  }
  var pill = tp;
  if (rightTabAnim && rightTabAnim.mode === rightMode) {
    var k = clamp((now - rightTabAnim.start) / rightTabAnim.dur, 0, 1);
    if (k >= 1) {
      rightTabAnim = null;
      pill = tp;
    } else {
      var e = 1 - Math.pow(1 - k, 3);
      var f = rightTabAnim.from, to = rightTabAnim.to;
      pill = {
        x: f.x + (to.x - f.x) * e,
        y: f.y + (to.y - f.y) * e,
        w: f.w + (to.w - f.w) * e,
        h: f.h + (to.h - f.h) * e
      };
    }
  }
  rightTabLast = { mode: rightMode, x: pill.x, y: pill.y, w: pill.w, h: pill.h };

  gr.FillRoundRect(Math.round(pill.x), Math.round(pill.y), Math.round(pill.w), Math.round(pill.h),
                   TAB_SEG_ARC, TAB_SEG_ARC, A(C.accent, 40));
  for (i = 0; i < list.length; i++) {
    var b = list[i];
    var activeBtn = (rightMode === b.mode);
    var hot = (rightTabHot === b.mode);
    var col = activeBtn ? C.accent : (hot ? C.accent : C.text);
    ctrText(gr, b.label, F.small, col, b);
  }
}

function drawRightPanel(gr) {
  if (!L.right || L.right.w <= 0) {
    cancelRightTabAnim();
    rightTabLast = { mode: '', x: 0, y: 0, w: 0, h: 0 };
    return;
  }

  var r = L.right;
  rightEnsure();
  drawRightModeBtns(gr);

  var c = rightCols(gr);
  var vis = rightVisRows();
  var end = Math.min(rightTotal, rightScroll + vis + 1);
  var playRow = rightPlayingRow();
  var lineH = Math.max(14, Math.min(24, Math.round((FONT_BASE || 12) * 1.35)));
  var padY = Math.max(2, Math.round((RIGHT_ROW_H - lineH * 2) / 3));
  var metaGap = Math.max(0, Math.round(lineH * 0.2));
  var listBottom = L.rightListY + L.rightListH;

  for (var i = rightScroll; i < end; i++) {
    var ry = L.rightListY + (i - rightScroll) * RIGHT_ROW_H;
    if (ry + RIGHT_ROW_H > listBottom + 1) break;
    var on = (i === rightSel);
    var hot = (i === rightHoverRow);

    if (altRows && i % 2 === 0) gr.FillSolidRect(r.x, ry, r.w, RIGHT_ROW_H, altRowColour());
    if (on) drawSelFrame(gr, r.x + 2, ry, r.w - 4, RIGHT_ROW_H, C.accent);

    if (i === rightFlashRow) {
      gr.FillSolidRect(r.x, ry, r.w, RIGHT_ROW_H, A(C.accent, 40));
      gr.FillSolidRect(r.x, ry, 3, RIGHT_ROW_H, A(C.accent, 215));
    }

    if (i === playRow) drawRowProgress(gr, r.x, ry, r.w, RIGHT_ROW_H);

    var row = rightRowAt(i);
    var y1 = ry + padY;
    var y2 = y1 + lineH + metaGap;
    var meta = row.a || '';
    if (row.al) meta += (meta ? ' · ' : '') + row.al;

    var cov = c.cover;
    var covSize = Math.min(RIGHT_COVER, RIGHT_ROW_H);
    var covY = ry + Math.max(0, Math.round((RIGHT_ROW_H - covSize) / 2));
    var covImg = rightCoverThumb(row.h, rightMode === 'radio' ? row.t : '');
    if (covImg) {
      try { gr.DrawImage(covImg, cov.x, covY, covSize, covSize, 0, 0, covImg.Width, covImg.Height, 0, 255); } catch (eCov) {}
    } else {
      gr.DrawText(RIGHT_COVER_GLYPH, F.mdl2, C.dim,
                     cov.x, covY, cov.w, covSize, FLAG_CENTER);
    }

    if (i === playRow) {
      var npHalf = Math.round(RIGHT_ROW_H / 2);
      gr.DrawText(rightRowLabel(i + 1), F.rowSub, C.dim,
                     c.num.x, ry, c.num.w, npHalf, FLAG_LEFT);
      gr.DrawText(rightNpFrame ? RIGHT_NP_GLYPH1 : RIGHT_NP_GLYPH0, F.mdl2, C.accent,
                     c.num.x, ry + npHalf, c.num.w, RIGHT_ROW_H - npHalf, FLAG_CENTER);
    } else {
      gr.DrawText(rightRowLabel(i + 1), F.rowSub, C.dim,
                     c.num.x, ry, c.num.w, RIGHT_ROW_H, FLAG_LEFT);
    }
    gr.DrawText(row.t, F.normal, on ? C.accent : C.text,
                   c.title.x, y1, c.title.w, lineH, FLAG_LEFT);
    gr.DrawText(row.d, F.rowSub, C.dim,
                   c.dur.x, y1, c.dur.w, lineH, FLAG_RIGHT);
    gr.DrawText(meta, F.rowSub, C.dim,
                   c.meta.x, y2, c.meta.w, lineH, FLAG_LEFT);
  }

  if (!rightTotal && !radioDragHot) {
    var emptyTxt = (rightMode === 'radio') ? '将 .fpl 文件拖到此处导入' : '（空列表）';
    gr.DrawText(emptyTxt, F.small, C.dim, r.x + 10, L.rightListY,
                   r.w - 20, RIGHT_ROW_H, FLAG_LEFT);
  }

  drawScrollbar(gr, 'right', r.x + r.w - 4, L.rightListY, L.rightListH,
                rightTotal, vis, rightScroll);

  if (radioDragHot) {
    gr.FillSolidRect(r.x, r.y, r.w, r.h, A(C.accent, 18));
    gr.DrawRoundRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 6, 6, 2, A(C.accent, 200));
    ctrText(gr, '松开导入网络电台', F.normal, C.accent,
            { x: r.x + 8, y: L.rightListY, w: r.w - 16, h: Math.min(40, Math.max(20, L.rightListH)) });
  }
}

function drawBoardList(gr) {
  if (!L.board || L.board.w <= 0) return;
  var bh1 = Math.min(24, Math.max(20, FONT_BASE + 4));
  gr.DrawText('榜单', F.small, C.dim, L.board.x + 10, L.board.y + 2,
                 Math.max(30, L.board.w - 20), bh1, FLAG_LEFT);

  var vis = visBoardRows();
  var rh = boardRowH();
  for (var i = boardScroll; i < boards.length && i < boardScroll + vis; i++) {
    var ry = L.boardListY + (i - boardScroll) * rh;
    var on = i === boardIndex;
    var hot = i === hoverRow && hoverKind === 'board';
    if (altRows && i % 2 === 0) gr.FillSolidRect(L.board.x, ry, L.board.w, rh, altRowColour());
    if (on) drawSelFrame(gr, L.board.x, ry, L.board.w, rh, C.accent);
    gr.DrawText(boards[i].name, F.normal, on ? C.accent : C.text,
                   L.board.x + 10, ry, L.board.w - 20, rh, FLAG_LEFT);
  }

  drawScrollbar(gr, 'board', L.board.x + L.board.w - 4, L.boardListY, L.boardListH,
                boards.length, vis, boardScroll);
}

function collRecRect() {
  if (sideCollapsed || !isBrowseTab() || isFavTab() || collMode === 'top' || !L.board) return null;
  var hy = (L.collHeadY != null ? L.collHeadY : L.board.y + 2);
  return { x: L.board.x + L.board.w - 34, y: hy + 1, w: 24, h: 18 };
}

function drawCollList(gr) {
  if (!L.board || L.board.w <= 0) return;
  var btn = collRecRect();
  var fav = isFavTab();
  var hy = (L.collHeadY != null ? L.collHeadY : L.board.y + 2);
  var hh = collHeadH();
  var headW = Math.max(30, L.board.w - 20 - (btn ? btn.w + 8 : 0));
  var head = (fav ? '收藏歌单' : (collMode === 'search' ? '搜索' : collTopName())) +
             '（' + collItems.length + '）';
  gr.DrawText(head, F.small, C.dim, L.board.x + 10, hy, headW, hh, FLAG_LEFT);

  if (btn) {
    var bhot = hoverOn(btn);
    ctrText(gr, '\uE845', F.mdl2, bhot ? C.accent : C.dim, btn);
  }

  var vis = visBoardRows();
  var rh = boardRowH();
  for (var i = collScroll; i < collItems.length && i < collScroll + vis; i++) {
    var it = collItems[i] || {};
    var ry = L.boardListY + (i - collScroll) * rh;
    var on = i === collIndex;
    var hot = i === hoverRow && hoverKind === 'coll';
    if (altRows && i % 2 === 0) gr.FillSolidRect(L.board.x, ry, L.board.w, rh, altRowColour());
    if (on) drawSelFrame(gr, L.board.x, ry, L.board.w, rh, C.accent);
    var label = String(it.name || '(未命名)');
    var tip = String(it.artist || '');
    if (!tip && it.count) tip = it.count + ' 首';
    if (tip) label += '  ' + tip;
    if (it.editable === false) label += ' · 只读';
    gr.DrawText(label, F.small, on ? C.accent : C.text,
                   L.board.x + 10, ry, L.board.w - 20, rh, FLAG_LEFT);
  }

  drawScrollbar(gr, 'coll', L.board.x + L.board.w - 4, L.boardListY, L.boardListH,
                collItems.length, vis, collScroll);
}

function drawTrackHeader(gr) {
  var fallback = tab === 0 ? '选择榜单'
    : (tab === 1 ? (hotMode ? hotTitle() : '搜索')
      : (collMode === 'search' && collKeyword
          ? browseLabel() + '：' + collKeyword
          : collTopName()));
  var title = trackTitle || fallback;
  var leftPad = sideToggleRect() ? 26 : (sideCollapsed ? PAD : 0);
  var rightPad = rightToggleRect() ? 26 : 0;
  var hx = L.track.x + leftPad;
  var hw = Math.max(40, L.track.w - leftPad - rightPad);
  if (L.hbtnBack) {
    var bkHot = hoverOn(L.hbtnBack);
    ctrText(gr, '\uE845', F.mdl2, bkHot ? C.accent : C.dim, L.hbtnBack);
    hx += L.hbtnBack.w + 6;
    hw = Math.max(40, hw - L.hbtnBack.w - 6);
  }
  gr.DrawText(title, F.head, C.text, hx, L.trackHeaderY, Math.max(40, hw - 210), 26, FLAG_LEFT);

  var hOn = headButtonsReady();
  var pw = L.hbtnPlay;
  if (pw) {
    var pHot = hoverOn(pw);
    var plab = '播放全部';
    gr.DrawText(plab, F.small, !hOn ? C.dim : (pHot ? C.accent : C.text),
                   pw.x, pw.y, pw.w, pw.h, FLAG_CENTER);
    if (tracks.length) {
      gr.DrawText(tracks.length + ' 首', F.small, C.dim,
                     hx, L.trackHeaderY, pw.x - hx - 8, 26, FLAG_RIGHT);
    }
  } else if (tracks.length) {
    gr.DrawText(tracks.length + ' 首', F.small, C.dim,
                   hx, L.trackHeaderY, hw, 26, FLAG_RIGHT);
  }
}

function headButtonsReady() {
  var r = L.hbtnPlay;
  if (!r) return false;
  return !!(tracks.length && !busy && (tab === 1 || trackTitle));
}

function headPlaylistName() {
  var name;
  if (tab === 1 && hotMode) {
    name = '热门试听';
  } else {
    name = String(trackTitle || '').replace(/[\\/:*?"<>|\[\]]/g, '').trim().slice(0, 60);
  }
  return (SET_PLAT_LABEL[platform] || '') + name;
}

var BRIDGE_INFO = null;
var BRIDGE_ALIVE = false;
var BRIDGE_START_PROMISE = null;

var BRIDGE_PORT_BASE = 38518;
var BRIDGE_PORT_SPAN = 100;

function bridgeProfilePath() {
  var p = '';
  try { p = String(fb.ProfilePath || ''); } catch (e) { p = ''; }
  if (!p) { try { p = String(fb.ProfilePath); } catch (e2) { p = ''; } }
  if (p && p.charAt(p.length - 1) !== '\\' && p.charAt(p.length - 1) !== '/') p += '\\';
  return p;
}

function bridgePaths(prof) {
  var lx = prof + 'Lxbox\\';
  var on = lx + 'online\\';
  return { app: on + 'bridge.js', data: on + 'data',
           sources: lx + 'resources',
           install: on + 'install.json', online: on };
}

function bridgeSamePath(a, b) {
  function n(v) {
    var s = String(v == null ? '' : v).replace(/\//g, '\\');
    s = s.replace(/\\+/g, '\\');
    while (s.length > 1 && s.charAt(s.length - 1) === '\\') s = s.slice(0, -1);
    return s.toLowerCase();
  }
  return n(a) === n(b);
}

function bridgeHash32(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h >>> 0;
}

function bridgePortFor(prof) {
  return BRIDGE_PORT_BASE + (bridgeHash32(String(prof).toLowerCase()) % BRIDGE_PORT_SPAN);
}

function bridgeNewKey(prof) {
  var src = String(prof || '').toLowerCase();
  var s = '';
  for (var i = 0; i < 4; i++) {
    var h = bridgeHash32(src + '|lxkey|' + i) >>> 0;
    s += ('00000000' + h.toString(16)).slice(-8);
  }
  return s;
}

function bridgeKillPort(port) {
  try {
    var ps = "Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue | " +
             "ForEach-Object { $p = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; " +
             "if ($p -and $p.ProcessName -eq 'node') { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } }";
    utils.RunCmdAsync('powershell.exe',
      '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command "' + ps + '"', '', 0, 4000);
  } catch (e) { }
}

function bridgeKeyOk(k) {
  return typeof k === 'string' && /^[0-9a-f]{32}$/.test(k);
}

var NODE_MISS_LOGGED = false;

function bridgePortableNodePath() {
  var pp = '';
  try { pp = String(fb.ProfilePath || '').replace(/[\\/]+$/, ''); } catch (e0) { pp = ''; }
  if (!pp) return '';
  return pp + '\\Lxbox\\node\\node.exe';
}

function bridgeNodeProbe(hint) {
  var p = bridgePortableNodePath();
  try { if (p && utils.FileExists(p)) return p; } catch (e1) { }
  return '';
}

function bridgeWriteInstall(pth, prof, info) {
  try { if (!utils.IsDirectory(pth.online)) utils.CreateFolder(pth.online); } catch (e0) { }
  try { if (!utils.IsDirectory(pth.data)) utils.CreateFolder(pth.data); } catch (e1) { }
  var j = {
    owner: prof, state: 'ready', node: info.node,
    app: info.app, data: info.data, sources: info.sources,
    port: info.port, key: info.key,
    at: (new Date()).toISOString().replace('T', ' ').slice(0, 19)
  };
  try { utils.WriteTextFile(pth.install, JSON.stringify(j, null, 2) + '\r\n'); } catch (e2) { }
  try { utils.WriteTextFile(pth.data + '\\bridge.key', info.key); } catch (e3) { }
}

function bridgeInfo() {
  if (BRIDGE_INFO) return BRIDGE_INFO;
  var prof = bridgeProfilePath();
  if (!prof) return null;
  var pth = bridgePaths(prof);

  var appOk = false;
  try { appOk = !!utils.FileExists(pth.app); } catch (e0) { appOk = false; }
  if (!appOk) return null;

  var old = null;
  try {
    var txt = String(utils.ReadTextFile(pth.install, 65001) || '').replace(/^\uFEFF/, '');
    old = JSON.parse(txt);
  } catch (e1) { old = null; }

  var own = !!(old && old.app && bridgeSamePath(old.app, pth.app));

  try { if (!utils.IsDirectory(pth.online)) utils.CreateFolder(pth.online); } catch (eD0) { }
  try { if (!utils.IsDirectory(pth.data)) utils.CreateFolder(pth.data); } catch (eD1) { }

  var node = bridgeNodeProbe();
  if (!node) {
    try { if (!NODE_MISS_LOGGED) { NM.lx.pushLog('warn', '桥：缺少内置 node（Lxbox\\node\\node.exe），准备运行环境'); NODE_MISS_LOGGED = true; } } catch (eN) { }
    try { bridgeAutoPrepareNode(); } catch (eA) { }
    return null;
  }
  NODE_MISS_LOGGED = false;

  var port = 0, key = '';
  if (own) {
    port = parseInt(old.port, 10);
    if (!(port >= 1024 && port <= 65535)) port = bridgePortFor(prof);
    key = bridgeKeyOk(old.key) ? old.key : bridgeNewKey(prof);
  } else {
    port = bridgePortFor(prof);
    key = bridgeNewKey(prof);
  }

  BRIDGE_INFO = { state: 'ready', owner: prof, app: pth.app, data: pth.data,
                  sources: pth.sources, node: node, port: port, key: key,
                  rebuilt: !own };

  var need = !own || !old.owner || !bridgeSamePath(old.owner, prof) ||
             old.port !== port || old.key !== key ||
             !bridgeSamePath(old.node, node) || !bridgeSamePath(old.data, pth.data) ||
             !bridgeSamePath(old.sources, pth.sources);
  if (need) {
    bridgeWriteInstall(pth, prof, BRIDGE_INFO);
    try {
      NM.lx.pushLog('info', '桥：已为当前 profile 生成独立配置（port ' + port +
                            (own ? '，沿用原端口' : '，按 profile 派生') + '；key ' +
                            (own ? '沿用' : '新建') + '）');
    } catch (eL) { }
  }
  return BRIDGE_INFO;
}

var NODE_AUTO_CACHE = { at: 0, path: '' };

function nodeAutoPath() {
  var p = bridgePortableNodePath();
  try { if (p && utils.FileExists(p)) { NODE_AUTO_CACHE = { at: Date.now(), path: p }; return p; } } catch (e) { }
  NODE_AUTO_CACHE = { at: Date.now(), path: '' };
  return '';
}

function nodeEffectivePath() {
  return nodeAutoPath();
}

var nodePollTimer = 0;
var nodePollCount = 0;

var NODE_INSTALL_BUSY = false;
var NODE_INSTALL_FAIL_AT = 0;
var NODE_AUTO_PREP_DONE = false;

function installNodeAction() {
  var found = nodeEffectivePath();
  if (found) {
    nodeDoctor();
    return;
  }
  if (NODE_INSTALL_BUSY) { setStatus('内置 Node 正在下载，请稍候…'); return; }

  var script = '';
  try { script = fb.ProfilePath + 'Lxbox\\node\\install-node.ps1'; } catch (e) { script = ''; }
  if (!script || !utils.FileExists(script)) {
    setStatus('缺少 Lxbox\\node\\install-node.ps1，无法自动下载', true);
    return;
  }
  NODE_INSTALL_BUSY = true;
  setStatus('正在下载内置 Node（约 80 MB，无需管理员，请耐心等待）…');
  repaint();
  var psArgs = '-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File "' + script + '"';
  var ok = false;
  try {
    var shNode = new ActiveXObject('WScript.Shell');
    shNode.Run('powershell.exe ' + psArgs, 0, false);
    ok = true;
  } catch (eNRun) {
    try { utils.RunCmdAsync('powershell.exe', psArgs, '', 1, 0); ok = true; } catch (eNRun2) { ok = false; }
  }
  if (!ok) {
    NODE_INSTALL_BUSY = false;
    NODE_INSTALL_FAIL_AT = Date.now();
    setStatus('启动下载脚本失败', true);
    return;
  }

  if (nodePollTimer) { clearTimeout(nodePollTimer); nodePollTimer = 0; }
  nodePollCount = 0;
  (function poll() {
    nodePollTimer = setTimeout(function () {
      nodePollCount++;
      BRIDGE_INFO = null;
      NODE_AUTO_CACHE = { at: 0, path: '' };
      var p = nodeEffectivePath();
      if (p) {
        nodePollTimer = 0;
        NODE_INSTALL_BUSY = false;
        NODE_INSTALL_FAIL_AT = 0;
        setStatus('内置 Node 已就绪：' + p);
        repaint();
        try { bridgeEnsureStarted(); } catch (eS) { }
        return;
      }
      if (nodePollCount >= 600) {
        nodePollTimer = 0;
        NODE_INSTALL_BUSY = false;
        NODE_INSTALL_FAIL_AT = Date.now();
        setStatus('内置 Node 下载超时（30 分钟）：请检查网络后点「安装 Node」重试', true);
        repaint();
        return;
      }
      if (nodePollCount % 5 === 0) {
        setStatus('正在下载内置 Node…（已等 ' + (nodePollCount * 3) + 's）');
        repaint();
      }
      poll();
    }, 3000);
  })();
}

function bridgeAutoPrepareNode() {
  if (NODE_INSTALL_BUSY || NODE_AUTO_PREP_DONE) return;
  if (NODE_INSTALL_FAIL_AT && Date.now() - NODE_INSTALL_FAIL_AT < 10 * 60000) return;
  NODE_AUTO_PREP_DONE = true;
  var yes = true;
  try {
    if (typeof utils.MessageBox === 'function') {
      yes = utils.MessageBox('Lxbox 需要内置 Node 运行环境（约 80 MB）。\n\n' +
                             '下载后只保留 node.exe，放在 Lxbox\\node，不需要管理员权限。\n\n是否现在下载？',
                             '准备运行环境', 4, 32) === 6;
    }
  } catch (eMB) { yes = true; }
  if (!yes) {
    setStatus('已跳过下载：可稍后在「维护」里点「安装 Node」重试');
    repaint();
    return;
  }
  installNodeAction();
}

function doctorReport(lines, bad) {
  var txt = lines.join('\n');
  try { NM.lx.pushLog(bad ? 'warn' : 'ok', 'Node 体检：' + lines.join(' / ')); } catch (e) {}
  setStatus(lines[0], !!bad);
  repaint();
  if (bad) {
    try { utils.MessageBox('Node / 在线桥体检', txt, 0, ''); } catch (e2) { }
  }
}

var DOCTOR_HEAD_H = 38;
var DOCTOR_ROW_H = 38;
var DOCTOR_BTN_H = 28;
var DOCTOR_BTN_W = 96;
var DOCTOR_BTN_GAP = 8;
var DOCTOR_BUSY = false;
var DOCTOR_RUN = 0;
var DOCTOR_AT = 0;
var DOCTOR_LOADED = false;
var DOCTOR_LIST = [
  { id: 'node', name: 'Node 位置' },
  { id: 'run',  name: '能否运行' },
  { id: 'conf', name: '桥脚本 / 配置' },
  { id: 'proc', name: '桥进程' },
  { id: 'src',  name: '音源加载' }
];
var DOCTOR_RES = {};

function doctorSet(id, st, text) {
  DOCTOR_RES[id] = { st: st, text: String(text == null ? '' : text) };
  repaint();
}

function doctorDoctorLines() {
  var out = [];
  for (var i = 0; i < DOCTOR_LIST.length; i++) {
    var r = DOCTOR_RES[DOCTOR_LIST[i].id] || { st: '', text: '' };
    var mark = r.st === 'ok' ? '✓' : (r.st === 'fail' ? '✗' : '·');
    out.push(mark + ' ' + DOCTOR_LIST[i].name + '：' + (r.text || '未执行'));
  }
  return out;
}

function doctorSavedFile() {
  var dir = '';
  try { dir = cacheSubDir('doctor'); } catch (e) { dir = ''; }
  if (!dir) return '';
  return dir + '\\last.json';
}

function doctorSaveRes() {
  try {
    var file = doctorSavedFile();
    if (!file) return;
    var out = {}, n = 0, i, id, r;
    for (i = 0; i < DOCTOR_LIST.length; i++) {
      id = DOCTOR_LIST[i].id;
      r = DOCTOR_RES[id];
      if (!r || !r.st) continue;
      out[id] = { st: r.st, text: String(r.text || '') };
      n++;
    }
    if (!n) return;
    DOCTOR_AT = Date.now();
    writeCacheJson(file, { at: DOCTOR_AT, res: out });
  } catch (e) {}
}

function doctorLoadSaved() {
  DOCTOR_LOADED = true;
  if (DOCTOR_BUSY) return false;
  var j = readCacheJson(doctorSavedFile(), 0);
  if (!j || !j.at || !j.res) return false;

  var out = {}, any = false, i, id, r;
  for (i = 0; i < DOCTOR_LIST.length; i++) {
    id = DOCTOR_LIST[i].id;
    r = j.res[id];
    if (r && r.st) { out[id] = { st: r.st, text: String(r.text || '') }; any = true; }
    else out[id] = { st: '', text: '未执行' };
  }
  if (!any) return false;

  DOCTOR_RES = out;
  DOCTOR_AT = Number(j.at) || 0;
  return true;
}

function doctorWhenStr(at) {
  if (!at) return '';
  var d = new Date(at), now = new Date();
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  var t = p2(d.getHours()) + ':' + p2(d.getMinutes());
  var sameDay = d.getFullYear() === now.getFullYear() &&
                d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  if (sameDay) return '今天 ' + t;
  return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + t;
}

function drawDoctorTable(gr, it) {
  var x = it.x, w = Math.min(it.w, SET_CAT_BAR_W), y = it.ay;
  var nameW = 116, stW = 86;
  var headH = DOCTOR_HEAD_H, rowH = DOCTOR_ROW_H, n = DOCTOR_LIST.length;
  var i, ry, r, st, glyph, col;

  gr.FillSolidRect(x, y, w, headH, tableFill());
  gr.FillSolidRect(x, y + headH, nameW, n * rowH, tableFill());

  gr.DrawText('检查项', F.small, C.text, x, y, nameW, headH, FLAG_CENTER);
  gr.DrawText('结果', F.small, C.text, x + nameW, y, stW, headH, FLAG_CENTER);
  gr.DrawText('说明', F.small, C.text, x + nameW + stW + 10, y,
                 w - nameW - stW - 12, headH, FLAG_LEFT);

  for (i = 0; i < n; i++) {
    ry = y + headH + i * rowH;
    r = DOCTOR_RES[DOCTOR_LIST[i].id] || { st: '', text: '' };
    glyph = r.st === 'ok' ? '✓' : (r.st === 'fail' ? '✗' : (r.st === 'busy' ? '…' : '—'));
    col = r.st === 'ok' ? C.accent : (r.st === 'fail' ? C.err : C.text);
    st = r.st === 'busy' ? '检查中' : (r.st === 'ok' ? '通过' : (r.st === 'fail' ? '失败' : '未执行'));
    gr.DrawText(DOCTOR_LIST[i].name, F.small, C.text, x, ry, nameW, rowH, FLAG_CENTER);
    gr.DrawText(glyph + ' ' + st, F.small, col, x + nameW + 10, ry, stW - 12, rowH, FLAG_LEFT);
    gr.DrawText(probeFitText(r.text || '', w - nameW - stW - 18), F.small, C.text,
                   x + nameW + stW + 10, ry, w - nameW - stW - 12, rowH, FLAG_LEFT);
  }

  gr.FillSolidRect(x, y, w, 1, tableRuleCol(true));
  gr.FillSolidRect(x, y + headH, w, 1, tableRuleCol(true));
  for (i = 1; i < n; i++) {
    gr.FillSolidRect(x, y + headH + i * rowH, w, 1, tableRuleCol(false));
  }
  gr.FillSolidRect(x, y + headH + n * rowH, w, 1, tableRuleCol(true));
  gr.FillSolidRect(x + nameW, y, 1, headH + n * rowH, tableRuleCol(false));
  gr.FillSolidRect(x + nameW + stW, y, 1, headH + n * rowH, tableRuleCol(false));
}

function nodeVersionProbe(exe, cb) {
  var dir = '';
  try { dir = fb.ProfilePath + 'Lxbox\\cache'; } catch (e) { dir = ''; }
  if (!dir) { cb('', ''); return; }
  var file = dir + '\\node_ver.txt';
  try { if (!utils.IsDirectory(dir)) utils.CreateFolder(dir); } catch (e1) { }
  try { if (utils.FileExists(file)) utils.RemoveFile(file); } catch (e2) { }

  var cmd = '/c ""' + exe + '" -v > "' + file + '" 2>&1"';
  try {
    if (typeof utils.RunCmdAsync === 'function') utils.RunCmdAsync('cmd.exe', cmd, '', 0, 4000);
    else utils.RunCmd('cmd.exe', cmd, '', 0);
  } catch (e3) { }

  var waited = 0;
  (function poll() {
    waited += 250;
    var raw = '';
    try {
      if (utils.FileExists(file)) raw = String(utils.ReadTextFile(file, 65001) || '').replace(/^\uFEFF/, '').trim();
    } catch (e4) { raw = ''; }
    if (/^v\d+\.\d+/i.test(raw)) { cb(raw.split(/\s+/)[0], raw); return; }
    if (/不是内部|无法|error/i.test(raw)) { cb('', raw); return; }
    if (waited >= 8000) { cb('', raw); return; }
    setTimeout(poll, 250);
  })();
}

function bridgeStatusRaw(info) {
  return NM.http.getJson('http://127.0.0.1:' + info.port + '/lx/status?k=' + encodeURIComponent(info.key),
                         { timeout: 3000 }).then(function (j) { return j || null; },
                                                function () { return null; });
}

function doctorStart() {
  if (DOCTOR_BUSY) { setStatus('正在检测，等这一轮跑完'); return; }
  setStatus('开始检测 Node / 在线桥…');
  repaint();
  var found = nodeEffectivePath();
  if (!found) { installNodeAction(); return; }
  nodeDoctor();
}

function doctorStop() {
  if (!DOCTOR_BUSY) { setStatus('现在没有在检测'); return; }
  DOCTOR_RUN++;
  DOCTOR_BUSY = false;
  var i;
  for (i = 0; i < DOCTOR_LIST.length; i++) {
    var r = DOCTOR_RES[DOCTOR_LIST[i].id];
    if (r && r.st === 'busy') { r.st = ''; r.text = '未执行'; }
  }
  setStatus('已停止检测');
  repaint();
}

function nodeDoctor() {
  var i;
  var run = ++DOCTOR_RUN;
  DOCTOR_BUSY = true;
  DOCTOR_RES = {};
  for (i = 0; i < DOCTOR_LIST.length; i++) DOCTOR_RES[DOCTOR_LIST[i].id] = { st: '', text: '未执行' };
  setStatus('体检中：检查 Node 与在线桥…');
  repaint();

  function alive() { return DOCTOR_BUSY && run === DOCTOR_RUN; }

  function done(bad) {
    if (!alive()) return;
    DOCTOR_BUSY = false;
    doctorSaveRes();
    doctorReport(doctorDoctorLines(), !!bad);
  }

  function finish(st) {
    if (!alive()) return;
    var sc = (st && st.scripts) || [], okN = 0, k, badNames = [];
    for (k = 0; k < sc.length; k++) if (sc[k] && sc[k].status === 'ok') okN++;
    doctorSet('proc', 'ok', '端口 ' + info.port + ' 在线');
    if (!sc.length) {
      doctorSet('src', 'fail', '桥没加载到音源');
      done(true);
      return;
    }
    for (k = 0; k < sc.length; k++) {
      if (!sc[k] || sc[k].status !== 'ok') badNames.push((sc[k] && sc[k].name) ? sc[k].name : '?');
    }
    if (badNames.length) doctorSet('src', 'fail', okN + '/' + sc.length + ' 正常 · ' + badNames.join('、'));
    else doctorSet('src', 'ok', okN + '/' + sc.length + ' 正常');
    done(badNames.length > 0);
  }

  var exe = nodeEffectivePath();
  var info = null;
  if (!exe) {
    doctorSet('node', 'fail', '缺少内置 node.exe（Lxbox\\node）');
    done(true);
    return;
  }
  doctorSet('node', 'ok', exe);

  nodeVersionProbe(exe, function (ver, raw) {
    if (!alive()) return;
    if (!ver) {
      doctorSet('run', 'fail', '执行失败：' + (raw || '无输出'));
      done(true);
      return;
    }
    doctorSet('run', 'ok', ver);

    info = bridgeInfo();
    if (!info) {
      doctorSet('conf', 'fail', '缺 bridge.js / install.json');
      done(true);
      return;
    }
    doctorSet('conf', 'ok', 'bridge.js 就绪 · port ' + info.port);
    doctorSet('proc', 'busy', '检查中');

    bridgeStatusRaw(info).then(function (j) {
      if (!alive()) return;
      if (j && j.ok) { finish(j); return; }

      doctorSet('proc', 'busy', '正在重起…');
      setStatus('桥没响应，正在重起…');
      bridgeKillPort(info.port);
      setTimeout(function () {
        if (!alive()) return;
        if (!bridgeSpawn(info)) {
          doctorSet('proc', 'fail', '拉进程被拒绝');
          done(true);
          return;
        }
        var deadline = Date.now() + 20000;
        (function wait() {
          bridgeStatusRaw(info).then(function (j2) {
            if (!alive()) return;
            if (j2 && j2.ok) { finish(j2); return; }
            if (Date.now() >= deadline) {
              doctorSet('proc', 'fail', '20 秒内没响应');
              done(true);
              return;
            }
            setTimeout(wait, 600);
          });
        })();
      }, 900);
    });
  });
}

function bridgeSpawn(info) {
  var nodeExe = nodeEffectivePath() || info.node;
  var bridgeArgs = '"' + info.app + '" --data "' + info.data + '" --key ' +
                   info.key + ' --sources "' + info.sources + '" --port ' + info.port;
  try {
    var sh = new ActiveXObject('WScript.Shell');
    sh.Run('"' + nodeExe + '" ' + bridgeArgs, 0, false);
    return true;
  } catch (eSH) { return false; }
}
function bridgeEnsureStarted() {
  var info = bridgeInfo();
  if (!info) return Promise.resolve(false);
  if (BRIDGE_START_PROMISE) return BRIDGE_START_PROMISE;

  var p = new Promise(function (done) {
    function startIt() {
      if (info.rebuilt) bridgeKillPort(info.port);
      var go = function () {
        if (!bridgeSpawn(info)) {
          BRIDGE_ALIVE = false;
          setStatus('桥没启动成功', true);
          done(false);
          return;
        }
        var deadline = Date.now() + 20000;
        (function wait() {
          bridgeStatusRaw(info).then(function (j) {
            if (j && j.ok) { BRIDGE_ALIVE = true; done(true); return; }
            if (Date.now() >= deadline) { BRIDGE_ALIVE = false; setStatus('桥没启动成功', true); done(false); return; }
            setTimeout(wait, 500);
          }, function () {
            if (Date.now() >= deadline) { BRIDGE_ALIVE = false; setStatus('桥没启动成功', true); done(false); return; }
            setTimeout(wait, 500);
          });
        })();
      };
      if (info.rebuilt) setTimeout(go, 900); else go();
    }
    bridgeStatusRaw(info).then(function (j) {
      if (j && j.ok) { BRIDGE_ALIVE = true; done(true); return; }
      startIt();
    }, function () { startIt(); });
  });

  BRIDGE_START_PROMISE = p;
  p.then(function () { BRIDGE_START_PROMISE = null; },
         function () { BRIDGE_START_PROMISE = null; });
  return p;
}

var BRIDGE_RECOVER_AT = 0;
function bridgeRecover() {
  var now = Date.now();
  if (now - BRIDGE_RECOVER_AT < 10000) return;
  BRIDGE_RECOVER_AT = now;
  var info = bridgeInfo();
  if (!info) return;
  BRIDGE_ALIVE = false;
  BRIDGE_START_PROMISE = null;
  bridgeKillPort(info.port);
  setTimeout(function () { try { bridgeEnsureStarted(); } catch (e) { } }, 1500);
}

function pushViaBridge(list, opts) {
  var info = bridgeInfo();
  if (!info || !list.length) return Promise.resolve(false);
  var name = opts.playlistName || PLAYLIST_NAME;
  var q = quality || '320k';

  var entries = [], noId = 0;
  list.forEach(function (t) {
    if (!t || !t.source) return;
    var id = t.songmid || t.hash || t.rid || t.id || t.songId || t.musicId || t.copyrightId || '';
    var key = (t.source || '') + '|' + id;
    if (!id) { noId++; return; }
    entries.push({
      key: key, source: t.source, musicInfo: buildMusicInfo(t) || t,
      title: t.title || '', artist: t.artist || '', album: t.album || '',
      pic: t.pic || '', duration: t.duration || 0
    });
  });
  if (noId) NM.lx.pushLog('warn', '播放全部：' + noId + ' 首缺少平台 id，桥播放不了，已跳过');
  if (!entries.length) return Promise.resolve(false);

  return NM.http.request({
    url: 'http://127.0.0.1:' + info.port + '/lx/register?k=' + encodeURIComponent(info.key),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tracks: entries }),
    timeout: 15000
  }).then(function (r) {
    var j = JSON.parse(r.body || '{}');
    if (!j || !j.ok) throw new Error('桥登记失败');
    var lines = ['#EXTM3U'];
    var pushTs = Date.now();
    var dbN = null;
    try { dbN = nowInfoRead(); } catch (eNR) { dbN = null; }
    if (!dbN || !dbN.items) dbN = { v: NOW_INFO_VER, now: null, items: {} };
    entries.forEach(function (en) {
      var u = 'http://127.0.0.1:' + info.port + '/lx/play/' + encodeURIComponent(en.key) +
              '?k=' + encodeURIComponent(info.key) + '&q=' + encodeURIComponent(q) +
              '&t=' + pushTs;
      var artist = String(en.artist || '').replace(/\r?\n/g, ' ').trim();
      var title = String(en.title || '').replace(/\r?\n/g, ' ').trim();
      lines.push('#EXTINF:' + Math.max(0, Math.round(Number(en.duration) || 0)) + ',' +
                 (artist ? artist + ' - ' : '') + title);
      lines.push(u);
      var t0 = null;
      for (var i = 0; i < list.length; i++) {
        if ((list[i].source || '') + '|' + (list[i].songmid || list[i].hash || list[i].rid || list[i].id || list[i].songId || list[i].musicId || list[i].copyrightId || '') === en.key) { t0 = list[i]; break; }
      }
      if (t0) {
        if (opts.playLast && opts.autoplay) LAST_PLAY_URL = u;
        try { lxUrlMapPut(u, t0); } catch (eUM) { }
        try {
          dbN.items[u.toLowerCase()] = {
            artist: String(en.artist || ''), title: String(en.title || ''),
            album: String(en.album || ''), cover: String(en.pic || ''),
            duration: Math.max(0, Math.round(Number(en.duration) || 0)), ts: pushTs
          };
        } catch (eNI) { }
      }
    });
    try { nowInfoWrite(dbN); } catch (eNW) { }
    ensureM3uDir();
    var m3u = M3U_DIR + '\\' + name.replace(/[\\/:*?"<>|]/g, '') + '.m3u8';
    try {
      if (utils.WriteTextFile(m3u, lines.join('\r\n') + '\r\n') === false) throw new Error('写入失败');
    } catch (eW) { return false; }
    var idx;
    try { idx = plman.FindOrCreatePlaylist(name, true); } catch (e) { return false; }
    if (!opts.append) {
      try { plman.ClearPlaylist(idx); }
      catch (eC) { NM.lx.pushLog('warn', '清空播放列表失败，仍按原内容追加：' + name); }
    }
    var countBefore = 0;
    try { countBefore = lxItemCount(idx); } catch (eCnt) {}
    try { plman.AddLocations(idx, [m3u], true); } catch (e) { return false; }
    setTimeout(function () {
      try {
        CVR_ATTACHED = Object.create(null);
        cvrWarmPlaylist(idx, 20);
      } catch (eW) {}
    }, 400);
    if (opts.autoplay) {
      if (opts.playLast) {
        var waitTries = 0;
        (function waitPlayLast() {
          if (opts.token && !tokenAlive(opts.token)) return;
          var cnt = 0;
          try { cnt = lxItemCount(idx); } catch (eGC) { cnt = 0; }
          if (cnt > countBefore) {
            var playIdx = cnt - 1;
            setTimeout(function () {
              if (opts.token && !tokenAlive(opts.token)) return;
              try {
                plman.SetPlaylistFocusItem(idx, playIdx);
                plman.SetPlaylistSelectionSingle(idx, playIdx, true);
              } catch (eSel) {}
              try { plman.ExecutePlaylistDefaultAction(idx, playIdx); } catch (e1) { try { fb.Play(); } catch (e2) { } }
              try { showPlayingPlaylist(); } catch (eRP) { }
              setTimeout(function () { try { showPlayingPlaylist(); } catch (eRP2) { } }, 250);
              refreshBackground(false);
            }, 80);
            return;
          }
          if (++waitTries > 60) {
            setStatus('加入「' + name + '」超时，未播放', true);
            return;
          }
          setTimeout(waitPlayLast, 100);
        })();
      } else {
        setTimeout(function () {
          try { plman.ExecutePlaylistDefaultAction(idx, 0); } catch (e1) { try { fb.Play(); } catch (e2) { } }
          try { showPlayingPlaylist(); } catch (eRP) { }
          setTimeout(function () { try { showPlayingPlaylist(); } catch (eRP2) { } }, 250);
          refreshBackground(false);
        }, 120);
      }
    }
    setStatus((opts.autoplay ? '已推送并播放' : '已推送') + '「' + name + '」：' +
              entries.length + ' 首（在线桥）');
    return true;
  }, function () { return false; });
}

function bridgeReadyThenPush(list, opts) {
  bridgeEnsureStarted().then(function (up) {
    if (!up) { setStatus('桥没启动成功，未播放', true); return; }
    pushViaBridge(list, opts).then(function (ok) {
      if (ok) return;
      setStatus('桥请求失败，正在重起…', true);
      bridgeRecover();
    });
  });
}
var M3U_DIR = (function () {
  try { return fb.ProfilePath + 'Lxbox\\playlists'; } catch (e) { return ''; }
})();

function ensureM3uDir() {
  if (!M3U_DIR) return false;
  try { if (!utils.IsDirectory(M3U_DIR)) utils.CreateFolder(M3U_DIR); } catch (e) { }
  try { return !!utils.IsDirectory(M3U_DIR); } catch (e2) { return false; }
}

function headPlayAll() {
  if (!headButtonsReady()) {
    setStatus(trackTitle ? '正在加载，稍候' : '先在左侧选择榜单 / 条目', true);
    return;
  }
  var name = headPlaylistName();
  var list = tracks.slice();
  bridgeReadyThenPush(list, { playlistName: name, autoplay: true });
}

setTimeout(function () {
  try { migrateOldPlaylist(); } catch (eM) {}
  try {
    var tpl = plman.FindPlaylist(PLAYLIST_TRY);
    if (tpl >= 0) {
      var cut = playlistTrimOver(tpl, TRY_LIST_MAX);
      if (cut > 0) NM.lx.pushLog('info', '试听列表超上限，启动时清掉最旧 ' + cut + ' 首');
    }
  } catch (eC) {}
  bridgeEnsureStarted();
}, 1000);

var SEARCH_PAD = 10;

function searchBtnRect() {
  var r = L.search;
  if (!r || r.w <= 0) return null;
  var bw = Math.min(52, Math.max(40, Math.round(r.w * 0.16)));
  return { x: r.x + r.w - bw, y: r.y, w: bw, h: r.h };
}

function searchInputRect() {
  var r = L.search;
  if (!r || r.w <= 0) return null;
  return { x: r.x, y: r.y, w: r.w, h: r.h };
}

function searchHasText() {
  if (editKind === 'search') return !!(editText && editText.length);
  return !!searchKeyword;
}

function searchClearRect() {
  var r = L.search;
  if (!r || r.w <= 0) return null;
  if (!searchHasText()) return null;
  var bw = 18;
  var right = r.x + r.w - 10;
  var b = searchBtnRect();
  if (editKind !== 'search' && b) right = b.x - 4;
  if (right - bw < r.x + 30) return null;
  return { x: right - bw, y: r.y + Math.round((r.h - bw) / 2), w: bw, h: bw };
}

function clearEditText() {
  editText = '';
  editPos = 0;
  editAll = false;
  editBlinkOn = true;
  scheduleEditBlink();
  repaint();
}

function clearSearchKeyword() {
  searchKeyword = '';
  try { setP('lx.keyword', ''); } catch (eSK) {}
  setStatus('已清空关键词');
  repaint();
}

function collSearchRect() {
  if (sideCollapsed || !isBrowseTab() || !L.collSearch || L.collSearch.w <= 0) return null;
  return L.collSearch;
}

function collSearchHasText() {
  if (editKind === 'coll') return !!(editText && editText.length);
  return !!collKeyword;
}

function collClearRect() {
  var r = collSearchRect();
  if (!r || !collSearchHasText()) return null;
  var bw = 16;
  var right = r.x + r.w - 6;
  if (right - bw < r.x + 8) return null;
  return { x: right - bw, y: r.y + Math.round((r.h - bw) / 2), w: bw, h: bw };
}

function clearBrowseKeyword() {
  collKeyword = '';
  try { setCollKeywordOf(browseKind(), ''); } catch (eCK) {}
  if (isFavTab()) { applyFavFilter(); return; }
  if (collMode === 'search') { loadRecommend(true); return; }
  setStatus('已清空' + browseLabel() + '关键词');
  repaint();
}

function drawPillEdge(gr, r, a) {
  if (!r) return;
  var arc = Math.min(8, Math.round(r.h / 2));
  try { gr.SetSmoothingMode(2); } catch (eE0) {}
  try {
    gr.DrawRoundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, arc, arc, 1,
                     A(C.accent, Math.min(BORDER_ACTIVE_A, Number(a) || BORDER_ACTIVE_A)));
  } catch (eE1) {}
  try { gr.SetSmoothingMode(0); } catch (eE2) {}
}

function drawSearchBox(gr) {
  var box = searchInputRect();
  if (!box) return;
  var btn = searchBtnRect();
  var editing = editKind === 'search';
  var cr = searchClearRect();
  var crHot = hoverOn(cr);

  var boxHot = hoverOn(box);
  var btnHot = hoverOn(btn);
  drawPillBox(gr, box, boxHot, editing ? 150 : 90);
  if (editing) drawPillEdge(gr, box, 200);

  gr.DrawText(IC_SEARCH, F.mdl2, boxHot ? C.text : C.dim,
                 box.x + 4, box.y, 22, box.h, FLAG_CENTER);

  if (editing) {
    var tx = box.x + 28;
    var tw = Math.max(36, box.w - 113);
    if (cr) tw = Math.max(36, Math.min(tw, cr.x - tx - 6));
    if (editText) gr.DrawText(editText, F.normal, C.text, tx, box.y, tw, box.h, FLAG_LEFT);
    else gr.DrawText('输入关键词，回车搜索', F.normal, C.dim, tx, box.y, tw, box.h, FLAG_LEFT);

    if (editBlinkOn) {
      var cx = tx + (editText ? textWidthOf(gr, editText.slice(0, editPos), F.normal) : 0);
      cx = Math.min(cx, (cr ? cr.x - 4 : box.x + box.w - 76));
      gr.FillSolidRect(cx, box.y + 5, 1, Math.max(6, box.h - 10), C.accent);
    }
    if (!cr) {
      var subHot = boxHot && mouseX >= box.x + box.w - 74;
      gr.DrawText('回车搜索', F.small, subHot ? C.text : C.accent,
                     box.x + box.w - 72, box.y, 64, box.h, FLAG_RIGHT);
    }
  } else {
    var text = searchKeyword ? ('搜索：' + searchKeyword) : '点击输入当前平台歌曲关键词…';
    gr.DrawText(text, F.normal, searchKeyword ? C.text : C.dim,
                   box.x + 28, box.y,
                   Math.max(40, (cr ? cr.x - box.x - 34 : box.w - 81)), box.h, FLAG_LEFT);
  }

  if (!editing) ctrText(gr, '搜索', F.small, btnHot ? C.text : C.dim, btn);
  if (cr) ctrText(gr, IC_CLOSE, F.mdl2, crHot ? C.text : C.dim, cr);
}

function drawCollSearchBox(gr) {
  var box = collSearchRect();
  if (!box) return;
  var editing = editKind === 'coll';
  var cr = collClearRect();
  var crHot = hoverOn(cr);
  var boxHot = hoverOn(box);

  var arc = Math.min(8, Math.round(box.h / 2));
  try { gr.SetSmoothingMode(2); } catch (eCS0) {}
  try {
    gr.FillRoundRect(box.x, box.y, box.w, box.h, arc, arc, cpFill(!!(boxHot || editing)));
  } catch (eCS1) {
    gr.FillSolidRect(box.x, box.y, box.w, box.h, cpFill(!!(boxHot || editing)));
  }
  try {
    gr.DrawRoundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1,
                     arc, arc, 1, edgeCol(editing ? 110 : (boxHot ? 80 : 42)));
  } catch (eCS2) {}
  try { gr.SetSmoothingMode(0); } catch (eCS3) {}

  var kw = editing ? String(editText || '') : collKeyword;
  var ph = isFavTab() ? '筛选收藏歌单，回车确认'
                      : ('输入' + browseLabel() + '关键词，回车搜索');
  var tx = box.x + 10;
  var tw = Math.max(36, box.w - 10 - (cr ? 26 : 10));
  gr.DrawText(kw ? kw : ph, F.normal, kw ? C.text : C.dim,
                 tx, box.y, tw, box.h, FLAG_LEFT);

  if (editing && editBlinkOn) {
    var cx = tx + (kw ? textWidthOf(gr, kw.slice(0, editPos), F.normal) : 0);
    cx = Math.min(cx, (cr ? cr.x - 4 : box.x + box.w - 8));
    gr.FillSolidRect(cx, box.y + Math.max(5, Math.round((box.h - 16) / 2)), 1, 16, C.accent);
  }
  if (cr) ctrText(gr, IC_CLOSE, F.mdl2, crHot ? C.text : C.dim, cr);
}

function drawRowBtn(gr, x, y, w, h, glyph, label, hot, compact) {
  gr.DrawText(compact ? glyph : label, compact ? F.mdl2 : F.tiny,
              hot ? C.accent : C.dim, x, y, w, h, FLAG_CENTER);
}

function drawButtons(gr, i, cr, ry, rh, compact) {
  if (!cr) cr = trackColRect(trackColOf(i));
  if (ry == null) {
    if (rh == null) rh = rowH();
    ry = L.track.y + (trackRowOf(i) - trackScroll) * rh;
  } else if (rh == null) {
    rh = rowH();
  }
  if (compact == null) compact = true;

  var isHover = hoverRow === i && hoverKind === 'track';
  var playHot = isHover && hoverBtn === 'play';
  var queueHot = isHover && hoverBtn === 'queue';
  var dlHot = isHover && hoverBtn === 'download';
  var bh = 22;
  var by = ry + Math.round((rh - bh) / 2);
  var bw = 22;
  var gap = 1;
  var pad = 8;

  if (cr.w >= ROWBTN_THREE_W) {
    var dx = cr.x + cr.w - pad - bw;
    drawRowBtn(gr, dx - 2 * (gap + bw), by, bw, bh,
               ROWBTN_GLYPH.play, '播放', playHot, compact);
    drawRowBtn(gr, dx - (gap + bw), by, bw, bh,
               ROWBTN_GLYPH.queue, '队列', queueHot, compact);
    drawRowBtn(gr, dx, by, bw, bh,
               ROWBTN_GLYPH.download, '下载', dlHot, compact);
  } else if (cr.w >= ROWBTN_TWO_W) {
    var qx = cr.x + cr.w - pad - bw;
    drawRowBtn(gr, qx - gap - bw, by, bw, bh,
               ROWBTN_GLYPH.play, '播放', playHot, compact);
    drawRowBtn(gr, qx, by, bw, bh,
               ROWBTN_GLYPH.queue, '队列', queueHot, compact);
  }
}

function drawCheckbox(gr, i, checked, cr, ry, rh) {
  if (cr) {
    var sz = 12;
    drawCheckGlyphAt(gr, cr.x + 9, ry + Math.round((rh - sz) / 2), sz, sz, checked, false);
    return;
  }
  var r = checkRect(i);
  if (!r) return;
  drawCheckGlyph(gr, r, checked, false);
}

function drawTrackList(gr) {
  syncMulti();
  var n = trackColCount();
  var vis = visTrackRows();
  var rh = rowH();
  var one = rowLines() === 1;
  var rows = trackRowCount();
  var rowCompact = true;
  var lh1 = one ? 0 : trackLineH1();
  var lh2 = one ? 0 : trackLineH2();
  var lineCol = A(C.line, 90);
  var cols = [];
  for (var cc = 0; cc < n; cc++) cols.push(trackColRect(cc));

  for (var row = trackScroll; row < rows && row < trackScroll + vis; row++) {
    var ry = L.track.y + (row - trackScroll) * rh;
    if (altRows && row % 2 === 0) gr.FillSolidRect(L.track.x, ry, L.track.w, rh, altRowColour());
    for (var c = 0; c < n; c++) {
      var i = row * n + c;
      if (i >= tracks.length) break;

      var cr = cols[c];
      var cx = cr.x, cw = cr.w;
      var on = i === selected;
      var checked = !!multiSel[i];

      if (on) drawSelFrame(gr, cx + 2, ry, cw - 4, rh, C.accent);
      drawCheckbox(gr, i, checked, cr, ry, rh);

      var t = tracks[i];
      var btnReserve = cw >= ROWBTN_THREE_W ? (rowCompact ? 82 : 108)
                     : (cw >= ROWBTN_TWO_W ? (rowCompact ? 58 : 76) : 34);
      var textW = Math.max(40, cw - 26 - btnReserve);
      var title = t.title || '(未知曲目)';
      var tx = cx + 26;
      var titleCol = on ? C.accent : C.text;

      if (one) {
        var tw = titleWidthOf(gr, title);
        tw = Math.min(tw + 6, Math.max(40, textW - 40));
        gr.DrawText(title, F.normal, titleCol,
                       tx, ry, tw, rh, FLAG_LEFT);
        var sub = subtitleOf(t);
        var sw = textW - tw - 10;
        if (sub && sw > 40) {
          gr.DrawText(sub, F.small, C.dim, tx + tw + 10, ry, sw, rh, FLAG_LEFT);
        }
      } else {
        gr.DrawText(title, F.normal, titleCol,
                       tx, ry + 2, textW, lh1, FLAG_LEFT);
        gr.DrawText(subtitleOf(t), F.small, C.dim,
                       tx, ry + 2 + lh1, textW, lh2, FLAG_LEFT);
      }
      drawButtons(gr, i, cr, ry, rh, rowCompact);

      if (n > 1 && c < n - 1) {
        gr.DrawLine(cx + cw - 1, ry, cx + cw - 1, ry + rh, 1, lineCol);
      }
    }
  }

  if (!tracks.length) {
    var msg;
    if (viewMode === 'similar') msg = similarBusy ? '正在拉取相似歌曲…' : '没有找到相似歌曲';
    else if (busy) msg = hotLoading ? '正在加载热门推荐…' : '正在加载…';
    else if (tab === 0) msg = '选择左侧榜单，双击歌曲播放';
    else if (tab === 1) msg = hotMode
      ? '热门推荐暂时没有内容，右键「热门推荐换一份榜」'
      : '点击上方搜索框，输入关键词';
    else msg = browseHint();
    gr.DrawText(msg, F.normal, busy ? C.accent : C.dim,
                   L.track.x, L.track.y, L.track.w, L.track.h, FLAG_CENTER);
  }

  drawScrollbar(gr, 'track', L.track.x + L.track.w - 4, L.track.y, L.track.h,
                rows, vis, trackScroll);
}

function overlayHeadH(r) {
  if (overlay !== 'logs' && overlay !== 'probe') return 0;
  return Math.min(50, (r || L.overlay || { h: 0 }).h);
}

function overlayHeadRows() {
  return overlay === 'comments' ? 2 : 0;
}

function overlayTopY() {
  var r = L.overlay;
  if (!r) return 0;
  if (overlayHeadH(r) > 0) return r.y + 54;
  var rows = overlayHeadRows();
  return r.y + 10 + (rows ? rows * overlayLineH() + 6 : 0);
}

function overlayBottomY() {
  var r = L.overlay;
  if (!r) return 0;
  return r.y + r.h - 8;
}

var SCRIPT_BAR_MIN_W = 520;
var scriptHot = false;
var qBarHot = false;
var platformHot = false;

function scriptRuntimes() {
  var out = [];
  try {
    var list = (NM.lx.state && NM.lx.state.runtimes) || [];
    for (var i = 0; i < list.length; i++) {
      var rt = list[i];
      if (!rt) continue;
      if (rt.status !== 'ok' && rt.status !== 'warn') continue;
      out.push(rt);
    }
  } catch (e) {}
  return out;
}

function scriptPrefId(source) {
  var v = '';
  try { v = String(getP('lx.script.' + (source || platform), '') || ''); } catch (e) { v = ''; }
  return v;
}

function scriptName(rt) {
  var n = String((rt && rt.name) || '');
  var v = String((rt && rt.version) || '');
  return v ? (n + ' ' + v) : n;
}

function scriptShort(source) {
  var id = scriptPrefId(source);
  if (!id) return '自动';
  var list = scriptRuntimes();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return String(list[i].name || id);
  return '已移除的脚本';
}

function qualityBarHot(x, y) {
  if (W < 440) return false;
  return inRect(qualityRect(), x, y);
}

function hitsBox(hits, pad) {
  if (!hits || !hits.length) return null;
  var x0 = 1e9, x1 = -1e9, y0 = 1e9, hh = 0, n = 0, i, r;
  for (i = 0; i < hits.length; i++) {
    r = hits[i] && hits[i].rect;
    if (!r || !(r.w > 0) || !(r.h > 0)) continue;
    n++;
    if (r.x < x0) x0 = r.x;
    if (r.x + r.w > x1) x1 = r.x + r.w;
    if (r.y < y0) y0 = r.y;
    if (r.h > hh) hh = r.h;
  }
  if (!n) return null;
  return { x: x0 - pad, y: y0, w: (x1 - x0) + pad * 2, h: hh };
}

function drawGroupBox(gr, box, arc, off) {
  if (!box) return;
  var fill = off ? A(C.btn, 70) : cpFill(false);
  try { gr.SetSmoothingMode(2); } catch (eG0) {}
  try {
    gr.FillRoundRect(box.x, box.y, box.w, box.h, arc, arc, fill);
  } catch (eG1) {
    gr.FillSolidRect(box.x, box.y, box.w, box.h, fill);
  }
  try {
    gr.DrawRoundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1,
                     arc, arc, 1, edgeCol(BORDER_A));
  } catch (eG2) {}
  try { gr.SetSmoothingMode(0); } catch (eG3) {}
}

function drawSegSlider(gr, r, fill, arc) {
  if (!fill) return;
  var x = r.x + 2, y = r.y + 3, w = r.w - 4, h = r.h - 6;
  if (!(w > 4) || !(h > 4)) return;
  try { gr.SetSmoothingMode(2); } catch (eS0) {}
  try {
    gr.FillRoundRect(x, y, w, h, arc, arc, fill);
  } catch (eS1) {
    gr.FillSolidRect(x, y, w, h, fill);
  }
  try { gr.SetSmoothingMode(0); } catch (eS2) {}
}

function ctrText(gr, t, f, col, r, fl) {
  if (!r) return;
  var th = 0;
  try { th = Number(gr.CalcTextHeight(t ? String(t) : 'Ag', f)) || 0; } catch (eCT) { th = 0; }
  if (!(th > 0) || th > r.h) th = r.h;
  var yy = r.y + Math.round((r.h - th) / 2);
  gr.DrawText(t, f, col, r.x, yy, r.w, th, fl == null ? FLAG_CENTER : fl);
}

function drawCapsuleBtn(gr, r, hot, off) {
  if (!r) return;
  var arc = Math.min(8, Math.round(r.h / 2));
  var fill = off ? A(C.btn, 70) : btnFill(hot);
  var edge = off ? edgeCol(BORDER_A) : btnEdge(hot, false);
  try { gr.SetSmoothingMode(2); } catch (eK0) {}
  try {
    gr.FillRoundRect(r.x, r.y, r.w, r.h, arc, arc, fill);
  } catch (eK1) {
    gr.FillSolidRect(r.x, r.y, r.w, r.h, fill);
  }
  try {
    gr.DrawRoundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, arc, arc, 1, edge);
  } catch (eK2) {}
  try { gr.SetSmoothingMode(0); } catch (eK3) {}
}

function drawPillBox(gr, r, hot, lineA) {
  var arc = Math.min(8, Math.round(r.h / 2));
  var fill = cpFill(!!hot);
  lineA = hot ? BORDER_HOT_A : BORDER_A;
  try { gr.SetSmoothingMode(2); } catch (eP0) {}
  try {
    gr.FillRoundRect(r.x, r.y, r.w, r.h, arc, arc, fill);
  } catch (eP1) {
    gr.FillSolidRect(r.x, r.y, r.w, r.h, fill);
  }
  try {
    gr.DrawRoundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1,
                     arc, arc, 1, edgeCol(lineA));
  } catch (eP2) {}
  try { gr.SetSmoothingMode(0); } catch (eP3) {}
}

function drawQualityBar(gr) {
  if (W < 440) return;
  var r = qualityRect();
  if (!r) return;
  var hot = qBarHot || hoverOn(r);
  drawPillBox(gr, r, hot, hot ? 235 : 190);

  var col = hot ? C.accent : C.text;
  var qLabel = qualityName(qualityAll);
  ctrText(gr, qLabel, F.small, col,
          { x: r.x + 8, y: r.y, w: Math.max(16, r.w - 24), h: r.h }, FLAG_LEFT);

  var ax = r.x + r.w - 14, ay = r.y + Math.round(r.h / 2) - 2;
  gr.DrawLine(ax, ay, ax + 4, ay + 4, 1, col);
  gr.DrawLine(ax + 8, ay, ax + 4, ay + 4, 1, col);
}

function qualityPickText(q) {
  var n = qualityName(q);
  var d = qualityHint(q);
  return d ? (n + ' · ' + d) : n;
}

function openQualityMenu(x, y) {
  var cur = qualityAll;
  var m = window.CreatePopupMenu();
  for (var i = 0; i < QUALITIES.length; i++) {
    var q = QUALITIES[i];
    var label = (q === 'auto')
      ? '自动（按脚本能力挑最高的）'
      : (qualityName(q) + (qualityHint(q) ? '　' + qualityHint(q) : ''));
    m.AppendMenuItem(MF_STRING | (q === cur ? MF_CHECKED : 0), 10 + i, label);
  }
  var sel = m.TrackPopupMenu(x, y);
  var idx = sel - 10;
  if (idx >= 0 && idx < QUALITIES.length) {
    setQuality(QUALITIES[idx]);
    repaint();
  }
}

function scriptBarRect() {
  if (L.headFallback) return L.fbScript || null;
  return scriptBoxRect();
}

function scriptBarHot(x, y) {
  var r = scriptBarRect();
  return !!(r && inRect(r, x, y));
}

function drawScriptBar(gr) {
  var r = scriptBarRect();
  if (!r) return;

  var pin = scriptPrefId(platform);
  var hot = scriptHot || hoverOn(r);

  drawPillBox(gr, r, hot && !pin, pin ? 220 : (hot ? 235 : 190));

  var col = pin ? C.accent : (hot ? C.text : C.dim);
  var sbText = scriptShort(platform);
  ctrText(gr, sbText, F.small, col,
          { x: r.x + 8, y: r.y, w: Math.max(16, r.w - 24), h: r.h }, FLAG_LEFT);

  var ax = r.x + r.w - 14, ay = r.y + Math.round(r.h / 2) - 2;
  gr.DrawLine(ax, ay, ax + 4, ay + 4, 1, col);
  gr.DrawLine(ax + 8, ay, ax + 4, ay + 4, 1, col);
}

function drawPlatformBar(gr) {
  var r = platformBoxRect();
  if (!r) return;
  var hot = platformHot || hoverOn(r);
  drawPillBox(gr, r, hot, hot ? 235 : 190);
  var col = hot ? C.accent : C.text;
  ctrText(gr, platformBoxText(), F.small, col,
          { x: r.x + 8, y: r.y, w: Math.max(16, r.w - 24), h: r.h }, FLAG_LEFT);
  var ax = r.x + r.w - 14, ay = r.y + Math.round(r.h / 2) - 2;
  gr.DrawLine(ax, ay, ax + 4, ay + 4, 1, col);
  gr.DrawLine(ax + 8, ay, ax + 4, ay + 4, 1, col);
}

function applyScript(id) {
  var label = id ? '' : '自动';
  if (id) {
    var list = scriptRuntimes();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) label = scriptName(list[i]);
    if (!label) label = id;
  }
  setProp('lx.script.' + platform, id || '');
  if (NM.lx && typeof NM.lx.clearResolveCache === 'function') NM.lx.clearResolveCache();
  setStatus(platformName() + ' 音源脚本：' + (label || '自动（加载顺序）'));
  repaint();
}

function openScriptMenu(x, y) {
  var list = scriptRuntimes();
  var cur = scriptPrefId(platform);
  var m = window.CreatePopupMenu();
  var ids = {};
  var next = 100;

  m.AppendMenuItem(MF_STRING | (cur ? 0 : MF_CHECKED), 1, '自动（按脚本加载顺序）');
  m.AppendMenuSeparator();

  var sup = [], rest = [];
  for (var i = 0; i < list.length; i++) {
    var rt = list[i];
    if (rt.sources && rt.sources[platform]) sup.push(rt); else rest.push(rt);
  }

  function addGroup(arr, gray) {
    for (var k = 0; k < arr.length; k++) {
      var r = arr[k];
      var label = scriptName(r);
      if (gray) label += '（不支持' + platformName(platform) + '）';
      m.AppendMenuItem(MF_STRING | (gray ? MF_GRAYED : 0) | (!gray && r.id === cur ? MF_CHECKED : 0),
                       next, label);
      if (!gray) ids[next] = r.id;
      next++;
    }
  }
  addGroup(sup, false);
  if (rest.length) {
    if (sup.length) m.AppendMenuSeparator();
    addGroup(rest, true);
  }
  if (!list.length) m.AppendMenuItem(MF_GRAYED, 2, '还没有加载到音源脚本');

  m.AppendMenuSeparator();
  m.AppendMenuItem(MF_STRING, 3, '重新加载音源脚本');
  m.AppendMenuItem(MF_STRING, 4, '打开音源脚本目录…');

  var sel = m.TrackPopupMenu(x, y);
  if (!sel) return;
  if (sel === 1) { applyScript(''); return; }
  if (ids[sel]) { applyScript(ids[sel]); return; }
  if (sel === 3) { reloadSources('音源脚本已重新加载'); repaint(); return; }
  if (sel === 4) { openScriptDirAction(); return; }
}

function drawBioPic(gr, g) {
  var p = g.pic;
  var iw = 0, ih = 0;
  if (bioPic) {
    try { iw = Number(bioPic.Width) || 0; ih = Number(bioPic.Height) || 0; } catch (e) { iw = 0; }
  }
  if (iw > 0 && ih > 0) {
    var s = Math.min(iw, ih);
    var sx = Math.round((iw - s) / 2), sy = Math.round((ih - s) / 2);
    var drawn = false;
    try { gr.DrawImage(bioPic, p.x, p.y, p.w, p.h, sx, sy, s, s, 0, 255); drawn = true; } catch (e) {}
    if (drawn) return;
  }
  gr.FillSolidRect(p.x, p.y, p.w, p.h, tint(C.panel2, 150));
  gr.DrawText(bioPicLoading ? '正在取歌手图片…' : (bioPicPath ? '图片读取失败' : '暂无歌手图片'),
                 F.small, C.dim, p.x, p.y, p.w, p.h, FLAG_CENTER);
}

function drawBioLeft(gr, g) {
  drawBioPic(gr, g);

  var head = !bioTracks.length
    ? (overlayLoading ? '热门歌曲 · 正在加载…' : '热门歌曲')
    : '热门歌曲 ' + bioShowCount() + ' / ' + (bioTotal || bioTracks.length);
  gr.DrawText(head, F.small, C.dim, g.listX, g.listY, g.listW, BIO_LIST_HEAD, FLAG_LEFT);

  bioSongClamp(g);
  var vis = bioSongVis(g);
  var rowsTop = g.listY + BIO_LIST_HEAD;
  var rightW = 46;

  for (var i = bioSongScroll; i < bioShowCount() && i < bioSongScroll + vis; i++) {
    var t = bioTracks[i];
    if (!t) continue;
    var ry = rowsTop + (i - bioSongScroll) * BIO_ROW_H;
    var on = i === bioSongSel;
    if (on) drawSelFrame(gr, g.listX, ry, g.listW, BIO_ROW_H, C.accent);

    var num = (i + 1 < 10 ? '0' : '') + (i + 1);
    gr.DrawText(num, F.small, on ? C.accent : C.dim, g.listX + 2, ry, 22, BIO_ROW_H, FLAG_RIGHT);
    gr.DrawText(String(t.title || ''), F.normal, on ? C.accent : C.text,
                   g.listX + 28, ry, Math.max(24, g.listW - 30 - rightW), BIO_ROW_H, FLAG_LEFT);
    gr.DrawText(durText(t.duration), F.small, C.dim,
                   g.listX + g.listW - rightW, ry, rightW - 4, BIO_ROW_H, FLAG_RIGHT);
  }

  if (!bioTracks.length && !overlayLoading) {
    gr.DrawText('没有取到热门歌曲', F.small, C.dim, g.listX, rowsTop, g.listW, BIO_ROW_H, FLAG_LEFT);
  }

  var mr = bioMoreRect(g);
  if (mr) {
    var label = bioSongsBusy ? '正在取更多…'
      : (bioShowCount() < bioTracks.length
          ? '更多…（+' + Math.min(BIO_PAGE, bioTracks.length - bioShowCount()) + ' 首）'
          : '更多…（加载全部）');
    gr.DrawText(label, F.small, bioMoreHot ? C.accent : C.dim, mr.x + 2, mr.y, mr.w, mr.h, FLAG_LEFT);
    var ul = Math.min(mr.w - 4, Math.round(estimateTextWidth(label, FONT_BASE)));
    gr.DrawLine(mr.x + 2, mr.y + mr.h - 3, mr.x + 2 + ul, mr.y + mr.h - 3, 1,
                bioMoreHot ? C.accent : A(C.line, 180));
  } else if (bioTracks.length && !bioHasMore()) {
    gr.DrawText('已全部显示', F.small, C.dim,
                   g.listX, rowsTop + vis * BIO_ROW_H + 2, g.listW, BIO_MORE_H - 6, FLAG_LEFT);
  }

  drawScrollbar(gr, 'biosongs', g.listX + g.listW - 3, rowsTop, vis * BIO_ROW_H,
                bioShowCount(), vis, bioSongScroll);
}

function probeCellTextShort(c) {
  if (!c) return '—';
  if (c.st === 'wait') return '·';
  if (c.st === 'run') return '…';
  if (c.st === 'ok') return '√ ' + (c.ms / 1000).toFixed(1) + 's';
  if (c.st === 'fail') return '×';
  if (c.st === 'undecl') return '—';
  return '—';
}

function probeCellText(c) {
  if (!c) return '—';
  if (c.st === 'wait') return '·';
  if (c.st === 'run') return '…';
  if (c.st === 'ok') return '√ 可用 ' + (c.ms / 1000).toFixed(1) + 's';
  if (c.st === 'fail') return '× 失败';
  if (c.st === 'undecl') return '—';
  return '—';
}

function probeFitText(s, maxW) {
  s = String(s == null ? '' : s);
  if (btnTextNeed(s) <= maxW) return s;
  var t = s;
  while (t.length > 1 && btnTextNeed(t + '…') > maxW) t = t.slice(0, t.length - 1);
  return t + '…';
}

function drawProbeCheck(gr, r, on, hot) {
  if (!r) return;
  drawCheckGlyph(gr, r, on, hot);
}

function drawProbeBody(gr, g, o) {
  o = o || {};
  var cTop = o.clipTop == null ? -100000 : o.clipTop;
  var cBot = o.clipBot == null ? 100000 : o.clipBot;
  function vis(y, h) { return (y >= cTop - 2) && (y + h <= cBot + 2); }

  var pr = probePickRectOf(g);
  if (pr && vis(pr.y, pr.h)) {
    var ph = hoverOn(pr);
    drawPillBox(gr, pr, ph, ph ? 235 : 190);
    var avail = Math.max(20, pr.w - 28);
    var plab = '检测音源：' + probeScriptLabel();
    if (btnTextNeed(plab) > avail && btnTextNeed(probeScriptLabel()) <= avail) {
      plab = probeScriptLabel();
    }
    gr.DrawText(probeFitText(plab, avail), F.small,
                   ph ? C.accent : C.text, pr.x + 8, pr.y,
                   avail, pr.h, FLAG_LEFT);
    var pax = pr.x + pr.w - 15, pay = pr.y + Math.round(pr.h / 2) - 2;
    var pac = ph ? C.accent : C.dim;
    gr.DrawLine(pax, pay, pax + 4, pay + 4, 1, pac);
    gr.DrawLine(pax + 8, pay, pax + 4, pay + 4, 1, pac);
  }

  var qi, qj, si, vi;

  if (vis(g.top, g.headRowH)) {
    gr.FillSolidRect(g.x0, g.top, g.tw, g.headRowH, tableFill());
    gr.DrawText('音源设置', F.small, C.text, g.x0, g.top, g.nameW, g.headRowH, FLAG_CENTER);
    for (qi = 0; qi < PROBE_Q.length; qi++) {
      var hq = probeQHeadRect(g, qi);
      var qon = probeQOn(PROBE_Q[qi]);
      var qhot = hoverOn(hq.hit);
      var qcol = C.text;
      var qbx = g.x0 + g.nameW + qi * g.colW;
      if (hq.twoLine) {
        var qslab = PROBE_Q_SHORT[PROBE_Q[qi]] || PROBE_Q_LABEL[PROBE_Q[qi]] || PROBE_Q[qi];
        drawProbeCheck(gr, hq.box, qon, qhot);
        gr.DrawText(qslab, F.small, qcol,
                       hq.label.x, hq.label.y, hq.label.w, hq.label.h, FLAG_CENTER);
      } else {
        var qlab = probeHeadLabel(gr, g, qi);
        var qtw = textWidthOf(gr, qlab, F.small);
        var qgw = PROBE_CHECK + PROBE_CHECK_GAP + qtw;
        var qgx = qbx + Math.max(1, Math.round((g.colW - qgw) / 2));
        drawProbeCheck(gr, { x: qgx, y: hq.box.y, w: PROBE_CHECK, h: PROBE_CHECK }, qon, qhot);
        gr.DrawText(qlab, F.small, qcol,
                       qgx + PROBE_CHECK + PROBE_CHECK_GAP, hq.label.y,
                       qtw + 6, hq.label.h, FLAG_LEFT);
      }
    }
  }

  if (vis(g.top + g.headRowH, g.tableH - g.headRowH)) {
    gr.FillSolidRect(g.x0, g.top + g.headRowH, g.nameW, Math.max(0, g.tableH - g.headRowH), tableFill());
  }

  var y = g.top + g.headRowH;
  for (si = 0; si < PROBE_SRC.length; si++) {
    if (vis(y, g.rowH)) {
      var p = PROBE_SRC[si];
      var pon = probePOn(p);
      var np = probePNameRect(g, si);
      var nhot = hoverOn(np.hit);
      var nmS = probeFitText(probeName(p), g.nameW - 24 - PROBE_CHECK);
      var nmTw = btnTextNeed(nmS);
      var nmGap = 6;
      var nmTot = nmTw + nmGap + PROBE_CHECK;
      var nmX = Math.round(g.x0 + (g.nameW - nmTot) / 2);
      if (nmX < g.x0 + 2) nmX = g.x0 + 2;
      var nmBy = y + Math.round((g.rowH - PROBE_CHECK) / 2);
      gr.DrawText(nmS, F.small,
                     pon ? (nhot ? C.accent : C.text) : C.text,
                     nmX, y, nmTw + 4, g.rowH, FLAG_LEFT);
      drawProbeCheck(gr, { x: nmX + nmTw + nmGap, y: nmBy, w: PROBE_CHECK, h: PROBE_CHECK }, pon, nhot);
      for (qj = 0; qj < PROBE_Q.length; qj++) {
        var c = probeCell(p, PROBE_Q[qj]);
        var off = !pon || !probeQOn(PROBE_Q[qj]);
        var col = off ? C.text
                : c.st === 'ok' ? C.accent
                : c.st === 'fail' ? C.err
                : C.text;
        gr.DrawText(off ? '—' : (g.colW < 68 ? probeCellTextShort(c) : probeCellText(c)),
                       F.small, col,
                       g.x0 + g.nameW + qj * g.colW, y, g.colW, g.rowH, FLAG_CENTER);
      }
    }
    y += g.rowH;
  }

  var hy = g.top + g.headRowH;
  if (g.top >= cTop - 1 && g.top <= cBot + 1) {
    gr.FillSolidRect(g.x0, g.top, g.tw, 1, tableRuleCol(true));
  }
  if (hy >= cTop - 1 && hy <= cBot + 1) {
    gr.FillSolidRect(g.x0, hy, g.tw, 1, tableRuleCol(true));
  }
  for (si = 1; si < PROBE_SRC.length; si++) {
    var ly = hy + si * g.rowH;
    if (ly >= cTop - 1 && ly <= cBot + 1) {
      gr.FillSolidRect(g.x0, ly, g.tw, 1, tableRuleCol(false));
    }
  }
  var by2 = g.top + g.tableH;
  if (by2 >= cTop - 1 && by2 <= cBot + 1) {
    gr.FillSolidRect(g.x0, by2, g.tw, 1, tableRuleCol(true));
  }
  var vy0 = Math.max(g.top, cTop);
  var vy1 = Math.min(g.top + g.tableH, cBot);
  if (vy1 > vy0) {
    for (vi = 0; vi < PROBE_Q.length; vi++) {
      var vx = g.x0 + g.nameW + vi * g.colW;
      gr.FillSolidRect(vx, vy0, 1, vy1 - vy0, tableRuleCol(false));
    }
  }

  var lg = probeLegendLines();
  for (si = 0; si < lg.length; si++) {
    var lyy = g.legendY + si * PROBE_LEGEND_H;
    if (!vis(lyy, PROBE_LEGEND_H)) continue;
    gr.DrawText(lg[si], F.tiny, C.text,
                   g.x0, lyy, g.w, PROBE_LEGEND_H, FLAG_LEFT);
  }
  var nl = probeNoteLines(g.w);
  for (si = 0; si < nl.length; si++) {
    var ny = g.legendY + g.legendH + 6 + si * PROBE_LEGEND_H;
    if (!vis(ny, PROBE_LEGEND_H)) continue;
    gr.DrawText(nl[si].t, F.tiny, probeNote ? C.err : C.text,
                   g.x0, ny, g.w, PROBE_LEGEND_H, FLAG_LEFT);
  }

  var b = probeRunRectOf(g);
  var sb = probeStopRectOf(g);
  var pairBox = (b && sb && Math.abs(b.y - sb.y) <= 1 &&
                 Math.abs(sb.x - (b.x + b.w)) <= 10)
    ? hitsBox([{ rect: b }, { rect: sb }], 3) : null;
  if (pairBox && vis(pairBox.y, pairBox.h)) drawGroupBox(gr, pairBox, 8, false);

  if (b && vis(b.y, b.h)) {
    var bhot = hoverOn(b);
    if (pairBox) drawSegSlider(gr, b, segBtnFill(bhot), 6);
    else drawCapsuleBtn(gr, b, bhot, probeBusy);
    gr.DrawText(probeBusy ? '检测中…' : (probeAt ? '重新检测' : '开始检测'), F.small,
                   probeBusy ? C.text : (bhot ? C.accent : C.text),
                   b.x, b.y, b.w, b.h, FLAG_CENTER);
  }

  if (sb && vis(sb.y, sb.h)) {
    var sOn = probeBusy && hoverOn(sb);
    if (pairBox) drawSegSlider(gr, sb, probeBusy ? segBtnFill(sOn) : 0, 6);
    else drawCapsuleBtn(gr, sb, sOn, !probeBusy);
    gr.DrawText('停止检测', F.small,
                   !probeBusy ? C.text : (sOn ? C.err : C.text),
                   sb.x, sb.y, sb.w, sb.h, FLAG_CENTER);
  }

  var il = probeInfoLines(g.w);
  for (si = 0; si < il.length; si++) {
    var iy = g.infoY + si * PROBE_LEGEND_H;
    if (!vis(iy, PROBE_LEGEND_H)) continue;
    gr.DrawText(il[si].t, F.tiny, probeBusy ? C.accent : C.text,
                   g.x0, iy, g.w, PROBE_LEGEND_H, FLAG_LEFT);
  }
}

function scopeLine() {
  var scope = probeScriptId() ? ('只测 ' + probeScriptLabel() + ' · ') : '';
  if (probeBusy) return scope + probeMsg;
  return probeAt ? (scope + probeClock(probeAt) + ' · ' + probeSummary()) : (scope + probeMsg);
}

function drawProbeOverlay(gr, r) {
  var g = probeGeom();
  if (!g) return;

  gr.DrawText('音源音质检测', F.head, C.accent,
                 r.x + 14, r.y + 6, Math.max(40, r.w - 70), 24, FLAG_LEFT);
  gr.DrawText(scopeLine(), F.small, C.text, r.x + 14, r.y + 28,
                 Math.max(40, r.w - 60), 20, FLAG_LEFT);
  gr.DrawLine(r.x + 10, r.y + 50, r.x + r.w - 10, r.y + 50, 1, A(C.line, 220));

  drawProbeBody(gr, g, { clipTop: r.y + 50, clipBot: r.y + r.h - 6 });

  var cb = overlayCloseRect();
  if (cb) {
    var chot = hoverOn(cb);
    gr.DrawText(IC_CLOSE, F.mdl2, chot ? C.err : C.dim, cb.x, cb.y, cb.w, cb.h, FLAG_CENTER);
  }
}

function drawOverlay(gr) {
  if (!overlay) return;
  var r = L.overlay;
  if (!r || r.h < 60) return;

  if (overlay === 'probe') {
    drawProbeOverlay(gr, r);
    return;
  }

  var headH = overlayHeadH(r);
  if (headH > 0) {
    gr.DrawText(overlayName || '', F.head, C.accent,
                   r.x + 14, r.y + 6, Math.max(40, r.w - 70), 24, FLAG_LEFT);
    if (overlaySubject) {
      gr.DrawText(overlaySubject, F.small, C.dim,
                     r.x + 14, r.y + 28, Math.max(40, r.w - 28), 20, FLAG_LEFT);
    }
    gr.DrawLine(r.x + 10, r.y + 50, r.x + r.w - 10, r.y + 50, 1, A(C.line, 220));
  }

  var top = overlayTopY();
  var bottom = overlayBottomY();
  var lineH = overlayLineH();

  var g = overlayTextGeom();
  var bio = g.bio || null;

  var bar = overlay === 'bio' ? bioIconBar() : null;
  if (bar) {
    gr.DrawText(overlaySubject || overlayBioName || '', F.small, C.text,
                   bar.x, bar.y, Math.max(40, bar.w - 96), bar.h, FLAG_LEFT);
    top = bar.y + bar.h + 6;
  }

  var vis = Math.max(1, Math.floor((bottom - top) / lineH));

  if (overlayHeadRows() > 0) {
    var hy = r.y + 6;
    gr.DrawText(overlayName || '', F.head, C.accent,
                   g.x0, hy, Math.max(40, g.colW - 20), lineH + 4, FLAG_LEFT);
    if (overlaySubject) {
      gr.DrawText(overlaySubject, F.small, C.dim,
                     g.x0, hy + lineH, Math.max(40, g.colW - 10), lineH, FLAG_LEFT);
    }
  }

  if (bio && bio.split) {
    drawBioLeft(gr, bio);
    gr.DrawLine(bio.sepX, bio.top - 4, bio.sepX, bottom, 1, A(C.line, 170));
  }

  if (g.n > 1) {
    var sepX = Math.round(g.x0 + g.colW + g.gap / 2);
    gr.DrawLine(sepX, top - 4, sepX, bottom, 1, A(C.line, 170));
  }

  for (var c = 0; c < overlayCols.length; c++) {
    var lines = overlayCols[c];
    var cx = g.x0 + c * (g.colW + g.gap);
    for (var i = overlayScroll; i < lines.length && i < overlayScroll + vis; i++) {
      var ln = lines[i];
      if (!ln || !ln.t) continue;
      var col = ln.c === 'head' ? C.accent : (ln.c === 'err' ? C.err : (ln.c === 'dim' ? C.dim : C.text));
      var font = ln.c === 'head' ? F.small : F.normal;
      gr.DrawText(ln.t, font, col,
                     cx, top + (i - overlayScroll) * lineH, g.colW, lineH, FLAG_LEFT);
    }
  }

  drawScrollbar(gr, 'overlay', r.x + r.w - 7, top, bottom - top, overlayRowCount(), vis, overlayScroll);
  var cb = overlayCloseRect();
  if (cb) {
    var chot = hoverOn(cb);
    gr.DrawText(IC_CLOSE, F.mdl2, chot ? C.err : C.dim, cb.x, cb.y, cb.w, cb.h, FLAG_CENTER);
  }

}

var setVer = 0;
var setLayoutCache = null;
var setLayoutKey = '';

function setProp(k, v) {
  try { setP(k, String(v)); } catch (e) {}
  setVer++;
  setLayoutCache = null;
  rowLinesCache = 0;
  rowGapCache = null;
  rightRowGapCache = null;
}

function openSettings() {
  if (editKind) endEdit();
  if (overlay === 'probe' && probeBusy) probeCancel();
  overlay = '';
  setOpen = true;
  setScroll = 0;
  setDrag = '';
  setHot = '';
  repaint();
}

function closeSettings() {
  if (editKind) endEdit();

  setOpen = false;
  g_needClear = true;
  setDrag = '';
  setHot = '';
  repaint();
}

var setOpen = false;
var setScroll = 0;
var setDrag = '';
var setCat = 'look';
var setHot = '';

var SET_HEAD_H = 62;
var SET_CAT_BAR_W = 480;
var SET_SEC_H = 26;
var SET_ROW_SEG = 38;
var SET_ROW_SLIDER = 46;
var SET_ROW_SLIDER_IN = 42;
var SET_ROW_SWATCH = 46;
var SET_ROW_BTN = 32;
var SET_ROW_NOTE = 28;
var SET_ROW_TEXT = 40;
var SET_WHEEL_STEP = 46;
var SET_CTL_X = 110;
var SET_CTL_MAX = 360;

function ctlWidth(w) {
  return Math.min(SET_CTL_MAX, Math.max(60, w - SET_CTL_X - 64));
}

function ctlBox(x, w) {
  return [x + SET_CTL_X, ctlWidth(w)];
}

var HUE_PRESETS = [
  { v: -1, name: '不染色' },
  { v: 210, name: '钢蓝' },
  { v: 265, name: '紫罗兰' },
  { v: 150, name: '松绿' },
  { v: 30, name: '暖棕' },
  { v: 330, name: '玫红' },
  { v: 185, name: '青' },
  { v: 45, name: '琥珀' }
];

var SET_CATS = [
  { id: 'look', name: '外观', hint: '缩放、字号、配色、封面背景与底图参数、曲目清单行数、音源平台、音质。改完立刻生效。' },
  { id: 'src', name: '音源', hint: '播放方式（在线流播 / 边下边播 / 下完再播）、流播封面挂载、曲目信息广播（把歌手 / 歌名推给皮肤面板）、让 ESLyric 代搜歌词、缓存 / 音源目录、扩展名检测、播放音源、全局音质、在线音源网址。目录留空用默认。' },
  { id: 'tag', name: '标签', hint: '封面嵌入音频、同时写同名 jpg；苹果标签源（可选，逐字段勾选，含古典作品 / 乐章）。播放方式与流播封面推送在「音源」页。' },
  { id: 'lyrics', name: '歌词', hint: '自动下载歌词、逐字歌词优先、歌词优先平台、合并翻译歌词。歌词默认保存到 profile\\lyrics。' },
  { id: 'probe', name: '检测', hint: '音源音质检测：各平台到底能出哪几档。左栏不用关，右栏勾平台 / 档位、选脚本、开始 / 停止检测。' },
  { id: 'maint', name: '维护', hint: '刷新列表 / 清缓存 / 诊断日志 / Node 下载地址。' },
  { id: 'account', name: '账号', hint: '六个平台账号登录：由内置 Node 打开本机浏览器，完成网页登录后自动抓取 Cookie 并注入。' }
];

function propStr(k, d) {
  var v = '';
  try { v = getP(k, d); } catch (e) { v = d; }
  return v == null ? String(d) : String(v);
}

function propOn(k, d) {
  return propStr(k, d) !== '0';
}

function catIndexOf(id) {
  for (var i = 0; i < SET_CATS.length; i++) if (SET_CATS[i].id === id) return i;
  return 0;
}

function shiftCat(step) {
  var i = clamp(catIndexOf(setCat) + step, 0, SET_CATS.length - 1);
  if (SET_CATS[i].id === setCat) return;
  setCat = SET_CATS[i].id;
  setScroll = 0;
  repaint();
}

function refreshBgFx(retheme) {
  if (retheme) applyTheme(true);
  buildBackdrop();
  repaint();
}

function setBgArt(on) {
  setProp('lx.bgArt', on ? '1' : '0');
  applyTheme(true);
  if (on) {
    bgArtKey = '';
    refreshBackground(true);
  } else {
    var a0 = bgArt;
    bgArt = null; bgArtKey = '';
    disposeObj(a0);
    dropBackdrop();
  }
  setStatus(on ? '已开启封面背景' : '已关闭封面背景（配色跟随 foobar2000）');
  g_eraseOwn = null;
  syncEraseMode();
  try { window.Repaint(true); } catch (eRepaint) { repaint(); }
}

function refreshCurrentPage() {
  if (viewMode === 'similar') { openSimilarSongs(similarSeed || similarSeedTrack()); return; }
  if (tab === 0) loadBoard();
  else if (tab === 1) { if (hotMode) loadHot(true); else openSearchAgain(); }
  else if (isFavTab()) loadFavorites(true);
  else if (isBrowseTab() && collMode === 'top') loadRecommend(true);
  else if (isBrowseTab() && collIndex >= 0) loadCollTracks(collIndex);
  else if (isBrowseTab()) runBrowseSearch();
}

function setSlider(o) {
  return { kind: 'slider', inline: true, id: o.id, label: o.label,
           off: !!o.off,
           min: o.min === undefined ? 0 : o.min,
           max: o.max === undefined ? 100 : o.max,
           value: o.value(),
           fmt: o.fmt || function (v) { return v + '%'; },
           onSet: function (v) { setProp(o.key, v); if (o.after) o.after(); else repaint(); } };
}

var ACCOUNT_SOURCES = ['wy', 'tx', 'kg', 'kw', 'mg', 'qs'];
var ACCOUNT_NAMES = { wy: '网易云', tx: '腾讯', kg: '酷狗', kw: '酷我', mg: '咪咕', qs: '汽水' };
var ACCOUNT_TABLE_NAMES = { wy: '网易', tx: '腾讯', kg: '酷狗', kw: '酷我', mg: '咪咕', qs: '汽水' };
var ACCOUNT_TABLE_HEAD_H = 38;
var ACCOUNT_TABLE_ROW_H = 38;
var ACCOUNT_TABLE_COLS = 6;
var ACCOUNT_TABLE_BTN_W = 52;
var ACCOUNT_TABLE_BTN_H = 26;
var ACCOUNT_UI = {};
var ACCOUNT_PROFILES = {};
var ACCOUNT_PROFILE_PENDING = {};

function accountUi(src) {
  var u = ACCOUNT_UI[src];
  if (!u) u = ACCOUNT_UI[src] = { busy: false, phase: '', err: '', timer: 0, pollN: 0 };
  return u;
}

function accountCookie(src) {
  try { return String(getP('lx.cookie.' + src, '') || '').trim(); } catch (e) { return ''; }
}

function accountCookieVal(src, name) {
  var ck = accountCookie(src);
  var parts = String(ck || '').split(';');
  var target = String(name);
  for (var i = 0; i < parts.length; i++) {
    var cut = parts[i].indexOf('=');
    if (cut <= 0) continue;
    if (parts[i].slice(0, cut).trim() !== target) continue;
    var v = parts[i].slice(cut + 1).trim().replace(/^"|"$/g, '');
    try { return decodeURIComponent(v); } catch (e) { return v; }
  }
  return '';
}

function accountFallbackName(src) {
  var id = '', nick = '';
  if (src === 'tx') {
    id = String(accountCookieVal('tx', 'uin') || accountCookieVal('tx', 'qm_str_musicid') || '')
      .replace(/^o/i, '').replace(/\D/g, '');
    return id ? ('QQ ' + id) : '';
  }
  if (src === 'kg') {
    var raw = accountCookieVal('kg', 'KuGoo') || accountCookieVal('kg', 'kugou') || '';
    var mn = /(?:^|&)NickName=([^&]+)/i.exec(raw);
    if (mn) { try { nick = decodeURIComponent(mn[1]); } catch (e) { nick = mn[1]; } }
    var mi = /(?:^|&)Kugoo(?:I)?ID=(\d+)/i.exec(raw);
    id = mi ? mi[1] : String(accountCookieVal('kg', 'userid') || '').replace(/\D/g, '');
    return nick || (id ? ('酷狗 ' + id) : '');
  }
  if (src === 'kw') {
    id = String(accountCookieVal('kw', 'userid') || accountCookieVal('kw', 'uid') || '').replace(/\D/g, '');
    nick = accountCookieVal('kw', 'nickname') || accountCookieVal('kw', 'username') || '';
    return nick || (id ? ('酷我 ' + id) : '');
  }
  if (src === 'mg') {
    id = String(accountCookieVal('mg', 'mg_auth_uid') || accountCookieVal('mg', 'USER_ID') || '').replace(/\D/g, '');
    nick = accountCookieVal('mg', 'nickname') || accountCookieVal('mg', 'USER_NAME') || '';
    return nick || (id ? ('咪咕 ' + id) : '');
  }
  return '';
}

function accountProfileOf(src) {
  var ck = accountCookie(src);
  if (!ck) return null;
  var p = ACCOUNT_PROFILES[src];
  return (p && p.ck === ck) ? p : null;
}

function accountEnsureProfiles() {
  for (var i = 0; i < ACCOUNT_SOURCES.length; i++) {
    var src = ACCOUNT_SOURCES[i], ck = accountCookie(src);
    if (!ck) {
      delete ACCOUNT_PROFILES[src];
      delete ACCOUNT_PROFILE_PENDING[src];
      continue;
    }
    var cached = ACCOUNT_PROFILES[src];
    if (cached && cached.ck === ck) continue;
    if (ACCOUNT_PROFILE_PENDING[src] === ck) continue;
    ACCOUNT_PROFILE_PENDING[src] = ck;
    (function (src2, ck2) {
      var req;
      try {
        if (NM && NM.providers && typeof NM.providers.accountProfile === 'function') {
          req = Promise.resolve(NM.providers.accountProfile(src2));
        } else {
          req = Promise.reject(new Error('缺少账号资料接口'));
        }
      } catch (e) { req = Promise.reject(e); }
      req.then(function (info) {
        if (accountCookie(src2) !== ck2) return;
        ACCOUNT_PROFILES[src2] = {
          ck: ck2,
          nickname: String((info && info.nickname) || ''),
          member: String((info && info.member) || '未知')
        };
      }, function () {
        if (accountCookie(src2) !== ck2) return;
        ACCOUNT_PROFILES[src2] = { ck: ck2, nickname: '', member: '未知' };
      }).then(function () {
        if (ACCOUNT_PROFILE_PENDING[src2] === ck2) ACCOUNT_PROFILE_PENDING[src2] = '';
        repaint();
      });
    })(src, ck);
  }
}

function accountNameView(src) {
  if (!accountCookie(src)) return '—';
  var p = accountProfileOf(src);
  if (p && p.nickname) return p.nickname;
  var fb = accountFallbackName(src);
  if (fb) return fb;
  return (ACCOUNT_PROFILE_PENDING[src] === accountCookie(src)) ? '…' : '已登录';
}

function accountMemberView(src) {
  if (!accountCookie(src)) return { text: '—', col: C.dim };
  var p = accountProfileOf(src);
  if (!p) return { text: '…', col: C.dim };
  var t = p.member || '未知';
  var col = (t === 'VIP' || t === 'SVIP' || t === '音乐包') ? C.accent : ((t === '未知') ? C.dim : C.text);
  return { text: t, col: col };
}

function accountClearTimer(u) {
  if (u && u.timer) { try { clearTimeout(u.timer); } catch (e) {} u.timer = 0; }
}

function accountStateView(src) {
  var u = accountUi(src);
  if (u.busy) return { text: u.phase || '登录中…', col: C.accent };
  if (u.err) return { text: '失败', col: C.err };
  if (accountCookie(src)) return { text: '已登录', col: C.accent };
  return { text: '未登录', col: C.dim };
}

function accountSig() {
  var out = '';
  for (var i = 0; i < ACCOUNT_SOURCES.length; i++) {
    var s = ACCOUNT_SOURCES[i], u = accountUi(s);
    out += '|' + s + (u.busy ? 'b' : '') + (accountCookie(s) ? '1' : '0') +
           ':' + (u.phase || '') + ':' + (u.err || '');
  }
  return out;
}

function accountSections() {
  accountEnsureProfiles();
  var rows = [];
  rows.push({ kind: 'note', text: '点「登录」会由 Lxbox 内置 Node 启动本机 Microsoft Edge / Google Chrome 的独立登录窗口；在网页中完成登录后自动抓取 Cookie 并注入，随后关闭窗口。登录窗口最长等待 5 分钟，期间可点「取消」。' });
  var items = [];
  for (var i = 0; i < ACCOUNT_SOURCES.length; i++) {
    var src = ACCOUNT_SOURCES[i], u = accountUi(src);
    var id, label;
    if (u.busy) { id = 'accCancel:' + src; label = '取消'; }
    else if (accountCookie(src)) { id = 'accClear:' + src; label = '退出'; }
    else { id = 'accLogin:' + src; label = '登录'; }
    items.push({ src: src, id: id, label: label });
  }
  rows.push({ kind: 'accounttable', items: items });
  rows.push({ kind: 'note', text: 'Cookie 注入范围：在线接口请求（网易云 / 腾讯 / 酷狗 / 酷我 / 咪咕）和支持 @tx_cookie / @wy_cookie 注释的音源脚本。汽水（qs）登录态会抓取并保存，但当前内嵌的汽水引擎取链不依赖 Cookie，音质不会因此提升。' });
  return [{ cat: 'account', rows: rows }];
}

function accountEnsureBridgeCookieSupport() {
  var info = bridgeInfo();
  if (!info) return Promise.resolve(false);
  return bridgeStatusRaw(info).then(function (j) {
    if (j && j.ok && j.cookieLogin) return true;
    try { bridgeKillPort(info.port); } catch (eK) {}
    BRIDGE_ALIVE = false;
    BRIDGE_START_PROMISE = null;
    return new Promise(function (done) {
      setTimeout(function () {
        bridgeEnsureStarted().then(function (ok) {
          var i2 = bridgeInfo();
          if (!ok || !i2) { done(false); return; }
          bridgeStatusRaw(i2).then(function (j2) {
            done(!!(j2 && j2.ok && j2.cookieLogin));
          }, function () { done(false); });
        }, function () { done(false); });
      }, 1200);
    });
  }, function () { return false; });
}

function accountBridgeCall(route, method, src) {
  if (!nodeEffectivePath()) return Promise.reject(new Error('缺少内置 Node，请先到「维护」页安装'));
  return bridgeEnsureStarted().then(function (ok) {
    if (!ok) throw new Error('在线桥未启动');
    return accountEnsureBridgeCookieSupport();
  }).then(function (cap) {
    if (!cap) throw new Error('在线桥不支持账号登录（请稍后重试或重载 foobar2000）');
    var info = bridgeInfo();
    if (!info) throw new Error('在线桥未启动');
    var url = 'http://127.0.0.1:' + info.port + route +
              '?k=' + encodeURIComponent(info.key) +
              (src ? '&source=' + encodeURIComponent(src) : '');
    var opt = {
      url: url,
      method: method,
      headers: { 'Content-Type': 'application/json' },
      timeout: 20000
    };
    return NM.http.request(opt);
  }).then(function (r) {
    var j = null;
    try { j = JSON.parse((r && r.body) || '{}'); } catch (e) {}
    if (!j || !j.ok) throw new Error((j && j.error) || '在线桥请求失败');
    return j;
  });
}

function accountSyncCookiesBridge() {
  var all = {};
  for (var i = 0; i < ACCOUNT_SOURCES.length; i++) {
    var s = ACCOUNT_SOURCES[i];
    var ck = accountCookie(s);
    if (ck) all[s] = ck;
  }
  var dir = '';
  try { dir = bridgePaths(bridgeProfilePath()).data; } catch (e) {}
  if (dir) {
    try {
      if (!utils.IsDirectory(dir)) utils.CreateFolder(dir);
      utils.WriteTextFile(dir + '\\cookies.json', JSON.stringify(all, null, 2));
    } catch (e2) {}
  }
  var info = null;
  try { info = bridgeInfo(); } catch (e3) {}
  if (info) {
    try {
      NM.http.request({
        url: 'http://127.0.0.1:' + info.port + '/lx/cookies?k=' + encodeURIComponent(info.key),
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cookies: all }),
        timeout: 8000
      }).catch(function () {});
    } catch (e4) {}
  }
}

function accountPoll(src) {
  var u = accountUi(src);
  accountClearTimer(u);
  u.pollN = 0;
  function tick() {
    if (!u.busy) return;
    u.pollN++;
    accountBridgeCall('/lx/cookie/status', 'GET', src).then(function (j) {
      if (!u.busy) return;
      var st = j.state || {};
      var name = ACCOUNT_NAMES[src] || src;
      if (st.status === 'waiting' || st.status === 'starting') {
        var nextPhase = st.message || '请在浏览器中完成登录…';
        if (u.phase !== nextPhase) { u.phase = nextPhase; repaint(); }
        if (u.pollN > 300) {
          accountCancel(src, true);
          setStatus('「' + name + '」登录超时，已取消', true);
          return;
        }
        u.timer = setTimeout(tick, 1200);
        return;
      }
      if (st.status === 'done' && st.cookie) {
        accountClearTimer(u);
        u.busy = false; u.phase = ''; u.err = '';
        setProp('lx.cookie.' + src, st.cookie);
        accountSyncCookiesBridge();
        var info = null;
        try { info = bridgeInfo(); } catch (eI) {}
        if (info) {
          try {
            NM.http.request({
              url: 'http://127.0.0.1:' + info.port + '/lx/cookie/ack?k=' + encodeURIComponent(info.key) + '&source=' + encodeURIComponent(src),
              method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', timeout: 5000
            }).catch(function () {});
          } catch (eA) {}
        }
        try { reloadSources('「' + name + '」已登录，Cookie 已注入'); } catch (eR) {}
        repaint();
        return;
      }
      if (st.status === 'cancelled') {
        accountClearTimer(u);
        u.busy = false; u.phase = ''; u.err = '';
        setStatus('已取消「' + name + '」登录');
        repaint();
        return;
      }
      throw new Error(st.message || '登录失败');
    }).catch(function (e) {
      if (!u.busy) return;
      accountClearTimer(u);
      var name = ACCOUNT_NAMES[src] || src;
      u.busy = false; u.phase = ''; u.err = (e && e.message) || String(e);
      setStatus(name + ' 登录失败：' + u.err, true);
      repaint();
    });
  }
  tick();
}

function accountLogin(src) {
  var u = accountUi(src);
  if (u.busy) return;
  var name = ACCOUNT_NAMES[src] || src;
  if (!nodeEffectivePath()) {
    u.err = '缺少内置 Node，请先到「维护」页安装';
    setStatus(name + ' 登录失败：' + u.err, true);
    repaint();
    return;
  }
  u.busy = true; u.phase = '准备中…'; u.err = ''; u.pollN = 0;
  setStatus('正在为「' + name + '」打开浏览器登录窗口…');
  repaint();
  accountBridgeCall('/lx/cookie/login', 'POST', src).then(function (j) {
    if (!u.busy) return;
    var st = j.state || {};
    if (st.status === 'error') throw new Error(st.message || '启动失败');
    u.phase = st.message || '请在浏览器中完成登录…';
    repaint();
    accountPoll(src);
  }).catch(function (e) {
    if (!u.busy) return;
    u.busy = false; u.phase = ''; u.err = (e && e.message) || String(e);
    setStatus(name + ' 登录失败：' + u.err, true);
    repaint();
  });
}

function accountCancel(src, silent) {
  var u = accountUi(src);
  var name = ACCOUNT_NAMES[src] || src;
  accountClearTimer(u);
  u.busy = false; u.phase = '';
  try {
    accountBridgeCall('/lx/cookie/cancel', 'POST', src).catch(function () {});
  } catch (e) {}
  if (!silent) setStatus('已取消「' + name + '」登录');
  repaint();
}

function accountClear(src) {
  var u = accountUi(src);
  if (u.busy) return;
  var name = ACCOUNT_NAMES[src] || src;
  if (!accountCookie(src)) { setStatus('「' + name + '」当前未登录'); repaint(); return; }
  setProp('lx.cookie.' + src, '');
  u.err = ''; u.phase = '';
  accountSyncCookiesBridge();
  try { reloadSources('已退出「' + name + '」'); } catch (e) {}
  setStatus('已退出「' + name + '」登录，Cookie 已清除');
  repaint();
}

function settingsSections() {
  return [].concat(
    lookSections(),
    srcSections(),
    tagSections(),
    lyricSections(),
    [{ cat: 'probe', rows: [] }],
    maintSections(),
    accountSections()
  );
}

function lookSections() {
  var secs = [
    { cat: 'look', rows: [
      { kind: 'slider', inline: true, id: 'uiscale', label: '界面缩放',
        min: 0, max: UI_SCALE_STEPS.length, value: uiScaleStepIndex(),
        ticks: UI_SCALE_STEPS.length + 1, applyOnRelease: true,
        fmt: function (v) { return uiScaleStepLabel(v); },
        onSet: function (v) {
          var opts = uiScaleStepOptions();
          var idx = Math.round(Number(v) || 0);
          if (idx < 0) idx = 0;
          if (idx > opts.length - 1) idx = opts.length - 1;
          if (opts[idx] === uiScaleProp()) return;
          applyUiScaleChoice(opts[idx]);
        } },
      { kind: 'slider', inline: true, id: 'fontsize', label: '字体字号',
        min: FONT_MIN, max: FONT_MAX, value: FONT_BASE,
        fmt: function (v) { return v + ' px'; },
        onSet: function (v) {
          setProp('lx.fontSize', v);
          applyUiScale();
          setStatus('字体字号：' + v + ' px');
        } },
      { kind: 'seg', id: 'fontsrc', label: '字体样式', value: fontSrcMode(),
        options: [['def', '默认'], ['dui', '跟随DUI'], ['custom', '自定义']],
        onPick: function (v) {
          if (v === 'custom') {
            var fam = uiFontName();
            var def = null;
            try { def = gdi.Font(fam, fpx(FONT_BASE), 0); } catch (eFD) { def = null; }
            var picked = null;
            try { picked = utils.FontPicker(def); } catch (eFP) {
              setStatus('打开系统字体对话框失败', true);
              repaint();
              return;
            }
            if (!picked || picked === def) return;
            var cand = '';
            try { cand = String(picked.Name || ''); } catch (eFP2) { cand = ''; }
            if (!cand) return;
            var ok = false;
            try { ok = utils.CheckFont(cand); } catch (eFP3) { ok = false; }
            if (!ok) {
              setStatus('系统里找不到字体「' + cand + '」，已放弃', true);
              repaint();
              return;
            }
            setProp('lx.fontCustom', cand);
            setProp('lx.fontSrc', 'custom');
            applyUiScale();
            setStatus('字体样式：自定义「' + cand + '」');
          } else {
            setProp('lx.fontSrc', v);
            applyUiScale();
            setStatus('字体样式：' + fontSrcName(v));
          }
        } },
      { kind: 'seg', id: 'theme', label: '配色', value: themeMode(), hide: !bgArtEnabled(),
        options: [['auto', '跟随系统'], ['dark', '深色'], ['light', '浅色']],
        onPick: function (v) {
          setProp('lx.theme', v);
          refreshBgFx(true);
          setStatus('配色：' + themeLabel(v));
        } },
      { kind: 'seg', id: 'fadebottom', label: '底部渐隐带',
        value: fadeBottom ? '1' : '0',
        options: [['1', '显示'], ['0', '隐藏']],
        onPick: function (v) {
          setProp('lx.fadeBottom', v === '1' ? 1 : 0);
          fadeBottom = (v === '1');
          setStatus(fadeBottom ? '底部渐隐带：开' : '底部渐隐带：关');
          repaint();
        } },
      { kind: 'seg', id: 'rowlines', label: '曲目清单', value: String(rowLines()),
        options: [['2', '双行'], ['1', '单行']],
        onPick: function (v) {
          if (String(rowLines()) !== String(v)) toggleRowLines();
          repaint();
        } },
      { kind: 'switch', id: 'altrows', label: '交替行背景', value: altRows ? '1' : '0',
        onPick: function (v) {
          setProp('lx.altRows', v);
          altRows = (v === '1');
          setStatus('交替行背景：' + (altRows ? '开' : '关'));
          repaint();
        } },
      { kind: 'seg', id: 'mbtn', label: '鼠标中键功能', value: mbtnMode(),
        options: [['left', '弹左栏'], ['right', '弹右栏'], ['none', '都不弹'], ['off', '禁用']],
        onPick: function (v) {
          setProp('lx.mbtn', v);
          setStatus('鼠标中键功能：' + mbtnLabel(v));
          repaint();
        } }
    ] }
  ];

  var lrows = secs[0].rows;
  var atTheme = lrows.length;
  for (var lt = 0; lt < lrows.length; lt++) if (lrows[lt].id === 'theme') { atTheme = lt; break; }
  lrows.splice.apply(lrows, [atTheme, 0].concat(bgRows()));

  var platRow = {
    kind: 'seg', id: 'fixedplat', label: '音源平台', value: fixedPlatform,
    options: platformChipOptions(),
    onPick: function (v) {
      setProp('lx.fixedPlatform', v);
      fixedPlatform = v;
      switchPlatform(v);
      setStatus('音源平台：' + platformName(v));
      repaint();
    }
  };
  var rows0 = secs[0].rows;
  var at = rows0.length;
  for (var i = 0; i < rows0.length; i++) if (rows0[i].id === 'mbtn') { at = i; break; }
  rows0.splice(at, 0, platRow);

  for (var hs = 0; hs < secs.length; hs++) {
    secs[hs].rows = secs[hs].rows.filter(function (r) { return !r.hide; });
  }
  return secs;
}

function bgRows() {
  var hue = bgHue();
  var artOn = bgArtEnabled();
  var artOff = !artOn;
  var rows = [
      { kind: 'switch', id: 'bgart', label: '封面背景', value: artOn ? '1' : '0',
        onPick: function (v) { setBgArt(v === '1'); } },
      { kind: 'swatch', id: 'hue', label: '背景调色', value: hue, off: artOff,
        options: HUE_PRESETS,
        onPick: function (v) {
          setProp('lx.bgHue', v);
          refreshBgFx(true);
          setStatus('背景调色：' + hueName(v));
        } },
      setSlider({ id: 'veil', label: '背景遮罩', key: 'lx.bgVeil', value: bgVeil, off: artOff,
                  after: function () { queueBackdrop(90); } }),
      setSlider({ id: 'blur', label: '背景模糊', key: 'lx.bgBlur', value: bgBlur, max: 40, off: artOff,
                  fmt: function (v) { return v === 0 ? '不模糊' : v + ' px'; },
                  after: function () { queueBackdrop(90); } }),
      setSlider({ id: 'lum', label: '背景亮度', key: 'lx.bgLum', value: bgLum, min: 40, max: 160, off: artOff,
                  after: function () { queueBackdrop(90); } }),
      setSlider({ id: 'sat', label: '背景饱和度', key: 'lx.bgSat', value: bgSat, off: artOff,
                  after: function () { queueBackdrop(90); } })
  ];
  return artOn ? rows : rows.filter(function (r) { return !r.off; });
}

function tagSwitchRow(id, key, label, def) {
  return { kind: 'switch', id: id, label: label,
    value: propOn(key, def) ? '1' : '0',
    onPick: function (v) {
      setProp(key, v);
      setStatus(label + '：' + (v === '1' ? '开' : '关'));
      repaint();
    } };
}

function tagSections() {
  return [
    { cat: 'tag', rows: [
      { kind: 'switch', id: 'embed', label: '封面嵌入音频', value: propOn('lx.embedCover', 1) ? '1' : '0',
        onPick: function (v) {
          setProp('lx.embedCover', v);
          EMBED_COVER = embedCoverEnabled();
          setStatus(v === '1' ? '封面会写进 mp3 / flac 标签' : '封面只写同名 jpg，不写进音频');
          repaint();
        } },
      { kind: 'switch', id: 'push', label: '同时写同名 jpg', value: propOn('lx.pushCover', 0) ? '1' : '0',
        onPick: function (v) {
          setProp('lx.pushCover', v);
          PUSH_COVER = pushCoverEnabled();
          setStatus(v === '1' ? '缓存目录里额外放一份同名 jpg' : '不再写同名 jpg');
          repaint();
        } },
      tagSwitchRow('tgTitle', 'lx.tagTitle', '写入曲目标题', 1),
      tagSwitchRow('tgArtist', 'lx.tagArtist', '写入艺术家', 1),
      tagSwitchRow('tgAlbum', 'lx.tagAlbum', '写入专辑名称', 1),
      tagSwitchRow('tgAlbumArtist', 'lx.tagAlbumArtist', '写入专辑艺术家', 1),
      tagSwitchRow('tgDate', 'lx.tagDate', '写入发行日期', 1),
      tagSwitchRow('tgGenre', 'lx.tagGenre', '写入曲目流派', 1),
      { kind: 'note', text: '嵌入 / 写 jpg 都改缓存目录里的文件；同名同扩展名的音频已在缓存里时直接播，不再下载。' },
      { kind: 'note', text: '逐字歌词与翻译歌词的下载策略在「歌词」页设置；专辑艺术家取自网易云专辑详情，专辑 ID 缺失时留空。' },
      { kind: 'note', text: '关掉某项只是这次不写该字段，不会清掉文件里已有的旧值。' }
    ] }
  ];
}

var LYRIC_PLATFORMS = [
  { v: 'wy', label: '网易云' },
  { v: 'kg', label: '酷狗' },
  { v: 'tx', label: '腾讯' },
  { v: 'kw', label: '酷我' },
  { v: 'mg', label: '咪咕' },
  { v: 'qs', label: '汽水' }
];

function lyricSections() {
  var sel = lyricPlatformSel();
  return [
    { cat: 'lyrics', rows: [
      { kind: 'switch', id: 'lyrAuto', label: '自动下载歌词', value: lyricAutoOn() ? '1' : '0',
        onPick: function (v) {
          setProp('lx.lyricAuto', v);
          setStatus(v === '1' ? '已开启：自动下载歌词' : '已关闭：自动下载歌词');
          repaint();
        } },
      { kind: 'seg', id: 'lyrWordFirst', label: '逐字歌词优先', value: lyricWordFirst() ? 'word' : 'line',
        options: [['word', '优先逐字'], ['line', '仅逐行']],
        onPick: function (v) {
          setProp('lx.lyricWordFirst', v === 'line' ? 'line' : 'word');
          setStatus(v === 'line' ? '歌词：仅逐行' : '歌词：优先逐字');
          repaint();
        } },
      { kind: 'seg', id: 'lyrPlatform', label: '歌词优先平台', value: sel || '',
        options: [['wy', '网易云'], ['kg', '酷狗'], ['tx', '腾讯'], ['kw', '酷我'], ['mg', '咪咕'], ['qs', '汽水'], ['', '关闭']],
        onPick: function (v) {
          var nv = String(v || '');
          setProp('lx.lyricPlatform', nv);
          var nm = '';
          for (var i = 0; i < LYRIC_PLATFORMS.length; i++) if (LYRIC_PLATFORMS[i].v === nv) nm = LYRIC_PLATFORMS[i].label;
          setStatus(nv ? '歌词优先平台：' + nm : '歌词优先平台：关闭（只用当前平台自带歌词）');
          repaint();
        } },
      { kind: 'switch', id: 'lyrMerge', label: '合并翻译歌词', value: lyricMergeTrans() ? '1' : '0',
        onPick: function (v) {
          setProp('lx.lyricMergeTrans', v);
          setStatus(v === '1' ? '已开启：保留翻译歌词并合并显示' : '已关闭：不合并翻译歌词');
          repaint();
        } },
      { kind: 'text', id: 'lyricDir', label: '歌词下载目录',
        value: propStr('lx.lyricDir', ''),
        disp: function () { return profileLyricsDir() || '（默认）'; },
        onCommit: function (t) {
          setProp('lx.lyricDir', t);
          if (t) { try { utils.CreateFolder(profileLyricsDir()); } catch (eLDir) {} }
          try { publishLyricDir(); } catch (ePLD) {}
          setStatus(t ? '歌词下载目录：' + profileLyricsDir() : '歌词下载目录已恢复默认（' + (profileLyricsDir() || 'profile\\lyrics') + '）');
          repaint();
        },
        resetId: 'defLyricDir' },
      { kind: 'note', text: '注释：歌词默认保存到%profile%\\lyrics；逐字歌词取不到时回退到逐行歌词。' }
    ] }
  ];
}

function bridgeNodeReadyLabel() {
  var pn = null, ok = false;
  try { pn = bridgePortableNodePath(); ok = !!pn && utils.FileExists(pn); } catch (eB) { ok = false; }
  return '内置 Node' + (ok ? '（已就绪）' : '（未下载）');
}
function maintSections() {
  return [
    { cat: 'maint', rows: [
      { kind: 'doctorbar', inlineText: function () { return bridgeNodeReadyLabel(); }, items: [
        { id: 'doctorStart', label: function () { return DOCTOR_BUSY ? '检测中…' : '开始检测'; } },
        { id: 'doctorStop', label: '停止检测' },
        { id: 'installNode', label: function () { return NODE_INSTALL_BUSY ? '安装中…' : '安装 Node'; } }
      ] },
      { kind: 'doctor' },
      { kind: 'note', text: function () {
        if (DOCTOR_BUSY) return '正在检测…';
        if (!DOCTOR_AT) return '还没有检测记录：点上面「开始检测」跑一次，结果会保存下来。';
        return '上次检测：' + doctorWhenStr(DOCTOR_AT) + '（结果已保存，重启后仍在）';
      } },
      { kind: 'gap', h: 16 },
      { kind: 'btns', items: [
        { id: 'refresh', label: '刷新列表' },
        { id: 'clearcache', label: '清空缓存' },
        { id: 'clearhw', label: '清空搜索历史' },
        { id: 'logs', label: '诊断 / 日志', close: true }
      ] },
      { kind: 'note', text: '提示：清空缓存只删音频与 index.json（mp3 / flac 两个目录一起清），评论 / 艺人资料保留。' }
    ] }
  ];
}

function srcSections() {
  var secs = [
    { cat: 'src', rows: [
      { kind: 'checks', id: 'prefetch', label: '后台静默下载', items: [
        { v: 'bio', label: '简介', value: bioAutoOn() ? '1' : '0' },
        { v: 'comment', label: '评论', value: commentAutoOn() ? '1' : '0' },
        { v: 'lyric', label: '歌词', value: lyricAutoOn() ? '1' : '0' }
      ], onPick: function (v) {
        if (v === 'bio') {
          var onB = !bioAutoOn();
          setProp('lx.bioAuto', onB ? '1' : '0');
          setStatus(onB ? '已开启：切歌后后台静默下载歌手简介/头像' : '已关闭：后台静默下载简介');
          if (onB) scheduleBioPrefetch();
        } else if (v === 'comment') {
          var onC = !commentAutoOn();
          setProp('lx.commentAuto', onC ? '1' : '0');
          setStatus(onC ? '已开启：切歌后后台静默下载网易云评论' : '已关闭：后台静默下载评论');
          if (onC) scheduleBioPrefetch();
        } else if (v === 'lyric') {
          var onL = !lyricAutoOn();
          setProp('lx.lyricAuto', onL ? '1' : '0');
          setStatus(onL ? '已开启：切歌后后台静默下载歌词' : '已关闭：后台静默下载歌词');
          if (onL) { try { prefetchCurrentLyric(); } catch (eLyr0) {} }
        }
      } },
      { kind: 'text', id: 'cacheDir', label: '缓存目录[其他]',
        value: propStr('lx.cacheDir', ''),
        disp: function () { return cacheDir() || '（未确定）'; },
        onCommit: function (t) {
          setProp('lx.cacheDir', t);
          resetCachePaths();
          publishCacheDir();
          setStatus(t ? '缓存目录：' + t : '缓存目录已恢复默认');
          repaint();
        },
        resetId: 'defCacheDir' },
      { kind: 'text', id: 'cacheDirMp3', label: 'MP3 缓存目录',
        value: propStr('lx.cacheDirMp3', ''),
        disp: function () { return audioDir('mp3') || '（未确定）'; },
        onCommit: function (t) {
          setProp('lx.cacheDirMp3', t);
          resetCachePaths();
          setStatus(t ? 'MP3 缓存目录：' + t : 'MP3 缓存目录已恢复默认（' + (audioDir('mp3') || 'Lxbox\\mp3') + '）');
          repaint();
        },
        resetId: 'defCacheDirMp3' },
      { kind: 'text', id: 'cacheDirFlac', label: 'FLAC 缓存目录',
        value: propStr('lx.cacheDirFlac', ''),
        disp: function () { return audioDir('flac') || '（未确定）'; },
        onCommit: function (t) {
          setProp('lx.cacheDirFlac', t);
          resetCachePaths();
          setStatus(t ? 'FLAC 缓存目录：' + t : 'FLAC 缓存目录已恢复默认（' + (audioDir('flac') || 'Lxbox\\flac') + '）');
          repaint();
        },
        resetId: 'defCacheDirFlac' },
      { kind: 'seg', id: 'checkExt', label: '检测扩展名', value: checkExtOn() ? '1' : '0',
        options: [['1', '检测'], ['0', '不检测']],
        onPick: function (v) {
          setProp('lx.checkExt', v);
          setStatus(v === '1'
            ? '本地已有检测恢复：扩展名不同就算另一首，会重新取链缓存'
            : '不再检测扩展名：同名文件不管 .mp3 / .flac / .m4a，找到就直接播');
          repaint();
        } },
      { kind: 'seg', id: 'playmode', label: '播放方式', value: playMode(),
        options: [['stream', '在线流播'], ['hybrid', '边下边播'], ['cache', '下完再播']],
        onPick: function (v) {
          setProp('lx.playMode', v);
          setProp('lx.download', v === 'stream' ? 0 : 1);
          setStatus('播放方式：' + playModeName(v) + '（' +
                    (v === 'stream' ? '不落盘、不写标签'
                     : (v === 'hybrid' ? '先响，后台攒缓存，下次播本地'
                                       : '缓存并写完标签再播')) + '）');
          repaint();
        } },
      { kind: 'text', id: 'scriptDir', label: '音源目录',
        value: propStr('lx.scriptDir', ''),
        disp: function () {
          try { return sourcesDirFor() || '（自动探测）'; } catch (e) { return '（自动探测）'; }
        },
        onCommit: function (t) {
          setProp('lx.scriptDir', t);
          setStatus(t ? '音源目录：' + t : '音源目录已恢复自动探测');
          repaint();
        },
        resetId: 'defScriptDir' },
      { kind: 'btns', label: '其他…', items: [
        { id: 'openScriptDir', label: '打开音源目录…', close: true },
        { id: 'reload', label: '重载音源', close: true },
        { id: 'import', label: '导入音源…', close: true }
      ] }
    ] }
  ];

  var playRow = {
    kind: 'pick', id: 'playScript', label: '播放音源',
    disp: function () {
      return scriptPrefId(platform) ? scriptShort(platform) : '自动（按加载顺序）';
    }
  };
  var onlineRow = {
    kind: 'text', id: 'onlineScriptUrl', label: '在线音源',
    value: propStr('lx.onlineScriptUrl', ''),
    disp: function () { return '（.js 直链）'; },
    onCommit: function (t) {
      t = String(t || '').trim();
      if (t && !/^https?:\/\//i.test(t)) {
        setStatus('在线音源网址必须以 http:// 或 https:// 开头', true);
        repaint();
        return;
      }
      setProp('lx.onlineScriptUrl', t);
      if (!t) {
        setStatus('已关闭在线音源自动更新');
        repaint();
        return;
      }
      setStatus('已保存在线音源网址，正在检查更新…');
      checkOnlineScript({ manual: true });
    },
    resetId: 'defOnlineScriptUrl'
  };
  var onlineNote = {
    kind: 'note',
    text: '启动时检查；有变化就下载到音源目录并重载。留空不检查，同名会覆盖。'
  };
  var qualityRow = {
    kind: 'pick', id: 'quality', label: '全局音质',
    disp: function () { return qualityPickText(qualityAll); },
    short: function () { return qualityName(qualityAll); }
  };

  var srcRows = secs[0].rows;
  if (srcRows) {
    var atSrc = srcRows.length;
    for (var rj = 0; rj < srcRows.length; rj++) {
      if (srcRows[rj].id === 'scriptDir') { atSrc = rj + 1; break; }
    }
    srcRows.splice(atSrc, 0, playRow, qualityRow, onlineRow, onlineNote);
  }

  return secs;
}

var SET_PLAT_LABEL = { tx: '腾讯', wy: '网易', kw: '酷我', kg: '酷狗', mg: '咪咕', qs: '汽水' };
function platformChipOptions() {
  var order = (NM && NM.providers && NM.providers.order) || [];
  var meta = (NM && NM.providers && NM.providers.meta) || {};
  var out = [];
  for (var i = 0; i < order.length; i++) {
    var id = order[i];
    var m = meta[id] || {};
    out.push([id, SET_PLAT_LABEL[id] || m.short || m.name || id]);
  }
  return out;
}

function hueName(v) {
  for (var i = 0; i < HUE_PRESETS.length; i++) if (HUE_PRESETS[i].v === v) return HUE_PRESETS[i].name;
  return '自定义 ' + v + '°';
}

function noteLineH() {
  return Math.max(15, Math.round(FONT_BASE) + 4);
}

function noteLinesOf(row, w) {
  var t = (typeof row.text === 'function') ? row.text() : row.text;
  var raw = wrapNoteText(String(t == null ? '' : t), Math.max(60, (w || 320) - 6));
  var out = [];
  for (var i = 0; i < raw.length; i++) out.push({ t: raw[i], c: 'dim' });
  return out;
}

function rowHeightOf(row, w) {
  if (row.kind === 'gap') return Math.max(4, Number(row.h) || 16);
  if (row.kind === 'doctor') {
    return DOCTOR_HEAD_H + DOCTOR_LIST.length * DOCTOR_ROW_H;
  }
  if (row.kind === 'accounttable') {
    var atN = (row.items && row.items.length) ? row.items.length : ACCOUNT_SOURCES.length;
    return ACCOUNT_TABLE_HEAD_H + atN * ACCOUNT_TABLE_ROW_H;
  }
  if (row.kind === 'note') {
    return Math.max(38, noteLinesOf(row, w).length * noteLineH() + 2);
  }
  return 38;
}

function linkRowGeom(x, w, y, h) {
  return { x: x, y: y, w: Math.max(40, w - 4), h: h };
}

function btnTextNeed(s) {
  var t = String(s == null ? '' : s);
  var em = FONT_BASE || 12;
  var w = 0;
  for (var i = 0; i < t.length; i++) {
    w += (t.charCodeAt(i) > 0x2E80) ? em : em * 0.55;
  }
  return w;
}

function btnLabelOf(b) {
  var l = b && b.label;
  return (typeof l === 'function') ? String(l()) : String(l == null ? '' : l);
}

function checksWrapLines(row, cwAvail) {
  var items = row.items || [];
  var cgap = Number(row.cgap) || 20;
  var maxW = Math.max(80, Number(cwAvail) || 360) - 6;
  var lines = [], cur = [], curW = 0;
  for (var i = 0; i < items.length; i++) {
    var lw = btnTextNeed(items[i].label);
    var iw = lw + 6 + 38 + 6;
    if (cur.length && curW + cgap + iw > maxW) {
      lines.push(cur);
      cur = []; curW = 0;
    }
    cur.push({ idx: i, labelW: lw, w: iw, x: curW });
    curW += iw + cgap;
  }
  if (cur.length) lines.push(cur);
  if (!lines.length) lines.push([]);
  return lines;
}

function rowHits(it) {
  var row = it.row, x = it.x, w = it.w, y = it.ay, h = it.h;
  var out = [];
  var i, n, gap, ow, oy;

  var box = ctlBox(x, w);
  var cx = box[0], cw = box[1];

  if (row.kind === 'accounttable') {
    var atItems = row.items || [];
    var atW = Math.min(w, SET_CAT_BAR_W);
    var atColW = Math.floor(atW / ACCOUNT_TABLE_COLS);
    var atBtnX = x + 4 * atColW + Math.round((atColW - ACCOUNT_TABLE_BTN_W) / 2);
    for (i = 0; i < atItems.length; i++) {
      out.push({ k: 'btn', id: atItems[i].id,
                 label: atItems[i].label,
                 rect: { x: atBtnX,
                         y: y + ACCOUNT_TABLE_HEAD_H + i * ACCOUNT_TABLE_ROW_H +
                            Math.round((ACCOUNT_TABLE_ROW_H - ACCOUNT_TABLE_BTN_H) / 2),
                         w: ACCOUNT_TABLE_BTN_W, h: ACCOUNT_TABLE_BTN_H } });
    }
    return out;
  }

  if (row.kind === 'doctorbar') {
    var dbItems = row.items || [];
    for (i = 0; i < dbItems.length; i++) {
      out.push({ k: 'btn', id: dbItems[i].id, close: dbItems[i].close,
                 label: btnLabelOf(dbItems[i]),
                 rect: { x: x + i * (96 + 8), y: y, w: 96, h: 38 } });
    }
    return out;
  }

  if (row.kind === 'seg') {
    n = row.options.length;
    gap = 0;
    var spad = 3;
    ow = Math.floor((cw - spad * 2 - gap * (n - 1)) / n);
    oy = y + Math.round((h - 26) / 2);
    for (i = 0; i < n; i++) {
      out.push({ k: 'opt', v: row.options[i][0],
                 rect: { x: cx + spad + i * (ow + gap), y: oy, w: ow, h: 26 } });
    }
  } else if (row.kind === 'switch') {
    var b2 = ctlBox(x, w);
    var oy2 = y + Math.round((h - 26) / 2);
    var segW = Math.floor((b2[1] - 6) / 2);
    out.push({ k: 'opt', v: '1', txt: '启用',
               rect: { x: b2[0] + 3, y: oy2, w: segW, h: 26 } });
    out.push({ k: 'opt', v: '0', txt: '关闭',
               rect: { x: b2[0] + 3 + segW, y: oy2, w: b2[1] - 6 - segW, h: 26 } });
  } else if (row.kind === 'checks') {
    var bc = ctlBox(x, w);
    var citems = row.items || [];
    if (row.wrap) {
      var clines = checksWrapLines(row, bc[1]);
      var totalH = (clines.length - 1) * 30 + 26;
      var baseY = y + Math.round((h - totalH) / 2);
      for (var li = 0; li < clines.length; li++) {
        var lineItems = clines[li];
        for (i = 0; i < lineItems.length; i++) {
          var lbi = lineItems[i];
          var item2 = citems[lbi.idx] || {};
          out.push({ k: 'opt', v: item2.v, labelW: lbi.labelW,
                     rect: { x: bc[0] + 3 + lbi.x, y: baseY + li * 30, w: lbi.w, h: 26 } });
        }
      }
    } else {
      var cgap2 = 28;
      var cx2 = bc[0] + 3;
      var cy2 = y + Math.round((h - 26) / 2);
      for (i = 0; i < citems.length; i++) {
        var clw = btnTextNeed(citems[i].label);
        var cw2 = clw + 6 + 38 + 6;
        out.push({ k: 'opt', v: citems[i].v, labelW: clw,
                   rect: { x: cx2, y: cy2, w: cw2, h: 26 } });
        cx2 += cw2 + cgap2;
      }
    }
  } else if (row.kind === 'swatch') {
    n = row.options.length;
    var sg = 8;
    var sw = Math.max(14, Math.min(30, Math.floor((cw - sg * (n - 1)) / n)));
    var sy = y + Math.round((h - 20) / 2);
    for (i = 0; i < n; i++) {
      out.push({ k: 'opt', v: row.options[i].v,
                 rect: { x: cx + i * (sw + sg), y: sy, w: sw, h: 20 } });
    }
  } else if (row.kind === 'slider') {
    if (row.inline) {
      out.push({ k: 'slider', rect: { x: cx, y: y + 2, w: Math.max(30, cw - 58), h: h - 4 } });
    } else {
      out.push({ k: 'slider', rect: { x: x, y: y + 20, w: w, h: 24 } });
    }
  } else if (row.kind === 'text') {
    out.push({ k: 'edit', rect: { x: cx, y: y + 6, w: Math.max(40, cw - 66), h: h - 12 } });
    out.push({ k: 'btn', id: row.resetId, label: '默认',
               rect: { x: cx + Math.max(40, cw - 66) + 10, y: y + 6, w: 56, h: h - 12 } });
  } else if (row.kind === 'pick') {
    out.push({ k: 'pick', id: row.id,
               rect: { x: cx, y: y + 6, w: Math.max(40, cw), h: h - 12 } });
  } else if (row.kind === 'link') {
    out.push({ k: 'link', id: row.id, url: row.url, rect: linkRowGeom(x, w, y, h) });
  } else if (row.kind === 'btn' || row.kind === 'btns') {
    if (row.kind === 'btn' && row.center) {
      var cbarW = Math.min(w, SET_CAT_BAR_W);
      var cbw = Math.min(cbarW, btnTextNeed(row.label) + 48);
      out.push({ k: 'btn', id: row.id, close: row.close, label: row.label,
                 rect: { x: x + Math.round((cbarW - cbw) / 2), y: y + 2, w: cbw, h: h - 4 } });
      return out;
    }
    var rowBtns = (row.kind === 'btns') ? row.items : [row];
    var bgap = 8;
    var bn = rowBtns.length || 1;
    var need = 0;
    for (i = 0; i < bn; i++) {
      var nw = btnTextNeed(btnLabelOf(rowBtns[i])) + 18;
      if (nw > need) need = nw;
    }
    var fitCtl = cw >= bn * need + bgap * (bn - 1);
    var bx0, bwid;
    if (row.fixedW) {
      bx0 = x;
      bwid = row.fixedW;
    } else {
      bx0 = fitCtl ? cx : x;
      bwid = Math.floor(((fitCtl ? cw : Math.min(w, SET_CAT_BAR_W)) - bgap * (bn - 1)) / bn);
    }
    if (row.fullGroup && row.inlineText) {
      var gTxt = (typeof row.inlineText === 'function') ? String(row.inlineText()) : String(row.inlineText);
      var gwT = Math.min(w, SET_CAT_BAR_W);
      var txtW = Math.round(btnTextNeed(gTxt)) + 18;
      var txtMax = Math.floor(gwT * 0.46);
      if (txtW > txtMax) txtW = txtMax;
      if (txtW < 64) txtW = 64;
      var btnW = Math.floor((gwT - txtW - bgap * bn) / bn);
      if (btnW < 50) {
        btnW = 50;
        txtW = Math.max(48, gwT - btnW * bn - bgap * bn);
      }
      var gx = x;
      var atI = (row.inlineAt == null) ? bn : row.inlineAt;
      if (atI > bn) atI = bn;
      for (i = 0; i <= bn; i++) {
        if (i === atI) {
          out.push({ k: 'btn', id: null, textOnly: true, label: gTxt,
                     rect: { x: gx, y: y + 2, w: txtW, h: h - 4 } });
          gx += txtW + bgap;
        }
        if (i < bn) {
          out.push({ k: 'btn', id: rowBtns[i].id, close: rowBtns[i].close,
                     label: btnLabelOf(rowBtns[i]),
                     rect: { x: gx, y: y + 2, w: btnW, h: h - 4 } });
          gx += btnW + bgap;
        }
      }
      return out;
    }
    for (i = 0; i < bn; i++) {
      out.push({ k: 'btn', id: rowBtns[i].id, close: rowBtns[i].close,
                 label: btnLabelOf(rowBtns[i]),
                 rect: { x: bx0 + i * (bwid + bgap), y: y + 2, w: bwid, h: h - 4 } });
    }
  }
  return out;
}

function settingsBarY() {
  return settingsCard().y + 30;
}

function settingsCloseRect() {
  if (!setOpen) return null;
  var O = settingsCard();
  return { x: O.x + O.w - 8 - 24, y: O.y + 1, w: 24, h: 24 };
}

function settingsResetRect() {
  if (!setOpen) return null;
  var O = settingsCard();
  return { x: O.x + 8, y: O.y + O.h - 8 - 26, w: 96, h: 26 };
}

function settingsCard() {
  return (L && L.overlay) ? L.overlay : { x: 0, y: 0, w: W, h: H };
}

function settingsSig() {
  var O = settingsCard();
  return O.x + ',' + O.y + '|' + O.w + 'x' + O.h + '|' + setCat + '|' + setScroll + '|' + setVer +
         '|q' + quality + '|r' + rowLines() + '|g' + rowGap() +
         '|e' + (EMBED_COVER ? 1 : 0) + '|p' + (PUSH_COVER ? 1 : 0) +
         '|cx' + (checkExtOn() ? 1 : 0) +
         '|pb' + (probeBusy ? 'b' : '') + (probeAt || 0) +
         '|db' + (DOCTOR_BUSY ? 1 : 0) + (DOCTOR_RUN % 1000) + '|da' + DOCTOR_AT +
         '|ps' + probeQTiers().join('.') + probePSrcs().join('.') + '|nl' + bridgeNodeReadyLabel() + (NODE_INSTALL_BUSY ? 'b' : '') +
         '|ly' + (lyricAutoOn() ? 1 : 0) + (lyricWordFirst() ? 1 : 0) + lyricPlatformSel() + (lyricMergeTrans() ? 1 : 0) +
         '|ac' + accountSig();
}

function settingsLayout() {
  var key0 = settingsSig();
  if (setLayoutCache && setLayoutKey === key0) return setLayoutCache;

  var O = settingsCard();
  var padX = 16;

  var secs = settingsSections();
  var cur = [], i;
  for (i = 0; i < secs.length; i++) if (secs[i].cat === setCat) cur.push(secs[i]);
  if (!cur.length) { setCat = secs[0].cat; cur = [secs[0]]; }

  var contentX = O.x + padX;
  var contentW = Math.min(900, Math.max(120, O.x + O.w - padX - contentX));
  var barW = Math.min(contentW, SET_CAT_BAR_W);
  var top = O.y + SET_HEAD_H + 8;
  var bottom = Math.max(top + 20, O.y + O.h - 8 - 26 - 10);

  var items = [], y = 0, k, sec, row, rh;
  var gapR = Math.max(0, 4 + rowGap());
  for (k = 0; k < cur.length; k++) {
    sec = cur[k];
    if (sec.title) {
      items.push({ kind: 'title', text: sec.title, h: SET_SEC_H, rel: y });
      y += SET_SEC_H;
    }
    if (sec.cat === 'probe') {
      var ph = probeBlocks(contentX, barW, 0, true).h;
      items.push({ kind: 'probe', h: ph, rel: y });
      y += ph + gapR;
      continue;
    }
    for (i = 0; i < sec.rows.length; i++) {
      row = sec.rows[i];
      rh = rowHeightOf(row, row.kind === 'note' ? barW : contentW);
      items.push({ kind: 'row', row: row, h: rh, rel: y });
      y += rh + ((row.kind === 'doctorbar') ? 12 : gapR);
    }
  }
  y += 6;

  var viewH = Math.max(10, bottom - top);
  var maxScroll = Math.max(0, y - viewH);
  setScroll = clamp(setScroll, 0, maxScroll);

  var out = {
    card: O,
    padX: padX,
    panel: O,
    contentX: contentX, contentW: contentW,
    top: top, bottom: bottom, maxScroll: maxScroll, contentH: y,
    items: [], cats: []
  };

  var cgap = 6, cpad = 3;
  var cInnerW = Math.max(0, barW - cpad * 2);
  var cw = Math.floor((cInnerW - cgap * (SET_CATS.length - 1)) / SET_CATS.length);
  if (cw < 34) cw = 34;
  var crem = cInnerW - (cw * SET_CATS.length + cgap * (SET_CATS.length - 1));
  var cxcur = contentX + cpad;
  for (i = 0; i < SET_CATS.length; i++) {
    var cwi = cw + (crem > 0 && i < crem ? 1 : 0);
    out.cats.push({ id: SET_CATS[i].id, name: SET_CATS[i].name,
                    rect: { x: cxcur, y: settingsBarY(), w: cwi, h: 26 } });
    cxcur += cwi + cgap;
  }

  for (i = 0; i < items.length; i++) {
    var it = items[i];
    it.x = contentX;
    it.w = (it.kind === 'probe' || (it.row && it.row.kind === 'note')) ? barW : contentW;
    it.ay = top + it.rel - setScroll;
    if (it.kind === 'row') it.hits = rowHits(it);
    out.items.push(it);
  }

  setLayoutCache = out;
  setLayoutKey = settingsSig();
  return out;
}

function drawSettings(gr) {
  if (!setOpen) return;
  var P = settingsLayout();
  var O = P.card || settingsCard();
  var i;

  var hx0 = O.x + 16;
  var hw0 = textWidthOf(gr, '面板设置', F.head);
  gr.DrawText('面板设置', F.head, C.accent, hx0, O.y + 1, Math.max(60, O.w - 200), 24, FLAG_LEFT);
  gr.DrawText('改动即时生效，并写进面板属性', F.tiny, C.text,
                 hx0 + hw0 + 10, O.y + 1, Math.max(40, O.w - hw0 - 116), 24, FLAG_LEFT);

  var cb = settingsCloseRect();
  var chot = hoverOn(cb);
  gr.DrawText(IC_CLOSE, F.mdl2, chot ? C.err : C.dim, cb.x, cb.y, cb.w, cb.h, FLAG_CENTER);

  drawGroupBox(gr, hitsBox(P.cats.map(function (c) { return { rect: c.rect }; }), 3), 8, false);
  for (i = 0; i < P.cats.length; i++) {
    var cv = P.cats[i], cr = cv.rect;
    var con = cv.id === setCat;
    var chot2 = hoverOn(cr);
    var cfill = con ? A(C.accent, 40) : (chot2 ? ctrlHoverOverlay() : 0);
    drawSegSlider(gr, cr, cfill, 6);
    ctrText(gr, cv.name, F.small, con ? C.accent : C.text, cr);
  }

  var divY = settingsBarY() + 26 + 8;
  var divW = Math.min(P.contentW, SET_CAT_BAR_W);
  gr.FillSolidRect(P.contentX, divY, divW, 1, C.accent);

  for (i = 0; i < P.items.length; i++) {
    var it = P.items[i];
    if (it.kind === 'probe') {
      drawProbePanel(gr, it, P);
      continue;
    }
    if (it.ay < P.top - 2 || it.ay + it.h > P.bottom + 2) continue;
    if (it.kind === 'title') {
      gr.DrawText(it.text, F.small, C.accent, it.x, it.ay, it.w, it.h, FLAG_LEFT);
      continue;
    }
    drawSettingRow(gr, it);
  }

  if (P.maxScroll > 0) {
    drawScrollbar(gr, 'set', O.x + O.w - 9, P.top, P.bottom - P.top, P.contentH, P.bottom - P.top, setScroll);
  }

  var rb = settingsResetRect();
  var rhot = hoverOn(rb);
  drawCapsuleBtn(gr, rb, rhot, false);
  ctrText(gr, '此页恢复默认', F.small, rhot ? C.accent : C.text, rb);

}

function drawProbePanel(gr, it, P) {
  var g = probeBlocks(it.x, it.w, it.ay, true);
  drawProbeBody(gr, g, { clipTop: P.top, clipBot: P.bottom });
}

function drawSettingRow(gr, it) {
  var row = it.row, x = it.x, w = it.w, y = it.ay, h = it.h;
  var i;

  if (row.kind === 'gap') return;
  if (row.kind === 'doctor') { drawDoctorTable(gr, it); return; }
  if (row.kind === 'accounttable') {
    var atItems = row.items || [];
    var atHits = it.hits || [];
    var atW = Math.min(w, SET_CAT_BAR_W);
    var headH = ACCOUNT_TABLE_HEAD_H, rowH = ACCOUNT_TABLE_ROW_H;
    var colW = Math.floor(atW / ACCOUNT_TABLE_COLS);
    var lastW = atW - colW * (ACCOUNT_TABLE_COLS - 1);
    var n = atItems.length;

    gr.FillSolidRect(x, y, atW, headH, tableFill());
    gr.FillSolidRect(x, y + headH, colW, n * rowH, tableFill());
    gr.DrawText('平台', F.small, C.text, x, y, colW, headH, FLAG_CENTER);
    gr.DrawText('账号', F.small, C.text, x + colW, y, colW, headH, FLAG_CENTER);
    gr.DrawText('状态', F.small, C.text, x + 2 * colW, y, colW, headH, FLAG_CENTER);
    gr.DrawText('会员', F.small, C.text, x + 3 * colW, y, colW, headH, FLAG_CENTER);
    gr.DrawText('操作', F.small, C.text, x + 4 * colW, y, colW, headH, FLAG_CENTER);
    gr.DrawText('Cookies', F.small, C.text, x + 5 * colW, y, lastW, headH, FLAG_CENTER);

    for (i = 0; i < n; i++) {
      var ry = y + headH + i * rowH;
      var asrc = atItems[i].src;
      gr.DrawText(ACCOUNT_TABLE_NAMES[asrc] || ACCOUNT_NAMES[asrc] || asrc, F.small, C.text,
                  x, ry, colW, rowH, FLAG_CENTER);
      gr.DrawText(probeFitText(accountNameView(asrc), colW - 8), F.small, C.text,
                  x + colW, ry, colW, rowH, FLAG_CENTER);
      var av = accountStateView(asrc);
      gr.DrawText(probeFitText(av.text, colW - 8), F.small, av.col,
                  x + 2 * colW, ry, colW, rowH, FLAG_CENTER);
      var mv = accountMemberView(asrc);
      gr.DrawText(probeFitText(mv.text, colW - 8), F.small, mv.col,
                  x + 3 * colW, ry, colW, rowH, FLAG_CENTER);
      var hasCk = !!accountCookie(asrc);
      gr.DrawText(probeFitText(hasCk ? '已保存' : '无', lastW - 8), F.small,
                  hasCk ? C.text : C.dim, x + 5 * colW, ry, lastW, rowH, FLAG_CENTER);
    }

    gr.FillSolidRect(x, y, atW, 1, tableRuleCol(true));
    gr.FillSolidRect(x, y + headH, atW, 1, tableRuleCol(true));
    for (i = 1; i < n; i++) {
      gr.FillSolidRect(x, y + headH + i * rowH, atW, 1, tableRuleCol(false));
    }
    gr.FillSolidRect(x, y + headH + n * rowH, atW, 1, tableRuleCol(true));
    for (i = 1; i < ACCOUNT_TABLE_COLS; i++) {
      gr.FillSolidRect(x + i * colW, y, 1, headH + n * rowH, tableRuleCol(false));
    }

    for (i = 0; i < atHits.length; i++) {
      var atb = atHits[i], atr = atb.rect, athot = hoverOn(atr);
      ctrText(gr, atb.label, F.small, athot ? C.accent : C.text, atr);
    }
    return;
  }

  if (row.kind === 'doctorbar') {
    var dbi = row.items || [];
    var dbh = it.hits || [];
    var dbW = Math.min(w, SET_CAT_BAR_W);
    if (dbh.length > 1) drawGroupBox(gr, hitsBox(dbh, 3), 8, false);
    for (i = 0; i < dbh.length; i++) {
      var dbb = dbh[i], dbr = dbb.rect, dbhot = hoverOn(dbr);
      drawSegSlider(gr, dbr, dbh.length > 1 ? segBtnFill(dbhot) : btnFill(dbhot), 6);
      ctrText(gr, dbb.label, F.small, dbhot ? C.accent : C.text, dbr);
    }
    var dbLabel = (typeof row.inlineText === 'function') ? String(row.inlineText()) : String(row.inlineText || '');
    var dbUsed = dbi.length * 96 + Math.max(0, dbi.length - 1) * 8;
    var stX = x + dbUsed + 10;
    var stW = dbW - dbUsed - 10;
    if (stW >= 40) {
      var sr = { x: stX, y: y, w: stW, h: h };
      drawPillBox(gr, sr, false, 190);
      var availSt = Math.max(12, sr.w - 16);
      gr.DrawText(probeFitText(dbLabel, availSt), F.small, C.text,
                     sr.x + 8, sr.y, availSt, sr.h, FLAG_LEFT);
    }
    return;
  }

  if (row.kind === 'note') {
    var nl = noteLinesOf(row, w);
    var nlh = noteLineH();
    for (i = 0; i < nl.length; i++) {
      gr.DrawText(nl[i].t, F.tiny, C.text,
                     x + 1, y + i * nlh, w - 2, nlh, FLAG_LEFT);
    }
    return;
  }

  if (row.kind === 'btn' || row.kind === 'btns') {
    if (row.label && !(row.kind === 'btn' && row.center)) {
      gr.DrawText(row.label, F.small, C.text, x + 1, y, SET_CTL_X - 12, h, FLAG_LEFT);
    }
    var multiB = it.hits.length > 1;
    if (multiB) drawGroupBox(gr, hitsBox(it.hits, 3), 8, false);
    for (i = 0; i < it.hits.length; i++) {
      var bb = it.hits[i], br = bb.rect;
      if (bb.textOnly) { ctrText(gr, bb.label, F.small, C.text, br); continue; }
      var bhot = hoverOn(br);
      if (multiB) drawSegSlider(gr, br, segBtnFill(bhot), 6);
      else drawCapsuleBtn(gr, br, bhot, false);
      ctrText(gr, bb.label, F.small, bhot ? C.accent : C.text, br);
    }

    return;
  }

  if (row.kind === 'link') {
    var lgr = linkRowGeom(x, w, y, h);
    var lkhot = hoverOn(lgr);
    var pre = String(row.label || '');
    var url = String(row.url || '');
    var preW = pre ? textWidthOf(gr, pre, F.small) : 0;
    var urlW = Math.min(textWidthOf(gr, url, F.small), Math.max(10, lgr.w - preW));

    if (pre) {
      gr.DrawText(pre, F.small, C.text,
                     lgr.x, lgr.y, lgr.w, lgr.h, FLAG_LEFT);
    }
    gr.DrawText(url, F.small, C.accent,
                   lgr.x + preW, lgr.y, Math.max(10, lgr.w - preW), lgr.h, FLAG_LEFT);

    var uy = lgr.y + Math.round(lgr.h / 2) + Math.round(FONT_BASE * 0.45);
    gr.DrawLine(lgr.x + preW, uy, lgr.x + preW + urlW, uy, 1, A(C.accent, lkhot ? 255 : 175));
    return;
  }

  var swLh = Math.max(18, FONT_BASE + 6);
  var lh = row.kind === 'swatch' ? swLh : h;
  var ly = row.kind === 'swatch' ? (y + Math.round((h - swLh) / 2)) : y;
  gr.DrawText(row.label, F.small, C.text, x + 1, ly, SET_CTL_X - 12, lh, FLAG_LEFT);

  if (row.kind === 'switch') {
    if (it.hits && it.hits.length) {
      drawGroupBox(gr, hitsBox(it.hits, 3), 8, !!row.off);
      for (i = 0; i < it.hits.length; i++) {
        var sh2 = it.hits[i], sr2 = sh2.rect;
        var son2 = String(sh2.v) === String(row.value);
        var shot2 = !row.off && hoverOn(sr2);
        var fill2 = row.off ? 0 : (son2 ? A(C.accent, 40) : (shot2 ? ctrlHoverOverlay() : 0));
        drawSegSlider(gr, sr2, fill2, 6);
        var txt2 = String(sh2.txt || (String(sh2.v) === '1' ? '启用' : '关闭'));
        ctrText(gr, txt2, F.small,
                row.off ? C.dim : (son2 ? C.accent : (shot2 ? C.text : C.dim)), sr2);
      }
    }
    return;
  }

  if (row.kind === 'checks') {
    var chkItems = row.items || [];
    for (i = 0; i < it.hits.length; i++) {
      var ch = it.hits[i], cr = ch.rect;
      var cm = chkItems[i] || {};
      var chOn = String(cm.value) === '1';
      var chHot = hoverOn(cr);
      var clw = Number(ch.labelW) || btnTextNeed(cm.label);
      ctrText(gr, String(cm.label || ''), F.small, C.text,
              { x: cr.x, y: cr.y, w: clw, h: cr.h }, FLAG_LEFT);
      var sw = 38, sh = 18, kd = 12, kp = 3;
      var sx = cr.x + clw + 6;
      var sy = cr.y + Math.round((cr.h - sh) / 2);
      var trackCol = chOn ? A(C.accent, 160)
        : A(THEME === 'light' ? 0x000000 : 0xFFFFFF, chHot ? 78 : 46);
      try { gr.SetSmoothingMode(2); } catch (eCP0) {}
      try {
        gr.FillRoundRect(sx, sy, sw, sh, Math.round(sh / 2), Math.round(sh / 2), trackCol);
      } catch (eCP1) {
        gr.FillSolidRect(sx, sy, sw, sh, trackCol);
      }
      var kx = chOn ? (sx + sw - kp - kd) : (sx + kp);
      var ky = sy + Math.round((sh - kd) / 2);
      try { gr.FillEllipse(kx, ky, kd, kd, A(0xFFFFFF, 255)); } catch (eCP2) {}
      try { gr.SetSmoothingMode(0); } catch (eCP3) {}
    }
    return;
  }

  if (row.kind === 'pick') {
    var pb = ctlBox(x, w);
    var ph = Math.max(20, h - 12), py = y + 6;
    var pr = { x: pb[0], y: py, w: pb[1], h: ph };
    var phot = hoverOn(pr);
    drawPillBox(gr, pr, phot, phot ? 235 : 190);
    var pv = row.disp ? row.disp() : String(row.value || '');
    if (row.short && textWidthOf(gr, pv, F.small) > Math.max(20, pr.w - 30)) {
      pv = row.short();
    }
    var pac = phot ? C.accent : C.dim;
    ctrText(gr, pv, F.small, C.text,
            { x: pr.x + 8, y: pr.y, w: Math.max(20, pr.w - 26), h: pr.h }, FLAG_LEFT);
    var pax = pr.x + pr.w - 15, pay = pr.y + Math.round(pr.h / 2) - 2;
    gr.DrawLine(pax, pay, pax + 4, pay + 4, 1, pac);
    gr.DrawLine(pax + 8, pay, pax + 4, pay + 4, 1, pac);
    return;
  }

  if (row.kind === 'text') {
    var editing = (editKind === 'setting' && setEditRow === row);
    var tb = ctlBox(x, w);
    var eh = Math.max(20, h - 12), ey = y + 6;
    var ew = Math.max(40, tb[1] - 66);
    var tbBox = { x: tb[0], y: ey, w: ew, h: eh };
    drawPillBox(gr, tbBox, editing, 185);
    if (editing) drawPillEdge(gr, tbBox, 200);

    var shown = editing ? String(editText || '') : String(row.value || '');
    var empty = !shown;
    if (empty) shown = row.disp ? row.disp() : '（默认）';
    ctrText(gr, shown, F.small, C.text,
            { x: tb[0] + 10, y: ey, w: ew - 20, h: eh }, FLAG_LEFT);

    if (editing && editBlinkOn) {
      var kx2 = textWidthOf(gr, String(editText || '').slice(0, editPos), F.small);
      var cx2 = tb[0] + 10 + Math.min(kx2, ew - 22);
      gr.FillSolidRect(cx2, ey + 4, 1, eh - 8, C.accent);
    }

    for (i = 0; i < it.hits.length; i++) {
      var tb = it.hits[i];
      if (tb.k !== 'btn') continue;
      var tr = tb.rect;
      var thot = hoverOn(tr);
      drawCapsuleBtn(gr, tr, thot, false);
      ctrText(gr, tb.label, F.small, thot ? C.accent : C.text, tr);
    }
    return;
  }

  if (row.kind === 'seg') {
    drawGroupBox(gr, hitsBox(it.hits, 3), 8, !!row.off);
    for (i = 0; i < it.hits.length; i++) {
      var seg = it.hits[i], sr = seg.rect;
      var on = String(seg.v) === String(row.value);
      var shot = !row.off && hoverOn(sr);
      var sfill = row.off ? 0 : (on ? A(C.accent, 40) : (shot ? ctrlHoverOverlay() : 0));
      drawSegSlider(gr, sr, sfill, 6);
      ctrText(gr, row.options[i][1], F.small,
              row.off ? C.dim : (on ? C.accent : (shot ? C.text : C.dim)), sr);
    }
    return;
  }

  if (row.kind === 'swatch') {
    for (i = 0; i < it.hits.length; i++) {
      var sw = it.hits[i], wr = sw.rect;
      var son = sw.v === row.value;
      var col = sw.v < 0 ? (THEME === 'light' ? 0xF2F4F8 : 0x2A3444) : hueSwatch(sw.v);
      gr.FillSolidRect(wr.x, wr.y, wr.w, wr.h, A(col, row.off ? 60 : (son ? 255 : 200)));
      gr.DrawRect(wr.x + 0.5, wr.y + 0.5, wr.w - 1, wr.h - 1, 1,
                  row.off ? edgeCol(BORDER_A) : (son ? A(C.accent, BORDER_ACTIVE_A) : edgeCol(BORDER_A)));
      if (sw.v < 0) {
        if (FONT_BASE <= 13) {
          gr.DrawText('自', F.tiny, row.off ? C.text : (son ? C.accent : C.text),
                         wr.x, wr.y, wr.w, wr.h, FLAG_CENTER);
        } else {
          gr.FillSolidRect(wr.x + Math.round(wr.w / 2) - 3, wr.y + Math.round(wr.h / 2) - 3,
                           6, 6, A(C.bg, row.off ? 110 : 235));
        }
      }
    }
    return;
  }

  if (row.kind === 'slider') {
    var valText = row.fmt ? row.fmt(row.value) : String(row.value);
    var t = (row.value - row.min) / Math.max(1, row.max - row.min);
    var tx, tw, by;

    if (row.inline) {
      var sb = ctlBox(x, w);
      tw = Math.max(30, sb[1] - 58);
      gr.DrawText(valText, F.small, row.off ? C.text : C.accent, sb[0] + tw + 10, y,
                     Math.max(24, sb[1] - tw - 10), h, FLAG_RIGHT);
      tx = sb[0];
      by = y + Math.round(h / 2) - 2;
    } else {
      gr.DrawText(valText, F.small, row.off ? C.text : C.accent, x + w - 92, y, 92, 18, FLAG_RIGHT);
      tx = x + 1;
      tw = w - 2;
      by = y + 30;
    }
    gr.FillSolidRect(tx, by, tw, 4, A(C.line, row.off ? 110 : 210));
    gr.FillSolidRect(tx, by, Math.max(2, Math.round(tw * t)), 4, A(row.off ? C.dim : C.accent, row.off ? 110 : 225));
    if (row.ticks && row.ticks > 1) {
      var tkn = Math.floor(row.ticks);
      var curT = Math.round(row.value - row.min);
      for (var tki = 0; tki < tkn; tki++) {
        var tkx = tx + Math.round(tw * tki / (tkn - 1));
        var tkcol = (tki === curT) ? A(row.off ? C.dim : C.accent, row.off ? 110 : 235)
                                   : A(C.line, row.off ? 95 : 185);
        gr.FillSolidRect(tkx, by + 10, 1, 4, tkcol);
      }
    }
    var kcx = tx + Math.round(tw * t);
    var kcol = row.off ? C.dim : C.accent;
    var ks = '\uE91F';
    var kw = 0, kh = 0;
    try { kw = textWidthOf(gr, ks, F.knob); } catch (eKW) { kw = 0; }
    try { kh = gr.CalcTextHeight(ks, F.knob); } catch (eKH) { kh = 0; }
    if (!(kw > 0)) kw = Math.max(10, Math.round((FONT_BASE || 12) * 1.05));
    if (!(kh > 0)) kh = kw;
    gr.DrawText(ks, F.knob, kcol,
                   Math.round(kcx - kw / 2), Math.round(by + 2 - kh / 2),
                   Math.ceil(kw) + 2, Math.ceil(kh), FLAG_CENTER);
    return;
  }
}

function sliderValueAt(row, rect, mx) {
  var t = (mx - rect.x) / Math.max(1, rect.w);
  var v = row.min + (row.max - row.min) * clamp(t, 0, 1);
  return Math.round(v);
}

function settingsHit(x, y) {

  var cb = settingsCloseRect();
  if (cb && inRect(cb, x, y)) return { k: 'close' };
  var rb = settingsResetRect();
  if (rb && inRect(rb, x, y)) return { k: 'reset' };

  var P = settingsLayout();
  var i, j;

  for (i = 0; i < P.cats.length; i++) {
    if (inRect(P.cats[i].rect, x, y)) return { k: 'cat', v: P.cats[i].id };
  }

  for (i = 0; i < P.items.length; i++) {
    var it = P.items[i];
    if (it.kind === 'probe') {
      if (y < P.top - 2 || y > P.bottom + 2) break;
      var pg = probeBlocks(it.x, it.w, it.ay, true);
      var prr = probePickRectOf(pg);
      if (prr && inRect(prr, x, y)) return { k: 'probePick' };
      var srr = probeStopRectOf(pg);
      if (srr && probeBusy && inRect(srr, x, y)) return { k: 'probeStop' };
      var rrr = probeRunRectOf(pg);
      if (rrr && inRect(rrr, x, y)) return { k: 'probeRun' };
      for (var qk = 0; qk < PROBE_Q.length; qk++) {
        var qr = probeQHeadRect(pg, qk);
        if (inRect(qr.hit, x, y)) return { k: 'probeQT', v: PROBE_Q[qk] };
      }
      for (var pk = 0; pk < PROBE_SRC.length; pk++) {
        var pk2 = probePNameRect(pg, pk);
        if (inRect(pk2.hit, x, y)) return { k: 'probePT', v: PROBE_SRC[pk] };
      }
      break;
    }
    if (it.kind !== 'row' || !it.hits) continue;
    if (it.row.off) continue;
    for (j = 0; j < it.hits.length; j++) {
      var hh = it.hits[j];
      if (!inRect(hh.rect, x, y)) continue;
      if (y < P.top - 1 || y > P.bottom + 1) continue;
      return { k: hh.k, row: it.row, v: hh.v, rect: hh.rect, id: hh.id, close: hh.close };
    }
  }
  return { k: 'panel' };
}

function applySliderDrag(mx) {
  if (!setDrag) return;
  var P = settingsLayout();
  for (var i = 0; i < P.items.length; i++) {
    var it = P.items[i];
    if (it.kind !== 'row' || !it.hits || it.row.id !== setDrag) continue;
    for (var j = 0; j < it.hits.length; j++) {
      var hh = it.hits[j];
      if (hh.k !== 'slider') continue;
      var row = it.row;
      if (row.off) return;
      var v = sliderValueAt(row, hh.rect, mx);
      if (v === row.value) return;
      row.value = v;
      if (row.applyOnRelease) { repaint(); return; }
      if (typeof row.onSet === 'function') row.onSet(v);
      repaint();
      return;
    }
  }
}

function deferredSliderById(id) {
  if (!id) return null;
  var P = settingsLayout();
  for (var i = 0; i < P.items.length; i++) {
    var it = P.items[i];
    if (it.kind === 'row' && it.row && it.row.id === id && it.row.applyOnRelease) return it.row;
  }
  return null;
}

function setScrollbarRect() {
  var g = sbGeom['set'];
  if (!g || g.total <= g.visible || g.h <= 0) return null;
  return { x: g.x - 8, y: g.y, w: 16, h: g.h };
}

function settingsMouseDown(x, y) {
  var sb = setScrollbarRect();
  if (sb && inRect(sb, x, y)) {
    var g = sbGeom['set'];
    var p = scrollbarParts(g);
    var onThumb = (y >= p.thumbY && y <= p.thumbY + p.thumbH);
    sbDrag = { id: 'set', grab: onThumb ? (y - p.thumbY) : Math.round(p.thumbH / 2) };
    scrollDragTo(y);
    repaint();
    return true;
  }

  var hit = settingsHit(x, y);
  if (hit.k === 'slider') {
    setDrag = hit.row.id;
    applySliderDrag(x);
    return true;
  }
  return true;
}

var BG_FX_SLIDERS = { veil: 1, blur: 1, lum: 1, sat: 1 };

function settingsMouseUp(x, y) {
  var dragged = setDrag;
  setDrag = '';
  sbDrag = null;
  if (dragged) {
    var dRow = deferredSliderById(dragged);
    if (dRow && typeof dRow.onSet === 'function') {
      dRow.onSet(dRow.value);
      repaint();
      return;
    }
    if (BG_FX_SLIDERS[dragged]) flushBackdrop();
  }

  var hit = settingsHit(x, y);
  if (hit.k === 'close') { closeSettings(); return; }
  if (hit.k === 'reset') { resetSettingCat(); return; }
  if (hit.k === 'cat') {

    if (hit.v !== setCat) { setCat = hit.v; setScroll = 0; }
    repaint();
    return;
  }
  if (hit.k === 'probePick') {
    openProbeScriptMenu(x, y);
    return;
  }
  if (hit.k === 'probeRun') {
    if (!probeBusy) probeStart();
    return;
  }
  if (hit.k === 'probeStop') {
    if (probeBusy) probeCancel();
    return;
  }
  if (hit.k === 'probeQT') { probeToggleQ(hit.v); return; }
  if (hit.k === 'probePT') { probeToggleP(hit.v); return; }

  if (hit.k === 'pick') {
    if (hit.id === 'playScript') openScriptMenu(x, y);

    else if (hit.id === 'quality') openQualityMenu(x, y);
    return;
  }
  if (hit.k === 'edit') {
    if (hit.row && hit.row.kind === 'text') startSettingEdit(hit.row);
    return;
  }
  if (hit.k === 'opt' && typeof hit.row.onPick === 'function') {
    hit.row.onPick(hit.v);
    repaint();
    return;
  }
  if (hit.k === 'link') {
    var lu = String((hit.row && hit.row.url) || '');
    closeSettings();
    if (!lu) return;
    var lok = openUrlWithShell(lu);
    setStatus(lok ? '已打开：' + lu : '打不开，地址：' + lu, !lok);
    return;
  }
  if (hit.k === 'btn') {
    runSettingsButton(hit.id, hit.close);
    return;
  }
  if (hit.k === 'panel') {
    if (editKind === 'setting') commitEdit();
    return;
  }
}

function resetSettingCat() {
  if (setCat === 'account') { setStatus('「账号」页没有可恢复的默认项'); return; }
  var bg = false, ui = false;
  if (setCat === 'look') {
    setProp('lx.uiScale', 'auto');
    setProp('lx.fontSize', '');
    setProp('lx.fontScale', '');
    setProp('lx.fontColor', '');
    setProp('lx.theme', 'auto');
    setProp('lx.rowLines', '2');
    setProp('lx.rowGap', 0);
    setProp('lx.rightRowGap', 0);
    setProp('lx.bgArt', '1');
    setProp('lx.bgHue', -1);
    setProp('lx.bgVeil', 50);
    setProp('lx.bgBlur', 20);
    setProp('lx.bgLum', 100);
    setProp('lx.bgSat', 50);
    setProp('lx.bgArtAlpha', '');
    if (NM.lx && typeof NM.lx.clearResolveCache === 'function') NM.lx.clearResolveCache();
    ui = true;
    bg = true;
  } else if (setCat === 'src') {
    setProp('lx.cacheDir', '');
    setProp('lx.cacheDirMp3', '');
    setProp('lx.cacheDirFlac', '');
    setProp('lx.bioAuto', 1);
    setProp('lx.commentAuto', 1);
    setProp('lx.lyricAuto', 1);
    setProp('lx.checkExt', 1);
    resetCachePaths();
    try { publishCacheDir(); } catch (ePCD) {}
    setProp('lx.scriptDir', '');
    setProp('lx.script.' + platform, '');
    setProp('lx.onlineScriptUrl', '');
    setProp('lx.playMode', 'stream');
    setProp('lx.download', 0);
    setQuality('320k');
    if (NM.lx && typeof NM.lx.clearResolveCache === 'function') NM.lx.clearResolveCache();
  } else if (setCat === 'tag') {
    setProp('lx.embedCover', 1);
    setProp('lx.pushCover', 0);
    setProp('lx.streamAttach', 1);
    setProp('lx.streamCover', 1);
    setProp('lx.streamWake', 0);

    ATTACH_KEY = '';
    NOWPLAY_KEY = '';
    EMBED_COVER = embedCoverEnabled();
    PUSH_COVER = pushCoverEnabled();
  } else if (setCat === 'lyrics') {
    setProp('lx.lyricAuto', 1);
    setProp('lx.lyricWordFirst', 'word');
    setProp('lx.lyricPlatform', '');
    setProp('lx.lyricMergeTrans', 1);
    setProp('lx.lyricDir', '');
    try { publishLyricDir(); } catch (ePLD0) {}
  } else if (setCat === 'probe') {
    setProp('lx.probeQ', '');
    setProp('lx.probeSrc', '');
    setProbeScript('');
  }
  setStatus('已恢复「' + SET_CATS[catIndexOf(setCat)].name + '」的默认值');
  applyTheme(true);
  if (bg) { bgArtKey = ''; syncEraseMode(); refreshBackground(true); }
  if (ui) { applyUiScale(); return; }
  buildBackdrop();
  repaint();
}

function runSettingsButton(id, close) {
  if (close) closeSettings();
  if (id === 'refresh') refreshCurrentPage();
  else if (id === 'reload') reloadSources();
  else if (id === 'import') importSourceScript();
  else if (id === 'reembed') reembedCurrentCover();
  else if (id === 'clearcache') clearCache();
  else if (id === 'logs') openDiagnostics();
  else if (id === 'openScriptDir') openScriptDirAction();
  else if (id === 'openNowPlay') openNowPlayDir();
  else if (id === 'eslreqNow') eslRequestNow();
  else if (id === 'lxcastNow') lxBroadcastNow();

  else if (id === 'defCacheDir') {
    setProp('lx.cacheDir', '');
    resetCachePaths();
    try { publishCacheDir(); } catch (ePCD1) {}
    setStatus('缓存目录已恢复默认');
  }
  else if (id === 'defCacheDirMp3') {
    setProp('lx.cacheDirMp3', '');
    resetCachePaths();
    setStatus('MP3 缓存目录已恢复默认');
  }
  else if (id === 'defCacheDirFlac') {
    setProp('lx.cacheDirFlac', '');
    resetCachePaths();
    setStatus('FLAC 缓存目录已恢复默认');
  }
  else if (id === 'defLyricDir') {
    setProp('lx.lyricDir', '');
    try { publishLyricDir(); } catch (ePLD1) {}
    setStatus('歌词下载目录已恢复默认');
    repaint();
  }
  else if (id === 'defScriptDir') { setProp('lx.scriptDir', ''); setStatus('音源目录已恢复自动探测'); }
  else if (id === 'defOnlineScriptUrl') {
    setProp('lx.onlineScriptUrl', '');
    setStatus('已关闭在线音源自动更新');
    repaint();
  }
  else if (id === 'clearhw') {
    setProp('lx.keyword', '');
    setProp('lx.collKeyword.playlist', '');
    setProp('lx.collKeyword.artist', '');
    searchKeyword = '';
    collKeyword = '';
    collKeywordMem = {};
    setStatus('已清空搜索历史');
  }
  else if (id === 'installNode') { installNodeAction(); }
  else if (id === 'doctorStart') { doctorStart(); }
  else if (id === 'doctorStop') { doctorStop(); }
  else if (id.indexOf('accLogin:') === 0) { accountLogin(id.slice(9)); }
  else if (id.indexOf('accCancel:') === 0) { accountCancel(id.slice(10)); }
  else if (id.indexOf('accClear:') === 0) { accountClear(id.slice(9)); }
  repaint();
}

function drawBottomFade(gr) {
  if (!fadeBottom) return;
  var bottom = H;
  if (bottom <= 0) return;
  var h = (THEME === 'light') ? 30 : 50;
  if (h > bottom) h = bottom;
  if (h < 4) return;
  var a = (THEME === 'light') ? 10 : 70;
  try {
    gr.FillGradRect(0, bottom - h, W, h, 90, A(0x000000, 0), A(0x000000, a), 1);
  } catch (e) {}
}

function footerSplitX() {
  if (L.right && L.right.w > 0) return L.right.x;
  return W;
}

function footerZoneAt(x, y) {
  if (!(y >= H - FOOT_H)) return '';
  if (L.right && L.right.w > 0 && x >= L.right.x) return 'right';
  return 'left';
}

function rightFooterInfo() {
  if (!L.right || L.right.w <= 0 || rightCollapsed) return '';
  var txt = rightListName(rightMode) + '（' + rightTotal + ' 首）';
  var pr = rightPlayingRow();
  if (pr >= 0 && pr < rightTotal) txt += ' · 正在播放第 ' + (pr + 1) + ' 首';
  else if (rightSel >= 0 && rightSel < rightTotal) txt += ' · 选中第 ' + (rightSel + 1) + ' 首';
  return txt;
}

function drawFooter(gr) {
  var y = H - FOOT_H;
  var sx = footerSplitX();
  var hasRight = !!(L.right && L.right.w > 0);
  var leftW = hasRight ? sx : W;

  var isErr = statusIsError;

  var col = busy ? C.accent : C.dim;
  if (isErr) col = C.err;
  else if (footLeftHot) col = C.text;

  var src = sourceCount();
  var pin = scriptPrefId(platform);
  var hint = (NM.lx.state.loading ? '音源加载中'
    : (pin ? ('音源：' + scriptShort(platform)) : ('音源 ' + src))) + ' · 双击播放';
  var mc = multiCount();
  if (mc) hint = '已勾选 ' + mc + ' 首 · 右键批量加入播放列表';
  if (isErr) hint = '点此看原因 ›';
  var hintCol = isErr ? C.err : (mc ? C.accent : C.dim);
  if (footLeftHot && !isErr) hintCol = C.text;

  var hintW = Math.min(220, Math.max(0, leftW - 220));
  if (hintW < 60) hintW = 0;
  var statusW = Math.max(40, leftW - PAD - (hintW ? (hintW + 16) : 10));
  gr.DrawText(status, F.small, col, PAD, y, statusW, FOOT_H, FLAG_LEFT);
  if (hintW > 0) gr.DrawText(hint, F.small, hintCol, leftW - 10 - hintW, y, hintW, FOOT_H, FLAG_RIGHT);

  if (hasRight) {
    gr.DrawLine(sx, y + 5, sx, y + FOOT_H - 5, 1, A(C.line, 150));
    var rtxt = rightFooterInfo();
    if (rtxt) {
      gr.DrawText(rtxt, F.small, footRightHot ? C.accent : C.dim,
                     sx + 10, y, Math.max(20, W - sx - 20), FOOT_H, FLAG_LEFT);
    }
  }
}

var WATCH_BOOTED = false;
function on_paint(gr, x, y, width, height, rects) {
  if (W <= 0 || H <= 0) return;
  if (rects && rects.length === 0) return;

  syncEraseMode();

  if (!WATCH_BOOTED) {    WATCH_BOOTED = true;
    try { if (fb.IsPlaying && !fb.IsPaused) ensureProgressTimer(); } catch (ePT0) { }
  }

  gr = scaledGraphics(gr);

  if (setOpen || overlay) {
    paintPanelBg(gr);
  } else if (g_needClear) {
    g_needClear = false;
    paintPanelBg(gr);
  }

  gr.SetTextRenderingHint(4); // 4 = AntiAlias (grayscale), avoids ClearType colour fringes on pseudo-transparent surfaces
  gr.SetSmoothingMode(4);
  drawBackdrop(gr);

  beginFrame();

  drawHeader(gr);

  var uiHidden = !!(setOpen || overlay);

  if (uiHidden) {
    if (L.headSearch || L.headFallback) drawSearchBox(gr);
  } else if (tab === 0) {
    drawBoardList(gr);
    if (L.headSearch || L.headFallback) drawSearchBox(gr);
    drawTrackHeader(gr);
    drawTrackList(gr);
  } else if (isBrowseTab()) {
    drawSearchBox(gr);
    drawCollSearchBox(gr);
    drawCollList(gr);
    drawTrackHeader(gr);
    drawTrackList(gr);
  } else {
    drawSearchBox(gr);
    drawTrackHeader(gr);
    drawTrackList(gr);
  }

  if (!uiHidden) drawContentToggles(gr);
  drawRightPanel(gr);
  drawFooter(gr);
  drawBottomFade(gr);

  if (setOpen) { drawSettings(gr); return; }
  if (overlay) {
    rebuildOverlayLines(false);
    drawOverlay(gr);
  }
}
function setCursorHand(on) {
  if (on === cursorHand) return;
  cursorHand = on;
  try { window.SetCursor(on ? 32649 : 32512); } catch (e) {}
}

function syncPanelSize() {
  var pw = Number(window.Width) || 0;
  var ph = Number(window.Height) || 0;
  if (!(pw > 0)) pw = 600;
  if (!(ph > 0)) ph = 400;
  W = Math.max(1, Math.ceil(pw / UI_S));
  H = Math.max(1, Math.ceil(ph / UI_S));
}

function on_size() {
  refreshUiScale();
  lxSetResizeBg();
  syncPanelSize();
  syncEraseMode();
  computeLayout();
  clampScroll();
  if (overlay) rebuildOverlayLines(true);
  buildBackdrop();
  sbGeom = {};
  sbDrag = null;
  repaint();
}

function on_colours_changed() {
  applyTheme(true);
  lxSetResizeBg();
  if (W > 0 && H > 0) {
    if (bgFxTimer) { try { clearTimeout(bgFxTimer); } catch (eBC) {} bgFxTimer = 0; }
    if (bgSchedTimer) { try { clearTimeout(bgSchedTimer); } catch (eBC2) {} bgSchedTimer = 0; }
    syncEraseMode();
    buildBackdrop();
    repaint();
  }
}

var bgSchedTimer = 0;
var g_needClear = false;
var lxWallTimer = 0;
var lxWallLeadAt = 0;
function lxWallpaperChanged() {
  var now = Date.now();
  syncEraseMode();
  if (now - lxWallLeadAt > 80) {
    lxWallLeadAt = now;
    try { window.Repaint(true); } catch (eW1) {}
  }
  if (lxWallTimer) { try { clearTimeout(lxWallTimer); } catch (eW2) {} }
  lxWallTimer = setTimeout(function () {
    lxWallTimer = 0;
    lxWallLeadAt = Date.now();
    syncEraseMode();
    try { window.Repaint(true); } catch (eW3) {}
  }, 60);
}

function fw_onBusMessage(name, info) {
  if (name === 'fullscreenWallpaperRepaint' || name === 'fullscreenWallpaper' || name === 'fw_values') {
    lxWallpaperChanged();
    return;
  }
  if (name === 'lx_play_url') {
    var uu = (info && (info.url || info.path)) || (typeof info === 'string' ? info : '');
    var tr = uu ? lxUrlMapGet(uu) : null;
    try { fw_notify('lx_play_ack', { url: uu, ok: !!tr }); } catch (eAck) { }
    if (tr) {
      NM.lx.pushLog('info', '播放列表死链 → 重新取链：' + (tr.artist ? tr.artist + ' - ' : '') + (tr.title || ''));
      setStatus('重新取链：' + (tr.title || '') + ' …');
      playTrack(tr, false, {});
    } else {
      NM.lx.pushLog('warn', '播放列表死链，且没有对应曲目记录：' + String(uu).slice(0, 80));
      setStatus('这一项没有曲目记录，只能从面板重新搜一次', true);
    }
    return;
  }
  if (name === 'lx_lyric_dir_request') {
    var ldNow = Date.now();
    if (ldNow - LX_LYRIC_DIR_REQ_LAST < 2000) return;
    LX_LYRIC_DIR_REQ_LAST = ldNow;
    publishLyricDir();
    return;
  }
  if (name === 'lx_cache_dir_request') {
    var cacheNow = Date.now();
    if (cacheNow - LX_CACHE_REQ_LAST < 2000) return;
    LX_CACHE_REQ_LAST = cacheNow;
    publishCacheDir();
    return;
  }
  if (name === 'lx_now_request') {
    var lxNow = Date.now();
    if (lxNow - LX_REQ_LAST < 2000) return;
    LX_REQ_LAST = lxNow;
    try { NOW_INFO_KEY = ''; lxPublishNow(0); } catch (eRR) {}
    return;
  }
}

function applyUiScale() {
  if (!refreshUiScale()) initTheme();
  var w0 = W, h0 = H;
  syncPanelSize();
  computeLayout();
  clampScroll();
  if (overlay) rebuildOverlayLines(true);
  sbGeom = {};
  if (W !== w0 || H !== h0) buildBackdrop();
  repaint();
}

function selectTab(i) {
  i = clampTab(i);
  if (i === tab && viewMode !== 'similar') return;
  if (editKind) endEdit();
  if (viewMode === 'similar') {
    similarToken++;
    similarBusy = false;
    similarSnap = null;
    similarSeed = null;
    viewMode = 'search';
  }
  tab = i;
  try { setP('lx.tab', tab); } catch (e) {}
  trackScroll = 0;
  boardScroll = 0;
  collScroll = 0;
  selected = -1;
  tracks = [];
  trackTitle = '';
  computeLayout();
  clampScroll();

  if (tab === 0) {
    if (viewMode !== 'board' || !tracks.length) loadBoard();
  } else if (tab === 1) {
    if (searchKeyword) openSearchAgain();
    else loadHot(false);
  } else if (isFavTab()) {
    loadFavorites(true);
  } else {
    loadRecommend(false);
  }
  repaint();
}

function toLogical(v) { return (Number(v) || 0) / UI_S; }

function overlayZoneAt(x, y) {
  if (L.right && L.right.w > 0 && x >= L.right.x - 2 && x <= L.right.x + 3 &&
      y >= L.right.y && y <= L.right.y + L.right.h) return 'right';
  var ovR = L.overlay || ((setOpen || overlay) ? { x: 0, y: 0, w: W, h: H } : null);
  if (ovR && inRect(ovR, x, y)) return 'card';
  var titleBottom = (L.contentTop != null) ? L.contentTop : L.bodyTop;
  if (y < titleBottom) return 'title';
  return 'out';
}

function dismissOverlay() {
  if (setOpen) closeSettings();
  else if (overlay) closeOverlay();
}

function startScrollbarDragAt(x, y) {
  var id = scrollbarHit(x, y);
  if (!id) { sbGuard = false; return false; }
  var g = sbGeom[id];
  var p = scrollbarParts(g);
  var onThumb = (y >= p.thumbY && y <= p.thumbY + p.thumbH);
  sbDrag = { id: id, grab: onThumb ? (y - p.thumbY) : Math.round(p.thumbH / 2) };
  sbGuard = true;
  scrollDragTo(y);
  repaint();
  return true;
}

function clearRightRailHots() {
  if (rightTogHot || rightTabHot || rightHoverRow >= 0) {
    rightTogHot = false;
    rightTabHot = '';
    rightHoverRow = -1;
    repaint();
  }
}

function clearTitleBarHots() {
  var dirty = false;
  if (qBarHot) { qBarHot = false; dirty = true; }
  if (scriptHot) { scriptHot = false; dirty = true; }
  if (platformHot) { platformHot = false; dirty = true; }
  if (dirty) repaint();
}

function rightRailHover(x, y) {
  if (!L.right) return;
  clearTitleBarHots();
  var rt = rightToggleRect();
  var rTogHot = !!(rt && inRect(rt, x, y));
  var rTabHot = rightModeBtnAt(x, y);
  var rRow = rightRowAtY(y, x);
  if (rTogHot !== rightTogHot || rRow !== rightHoverRow || rTabHot !== rightTabHot) {
    rightTogHot = rTogHot;
    rightHoverRow = rRow;
    rightTabHot = rTabHot;
    repaint();
  }
  setCursorHand(rTogHot || rTabHot !== '' || rRow >= 0);
}

function titleBarHover(x, y) {
  clearRightRailHots();
  if (sideTogHot) { sideTogHot = false; repaint(); }
  var hand = false;
  var i;
  for (i = 0; i < TAB_DEFS.length; i++) if (inRect(tabRect(i), x, y)) hand = true;
  if (W >= 440 && qualityRect() && inRect(qualityRect(), x, y)) hand = true;
  if (scriptBarRect() && inRect(scriptBarRect(), x, y)) hand = true;
  if (platformBoxHot(x, y)) hand = true;
  var shHover = (L.headSearch || L.headFallback) ? searchInputRect() : null;
  if (shHover && inRect(shHover, x, y)) hand = true;
  var b;
  for (b = 0; b < HEAD_BTNS.length; b++) {
    if (headerButtonVisible(HEAD_BTNS[b].key) && headerButtonEnabled(HEAD_BTNS[b].key) && inRect(headerButtonRect(HEAD_BTNS[b].key), x, y)) hand = true;
  }
  setCursorHand(hand);

  var barHot = scriptBarHot(x, y);
  if (barHot !== scriptHot) { scriptHot = barHot; repaint(); }
  var qHot = qualityBarHot(x, y);
  if (qHot !== qBarHot) { qBarHot = qHot; repaint(); }
  var pHot = platformBoxHot(x, y);
  if (pHot !== platformHot) { platformHot = pHot; repaint(); }
}

function rightRailClick(x, y) {
  if (!L.right) return true;
  var bm0 = rightModeBtnAt(x, y);
  if (bm0) { onRightModeBtnClick(bm0); return true; }
  var rt0 = rightToggleRect();
  if (rt0 && inRect(rt0, x, y)) { toggleRight(); return true; }
  var ri0 = rightRowAtY(y, x);
  if (ri0 >= 0) {
    rightSel = ri0;
    var pl0 = rightTargetPlaylist(false);
    if (!(pl0 >= 0)) { repaint(); return true; }
    try {
      plman.SetPlaylistFocusItem(pl0, ri0);
      plman.ClearPlaylistSelection(pl0);
      plman.SetPlaylistSelectionSingle(pl0, ri0, true);
    } catch (eRS) { }
    repaint();
  }
  return true;
}

function titleBarClick(x, y) {
  var b;
  for (b = 0; b < HEAD_BTNS.length; b++) {
    var btn = HEAD_BTNS[b];
    if (!headerButtonVisible(btn.key) || !inRect(headerButtonRect(btn.key), x, y)) continue;
    if (btn.key === 'settings') { if (setOpen) closeSettings(); else openSettings(); }
    else if (btn.key === 'comments') toggleComments();
    else if (btn.key === 'bio') toggleBio();
    else if (btn.key === 'similar') {
      if (!headerButtonEnabled('similar')) { setStatus('没有当前曲目，先播放或选中一首再点「相似」', true); return true; }
      openSimilarSongs();
    }
    return true;
  }
  var i;
  for (i = 0; i < TAB_DEFS.length; i++) {
    if (inRect(tabRect(i), x, y)) { dismissOverlay(); selectTab(i); return true; }
  }
  var shHit = (L.headSearch || L.headFallback) ? searchInputRect() : null;
  if (shHit && inRect(shHit, x, y)) {
    var crHit = searchClearRect();
    var clearHit = !!(crHit && inRect(crHit, x, y));
    dismissOverlay();
    if (clearHit) { clearSearchKeyword(); return true; }
    if (tab !== 1) selectTab(1);
    openSearch();
    return true;
  }
  var pbrT = platformBoxRect();
  if (pbrT && inRect(pbrT, x, y)) {
    openPlatformMenu(pbrT.x, pbrT.y + pbrT.h);
    return true;
  }
  var sbr = scriptBarRect();
  if (sbr && inRect(sbr, x, y)) { openScriptMenu(sbr.x, sbr.y + sbr.h); return true; }
  if (W >= 440 && qualityRect() && inRect(qualityRect(), x, y)) {
    var qrr = qualityRect();
    openQualityMenu(qrr.x, qrr.y + qrr.h);
    return true;
  }
  return true;
}

function overlayCardClick(x, y) {
  var cbr = overlayCloseRect();
  if (cbr && inRect(cbr, x, y)) { closeOverlay(); return true; }

  if (overlay === 'probe') {
    var pkr = probePickRect();
    if (pkr && inRect(pkr, x, y)) { openProbeScriptMenu(pkr.x, pkr.y + pkr.h); return true; }
    var psr = probeStopRect();
    if (probeBusy && psr && inRect(psr, x, y)) { probeCancel(); return true; }
    var pab = probeAgainRect();
    if (pab && inRect(pab, x, y)) { if (!probeBusy) probeStart(); return true; }
    return true;
  }

  if (overlay === 'bio' && bioSplitOn()) {
    var bg = bioLayout();
    if (bg.pic && inRect(bg.pic, x, y)) {
      if (Date.now() - bioPicDblAt < 500) return true;
      if (bioPicClickTimer) clearTimeout(bioPicClickTimer);
      bioPicClickTimer = setTimeout(function () {
        bioPicClickTimer = 0;
        togglePlayback();
      }, 240);
      return true;
    }
    var bmr = bioMoreRect(bg);
    if (bmr && inRect(bmr, x, y)) { bioMoreClick(); return true; }
    var si = bioSongAt(x, y);
    if (si >= 0) { bioSongSel = si; repaint(); }
  }
  return true;
}

function on_mouse_move(x, y, mask) {
  x = toLogical(x);
  y = toLogical(y);
  mouseX = x;
  mouseY = y;

  if (x !== lastMoveX || y !== lastMoveY) {
    lastMoveX = x;
    lastMoveY = y;
    var _mvNow = Date.now();
    if (_mvNow - moveRepaintAt >= 24) {
      moveRepaintAt = _mvNow;
      repaint();
    }
  }

  if (colDrag) {
    var held = (typeof mask === 'number') ? !!(mask & 1) : true;
    if (!held) endColDrag();
    else { colDragTo(x); return; }
  }

  var drawHover = true;   

  if (setOpen || overlay) {
    if (sbDrag) {
      var heldO = (typeof mask === 'number') ? !!(mask & 1) : true;
      if (!heldO) sbDrag = null;
      else { scrollDragTo(y); setCursorHand(true); return; }
    }
    var ozv = overlayZoneAt(x, y);
    if (ozv === 'out') {
      clearTitleBarHots();
      clearRightRailHots();
      setCursorHand(false);
      return;
    }
    if (ozv === 'right') { rightRailHover(x, y); return; }
    if (ozv === 'title') { titleBarHover(x, y); return; }
  }

  if (!setOpen && !overlay) {
    var edgeHover = colEdgeAt(x, y);
    if (edgeHover !== colHotEdge) {
      colHotEdge = edgeHover;
      try { window.SetCursor(edgeHover ? 32644 : 32512); } catch (eCH) { }
      cursorHand = false;
    }
    if (edgeHover) return;
  }

  if (!setOpen && !overlay && L.right) {
    var rt = rightToggleRect();
    var rTogHot = !!(rt && inRect(rt, x, y));
    var rTabHot = rightModeBtnAt(x, y);
    var rRow = rightRowAtY(y, x);
    if (rTogHot !== rightTogHot || rRow !== rightHoverRow || rTabHot !== rightTabHot) {
      rightTogHot = rTogHot;
      rightHoverRow = rRow;
      rightTabHot = rTabHot;
      repaint();
    }
  }

  if (setOpen) {
    if (sbDrag) {
      var heldSb = (typeof mask === 'number') ? !!(mask & 1) : true;
      if (!heldSb) sbDrag = null;
      else { scrollDragTo(y); setCursorHand(true); return; }
    }
    if (setDrag) {
      var held2 = (typeof mask === 'number') ? !!(mask & 1) : true;
      if (held2) { applySliderDrag(x); setCursorHand(true); return; }
      var droppedId = setDrag;
      setDrag = '';
      var droppedRow = deferredSliderById(droppedId);
      if (droppedRow && typeof droppedRow.onSet === 'function') {
        droppedRow.onSet(droppedRow.value);
        repaint();
        return;
      }
    }
    var hh0 = settingsHit(x, y);
    var sbR = setScrollbarRect();
    setCursorHand((sbR && inRect(sbR, x, y)) || hh0.k !== 'panel');
    var setG = sbGeom['set'];
    updateScrollbarHot(x, y, (sbR && setG && sbHoverAt('set', setG.x, setG.y, setG.h)) ? 'set' : '');
    if (drawHover) {
      var hk = hh0.k + '|' + (hh0.row ? hh0.row.id : '') + '|' +
               (hh0.v == null ? '' : hh0.v) + '|' + (hh0.id || '');
      if (hk !== setHot) { setHot = hk; repaint(); }
    }
    return;
  }

  if (sbDrag) {
    var held = (typeof mask === 'number') ? !!(mask & 1) : true;
    if (!held) {
      sbDrag = null;
    } else {
      scrollDragTo(y);
      setCursorHand(true);
      return;
    }
  }

  if (overlay) {
    var cb = overlayCloseRect();
    var hotClose = !!(cb && inRect(cb, x, y));

    var hotSb = !!scrollbarHit(x, y);
    updateScrollbarHot(x, y);

    var bIdx = bioSongAt(x, y);
    var bMore = false;
    if (overlay === 'bio' && bioSplitOn()) {
      var bmr = bioMoreRect(bioLayout());
      bMore = !!(bmr && inRect(bmr, x, y));
    }
    if (bMore !== bioMoreHot) {
      bioMoreHot = bMore;
      repaint();
    }

    var barOnHere = scriptBarHot(x, y);
    if (barOnHere !== scriptHot) {
      scriptHot = barOnHere;
      repaint();
    }
    var qOnHere = qualityBarHot(x, y);
    if (qOnHere !== qBarHot) {
      qBarHot = qOnHere;
      repaint();
    }

    if (overlay === 'probe') {
      var pab2 = probeAgainRect();
      var pOn = !!(pab2 && inRect(pab2, x, y));
      var pkr2 = probePickRect();
      var pkOn = !!(pkr2 && inRect(pkr2, x, y));
      var psr2 = probeStopRect();
      var psOn = !!(probeBusy && psr2 && inRect(psr2, x, y));
      if (pOn !== probeHot) {
        probeHot = pOn;
        repaint();
      }
      if (pkOn !== probePickHot) {
        probePickHot = pkOn;
        repaint();
      }
      if (psOn !== probeStopHot) {
        probeStopHot = psOn;
        repaint();
      }
      setCursorHand(hotClose || pOn || pkOn || psOn);
      return;
    }

    setCursorHand(hotClose || hotSb || bIdx >= 0 || bMore || barOnHere || qOnHere ||
                  (overlay === 'bio' && !!bioPicAt(x, y)));

    if (drawHover) {
      var okey = overlay + '|' + (hotClose ? 1 : 0) + (hotSb ? 1 : 0);
      if (okey !== overlayHot) { overlayHot = okey; repaint(); }
    }
    return;
  }

  var ti = trackAt(x, y);
  var bi = tab === 0 ? boardAt(x, y) : -1;
  var ci = isBrowseTab() ? collAt(x, y) : -1;

  var newKind = ti >= 0 ? 'track' : (bi >= 0 ? 'board' : (ci >= 0 ? 'coll' : ''));
  var newRow = newKind === 'track' ? ti : (newKind === 'board' ? bi : (newKind === 'coll' ? ci : -1));
  var newBtn = newKind === 'track' ? buttonAt(x, y) : '';

  var hand = false;
  if (scrollbarHit(x, y)) hand = true;
  else if (y >= H - FOOT_H) hand = true;
  else if (newBtn) hand = true;
  else if (checkAt(x, y) >= 0) hand = true;
  else if (newKind === 'track') hand = false;
  else if (searchClearRect() && inRect(searchClearRect(), x, y)) hand = true;
  else if (((tab === 1 || isBrowseTab()) || (tab === 0 && (L.headSearch || L.headFallback))) && inRect(L.search, x, y)) hand = true;
  else if (collClearRect() && inRect(collClearRect(), x, y)) hand = true;
  else if (isBrowseTab() && collSearchRect() && inRect(collSearchRect(), x, y)) hand = true;
  else if (collRecRect() && inRect(collRecRect(), x, y)) hand = true;
  else if (L.hbtnBack && inRect(L.hbtnBack, x, y)) hand = true;
  else if (headButtonsReady() && L.hbtnPlay && inRect(L.hbtnPlay, x, y)) hand = true;
  else if (sideToggleRect() && inRect(sideToggleRect(), x, y)) hand = true;
  else if (rightToggleRect() && inRect(rightToggleRect(), x, y)) hand = true;
  else if (rightModeBtnAt(x, y)) hand = true;
  else {
    for (var i = 0; i < TAB_DEFS.length; i++) if (inRect(tabRect(i), x, y)) hand = true;
    if (W >= 440 && inRect(qualityRect(), x, y)) hand = true;
    if (scriptBarRect() && inRect(scriptBarRect(), x, y)) hand = true;
    if (platformBoxHot(x, y)) hand = true;
  var shHover = (L.headSearch || L.headFallback) ? searchInputRect() : null;
  if (shHover && inRect(shHover, x, y)) hand = true;
    for (var b = 0; b < HEAD_BTNS.length; b++) {
      if (headerButtonVisible(HEAD_BTNS[b].key) && headerButtonEnabled(HEAD_BTNS[b].key) && inRect(headerButtonRect(HEAD_BTNS[b].key), x, y)) hand = true;
    }
    if (newKind === 'board' || newKind === 'coll') hand = true;
  }
  setCursorHand(hand);

  var togR = sideToggleRect();
  var togHot = !!(togR && inRect(togR, x, y));
  var rtR = rightToggleRect();
  var rtHot = !!(rtR && inRect(rtR, x, y));
  if (togHot !== sideTogHot || rtHot !== rightTogHot) {
    sideTogHot = togHot;
    rightTogHot = rtHot;
    repaint();
  }

  var barHot = scriptBarHot(x, y);
  if (barHot !== scriptHot) {
    scriptHot = barHot;
    repaint();
  }
  var qHot = qualityBarHot(x, y);
  if (qHot !== qBarHot) {
    qBarHot = qHot;
    repaint();
  }
  var pHot = platformBoxHot(x, y);
  if (pHot !== platformHot) {
    platformHot = pHot;
    repaint();
  }

  updateScrollbarHot(x, y);

  var hHot = !!(L.hbtnPlay && inRect(L.hbtnPlay, x, y));
  if (hHot !== hbtnHot) { hbtnHot = hHot; repaint(); }

  if (!drawHover) return;

  if (newRow !== hoverRow || newKind !== hoverKind || newBtn !== hoverBtn) {
    hoverRow = newRow;
    hoverKind = newKind;
    hoverBtn = newBtn;
    repaint();
  }

  var inFoot = y >= H - FOOT_H;
  var fzM = inFoot ? footerZoneAt(x, y) : '';
  var flM = (fzM === 'left');
  var frM = (fzM === 'right');
  if (flM !== footLeftHot || frM !== footRightHot) {
    footLeftHot = flM;
    footRightHot = frM;
    repaint();
  }
}

function on_mouse_leave() {
  if (colDrag) endColDrag();
  if (colHotEdge) {
    colHotEdge = '';
    try { window.SetCursor(32512); } catch (eCL) { }
  }
  sbDrag = null;
  setCursorHand(false);
  if (sbHotId) { sbHotId = ''; repaint(); }
  if (sideTogHot) { sideTogHot = false; repaint(); }
  if (rightTogHot) { rightTogHot = false; repaint(); }
  if (rightTabHot) { rightTabHot = ''; repaint(); }
  if (hbtnHot) { hbtnHot = false; repaint(); }
  if (rightHoverRow >= 0) { rightHoverRow = -1; repaint(); }
  if (scriptHot) { scriptHot = false; repaint(); }
  if (qBarHot) { qBarHot = false; repaint(); }
  if (probeHot) { probeHot = false; repaint(); }
  if (bioMoreHot) {
    bioMoreHot = false;
    repaint();
  }
  if (hoverRow !== -1 || hoverKind || hoverBtn || footLeftHot || footRightHot) {
    hoverRow = -1;
    hoverKind = '';
    hoverBtn = '';
    footLeftHot = false;
    footRightHot = false;
    repaint();
  }
}

function on_mouse_mbtn_up(x, y) {
  var mode = mbtnMode();
  if (mode === 'off') return false;

  x = toLogical(x);
  y = toLogical(y);
  if (setOpen || overlay) return false;

  if (mode === 'none') return true;

  if (mode === 'right') {
    if (!(W >= RIGHT_MIN_W)) return false;
    toggleRight();
    setStatus('右栏已' + (rightCollapsed ? '收起' : '展开') + '（鼠标中键切换）');
    return true;
  }

  if (!L.board) return false;
  toggleSide();
  setStatus('左栏已' + (sideCollapsed ? '收起' : '展开') + '（鼠标中键切换）');
  return true;
}

function on_mouse_lbtn_down(x, y) {
  x = toLogical(x);
  y = toLogical(y);
  if (setOpen || overlay) {
    var oz = overlayZoneAt(x, y);
    if (oz === 'out') { if (setOpen) closeSettings(); else closeOverlay(); return true; }
    if (oz === 'title') return true;
    if (oz === 'right') {
      var edgR = colEdgeAt(x, y);
      if (edgR) {
        colDrag = { side: edgR, x0: x, w0: (edgR === 'left' ? sideWUser : rightWUser) };
        try { window.SetCursor(32644); } catch (eCE1) { }
        return true;
      }
      startScrollbarDragAt(x, y);
      return true;
    }
    
    if (setOpen) return settingsMouseDown(x, y);
    startScrollbarDragAt(x, y);
    return true;
  }

  var edge0 = colEdgeAt(x, y);
  if (edge0) {
    colDrag = { side: edge0, x0: x, w0: (edge0 === 'left' ? sideWUser : rightWUser) };
    try { window.SetCursor(32644); } catch (eCE) { }
    return true;
  }

  if (!overlay && y < (L.contentTop != null ? L.contentTop : L.bodyTop)) {
    return true;
  }

  return startScrollbarDragAt(x, y);
}

function on_mouse_lbtn_up(x, y) {
  x = toLogical(x);
  y = toLogical(y);

  if (setOpen || overlay) {
    if (colDrag) { endColDrag(); return true; }
    sbDrag = null;
    if (sbGuard) { sbGuard = false; return true; }
    if (setOpen && setDrag) {
      var dragUpId = setDrag;
      var dragUpRow = deferredSliderById(dragUpId);
      if (dragUpRow && typeof dragUpRow.onSet === 'function') {
        setDrag = '';
        dragUpRow.onSet(dragUpRow.value);
        repaint();
        return true;
      }
    }
    var ozU = overlayZoneAt(x, y);
    if (ozU === 'out') { if (setOpen) closeSettings(); else closeOverlay(); return true; }
    if (ozU === 'title') return titleBarClick(x, y);
    if (ozU === 'right') return rightRailClick(x, y);
    if (setOpen) { settingsMouseUp(x, y); return; }
    return overlayCardClick(x, y);
  }

  if (colDrag) { endColDrag(); return true; }
  sbDrag = null;
  if (sbGuard) {
    sbGuard = false;
    hoverRow = -1;
    hoverKind = '';
    hoverBtn = '';
    repaint();
    return;
  }

  if (editKind === 'coll') {
    var cboxU = collSearchRect();
    if (cboxU && inRect(cboxU, x, y)) {
      var crCU = collClearRect();
      if (crCU && inRect(crCU, x, y)) { clearEditText(); return true; }
      return true;
    }
    commitEdit();
  } else if (editKind) {
    if (inRect(L.search, x, y)) {
      var crE = searchClearRect();
      if (crE && inRect(crE, x, y)) { clearEditText(); return; }
      var sbtn = searchBtnRect();
      if (inRect(sbtn, x, y)) { commitEdit(); return; }
      var sbox = searchInputRect();
      if (sbox && inRect(sbox, x, y) && x >= sbox.x + sbox.w - 74) { commitEdit(); return; }
      return;
    }
    commitEdit();
  }

  if (L.right && !overlay) {
    var bmU = rightModeBtnAt(x, y);
    if (bmU) { onRightModeBtnClick(bmU); return true; }

    var ri0 = rightRowAtY(y, x);
    if (ri0 >= 0) {
      rightSel = ri0;
      var pl0 = rightTargetPlaylist(false);
      if (!(pl0 >= 0)) { repaint(); return true; }
      try {
        plman.SetPlaylistFocusItem(pl0, ri0);
        plman.ClearPlaylistSelection(pl0);
        plman.SetPlaylistSelectionSingle(pl0, ri0, true);
      } catch (eRS) { }
      repaint();
      return true;
    }
  }

  if (y >= H - FOOT_H) {
    if (footerZoneAt(x, y) === 'right') {
      if (Date.now() - footDblAt < 600) {
        footDblAt = 0;
        return true;
      }
      if (footClickTimer) { clearTimeout(footClickTimer); footClickTimer = 0; }
      footClickTimer = setTimeout(function () {
        footClickTimer = 0;
        footerRightSingleClick();
      }, 240);
    } else {
      if (footClickTimer) { clearTimeout(footClickTimer); footClickTimer = 0; }
      try { openDiagnostics(); } catch (eD) { }
    }
    return true;
  }

  var crU = searchClearRect();
  if (crU && inRect(crU, x, y)) { clearSearchKeyword(); return true; }

  var crColl = collClearRect();
  if (crColl && inRect(crColl, x, y)) { clearBrowseKeyword(); return true; }

  var ck = checkAt(x, y);
  if (ck >= 0) {
    multiToggle(ck, keyPressed(0x10));
    return;
  }

  for (var b = 0; b < HEAD_BTNS.length; b++) {
    var btn = HEAD_BTNS[b];
    if (!headerButtonVisible(btn.key) || !inRect(headerButtonRect(btn.key), x, y)) continue;
    if (btn.key === 'settings') openSettings();
    else if (btn.key === 'comments') toggleComments();
    else if (btn.key === 'bio') toggleBio();
    else if (btn.key === 'similar') {
      if (!headerButtonEnabled('similar')) { setStatus('没有当前曲目，先播放或选中一首再点「相似」', true); return; }
      openSimilarSongs();
    }
    return;
  }

  for (var i = 0; i < TAB_DEFS.length; i++) {
    if (inRect(tabRect(i), x, y)) {
      selectTab(i);
      return;
    }
  }

  var togRect = sideToggleRect();
  if (togRect && inRect(togRect, x, y)) {
    toggleSide();
    return;
  }
  var rtRect = rightToggleRect();
  if (rtRect && inRect(rtRect, x, y)) {
    toggleRight();
    return;
  }

  var recRect = collRecRect();
  if (recRect && inRect(recRect, x, y)) {
    if (isFavTab()) loadFavorites(true);
    else loadRecommend(collMode === 'top');
    return;
  }

  var pbr = platformBoxRect();
  if (pbr && inRect(pbr, x, y)) {
    openPlatformMenu(pbr.x, pbr.y + pbr.h);
    return;
  }

  var sbr = scriptBarRect();
  if (sbr && inRect(sbr, x, y)) {
    openScriptMenu(sbr.x, sbr.y + sbr.h);
    return;
  }

  if (W >= 440 && inRect(qualityRect(), x, y)) {
    var qrr = qualityRect();
    openQualityMenu(qrr.x, qrr.y + qrr.h);
    return;
  }

  if (!overlay && L.hbtnBack && inRect(L.hbtnBack, x, y)) { closeSimilarView(); return; }
  if (!overlay && L.hbtnPlay && inRect(L.hbtnPlay, x, y)) { headPlayAll(); return; }

  if ((tab === 1 || isBrowseTab() || (tab === 0 && (L.headSearch || L.headFallback))) && inRect(L.search, x, y)) {
    if (tab !== 1) selectTab(1);
    openSearch();
    return;
  }
  var csBox = collSearchRect();
  if (csBox && inRect(csBox, x, y)) {
    openBrowseSearch();
    return;
  }

  if (tab === 0) {
    var bi = boardAt(x, y);
    if (bi >= 0 && bi !== boardIndex) {
      boardIndex = bi;
      selected = -1;
      tracks = [];
      trackScroll = 0;
      repaint();
      loadBoard();
      return;
    }
  }

  if (isBrowseTab()) {
    var ci = collAt(x, y);
    if (ci >= 0 && ci !== collIndex) {
      collIndex = ci;
      selected = -1;
      tracks = [];
      trackScroll = 0;
      repaint();
      if (isFavTab()) loadFavTracks(ci);
      else loadCollTracks(ci);
      return;
    }
  }

  var ti = trackAt(x, y);
  if (ti >= 0) {
    var b2 = buttonAt(x, y);
    if (b2 === 'play') {
      selected = ti;
      repaint();
      playTrack(tracks[ti], false);
      return;
    }
    if (b2 === 'queue') {
      selected = ti;
      repaint();
      playTrack(tracks[ti], true);
      return;
    }
    if (b2 === 'download') {
      selected = ti;
      repaint();
      downloadOne(tracks[ti]);
      return;
    }
    selected = ti;
    ensureVisible();
    repaint();
  }
}

function on_mouse_lbtn_dblclk(x, y) {
  x = toLogical(x);
  y = toLogical(y);

  if (setOpen || overlay) {
    var ozD = overlayZoneAt(x, y);
    if (ozD === 'title') {
      dismissOverlay();
      return true;
    }
    if (ozD === 'card' && overlay === 'bio' && bioSplitOn() && !scrollbarHit(x, y)) {
      var bgD = bioLayout();
      if (bgD.pic && inRect(bgD.pic, x, y)) {
        bioPicDblAt = Date.now();
        if (bioPicClickTimer) { clearTimeout(bioPicClickTimer); bioPicClickTimer = 0; }
        openArtistPic();
        return true;
      }
      var siD = bioSongAt(x, y);
      if (siD >= 0 && bioTracks[siD]) {
        bioSongSel = siD;
        repaint();
        playTrack(bioTracks[siD], false);
      }
    }
    return true;
  }

  if (editKind === 'coll') {
    var cboxD = collSearchRect();
    if (cboxD && inRect(cboxD, x, y)) return true;
    commitEdit();
  } else if (editKind) {
    if (inRect(L.search, x, y)) return true;
    commitEdit();
  }

  if (y >= H - FOOT_H) {
    if (footClickTimer) { clearTimeout(footClickTimer); footClickTimer = 0; }
    if (footerZoneAt(x, y) === 'right') {
      footDblAt = Date.now();
      locatePlayingInRight();
    }
    return;
  }

  if (scrollbarHit(x, y)) return;

  if (L.right) {
    if (rightModeBtnAt(x, y)) return;
    var ri1 = rightRowAtY(y, x);
    if (ri1 >= 0) {
      rightSel = ri1;
      var rp = String((rightPaths && rightPaths[ri1]) || '');
      var rpl = rightTargetPlaylist(false);
      if (rightMode === 'try') playTryPath(rp, rpl);
      else playRightPath(rp, rpl);
      return;
    }
  }

  if (checkAt(x, y) >= 0) return;
  var ti = trackAt(x, y);
  if (ti >= 0 && !buttonAt(x, y)) {
    selected = ti;
    repaint();
    playTrack(tracks[ti], false);
  }
}

function nudgeFontSize(delta) {
  var cur = Math.round(FONT_BASE || FONT_DEF);
  var v = clamp(cur + delta, FONT_MIN, FONT_MAX);
  if (v === cur) {
    setStatus('字号已经是 ' + v + ' px（' + (delta > 0 ? '已经是最大' : '已经是最小') + '）');
    return;
  }
  setProp('lx.fontSize', v);
  applyUiScale();
  setStatus('字号：' + v + ' px（Ctrl + 滚轮调节）');
}

function nudgeRowGap(delta) {
  var v = clamp(rowGap() + delta, ROW_GAP_MIN, ROW_GAP_MAX);
  if (v === rowGap()) {
    setStatus('行间距已经是 ' + (v > 0 ? '+' : '') + v + ' px（' +
              (delta > 0 ? '已经是最大' : '已经是最小') + '）');
    return;
  }
  setProp('lx.rowGap', v);
  computeLayout();
  clampScroll();
  sbGeom = {};
  repaint();
  setStatus('行间距：' + (v > 0 ? '+' : '') + v + ' px（Shift + 滚轮调节，0 = 默认）');
}

function applyRightRowMetrics() {
  RIGHT_ROW_H = rightRowHeight();
  rightScroll = clamp(rightScroll, 0, Math.max(0, rightTotal - rightVisRows()));
  sbGeom = {};
}

function nudgeRightRowGap(delta) {
  var v = clamp(rightRowGap() + delta, RIGHT_GAP_MIN, RIGHT_GAP_MAX);
  if (v === rightRowGap()) {
    setStatus('右栏行间距已经是 ' + (v > 0 ? '+' : '') + v + ' px（' +
              (delta > 0 ? '已经是最大' : '已经是最小') + '）');
    return;
  }
  setProp('lx.rightRowGap', v);
  applyRightRowMetrics();
  repaint();
  setStatus('右栏行间距：' + (v > 0 ? '+' : '') + v + ' px（Shift + 滚轮，0 = 默认）');
}

function on_mouse_wheel(step) {
  step = Number(step) || 0;
  if (!step) return;

  if (keyPressed(0x11)) { nudgeFontSize(step > 0 ? 1 : -1); return; }
  if (keyPressed(0x10)) {
    if (L.right && mouseX >= L.right.x && mouseY >= L.right.y &&
        mouseY <= L.right.y + L.right.h) nudgeRightRowGap(step > 0 ? 2 : -2);
    else nudgeRowGap(step > 0 ? 2 : -2);
    return;
  }

  if (setOpen || overlay) {
    var ozW = overlayZoneAt(mouseX, mouseY);
    if (ozW === 'right' && L.right) {
      var rMax = Math.max(0, rightTotal - rightVisRows());
      rightScroll = clamp(rightScroll - step * 3, 0, rMax);
      repaint();
      return;
    }
    if (ozW !== 'card') return;

    if (setOpen) {
      var P = settingsLayout();
      setScroll = clamp(setScroll - step * SET_WHEEL_STEP, 0, P.maxScroll);
      repaint();
      return;
    }
    if (overlay === 'bio' && bioSplitOn()) {
      var bg = bioLayout();
      var inSong = mouseX >= bg.listX && mouseX <= bg.listX + bg.listW &&
                   mouseY >= bg.listY && mouseY <= bg.bottom;
      if (inSong) {
        bioSongScroll -= step * 3;
        bioSongClamp(bg);
        repaint();
        return;
      }
    }
    overlayScroll -= step * 3;
    var maxO = Math.max(0, overlayRowCount() - visOverlayLines());
    overlayScroll = clamp(overlayScroll, 0, maxO);
    repaint();
    return;
  }

  if (L.right && mouseX >= L.right.x &&
      mouseY >= L.right.y && mouseY <= L.right.y + L.right.h) {
    var rMax = Math.max(0, rightTotal - rightVisRows());
    rightScroll = clamp(rightScroll - step * 3, 0, rMax);
    repaint();
    return;
  }

  var overList = false;
  if (!sideCollapsed && (tab === 0 || isBrowseTab())) overList = mouseX < L.board.x + L.board.w + 6;
  if (overList && tab === 0) boardScroll -= step * 3;
  else if (overList && isBrowseTab()) collScroll -= step * 3;
  else trackScroll -= step * 3;
  clampScroll();
  repaint();
}

function on_key_down(vkey) {
  if (vkey === 0x10) { shiftDown = true; return; }
  if (vkey === 0x11) { ctrlDown = true; return; }
  keyGuard = '';

  if (editKind && editKey(vkey)) return;

  if (vkey === 0x1B) {
    if (setOpen) { closeSettings(); return; }
    if (overlay) closeOverlay();
    return;
  }
  if (overlay) {
    if (vkey === 0x72) { toggleComments(); return; }
    if (vkey === 0x73) { toggleBio(); return; }
    if (vkey === 0x26) { overlayScroll -= 1; clampScroll(); repaint(); }
    else if (vkey === 0x28) { overlayScroll += 1; clampScroll(); repaint(); }
    else if (vkey === 0x21) { overlayScroll -= visOverlayLines(); clampScroll(); repaint(); }
    else if (vkey === 0x22) { overlayScroll += visOverlayLines(); clampScroll(); repaint(); }
    return;
  }
  if (setOpen) {
    if (vkey === 0x25) { shiftCat(-1); return; }
    if (vkey === 0x27) { shiftCat(1); return; }
    return;
  }

  if (vkey === 0x2E) {
    var dr = (rightSel >= 0) ? rightSel : rightHoverRow;
    if (rightMode === 'try' && dr >= 0 && dr < rightTotal) deleteTryRow(dr);
    return;
  }

  if (vkey === 0x0D) {
    if (selected >= 0 && tracks[selected]) { playTrack(tracks[selected], false); return; }
    enterKeySearch();
    return;
  }

  if (vkey === 0xBF) {
    if (isBrowseTab()) openBrowseSearch();
    else openSearch();
    return;
  }
  if (vkey === 0x72) {
    toggleComments();
    return;
  }
  if (vkey === 0x73) {
    toggleBio();
    return;
  }
  if (vkey === 0x74) {
    reloadSources();
    return;
  }

  if (vkey === 0x26 || vkey === 0x28 || vkey === 0x21 || vkey === 0x22 ||
      vkey === 0x24 || vkey === 0x23 || vkey === 0x25 || vkey === 0x27) {
    if (!tracks.length) return;
    var cols = trackColCount();
    var page = Math.max(1, visTrackRows() - 1) * cols;
    if (vkey === 0x26) selected = clamp(selected - cols, 0, tracks.length - 1);
    else if (vkey === 0x28) selected = clamp(selected + cols, 0, tracks.length - 1);
    else if (vkey === 0x21) selected = clamp(selected - page, 0, tracks.length - 1);
    else if (vkey === 0x22) selected = clamp(selected + page, 0, tracks.length - 1);
    else if (vkey === 0x25) selected = clamp(selected - 1, 0, tracks.length - 1);
    else if (vkey === 0x27) selected = clamp(selected + 1, 0, tracks.length - 1);
    else if (vkey === 0x24) selected = 0;
    else if (vkey === 0x23) selected = tracks.length - 1;
    ensureVisible();
    repaint();
    return;
  }

  if (vkey === 0x20) {
    if (selected >= 0 && tracks[selected]) playTrack(tracks[selected], false);
  }
}

function enterKeySearch() {
  if (overlay) return;

  if (isBrowseTab()) {
    var kw = collKeywordOf(browseKind());
    if (kw) {
      collKeyword = kw;
      setStatus('搜索' + browseLabel() + '：' + kw + ' …');
      runBrowseSearch();
    } else {
      startEdit('coll');
    }
    return;
  }

  if (tab !== 1) {
    selectTab(1);
    startEdit('search');
    return;
  }

  if (searchKeyword) {
    setStatus('搜索：' + searchKeyword + ' …');
    runSearch(searchKeyword);
  } else {
    startEdit('search');
  }
}

function on_key_up(vkey) {
  if (vkey === 0x10) shiftDown = false;
  else if (vkey === 0x11) ctrlDown = false;
  else if (vkey === 0x0D && editKind) commitEdit();
  else if (vkey === 0x1B && editKind) cancelEdit();
}

function on_char(code) {
  if (!editKind) return false;
  if (code === 13 || code === 10) { commitEdit(); return true; }
  if (!(code >= 32)) return false;
  var s = String.fromCharCode(code);
  if (keyGuard) {
    var a = keyGuard.toLowerCase(), b = s.toLowerCase();
    keyGuard = '';
    if (a === b) return true;
    editInsert(s);
    return true;
  }
  editInsert(s);
  return true;
}

function refreshLabel() {
  if (viewMode === 'similar') return '刷新相似歌曲';
  return tab === 0 ? '刷新当前榜单'
    : (isBrowseTab() ? (isFavTab() ? '刷新收藏歌单' : (collMode === 'top' ? '刷新' + collTopName() : '刷新搜索结果'))
      : (hotMode ? '刷新热门推荐' : '重新搜索'));
}

function compactContextMenu(x, y) {
  var m = window.CreatePopupMenu();
  var favItem = (!setOpen && !overlay && isFavTab()) ? favCurrentPlaylist() : null;
  if (favItem && favItem.editable !== false) {
    m.AppendMenuItem(MF_STRING, 42, '添加曲目到「' + (favItem.name || '') + '」…');
    m.AppendMenuSeparator();
  }
  m.AppendMenuItem(MF_STRING, 30, '面板设置…' + (lastProblem ? '（有新问题）' : ''));
  m.AppendMenuItem(MF_STRING, 10, refreshLabel());
  var id = m.TrackPopupMenu(x, y);
  if (id === 42) favPromptAddTrack(x, y);
  else if (id === 30) openSettings();
  else if (id === 10) refreshCurrentPage();
  return true;
}

function on_mouse_rbtn_up(x, y) {
  x = toLogical(x);
  y = toLogical(y);

  if (setOpen || overlay) {
    var ozR = overlayZoneAt(x, y);
    if (ozR === 'right' && L.right) return rightContextMenu(x, y);
    if (ozR === 'title') return compactContextMenu(x, y);
    return true;
  }

  if (y < (L.contentTop != null ? L.contentTop : L.bodyTop)) return compactContextMenu(x, y);

  if (L.right && L.right.w > 0 && x >= L.right.x) return rightContextMenu(x, y);

  if (inRect(L.board, x, y)) return compactContextMenu(x, y);

  syncMulti();
  var ti = trackAt(x, y);
  if (ti >= 0) {
    selected = ti;
    repaint();
  }

  var mc = multiCount();
  var favItem = isFavTab() ? favCurrentPlaylist() : null;
  var favRo = !!(favItem && favItem.editable === false);
  var m = window.CreatePopupMenu();
  if (mc > 0) {
    m.AppendMenuItem(MF_STRING, 3, '加入「' + PLAYLIST_NAME + '」：已勾选 ' + mc + ' 首');
    m.AppendMenuItem(MF_STRING, 9, '下载已勾选的 ' + mc + ' 首（缓存 + 标签）');
    m.AppendMenuItem(MF_STRING, 4, '取消全部勾选');
    m.AppendMenuSeparator();
  }
  if (ti >= 0) {
    m.AppendMenuItem(MF_STRING, 1, '播放：' + tracks[ti].title);
    m.AppendMenuItem(MF_STRING, 2, '加入「' + PLAYLIST_NAME + '」');
    m.AppendMenuItem(MF_STRING, 8, '下载到缓存（嵌入标签）：' + tracks[ti].title);
    m.AppendMenuItem(MF_STRING, 44, '相似歌曲：' + tracks[ti].title);
    m.AppendMenuItem(MF_STRING, 5, '勾选这一行（也可左键点行首方框）');
    m.AppendMenuSeparator();
  }
  if (favItem && !favRo) {
    if (ti >= 0) m.AppendMenuItem(MF_STRING, 40, '从收藏歌单移除：' + tracks[ti].title);
    if (mc > 0) m.AppendMenuItem(MF_STRING, 41, '从收藏歌单移除已勾选 ' + mc + ' 首');
    m.AppendMenuItem(MF_STRING, 42, '添加曲目到「' + (favItem.name || '') + '」…');
    m.AppendMenuSeparator();
  } else if (favRo) {
    m.AppendMenuItem(MF_STRING, 43, '只读歌单：' + (favItem.readonlyReason || '不可回传'));
    m.AppendMenuSeparator();
  }
  if (tracks.length) {
    m.AppendMenuItem(MF_STRING, 6, '全部勾选（' + tracks.length + ' 首）');
  }
  m.AppendMenuItem(MF_STRING, 7, '输入关键词（中文输入法）…');
  m.AppendMenuSeparator();

  if (isBrowseTab() && !isFavTab()) m.AppendMenuItem(MF_STRING, 19, platformName() + collTopName() + '（不用关键词）');
  if (tab === 1) {
    m.AppendMenuItem(MF_STRING, 25, '刷新热门推荐（' + hotBoardDef().name + '）');
    m.AppendMenuItem(MF_STRING, 26, '热门推荐换一份榜（热歌 / 飙升 / 新歌）');
  }
  m.AppendMenuItem(MF_STRING, 10, refreshLabel());
  m.AppendMenuSeparator();
  m.AppendMenuItem(MF_STRING, 30, '面板设置…' + (lastProblem ? '（有新问题）' : ''));

  var id = m.TrackPopupMenu(x, y);
  if (!id) return true;

  if (id === 44) openSimilarSongs(tracks[ti]);
  else if (id === 1) playTrack(tracks[ti], false);
  else if (id === 2) playTrack(tracks[ti], true);
  else if (id === 8) pickDownloadQuality(x, y, function (q) { downloadTracks([tracks[ti]], q); });
  else if (id === 9) pickDownloadQuality(x, y, function (q) { downloadTracks(multiList(), q); });
  else if (id === 3) addManyViaBridge(multiList());
  else if (id === 4) multiClear(false);
  else if (id === 5) multiToggle(ti, false);
  else if (id === 6) multiSelectAll();
  else if (id === 7) promptKeyword(isBrowseTab() ? 'coll' : 'search');
  else if (id === 19) loadRecommend(true);
  else if (id === 25) loadHot(true);
  else if (id === 26) switchHotBoard();
  else if (id === 30) openSettings();
  else if (id === 10) refreshCurrentPage();
  else if (id === 40) favEditTracks('remove', [tracks[ti]]);
  else if (id === 41) favEditTracks('remove', multiList());
  else if (id === 42) favPromptAddTrack(x, y);
  else if (id === 43) { setStatus('当前歌单只读：' + (favItem && (favItem.readonlyReason || '不可回传') || '不可回传'), true); repaint(); }

  return true;
}

function openSearchAgain() {
  var kw = searchKeyword;
  if (!kw) return;
  hotMode = false;
  computeLayout();
  var token = ++reqSeq;
  busy = true;
  viewMode = 'search';
  tracks = [];
  trackTitle = '搜索：' + kw;
  selected = -1;
  trackScroll = 0;
  setStatus('正在搜索「' + kw + '」…');
  NM.providers.search([platform], kw, 1, 50).then(function (list) {
    if (token !== reqSeq) return;
    busy = false;
    var res = list && list[0];
    trackTitle = '搜索：' + kw;
    tracks = (res && res.ok && res.tracks) || [];
    trackScroll = 0;
    selected = tracks.length ? 0 : -1;
    setStatus(res && res.ok ? ('「' + kw + '」 · ' + tracks.length + ' 首')
                            : ('搜索失败：' + ((res && res.error) || '未知错误')), !(res && res.ok));
  });
}

function init() {
  syncEraseMode();

  ['lx.keyword', 'lx.collKeyword.playlist', 'lx.collKeyword.artist']
    .forEach(function (k) { try { setP(k, ''); } catch (e) {} });

  refreshUiScale();
  syncPanelSize();

  enableCharInput();
  applyTheme(true);
  if (!F.head) initTheme();

  if (NM.providers.order.indexOf(platform) < 0) platform = 'tx';
  if (QUALITIES.indexOf(qualityAll) < 0) qualityAll = '320k';
  syncQuality();

  refreshBoards();
  computeLayout();
  try { probeLoadSaved(); } catch (e) {}
  try { doctorLoadSaved(); } catch (eD) {}

  NM.lx.onChange(function () {
    repaint();
  });

  if (tab === 0 && boards.length) loadBoard();
  else if (tab === 1) setTimeout(function () { loadHot(false); }, 60);
  else if (isFavTab()) setTimeout(function () { loadFavorites(true); }, 60);
  else if (isBrowseTab()) setTimeout(function () { loadRecommend(false); }, 60);

  refreshBackground(true);
  setTimeout(function () { try { attachLastTrack('启动'); } catch (eA0) {} }, 0);
  setTimeout(function () { refreshBackground(false); }, 900);

  startThemeWatch();

  setTimeout(function () {
    try { fw_notify('fw_theme_request', true); } catch (e) {}
  }, 900);

  setTimeout(function () {
    NM.lx.loadAll({ delay: 120 }).then(function (runtimes) {
      var ok = (runtimes || []).filter(function (r) { return r.sources; }).length;
      if (ok) setStatus('音源已就绪：' + ok + ' 个脚本可用');
      else {
        setLastProblem('没有可用的音源脚本\n' + sourcesFailText());
        setStatus('没有可用的音源脚本（点状态栏看原因）', true);
      }
      checkOnlineScript({ startup: true });
    }, function (e) {
      setLastProblem('音源加载失败\n' + ((e && e.message) || e) + '\n' + sourcesFailText());
      setStatus('音源加载失败（点状态栏看原因）', true);
      checkOnlineScript({ startup: true });
    });
  }, 200);

  setTimeout(function () {
    pruneCacheIndex();
    cleanPlaylistDeadCache();
    try { lxSweepStaleUrls(true); } catch (eSw2) { }
    try { lxTrimPlaylist(plman.FindPlaylist(PLAYLIST_NAME)); } catch (eTp2) { }
  }, 1200);

  setTimeout(function () {
    try {
      var radioStartIdx = radioPlaylistIndex(false);
      if (radioStartIdx >= 0) radioAttachLogosToList(radioStartIdx);
    } catch (eRLStart) { }
  }, 1500);

  publishCacheDir();
  setTimeout(function () { try { scheduleBioPrefetch(); } catch (eBio) { } }, 3000);
  repaint();
}

function rightTouched() {
  try { rightInvalidate(); } catch (e) { }
  try { repaint(); } catch (e2) { }
}
function on_playlist_switch() { rightTouched(); }
function on_playlists_changed() { rightTouched(); }
function on_playlist_items_added() { rightTouched(); }
function on_playlist_items_removed() { rightTouched(); }
function on_playlist_items_reordered() { rightTouched(); }
function on_playlist_items_replaced() { rightTouched(); }
function on_item_focus_change() {
  try {
    if (!L.right || rightCollapsed) return;
    var ap = -1;
    try { ap = Number(plman.ActivePlaylist); } catch (eAp) { ap = -1; }
    var rp = -1;
    try { rp = rightTargetPlaylist(false); } catch (eRp) { rp = -1; }
    if (ap < 0 || rp < 0 || ap !== rp) return;
    var fi = -1;
    try { fi = Number(plman.GetPlaylistFocusItemIndex(ap)); } catch (e4) { fi = -1; }
    if (fi >= 0) { rightSel = fi; repaint(); }
  } catch (e3) { }
}

function on_playback_new_track(handle) {
  ATTACH_KEY = '';
  try { radioApplyPlayingLogo(handle); } catch (eRLP) {}

  try {
    var qp = String(handle && handle.Path || '');
    if (qp) {
      var qt = LX_QUEUED[qp.toLowerCase()];
      if (!qt && /^https?:\/\//i.test(qp)) {
        try { qt = lxUrlMapGet(qp); } catch (eUM2) { qt = null; }
      }
      if (qt) { lastTrack = qt; LAST_PLAY_URL = qp; }
    }
  } catch (eQP) { }
  setTimeout(function () {
    try { lxSweepStaleUrls(false); } catch (eSw) { }
    try { lxTrimPlaylist(plman.FindPlaylist(PLAYLIST_NAME)); } catch (eTp) { }
  }, 1500);
  setTimeout(function () { refreshBackground(true); }, 0);
  try { pushCoverForHandle(handle); } catch (e) {}
  setTimeout(function () { try { attachLastTrack('切歌-立即'); } catch (eA0) {} }, 0);
  setTimeout(function () { try { attachLastTrack('切歌'); } catch (e2) {} }, 700);
  setTimeout(function () { try { eslAutoRequest(0); } catch (e3) {} }, 800);
  setTimeout(function () { try { lxPublishNow(0); } catch (e4) {} }, 900);
  try { scheduleBioPrefetch(); } catch (eBP) {}
  setTimeout(function () { try { prefetchCurrentLyric(); } catch (eLP) {} }, 600);
  ensureProgressTimer();
  setTimeout(function () { try { autoFollowPlayingPlaylist(); } catch (eAF) {} }, 0);
  setTimeout(function () { try { refreshOpenOverlayForPlayback(); } catch (eOV) {} }, 0);
  setTimeout(function () { try { prefetchNextCover(); } catch (ePF) {} }, 300);
  setTimeout(function () { try { prefetchNextCover(); } catch (ePF2) {} }, 2500);
  publishCacheDir();
  repaint();
}

function on_playback_starting(cmd, is_paused) {
  ensureProgressTimer();
  setTimeout(function () { refreshBackground(false); }, 120);
}

function on_playback_stop(reason) {
  stopProgressTimer();
  repaint();
}



var radioOpenTimer = 0;
var radioOpenTries = 0;
var radioOpenTarget = -1;
var radioOpenOldCount = 0;

function radioReplaceFromPlaylist(srcIdx) {
  if (!(srcIdx >= 0)) return false;
  var srcName = '';
  try { srcName = String(plman.GetPlaylistName(srcIdx) || ''); } catch (eN) { srcName = ''; }
  var srcCount = lxItemCount(srcIdx);
  var radioIdx = radioPlaylistIndex(false, srcIdx);
  if (radioIdx < 0 && srcName === PLAYLIST_RADIO && srcCount > 0) {
    radioIdx = srcIdx;
  }
  if (radioIdx < 0) radioIdx = radioPlaylistIndex(true, srcIdx);
  if (radioIdx < 0) { setStatus('无法创建网络电台列表', true); return false; }
  if (radioIdx === srcIdx) {
    var pcNow0 = 0;
    try { pcNow0 = Number(plman.PlaylistCount) || 0; } catch (eP0) { pcNow0 = 0; }
    for (var pi0 = pcNow0 - 1; pi0 >= 0; pi0--) {
      if (pi0 === srcIdx) continue;
      var pnm0 = '';
      try { pnm0 = String(plman.GetPlaylistName(pi0) || ''); } catch (ePn0) { pnm0 = ''; }
      if (pnm0 === PLAYLIST_RADIO && lxItemCount(pi0) === 0) {
        try { plman.RemovePlaylist(pi0); } catch (ePr0) {}
      }
    }
    rightInvalidate();
    if (rightMode === 'radio') { rightEnsure(); clampScroll(); }
    repaint();
    setStatus('已打开电台文件：' + Math.max(0, srcCount) + ' 首');
    return true;
  }
  var handles = null;
  try { handles = plman.GetPlaylistItems(srcIdx); } catch (e0) { handles = null; }
  if (!handles) { setStatus('读取电台条目失败', true); return false; }
  try { plman.UndoBackup(radioIdx); } catch (e1) {}
  try { plman.ClearPlaylist(radioIdx); } catch (e2) {}
  try { plman.InsertPlaylistItems(radioIdx, 0, handles); } catch (e3) {
    setStatus('写入网络电台失败', true);
    return false;
  }
  try { plman.ClearPlaylist(srcIdx); } catch (e4) {}
  try { plman.RemovePlaylist(srcIdx); } catch (e5) {}
  var pcNow = 0;
  try { pcNow = Number(plman.PlaylistCount) || 0; } catch (eP) { pcNow = 0; }
  for (var pi = pcNow - 1; pi >= 0; pi--) {
    if (pi === radioIdx) continue;
    var pnm = '';
    try { pnm = String(plman.GetPlaylistName(pi) || ''); } catch (ePn) { pnm = ''; }
    if (pnm === PLAYLIST_RADIO && lxItemCount(pi) === 0) {
      try { plman.RemovePlaylist(pi); } catch (ePr) {}
    }
  }
  rightInvalidate();
  if (rightMode === 'radio') { rightEnsure(); clampScroll(); }
  repaint();
  var outN = lxItemCount(radioIdx);
  if (outN < 0) outN = 0;
  setStatus('已打开电台文件：' + outN + ' 首');
  return true;
}

function radioOpenPoll() {
  radioOpenTimer = 0;
  if (!(radioOpenTarget >= 0)) return;
  var idx = radioOpenTarget;
  var total = lxItemCount(idx);
  if (total < 0) total = 0;
  if (total > radioOpenOldCount) {
    var added = total - radioOpenOldCount;
    if (radioOpenOldCount > 0) {
      try { plman.ClearPlaylistSelection(idx); } catch (e0) {}
      for (var j = 0; j < radioOpenOldCount; j++) {
        try { plman.SetPlaylistSelectionSingle(idx, j, true); } catch (e1) {}
      }
      try { plman.RemovePlaylistSelection(idx); } catch (e2) {}
      try { plman.ClearPlaylistSelection(idx); } catch (e3) {}
    }
    radioOpenTarget = -1;
    rightInvalidate();
    if (rightMode === 'radio') { rightEnsure(); clampScroll(); }
    repaint();
    setStatus('已打开电台文件：' + added + ' 首');
    return;
  }
  radioOpenTries++;
  if (radioOpenTries >= 80) {
    radioOpenTarget = -1;
    setStatus('没有读到电台条目，请确认是有效的 .fpl 播放列表', true);
    repaint();
    return;
  }
  radioOpenTimer = setTimeout(radioOpenPoll, 250);
}

function openRadioFileDialog() {
  if (rightMode !== 'radio') return;
  if (radioOpenTimer) { clearTimeout(radioOpenTimer); radioOpenTimer = 0; }
  var owner = 0;
  try { owner = window.ID || 0; } catch (e0) {}
  var path = '';
  if (typeof utils.FilePicker === 'function') {
    try {
      path = String(utils.FilePicker('打开电台文件', '',
                  '电台播放列表 (*.fpl)|*.fpl|所有文件 (*.*)|*.*', 0, owner) || '');
    } catch (e1) {
      setStatus('打开电台文件失败：' + ((e1 && e1.message) || e1), true);
      return;
    }
  } else {
    var input = '';
    try { input = utils.InputBox(owner, '输入电台文件（.fpl）的完整路径：', '打开电台文件', '', false) || ''; } catch (e2) { input = ''; }
    path = String(input).replace(/^"|"$/g, '').trim();
  }
  if (!path) return;
  var radioIdx = radioPlaylistIndex(true);
  if (radioIdx < 0) { setStatus('无法创建网络电台列表', true); return; }
  var oldCount = lxItemCount(radioIdx);
  if (oldCount < 0) oldCount = 0;
  radioOpenTarget = radioIdx;
  radioOpenOldCount = oldCount;
  radioOpenTries = 0;
  setStatus('正在读取电台文件…');
  repaint();
  try {
    plman.AddLocations(radioIdx, [path], false);
  } catch (eAdd) {
    radioOpenTarget = -1;
    setStatus('打开电台文件失败：' + ((eAdd && eAdd.message) || eAdd), true);
    return;
  }
  radioOpenTimer = setTimeout(radioOpenPoll, 250);
}

var radioDragHot = false;
var radioImportTimer = 0;
var radioImportTries = 0;
var radioImportTarget = -1;
var radioImportOldCount = 0;

function radioDropZone(x, y) {
  if (rightMode !== 'radio') return false;
  if (!L.right || L.right.w <= 0 || rightCollapsed) return false;
  return x >= L.right.x && x <= L.right.x + L.right.w &&
         y >= L.right.y && y <= L.right.y + L.right.h;
}

function radioSetDragHot(hot) {
  if (radioDragHot === hot) return;
  radioDragHot = hot;
  repaint();
}

function startRadioImportPoll() {
  if (radioImportTimer) { clearTimeout(radioImportTimer); radioImportTimer = 0; }
  radioImportTries = 0;
  setStatus('正在导入网络电台…');
  repaint();
  radioImportPoll();
}

function radioImportPoll() {
  radioImportTimer = 0;
  if (!(radioImportTarget >= 0)) return;
  var idx = radioImportTarget;
  var total = lxItemCount(idx);
  if (total < 0) total = 0;
  if (total > radioImportOldCount) {
    var added = total - radioImportOldCount;
    if (radioImportOldCount > 0) {
      try { plman.ClearPlaylistSelection(idx); } catch (e0) {}
      for (var j = added; j < total; j++) {
        try { plman.SetPlaylistSelectionSingle(idx, j, true); } catch (e1) {}
      }
      try { plman.RemovePlaylistSelection(idx); } catch (e2) {}
      try { plman.ClearPlaylistSelection(idx); } catch (e3) {}
    }
    radioImportTarget = -1;
    rightInvalidate();
    if (rightMode === 'radio') { rightEnsure(); clampScroll(); }
    repaint();
    setStatus('已导入网络电台：' + added + ' 首');
    return;
  }
  radioImportTries++;
  if (radioImportTries >= 20) {
    radioImportTarget = -1;
    setStatus('没有导入到电台条目，请拖入有效的 .fpl 文件', true);
    repaint();
    return;
  }
  radioImportTimer = setTimeout(radioImportPoll, 250);
}

function on_drag_enter(action, x, y, mask) {
  var hot = !!(action && !action.IsInternal && radioDropZone(x, y));
  if (hot) {
    try { action.Effect = 1; action.Text = '导入到网络电台'; } catch (e0) {}
  }
  radioSetDragHot(hot);
}

function on_drag_over(action, x, y, mask) {
  var hot = !!(action && !action.IsInternal && radioDropZone(x, y));
  if (hot) {
    try { action.Effect = 1; action.Text = '导入到网络电台'; } catch (e0) {}
  }
  radioSetDragHot(hot);
  return true;
}

function on_drag_leave() {
  radioSetDragHot(false);
}

function on_drag_drop(action, x, y, mask) {
  var hot = !!(action && !action.IsInternal && radioDropZone(x, y));
  radioSetDragHot(false);
  if (!hot) return;
  var radioIdx = radioPlaylistIndex(true);
  if (radioIdx < 0) { setStatus('无法创建网络电台列表', true); return; }
  var oldCount = lxItemCount(radioIdx);
  if (oldCount < 0) oldCount = 0;
  radioImportTarget = radioIdx;
  radioImportOldCount = oldCount;
  try {
    action.Effect = 1;
    action.Playlist = radioIdx;
    action.Base = 0;
    action.ToSelect = false;
    action.Text = '导入到网络电台';
  } catch (e2) {
    radioImportTarget = -1;
    setStatus('接管拖放失败', true);
    return;
  }
  startRadioImportPoll();
  return true;
}

function on_playback_pause(state) {
  if (state) stopProgressTimer(); else ensureProgressTimer();
}

function on_script_unload() {
  stopThemeWatch();
  stopEditBlink();
  if (BIO_PREFETCH_TIMER) { clearTimeout(BIO_PREFETCH_TIMER); BIO_PREFETCH_TIMER = 0; }
  if (PROG_TIMER) { clearInterval(PROG_TIMER); PROG_TIMER = 0; }
  if (bgFxTimer) { clearTimeout(bgFxTimer); bgFxTimer = 0; }
  if (bgSchedTimer) { clearTimeout(bgSchedTimer); bgSchedTimer = 0; }
  if (lxWallTimer) { clearTimeout(lxWallTimer); lxWallTimer = 0; }
  lxWallLeadAt = 0;
  if (themeTimer) { clearTimeout(themeTimer); themeTimer = 0; }
  if (footClickTimer) { clearTimeout(footClickTimer); footClickTimer = 0; }
  if (rightTabAnimTimer) { clearTimeout(rightTabAnimTimer); rightTabAnimTimer = 0; }
  rightTabAnim = null;
  if (rightFlashTimer) { clearTimeout(rightFlashTimer); rightFlashTimer = 0; }
  if (radioImportTimer) { clearTimeout(radioImportTimer); radioImportTimer = 0; }
  if (radioOpenTimer) { clearTimeout(radioOpenTimer); radioOpenTimer = 0; }
  radioOpenTarget = -1;
  radioImportTarget = -1;
  radioDragHot = false;
  if (bioPicClickTimer) { clearTimeout(bioPicClickTimer); bioPicClickTimer = 0; }
  if (nodePollTimer) { clearTimeout(nodePollTimer); nodePollTimer = 0; }
  for (var aci = 0; aci < ACCOUNT_SOURCES.length; aci++) {
    var acs = ACCOUNT_SOURCES[aci];
    var acu = ACCOUNT_UI[acs];
    if (!acu) continue;
    if (acu.timer) { clearTimeout(acu.timer); acu.timer = 0; }
    if (acu.busy) {
      acu.busy = false;
      try { accountBridgeCall('/lx/cookie/cancel', 'POST', acs).then(function () {}, function () {}); } catch (eAc) {}
    }
  }
  if (coverMemSaveTimer) {
    clearTimeout(coverMemSaveTimer);
    coverMemSaveTimer = 0;
    try { coverCacheSave(); } catch (eSave) { }
  }
  if (CVR_IDX_TIMER) {
    clearTimeout(CVR_IDX_TIMER);
    CVR_IDX_TIMER = 0;
  }
  if (CVR_ANNOUNCE_TIMER) {
    clearTimeout(CVR_ANNOUNCE_TIMER);
    CVR_ANNOUNCE_TIMER = 0;
  }
  durProbeStop();
  try { cvrIndexSave(); } catch (eSave2) { }
  disposeObj(brandLogo);
  brandLogo = null;
  brandLogoChecked = false;
  try { if (typeof fw_busClose === 'function') fw_busClose(); } catch (eBusClose) { }
}

try {
  if (typeof fw_busInit === 'undefined' && typeof include === 'function') {
    include(fb.ProfilePath + 'Eole\\js\\fw_bus.js');
  }
  if (typeof fw_busInit === 'function') fw_busInit();
} catch (eFwBusInit) { }

init();