window.DefinePanel('Eole layout', {author: 'Eole contributors / local adaptation'});

try { window.EraseOnRepaint = false; } catch (eEO) { /* 静默忽略 */ }

try {
    include(fb.ProfilePath + 'Eole\\js\\theme_common.js');
} catch (e) { /* 静默忽略 */ }

function getPanel(names) {
    if (typeof names === 'string') names = [names];
    for (var i = 0; i < names.length; ++i) {
        try {
            var p = window.GetPanel(names[i]);
            if (p) return p;
        } catch (e) { /* 静默忽略 */ }
    }
    var n = 0;
    try { n = window.GetPanelCount(); } catch (eScan) { return null; }
    for (var k = 0; k < n; ++k) {
        var q = null;
        try { q = window.GetPanelByIndex(k); } catch (eK) { continue; }
        if (!q) continue;
        var t = '', nm = '';
        try { t = String(q.Text === undefined ? '' : q.Text).replace(/^\s+|\s+$/g, ''); } catch (eT) { /* 静默忽略 */ }
        try { nm = String(q.Name === undefined ? '' : q.Name).replace(/^\s+|\s+$/g, ''); } catch (eN) { /* 静默忽略 */ }
        for (var j = 0; j < names.length; ++j) {
            var want = String(names[j]).toLowerCase();
            if (t.toLowerCase() === want || nm.toLowerCase() === want) return q;
        }
    }
    return null;
}

var previousLayout = "";

// 缩放因子：本面板上下文不包含 pss_switch.js（EoleScaling 未定义），
// 因此这里自带一份同源解析：优先用 EoleScaling，否则直读 INTERFACESCALING_* 文件名。
var g_layoutScaleFactor = -1;

function layoutScaleModeRaw() {
    var mode = -1;
    try {
        var list = utils.Glob(fb.ProfilePath + 'Eole\\eole-settings\\INTERFACESCALING_*');
        if (list && list.length) {
            for (var i = 0; i < list.length; ++i) {
                var nm = String(list[i]);
                var m = parseInt(nm.substring(nm.length - 1), 10);
                if (m >= 0 && m <= 5) { mode = m; break; }
            }
        }
    } catch (eGM) { mode = -1; }
    return mode;
}

// 自动档：系统 DPI 系数取最接近的 5 档（100/125/150/175/200）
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
        try { arrange('force'); } catch (e1) { /* 静默忽略 */ }
    }, 0);
}


var mdFullscreen = false;

var videoFullscreen = false;
var VIDEO_FS_REQ = fb.ProfilePath + 'Eole\\eole-settings\\.video_fs_request';

var INFO_EXTRA_HEIGHT = 41;
var g_tiSpecReserve = 0;
var g_lyricsSpecH = 0;
var g_lyricsTitleH = -1;

var FINGERPRINT_KEYS = ['MAINPANEL', 'LAYOUT', 'COMPACTTITLEBAR', 'SIDEBARCOLLAPSED', 'SIDEBARWIDEBAR',
    'LIBRARYFILTER', 'LIBRARYFILTERWIDTH',
    'LIBRARYTREE', 'PLAYLISTPANELWIDTH', 'FILTERSPANEL', 'FILTER1', 'FILTER2', 'FILTER3', 'LYRICS',
    'NOWPLAYINGLIB', 'NOWPLAYINGPLAYLIST', 'NOWPLAYINGBIO', 'NOWPLAYINGLXBOX', 'RIGHTPLAYLISTWIDTH',
    'COVERPANELBIG', 'COVERPANELMINI', 'MINICONTROLBAR', 'SHOWTRACKINFOBIG', 'SHOWTRACKINFOSMALL',
    'TRACKINFOSLIB', 'TRACKINFOSPLAYLIST', 'TRACKINFOSBIO', 'TRACKINFOSLXBOX', 'TRACKINFOSMDROP',
    'NOWPLAYINGMDROP', 'TRACKINFOSTEXT', 'NOWPLAYINGMPV', 'TRACKINFOSMPV',
    'NOWPLAYINGTHEME', 'TRACKINFOSTHEME'];

// 右栏播放列表的默认开关：与 eole-settings 现存配置一致，其余主面板默认开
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
        } catch (eMS0) { /* 静默忽略 */ }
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
    } catch (eMS) { /* 静默忽略 */ }
}

function snapshot() {
    var map = refreshSettingIndex();
    if (!map) return null;
    var out = [];
    for (var k = 0; k < FINGERPRINT_KEYS.length; ++k) {
        var v = map[FINGERPRINT_KEYS[k]];
        out.push(v === undefined ? '' : v);
    }
    return out.join(',');
}


function arrange(arg) {
    var plan = [];
    var w = window.Width, h = window.Height;
    if (w < 1 || h < 1) return;

    var slotByKey = {};
    var slotCount = 0;
    try { slotCount = window.GetPanelCount(); } catch (eSL0) { slotCount = 0; }
    g_slotKeys = [];
    for (var si = 0; si < slotCount; ++si) {
        var sq = null;
        try { sq = window.GetPanelByIndex(si); } catch (eSL1) { continue; }
        if (!sq) continue;
        var stxRaw = '', snmRaw = '';
        try { stxRaw = String(sq.Text === undefined ? '' : sq.Text).replace(/^\s+|\s+$/g, ''); } catch (eSL2) { /* 静默忽略 */ }
        try { snmRaw = String(sq.Name === undefined ? '' : sq.Name).replace(/^\s+|\s+$/g, ''); } catch (eSL3) { /* 静默忽略 */ }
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

    if (!(g_lyricsSpecH > 0)) g_lyricsSpecH = readLyricsSpecH();
    if (g_lyricsTitleH < 0) g_lyricsTitleH = readLyricsTitleH();

    var fp = snapshot();
    if (fp !== null) {
        var layoutKey = w + ":" + h + ":" + fp + ":" + railExpandedWNow() + ":" + g_tiSpecReserve + ":" + g_lyricsSpecH + ":" + g_lyricsTitleH;
        if (arg !== 'force' && layoutKey === previousLayout) return;
        previousLayout = layoutKey;
    }

    var mode = eoleSetting('MAINPANEL', 0), mini = eoleSetting('LAYOUT', 0);
    var compact = eoleSetting('COMPACTTITLEBAR', 3);
    applyWindowMinSize(!!mini);
    var railPanel = getPanel('Sidebar');
    var railOn = !mini && compact === 3 && !!railPanel;
    var bottom = esPx(mini ? (eoleSetting('SHOWTRACKINFOSMALL', 0) ? 51 : 43) :
        !eoleSetting('MINICONTROLBAR', 1) ? 72 : eoleSetting('SHOWTRACKINFOBIG', 0) ? 54 : 47);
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
        Math.min(eoleSetting('RIGHTPLAYLISTWIDTH', 210), Math.floor(w * 0.4)) : 0;
    var mainWidth = w - right - railW;

    var panelCount = 0;
    try { panelCount = window.GetPanelCount(); } catch (e) { panelCount = 0; }

    // 只在状态从“显示”变为“隐藏”时才动窗口，避免每次 arrange 重复 Show(false)
    function hideIdx(i) {
        var key = g_slotKeys[i] || ("#" + i);
        var st = g_panelState[key] || (g_panelState[key] = {});
        if (st.on !== false) {
            var p = null;
            try { p = window.GetPanelByIndex(i); } catch (eH0) { p = null; }
            if (p) { try { p.Show(false); } catch (eH1) { /* 静默忽略 */ } }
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
            if (panel('video', 0, 0, w, h, true)) { applyPlan(); return; }
            videoFullscreen = false;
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

    function applyPlan() {
        var n = 0;
        try { n = window.GetPanelCount(); } catch (e0) { n = 0; }
        for (var i = 0; i < n; ++i) {
            var keyI = g_slotKeys[i] || ("#" + i);
            var hit = false;
            for (var j = 0; j < plan.length; ++j) {
                if (plan[j].key === keyI) { hit = true; break; }
            }
            if (hit) continue;
            var st0 = g_panelState[keyI] || (g_panelState[keyI] = {});
            if (st0.on === false) continue;
            var q = null;
            try { q = window.GetPanelByIndex(i); } catch (e1) { q = null; }
            if (!q) continue;
            try { q.Show(false); } catch (e2) { /* 静默忽略 */ }
            st0.on = false; st0.x = -1; st0.y = -1; st0.w = 0; st0.h = 0;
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
                p.Move(it.x, it.y, it.w, it.h);
                p.Show(true);
                p.Move(it.x, it.y, it.w, it.h);
                cur.x = it.x; cur.y = it.y; cur.w = it.w; cur.h = it.h;
                cur.on = true; cur.opaque = !!it.opaque;
                glassAt(it.key, it.idx, false, it.opaque);
            } catch (e4) { /* 静默忽略 */ }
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
        var on = false;
        try { on = fw_sharedOn(); } catch (eG1) { on = false; }
        if (opaque) on = false;
        var st = g_panelState[key] || (g_panelState[key] = {});
        if (!force && st.glass === on) return;
        st.glass = on;
        try { p.SupportPseudoTransparency = on; } catch (eG2) { /* 静默忽略 */ }
        try { p.EraseBackground = false; } catch (eG4) { /* 静默忽略 */ }
        try { p.ShowCaption = false; } catch (eG3) { /* 静默忽略 */ }
    }

    function glassNowPlayingAt(key, idx, force) {
        if (!key) return;
        var p = null;
        try { p = window.GetPanelByIndex(idx); } catch (eN0) { return; }
        if (!p) return;
        var st = g_panelState[key] || (g_panelState[key] = {});
        st.npp = true;
        var on = false;
        try { on = fw_sharedOn(); } catch (eN1) { on = false; }
        if (on) {
            var circle = true, txt = false;
            try { circle = !!p.GetProperty("显示·圆形模式", true); } catch (eN2) { /* 静默忽略 */ }
            try { txt = !!p.GetProperty("显示曲目信息", false); } catch (eN3) { /* 静默忽略 */ }
            on = (circle || txt);
        }
        if (!force && st.glass === on) return;
        st.glass = on;
        try { p.SupportPseudoTransparency = on; } catch (eN4) { /* 静默忽略 */ }
        try { p.ShowCaption = false; } catch (eN5) { /* 静默忽略 */ }
    }

    panel('CoverPanel', 0, h - bottom, coverWidth, bottom, false);
    panel('Controls', coverWidth, h - bottom, w - coverWidth, bottom);

    if (!mini) {
        if (mode === 0) {
            var left = eoleSetting('LIBRARYFILTER', 1) ? Math.min(eoleSetting('LIBRARYFILTERWIDTH', 180), mainWidth * 0.4) : 0;
            mp(eoleSetting('LIBRARYTREE', 1) ? ['LibraryTree', 'LibraryFilter'] : ['LibraryFilter', 'LibraryTree'],
                0, top, left, bodyHeight);
            mp('GraphicBrowser', left, top, mainWidth - left, bodyHeight);

        } else if (mode === 1) {
            var manager = Math.min(eoleSetting('PLAYLISTPANELWIDTH', 180), mainWidth * 0.35);
            mp('SmoothPlaylistManager', 0, top, manager, bodyHeight);
            var area = mainWidth - manager, filterMode = eoleSetting('FILTERSPANEL', 3);
            var filterHeight = bodyHeight * ([0, .2, .3, .4, .6, 1][filterMode] || 0);
            var enabled = [1, 2, 3].filter(function(n) { return eoleSetting('FILTER' + n, 1); });
            if (enabled.length && filterHeight) enabled.forEach(function(n, i) {
                mp('PlaylistFilter' + n, manager + area * i / enabled.length, top,
                    area / enabled.length, filterHeight);
            });
            var headerHeight = filterMode === 5 ? 0 : 32;
            mp('PlaylistHeader', manager, top + filterHeight, area, headerHeight);
            mp(['BottomPlaylist', 'NowPlayingPlaylist'], manager, top + filterHeight + headerHeight, area,
                bodyHeight - filterHeight - headerHeight);

        } else if (mode === 2) {
            var lyrics = eoleSetting('LYRICS', 5);
            var lyricsWidth = lyrics === 11 ? mainWidth : mainWidth * lyrics / 10;
            if (!getPanel('Lyrics')) lyricsWidth = 0;
            mp('Biography', 0, top, mainWidth - lyricsWidth, bodyHeight);
            if (lyricsWidth > 0) {
                if (g_lyricsTitleH < 0) g_lyricsTitleH = readLyricsTitleH();
                var titleAreaH = Math.round(Number(g_lyricsTitleH));
                if (!isFinite(titleAreaH) || titleAreaH < 0) titleAreaH = 202;
                if (titleAreaH > 300) titleAreaH = 300;
                var wantHeight = Math.max(28, titleAreaH);
                var ratio = wantHeight / 594;
                var lyricsTitleHeight = Math.round(Math.min(wantHeight, Math.max(28, bodyHeight * ratio)));
                var lyricsBodyH = bodyHeight - lyricsTitleHeight;
                var specH = g_lyricsSpecH > 0 ? g_lyricsSpecH : readLyricsSpecH();
                specH = Math.round(Math.max(40, Math.min(240, specH)));
                if (specH > lyricsBodyH - 24) specH = Math.max(0, lyricsBodyH - 24);
                mp('LyricsTitle', mainWidth - lyricsWidth, top, lyricsWidth, lyricsTitleHeight);
                mp('Lyrics', mainWidth - lyricsWidth, top + lyricsTitleHeight, lyricsWidth,
                    lyricsBodyH - specH);
                mp('LyricsSpec', mainWidth - lyricsWidth, top + bodyHeight - specH, lyricsWidth, specH);
            }

        } else if (mode === 4) {
            mp('MilkDrop', 0, top, mainWidth, bodyHeight, true) ||
                mp(['GraphicBrowser', 'BottomPlaylist', 'NowPlayingPlaylist'], 0, top, mainWidth, bodyHeight);

        } else if (mode === 5) {
            var vOn = videoNow();
            mode5Video = vOn;
            if (vOn) {
                var pv = mp('video', 0, top, mainWidth, bodyHeight, true);
                if (pv) hideSlot('Lyrics');
                else mp('Lyrics', 0, top, mainWidth, bodyHeight);
            } else {
                var pl = mp('Lyrics', 0, top, mainWidth, bodyHeight);
                if (pl) hideSlot('video');
                else mp('video', 0, top, mainWidth, bodyHeight, true);
            }

        } else if (mode === 6) {
            mp('ThemeSettings', 0, top, mainWidth, bodyHeight) ||
                (function () {
                    var left = eoleSetting('LIBRARYFILTER', 1) ? Math.min(eoleSetting('LIBRARYFILTERWIDTH', 180), mainWidth * 0.4) : 0;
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

    panel('TitleBar', 0, 0, w, top);
    if (railOn) panel('Sidebar', 0, top, railW, bodyHeight);

    applyPlan();
    if (tp) {
        try {
            var tiSlot = slotOf('TrackInfo');
            glassNowPlayingAt(g_slotKeys[tiSlot] || ("#" + tiSlot), tiSlot, true);
        } catch (eGT) { /* 静默忽略 */ }
    }

    if (railOn) railReportPanels();
    var railStateNow = railOn ? '1' : '0';
    if (railStateNow !== g_railStateSig) {
        g_railStateSig = railStateNow;
        try { window.NotifyOthers('rail_answer', railStateNow); } catch (eRAS) { /* 静默忽略 */ }
    }

    if (!fw_sharedOn()) {
        for (var j = 0; j < panelCount; ++j) {
            var pj = null;
            try { pj = window.GetPanelByIndex(j); } catch (e2) { pj = null; }
            if (!pj) continue;
            var keyJ = g_slotKeys[j] || ("#" + j);
            var stj = g_panelState[keyJ] || (g_panelState[keyJ] = {});
            if (stj.glass !== false) {
                stj.glass = false;
                try { pj.SupportPseudoTransparency = false; } catch (e3) { /* 静默忽略 */ }
            }
        }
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
    try { window.NotifyOthers('rail_panels', sig); } catch (eN) { /* 静默忽略 */ }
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
            try { window.Repaint(); } catch (eR0) { /* 静默忽略 */ }
            try { window.NotifyOthers("fullscreenWallpaperRepaint", true); } catch (eR1) { /* 静默忽略 */ }
            return;
        }
        rsLastW = w; rsLastH = h;
        rsLive = false;
        var recentRestore = (Date.now() - g_lastRestoreAt) < 900;
        try { arrange('force'); } catch (e1) { /* 静默忽略 */ }
        if (!recentRestore) { try { fwApplyCfg(); } catch (e2) { /* 静默忽略 */ } }
        try { wallEnsure(true); } catch (e3) { /* 静默忽略 */ }
        try { window.Repaint(recentRestore); } catch (e4) { /* 静默忽略 */ }
        if (!recentRestore) { try { wallRepaintGlass(); } catch (e5) { /* 静默忽略 */ } }
        try { window.NotifyOthers("fullscreenWallpaperRepaint", true); } catch (e6) { /* 静默忽略 */ }
    }, 260);
}

function on_size() {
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
        try { wallGlassAll(true, true); } catch (eGA) { /* 静默忽略 */ }
        try { arrange('force'); } catch (eAF) { /* 静默忽略 */ }
        if (isFirstRestore) { try { fwApplyCfg(); } catch (eC) { /* 静默忽略 */ } }
        try { wallRepaintGlass(); } catch (eRGx) { /* 静默忽略 */ }
        try { window.Repaint(true); } catch (eR2) { /* 静默忽略 */ }
        try { window.NotifyOthers("fullscreenWallpaperRepaint", true); } catch (eN) { /* 静默忽略 */ }
        scheduleResizeSettle();
        return;
    }
    try { arrange('live'); } catch (e) { /* 静默忽略 */ }
    try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
    scheduleResizeSettle();
}

function on_playback_new_track() {
    try { if (typeof fw_artInvalidate === 'function') fw_artInvalidate(); } catch (eI) { /* 静默忽略 */ }
    try { if (fw_sharedOn() && fw_source() !== 1) wallQueue(120, true); } catch (e) { /* 静默忽略 */ }
    try { mode5Refresh(); } catch (eM5A) { /* 静默忽略 */ }
}
function on_playback_stop() {
    try { if (typeof fw_artInvalidate === 'function') fw_artInvalidate(); } catch (eI) { /* 静默忽略 */ }
    try { if (fw_sharedOn() && fw_source() !== 1) wallQueue(120, true); } catch (e) { /* 静默忽略 */ }
    try { mode5Refresh(); } catch (eM5B) { /* 静默忽略 */ }
}
function on_colours_changed() {
    try {
        if (typeof fw_themeStale === 'function' && fw_themeStale()) fw_clearThemeDark();
    } catch (eS) { /* 静默忽略 */ }
    try { fw_isDark(true); } catch (e0) { /* 静默忽略 */ }
    try { if (fw_sharedOn()) wallQueue(60); } catch (e) { /* 静默忽略 */ }
    try { window.NotifyOthers('eole_theme_dark', 'wall|' + (fw_isDark() ? '1' : '0')); } catch (eB) { /* 静默忽略 */ }
}

function relayoutSoon() {
    window.SetTimeout(function () {
        try { wallGlassAll(false); } catch (eGA) { /* 静默忽略 */ }
        try { arrange(); } catch (eA2) { /* 静默忽略 */ }
    }, 0);
}

function darkApply(area, val) {
	if (area !== 'all' && area !== 'wall') return;
	var dv = val ? 1 : 0;
	var ref = 0;
	try { ref = (typeof fw_bgIsDark === 'function' && fw_bgIsDark()) ? 1 : 0; } catch (eR) { /* 静默忽略 */ }
	try { window.SetProperty(FW_PROP_DARK, dv); } catch (eA) { /* 静默忽略 */ }
	try { window.SetProperty(FW_PROP_DARK_REF, ref); } catch (eB) { /* 静默忽略 */ }
	try { window.SetProperty(FW_PROP_DARK_AT, (new Date()).getTime()); } catch (eAt) { /* 静默忽略 */ }
	try { window.SetProperty("显示·深色布局", dv === 1); } catch (eLay) { /* 静默忽略 */ }
	try { fw_isDark(true); } catch (eC) { /* 静默忽略 */ }
	try { wallQueue(50); } catch (eTQ) { /* 静默忽略 */ }
	try { window.Repaint(); } catch (eTR) { /* 静默忽略 */ }
}

function on_notify_data(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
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
    if (name === 'lyrics_spec_h') {
        var lsh = Math.round(Number(info));
        if (isFinite(lsh)) {
            lsh = Math.max(40, Math.min(240, lsh));
            if (lsh !== g_lyricsSpecH) {
                g_lyricsSpecH = lsh;
                relayoutSoon();
            }
        }
        return;
    }
    if (name === 'lyrics_title_h') {
        var lth = Math.round(Number(info));
        if (isFinite(lth)) {
            lth = Math.max(0, Math.min(300, lth));
            if (lth !== g_lyricsTitleH) {
                g_lyricsTitleH = lth;
                relayoutSoon();
            }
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
    if (name === 'eole_layout') { mdFullscreen = false; relayoutSoon(); return; }
    if (name === 'rail_query') {
        if (g_settingIndex === null) refreshSettingIndex();
        var rqOn = !eoleSetting('LAYOUT', 0) && eoleSetting('COMPACTTITLEBAR', 3) === 3 && !!getPanel('Sidebar');
        g_railStateSig = rqOn ? '1' : '0';
        try { window.NotifyOthers('rail_answer', g_railStateSig); } catch (eRA) { /* 静默忽略 */ }
        try { window.NotifyOthers('rail_panels', railPanelsSig()); } catch (eRP) { /* 静默忽略 */ }
        try { window.NotifyOthers('rail_width_query', true); } catch (eRWQ) { /* 静默忽略 */ }
        return;
    }
    if (name === 'rail_panel_query') {
        var rqHas = false;
        try { rqHas = !!getPanel('Sidebar'); } catch (eRQP) { rqHas = false; }
        try { window.NotifyOthers('rail_panel_answer', rqHas ? '1' : '0'); } catch (eRQA) { /* 静默忽略 */ }
        return;
    }
    if (name === 'milkdrop_fullscreen') {
        mdFullscreen = (info === true || Number(info) === 1);
        window.SetTimeout(function () {
            try { wallGlassAll(false); } catch (eGA) { /* 静默忽略 */ }
            try { arrange('force'); } catch (eA) { /* 静默忽略 */ }
        }, 0);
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

function wallMakeKey(w, h) {
    var src = fw_pickSource();
    var key = [w, h, fw_isDark() ? 1 : 0, fw_source(), src.path || "-",
        fw_blurValue(), fw_maskAlpha(), fw_quality(),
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

function wallEnsure(force, qOverride) {
    if (!fw_sharedOn()) {
        return null;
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

    if (!force && !low && wallImg && wallKey === (key + "|low")) return wallImg;

    if (!force && !low && !wallImg) {
        var nowMs = (new Date()).getTime();
        if (!wallTimer && !wallTimer2 && (nowMs - wallFailAt) > 1500) wallQueue(0);
        return null;
    }

    if (!force && !low && wallImg) {
        var nowMs2 = (new Date()).getTime();
        if (!wallTimer && !wallTimer2 && (nowMs2 - wallFailAt) > 1500) wallQueue(0);
        return wallImg;
    }

    wallBuilding = true;
    var __wallOld = wallImg;
    try {
        var np = null;
        try { np = fb.GetNowPlaying(); } catch (e) { np = null; }
        var __built = low ? fw_buildWallpaper(w, h, np, qOverride) : fw_buildWallpaper(w, h, np);
        wallImg = __built || __wallOld;
        wallKey = __built ? cacheKey : "";
        
        if (!__built) wallFailAt = (new Date()).getTime();
    } catch (e2) {
        wallImg = __wallOld;
        wallKey = "";
        wallFailAt = (new Date()).getTime();
    } finally {
        wallBuilding = false;
    }
    return wallImg;
}


function wallQueue(ms, soft) {
    if (wallTimer) { clearTimeout(wallTimer); wallTimer = 0; }
    if (wallTimer2) { clearTimeout(wallTimer2); wallTimer2 = 0; }
    wallTimer = setTimeout(function () {
        wallTimer = 0;
        if (rsLive) { wallQueue(200, soft); return; }
        try { fwApplyCfg(); } catch (eA) { /* 静默忽略 */ }
        if (soft) {
            var same = false;
            try { same = wallKeySame(); } catch (eK) { same = false; }
            if (same) {
                try { window.Repaint(); } catch (eR0) { /* 静默忽略 */ }
                
                return;
            }
        }
        try { wallEnsure(true, 0.5); } catch (e1) { /* 静默忽略 */ }
        try { window.Repaint(); } catch (e) { /* 静默忽略 */ }
        try { window.NotifyOthers("fullscreenWallpaperRepaint", true); } catch (eN) { /* 静默忽略 */ }
        wallTimer2 = setTimeout(function () {
            wallTimer2 = 0;
            try { wallEnsure(true); } catch (e2) { /* 静默忽略 */ }
            try { window.Repaint(); } catch (e3) { /* 静默忽略 */ }
            try { wallRepaintGlass(); } catch (e4) { /* 静默忽略 */ }
            try { window.NotifyOthers("fullscreenWallpaperRepaint", true); } catch (e5) { /* 静默忽略 */ }
        }, 300);
    }, ms == null ? 250 : ms);
}

function wallGlassAll(force, noPaint) {
    var hostOn = false;
    try { hostOn = fw_sharedOn(); } catch (e0) { hostOn = false; }
    var n = 0;
    try { n = window.GetPanelCount(); } catch (e1) { n = 0; }
    for (var i = 0; i < n; ++i) {
        var p = null;
        try { p = window.GetPanelByIndex(i); } catch (e2) { p = null; }
        if (!p) continue;
        var key = g_slotKeys[i] || ("#" + i);
        var st = g_panelState[key] || (g_panelState[key] = {});
        var on = hostOn;
        if (st.opaque) on = false;
        if (force) { try { p.EraseBackground = false; } catch (eEB) { /* 静默忽略 */ } }
        if (st.npp && on) {
            var circle = true, txt = false;
            try { circle = !!p.GetProperty("显示·圆形模式", true); } catch (e3) { /* 静默忽略 */ }
            try { txt = !!p.GetProperty("显示曲目信息", false); } catch (e4) { /* 静默忽略 */ }
            on = (circle || txt);
        }
        if (!force && st.glass === on) continue;
        st.glass = on;
        try { p.SupportPseudoTransparency = on; } catch (e5) { /* 静默忽略 */ }
        try { p.ShowCaption = false; } catch (e6) { /* 静默忽略 */ }
        if (!noPaint) { try { p.Repaint(); } catch (e7) { /* 静默忽略 */ } }
    }
}

function wallRepaintGlass() {
    var n = 0;
    try { n = window.GetPanelCount(); } catch (e) { n = 0; }
    var hit = 0;
    for (var i = 0; i < n; ++i) {
        var p = null;
        try { p = window.GetPanelByIndex(i); } catch (e) { p = null; }
        if (!p) continue;
        ++hit;
        try { p.Repaint(); } catch (e3) { /* 静默忽略 */ }
    }
    if (hit) { try { window.Repaint(); } catch (e4) { /* 静默忽略 */ } }
}

function on_paint(gr) {
    g_paintedOnce = true;
    var w = window.Width, h = window.Height;
    if (!fw_sharedOn()) {
        var bg = 0xff1e1e1e;
        try {
            bg = ((window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3)) | 0xff000000;
        } catch (eB) { /* 静默忽略 */ }
        gr.FillSolidRect(0, 0, w, h, bg);
        return;
    }
    gr.SetSmoothingMode(0);
    fw_drawWallpaper(gr, w, h, wallImg);
}

var g_paintedOnce = false;
var g_startupGuardTicks = 0;
function startupGuardTick() {
    var vis = true, min = false, max = false;
    try { vis = (window.IsVisible !== false); } catch (eV) { vis = true; }
    try { min = !!fb.Window.IsMinimized; } catch (eM) { min = false; }
    try { max = !!fb.Window.IsMaximized; } catch (eX) { max = false; }
    if (max) return;                                
    if (vis && g_paintedOnce && !min) return;       
    if (g_startupGuardTicks >= 40) return;          
    g_startupGuardTicks++;
    try { fb.Window.Restore(); } catch (eR) { return; }
    window.SetTimeout(startupGuardTick, 150);
}
try { window.SetTimeout(startupGuardTick, 30); } catch (eGS) { /* 静默忽略 */ }

window.SetTimeout(arrange, 30);
window.SetTimeout(arrange, 150);

window.SetTimeout(function () {
    try { fwSeedShared(); } catch (e) { /* 静默忽略 */ }
    try { if (fw_sharedOn()) wallQueue(0); } catch (eF) { /* 静默忽略 */ }
}, 300);

window.SetInterval(function () {
    try { arrange(); } catch (e) { /* 静默忽略 */ }
    try { if (!wallImg && !wallTimer && !wallTimer2 && fw_sharedOn()) wallQueue(0); } catch (eF) { /* 静默忽略 */ }
}, 4000);

try { utils.WriteTextFile(VIDEO_FS_REQ, '0'); } catch (eVR0) { /* 静默忽略 */ }

function videoFsApply() {
    if (!getPanel('video')) return;           
    var want = false;
    try { want = String(utils.ReadTextFile(VIDEO_FS_REQ) || '').replace(/\s+/g, '') === '1'; } catch (eVR) { want = false; }
    if (want === videoFullscreen) return;
    videoFullscreen = want;
    try { wallGlassAll(false); } catch (eVG) { /* 静默忽略 */ }
    try { arrange('force'); } catch (eVL) { /* 静默忽略 */ }
}
window.SetInterval(videoFsApply, 500);

var VIDEO_FRAME_SIG = fb.ProfilePath + 'webview-ui\\.video_frame';
var g_vframeSeen = '';

function videoFrameApply() {
    if (!getPanel('video')) return;           
    var raw = '';
    try { raw = String(utils.ReadTextFile(VIDEO_FRAME_SIG) || '').replace(/\s+/g, ''); } catch (eVFA) { raw = ''; }
    if (!raw || raw === g_vframeSeen) return;
    g_vframeSeen = raw;
    try { fw_artInvalidate(); } catch (eVF1) { /* 静默忽略 */ }
    try { wallQueue(0); } catch (eVF2) { /* 静默忽略 */ }
}
window.SetInterval(videoFrameApply, 500);

