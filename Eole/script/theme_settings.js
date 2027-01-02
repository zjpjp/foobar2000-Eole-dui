﻿﻿﻿window.DrawMode = 0;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }

if (typeof GetGrey === 'undefined') {
    include(fb.ProfilePath + 'Eole\\script\\theme_common.js');
}
if (typeof panelSetting === 'undefined') {
    include(fb.ProfilePath + 'Eole\\script\\pss_switch.js');
}

try {
    window.DefineScript('ThemeSettings', {
        author: 'Ottodix',
        version: globalProperties.theme_version,
        features: { drag_n_drop: false, grab_focus: true }
    });
} catch (eDefine) {   }
try { window.DlgCode = 0x0004 | 0x0080; } catch (eDlg) {   }

var ww = 0, wh = 0;

var DT_WORDBREAK = (typeof DT_WORDBREAK !== 'undefined') ? DT_WORDBREAK : 0x00000010;
var DT_END_ELLIPSIS = (typeof DT_END_ELLIPSIS !== 'undefined') ? DT_END_ELLIPSIS : 0x00008000;
var DT_NOPREFIX = (typeof DT_NOPREFIX !== 'undefined') ? DT_NOPREFIX : 0x00000800;
var DT_CALCRECT = (typeof DT_CALCRECT !== 'undefined') ? DT_CALCRECT : 0x00000400;
var DT_SINGLELINE = (typeof DT_SINGLELINE !== 'undefined') ? DT_SINGLELINE : 0x00000020;

var colors = {};
var darkcolors = {};
var properties = {
    darklayout: false,
    stick2darklayout: false,
    panelFontAdjustement: 0
};

var TS_PAD = 24;              

var g_ts = {
    scroll: 0,
    contentH: 0,
    hits: [],
    rowHover: '',
    hoverKey: '',
    downRow: '',
    scrollDrag: false,
    sbHot: false,
    sbGrab: 0,
    mouse: { x: -1, y: -1 },
    section: '',
    sections: [],
    tabLayout: null,
    tabLayoutSig: null,
    capImgs: {},
    rows: null,
    liveW: 0,
    liveH: 0,
    liveTimer: 0,
    liveReqAt: 0,
    edit: {
        active: false,
        rowId: '',
        field: '',
        text: '',
        orig: 0,
        fresh: false,
        imeActive: false,
        imeText: '',
        imeCursor: 0,
        imePosKey: '',
        rect: null
    }
};

function tsInt(v, def) {
    var n = parseInt(v);
    return isFinite(n) ? n : def;
}

function tsClamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
}

function tsLiveWinSize() {
    try {
        if (typeof fw_clientSize === 'function') {
            var cs = fw_clientSize();
            if (cs && cs.w > 0 && cs.h > 0) return { w: cs.w, h: cs.h };
        }
    } catch (eLiveC0) {   }
    try {
        var nowReq = Date.now();
        if (!g_ts.liveReqAt || nowReq - g_ts.liveReqAt > 500) {
            g_ts.liveReqAt = nowReq;
            fw_notify('eole_client_size_req', 1);
        }
    } catch (eLiveReq) {   }
    var w = 0, h = 0;
    try {
        w = Math.round(Number(fb.Window.Width) || 0);
        h = Math.round(Number(fb.Window.Height) || 0);
    } catch (eLive0) { w = 0; h = 0; }
    if (w <= 0 || h <= 0) return null;
    return { w: w, h: h };
}

function tsSyncLiveWinSize(silent) {
    var s = tsLiveWinSize();
    if (!s) return false;
    if (g_ts.liveW === s.w && g_ts.liveH === s.h) return false;
    g_ts.liveW = s.w;
    g_ts.liveH = s.h;
    if (!silent) {
        try { window.Repaint(); } catch (eLiveR) {   }
    }
    return true;
}

function tsSyncPanelPct() {
    try {
        var p = (typeof EOL_PCT_PATH !== 'undefined' && EOL_PCT_PATH) ? EOL_PCT_PATH : (SettingsPath + 'panelsize.cfg');
        var raw = utils.ReadTextFile(p);
        if (!raw) return;
        var o = JSON.parse(String(raw).replace(/^\uFEFF/, ''));
        if (!o) return;
        var l = Number(o.l), r = Number(o.r), m = Number(o.m);
        if (!isFinite(l) || !isFinite(r) || !isFinite(m)) return;
        var cur = eolePctRead();
        if (Math.round(cur.l) !== Math.round(l) || Math.round(cur.r) !== Math.round(r) || Math.round(cur.m) !== Math.round(m)) {
            g_eolePct = { l: l, r: r, m: m };
            try { window.Repaint(); } catch (ePctR2) {   }
        }
    } catch (ePctP) {   }
}

function tsStartLiveTimer() {
    if (g_ts.liveTimer) return;
    g_ts.liveTimer = window.SetInterval(function () {
        if (!window.IsVisible) { tsStopLiveTimer(); return; }
        tsSyncLiveWinSize(false);
        tsSyncPanelPct();
    }, 200);
}

function tsStopLiveTimer() {
    if (!g_ts.liveTimer) return;
    try { window.ClearInterval(g_ts.liveTimer); } catch (eLiveC) {   }
    g_ts.liveTimer = 0;
}

function tsEditReset() {
    var ed = g_ts.edit;
    ed.active = false;
    ed.rowId = '';
    ed.field = '';
    ed.text = '';
    ed.orig = 0;
    ed.fresh = false;
    ed.imeActive = false;
    ed.imeText = '';
    ed.imeCursor = 0;
    ed.imePosKey = '';
    ed.rect = null;
}

function tsEditBegin(row, isH, box) {
    if (!row || !box) return;
    var cur = 0;
    try { cur = tsInt(isH ? row.getH() : row.getW(), 0); } catch (eEB0) { cur = 0; }
    var ed = g_ts.edit;
    ed.active = true;
    ed.rowId = row.id;
    ed.field = isH ? 'h' : 'w';
    ed.orig = cur;
    ed.text = cur > 0 ? String(cur) : '';
    ed.fresh = cur > 0;
    ed.imeActive = false;
    ed.imeText = '';
    ed.imeCursor = 0;
    ed.imePosKey = '';
    ed.rect = { x: box.x, y: box.y, w: box.w, h: box.h };
    window.Repaint();
}

function tsEditBeginStep(row, box) {
    if (!row || !box) return;
    var cur = 0;
    try { cur = tsInt(row.get(), 0); } catch (eEBS0) { cur = 0; }
    var ed = g_ts.edit;
    ed.active = true;
    ed.rowId = row.id;
    ed.field = 'v';
    ed.orig = cur;
    ed.text = String(cur);
    ed.fresh = true;
    ed.imeActive = false;
    ed.imeText = '';
    ed.imeCursor = 0;
    ed.imePosKey = '';
    ed.rect = { x: box.x, y: box.y, w: box.w, h: box.h };
    window.Repaint();
}

function tsEditCommit() {
    var ed = g_ts.edit;
    if (!ed.active) return;
    var row = tsRowById(ed.rowId);
    var field = ed.field;
    var isH = (field === 'h');
    var txt = String(ed.text || '').replace(/[^\d]/g, '');
    if (txt === '') {
        tsEditReset();
        window.Repaint();
        return;
    }
    var nv = tsInt(txt, 0);
    if (field === 'v') {
        if (row) {
            if (row.min !== undefined) nv = Math.max(Number(row.min), nv);
            if (row.max !== undefined) nv = Math.min(Number(row.max), nv);
        }
    } else {
        if (nv < 0) nv = 0;
        if (nv > 7680) nv = 7680;
    }
    var orig = ed.orig;
    tsEditReset();
    if (nv === orig) {
        window.Repaint();
        return;
    }
    if (row) {
        try {
            if (field === 'v') row.set(nv);
            else if (isH) row.setH(nv);
            else row.setW(nv);
        } catch (eEC0) {   }
    }
    window.Repaint();
}

function tsEditCancel() {
    if (!g_ts.edit.active) return;
    tsEditReset();
    window.Repaint();
}

function tsEditSyncIme(active, x, y) {
    var ed = g_ts.edit;
    var key = active ? (Math.round(x) + ',' + Math.round(y)) : 'off';
    if (ed.imePosKey === key) return;
    ed.imePosKey = key;
    if (active) {
        try { window.SetImePosition(Math.round(x), Math.round(y)); } catch (eIP0) {   }
    }
}

function tsDrawSizeField(gr, box, val, label, editing, c) {
    var hover = tsMouseIn(box.x, box.y, box.w, box.h);
    gr.FillSolidRect(box.x, box.y, box.w, box.h, (editing || hover) ? c.ctrlBgHover : c.ctrlBg);
    if (!editing) {
        tsText(gr, val > 0 ? val + ' px' : label, tsFont('min1'), val > 0 ? c.value : c.sub,
            box.x, box.y, box.w, box.h, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        return;
    }
    try { gr.DrawRect(box.x, box.y, box.w, box.h, 1, c.accent); } catch (eDSF0) {   }
    var ed = g_ts.edit;
    var f = tsFont('min1');
    var pad = 6;
    var tx = box.x + pad;
    var tw = Math.max(1, box.w - pad * 2);
    var committedW = 0;
    try { committedW = gr.CalcTextWidth(ed.text || '', f, true); } catch (eDSF1) { committedW = 0; }
    var caretX = tx + committedW;
    if (!ed.text && !ed.imeText) {
        tsText(gr, label, f, c.sub, box.x, box.y, box.w, box.h, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
    } else {
        if (ed.text) {
            tsText(gr, ed.text, f, c.value, tx, box.y, tw, box.h, DT_LEFT | DT_VCENTER | DT_NOPREFIX);
        }
        if (ed.imeActive && ed.imeText) {
            var imeX = tx + committedW;
            var rem = Math.max(0, box.x + box.w - pad - imeX);
            tsText(gr, ed.imeText, f, c.accent, imeX, box.y, rem, box.h, DT_LEFT | DT_VCENTER | DT_NOPREFIX);
            var imeW = 0;
            try { imeW = gr.CalcTextWidth(ed.imeText, f, true); } catch (eDSF2) { imeW = 0; }
            if (imeW > 0) {
                gr.FillSolidRect(imeX, box.y + box.h - 6, Math.min(imeW, rem), 2, c.accent);
            }
            var before = String(ed.imeText).slice(0, ed.imeCursor || 0);
            var bw = 0;
            try { bw = gr.CalcTextWidth(before, f, true); } catch (eDSF3) { bw = 0; }
            caretX = imeX + bw;
        }
    }
    if (caretX > box.x + box.w - pad) caretX = box.x + box.w - pad;
    gr.FillSolidRect(caretX, box.y + 6, 1, Math.max(1, box.h - 12), ed.imeActive ? c.accent : c.value);
    tsEditSyncIme(true, caretX, box.y + box.h);
}

var TS_PROP_ROWH  = '设置·行高';
var TS_BASE_ROWH  = 48;       

function tsPropInt(name, def, lo, hi) {
    var n = def;
    try { n = tsInt(window.GetProperty(name, def), def); } catch (e) { n = def; }
    return tsClamp(n, lo, hi);
}
function tsFontDelta() { return 0; }
function tsRowH() {
    var v = tsPropInt(TS_PROP_ROWH, TS_BASE_ROWH, 40, 120);
    var d = 1;
    try { d = (typeof eoleFactor === 'function') ? eoleFactor() : 1; } catch (eTSH) { d = 1; }
    if (!(d > 1)) d = 1;
    return Math.max(1, Math.round(v * d));
}

var TS_PROP_ROWH_ONCE = '设置·行高已归一';
function tsRowHNormalize() {
    var fix = false;
    try { fix = !!window.GetProperty(TS_PROP_ROWH_ONCE, false); } catch (e0) { return; }
    if (fix) return;
    try {
        window.SetProperty(TS_PROP_ROWH, TS_BASE_ROWH);
        window.SetProperty(TS_PROP_ROWH_ONCE, true);
    } catch (e1) { return; }
    tsMdl2Font._f = null;
    g_ts.rows = null;
}
function tsK() { return tsRowH() / TS_BASE_ROWH; }

var TS_MDL2 = 'Segoe Fluent Icons';
function tsFont(kind) {
    var d = tsFontDelta();
    var base = 13;
    try { if (typeof g_fsize === 'number' && isFinite(g_fsize)) base = (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize; } catch (eB0) { base = 13; }
    if (!tsFont._f || tsFont._d !== d || tsFont._b !== base) {
        var fam = 'Microsoft YaHei UI';
        try { if (typeof g_fname === 'string' && g_fname) fam = g_fname; } catch (eF) { fam = 'Microsoft YaHei UI'; }
        var f = null;
        try { f = gdi.Font(fam, Math.max(9, base + d), 0); } catch (e3) { f = null; }
        if (!f) { try { f = g_font.normal; } catch (e4) { f = null; } }
        tsFont._f = f;
        tsFont._d = d;
        tsFont._b = base;
    }
    return tsFont._f;
}

function tsHeadingFont() {
    var sz = Math.max(9, Math.round(tsFontPx() + 2));
    var fam = 'Microsoft YaHei UI';
    try { if (typeof g_fname === 'string' && g_fname) fam = g_fname; } catch (eHF) { fam = 'Microsoft YaHei UI'; }
    if (!tsHeadingFont._f || tsHeadingFont._s !== sz || tsHeadingFont._m !== fam) {
        try { tsHeadingFont._f = gdi.Font(fam, sz, 0); } catch (eHF2) { tsHeadingFont._f = null; }
        tsHeadingFont._s = sz;
        tsHeadingFont._m = fam;
    }
    return tsHeadingFont._f || tsFont('normal');
}

function tsMdl2Font() {
    var gs = Math.max(1, Math.round(36 * tsK()));
    if (!tsMdl2Font._f || tsMdl2Font._s !== gs) {
        try { tsMdl2Font._f = gdi.Font(TS_MDL2, gs); } catch (e) { tsMdl2Font._f = null; }
        tsMdl2Font._s = gs;
    }
    return tsMdl2Font._f;
}

function tsMdl2Icon(px) {
    px = Math.max(9, Math.round(px));
    if (!tsMdl2Icon._f || tsMdl2Icon._s !== px) {
        try { tsMdl2Icon._f = gdi.Font(TS_MDL2, px); } catch (e) { tsMdl2Icon._f = null; }
        tsMdl2Icon._s = px;
    }
    return tsMdl2Icon._f;
}

function tsText(gr, text, font, color, x, y, w, h, flags) {
    if (!font) return;
    if (!(flags & DT_WORDBREAK)) flags |= DT_SINGLELINE;
    try {
        gr.DrawText(String(text), font, color, Math.round(x), Math.round(y),
            Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), flags);
    } catch (e) {   }
}

function tsMouseIn(x, y, w, h) {
    var m = g_ts.mouse;
    return (m.x >= x && m.x < x + w && m.y >= y && m.y < y + h);
}

function tsTextW(gr, text, font) {
    try {
        var w = gr.CalcTextWidth(String(text), font);
        if (w > 0) return w;
    } catch (e) {   }
    return String(text).length * 7;
}

function tsIsDark() {
    var vis = false;
    try { vis = (typeof darklxbox_state !== 'undefined') && darklxbox_state.isActive(); } catch (e) { vis = false; }
    var cm = tsInt(globalProperties.colorsMainPanel, 0);
    return vis || (cm !== 0 && cm !== 1 && cm !== 2);
}

var tsDarkTxtCache = null;
function tsDarkTxt() {
    if (tsDarkTxtCache) return tsDarkTxtCache;
    try {
        if (typeof get_colors_global === 'function') get_colors_global(tsIsDark());
        if (typeof darkcolors !== 'undefined' && darkcolors &&
            typeof darkcolors.normal_txt === 'number' && darkcolors.normal_txt) {
            tsDarkTxtCache = darkcolors.normal_txt;
        }
    } catch (e) {   }
    if (!tsDarkTxtCache) tsDarkTxtCache = GetGrey(200);
    return tsDarkTxtCache;
}

function tsColors() {
    var duiBg = null, duiNav = null;
    try {
        if (typeof get_colors_global === 'function' && (!colors || colors.normal_bg === undefined || colors.normal_bg === null)) get_colors_global(tsIsDark());
        var fwOff = false;
        try { fwOff = (typeof fw_sharedOn === 'function' && !fw_sharedOn()); } catch (eFO) { fwOff = false; }
        if (fwOff && colors && colors.normal_bg !== undefined && colors.normal_bg !== null) {
            duiBg = colors.normal_bg;
            duiNav = (colors.lightgrey_bg !== undefined && colors.lightgrey_bg !== null) ? colors.lightgrey_bg : colors.normal_bg;
        }
    } catch (eTDui) { duiBg = null; duiNav = null; }
    if (tsIsDark()) {
        return {
            bg: (duiBg !== null) ? duiBg : 0xff1a1a1a,
            nav: (duiNav !== null) ? duiNav : 0xff141414,
            rowHover: GetGrey(255, 12),
            rowHover2: GetGrey(255, 8),
            rowLine: GetGrey(255, 16),
            text: tsDarkTxt(),
            sub: GetGrey(150),
            sub2: GetGrey(110),
            value: GetGrey(178),
            accent: RGB(15, 177, 255),
            accentText: GetGrey(255),
            ctrlBg: GetGrey(255, 14),
            ctrlBgHover: GetGrey(255, 30),
            ctrlBorder: GetGrey(255, 40),
            pillBg: GetGrey(255, 45),
            on: RGB(15, 177, 255),
            knob: GetGrey(255)
        };
    }
    return {
        bg: (duiBg !== null) ? duiBg : GetGrey(250),
        nav: (duiNav !== null) ? duiNav : GetGrey(240),
        rowHover: GetGrey(0, 10),
        rowHover2: GetGrey(0, 6),
        rowLine: GetGrey(0, 18),
        text: GetGrey(25),
        sub: GetGrey(115),
        sub2: GetGrey(150),
        value: GetGrey(70),
        accent: RGB(0, 130, 210),
        accentText: GetGrey(255),
        ctrlBg: GetGrey(0, 10),
        ctrlBgHover: GetGrey(0, 24),
        ctrlBorder: GetGrey(0, 40),
        pillBg: GetGrey(0, 35),
        on: RGB(0, 130, 210),
        knob: GetGrey(255)
    };
}

function tsCfgPath() {
    return SettingsPath + 'theme.cfg';
}

function tsLoadCfg() {
    try {
        var t = utils.ReadTextFile(tsCfgPath());
        if (t) {
            var o = JSON.parse(String(t).replace(/^\uFEFF/, ''));
            if (o && typeof o.section === 'string' && o.section) {
                g_ts.section = o.section;
            }
        }
    } catch (e) {   }
}

function tsSaveCfg() {
    try {
        var data = {};
        try {
            var raw = String(utils.ReadTextFile(tsCfgPath()) || '').replace(/^\uFEFF/, '');
            if (raw && raw.replace(/\s+/g, '')) {
                var parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') data = parsed;
            }
        } catch (eRead) { data = {}; }
        data.section = g_ts.section;
        var body = JSON.stringify(data);
        if (typeof writeCfgAtomic === 'function') writeCfgAtomic(tsCfgPath(), body);
        else utils.WriteTextFile(tsCfgPath(), body);
    } catch (e) {   }
}

function tsRun(cmd) {
    try {
        var sh = new ActiveXObject('WScript.Shell');
        sh.Run(cmd);
        return true;
    } catch (e) {   }
    try { utils.Run(cmd); return true; } catch (e2) {   }
    return false;
}

function tsOpenFolder(path) {
    if (!path) return;
    tsRun('explorer.exe "' + String(path) + '"');
}

function tsSetDiskCache(v) {
    globalProperties.enableDiskCache = !!v;
    window.SetProperty('封面·磁盘缓存', globalProperties.enableDiskCache);
    try { fw_notify('DiskCacheState', globalProperties.enableDiskCache); } catch (e) {   }
    window.Repaint();
}

function tsSetDeleteCache(v) {
    globalProperties.deleteDiskCache = !!v;
    window.SetProperty('封面·下次启动时删除缓存', globalProperties.deleteDiskCache);
    try { fw_notify('DeleteCacheState', globalProperties.deleteDiskCache); } catch (eDC) {   }
    window.Repaint();
}

function tsFwApply() {
    try { fw_cfgWrite(); } catch (e0) {   }
    try { fw_publish(); } catch (eP) {   }       
    try { fw_broadcast(fw_enabled()); } catch (eB) {   }
    try { fw_notify('fullscreenWallpaperRefit', true); } catch (e1) {   }
    try { fw_setOn(fw_enabled()); } catch (e2) {   }
    window.Repaint();
}

function tsSetWallEnabled(v) {
    try { fw_broadcast(!!v); } catch (e) {   }
    tsFwApply();
}

function tsSetWallSource(v) {
    try { window.SetProperty(FW_PROP_SOURCE, tsInt(v, 0)); } catch (e) {   }
    tsFwApply();
}

function tsWallPickImage() {
    var cur = '';
    try { cur = String(fw_imagePath() || ''); } catch (e0) { cur = ''; }
    var inp = null;
    try {
        inp = utils.InputBox(window.ID,
            '粘贴图片完整路径（jpg / png / bmp / gif / webp 均可）。\n\n' +
            '支持三种写法：\n' +
            '  绝对路径      C:\\Pictures\\wall.jpg\n' +
            '  带变量        %profile%\\Eole\\image\\wall.jpg\n' +
            '  相对 profile  Eole\\image\\wall.jpg',
            '全屏壁纸图片', cur, true);
    } catch (e1) { inp = null; }
    if (inp === null || inp === undefined) return;
    var p = String(inp).replace(/^\s+|\s+$/g, '').replace(/^"|"$/g, '');
    if (p === cur) return;
    if (!p) { try { fw_setImagePath(''); } catch (e2) {   } tsFwApply(); return; }
    var abs = '';
    try { abs = fw_absImagePath(p); } catch (e3) { abs = ''; }
    if (!abs) {
        fb.ShowPopupMessage('找不到这个图片文件：\n' + p +
            '\n\n可以填绝对路径，或用 %profile%\\ 开头的路径。', '全屏壁纸');
        return;
    }
    try { fw_setImagePath(abs); } catch (e4) {   }
    try { if (fw_source() === 0) window.SetProperty(FW_PROP_SOURCE, 1); } catch (e5) {   }
    tsFwApply();
}

function tsWallPresetMenu(x, y) {
    var presets = [];
    try { presets = fw_presetFiles() || []; } catch (e0) { presets = []; }
    if (!presets.length) {
        fb.ShowPopupMessage('image 里还没有图片。\n\n把图片放进去之后再来这里选。',
            '预置背景');
        return;
    }
    var menu = window.CreatePopupMenu();
    var curLow = '';
    try { curLow = String(fw_imagePath() || '').toLowerCase(); } catch (e1) {   }
    var paths = [];
    var count = 0;
    for (var i = 0; i < presets.length && count < 60; ++i) {
        if (!presets[i] || !presets[i].path) continue;
        menu.AppendMenuItem(MF_STRING, 2000 + count, presets[i].name || presets[i].path);
        if (String(presets[i].path).toLowerCase() === curLow) menu.CheckMenuItem(2000 + count, true);
        paths.push(presets[i].path);
        count++;
    }
    if (presets.length > count) {
        menu.AppendMenuItem(MF_GRAYED, 0, '（还有 ' + (presets.length - count) + ' 张未列出）');
    }
    var idx = menu.TrackPopupMenu(x, y, 0x0020);
    menu = null;
    if (!(idx >= 2000)) return;
    var pick = paths[idx - 2000];
    if (!pick) return;
    try { fw_setImagePath(pick); } catch (e2) {   }
    try { if (fw_source() === 0) window.SetProperty(FW_PROP_SOURCE, 1); } catch (e3) {   }
    tsFwApply();
}

function tsHeading(text, h, noFold, id) {
    return { kind: 'heading', text: text, h: h || tsRowH(), fold: (noFold ? false : true), id: id || '' };
}

var TS_PROP_FONT_MODE = '全局·字体样式';
var TS_PROP_FONT_NAME = '全局·字体名称';
function tsFontModeGet() {
	try {
		var st = (typeof tsReadFontState === 'function') ? tsReadFontState() : null;
		if (st && st.mode >= 0) return tsClamp(st.mode, 0, 2);
	} catch (eFM1) {   }
	var v = 0;
	try { v = tsInt(window.GetProperty(TS_PROP_FONT_MODE, 0), 0); } catch (eFM0) { v = 0; }
	return tsClamp(v, 0, 2);
}
function tsFamilyOfMode(mode) {
	mode = tsClamp(tsInt(mode, 0), 0, 2);
	if (mode === 2) {
		var st = null;
		try { st = (typeof tsReadFontState === 'function') ? tsReadFontState() : null; } catch (eFN0) { st = null; }
		if (st && st.fam) return st.fam;
		var n = '';
		try { n = String(window.GetProperty(TS_PROP_FONT_NAME, '') || ''); } catch (eFN1) { n = ''; }
		return n || 'Microsoft YaHei UI';
	}
	if (mode === 1) {
		try {
			var f = (window.InstanceType == 0) ? window.GetFontCUI(FontTypeCUI.items) : window.GetFontDUI(FontTypeDUI.playlists);
			if (f) { var nm = String(f.Name || ''); if (nm) return nm; }
		} catch (eFN2) {   }
	}
	return 'Microsoft YaHei UI';
}
function tsFontFamilyNow() {
	return tsFamilyOfMode(tsFontModeGet());
}
function tsFontInfo() {
	var fam = tsFontFamilyNow();
	var ok = false;
	try { ok = utils.CheckFont(fam); } catch (eFO) { ok = false; }
	var mode = tsFontModeGet();
	var src = (mode === 0) ? '默认' : (mode === 1 ? '跟随DUI' : '自定义');
	var size = 13;
	try { if (typeof g_fsize === 'number' && isFinite(g_fsize)) size = g_fsize; } catch (eFZ) {   }
	return fam + '　' + size + ' 号　来源：' + src + (ok ? '' : '（系统里没有该字体，已回退微软雅黑 UI）');
}
function tsSetFontMode(v) {
	v = tsClamp(tsInt(v, 0), 0, 2);
	var cand = '';                        
	if (v === 2) {
		var fam = tsFontFamilyNow();
		var fsz = 13, fst = 0;
		try { if (typeof g_fsize === 'number' && isFinite(g_fsize)) fsz = Math.round((typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize); } catch (eFS0) {   }
		try { if (typeof g_fstyle === 'number' && isFinite(g_fstyle)) fst = g_fstyle; } catch (eFST0) {   }
		var def = null;
		try { def = (window.DrawMode === 1) ? d2d.Font(fam, fsz, fst) : gdi.Font(fam, fsz, fst); } catch (eFD0) { def = null; }
		var picked = null;
		try { picked = utils.FontPicker(def); } catch (eFP0) {
			try { fb.ShowPopupMessage('打开系统字体对话框失败：' + eFP0, '字体样式'); } catch (eFPX) {   }
			return;
		}
		if (!picked || picked === def) return;       
		try { cand = String(picked.Name || ''); } catch (eFP1) { cand = ''; }
		if (!cand) return;
		var ok = false;
		try { ok = utils.CheckFont(cand); } catch (eFP2) { ok = false; }
		if (!ok) {
			try { fb.ShowPopupMessage('系统里找不到字体「' + cand + '」，已放弃。', '字体样式'); } catch (eFP3) {   }
			return;
		}
		try { window.SetProperty(TS_PROP_FONT_NAME, cand); } catch (eFP4) {   }
	}
	try { window.SetProperty(TS_PROP_FONT_MODE, v); } catch (eFP4) {   }
	var famSave = (v === 2) ? cand : tsFamilyOfMode(v);
	try { utils.WriteTextFile(TS_FONT_STATE_PATH, String(v) + '|' + famSave, false); } catch (eFW0) {   }
	try { if (typeof get_font === 'function') get_font(); } catch (eFP5) {   }
	tsFont._f = null;
	tsMdl2Font._f = null;
	g_ts.rows = null;
	try { fw_notify('set_font', globalProperties.fontAdjustement); } catch (eFP6) {   }
	window.Repaint();
}
var TS_SCALING_LABELS = ['跟随系统（ DPI ）', '100%', '110%', '125%', '133%', '150%', '166%', '175%', '200%', '225%', '250%', '300%'];

var g_tsScalingCached = -1;

function tsScalingModeNow() {
	if (g_tsScalingCached >= 0) return g_tsScalingCached;
	var v = 0;
	try {
		if (typeof interface_scaling_mode !== 'undefined' && typeof interface_scaling_mode.getFileValue === 'function') {
			try { interface_scaling_mode.getFileValue(); } catch (eGFV) {   }
		}
		if (typeof EoleScaling !== 'undefined' && EoleScaling && typeof EoleScaling.getMode === 'function') {
			v = EoleScaling.getMode();
		} else if (typeof interface_scaling_mode !== 'undefined') {
			v = interface_scaling_mode.getValue();
		}
	} catch (eSM0) { v = 0; }
	g_tsScalingCached = tsClamp(tsInt(v, 0), 0, 11);
	return g_tsScalingCached;
}

function tsRefreshScalingLocal(v) {
	g_tsScalingCached = tsClamp(tsInt(v, 0), 0, 11);
	try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(g_tsScalingCached); } catch (eScS0) {   }
	try { if (typeof get_font === 'function') get_font(); } catch (eScS1) {   }
	try { tsFont._f = null; } catch (eScS2) {   }
	try { tsMdl2Font._f = null; } catch (eScS3) {   }
	try { g_ts.rows = null; } catch (eScS5) {   }
	try { window.Repaint(); } catch (eScS6) {   }
}
function tsScalingModeSet(i) {
	var v = tsClamp(tsInt(i, 0), 0, 11);
	if (v === tsScalingModeNow()) return;
	var ok = false;
	try {
		if (typeof EoleScaling !== 'undefined' && EoleScaling && typeof EoleScaling.setMode === 'function') {
			EoleScaling.setMode(v);
			ok = true;
		}
	} catch (eSM1) { ok = false; }
	if (!ok) {
		try {
			interface_scaling_mode.getFileValue();
			interface_scaling_mode.setValue(v, false);
		} catch (eSM2) {   }
	}
	tsRefreshScalingLocal(v);
}

function tsRows() {
    if (g_ts.rows) return g_ts.rows;
    var R = [];

    {
        R.push(tsHeading('壁纸与外观', 0, false, 'appearance'));
        R.push({
            id: 'wallon', label: '启用全屏壁纸', desc: '整窗背景使用壁纸（主菜单「全屏壁纸」的开关）',
            kind: 'toggle',
            get: function () {
                var on = false;
                try { on = !!fw_enabled(); } catch (e0) { on = false; }
                return on ? 1 : 0;
            },
            set: function (v) { tsSetWallEnabled(v); }
        });
        R.push({
            id: 'wallstyle', label: '背景样式', desc: '封面取色 / 纯色遮罩 / 云母 / 亚克力 / 液态玻璃（云母、亚克力、液态玻璃需要 Direct2D）',
            kind: 'choice',
            labels: ['封面取色', '纯色遮罩', '云母', '亚克力', '液态玻璃'],
            get: function () {
                var s = 0;
                try { s = tsInt(fw_styleRaw(), 0); } catch (eWS) { s = 0; }
                s = tsClamp(s, 0, 4);
                var rawToUi = [1, 2, 3, 4, 0];
                return rawToUi[s];
            },
            set: function (v) {
                var ui = tsClamp(tsInt(v, 1), 0, 4);
                var uiToRaw = [4, 0, 1, 2, 3];
                try { fw_setStyle(uiToRaw[ui]); } catch (eWS2) {   }
                g_ts.rows = null;
                tsFwApply();
            }
        });
        R.push({
            id: 'wallblur', label: '模糊强度', desc: '全屏壁纸全局项（与主菜单「全屏壁纸」同源），深浅主题各一份',
            kind: 'slider', step: 5, min: 0, max: 90,
            when: function () { try { return fw_styleRaw() !== 4; } catch (eW0) { return true; } },
            get: function () { return tsClamp(Math.round(fw_blurValue()), 0, 90); },
            set: function (v) { try { fw_setBlur(tsInt(v, 0)); } catch (e2) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallmask', label: '遮罩强度', desc: '压在壁纸上的一层底色，所有样式通用：深色蒙黑、浅色蒙白，越强文字越清楚',
            kind: 'slider', step: 10, min: 0, max: 255,
            get: function () { return tsClamp(Math.round(fw_maskRaw()), 0, 255); },
            set: function (v) { try { fw_setMask(tsInt(v, 0)); } catch (e3) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallsat', label: '饱和度', desc: '云母往下压、亚克力往上提，各样式各记一份',
            kind: 'slider', step: 5, min: 30, max: 150,
            when: function () { try { var s = fw_styleRaw(); return s >= 1 && s <= 3; } catch (eW1) { return false; } },
            get: function () {
                var v = 100;
                try { v = fw_sat(); } catch (eSG) { v = 100; }
                return tsClamp(Math.round(v), 30, 150);
            },
            set: function (v) { try { fw_setSat(tsInt(v, 100)); } catch (eSS) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallgrain', label: '颗粒强度', desc: '亚克力特有的噪声层，0 = 干净玻璃',
            kind: 'slider', step: 5, min: 0, max: 100,
            when: function () { try { return fw_styleRaw() === 2; } catch (eW2) { return false; } },
            get: function () {
                var v = 0;
                try { v = fw_grain(); } catch (eGG) { v = 0; }
                return tsClamp(Math.round(v), 0, 100);
            },
            set: function (v) { try { fw_setGrain(tsInt(v, 0)); } catch (eGS) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallgloss', label: '边缘高光', desc: '液态玻璃的顶缘高光与底缘内侧阴影',
            kind: 'slider', step: 5, min: 0, max: 100,
            when: function () { try { return fw_styleRaw() === 3; } catch (eW3) { return false; } },
            get: function () {
                var v = 0;
                try { v = fw_gloss(); } catch (eLG) { v = 0; }
                return tsClamp(Math.round(v), 0, 100);
            },
            set: function (v) { try { fw_setGloss(tsInt(v, 0)); } catch (eLS) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallrefract', label: '边缘暗角', desc: '液态玻璃的左右边缘压暗，做出镜片厚度感（非真实折射）',
            kind: 'slider', step: 5, min: 0, max: 100,
            when: function () { try { return fw_styleRaw() === 3; } catch (eW4) { return false; } },
            get: function () {
                var v = 0;
                try { v = fw_refract(); } catch (eRG) { v = 0; }
                return tsClamp(Math.round(v), 0, 100);
            },
            set: function (v) { try { fw_setRefract(tsInt(v, 0)); } catch (eRS) {   } tsFwApply(); },
            format: function (v) { return String(v); }
        });
        R.push({
            id: 'wallsrc', label: '壁纸来源', desc: '跟随封面 / 本地图片 / 封面优先',
            kind: 'choice',
            labels: ['跟随封面', '本地图片', '封面优先'],
            get: function () {
                var s = 0;
                try { s = tsInt(fw_source(), 0); } catch (e1) { s = 0; }
                return tsClamp(s, 0, 2);
            },
            set: function (v) { tsSetWallSource(v); }
        });
        R.push({
            id: 'wallpick', label: '壁纸图片', desc: '本地图片路径；清空即回默认壁纸',
            kind: 'button', button: '选择图片…',
            get: function () { return 0; }, set: function () {},
            action: function () { tsWallPickImage(); }
        });
        R.push({
            id: 'wallpreset', label: '预置背景', desc: 'image 下的图片，点选即换',
            kind: 'button', button: '选择预置背景…',
            get: function () { return 0; }, set: function () {},
            action: function () { tsWallPresetMenu(g_ts.mouse.x, g_ts.mouse.y); }
        });
        R.push({
            id: 'wallrefresh', label: '刷新壁纸', desc: '换过封面或图片后重建一次壁纸',
            kind: 'button', button: '刷新',
            get: function () { return 0; }, set: function () {},
            action: function () {
                try { fw_notify('fullscreenWallpaperRefit', true); } catch (e4) {   }
                window.Repaint();
            }
        });
        R.push({
            id: 'bottomfade', label: '底部渐隐遮罩（所有与控制栏相邻的面板边界）', desc: '窗口底部渐变压暗，深浅色按主题略有差异；PlaylistFilter 1/2/3 始终不显示，LibraryFilter 跟随开关',
            kind: 'toggle',
            get: function () { return (globalProperties.bottomFade === false) ? 0 : 1; },
            set: function (v) { setGlobalParameter('bottomFade', !!v, true); window.Repaint(); }
        });

    }
    {
        R.push(tsHeading('布局与窗口', 0, false, 'layout'));
        R.push({
            id: 'chrome3', label: '原生界面元素',
            kind: 'toggle3',
            items: [
                {
                    label: '隐藏边框标题栏',
                    get: function () { return chromeRead().frame ? 0 : 1; },
                    set: function (v) { var s = chromeRead(); s.frame = !v; chromeApply(s); window.Repaint(); }
                },
                {
                    label: '隐藏fB2K菜单栏',
                    get: function () { return chromeRead().menu ? 0 : 1; },
                    set: function (v) { var s = chromeRead(); s.menu = !v; chromeApply(s); window.Repaint(); }
                },
                {
                    label: '隐藏fB2K状态栏',
                    get: function () { return chromeRead().status ? 0 : 1; },
                    set: function (v) { var s = chromeRead(); s.status = !v; chromeApply(s); window.Repaint(); }
                },
                {
                    label: '隐藏系统强调色边框',
                    get: function () { return chromeRead().hideaccent ? 1 : 0; },
                    set: function (v) {
                        try {
                            var s = winCfgRead();
                            s.hideaccent = v ? true : false;
                            winCfgWriteRaw(s);
                        } catch (eAB1) {   }
                        try { fw_notify('eole_frame_style', 1); } catch (eAB2) {   }
                        window.Repaint();
                    }
                }
            ]
        });
        R.push({
            id: 'winsize', label: '窗口尺寸（客户区像素，不含系统边框）',
            desc: '宽 × 高，逻辑像素，点数值框直接输入；0＝该边不改。位置保持左上角不动，最大化/全屏时跳过',
            kind: 'sizepair',
            getW: function () {
                if (g_ts.liveW > 0) return g_ts.liveW;
                var s = tsLiveWinSize();
                return s ? s.w : tsInt(window.GetProperty("窗口·宽", 0), 0);
            },
            getH: function () {
                if (g_ts.liveH > 0) return g_ts.liveH;
                var s = tsLiveWinSize();
                return s ? s.h : tsInt(window.GetProperty("窗口·高", 0), 0);
            },
            setW: function (v) {
                try { window.SetProperty("窗口·宽", tsInt(v, 0)); } catch (eW1s) {   }
                var wNow = tsInt(v, 0), hNow = tsInt(window.GetProperty("窗口·高", 0), 0);
                try { fw_notify('eole_window_size', [wNow, hNow]); } catch (eW2s) {   }
                try { eoleClientSizeApply(wNow, hNow); } catch (eW3s) {   }
            },
            setH: function (v) {
                try { window.SetProperty("窗口·高", tsInt(v, 0)); } catch (eH1s) {   }
                var hNow2 = tsInt(v, 0), wNow2 = tsInt(window.GetProperty("窗口·宽", 0), 0);
                try { fw_notify('eole_window_size', [wNow2, hNow2]); } catch (eH2s) {   }
                try { eoleClientSizeApply(wNow2, hNow2); } catch (eH3s) {   }
            }
        });
        R.push({
            id: 'miniwinw', label: '迷你模式宽度（像素）',
            desc: '逻辑像素，点数值框输入；0＝不改。写入标题栏的迷你宽度（同时换算成物理像素），只在切换进迷你布局时套用',
            kind: 'step', step: 10, min: 0, max: 3840, ask: true,
            get: function () {
                try {
                    var lw = tsInt(window.GetProperty("迷你播放器·逻辑宽度", 0), 0);
                    if (lw > 0) return lw;
                    var pw = tsInt(window.GetProperty("迷你模式·保存宽度", 0), 0);
                    if (pw > 0) { var f = 1; try { f = eoleFactor() || 1; } catch (eML0) { f = 1; } return Math.round(pw / f); }
                    return 0;
                } catch (eML1) { return 0; }
            },
            set: function (v) {
                var lw = Math.max(0, tsInt(v, 0));
                try { window.SetProperty("迷你播放器·逻辑宽度", lw); } catch (eML2) {   }
                var pw = 0;
                try { pw = lw > 0 ? eolePx(lw) : 0; } catch (eML3) { pw = lw; }
                try { fw_notify('eole_mini_width', [lw, pw]); } catch (eML4) {   }
                window.Repaint();
            },
            format: function (v) { return v > 0 ? v + ' px' : '不设置'; }
        });
        R.push({
            id: 'leftpct', label: '左侧媒体库树宽度（比例）',
            desc: '占窗口宽度百分比，默认 20%，范围 10 – 40；主菜单「增加宽度/减小宽度」按比例步进',
            kind: 'step', step: 1, min: 10, max: 40, ask: true,
            get: function () { try { return Math.round(eolePctRead().l); } catch (eL0) { return 20; } },
            set: function (v) { try { var d = eolePctRead(); d.l = eolePctClamp(v); eolePctWrite(d); } catch (eL1) {   } window.Repaint(); },
            format: function (v) { return v + ' %'; }
        });
        R.push({
            id: 'midpct', label: '左侧播放列表管理器宽度（比例）',
            desc: '占窗口宽度百分比，默认 20%，范围 10 – 40；拖分割条或右键「增加宽度」按比例步进',
            kind: 'step', step: 1, min: 10, max: 40, ask: true,
            get: function () { try { return Math.round(eolePctRead().m); } catch (eMt0) { return 20; } },
            set: function (v) { try { var d = eolePctRead(); d.m = eolePctClamp(v, 40); eolePctWrite(d); } catch (eMt1) {   } window.Repaint(); },
            format: function (v) { return v + ' %'; }
        });
        R.push({
            id: 'rightpct', label: '右侧播放列表宽度（比例）',
            desc: '占窗口宽度百分比，默认 20%，范围 10 – 40；拖动分割条会反算回百分比',
            kind: 'step', step: 1, min: 10, max: 40, ask: true,
            get: function () { try { return Math.round(eolePctRead().r); } catch (eR0) { return 20; } },
            set: function (v) { try { var d = eolePctRead(); d.r = eolePctClamp(v); eolePctWrite(d); } catch (eR1) {   } window.Repaint(); },
            format: function (v) { return v + ' %'; }
        });
        R.push({
            id: 'borderresize', label: '启用分割条拖动', desc: '允许拖动面板之间的分割条调整侧栏宽度与 PlaylistHeader 上方筛选区高度；关闭后不再响应分割条拖动和调整光标',
            kind: 'toggle',
            get: function () { return (globalProperties.enableResizableBorders === false) ? 0 : 1; },
            set: function (v) { setGlobalParameter('enableResizableBorders', !!v, true); window.Repaint(); }
        });

    }
    {
        R.push(tsHeading('字体与缩放', 0, false, 'font'));
        R.push({
            id: 'fontmode', label: '字体样式',
            desc: '默认＝微软雅黑 UI（主题内置）；跟随DUI＝用 foobar2000 播放列表字体；自定义＝系统字体对话框里选',
            kind: 'choice',
            labels: ['默认', '跟随DUI', '自定义'],
            get: function () { return tsFontModeGet(); },
            set: function (v) { tsSetFontMode(v); }
        });
        R.push({
            id: 'fontnow', label: '当前字体', kind: 'info',
            desc: '实际生效的字体族与字号；出现「已回退」说明系统里没装所选字体',
            get: function () { return tsFontInfo(); }
        });
        R.push({
            id: 'fontstep', label: '字体大小',
            desc: '与标题栏主菜单「字体大小 → 增大/减小/重置」同源，也等价于 Ctrl+滚轮；作用的是全局·字体调整',
            kind: 'btn3',
            labels: ['减小', '重置', '增大'],
            get: function () { return 0; },           
            set: function (i) { tsFontStepGlobal(i === 0 ? -1 : (i === 1 ? 0 : 1)); }
        });
        R.push({
            id: 'uiscale', label: '界面缩放',
            desc: '跟随系统＝按系统DPI自动设置；切换后立即更新所有面板（栏高、侧栏宽度、字号与图标）',
            kind: 'menu',
            menuW: 160,
            labels: TS_SCALING_LABELS,
            get: function () { return tsScalingModeNow(); },
            set: function (i) { tsScalingModeSet(i); }
        });

    }
    {
        R.push(tsHeading('封面与缓存', 0, false, 'cache'));
        R.push({
            id: 'mem', label: '内存占用策略', desc: '改动会重载所有面板，请稍等一两秒',
            kind: 'menu', menuW: 145,
            labels: ['最小占用', '保留已加载封面', '启动加载所有封面', '启动加载封面与艺术家'],
            get: function () { return tsClamp(tsInt(globalProperties.mem_solicitation, 0), 0, 3); },
            set: function (v) { setMemoryUsageGlobally(tsInt(v, 0)); }
        });
        R.push({
            id: 'coverwidth', label: '封面缓存最大宽度', desc: '越低越省内存；过低封面会发糊',
            kind: 'step', step: 50, min: 100, max: 2000,
            get: function () { return tsInt(globalProperties.coverCacheWidthMax, 400); },
            set: function (v) { setCoverCacheMaxWidthGlobally(tsInt(v, 400)); },
            format: function (v) { return v + ' px'; }
        });
        R.push({
            id: 'thumbwidth', label: '缩略图最大宽度', desc: '列表与艺术家缩略图的上限',
            kind: 'step', step: 25, min: 50, max: 1000,
            get: function () { return tsInt(globalProperties.thumbnailWidthMax, 200); },
            set: function (v) { setGlobalParameter('thumbnailWidthMax', tsInt(v, 200), true); },
            format: function (v) { return v + ' px'; }
        });
        R.push({
            id: 'diskcache', label: '磁盘图像缓存', desc: '基于 %album artist% 与 %album%；关闭后 foobar 可能变慢',
            kind: 'toggle',
            get: function () { return globalProperties.enableDiskCache ? 1 : 0; },
            set: function (v) { tsSetDiskCache(v); }
        });
        R.push({
            id: 'loadcovers', label: '启动时加载所有封面',
            desc: '由「内存占用策略」决定，改策略才会变',
            kind: 'info',
            get: function () { return globalProperties.load_covers_at_startup ? '开启' : '关闭'; }
        });
        R.push({
            id: 'loadartist', label: '启动时加载艺术家图片',
            desc: '由「内存占用策略」决定，改策略才会变',
            kind: 'info',
            get: function () { return globalProperties.load_artist_img_at_startup ? '开启' : '关闭'; }
        });
        R.push({
            id: 'clearcache', label: '下次启动时清空封面缓存',
            desc: '重启后缓存会重新建立；大媒体库第一次会慢一些',
            kind: 'toggle',
            get: function () { return globalProperties.deleteDiskCache ? 1 : 0; },
            set: function (v) { tsSetDeleteCache(v); }
        });

    }
    for (var i = 0; i < R.length; ++i) {
        if (!R[i].h) R[i].h = tsRowH();
    }

    var secIdx = 0, curSec = null, sections = [], curRows = null;
    for (var k = 0; k < R.length; ++k) {
        if (R[k].kind === 'heading') {
            curSec = R[k].id || ('s' + secIdx);
            secIdx++;
            curRows = [];
            sections.push({ id: curSec, title: R[k].text, rows: curRows });
        } else if (curRows) {
            curRows.push(R[k]);
        }
    }
    g_ts.sections = sections;
    var active = g_ts.section, hasActive = false;
    for (var s = 0; s < sections.length; ++s) {
        if (sections[s].id === active) { hasActive = true; break; }
    }
    if (!hasActive && sections.length) {
        active = sections[0].id;
        g_ts.section = active;
    }
    var activeRows = [];
    for (var s2 = 0; s2 < sections.length; ++s2) {
        if (sections[s2].id === active) { activeRows = sections[s2].rows; break; }
    }
    R = activeRows;
    g_ts.rows = R.filter(function (r) {
        if (!r || typeof r.when !== 'function') return true;
        try { return !!r.when(); } catch (eWhen) { return true; }
    });
    return g_ts.rows;
}

function tsRowById(id) {
    var rows = tsRows();
    for (var i = 0; i < rows.length; ++i) if (rows[i].id === id) return rows[i];
    return null;
}

function tsFontPx() {
    var base = 13;
    try { if (typeof g_fsize === 'number' && isFinite(g_fsize)) base = (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize; } catch (eFP) { base = 13; }
    return Math.max(9, Math.round(base + tsFontDelta()));
}
function tsTabFont(bold) {
    var sz = Math.max(9, Math.round(tsFontPx()));
    var fam = 'Microsoft YaHei UI';
    try { if (typeof g_fname === 'string' && g_fname) fam = g_fname; } catch (eTF) { fam = 'Microsoft YaHei UI'; }
    if (!tsTabFont._f || tsTabFont._s !== sz || tsTabFont._m !== fam) {
        tsTabFont._f = null;
        tsTabFont._s = sz;
        tsTabFont._m = fam;
    }
    if (!tsTabFont._f) {
        try { tsTabFont._f = gdi.Font(fam, sz, 0); } catch (eTF2) { tsTabFont._f = null; }
    }
    return tsTabFont._f || tsFont('normal');
}

function tsTabsGeom(gr, secs) {
    var k = tsK();
    var n = secs ? secs.length : 0;
    var h = Math.round(28 * k);
    var padX = Math.round(14 * k);
    var minW = Math.round(64 * k);
    var widths = [];
    var total = 0;
    for (var i = 0; i < n; ++i) {
        var tw = gr ? tsTextW(gr, secs[i].title, tsTabFont(false)) : 0;
        var cw = Math.max(minW, Math.round(tw + padX * 2));
        widths.push(cw);
        total += cw;
    }
    var maxOuter = Math.max(1, ww - TS_PAD * 2);
    if (total > maxOuter && total > 0) {
        var f = maxOuter / total;
        total = 0;
        for (var j = 0; j < n; ++j) {
            widths[j] = Math.max(1, Math.floor(widths[j] * f));
            total += widths[j];
        }
    }
    var x = TS_PAD;
    var y = Math.round(10 * k);
    return { x: x, y: y, w: Math.max(1, total), h: h, widths: widths };
}
function tsTabLayout(gr) {
    var secs = g_ts.sections || [];
    var n = secs.length;
    var k = tsK(), px = tsFontPx(), fam = '';
    try { if (typeof g_fname === 'string') fam = g_fname; } catch (eTLFam) { fam = ''; }
    var sig = g_ts.tabLayoutSig;
    if (g_ts.tabLayout && sig && sig.ww === ww && sig.k === k && sig.px === px && sig.fam === fam && sig.n === n) {
        return g_ts.tabLayout;
    }
    var g = tsTabsGeom(gr, secs);
    var items = [];
    var cx = g.x;
    for (var i = 0; i < n; ++i) {
        var cw = g.widths[i] || 0;
        items.push({ id: secs[i].id, title: secs[i].title, x: cx, y: g.y, w: cw, h: g.h });
        cx += cw;
    }
    g_ts.tabLayoutSig = { ww: ww, k: k, px: px, fam: fam, n: n };
    g_ts.tabLayout = { outer: g, items: items };
    return g_ts.tabLayout;
}
function tsHeaderH() {
    var k = tsK();
    return Math.round(10 * k) + Math.round(28 * k) + Math.round(12 * k);
}

function tsContentRect() {
    var x = TS_PAD;
    var w = Math.max(1, ww - x - TS_PAD);
    var y = tsHeaderH();
    var h = Math.max(1, wh - y - 12);
    return { x: x, y: y, w: w, h: h };
}

function tsDrawRows(gr, c) {
    var cr = tsContentRect();
    var rows = tsRows();
    var totalH = 0;
    for (var n = 0; n < rows.length; ++n) totalH += rows[n].h;

    g_ts.contentH = totalH + 8;
    if (g_ts.contentH <= cr.h) g_ts.scroll = 0;
    else if (g_ts.scroll > g_ts.contentH - cr.h) g_ts.scroll = g_ts.contentH - cr.h;
    if (g_ts.scroll < 0) g_ts.scroll = 0;

    var y = cr.y - g_ts.scroll;
    g_ts.hits = [];

    try { gr.PushClip(cr.x - TS_PAD, cr.y, cr.w + TS_PAD * 2, cr.h); } catch (eClip) {   }

    for (var i = 0; i < rows.length; ++i) {
        var row = rows[i];
        var visible = (y + row.h > cr.y) && (y < cr.y + cr.h);
        if (visible) {
            if (i === 0) gr.FillSolidRect(cr.x, y, cr.w, 1, c.rowLine);
            tsDrawRow(gr, c, row, cr, y);
        }
        y += row.h;
    }

    try { gr.PopClip(); } catch (eClip2) {   }

    tsDrawTabs(gr, c);
    tsDrawScrollbar(gr, c, cr);
}

function tsDrawTabs(gr, c) {
    var L = tsTabLayout(gr);
    if (!L.items.length) return;
    var o = L.outer;
    gr.FillSolidRect(o.x, o.y, o.w, o.h, c.ctrlBg);
    var i;
    for (i = 0; i < L.items.length; ++i) {
        var it = L.items[i];
        var active = (it.id === g_ts.section);
        var hov = tsMouseIn(it.x, it.y, it.w, it.h);
        if (active) gr.FillSolidRect(it.x, it.y, it.w, it.h, c.on);
        else if (hov) gr.FillSolidRect(it.x, it.y, it.w, it.h, c.ctrlBgHover);
        if (i > 0) gr.FillSolidRect(it.x, it.y, 1, it.h, c.ctrlBorder);
        g_ts.hits.push({ id: 'tab_' + it.id, x: it.x, y: it.y, w: it.w, h: it.h, kind: 'tab', section: it.id });
    }
    gr.DrawRect(o.x, o.y, o.w - 1, o.h - 1, 1.0, c.ctrlBorder);
    for (i = 0; i < L.items.length; ++i) {
        var it2 = L.items[i];
        var active2 = (it2.id === g_ts.section);
        tsText(gr, it2.title, tsTabFont(false), active2 ? c.accentText : c.text,
            it2.x + 2, it2.y, Math.max(1, it2.w - 4), it2.h,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
    }
}

function tsDrawRow(gr, c, row, cr, y) {
    if (row.kind !== 'note') {
        gr.FillSolidRect(cr.x, y + row.h - 1, cr.w, 1, c.rowLine);
    }

    if (row.kind === 'note') {
        tsText(gr, row.text, tsFont('min1'), c.sub, cr.x + 16, y + 8, cr.w - 16, row.h - 10,
            DT_LEFT | DT_TOP | DT_WORDBREAK | DT_NOPREFIX);
        return;
    }

    var geo = tsDrawControl(gr, c, row, cr, y);
    if (row.kind === 'toggle3') {
        if (row.id) g_ts.hits.push({ id: row.id, y: y, h: row.h, ctrl: geo, kind: row.kind });
        return;
    }

    var textX = cr.x + 16;
    var ctrlW = geo ? geo.w : 0;
    var labelW = Math.max(120, cr.w - 16 - ctrlW - 28);
    if (row.kind === 'info') labelW = Math.round(cr.w * 0.44);

    if (row.desc) {
        var lk = tsK();
        var lh1 = Math.round(22 * lk), lh2 = Math.round(16 * lk);
        var lh = lh1 + lh2;
        var ly = y + Math.max(0, Math.round((row.h - lh) / 2));
        tsText(gr, row.label, tsFont('normal'), c.text, textX, ly, labelW, lh1,
            DT_LEFT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
        tsText(gr, row.desc, tsFont('min2'), c.sub, textX, ly + lh1, labelW, lh2,
            DT_LEFT | DT_TOP | DT_NOPREFIX | DT_END_ELLIPSIS);
    } else {
        tsText(gr, row.label, tsFont('normal'), c.text, textX, y, labelW, row.h,
            DT_LEFT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
    }

    if (row.kind === 'info') {
        var val = '';
        try { val = String(row.get ? row.get() : ''); } catch (eInfo) { val = ''; }
        tsText(gr, val, tsFont('min1'), c.value, textX + Math.round((cr.w - 16) * 0.44),
            y, Math.round((cr.w - 16) * 0.56), row.h,
            DT_RIGHT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
    }

    if (row.id) g_ts.hits.push({ id: row.id, y: y, h: row.h, ctrl: geo, kind: row.kind });
}

function tsDrawSegs(gr, c, row, right, y) {
    var k = tsK();
    var labels = row.labels || [];
    var widths = [], total = 0, i;
    for (i = 0; i < labels.length; ++i) {
        var tw = Math.round(tsTextW(gr, labels[i], tsFont('min1'))) + Math.round(22 * k);
        widths.push(tw);
        total += tw + Math.round(2 * k);
    }
    total -= Math.round(2 * k);
    var x = right - total;
    var ch = Math.round(28 * k);
    var cy = y + Math.round((row.h - ch) / 2);
    var segs = [];
    var cur = 0;
    try { cur = tsInt(row.get(), 0); } catch (eC) { cur = 0; }
    for (i = 0; i < labels.length; ++i) {
        var sw = widths[i];
        var active = (cur === i);
        var hov = tsMouseIn(x, cy, sw, ch);
        var bg = active ? c.on : (hov ? c.ctrlBgHover : c.ctrlBg);
        gr.FillSolidRect(x, cy, sw, ch, bg);
        tsText(gr, labels[i], tsFont('min1'), active ? c.accentText : c.text,
            x, cy, sw, ch, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        segs.push({ x: x, w: sw, i: i });
        x += sw + Math.round(2 * k);
    }
    return { x: right - total, y: cy, w: total, h: ch, segs: segs };
}

function tsDrawTriButtons(gr, c, row, right, y, kt) {
    var lblT = (row.labels && row.labels.length === 3) ? row.labels : ['左', '中', '右'];
    var slotH = Math.round(28 * kt), gapT = Math.round(2 * kt);
    var slotW = 0;
    for (var wt = 0; wt < 3; ++wt) {
        var twt = Math.round(tsTextW(gr, lblT[wt], tsFont('min1'))) + Math.round(22 * kt);
        if (twt > slotW) slotW = twt;
    }
    var totT = slotW * 3 + gapT * 2;
    var sxT = right - totT;
    var syT = y + Math.round((row.h - slotH) / 2);
    var items = [];
    for (var it = 0; it < 3; ++it) {
        var ix = sxT + it * (slotW + gapT);
        var onT = false;
        try { onT = !!row.get(it); } catch (eGT) { onT = false; }
        var hovT = tsMouseIn(ix, syT, slotW, slotH);
        gr.FillSolidRect(ix, syT, slotW, slotH, onT ? c.on : (hovT ? c.ctrlBgHover : c.ctrlBg));
        tsText(gr, lblT[it], tsFont('min1'), onT ? c.accentText : c.text,
            ix, syT, slotW, slotH, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        items.push({ x: ix, y: syT, w: slotW, h: slotH, i: it });
    }
    return { x: sxT, y: syT, w: totT, h: slotH, items: items };
}

function tsDrawControl(gr, c, row, cr, y) {
    var right = cr.x + cr.w;

    if (row.kind === 'choice') {
        var sg = tsDrawSegs(gr, c, row, right, y);
        return { x: sg.x, y: sg.y, w: sg.w, h: sg.h, type: 'segs', segs: sg.segs };

    } else if (row.kind === 'menu') {
        var mw = row.menuW ? Math.round(row.menuW * tsK()) : Math.min(230, Math.max(140, Math.round(cr.w * 0.42)));
        var mx = right - mw;
        var mh = Math.round(30 * tsK());
        var my = y + Math.round((row.h - mh) / 2);
        var mHover = tsMouseIn(mx, my, mw, mh);
        gr.FillSolidRect(mx, my, mw, mh, mHover ? c.ctrlBgHover : c.ctrlBg);
        gr.DrawRect(mx, my, mw - 1, mh - 1, 1.0, mHover ? c.accent : c.ctrlBorder);
        var label = '';
        try {
            var mi = tsInt(row.get(), 0);
            label = (row.labels && row.labels[mi] !== undefined) ? row.labels[mi] : '';
        } catch (eM) { label = ''; }
        tsText(gr, label, tsFont('min1'), c.text, mx + 12, my, mw - 36, mh,
            DT_LEFT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
        tsText(gr, '\u25BE', tsFont('min1'), c.sub, mx + mw - 24, my, 16, mh,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        return { x: mx, y: my, w: mw, h: mh, type: 'menu' };

    } else if (row.kind === 'sizepair') {
        var ksp = tsK();
        var vwsp = Math.round(76 * ksp), gsp = Math.round(6 * ksp), chsp = Math.round(28 * ksp);
        var sepsp = Math.round(18 * ksp);
        var totsp = vwsp * 2 + gsp * 2 + sepsp;
        var xsp = right - totsp;
        var ysp = y + Math.round((row.h - chsp) / 2);
        var wBox = { x: xsp, y: ysp, w: vwsp, h: chsp };
        var hBox = { x: xsp + vwsp + gsp + sepsp + gsp, y: ysp, w: vwsp, h: chsp };
        var vwv = 0, vhv = 0;
        try { vwv = tsInt(row.getW(), 0); } catch (eSP1) { vwv = 0; }
        try { vhv = tsInt(row.getH(), 0); } catch (eSP2) { vhv = 0; }
        var edsp = g_ts.edit;
        var editW = edsp.active && edsp.rowId === row.id && edsp.field === 'w';
        var editH = edsp.active && edsp.rowId === row.id && edsp.field === 'h';
        tsDrawSizeField(gr, wBox, vwv, '宽', editW, c);
        tsText(gr, '\u00D7', tsFont('min1'), c.sub, xsp + vwsp + gsp, ysp, sepsp, chsp, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        tsDrawSizeField(gr, hBox, vhv, '高', editH, c);
        return { x: xsp, y: ysp, w: totsp, h: chsp, type: 'sizepair', wBox: wBox, hBox: hBox };
    } else if (row.kind === 'step') {
        var kk = tsK();
        var bw = Math.round(28 * kk), vw = Math.round(78 * kk);
        var gap = Math.round(4 * kk), chh = Math.round(28 * kk);
        var tot = bw + gap + vw + gap + bw;
        var sx = right - tot;
        var sy = y + Math.round((row.h - chh) / 2);
        var minus = { x: sx, y: sy, w: bw, h: chh };
        var plus = { x: sx + bw + gap + vw + gap, y: sy, w: bw, h: chh };
        gr.FillSolidRect(minus.x, sy, bw, chh, tsMouseIn(minus.x, sy, bw, chh) ? c.ctrlBgHover : c.ctrlBg);
        tsText(gr, '\u2212', tsFont('plus1'), c.text, minus.x, sy, bw, chh, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        var valBox = { x: sx + bw + gap, y: sy, w: vw, h: chh };
        var edst = g_ts.edit;
        var editV = edst.active && edst.rowId === row.id && edst.field === 'v';
        if (editV) {
            tsDrawSizeField(gr, valBox, 0, '', true, c);
        } else {
            gr.FillSolidRect(valBox.x, valBox.y, valBox.w, valBox.h, c.ctrlBg);
            var txt = '';
            try {
                var sv = tsInt(row.get(), 0);
                txt = row.format ? row.format(sv) : String(sv);
            } catch (eS) { txt = ''; }
            tsText(gr, txt, tsFont('min1'), c.value, valBox.x, valBox.y, valBox.w, valBox.h,
                DT_CENTER | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
        }
        gr.FillSolidRect(plus.x, sy, bw, chh, tsMouseIn(plus.x, sy, bw, chh) ? c.ctrlBgHover : c.ctrlBg);
        tsText(gr, '+', tsFont('plus1'), c.text, plus.x, sy, bw, chh, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        return { x: sx, y: sy, w: tot, h: chh, type: 'step', minus: minus, plus: plus, value: valBox };

    } else if (row.kind === 'slider') {
        var ks = tsK();
        var vw3 = Math.round(54 * ks);
        var gap3 = Math.round(12 * ks);
        var trackW = Math.round(200 * ks);
        var maxTrackW = Math.max(Math.round(90 * ks), cr.w - vw3 - gap3 - Math.round(120 * ks));
        if (trackW > maxTrackW) trackW = maxTrackW;
        var hitH = Math.round(22 * ks);
        var tot3 = vw3 + gap3 + trackW;
        var sx3 = right - tot3;
        var sy3 = y + Math.round((row.h - hitH) / 2);
        var trackH = Math.round(6 * ks);
        var trackY = sy3 + Math.round((hitH - trackH) / 2);
        var knobW = Math.round(10 * ks), knobH = Math.round(18 * ks);

        var min3 = (row.min !== undefined) ? Number(row.min) : 0;
        var max3 = (row.max !== undefined) ? Number(row.max) : 100;
        if (max3 <= min3) max3 = min3 + 1;
        var cur3 = tsSliderCur(row);
        var t3 = tsClamp((cur3 - min3) / (max3 - min3), 0, 1);

        var valTxt = row.format ? row.format(cur3) : String(cur3);
        tsText(gr, valTxt, tsFont('min1'), c.value, sx3, sy3, vw3, hitH,
            DT_RIGHT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);

        var trackX = sx3 + vw3 + gap3;
        gr.FillSolidRect(trackX, trackY, trackW, trackH, c.ctrlBg);
        var fillW = Math.round((trackW - 1) * t3);
        if (fillW > 0) gr.FillSolidRect(trackX, trackY, fillW, trackH, c.accent);

        var kx = trackX + Math.round((trackW - knobW) * t3);
        var ky = sy3 + Math.round((hitH - knobH) / 2);
        gr.FillSolidRect(kx, ky, knobW, knobH, c.accent);

        return {
            x: trackX - Math.round(8 * ks), y: sy3,
            w: trackW + Math.round(16 * ks), h: hitH,
            type: 'slider', trackX: trackX, trackW: trackW,
            min: min3, max: max3
        };

    } else if (row.kind === 'btn3') {
        var tri3 = tsDrawTriButtons(gr, c, row, right, y, tsK());
        return { x: tri3.x, y: tri3.y, w: tri3.w, h: tri3.h, type: 'btn3', items: tri3.items };

    } else if (row.kind === 'toggle') {
        var kk2 = tsK();
        var tw = Math.round(100 * kk2), th = Math.round(42 * kk2);
        var tx = right - tw;
        var ty = y + Math.round((row.h - th) / 2);
        var on = false;
        try { on = !!row.get(); } catch (eT) { on = false; }
        var tHover = tsMouseIn(tx, ty, tw, th);
        var mf = tsMdl2Font();
        var glyph = on ? '\uF19F' : '\uF19E';
        var gcol = on ? c.on : (tHover ? c.text : c.sub);
        if (mf) {
            tsText(gr, glyph, mf, gcol, tx, ty, tw, th, DT_CENTER | DT_VCENTER | DT_SINGLELINE);
        } else {
            var bgc = on ? c.on : c.pillBg;
            try { gr.FillRoundRect(tx, ty, tw, th, th, th, bgc); }
            catch (eR) { gr.FillSolidRect(tx, ty, tw, th, bgc); }
            var kd = th - 6;
            var kx = on ? (tx + tw - kd - 3) : (tx + 3);
            gr.FillEllipse(kx, ty + 3, kd, kd, c.knob);
        }
        return { x: tx, y: ty, w: tw, h: th, type: 'toggle' };

    } else if (row.kind === 'toggle3') {
        var k3t = tsK();
        var items3 = row.items || [];
        var n3 = items3.length;
        var left3 = cr.x + 16;
        var right3 = cr.x + cr.w - 12;
        var gap3t = Math.round(12 * k3t);
        var colW3 = Math.max(40, Math.floor((right3 - left3 - gap3t * Math.max(0, n3 - 1)) / Math.max(1, n3)));
        var sw3 = Math.round(42 * k3t);
        var mf3 = tsMdl2Font();
        var cells3 = [];
        for (var i3t = 0; i3t < n3; ++i3t) {
            var item3 = items3[i3t] || {};
            var cx3 = left3 + i3t * (colW3 + gap3t);
            var on3 = false;
            try { on3 = !!item3.get(); } catch (eT3G) { on3 = false; }
            var hov3 = tsMouseIn(cx3, y, colW3, row.h);
            var lw3 = Math.max(1, colW3 - sw3 - Math.round(6 * k3t));
            var tw3 = Math.min(lw3, tsTextW(gr, item3.label || '', tsFont('normal')));
            tsText(gr, item3.label || '', tsFont('normal'), c.text, cx3, y, tw3 + 2, row.h,
                DT_LEFT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
            var tx3 = cx3 + tw3 + Math.round(6 * k3t);
            var ty3 = y + Math.round((row.h - Math.round(42 * k3t)) / 2);
            var glyph3 = on3 ? '\uF19F' : '\uF19E';
            var gcol3 = on3 ? c.on : (hov3 ? c.text : c.sub);
            if (mf3) tsText(gr, glyph3, mf3, gcol3, tx3, ty3, sw3, Math.round(42 * k3t), DT_CENTER | DT_VCENTER | DT_SINGLELINE);
            cells3.push({ x: cx3, y: y, w: colW3, h: row.h, i: i3t });
        }
        return { x: left3, y: y, w: right3 - left3, h: row.h, type: 'toggle3', items: cells3 };

    } else if (row.kind === 'button') {
        var btxt = row.button || '打开';
        var bwd = Math.max(90, Math.round(tsTextW(gr, btxt, tsFont('min1'))) + 34);
        var bx = right - bwd;
        var bh = Math.round(30 * tsK());
        var by = y + Math.round((row.h - bh) / 2);
        var bHover = tsMouseIn(bx, by, bwd, bh);
        gr.FillSolidRect(bx, by, bwd, bh, bHover ? c.ctrlBgHover : c.ctrlBg);
        gr.DrawRect(bx, by, bwd - 1, bh - 1, 1.0, bHover ? c.accent : c.ctrlBorder);
        tsText(gr, btxt, tsFont('min1'), c.text, bx, by, bwd, bh,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        return { x: bx, y: by, w: bwd, h: bh, type: 'button' };
    }

    return { x: right, y: y, w: 0, h: row.h, type: 'none' };
}

function tsScrollGeom(cr) {
    var k = tsK();
    var wN = fw_scrollbarNormalWidth(k);
    var wH = fw_scrollbarHoverWidth(k);
    var hot = !!g_ts.sbHot || g_ts.scrollDrag;
    var w = hot ? wH : wN;
    var minH = Math.round(cScrollBar.defaultMinCursorHeight * k);
    var thumbH = Math.max(minH, Math.round(cr.h * cr.h / g_ts.contentH));
    var max = Math.max(1, g_ts.contentH - cr.h);
    var thumbY = cr.y + Math.round((cr.h - thumbH) * (g_ts.scroll / max));
    var mg = Math.round(cScrollBar.marginTop * k);
    if (mg > 0) { thumbY += mg; thumbH = Math.max(8, thumbH - mg * 2); }
    return { w: w, h: thumbH, y: thumbY, hot: hot };
}

function tsDrawScrollbar(gr, c, cr) {
    if (g_ts.contentH <= cr.h) return;
    try { if (typeof get_colors_global === 'function') get_colors_global(tsIsDark()); } catch (eSBC) {   }
    var gm = tsScrollGeom(cr);
    var col = colors.scrollbar_normal_cursor;
    if (g_ts.scrollDrag) col = colors.scrollbar_down_cursor;
    else if (gm.hot) col = colors.scrollbar_hover_cursor;
    if (typeof fw_scrollbarDrawThumb === 'function') {
        fw_scrollbarDrawThumb(gr, ww - gm.w, gm.y, gm.w, gm.h, col);
    } else {
        gr.FillSolidRect(ww - gm.w, gm.y, gm.w, gm.h, col);
    }
}

function tsHitAt(x, y) {
    var cr = tsContentRect();
    for (var i = 0; i < g_ts.hits.length; ++i) {
        var h = g_ts.hits[i];
        if (h.kind === 'tab') {
            if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) return h;
            continue;
        }
        if (x < cr.x - 4 || x > cr.x + cr.w + 4) continue;
        if (y < cr.y || y > cr.y + cr.h) continue;
        if (y >= h.y && y < h.y + h.h) return h;
    }
    return null;
}

function tsHitControl(hit, x, y) {
    if (!hit || !hit.ctrl || hit.ctrl.type === 'none') return false;
    var c = hit.ctrl;
    if (c.type === 'segs') return (x >= c.x - 8 && x < c.x + c.w + 8 && y >= c.y - 4 && y < c.y + c.h + 4);
    if (c.type === 'btn3') {
        var ib3h = c.items || [];
        for (var i3h = 0; i3h < ib3h.length; ++i3h) {
            var s3h = ib3h[i3h];
            if (x >= s3h.x - 4 && x < s3h.x + s3h.w + 4 && y >= s3h.y - 4 && y < s3h.y + s3h.h + 4) return true;
        }
        return false;
    }
    return (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h);
}

function tsRowClickable(hit) {
    if (!hit || !hit.kind) return false;
    return hit.kind === 'toggle' || hit.kind === 'toggle3' || hit.kind === 'menu' || hit.kind === 'button' ||
        hit.kind === 'tab' || hit.kind === 'sizepair';
}

function tsSelectSection(id) {
    if (!id || g_ts.section === id) return;
    g_ts.section = id;
    g_ts.rows = null;
    g_ts.scroll = 0;
    tsSaveCfg();
    window.Repaint();
}

function tsScrollTo(y) {
    var cr = tsContentRect();
    var max = Math.max(0, g_ts.contentH - cr.h);
    if (max <= 0) { g_ts.scroll = 0; return; }
    var gm = tsScrollGeom(cr);
    var ratio = (y - g_ts.sbGrab - cr.y) / Math.max(1, cr.h - gm.h);
    g_ts.scroll = Math.round(tsClamp(ratio, 0, 1) * max);
    window.Repaint();
}

function tsOpenChoiceMenu(row, x, y) {
    var labels = row.labels || [];
    if (!labels.length) return;
    var menu = window.CreatePopupMenu();
    for (var i = 0; i < labels.length; ++i) menu.AppendMenuItem(MF_STRING, 100 + i, labels[i]);
    var cur = 0;
    try { cur = tsClamp(tsInt(row.get(), 0), 0, labels.length - 1); } catch (e) { cur = 0; }
    menu.CheckMenuRadioItem(100, 99 + labels.length, 100 + cur);
    var idx = menu.TrackPopupMenu(x, y, 0x0020);
    menu = null;
    if (!(idx >= 100)) return;
    var pick = idx - 100;
    if (pick < 0 || pick >= labels.length) return;
    try { row.set(pick); } catch (e2) {   }
    window.Repaint();
}

var g_ts_sldTimer = null;

function tsSliderCur(row) {
    if (g_ts.sliderPend && g_ts.sliderPend.id === row.id) return g_ts.sliderPend.v;
    var mn = (row.min !== undefined) ? Number(row.min) : 0;
    var mx = (row.max !== undefined) ? Number(row.max) : 100;
    if (!isFinite(mx) || mx <= mn) mx = mn + 1;
    var v = mn;
    try { v = Number(row.get()); } catch (eSC) { v = mn; }
    if (!isFinite(v)) v = mn;
    return tsClamp(Math.round(v), mn, mx);
}

function tsSliderValueAt(row, ctrl, x) {
    var mn = ctrl.min, mx = ctrl.max;
    var w = Math.max(1, ctrl.trackW - 1);
    var t = tsClamp((x - ctrl.trackX) / w, 0, 1);
    var v = mn + t * (mx - mn);
    var stp = tsInt(row.step, 1);
    if (stp > 0) v = Math.round(v / stp) * stp;
    return tsClamp(Math.round(v), mn, mx);
}

function tsSliderCommit(row, v, immediate) {
    g_ts.sliderPend = { id: row.id, v: v };
    if (g_ts_sldTimer) {
        try { window.ClearTimeout(g_ts_sldTimer); } catch (eCL) {   }
        g_ts_sldTimer = null;
    }
    var doApply = function () {
        g_ts_sldTimer = null;
        if (!g_ts.sliderPend || g_ts.sliderPend.id !== row.id) return;
        var nv = g_ts.sliderPend.v;
        g_ts.sliderPend = null;
        try { row.set(nv); } catch (eAp) {   }
        window.Repaint();
    };
    if (immediate) doApply();
    else g_ts_sldTimer = window.SetTimeout(doApply, 110);
    window.Repaint();
}

function tsSliderDragTo(x) {
    if (!g_ts.sliderDrag) return;
    var hit = tsHitById(g_ts.sliderDrag);
    if (!hit || !hit.ctrl || hit.ctrl.type !== 'slider') return;
    var row = tsRowById(hit.id);
    if (!row) return;
    var v = tsSliderValueAt(row, hit.ctrl, x);
    if (g_ts.sliderPend && g_ts.sliderPend.id === row.id && g_ts.sliderPend.v === v) return;
    tsSliderCommit(row, v, false);
}

function tsSliderFlush() {
    if (!g_ts.sliderDrag) return;
    var hit = tsHitById(g_ts.sliderDrag);
    g_ts.sliderDrag = '';
    g_ts.downRow = '';
    if (!hit || !hit.ctrl || hit.ctrl.type !== 'slider') return;
    var row = tsRowById(hit.id);
    if (!row || !g_ts.sliderPend) return;
    tsSliderCommit(row, g_ts.sliderPend.v, true);
}

function tsHitById(id) {
    var hs = g_ts.hits || [];
    for (var i = 0; i < hs.length; ++i) if (hs[i].id === id) return hs[i];
    return null;
}

function tsApplyClick(hit, row, x, y) {
    if (!row) return;

    if (row.kind === 'btn3') {
        var ib3 = (hit.ctrl && hit.ctrl.items) ? hit.ctrl.items : [];
        for (var k3 = 0; k3 < ib3.length; ++k3) {
            var s3 = ib3[k3];
            if (x >= s3.x - 4 && x < s3.x + s3.w + 4 && y >= s3.y - 4 && y < s3.y + s3.h + 4) {
                try { row.set(s3.i); } catch (eB3) {   }
                window.Repaint();
                return;
            }
        }
        return;
    }

    if (row.kind === 'choice') {
        var segs = (hit.ctrl && hit.ctrl.segs) ? hit.ctrl.segs : [];
        var pick = -1, best = 1e9;
        for (var i = 0; i < segs.length; ++i) {
            var s = segs[i];
            if (x >= s.x && x < s.x + s.w) { pick = s.i; best = 0; break; }
            var d = (x < s.x) ? (s.x - x) : (x - (s.x + s.w));
            if (d < best) { best = d; pick = s.i; }
        }
        if (pick < 0 || best > 6) return;
                try { row.set(pick); } catch (e1) {   }
        window.Repaint();
        return;
    }

    if (row.kind === 'menu') {
        tsOpenChoiceMenu(row, x, y);
        return;
    }

    if (row.kind === 'sizepair') {
        var cs = hit.ctrl;
        if (!cs || !(x >= cs.x && x < cs.x + cs.w && y >= cs.y && y < cs.y + cs.h)) return;
        var isH = (cs.hBox && x >= cs.hBox.x);
        var box = isH ? cs.hBox : cs.wBox;
        if (!box) return;
        tsEditBegin(row, isH, box);
        return;
    }
    if (row.kind === 'step') {
        var c = hit.ctrl;
        var cur = 0;
        try { cur = tsInt(row.get(), 0); } catch (e2) { cur = 0; }
        var nv = cur;
        if (row.ask && c.value && x >= c.value.x && x < c.value.x + c.value.w && y >= c.value.y && y < c.value.y + c.value.h) {
            tsEditBeginStep(row, c.value);
            return;
        }
        if (c.plus && x >= c.plus.x && x < c.plus.x + c.plus.w) nv = cur + tsInt(row.step, 1);
        else if (c.minus && x >= c.minus.x && x < c.minus.x + c.minus.w) nv = cur - tsInt(row.step, 1);
        else return;
        if (row.min !== undefined) nv = Math.max(row.min, nv);
        if (row.max !== undefined) nv = Math.min(row.max, nv);
        if (nv === cur) return;
        try { row.set(nv); } catch (e3) {   }
        window.Repaint();
        return;
    }

    if (row.kind === 'toggle') {
        var v = 0;
        try { v = row.get() ? 0 : 1; } catch (e4) { v = 1; }
        try { row.set(v); } catch (e5) {   }
        window.Repaint();
        return;
    }

    if (row.kind === 'toggle3') {
        var ct3 = hit.ctrl;
        var its3 = (ct3 && ct3.items) ? ct3.items : [];
        for (var iT3 = 0; iT3 < its3.length; ++iT3) {
            if (x >= its3[iT3].x && x < its3[iT3].x + its3[iT3].w) {
                var itemT3 = (row.items || [])[its3[iT3].i];
                if (!itemT3) return;
                var nv3 = 1;
                try { nv3 = itemT3.get() ? 0 : 1; } catch (eT3V) { nv3 = 1; }
                try { itemT3.set(nv3); } catch (eT3S) {   }
                window.Repaint();
                return;
            }
        }
        return;
    }

    if (row.kind === 'button') {
        try { if (row.action) row.action(); } catch (e6) {   }
        window.Repaint();
        return;
    }
}

function tsReloadAll() {
    try { main_panel_state.setValue(0); } catch (e0) {   }
    window.SetTimeout(function () {
        try { fw_notify('WSH_panels_reload', true); } catch (e1) {   }
        try { fw_notify('eole_layout', true); } catch (e2) {   }
        try { reloadPanelSafe(); } catch (e3) {   }
    }, 350);
}

function on_size(w, h) {
    fw_setResizeBg();
    tsRowHNormalize();    
    ww = Math.max(1, w);
    wh = Math.max(1, h);
    tsSyncLiveWinSize(true);
}

function on_visibility_changed(vis) {
    if (vis) {
        try { fw_notify('eole_client_size_req', 1); } catch (eReqV) {   }
        tsSyncLiveWinSize(true);
        tsStartLiveTimer();
        try { window.Repaint(); } catch (eVisR) {   }
    } else {
        tsEditCancel();
        tsStopLiveTimer();
    }
}

function on_script_unload() {
    tsStopLiveTimer();
}

function tsDrawBottomFade(gr) {
    try {
        if (typeof fw_bottomFadeAllowed === 'function' && !fw_bottomFadeAllowed()) return;
        if (typeof fw_bottomFadeApplyColors === 'function') fw_bottomFadeApplyColors(colors, tsIsDark());
        if (typeof fw_bottomFadeDraw === 'function') {
            fw_bottomFadeDraw(gr, ww, wh, colors, 0);
            return;
        }
        var fadeH = 39;
        if (fadeH > wh) fadeH = wh;
        if (fadeH <= 0) return;
        var bottom = (typeof fw_bottomFadeBottomColor === 'function')
            ? fw_bottomFadeBottomColor(tsIsDark())
            : (tsIsDark() ? 0x46000000 : 0x0A000000);
        gr.FillGradRect(0, wh - fadeH, ww, fadeH, 90, 0x00000000, bottom, 1);
    } catch (eFade) {   }
}

function on_paint(gr, x, y, width, height, rects) {
    if (rects && rects.length === 0) return;
    if (window.Width !== ww || window.Height !== wh) {
        try { on_size(window.Width, window.Height); } catch (eTSz) {   }
    }
    tsSyncLiveWinSize(true);
    if (!g_ts.edit.active) tsEditSyncIme(false, 0, 0);
    if (!ww || !wh) return;
    var c = tsColors();
    var mainOpaque = false;
    try { if (typeof fw_syncMainSurface === 'function') mainOpaque = fw_syncMainSurface(); } catch (eMainS) {   }
    if (mainOpaque) { try { fw_paintMainBase(gr, ww, wh); } catch (eMainB) {   } }
    tsDrawRows(gr, c);
    tsDrawBottomFade(gr);
}

function on_mouse_move(x, y, m) {
    g_ts.mouse.x = x;
    g_ts.mouse.y = y;

    if (g_ts.sliderDrag) { tsSliderDragTo(x); window.SetCursor(IDC_HAND); return; }
    if (g_ts.scrollDrag) { tsScrollTo(y); window.SetCursor(IDC_HAND); return; }

    var hit = tsHitAt(x, y);
    var rowHover = hit ? hit.id : '';

    var overCtrl = hit && (tsHitControl(hit, x, y) || tsRowClickable(hit)) && hit.kind !== 'info';
    var key = overCtrl ? hit.id : '';

    var crS = tsContentRect();
    var sbHot = (g_ts.contentH > crS.h) && (x >= ww - 16) && (y >= crS.y) && (y <= crS.y + crS.h);

    var changed = (rowHover !== g_ts.rowHover) || (key !== g_ts.hoverKey) ||
        (sbHot !== !!g_ts.sbHot);
    g_ts.sbHot = sbHot;

    g_ts.rowHover = rowHover;
    g_ts.hoverKey = key;

    window.SetCursor(overCtrl ? IDC_HAND : IDC_ARROW);

    if (changed) window.Repaint();
}

function on_mouse_leave() {
    tsSliderFlush();           
    g_ts.mouse.x = -1;
    g_ts.mouse.y = -1;
    g_ts.rowHover = '';
    g_ts.hoverKey = '';
    g_ts.scrollDrag = false;
    g_ts.sbHot = false;
    window.Repaint();
}

function on_mouse_lbtn_down(x, y, m) {
    var edDown = g_ts.edit;
    if (edDown.active && edDown.rect) {
        var r = edDown.rect;
        if (!(x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)) tsEditCommit();
    }
    var cr = tsContentRect();
    if (x >= ww - 16 && y >= cr.y && y <= cr.y + cr.h && g_ts.contentH > cr.h) {
        var gms = tsScrollGeom(cr);
        var onThumb = (y >= gms.y && y <= gms.y + gms.h) && (x >= ww - Math.max(gms.w, 12));
        g_ts.sbGrab = onThumb ? (y - gms.y) : Math.round(gms.h / 2);
        g_ts.scrollDrag = true;
        if (!onThumb) tsScrollTo(y);
        return;
    }
    var hit = tsHitAt(x, y);
    if (hit && hit.ctrl && hit.ctrl.type === 'slider') {
        g_ts.sliderDrag = hit.id;
        g_ts.downRow = hit.id;
        tsSliderDragTo(x);
        return;
    }
    g_ts.downRow = hit ? hit.id : '';
    window.Repaint();
}

function tsExitSettings() {
    var asked = false;
    try { fw_notify('ts_exit_theme_settings', 1); asked = true; } catch (eAsk) { asked = false; }
    try {
        window.SetTimeout(function () {
            try {
                if (Number(main_panel_state.value) === 6) main_panel_state.setValue(0);
            } catch (eFB) {   }
        }, 400);
    } catch (eTmr) {
        if (!asked) { try { main_panel_state.setValue(0); } catch (eExit0) {   } }
    }
}

function on_mouse_lbtn_up(x, y, m) {
    if (g_ts.sliderDrag) { tsSliderFlush(); return; }
    if (g_ts.scrollDrag) { g_ts.scrollDrag = false; g_ts.sbGrab = 0; window.Repaint(); return; }

    g_ts.mouse.x = x;
    g_ts.mouse.y = y;

    var hit = tsHitAt(x, y);
    var downId = g_ts.downRow;
    g_ts.downRow = '';
    if (!hit || !hit.id) return;
    if (downId && downId !== hit.id) return;    
    if (!tsHitControl(hit, x, y) && !tsRowClickable(hit)) return;

    if (hit.kind === 'tab') {
        tsSelectSection(hit.section);
        return;
    }
    var row = tsRowById(hit.id);
    if (!row) return;
    tsApplyClick(hit, row, x, y);
}

function on_mouse_lbtn_dblclk(x, y) {
    on_mouse_lbtn_up(x, y, 0);
}

function tsSetRowH(v) {
    v = tsClamp(tsInt(v, TS_BASE_ROWH), 40, 120);
    try { window.SetProperty(TS_PROP_ROWH, v); } catch (eA2) {   }
    tsMdl2Font._f = null;       
    g_ts.rows = null;           
    var cr = tsContentRect();
    var max = Math.max(0, g_ts.contentH - cr.h);
    g_ts.scroll = Math.round(tsClamp(g_ts.scroll, 0, max));
    window.Repaint();
}

function on_mouse_wheel(step, stepstrait, delta) {
    if (g_ts.edit.active) tsEditCommit();
    var d = step;
    if (typeof stepstrait !== 'undefined' && typeof delta !== 'undefined' && delta !== 0) d = stepstrait / delta;
    var dir = d > 0 ? 1 : (d < 0 ? -1 : 0);
    if (!dir) return;

    if (utils.IsKeyPressed(VK_CONTROL)) {
        tsFontStepGlobal(dir);
        return;
    }
    if (utils.IsKeyPressed(VK_SHIFT)) {
        tsSetRowH(tsRowH() + dir * 2);
        return;
    }

    var cr = tsContentRect();
    if (g_ts.contentH <= cr.h) return;
    var max = Math.max(0, g_ts.contentH - cr.h);
    g_ts.scroll = Math.round(tsClamp(g_ts.scroll - dir * 56, 0, max));
    window.Repaint();
}

function on_mouse_rbtn_up(x, y) {
    var menu = window.CreatePopupMenu();
    menu.AppendMenuItem(MF_STRING, 9001, '重载所有面板');
    menu.AppendMenuItem(MF_STRING, 9004, '重载设置面板');
    menu.AppendMenuItem(MF_STRING, 9002, '打开设置文件夹');
    menu.AppendMenuItem(MF_GRAYED, 0, 'Eole主题设置');
    menu.AppendMenuItem(MF_SEPARATOR, 0, '');
    menu.AppendMenuItem(MF_STRING, 9003, '退出主题设置');
    var idx = menu.TrackPopupMenu(x, y, 0x0020);
    menu = null;
    if (idx === 9001) tsReloadAll();
    else if (idx === 9002) tsOpenFolder(SettingsPath);
    else if (idx === 9003) tsExitSettings();
    else if (idx === 9004) { try { reloadPanelSafe(); } catch (eRL) {   } }
    return true;
}

function on_colours_changed() {
    window.Repaint();
}

function on_font_changed() {
    try { get_font(); } catch (e) {   }
    tsFont._f = null;       
    tsMdl2Font._f = null;
    window.Repaint();
}

function darkApply(area, val) {
	var v = val ? 1 : 0;
	try {
		if (area === 'library' || area === 'all') darklib_state.value = v;
		if (area === 'playlists' || area === 'all') darkplaylist_state.value = v;
		if (area === 'bio' || area === 'all') darkbio_state.value = v;
		if (area === 'visualization' || area === 'all') darklxbox_state.value = v;
	} catch (eD1) {   }
	try { window.Repaint(); } catch (eD2) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_panel_pct') {
		try {
			var pl = Number(info[0]), pr = Number(info[1]), pm = Number(info[2]);
			if (isFinite(pl) && isFinite(pr) && isFinite(pm)) {
				var oldPct = eolePctRead();
				if (Math.round(oldPct.l) !== Math.round(pl) || Math.round(oldPct.r) !== Math.round(pr) || Math.round(oldPct.m) !== Math.round(pm)) {
					g_eolePct = { l: pl, r: pr, m: pm };
					try { window.Repaint(); } catch (ePctR) {   }
				}
			}
		} catch (ePct0) {   }
		return;
	}
	if (name === 'eole_client_size') {
		try {
			var cw = Math.round(Number(info[0]) || 0);
			var ch = Math.round(Number(info[1]) || 0);
			if (cw > 0 && ch > 0) {
				fw_liveClientW = cw;
				fw_liveClientH = ch;
				if (g_ts.liveW !== cw || g_ts.liveH !== ch) {
					g_ts.liveW = cw;
					g_ts.liveH = ch;
					try { window.Repaint(); } catch (eCszR) {   }
				}
			}
		} catch (eCsz0) {   }
		return;
	}
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (name === 'interface_scaling_mode') { tsRefreshScalingLocal(info); return; }
    var st = (typeof panelSetting === 'function') ? panelSetting(name) : null;
    if (st) {
        var v = info;
        if (st.int_value) {
            v = parseInt(info);
            if (isNaN(v)) v = st.value;
        }
        st.value = v;
        window.Repaint();
        return;
    }

    switch (name) {
        case 'ts_panel_query':
            tsAnnounce();
            break;
        case 'fw_values': try { fw_adopt(info); } catch (eFV) {   } break;
        case 'set_font':
            try { globalProperties.fontAdjustement = tsInt(info, 0); } catch (eSF0) {   }
            try { if (typeof get_font === 'function') get_font(); } catch (eSF1) {   }
            tsFont._f = null;
            g_ts.rows = null;
            window.Repaint();
            break;
        case 'setGlobalParameter':
            try { setGlobalParameter(info[0], info[1]); } catch (eTSGP) {   }
            window.Repaint();
            break;
        case 'fullscreenWallpaper':
            try { fw_setOn(info); } catch (eFWSet) {   }
            try {
                fw_setPseudoTransparency(info === true || Number(info) === 1);
                if (typeof get_colors_global === 'function') get_colors_global(tsIsDark());
            } catch (eFW) {   }
            break;
        case 'fullscreenWallpaperRepaint':
            try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
            break;
        case 'colors':
            globalProperties.colorsMainPanel = Number(info) || 0;
            window.SetProperty('全局·主面板配色', globalProperties.colorsMainPanel);
            window.Repaint();
            break;
        case 'MemSolicitation':
            applyMemoryParametersLocally(info);
            window.Repaint();
            break;
        case 'thumbnailWidthMax':
            globalProperties.thumbnailWidthMax = Number(info) || globalProperties.thumbnailWidthMax;
            window.SetProperty('全局·缩略图最大宽度', globalProperties.thumbnailWidthMax);
            window.Repaint();
            break;
        case 'coverCacheWidthMax':
            globalProperties.coverCacheWidthMax = Number(info) || globalProperties.coverCacheWidthMax;
            window.SetProperty('全局·封面缓存最大宽度', globalProperties.coverCacheWidthMax);
            window.Repaint();
            break;
        case 'DiskCacheState':
            globalProperties.enableDiskCache = !!info;
            window.SetProperty('封面·磁盘缓存', globalProperties.enableDiskCache);
            window.Repaint();
            break;
        case 'eole_layout':
            window.Repaint();
            break;
        default:
            break;
    }
}

try { get_font(); } catch (eFont) {   }

tsLoadCfg();
g_ts.loaded = true;

window.SetTimeout(function () { try { window.Repaint(); } catch (e) {   } }, 300);
try {
    tsSyncLiveWinSize(true);
    if (window.IsVisible) tsStartLiveTimer();
} catch (eLiveInit) {   }

function on_focus(isFocused) {
    if (!isFocused && g_ts.edit.active) tsEditCommit();
}

function on_key_down(vkey) {
    var ed = g_ts.edit;
    if (!ed.active) return false;
    if (vkey === 13 || vkey === 9) { tsEditCommit(); return true; }
    if (vkey === 27) { tsEditCancel(); return true; }
    return false;
}

function on_char(code) {
    var ed = g_ts.edit;
    if (!ed.active) return false;
    if (code === 8) {
        if (ed.fresh) { ed.text = ''; ed.fresh = false; }
        else if (ed.text) ed.text = ed.text.slice(0, -1);
        window.Repaint();
        return true;
    }
    if (code === 13 || code === 9) { tsEditCommit(); return true; }
    if (code === 27) { tsEditCancel(); return true; }
    if (code < 32) return false;
    var ch = String.fromCharCode(code);
    if (!/[0-9]/.test(ch)) return true;
    if (ed.fresh) { ed.text = ''; ed.fresh = false; }
    if (ed.text.length < 5) ed.text += ch;
    window.Repaint();
    return true;
}

function on_ime_start() {
    var ed = g_ts.edit;
    if (!ed.active) return;
    ed.imeActive = true;
    ed.imeText = '';
    ed.imeCursor = 0;
    window.Repaint();
}

function on_ime_update(text, cursor) {
    var ed = g_ts.edit;
    if (!ed.active) return;
    ed.imeActive = true;
    ed.imeText = String(text === null || text === undefined ? '' : text);
    ed.imeCursor = tsInt(cursor, 0);
    window.Repaint();
}

function on_ime_end() {
    var ed = g_ts.edit;
    if (!ed.active) return;
    ed.imeActive = false;
    ed.imeText = '';
    ed.imeCursor = 0;
    window.Repaint();
}

function tsAnnounce() {
    try { fw_notify('ts_panel_ready', 1); } catch (eA) {   }
}
try {
    tsAnnounce();
    window.SetTimeout(tsAnnounce, 800);
    window.SetTimeout(tsAnnounce, 2500);
} catch (eAnn) {   }

