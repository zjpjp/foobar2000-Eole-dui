/* ============================================================================
 * Eole_layout.js —— 仅负责窗口框架与壁纸/透明背景宿主：
 *   - 面板槽位布局、缩放尺寸、滚动/排序、窗口与全屏状态；
 *   - 壁纸选取/构建/绘制、全屏壁纸、透明度与背景重绘；
 *   - 作为宿主转发公共层状态，并向视频页桥接文件。
 * 修改前请确认没有把公共层逻辑、其他面板业务或专属面板的绘制代码写回本文件。
 * ========================================================================== */
window.DefinePanel('Eole layout', {author: 'Eole contributors / local adaptation'});

try { window.EraseOnRepaint = false; } catch (eEO) {   }

var g_fwDrawModeOk = 0;
try {
    window.DrawMode = 1;
    var __fwProbe = d2d.Effect('{1feb6d69-2fe6-4ac9-8c58-1d7f93e7a6a5}');
    if (__fwProbe) g_fwDrawModeOk = 1;
    else throw new Error('d2d probe failed');
} catch (eDMfs) {
    g_fwDrawModeOk = 0;
    try { window.DrawMode = 0; } catch (eDM2) {   }
}
try {
    include(fb.ProfilePath + 'Eole\\js\\theme_common.js');
} catch (e) {   }

function getPanel(names) {
    if (typeof names === 'string') names = [names];
    for (var i = 0; i < names.length; ++i) {
        try {
            var p = window.GetPanel(names[i]);
            if (p) return p;
        } catch (e) {   }
    }
    var n = 0;
    try { n = window.GetPanelCount(); } catch (eScan) { return null; }
    for (var k = 0; k < n; ++k) {
        var q = null;
        try { q = window.GetPanelByIndex(k); } catch (eK) { continue; }
        if (!q) continue;
        var t = '', nm = '';
        try { t = String(q.Text === undefined ? '' : q.Text).replace(/^\s+|\s+$/g, ''); } catch (eT) {   }
        try { nm = String(q.Name === undefined ? '' : q.Name).replace(/^\s+|\s+$/g, ''); } catch (eN) {   }
        for (var j = 0; j < names.length; ++j) {
            var want = String(names[j]).toLowerCase();
            if (t.toLowerCase() === want || nm.toLowerCase() === want) return q;
        }
    }
    return null;
}

var previousLayout = "";

var g_layoutScaleFactor = -1;

function layoutScaleModeRaw() {
    try {
        var mode = Number(eoleSetting('INTERFACESCALING', -1));
        if (mode >= 0 && mode <= 5) return mode;
    } catch (eGM) {   }
    return -1;
}

function layoutQuantFactor(v) {
    var steps = [1, 1.25, 1.5, 1.75, 2];
    var n = Number(v);
    if (!(n > 1)) return 1;
    var best = 1, d = 1e9;
    for (var i = 0; i < steps.length; ++i) {
        var dd = Math.abs(n - steps[i]);
        if (dd < d) { d = dd; best = steps[i]; }
    }
    return best;
}

function layoutScaleFactor() {
    if (g_layoutScaleFactor > 0) return g_layoutScaleFactor;
    var f = 1;
    if (typeof EoleScaling !== 'undefined' && EoleScaling && typeof EoleScaling.getFactor === 'function') {
        try { f = EoleScaling.getFactor(); } catch (eFS0) { f = 1; }
    } else {
        var FAC = [1, 1, 1.25, 1.5, 1.75, 2];
        var mode = layoutScaleModeRaw();
        if (mode > 0) f = FAC[mode];
        else if (mode === 0) {
            var dpi = 96;
            try { dpi = Number(window.DPI); } catch (eDPI0) { dpi = 96; }
            if (!(dpi > 0)) dpi = 96;
            f = layoutQuantFactor(dpi / 96);
        }
    }
    if (!(f > 0)) f = 1;
    g_layoutScaleFactor = f;
    return f;
}

function esPx(n) {
    var v = Number(n);
    if (!(v > 0)) return 0;
    var s = v * layoutScaleFactor();
    return (s - Math.floor(s) <= 0.5) ? Math.floor(s) : Math.round(s);
}

var g_panelState = {};
var g_layoutTimer = 0;
var g_layoutForcePending = false;
var g_panelReadyTimer = 0;
var g_pendingHide = null;
var g_finishPendingHideFn = null;
var g_paintWatchSeq = 0;
var g_switchLogBuf = [];
function eoleSwitchTrace(msg) {
    try {
        var d = new Date();
        var ms = d.getMilliseconds();
        var ts = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2) + '.' + ('00' + ms).slice(-3);
        g_switchLogBuf.push(ts + ' ' + String(msg));
        if (g_switchLogBuf.length > 160) g_switchLogBuf.shift();
        utils.WriteTextFile(fb.ProfilePath + 'Eole\\\\switch-timing.log', g_switchLogBuf.join('\\r\\n'));
    } catch (eST) {   }
}
var g_slotKeys = [];

var g_railExpandedW = (typeof RAIL_W_EXPANDED === 'number') ? RAIL_W_EXPANDED : 110;
function railExpandedWNow() {
    var v = Number(g_railExpandedW);
    if (!(v > 0)) v = esPx(typeof RAIL_W_EXPANDED === 'number' ? RAIL_W_EXPANDED : 110);
    return Math.max(esPx(110), Math.round(v));
}
function railBreakWNow() {
    var base = esPx((typeof RAIL_BREAK_W === 'number') ? RAIL_BREAK_W : 800);
    var baseW = esPx(typeof RAIL_W_EXPANDED === 'number' ? RAIL_W_EXPANDED : 110);
    return base + Math.max(0, railExpandedWNow() - baseW);
}

var mode5Video = false;

function videoNow() {
    var playing = false;
    try { playing = !!fb.IsPlaying; } catch (e0) { playing = false; }
    if (!playing) return false;
    try { return (typeof fw_isVideoTrack === 'function') ? !!fw_isVideoTrack() : false; }
    catch (e1) { return false; }
}

function mode5Refresh() {
    var mode = 0;
    try { mode = eoleSetting('MAINPANEL', 0); } catch (e0) { mode = 0; }
    if (mode !== 5) return;
    if (videoNow() === mode5Video) return;
    window.SetTimeout(function () {
        try { arrange('force'); } catch (e1) {   }
    }, 0);
}


var mdFullscreen = false;

var videoFullscreen = false;
var VIDEO_FS_REQ = fb.ProfilePath + 'Eole\\eole-settings\\.video_fs_request';
var videoFsPrevWinFs = false;

var immersedLyricsFullscreen = false;
function immersedLyricsNotify(on) {
    try { fw_notify('immersed_lyrics_state', on ? '1' : '0'); } catch (eIN) {   }
}

var INFO_EXTRA_HEIGHT = 41;
var g_tiSpecReserve = 0;

var FINGERPRINT_KEYS = ['MAINPANEL', 'LAYOUT', 'COMPACTTITLEBAR', 'SIDEBARCOLLAPSED', 'SIDEBARWIDEBAR',
    'LIBRARYFILTER',
    'LIBRARYTREE', 'FILTERSPANEL', 'FILTER1', 'FILTER2', 'FILTER3', 'LYRICS',
    'NOWPLAYINGLIB', 'NOWPLAYINGPLAYLIST', 'NOWPLAYINGBIO', 'NOWPLAYINGLXBOX',
    'COVERPANELBIG', 'COVERPANELMINI', 'MINICONTROLBAR',
    'TRACKINFOSLIB', 'TRACKINFOSPLAYLIST', 'TRACKINFOSBIO', 'TRACKINFOSLXBOX', 'TRACKINFOSMDROP',
    'NOWPLAYINGMDROP', 'TRACKINFOSTEXT', 'NOWPLAYINGMPV', 'TRACKINFOSMPV',
    'NOWPLAYINGTHEME', 'TRACKINFOSTHEME'];

var NOWPLAYING_DEF = { LIB: 0, LXBOX: 0, THEME: 0 };
function nowPlayingDefault(suffix) {
    var v = NOWPLAYING_DEF[suffix];
    return (v === undefined) ? 1 : v;
}

var g_winMinKey = '';
function applyWindowMinSize(mini) {

    var key = mini ? 'mini' : 'full';
    if (key === g_winMinKey) return;
    g_winMinKey = key;
    if (typeof winCfgSync === 'function') {
        try {
            winCfgSync(function (s) { s.mini = mini ? 1 : 0; });
            return;
        } catch (eMS0) {   }
    }
    try {
        if (mini) {
            fb.Window.MinWidth = 150;
            fb.Window.MinHeight = 150;
        } else {
            fb.Window.MinWidth = 650;
            fb.Window.MinHeight = 300;
            fb.Window.MinSize = true;
        }
    } catch (eMS) {   }
}

function snapshot() {
    var map = g_settingIndex || refreshSettingIndex();
    if (!map) return null;
    var out = [];
    for (var k = 0; k < FINGERPRINT_KEYS.length; ++k) {
        var v = map[FINGERPRINT_KEYS[k]];
        out.push(v === undefined ? '' : v);
    }
    return out.join(',');
}

var g_sideSplitter = null;
var lyricsSplitter = {
    ratio: window.GetProperty('LYRICS: width ratio', -1),
    preset: window.GetProperty('LYRICS: width preset', -1),
    drag: null
};
var playlistSplitter = {
    ratio: window.GetProperty('PLAYLIST: Filter height ratio', -1),
    preset: window.GetProperty('PLAYLIST: Filter height preset', -1),
    y: 0,
    size: 0,
    drag: null
};

function layoutMetricsNow() {
    var w = window.Width, h = window.Height;
    var mode = eoleSetting('MAINPANEL', 0), mini = !!eoleSetting('LAYOUT', 0);
    var compact = eoleSetting('COMPACTTITLEBAR', 3);
    var bottom = esPx(mini ? 43 : (!eoleSetting('MINICONTROLBAR', 1) ? 72 : 47));
    var cover = mini ? eoleSetting('COVERPANELMINI', 1) : eoleSetting('COVERPANELBIG', 1);
    var coverWidth = cover ? bottom : 0;
    var railW = 0;
    var railOn = !mini && compact === 3 && !!getPanel('Sidebar');
    if (railOn) {
        var railCollapsed = w < railBreakWNow() ? 1 : (eoleSetting('SIDEBARCOLLAPSED', 1) === 1 ? 1 : 0);
        var railCollapsedW = coverWidth > 0 ? coverWidth : esPx(typeof RAIL_W_COLLAPSED === 'number' ? RAIL_W_COLLAPSED : 47);
        railW = railCollapsed ? railCollapsedW : railExpandedWNow();
    }
    var top;
    if (railOn) top = (typeof railTitlebarH === 'function') ? railTitlebarH() : esPx(typeof RAIL_TITLEBAR_H_SMALL === 'number' ? RAIL_TITLEBAR_H_SMALL : 36);
    else if (compact === 3 || compact === 0 || mini) top = esPx(64);
    else top = compact === 1 ? esPx(36) : esPx(50);
    var bodyHeight = Math.max(1, h - top - bottom);
    var suffix = ['LIB', 'PLAYLIST', 'BIO', 'LXBOX', 'MDROP', 'MPV', 'THEME'][mode] || 'LIB';
    var right = mini ? w : (eoleSetting('NOWPLAYING' + suffix, nowPlayingDefault(suffix)) ? Math.min(eolePanelWidthPx('r', w), Math.floor(w * 0.4)) : 0);
    var mainWidth = w - right - railW;
    return { w: w, h: h, mode: mode, mini: mini, top: top, bodyHeight: bodyHeight, right: right, railW: railW, mainWidth: mainWidth };
}

function sideSplitterInfo(name) {
    var m = layoutMetricsNow();
    if (m.mini || m.w < 1) return null;
    if (name === 'rightplaylist_width') {
        if (!(m.right > 0)) return null;
        return { side: 'r', boundary: m.w - m.right, w: m.w };
    }
    if (name === 'playlistpanel_width') {
        if (m.mode !== 1) return null;
        var manager = Math.min(eolePanelWidthPx('m', m.w), m.mainWidth * 0.6);
        if (!(manager > 0)) return null;
        return { side: 'm', boundary: m.railW + manager, left: m.railW, w: m.w };
    }
    if (name === 'libraryfilter_width') {
        if (m.mode !== 0 && m.mode !== 6) return null;
        if (!eoleSetting('LIBRARYFILTER', 1)) return null;
        var left = Math.min(eolePanelWidthPx('l', m.w), m.mainWidth * 0.6);
        if (!(left > 0)) return null;
        return { side: 'l', boundary: m.railW + left, left: m.railW, w: m.w };
    }
    if (name === 'lyrics_width') {
        if (m.mode !== 2 || m.mini) return null;
        var lyrics = eoleSetting('LYRICS', 5);
        if (!(lyrics > 0)) return null;
        var lyricsWidth = lyrics === 11 ? m.mainWidth : m.mainWidth * lyrics / 10;
        if (lyricsSplitter.preset === lyrics && lyricsSplitter.ratio > 0 && lyricsSplitter.ratio <= 1) {
            lyricsWidth = m.mainWidth * Math.max(0.1, Math.min(1, lyricsSplitter.ratio));
        }
        if (!(lyricsWidth > 0) || !(m.mainWidth - lyricsWidth > 0)) return null;
        var mainRight = m.railW + m.mainWidth;
        return { side: 'lyrics', boundary: mainRight - lyricsWidth, left: m.railW, mainRight: mainRight, mainWidth: m.mainWidth, w: m.w };
    }
    return null;
}

function finishSideResize() {
    g_sideSplitter = null;
}

function resizeSide(info) {
    if (!Array.isArray(info) || info.length !== 6) return;
    if (!eoleBorderResizeEnabled()) { finishSideResize(); return; }
    var event = info[0], name = info[1], edge = info[2];
    var x = Number(info[3]), pw = Number(info[4]), mask = info[5];
    if (!isFinite(x) || !isFinite(pw)) return;
    if (event === 'up') { g_sideSplitter = null; lyricsSplitter.drag = null; return; }
    var cur = sideSplitterInfo(name);
    if (!cur) { g_sideSplitter = null; lyricsSplitter.drag = null; return; }
    var pointer = cur.boundary + x - (edge === 'right' ? pw : 0);
    if (event === 'down') {
        g_sideSplitter = { name: name, side: cur.side, edge: edge, offset: pointer - cur.boundary };
        if (cur.side === 'lyrics') lyricsSplitter.drag = g_sideSplitter;
        return;
    }
    if (event !== 'move' || !g_sideSplitter || g_sideSplitter.name !== name) return;
    if (typeof mask === 'number' && !(mask & 1)) { g_sideSplitter = null; lyricsSplitter.drag = null; return; }
    if (cur.side === 'lyrics') {
        var lyricsWidthPx = cur.mainRight - pointer + g_sideSplitter.offset;
        var lyricsRatio = Math.max(0.1, Math.min(1, lyricsWidthPx / cur.mainWidth));
        var lyricsNow = eoleSetting('LYRICS', 5);
        var oldLyricsRatio = (cur.mainRight - cur.boundary) / cur.mainWidth;
        if (Math.abs(lyricsRatio - oldLyricsRatio) < 0.001 && lyricsSplitter.preset === lyricsNow) return;
        lyricsSplitter.ratio = lyricsRatio;
        lyricsSplitter.preset = lyricsNow;
        try {
            window.SetProperty('LYRICS: width ratio', lyricsRatio);
            window.SetProperty('LYRICS: width preset', lyricsNow);
        } catch (eLyrP) {   }
        arrange('drag');
        return;
    }
    var widthPx = cur.side === 'r' ? (cur.w - pointer + g_sideSplitter.offset) : (pointer - g_sideSplitter.offset - (cur.left || 0));
    var pct = eolePctClamp(widthPx / cur.w * 100, 40);
    var d = eolePctRead();
    var old = eolePctSide(d, cur.side);
    if (Math.abs(pct - old) < 0.05) return;
    eolePctSetSide(d, cur.side, pct);
    g_eolePct = d;
    try { utils.WriteTextFile(EOL_PCT_PATH, JSON.stringify({ l: d.l, r: d.r, m: d.m })); } catch (eSW) {   }
    arrange('drag');
}

function arrange(arg) {
    var plan = [];
    var w = window.Width, h = window.Height;
    if (w < 1 || h < 1) return;

    var slotByKey = {};
    var selfIdx = -1;
    var slotCount = 0;
    try { slotCount = window.GetPanelCount(); } catch (eSL0) { slotCount = 0; }
    g_slotKeys = [];
    for (var si = 0; si < slotCount; ++si) {
        var sq = null;
        try { sq = window.GetPanelByIndex(si); } catch (eSL1) { continue; }
        if (!sq) continue;
        var stxRaw = '', snmRaw = '';
        try { stxRaw = String(sq.Text === undefined ? '' : sq.Text).replace(/^\s+|\s+$/g, ''); } catch (eSL2) {   }
        try { snmRaw = String(sq.Name === undefined ? '' : sq.Name).replace(/^\s+|\s+$/g, ''); } catch (eSL3) {   }
        g_slotKeys[si] = stxRaw || snmRaw || ("#" + si);
        var stx = stxRaw.toLowerCase(), snm = snmRaw.toLowerCase();
        if (stx) slotByKey[stx] = si;
        if (snm) slotByKey[snm] = si;
    }
    function slotOf(names) {
        var arr = (typeof names === 'string') ? [names] : names;
        for (var i = 0; i < arr.length; ++i) {
            var k = String(arr[i]).toLowerCase();
            if (slotByKey[k] !== undefined) return slotByKey[k];
        }
        return -1;
    }
    selfIdx = slotOf('Eole layout');

    var fp = (arg === 'drag') ? null : snapshot();
    if (fp !== null) {
        var pctSig = '';
        try { var _pg = eolePctRead(); pctSig = _pg.l + ':' + _pg.m + ':' + _pg.r; } catch (ePS) { pctSig = ''; }
        var layoutKey = w + ":" + h + ":" + fp + ":" + railExpandedWNow() + ":" + g_tiSpecReserve + ":" + pctSig;
        if (arg !== 'force' && layoutKey === previousLayout) return;
        previousLayout = layoutKey;
    }
    if (g_pendingHide) {
        if (g_pendingHide.timer) { try { clearTimeout(g_pendingHide.timer); } catch (ePHC) {   } }
        g_pendingHide = null; g_finishPendingHideFn = null;
    }

    var mode = eoleSetting('MAINPANEL', 0), mini = eoleSetting('LAYOUT', 0);
    var compact = eoleSetting('COMPACTTITLEBAR', 3);
    applyWindowMinSize(!!mini);
    var railPanel = getPanel('Sidebar');
    var railOn = !mini && compact === 3 && !!railPanel;
    var bottom = esPx(mini ? 43 : (!eoleSetting('MINICONTROLBAR', 1) ? 72 : 47));
    var cover = mini ? eoleSetting('COVERPANELMINI', 1) : eoleSetting('COVERPANELBIG', 1);
    var coverWidth = cover ? bottom : 0;
    var railW = 0;
    if (railOn) {
        var railCollapsed = w < railBreakWNow() ? 1 :
            (eoleSetting('SIDEBARCOLLAPSED', 1) === 1 ? 1 : 0);
        var railCollapsedW = coverWidth > 0 ? coverWidth :
            esPx(typeof RAIL_W_COLLAPSED === 'number' ? RAIL_W_COLLAPSED : 47);
        railW = railCollapsed ? railCollapsedW : railExpandedWNow();
    }
    var top;
    if (railOn) top = (typeof railTitlebarH === 'function') ? railTitlebarH() :
        esPx(typeof RAIL_TITLEBAR_H_SMALL === 'number' ? RAIL_TITLEBAR_H_SMALL : 36);
    else if (compact === 3 || compact === 0 || mini) top = esPx(64);
    else top = compact === 1 ? esPx(36) : esPx(50);
    var bodyHeight = Math.max(1, h - top - bottom);

    var suffix = ['LIB', 'PLAYLIST', 'BIO', 'LXBOX', 'MDROP', 'MPV', 'THEME'][mode] || 'LIB';
    var right = mini ? w : eoleSetting('NOWPLAYING' + suffix, nowPlayingDefault(suffix)) ?
        Math.min(eolePanelWidthPx('r', w), Math.floor(w * 0.4)) : 0;
    var mainWidth = w - right - railW;
    playlistSplitter.size = 0;

    var panelCount = 0;
    try { panelCount = window.GetPanelCount(); } catch (e) { panelCount = 0; }

    function hideIdx(i) {
        if (i === selfIdx) return;
        var key = g_slotKeys[i] || ("#" + i);
        var st = g_panelState[key] || (g_panelState[key] = {});
        if (st.on !== false) {
            var p = null;
            try { p = window.GetPanelByIndex(i); } catch (eH0) { p = null; }
            if (p) {
                try { p.Show(false); } catch (eH1) {   }
            }
        }
        st.on = false; st.x = -1; st.y = -1; st.w = 0; st.h = 0;
    }
    function hideSlot(names) {
        var idx = slotOf(names);
        if (idx >= 0) hideIdx(idx);
    }

    if (mdFullscreen) {
        for (var fi = 0; fi < panelCount; ++fi) hideIdx(fi);
        if (!panel('MilkDrop', 0, 0, w, h, true)) mdFullscreen = false;
        else { applyPlan(); return; }
    }

    if (videoFullscreen) {
        if (!getPanel('video')) videoFullscreen = false;
        else {
            for (var vi = 0; vi < panelCount; ++vi) hideIdx(vi);
            if (panel('video', 0, 0, w, h, false)) { applyPlan(); return; }
            videoFullscreen = false;
        }
    }

    if (immersedLyricsFullscreen) {
        if (!getPanel('Immersed_Lyrics')) {
            immersedLyricsFullscreen = false;
            immersedLyricsNotify(false);
        } else {
            var immersedCoverSlot = slotOf('CoverPanel');
            var immersedControlsSlot = slotOf('Controls');
            for (var ii = 0; ii < panelCount; ++ii) {
                if (ii === immersedCoverSlot || ii === immersedControlsSlot) continue;
                hideIdx(ii);
            }
            var immersedH = Math.max(1, h - bottom);
            if (panel('Immersed_Lyrics', 0, 0, w, immersedH, false)) {
                panel('CoverPanel', 0, h - bottom, coverWidth, bottom, false);
                panel('Controls', coverWidth, h - bottom, w - coverWidth, bottom);
                applyPlan();
                return;
            }
            immersedLyricsFullscreen = false;
            immersedLyricsNotify(false);
        }
    }

    if (!railOn && railPanel) hideSlot('Sidebar');

    function panel(names, x, y, width, height, opaque) {
        if (width <= 0 || height <= 0) return null;
        var idx = slotOf(names);
        if (idx < 0) return null;
        var p = getPanel(names);
        if (!p) return null;
        var px = Math.round(x), py = Math.round(y);
        var pw = Math.max(1, Math.round(width)), ph = Math.max(1, Math.round(height));
        for (var k = 0; k < plan.length; ++k) {
            if (plan[k].idx === idx) {
                plan[k].x = px; plan[k].y = py;
                plan[k].w = pw; plan[k].h = ph;
                plan[k].opaque = !!opaque;
                return p;
            }
        }
        plan.push({ key: g_slotKeys[idx] || ("#" + idx), idx: idx, p: p, name: String(names),
                    x: px, y: py, w: pw, h: ph, opaque: !!opaque });
        return p;
    }

    function settlePendingHideLocal() {
        if (!g_pendingHide || g_pendingHide.settling) return;
        var ph = g_pendingHide;
        ph.settling = true;
        if (ph.timer) { try { clearTimeout(ph.timer); } catch (ePHS) {   } ph.timer = 0; }
        var tokS = ph.token;
        try { eoleSwitchTrace('settle tok=' + tokS + ' dt=' + (Date.now() - ph.startedAt)); } catch (ePHT0) {   }
        ph.timer = window.SetTimeout(function () {
            if (g_pendingHide && g_pendingHide.token === tokS) finishPendingHideLocal('signal+settle');
        }, 32);
    }
    function finishPendingHideLocal(reason) {
        if (!g_pendingHide) return;
        var ph = g_pendingHide;
        g_pendingHide = null; g_finishPendingHideFn = null;
        try { var remNames = []; for (var rk in ph.remaining) { if (Object.prototype.hasOwnProperty.call(ph.remaining, rk)) remNames.push(rk); } eoleSwitchTrace('finish reason=' + reason + ' tok=' + ph.token + ' dt=' + (Date.now() - ph.startedAt) + ' remain=' + remNames.join(',')); } catch (eTR) {   }
        if (ph.timer) { try { clearTimeout(ph.timer); } catch (ePHT) {   } ph.timer = 0; }
        for (var hi = 0; hi < ph.absentIdx.length; ++hi) hideIdx(ph.absentIdx[hi]);
        for (var ti = 0; ti < ph.targets.length; ++ti) { try { ph.targets[ti].p.Repaint(); } catch (ePHR) {   } }
        try { window.Repaint(); } catch (ePHR2) {   }
    }
    function applyPlan() {
        var n = 0;
        var absentIdx = [];
        var paintTargets = [];
        try { n = window.GetPanelCount(); } catch (e0) { n = 0; }
        for (var i = 0; i < n; ++i) {
            if (i === selfIdx) continue;
            var keyI = g_slotKeys[i] || ("#" + i);
            var hit = false;
            for (var j = 0; j < plan.length; ++j) {
                if (plan[j].key === keyI) { hit = true; break; }
            }
            if (hit) continue;
            var st0 = g_panelState[keyI] || (g_panelState[keyI] = {});
            if (st0.on === false) continue;
            absentIdx.push(i);
        }
        for (var m = 0; m < plan.length; ++m) {
            var it = plan[m];
            var cur = g_panelState[it.key] || (g_panelState[it.key] = {});
            if (cur.on === true && cur.x === it.x && cur.y === it.y &&
                cur.w === it.w && cur.h === it.h) {
                glassAt(it.key, it.idx, false, it.opaque);
                continue;
            }
            var p = null;
            try { p = window.GetPanelByIndex(it.idx); } catch (e3) { p = null; }
            if (!p) continue;
            try {
                glassAt(it.key, it.idx, true, it.opaque);
                p.Move(it.x, it.y, it.w, it.h);
                p.Show(true);
                cur.x = it.x; cur.y = it.y; cur.w = it.w; cur.h = it.h;
                cur.on = true; cur.opaque = !!it.opaque;
                paintTargets.push({ p: p, key: it.key });
            } catch (e4) {   }
        }
        if (absentIdx.length) {
            var oldVisible = [];
            for (var oi = 0; oi < absentIdx.length; ++oi) {
                var okey = g_slotKeys[absentIdx[oi]] || ("#" + absentIdx[oi]);
                var ost = g_panelState[okey];
                if (ost && ost.on === true) oldVisible.push(absentIdx[oi]);
            }
            if (oldVisible.length && paintTargets.length) {
                var aliases = {};
                var remaining = {};
                var aliasNames = [];
                for (var pi = 0; pi < paintTargets.length; ++pi) {
                    var pt = paintTargets[pi];
                    var tid = String(pi);
                    remaining[tid] = true;
                    var cand = [];
                    try { var tx = String(pt.p.Text === undefined ? '' : pt.p.Text).replace(/^\s+|\s+$/g, ''); if (tx) cand.push(tx); } catch (ePTx) {   }
                    try { var ky = String(pt.key === undefined ? '' : pt.key).replace(/^\s+|\s+$/g, ''); if (ky) cand.push(ky); } catch (ePKy) {   }
                    try {
                        var nm = String(pt.name === undefined ? '' : pt.name);
                        var parts = nm.replace(/^\[|\]$/g, '').split(',');
                        for (var ci = 0; ci < parts.length; ++ci) {
                            var cp = String(parts[ci]).replace(/^\s+|\s+$/g, '').replace(/^['"]|['"]$/g, '');
                            if (cp) cand.push(cp);
                        }
                    } catch (ePNm) {   }
                    for (var cj = 0; cj < cand.length; ++cj) {
                        var ck = cand[cj].toLowerCase();
                        if (!ck || ck === 'jsplitter') continue;
                        aliases[ck] = tid;
                        if (aliasNames.indexOf(ck) < 0) aliasNames.push(ck);
                    }
                }
                var hasExpected = false;
                for (var ek in remaining) { if (Object.prototype.hasOwnProperty.call(remaining, ek)) { hasExpected = true; break; } }
                if (hasExpected) {
                    var tok = ++g_paintWatchSeq;
                    g_pendingHide = { token: tok, aliases: aliases, remaining: remaining, absentIdx: oldVisible, targets: paintTargets, timer: 0, startedAt: Date.now() };
                    g_finishPendingHideFn = settlePendingHideLocal;
                    try { eoleSwitchTrace('defer tok=' + tok + ' old=' + oldVisible.length + ' targets=' + aliasNames.join(',')); } catch (eTD) {   }
                    g_pendingHide.timer = window.SetTimeout(function () {
                        if (g_pendingHide && g_pendingHide.token === tok) finishPendingHideLocal('timeout');
                    }, 300);
                    try { fw_notify('eole_paint_watch', tok); } catch (ePWS) {   }
                    for (var pj = 0; pj < paintTargets.length; ++pj) { try { paintTargets[pj].p.Repaint(); } catch (ePWR) {   } }
                    try { window.Repaint(); } catch (ePWR2) {   }
                } else {
                    for (var ai0 = 0; ai0 < absentIdx.length; ++ai0) hideIdx(absentIdx[ai0]);
                }
            } else {
                for (var ai1 = 0; ai1 < absentIdx.length; ++ai1) hideIdx(absentIdx[ai1]);
            }
        }
    }

    function mp(names, x, y, width, height, opaque) {
        return panel(names, x + railW, y, width, height, opaque);
    }

    function glassAt(key, idx, force, opaque) {
        if (!key) return;
        var p = null;
        try { p = window.GetPanelByIndex(idx); } catch (eG0) { return; }
        if (!p) return;
        var on = !opaque;
        var st = g_panelState[key] || (g_panelState[key] = {});
        if (!force && st.glass === on && st.chromeReady === true) return;
        st.glass = on;
        st.chromeReady = true;
        applyPanelGlass(p, on);
    }

    function glassNowPlayingAt(key, idx, force) {
        if (!key) return;
        var p = null;
        try { p = window.GetPanelByIndex(idx); } catch (eN0) { return; }
        if (!p) return;
        var st = g_panelState[key] || (g_panelState[key] = {});
        st.npp = true;
        var on = true;
        if (!force && st.glass === on && st.chromeReady === true) return;
        st.glass = on;
        st.chromeReady = true;
        applyPanelGlass(p, on);
    }

    panel('TitleBar', 0, 0, w, top);
    panel('CoverPanel', 0, h - bottom, coverWidth, bottom, false);
    panel('Controls', coverWidth, h - bottom, w - coverWidth, bottom);

    if (!mini) {
        if (mode === 0) {
            var left = eoleSetting('LIBRARYFILTER', 1) ? Math.min(eolePanelWidthPx('l', w), mainWidth * 0.6) : 0;
            mp(eoleSetting('LIBRARYTREE', 1) ? ['LibraryTree', 'LibraryFilter'] : ['LibraryFilter', 'LibraryTree'],
                0, top, left, bodyHeight);
            mp('GraphicBrowser', left, top, mainWidth - left, bodyHeight);

        } else if (mode === 1) {
            var manager = Math.min(eolePanelWidthPx('m', w), mainWidth * 0.6);
            mp('SmoothPlaylistManager', 0, top, manager, bodyHeight);
            var area = mainWidth - manager, filterMode = eoleSetting('FILTERSPANEL', 3);
            var headerHeight = filterMode === 5 ? 0 : 32;
            var filterHeight = bodyHeight * ([0, .2, .3, .4, .6, 1][filterMode] || 0);
            if (filterMode > 0 && filterMode < 5 && playlistSplitter.preset === filterMode && playlistSplitter.ratio > 0 && playlistSplitter.ratio < 1) {
                var hdrPx = esPx(headerHeight);
                var minH = Math.min(hdrPx * 2, Math.floor(bodyHeight * 0.4));
                var maxH = bodyHeight - Math.min(hdrPx * 3, Math.ceil(bodyHeight * 0.6));
                if (maxH < minH) maxH = minH;
                filterHeight = Math.max(minH, Math.min(maxH, Math.round(bodyHeight * playlistSplitter.ratio)));
            }
            playlistSplitter.y = top + filterHeight;
            playlistSplitter.size = (filterMode > 0 && filterMode < 5) ? Math.min(headerHeight, esPx(7)) : 0;
            var enabled = [1, 2, 3].filter(function(n) { return eoleSetting('FILTER' + n, 1); });
            var filterStart = Math.round(manager), filterEnd = Math.round(mainWidth);
            if (enabled.length && filterHeight) enabled.forEach(function(n, i) {
                var fl = filterStart + Math.round((filterEnd - filterStart) * i / enabled.length);
                var fr = filterStart + Math.round((filterEnd - filterStart) * (i + 1) / enabled.length);
                mp('PlaylistFilter' + n, fl, top, fr - fl, filterHeight);
            });
            mp('PlaylistHeader', manager, top + filterHeight, area, headerHeight);
            mp(['BottomPlaylist', 'NowPlayingPlaylist'], manager, top + filterHeight + headerHeight, area,
                bodyHeight - filterHeight - headerHeight);

        } else if (mode === 2) {
            var lyrics = eoleSetting('LYRICS', 5);
            var lyricsWidth = lyrics === 11 ? mainWidth : mainWidth * lyrics / 10;
            if (lyrics > 0 && lyricsSplitter.preset === lyrics && lyricsSplitter.ratio > 0 && lyricsSplitter.ratio <= 1) {
                lyricsWidth = mainWidth * Math.max(0.1, Math.min(1, lyricsSplitter.ratio));
            }
            if (!getPanel('LyricsPanel')) lyricsWidth = 0;
            mp('Biography', 0, top, mainWidth - lyricsWidth, bodyHeight);
            if (lyricsWidth > 0) {
                mp('LyricsPanel', mainWidth - lyricsWidth, top, lyricsWidth, bodyHeight);
            }

        } else if (mode === 4) {
            mp('MilkDrop', 0, top, mainWidth, bodyHeight, true) ||
                mp(['GraphicBrowser', 'BottomPlaylist', 'NowPlayingPlaylist'], 0, top, mainWidth, bodyHeight);

        } else if (mode === 5) {
            mode5Video = videoNow();
            hideSlot('LyricsPanel');
            mp('video', 0, top, mainWidth, bodyHeight, false);

        } else if (mode === 6) {
            mp('ThemeSettings', 0, top, mainWidth, bodyHeight) ||
                (function () {
                    var left = eoleSetting('LIBRARYFILTER', 1) ? Math.min(eolePanelWidthPx('l', w), mainWidth * 0.6) : 0;
                    mp(eoleSetting('LIBRARYTREE', 1) ? ['LibraryTree', 'LibraryFilter'] : ['LibraryFilter', 'LibraryTree'],
                        0, top, left, bodyHeight);
                    mp('GraphicBrowser', left, top, mainWidth - left, bodyHeight);
                })();

        } else {
            mp('Lxbox', 0, top, mainWidth, bodyHeight) ||
                mp(['GraphicBrowser', 'BottomPlaylist', 'NowPlayingPlaylist'], 0, top, mainWidth, bodyHeight);
        }
    }

    if (right) {
        var info = mini ? 0 : eoleSetting('TRACKINFOS' + suffix, mode >= 2 ? 1 : 0);
        if (info && !getPanel('TrackInfo')) info = 0;

        var infoText = eoleSetting('TRACKINFOSTEXT', 1);
        if (!info) g_tiSpecReserve = 0;
        var tiExtra = info ? g_tiSpecReserve : 0;
        var infoHeight = info ? Math.min(right + (infoText ? INFO_EXTRA_HEIGHT : 0) + tiExtra, bodyHeight) : 0;
        if (info && infoHeight < right * 0.5) infoHeight = Math.min(right * 0.5, bodyHeight);

        var rx = mini ? 0 : mainWidth + railW;
        var tp = info ? panel('TrackInfo', rx, info === 2 ? top + bodyHeight - infoHeight : top, right, infoHeight) : null;
        panel(['NowPlayingPlaylist', 'BottomPlaylist'], rx, info === 1 ? top + infoHeight : top, right,
            bodyHeight - infoHeight);
    }

    if (railOn) panel('Sidebar', 0, top, railW, bodyHeight);

    applyPlan();

    if (tp) {
        try {
            var tiSlot = slotOf('TrackInfo');
            glassNowPlayingAt(g_slotKeys[tiSlot] || ("#" + tiSlot), tiSlot, true);
        } catch (eGT) {   }
    }

    if (railOn) railReportPanels();
    var railStateNow = railOn ? '1' : '0';
    if (railStateNow !== g_railStateSig) {
        g_railStateSig = railStateNow;
        try { fw_notify('rail_answer', railStateNow); } catch (eRAS) {   }
    }
}

var g_railPanelsSig = "";
var g_railStateSig = "";
function railPanelsSig() {
    var md = false, mpv = false;
    try { md = !!getPanel('MilkDrop'); } catch (eMd) { md = false; }
    try { mpv = !!getPanel('video'); } catch (eMpv2) { mpv = false; }
    return (md ? 1 : 0) + '|' + (mpv ? 1 : 0);
}
function railReportPanels() {
    var sig = railPanelsSig();
    if (sig === g_railPanelsSig) return;
    g_railPanelsSig = sig;
    try { fw_notify('rail_panels', sig); } catch (eN) {   }
}

function scheduleResizeSettle() {
    if (rsTimer) { clearTimeout(rsTimer); rsTimer = 0; }
    rsTimer = setTimeout(function () {
        rsTimer = 0;
        var w = 0, h = 0;
        try { w = window.Width; h = window.Height; } catch (eW) { w = 0; h = 0; }
        if (w < 1 || h < 1) { rsLive = false; return; }
        if (w === rsLastW && h === rsLastH) {
            rsLive = false;
            try { wallRequestSwitch(); } catch (eR0) {   }
            return;
        }
        rsLastW = w; rsLastH = h;
        rsLive = false;
        var recentRestore = (Date.now() - g_lastRestoreAt) < 900;
        try { arrange('force'); } catch (e1) {   }
        if (!recentRestore) { try { fwApplyCfg(); } catch (e2) {   } }
        try { wallCancelPending(); } catch (eWc) {   }
        try { wallEnsure(true); } catch (e3) {   }
        try { wallRequestSwitch(recentRestore); } catch (e4) {   }
    }, 260);
}

function on_size() {
    try { fw_setResizeBg(); } catch (eRsBg) {   }
    rsLive = true;
    if (fb.Window.IsMinimized) {
        g_wasMinimized = true;
        return;
    }
    var _w = window.Width, _h = window.Height;
    if (_w < 40 || _h < 40) {
        g_wasMinimized = true;
        return;
    }
    var restored = g_wasMinimized;
    var isFirstRestore = restored;
    if (restored) {
        g_wasMinimized = false;
        g_restoreUntil = Date.now() + 400;
    } else if (Date.now() < g_restoreUntil) {
        restored = true;
    }
    if (restored) {
        if (rsTimer) { clearTimeout(rsTimer); rsTimer = 0; }
        g_lastRestoreAt = Date.now();
        try { wallGlassAll(true, true); } catch (eGA) {   }
        try { arrange('force'); } catch (eAF) {   }
        if (isFirstRestore) { try { fwApplyCfg(); } catch (eC) {   } }
        try { wallRequestSwitch(true); } catch (eR2) {   }
        scheduleResizeSettle();
        return;
    }
    try { arrange('live'); } catch (e) {   }
    try { window.Repaint(); } catch (eR) {   }
    scheduleResizeSettle();
}

function on_playback_new_track() {
    try { if (typeof fw_artInvalidate === 'function') fw_artInvalidate(); } catch (eI) {   }
    try { if (fw_sharedOn() && fw_source() !== 1) wallQueue(120, true); } catch (e) {   }
    try { if (getPanel('video')) videoFrameApply(); } catch (eVfNt) {   }
    try { mode5Refresh(); } catch (eM5A) {   }
}
function on_playback_stop() {
    try { if (typeof fw_artInvalidate === 'function') fw_artInvalidate(); } catch (eI) {   }
    try { if (fw_sharedOn() && fw_source() !== 1) wallQueue(120, true); } catch (e) {   }
    try { mode5Refresh(); } catch (eM5B) {   }
}
function on_colours_changed() {
    var dark = false;
    try { if (typeof fw_syncThemeOnColours === 'function') dark = !!fw_syncThemeOnColours(); } catch (eS) { dark = false; }
    try { if (fw_sharedOn()) wallQueue(60); } catch (e) {   }
    try { fw_notify('eole_theme_dark', 'wall|' + (dark ? '1' : '0')); } catch (eB) {   }
}

function relayoutSoon(force) {
    g_layoutForcePending = g_layoutForcePending || !!force;
    if (g_layoutTimer) return;
    g_layoutTimer = window.SetTimeout(function () {
        g_layoutTimer = 0;
        var forceNow = g_layoutForcePending;
        g_layoutForcePending = false;
        try { wallGlassAll(false); } catch (eGA) {   }
        try { arrange(forceNow ? 'force' : undefined); } catch (eA2) {   }
    }, 0);
}

function darkApply(area, val) {
	if (area !== 'all' && area !== 'wall') return;
	try { if (typeof fw_applyDarkMode === 'function') fw_applyDarkMode(!!val); } catch (eA) {   }
	try { wallQueue(50); } catch (eTQ) {   }
	try { window.Repaint(); } catch (eTR) {   }
}

function on_focus(is_focused) {
    if (!is_focused) {
        finishSideResize();
        lyricsSplitter.drag = null;
        playlistSplitter.drag = null;
    }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_panel_painted') {
		if (g_pendingHide && info && Number(info.token) === g_pendingHide.token) {
			var pNm = String(info.name || '');
			var pKey = pNm.toLowerCase();
			var matchedPaint = !!(pNm && g_pendingHide.aliases && g_pendingHide.aliases[pKey] !== undefined && g_pendingHide.remaining[g_pendingHide.aliases[pKey]] === true);
			eoleSwitchTrace('paint tok=' + info.token + ' name=' + pNm + ' match=' + matchedPaint);
			if (matchedPaint) {
				delete g_pendingHide.remaining[g_pendingHide.aliases[pKey]];
				var remain = false;
				for (var pe in g_pendingHide.remaining) { if (Object.prototype.hasOwnProperty.call(g_pendingHide.remaining, pe)) { remain = true; break; } }
				if (!remain && typeof g_finishPendingHideFn === 'function') g_finishPendingHideFn('signal');
			}
		}
		return;
	}
	if (name === 'setGlobalParameter') {
		try { setGlobalParameter(info[0], info[1]); } catch (eSGL) {   }
		if (info && info[0] === 'enableResizableBorders' && info[1] === false) {
			finishSideResize();
			lyricsSplitter.drag = null;
			playlistSplitter.drag = null;
		}
		return;
	}
	if (name === 'side_panel_splitter') { resizeSide(info); return; }
	if (name === 'playlist_filters_splitter') {
		if (!eoleBorderResizeEnabled()) { playlistSplitter.drag = null; return; }
		if (Array.isArray(info) && info.length === 4) {
			var psEvent = info[0], psX = Number(info[1]), psY = Number(info[2]), psMask = info[3];
			var psAbs = playlistSplitter.y + psY;
			if (psEvent === 'down') {
				if (playlistSplitter.size > 0 && isFinite(psY)) {
					playlistSplitter.drag = { offset: psAbs - playlistSplitter.y };
				}
			} else if (psEvent === 'move') {
				if (playlistSplitter.drag && isFinite(psY)) {
					if (typeof psMask === 'number' && !(psMask & 1)) { playlistSplitter.drag = null; return; }
					var psM = layoutMetricsNow();
					var psMode = eoleSetting('FILTERSPANEL', 3);
					if (psM.mode !== 1 || psM.mini || !(psMode > 0 && psMode < 5)) {
						playlistSplitter.drag = null;
						return;
					}
					var psDesired = psAbs - playlistSplitter.drag.offset - psM.top;
					var psRatio = Math.max(0, Math.min(1, psDesired / Math.max(1, psM.bodyHeight)));
					if (Math.abs(psRatio - playlistSplitter.ratio) < 0.0001 && playlistSplitter.preset === psMode) return;
					playlistSplitter.ratio = psRatio;
					playlistSplitter.preset = psMode;
					try {
						window.SetProperty('PLAYLIST: Filter height ratio', psRatio);
						window.SetProperty('PLAYLIST: Filter height preset', psMode);
					} catch (ePf) {   }
					arrange('drag');
				}
			} else if (psEvent === 'up') {
				playlistSplitter.drag = null;
			}
		}
		return;
	}
	if (name === 'eole_panel_ready') {
		if (!g_panelReadyTimer) {
			g_panelReadyTimer = window.SetTimeout(function () {
				g_panelReadyTimer = 0;
				try { wallGlassAll(true, true); } catch (ePR1) {   }
				var readyOn = null;
				try { fwSeedShared(); readyOn = fw_sharedState(true); } catch (ePR2) { readyOn = null; }
				if (typeof readyOn === 'boolean') {
					try { fw_notify("fullscreenWallpaper", readyOn); } catch (ePR3) {   }
				}
				try { wallRequestSwitch(); } catch (ePR4) {   }
			}, 0);
		}
		return;
	}
	if (name === 'set_font') {
		try {
			if (typeof fw_onNotify === 'function') fw_onNotify(name, info);
			try { videoThemeApply(); } catch (eSF4) {   }
		} catch (eSF0) {   }
		return;
	}
	if (name === 'eole_panel_pct') { try { g_eolePct = { l: Number(info[0]), r: Number(info[1]), m: Number(info[2]) }; if (!isFinite(g_eolePct.l) || !isFinite(g_eolePct.r) || !isFinite(g_eolePct.m)) g_eolePct = null; } catch (ePP) { g_eolePct = null; } try { relayoutSoon(true); } catch (ePP2) {   } return; }
	if (name === 'eole_window_size') { try { var _ws = (info && info.length) ? info : []; eoleClientSizeApply(_ws[0], _ws[1]); } catch (eWS) {   } return; }
	if (name === 'eole_frame_style') { try { winCfgAppliedSig = ''; winCfgApply(winCfgRead()); } catch (eFS) {   } return; }
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (name === 'interface_scaling_mode') {
		try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScL0) {   }
		try { if (typeof syncStateFromNotify === 'function') syncStateFromNotify(name, info); } catch (eScL1) {   }
		g_settingIndex = null;
		g_layoutScaleFactor = -1;
		g_railExpandedW = (typeof RAIL_W_EXPANDED === 'number') ? RAIL_W_EXPANDED : 110;
		previousLayout = '';
		try { relayoutSoon(true); } catch (eScL2) {   }
		return;
	}
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) return;
    if (fw_onNotify(name, info)) return;
    if (name === 'ti_spec_reserve') {
        var tr = Math.round(Number(info));
        if (!isFinite(tr)) tr = 0;
        if (tr < 0) tr = 0;
        if (tr > 200) tr = 200;
        if (tr !== g_tiSpecReserve) {
            g_tiSpecReserve = tr;
            relayoutSoon();
        }
        return;
    }
    if (name === 'rail_expanded_w') {
        var rw = Math.round(Number(info));
        if (isFinite(rw) && rw >= 110 && rw <= 600 && rw !== g_railExpandedW) {
            g_railExpandedW = rw;
            relayoutSoon();
        }
        return;
    }
    if (name === 'eole_layout') {
        g_settingIndex = null;
        g_videoPanelCache.at = 0;
        mdFullscreen = false;
        if (immersedLyricsFullscreen) {
            immersedLyricsFullscreen = false;
            immersedLyricsNotify(false);
        }
        relayoutSoon();
        return;
    }
    if (name === 'rail_query') {
        if (g_settingIndex === null) refreshSettingIndex();
        var rqOn = !eoleSetting('LAYOUT', 0) && eoleSetting('COMPACTTITLEBAR', 3) === 3 && !!getPanel('Sidebar');
        g_railStateSig = rqOn ? '1' : '0';
        try { fw_notify('rail_answer', g_railStateSig); } catch (eRA) {   }
        try { fw_notify('rail_panels', railPanelsSig()); } catch (eRP) {   }
        try { fw_notify('rail_width_query', true); } catch (eRWQ) {   }
        return;
    }
    if (name === 'rail_panel_query') {
        var rqHas = false;
        try { rqHas = !!getPanel('Sidebar'); } catch (eRQP) { rqHas = false; }
        try { fw_notify('rail_panel_answer', rqHas ? '1' : '0'); } catch (eRQA) {   }
        return;
    }
    if (name === 'milkdrop_fullscreen') {
        mdFullscreen = (info === true || Number(info) === 1);
        window.SetTimeout(function () {
            try { wallGlassAll(false); } catch (eGA) {   }
            try { arrange('force'); } catch (eA) {   }
        }, 0);
        return;
    }
    if (name === 'immersed_lyrics_open' || name === 'immersed_lyrics_close' || name === 'immersed_lyrics_toggle') {
        var immersedWant;
        if (name === 'immersed_lyrics_toggle') immersedWant = !immersedLyricsFullscreen;
        else immersedWant = name === 'immersed_lyrics_open' && info !== false && Number(info) !== 0;
        if (immersedWant !== immersedLyricsFullscreen) {
            immersedLyricsFullscreen = immersedWant;
            immersedLyricsNotify(immersedWant);
            window.SetTimeout(function () {
                try { wallGlassAll(false, true); } catch (eIG) {   }
                try { arrange('force'); } catch (eIA) {   }
            }, 0);
        }
        return;
    }
}

var wallImg = null;
var wallKey = "";
var wallTimer = 0;
var wallTimer2 = 0;
var wallFailAt = 0;
var rsLive = false;
var rsTimer = 0;
var rsLastW = -1, rsLastH = -1;
var g_wasMinimized = false;
var g_restoreUntil = 0;
var g_lastRestoreAt = 0;
var wallBuilding = false;
var wallLastW = 0, wallLastH = 0;
var wallSeq = 0;
var g_wallRepaintPending = false;
var g_wallSwitchGen = 0;
var g_wallSwitchTimer = 0;

function wallAccentStyle() {
    try { return (typeof fw_styleRaw === 'function') && fw_styleRaw() === 4; }
    catch (eWAccS) { return false; }
}

function wallMakeKey(w, h) {
    var src = fw_pickSource(true);
    var effStyle = 0;
    try { effStyle = fw_style(); } catch (eStKey) { effStyle = 0; }
    var satKey = 100;
    try { satKey = (effStyle >= 1) ? fw_sat(effStyle) : 100; } catch (eSatKey) { satKey = 100; }
    var grainKey = 0, glossKey = 0, refractKey = 0;
    try { grainKey = fw_grain(); } catch (eGrKey) { grainKey = 0; }
    try { glossKey = fw_gloss(); } catch (eGlKey) { glossKey = 0; }
    try { refractKey = fw_refract(); } catch (eRfKey) { refractKey = 0; }
    var key = [w, h, fw_isDark() ? 1 : 0, fw_source(), src.path || "-",
        fw_blurValue(), fw_maskAlpha(), fw_quality(),
        effStyle, satKey, grainKey, glossKey, refractKey,
        (typeof g_fwExtCover === 'string' ? g_fwExtCover : '')].join(":");
    key += ":" + wallArtKeyPart();
    return key;
}

function wallArtKeyPart() {
    var sig = "";
    try {
        if (typeof fw_artSignature === 'function') sig = String(fw_artSignature() || "");
    } catch (e) { sig = ""; }
    if (sig) return sig;
    var h0 = null;
    try { h0 = fb.GetNowPlaying(); } catch (e2) { h0 = null; }
    return "track:" + (h0 ? h0.Path : "none");
}

function wallKeySame() {
    if (!wallImg) return false;
    var w = window.Width, h = window.Height;
    if (!(w > 0 && h > 0)) return false;
    return wallKey === wallMakeKey(w, h);
}

function wallBuildPending(w, h, qOverride) {
    var np = null;
    try { np = fb.GetNowPlaying(); } catch (e) { np = null; }
    if (typeof qOverride === 'number' && qOverride > 0) {
        return fw_buildWallpaper(w, h, np, qOverride);
    }
    return fw_buildWallpaper(w, h, np);
}

function wallCommit(img, key, w, h) {
    if (!img) return false;
    // 背景切换统一在这里提交：新图就绪前 wallImg 仍保留旧图，失败时旧图不动。
    wallImg = img;
    wallKey = key;
    wallLastW = w;
    wallLastH = h;
    wallFailAt = 0;
    g_wallRepaintPending = true;
    return true;
}

function wallNotifyPending() {
    try { fw_notify("fullscreenWallpaperPending", 1); } catch (eWallPnd) {   }
}

function wallCancelSwitchTimer() {
    if (g_wallSwitchTimer) {
        try { clearTimeout(g_wallSwitchTimer); } catch (eS0) {   }
        g_wallSwitchTimer = 0;
    }
}

function wallRequestSwitch(immediate) {
    g_wallRepaintPending = true;
    wallNotifyPending();
    wallCancelSwitchTimer();
    try {
        if (immediate) window.Repaint(true);
        else window.Repaint();
    } catch (eRq) {   }
}

function wallScheduleSwitch() {
    wallCancelSwitchTimer();
    g_wallSwitchTimer = setTimeout(function () {
        g_wallSwitchTimer = 0;
        var now = (new Date()).getTime();
        g_wallSwitchGen = Math.max(g_wallSwitchGen + 1, now);
        try { fw_notify("fullscreenWallpaperRepaint", { gen: g_wallSwitchGen }); } catch (eSw) {   }
    }, 0);
}

function wallCancelPending() {
    if (wallTimer) { clearTimeout(wallTimer); wallTimer = 0; }
    if (wallTimer2) { clearTimeout(wallTimer2); wallTimer2 = 0; }
    wallCancelSwitchTimer();
    wallSeq++;
    return wallSeq;
}

function wallEnsure(force, qOverride) {
    if (!fw_sharedOn()) {
        return null;
    }
    if (wallAccentStyle()) {
        return wallImg;
    }
    var w = window.Width, h = window.Height;
    if (!(w > 0 && h > 0)) return null;

    var low = (typeof qOverride === 'number' && qOverride > 0);

    var key = wallMakeKey(w, h);
    var cacheKey = low ? (key + "|low") : key;

    if (!force && cacheKey === wallKey && wallImg) return wallImg;

    if (!force && !low && wallImg && (w !== wallLastW || h !== wallLastH)) {
        wallLastW = w; wallLastH = h;
        wallQueue(80);
        return wallImg;
    }
    wallLastW = w; wallLastH = h;

    if (!force && !low && wallImg && wallKey === (key + "|low")) {
        if (!wallTimer && !wallTimer2) wallQueue(0);
        return wallImg;
    }

    if (!force && !low) {
        var nowMs = (new Date()).getTime();
        if (!wallTimer && !wallTimer2 && (nowMs - wallFailAt) > 1500) wallQueue(0);
        return wallImg ? wallImg : null;
    }

    wallBuilding = true;
    try {
        var __built = wallBuildPending(w, h, low ? qOverride : 0);
        if (__built) {
            wallCommit(__built, cacheKey, w, h);
        } else {
            wallKey = "";
            wallFailAt = (new Date()).getTime();
        }
    } catch (e2) {
        wallKey = "";
        wallFailAt = (new Date()).getTime();
    } finally {
        wallBuilding = false;
    }
    return wallImg;
}

function wallQueueCommit(seq) {
    if (seq !== undefined && seq !== wallSeq) return;
    if (wallAccentStyle()) { wallRequestSwitch(); return; }
    try { wallEnsure(true); } catch (e2) {   }
    if (seq !== undefined && seq !== wallSeq) return;
    wallNotifyPending();
    g_wallRepaintPending = true;
    wallCancelSwitchTimer();
    try { window.Repaint(); } catch (e4) {   }
}

function wallQueue(ms, soft) {
    var seq = wallCancelPending();
    wallNotifyPending();
    wallTimer = setTimeout(function () {
        wallTimer = 0;
        if (seq !== wallSeq) return;
        if (rsLive) { wallQueue(200, soft); return; }
        try { fwApplyCfg(); } catch (eA) {   }
        if (wallAccentStyle()) {
            wallRequestSwitch();
            return;
        }
        if (soft) {
            var same = false;
            try { same = wallKeySame(); } catch (eK) { same = false; }
            if (same) {
                wallRequestSwitch();
                return;
            }
        }
        // 已有壁纸时不发布低清中间帧：构建完成后一次提交，旧图保留到提交前。
        if (wallImg) {
            wallQueueCommit(seq);
            return;
        }
        // 首次无图：先提交低清预览避免空白，再升级到最终质量。
        var w = window.Width, h = window.Height;
        if (!(w > 0 && h > 0)) return;
        var key = wallMakeKey(w, h);
        var preview = null;
        wallBuilding = true;
        try { preview = wallBuildPending(w, h, 0.5); } catch (eP0) { preview = null; }
        finally { wallBuilding = false; }
        if (preview && seq === wallSeq) {
            if (wallCommit(preview, key + "|low", w, h)) {
                try { window.Repaint(); } catch (eP1) {   }
            }
        }
        wallTimer2 = setTimeout(function () {
            wallTimer2 = 0;
            if (seq !== wallSeq) return;
            wallQueueCommit(seq);
        }, 300);
    }, ms == null ? 250 : ms);
}

function panelObjectName(p) {
    try {
        var name = String(p.Name === undefined ? "" : p.Name).replace(/^\s+|\s+$/g, "");
        if (!name) name = String(p.Text === undefined ? "" : p.Text).replace(/^\s+|\s+$/g, "");
        return name;
    } catch (eName) {
        return "";
    }
}

function isLayoutSurfaceObject(p) {
    return panelObjectName(p).toLowerCase() === "eole layout";
}

function applyPanelGlass(p, on) {
    try { p.SupportPseudoTransparency = on; } catch (eGlass1) {   }
    try { p.EraseBackground = false; } catch (eGlass2) {   }
    try { p.ShowCaption = false; } catch (eGlass3) {   }
}

function wallGlassAll(force, noPaint) {
    var n = 0;
    try { n = window.GetPanelCount(); } catch (e1) { n = 0; }
    for (var i = 0; i < n; ++i) {
        var p = null;
        try { p = window.GetPanelByIndex(i); } catch (e2) { p = null; }
        if (!p) continue;
        if (isLayoutSurfaceObject(p)) {
            try { p.EraseBackground = false; } catch (eEB0) {   }
            try { p.ShowCaption = false; } catch (eEC0) {   }
            continue;
        }
        var key = g_slotKeys[i] || ("#" + i);
        var st = g_panelState[key] || (g_panelState[key] = {});
        var nativeName = panelObjectName(p);
        var nativeOpaque = nativeName === "MilkDrop";
        var on = !st.opaque && !nativeOpaque;
        var chromeReady = st.chromeReady === true;
        if (force || !chromeReady) {
            try { p.EraseBackground = false; } catch (eEB) {   }
            try { p.ShowCaption = false; } catch (eEC) {   }
            st.chromeReady = true;
        }
        if (!force && st.glass === on && chromeReady) continue;
        st.glass = on;
        st.chromeReady = true;
        applyPanelGlass(p, on);
        if (!noPaint) { try { p.Repaint(); } catch (e7) {   } }
    }
}

function wallRepaintGlass() {
    try { window.Repaint(); } catch (e4) {   }
    var n = 0;
    try { n = window.GetPanelCount(); } catch (e5) { n = 0; }
    for (var i = 0; i < n; ++i) {
        var p = null;
        try { p = window.GetPanelByIndex(i); } catch (e6) { p = null; }
        if (!p) continue;
        try { p.Repaint(); } catch (e3) {   }
    }
}

function on_paint(gr, x, y, width, height, rects) {
    var w = window.Width, h = window.Height;
    if (rects && rects.length === 0) rects = null;
    if (!fw_sharedOn()) {
        var bg = 0xff1e1e1e;
        try {
            bg = ((window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3)) | 0xff000000;
        } catch (eB) {   }
        fw_runPaintRects(gr, rects, function () { gr.FillSolidRect(0, 0, w, h, bg); });
        if (g_wallRepaintPending) {
            g_wallRepaintPending = false;
            wallScheduleSwitch();
        }
        return;
    }
    try { gr.SetSmoothingMode(0); } catch (eSM) {   }
    fw_runPaintRects(gr, rects, function () {
        if (g_fwDrawModeOk) {
            try { gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(30) : GetGrey(255)); } catch (eBase) {   }
        }
        fw_drawWallpaper(gr, w, h, wallImg);
    });
    if (g_wallRepaintPending) {
        g_wallRepaintPending = false;
        wallScheduleSwitch();
    }
}

window.SetTimeout(arrange, 30);
window.SetTimeout(arrange, 150);

window.SetTimeout(function () {
    var readyOn = null;
    try { readyOn = fwSeedShared(); } catch (e) { readyOn = null; }
    if (typeof readyOn !== 'boolean') {
        try { readyOn = fw_sharedState(true); } catch (e2) { readyOn = null; }
    }
    if (typeof readyOn === 'boolean') {
        try { fw_notify("fullscreenWallpaper", readyOn); } catch (eN) {   }
    }
    try { if (fw_sharedOn()) wallQueue(0); } catch (eF) {   }
}, 300);

var g_layoutPollN = 0;
window.SetInterval(function () {
    try { if ((++g_layoutPollN % 8) === 0) g_settingIndex = null; arrange(); } catch (e) {   }
    try { if (!wallImg && !wallTimer && !wallTimer2 && fw_sharedOn() && !wallAccentStyle()) wallQueue(0); } catch (eF) {   }
}, 4000);

try { utils.WriteTextFile(VIDEO_FS_REQ, '0'); } catch (eVR0) {   }

var g_videoPanelCache = { at: 0, on: false };
function videoPanelOn() {
    var now = Date.now();
    if (now - g_videoPanelCache.at < 4000) return g_videoPanelCache.on;
    var on = false;
    try { on = !!getPanel('video'); } catch (eVP) { on = false; }
    g_videoPanelCache.at = now;
    g_videoPanelCache.on = on;
    return on;
}

function videoFsApply() {
    if (!videoPanelOn()) return;           
    var want = false;
    try { want = String(utils.ReadTextFile(VIDEO_FS_REQ) || '').replace(/\s+/g, '') === '1'; } catch (eVR) { want = false; }
    if (want === videoFullscreen) return;
    if (want) {
        try { videoFsPrevWinFs = g_uihacks.getFullscreenState(); } catch (eVF0) { videoFsPrevWinFs = false; }
    }
    videoFullscreen = want;
    try { wallGlassAll(false); } catch (eVG) {   }
    try {
        if (typeof g_uihacks !== 'undefined' && g_uihacks) g_uihacks.setFullscreenState(want ? true : !!videoFsPrevWinFs);
        else if (typeof fb !== 'undefined' && fb.Window) fb.Window.Fullscreen = want ? true : !!videoFsPrevWinFs;
    } catch (eVF1) {   }
    if (!want) videoFsPrevWinFs = false;
    try { arrange('force'); } catch (eVL) {   }
}
window.SetInterval(videoFsApply, 500);


var VIDEO_FRAME_SIG = fb.ProfilePath + 'webview-ui\\Eole\\.Eole_frame';
var VIDEO_FRAME_IMG = fb.ProfilePath + 'webview-ui\\Eole\\Eole-frame\\current.jpg';
var VIDEO_COVER_DIR = fb.ProfilePath + 'webview-ui\\Eole\\video-covers\\';
function videoFramePathFromRaw(raw) {
    var s = String(raw || '');
    if (/^k/i.test(s)) {
        var rest = s.slice(1);
        var bar = rest.indexOf('|');
        var base = bar >= 0 ? rest.slice(0, bar) : rest;
        if (/^[A-Za-z0-9._-]+\.jpg$/i.test(base)) return VIDEO_COVER_DIR + base;
        return '';
    }
    if (/^f/i.test(s)) return VIDEO_FRAME_IMG;
    return '';
}
function videoFrameCachedPath(npPath) {
    try {
        var p = String(npPath || '');
        if (!p) return '';
        var tries = [];
        if (typeof eoleVideoCoverCachePath === 'function') tries.push(eoleVideoCoverCachePath(p));
        if (typeof eoleVideoCoverLegacyCachePath === 'function') tries.push(eoleVideoCoverLegacyCachePath(p));
        for (var i = 0; i < tries.length; i++) {
            var fp = tries[i];
            if (fp && ((typeof utils !== 'undefined' && utils.IsFile) ? utils.IsFile(fp) : false)) return fp;
        }
    } catch (eCached) {   }
    return '';
}
var VIDEO_MV_META = fb.ProfilePath + 'webview-ui\\Eole\\Eole-mv.json';
var g_vframeSeen = '';
var g_vframeTrackSeen = '';
var g_vframeCoverSig = '';
var g_vmetaActive = false;
var g_vmetaUrl = '';
var g_vmetaSig = '';
var g_vframeWaitNewFrame = false;

function videoFrameMetaRead(npPath) {
    var j = null;
    try {
        var txt = String(utils.ReadTextFile(VIDEO_MV_META) || '').replace(/^\uFEFF/, '');
        if (txt) j = JSON.parse(txt);
    } catch (eVM1) { j = null; }
    if (!j || typeof j !== 'object') return null;
    var url = String(j.url || '').replace(/^\s+|\s+$/g, '');
    var title = String(j.title || '').replace(/^\s+|\s+$/g, '');
    var artist = String(j.artist || '').replace(/^\s+|\s+$/g, '');
    if (!url || (!title && !artist)) return null;
    if (!npPath || url.toLowerCase() !== String(npPath).replace(/^\s+|\s+$/g, '').toLowerCase()) return null;
    return { url: url, title: title.substring(0, 400), artist: artist.substring(0, 300), ts: Number(j.ts) || 0 };
}

function videoFrameBroadcastCover(npPath, meta, framePath) {
    if (!npPath) return;
    var payload = {
        path: framePath || VIDEO_FRAME_IMG, how: 'video_frame', url: npPath,
        title: meta ? meta.title : '', artist: meta ? meta.artist : ''
    };
    try { fw_notify('lx_cover_ready', payload); } catch (eVC1) {   }
    try { fw_notify('lx_cover_path', payload); } catch (eVC2) {   }
}

function videoFrameBroadcastMeta(npPath, meta, framePath) {
    if (!npPath || !meta) return;
    var info = {
        url: npPath, artist: meta.artist, title: meta.title,
        album: '', cover: framePath || VIDEO_FRAME_IMG, ts: meta.ts || (new Date()).getTime()
    };
    g_vmetaActive = true;
    g_vmetaUrl = String(npPath);
    g_vmetaSig = meta.url + '|' + meta.title + '|' + meta.artist + '|' + (meta.ts || 0);
    try { fw_notify('lx_now_json', JSON.stringify(info)); } catch (eVM2) {   }
}

function videoFrameClearMeta() {
    g_vmetaSig = '';
    if (!g_vmetaActive) return;
    var mu = String(g_vmetaUrl || '').toLowerCase();
    g_vmetaActive = false;
    g_vmetaUrl = '';
    var curPath = '', playing = false;
    try { playing = !!fb.IsPlaying; } catch (eVM4) { playing = false; }
    try { var h = playing ? fb.GetNowPlaying() : null; curPath = h ? String(h.Path || '').toLowerCase() : ''; } catch (eVM5) { curPath = ''; }
    if (curPath && mu && curPath !== mu && /\/lx\/play\//i.test(curPath)) return;
    try { fw_notify('lx_now_clear', true); } catch (eVM6) {   }
}

function videoFrameApply() {
    if (!videoPanelOn()) return;           
    var raw = '';
    try { raw = String(utils.ReadTextFile(VIDEO_FRAME_SIG) || '').replace(/\s+/g, ''); } catch (eVFA) { raw = ''; }
    var np = null, npPath = '', isVid = false;
    try { np = fb.GetNowPlaying(); npPath = np ? String(np.Path || '') : ''; } catch (eVFNP) { np = null; npPath = ''; }
    try { if (np && typeof fw_isVideoTrack === 'function') isVid = !!fw_isVideoTrack(np); } catch (eVFVID) { isVid = false; }
    var rawChanged = !!(raw && raw !== g_vframeSeen);
    var trackChanged = !!(npPath && npPath !== g_vframeTrackSeen);
    var cachedFrame = (isVid && npPath) ? videoFrameCachedPath(npPath) : '';
    if (trackChanged) {
        g_vframeTrackSeen = npPath;
        g_vframeCoverSig = '';
        /* 命中 video-covers 缓存封面时直接使用，不再等视频页写帧信号；否则等新信号/CDN 帧 */
        g_vframeWaitNewFrame = !cachedFrame && !rawChanged;
    } else if (rawChanged) {
        g_vframeWaitNewFrame = false;
    }
    if ((raw && raw !== g_vframeSeen) || trackChanged) {
        if (raw) g_vframeSeen = raw;
        try { fw_artInvalidate(); } catch (eVF1) {   }
        try { if (typeof fw_accentInvalidate === 'function') fw_accentInvalidate(); } catch (eVF3) {   }
        try { if (typeof fw_accentBroadcast === 'function') fw_accentBroadcast(60); } catch (eVF4) {   }
        try { wallQueue(0); } catch (eVF2) {   }
    }
    var framePath = cachedFrame || videoFramePathFromRaw(raw);
    if (isVid && npPath) {
        var meta = videoFrameMetaRead(npPath);
        var msig = meta ? (meta.url + '|' + meta.title + '|' + meta.artist + '|' + meta.ts) : '';
        /* 歌名/歌手通知不依赖帧文件是否已写好，切歌后立即广播或清理上一首的旧元数据 */
        if (meta) {
            if (msig !== g_vmetaSig || !g_vmetaActive) videoFrameBroadcastMeta(npPath, meta, framePath);
        } else {
            videoFrameClearMeta();
        }
        if (!g_vframeWaitNewFrame && framePath) {
            var frameKey = cachedFrame ? ('k:' + cachedFrame) : raw;
            var csig = frameKey + '|' + npPath + '|' + msig;
            if (csig !== g_vframeCoverSig) {
                g_vframeCoverSig = csig;
                videoFrameBroadcastCover(npPath, meta, framePath);
            }
        }
    } else {
        g_vframeWaitNewFrame = false;
        if (g_vframeCoverSig || g_vmetaActive) {
            g_vframeCoverSig = '';
            videoFrameClearMeta();
        }
    }
}
window.SetInterval(videoFrameApply, 200);

var VIDEO_THEME_FILE = fb.ProfilePath + 'webview-ui\\Eole\\Eole-theme.json';
var g_vthemeSig = '';
function videoThemeApply() {
    if (!videoPanelOn()) return;
    var factor = 1;
    try {
        if (typeof layoutScaleFactor === 'function') factor = Number(layoutScaleFactor()) || 1;
        else if (typeof eoleFactor === 'function') factor = Number(eoleFactor()) || 1;
    } catch (eVT1) { factor = 1; }
    if (!(factor > 0)) factor = 1;
    var vs = { dark: 0, fontAdj: 0, blur: 20, sat: 55, mask: 180, accent: '' };
    try { if (typeof fw_videoThemeSnapshot === 'function') vs = fw_videoThemeSnapshot(); } catch (eVT0) {   }
    var np = { title: '', artist: '', album: '', path: '', stream: 0, key: '' };
    try { if (typeof fw_nowPlayingInfo === 'function') np = fw_nowPlayingInfo(); } catch (eVT9) {   }
    var sig = vs.dark + '|' + factor + '|' + vs.fontAdj + '|' + vs.blur + '|' + vs.sat + '|' + vs.mask + '|' + vs.accent + '|' + np.key;
    if (sig === g_vthemeSig) return;
    g_vthemeSig = sig;
    try {
        utils.WriteTextFile(VIDEO_THEME_FILE, JSON.stringify({
            dark: vs.dark, factor: factor, fontAdj: vs.fontAdj,
            blur: vs.blur, sat: vs.sat, mask: vs.mask, accent: vs.accent,
            npTitle: np.title, npArtist: np.artist, npAlbum: np.album,
            npPath: np.path, npStream: np.stream, npKey: np.key
        }));
    } catch (eVT7) {   }
}
window.SetTimeout(videoThemeApply, 300);
window.SetInterval(videoThemeApply, 500);

/* 视频页 Ctrl+滚轮：WebView2 进不了 JSplitter 的 NotifyOthers，用标记文件请求全局字体步进 */
var VIDEO_FONT_ZOOM_REQ = fb.ProfilePath + 'webview-ui\\Eole\\.Eole_font_zoom';
var g_vfontZoomSeen = '';
try { g_vfontZoomSeen = String(utils.ReadTextFile(VIDEO_FONT_ZOOM_REQ) || '').replace(/\s+/g, ''); } catch (eVFZ0) { g_vfontZoomSeen = ''; }
function videoFontZoomApply() {
    if (!videoPanelOn()) return;
    var raw = '';
    try { raw = String(utils.ReadTextFile(VIDEO_FONT_ZOOM_REQ) || '').replace(/\s+/g, ''); } catch (eVFZ1) { raw = ''; }
    if (!raw || raw === g_vfontZoomSeen) return;
    g_vfontZoomSeen = raw;
    var dir = raw.charAt(0) === '-' ? -1 : 1;
    try {
        if (typeof tsFontStepGlobal === 'function') tsFontStepGlobal(dir);
    } catch (eVFZ6) {   }
    try { videoThemeApply(); } catch (eVFZ7) {   }
}
window.SetInterval(videoFontZoomApply, 120);
