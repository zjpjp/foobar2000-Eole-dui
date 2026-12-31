window.DrawMode = 0;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }

if (typeof GetGrey === 'undefined') {
    include(fb.ProfilePath + 'Eole\\js\\theme_common.js');
}
if (typeof panelSetting === 'undefined') {
    include(fb.ProfilePath + 'Eole\\js\\pss_switch.js');
}

try {
    window.DefinePanel('ThemeSettings', {
        author: 'Ottodix',
        version: globalProperties.theme_version,
        features: { drag_n_drop: false }
    });
} catch (eDefine) {   }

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
    tabItems: [],
    tabAnim: null,
    tabTimer: 0,
    capImgs: {},
    rows: null
};

function tsInt(v, def) {
    var n = parseInt(v);
    return isFinite(n) ? n : def;
}

function tsClamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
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
    tsMdl2Small._f = null;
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

function tsMdl2Small() {
    var gs = Math.max(1, Math.round(12 * tsK()));
    if (!tsMdl2Small._f || tsMdl2Small._s !== gs) {
        try { tsMdl2Small._f = gdi.Font(TS_MDL2, gs); } catch (e) { tsMdl2Small._f = null; }
        tsMdl2Small._s = gs;
    }
    return tsMdl2Small._f;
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
            tabActiveBorder: RGBA(255, 255, 255, 55),
            tabActiveGlow: RGBA(15, 177, 255, 36),
            tabText: tsDarkTxt(),
            tabTextHover: tsDarkTxt(),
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
        tabActiveBorder: RGBA(255, 255, 255, 90),
        tabActiveGlow: RGBA(0, 130, 210, 24),
            tabText: GetGrey(25),
            tabTextHover: GetGrey(25),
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

function tsCopyText(text) {
    var s = String(text == null ? '' : text);
    if (!s) return false;
    try { if (utils && utils.SetClipboardText) { utils.SetClipboardText(s); return true; } } catch (e0) {   }
    try {
        var ie = new ActiveXObject('htmlfile');
        ie.parentWindow.clipboardData.setData('Text', s);
        return true;
    } catch (e1) {   }
    try { if (utils && utils.SetClipboard) { utils.SetClipboard(s); return true; } } catch (e2) {   }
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

function tsHeading(text, h, noFold) {
    return { kind: 'heading', text: text, h: h || tsRowH(), fold: (noFold ? false : true) };
}

var g_ctrl = {
    volume: 0, cursor: 0,
    btn_stop: 0, btn_repeat: 0, btn_shuffle: 0, btn_random: 0, btn_open: 0,
    btn_desktoplyric: 0,
    btn_device: 0, btn_equalizer: 0, btn_rating: 0, btn_scheduler: 0,
    valid: false
};

function tsQueryControl() {
    g_ctrl.querying = true;
    g_ctrl.valid = false;
    try { fw_notify('ts_control_get', 1); } catch (e) {   }
    g_ctrl.querying = false;
}

var g_tb = {
    titleinfo: 0, uppercase: 0, minimenu: 0, search: 0, remember: 0,
    btn_nowplaying: 0, btn_configlayout: 0, btn_rightsidebar: 0,
    btn_lightswitch: 0, btn_fullscreen: 0, btn_themesettings: 0, btn_search: 0,
    duifollow: 0, valid: false
};

function tsQueryTitlebar() {
    g_tb.valid = false;
    try { fw_notify('ts_titlebar_get', 1); } catch (e) {   }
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
	tsMdl2Small._f = null;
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
	try { tsMdl2Small._f = null; } catch (eScS4) {   }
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

var g_ti = { val: 0, valid: false, timer: 0 };

function tsQueryInfo() {
    g_ti.timer = 0;
    try { fw_notify('ts_info_get', 1); } catch (e) {   }
}

function tsQueryInfoLater() {
    if (g_ti.timer) { try { window.ClearTimeout(g_ti.timer); } catch (e0) {   } }
    g_ti.timer = window.SetTimeout(tsQueryInfo, 0);
}

var g_dark = { val: 0, valid: false };

function tsRows() {
    if (g_ts.rows) return g_ts.rows;
    var R = [];

    {
        R.push(tsHeading('全屏壁纸'));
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

    }
    {
        R.push(tsHeading('封面与缓存'));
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
    {
        R.push(tsHeading('窗口与字体'));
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
            getW: function () { return tsInt(window.GetProperty("窗口·宽", 0), 0); },
            getH: function () { return tsInt(window.GetProperty("窗口·高", 0), 0); },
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
            id: 'bottomfade', label: '底部渐隐遮罩（所有与控制栏相邻的面板边界）', desc: '窗口底部渐变压暗，深浅色按主题略有差异；PlaylistFilter 1/2/3 始终不显示，LibraryFilter 跟随开关',
            kind: 'toggle',
            get: function () { return (globalProperties.bottomFade === false) ? 0 : 1; },
            set: function (v) { setGlobalParameter('bottomFade', !!v, true); window.Repaint(); }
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
        R.push(tsHeading('在线更新'));
        R.push({
            id: 'upd_check', label: '检查更新',
            desc: '对比远端清单，只拉取有变动的文件（Eole 与 Lxbox 两目录）',
            kind: 'button', button: '检查',
            get: function () { return 0; }, set: function () {},
            action: function () { tsUpdateCheck(); }
        });
        R.push({ kind: 'note', text: tsUpdState.msg });
        R.push({
            id: 'upd_apply', label: '立即更新',
            desc: '确认后按清单逐个下载、校验并覆盖主题脚本与资源，旧文件先备份到 _update_backup；无需退出 foobar2000',
            kind: 'button', button: '更新',
            get: function () { return 0; }, set: function () {},
            action: function () { tsUpdateApply(); }
        });
        R.push({
            id: 'upd_cancel', label: '取消更新',
            desc: '中止正在进行的在线更新并清理临时下载文件，已替换的文件不会自动回滚',
            kind: 'button', button: '取消',
            get: function () { return 0; }, set: function () {},
            action: function () { tsUpdCancel(); }
        });

        R.push({
            id: 'upd_log', label: '更新日志与备份',
            desc: '_update_backup\\last_update.log 与按时间戳存放的旧文件',
            kind: 'button', button: '打开',
            get: function () { return 0; }, set: function () {},
            action: function () { tsOpenFolder(fb.ProfilePath + '_update_backup'); }
        });
        R.push({
            id: 'gh_eole_x64_蓝奏云', label: 'Eole x64 蓝奏云下载（验证码：hobt）',
            desc: 'https://wwbgz.lanzouu.com/b02z38ft7g　点“打开”会同时把验证码 hobt 复制到剪贴板',
            kind: 'button', button: '打开',
            get: function () { return 0; }, set: function () {},
            action: function () { tsRun('https://wwbgz.lanzouu.com/b02z38ft7g'); tsCopyText('hobt'); }
        });
    }

    for (var i = 0; i < R.length; ++i) {
        if (!R[i].h) R[i].h = tsRowH();
    }

    var secIdx = 0, curSec = null, sections = [], curRows = null;
    for (var k = 0; k < R.length; ++k) {
        if (R[k].kind === 'heading') {
            curSec = 's' + (secIdx++);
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
    var sz = Math.max(9, Math.round(tsFontPx() + 2));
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
    var inset = Math.max(3, Math.round(4 * k));
    var gap = Math.max(2, Math.round(2 * k));
    var h = Math.round(36 * k);
    var maxW = 0;
    for (var i = 0; i < n; ++i) {
        var tw = gr ? tsTextW(gr, secs[i].title, tsTabFont(false)) : 0;
        if (tw > maxW) maxW = tw;
    }
    var pillW = Math.max(Math.round(86 * k), Math.round(maxW + 36 * k));
    var wantW = pillW * n + gap * Math.max(0, n - 1) + inset * 2;
    var maxOuter = Math.max(1, ww - TS_PAD * 2);
    var w = Math.min(maxOuter, wantW);
    var x = Math.round((ww - w) / 2);
    var y = Math.round(10 * k);
    return { x: x, y: y, w: w, h: h, inset: inset, gap: gap };
}
function tsTabLayout(gr) {
    var secs = g_ts.sections || [];
    var g = tsTabsGeom(gr, secs);
    var n = secs.length;
    var innerX = g.x + g.inset;
    var innerW = Math.max(1, g.w - g.inset * 2);
    var avail = Math.max(1, innerW - g.gap * Math.max(0, n - 1));
    var base = n > 0 ? Math.floor(avail / n) : 0;
    var rem = n > 0 ? (avail - base * n) : 0;
    var cy = g.y + g.inset;
    var ch = Math.max(1, g.h - g.inset * 2);
    var items = [];
    var cx = innerX;
    for (var i = 0; i < n; ++i) {
        var cw = base + (i < rem ? 1 : 0);
        items.push({ id: secs[i].id, title: secs[i].title, x: cx, y: cy, w: cw, h: ch });
        cx += cw + g.gap;
    }
    return { outer: g, items: items };
}
function tsHeaderH() {
    var k = tsK();
    return Math.round(10 * k) + Math.round(36 * k) + Math.round(12 * k);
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

function tsCapsulePath(x, y, w, h) {
    var r = Math.min(w, h) / 2;
    var cy = y + h / 2;
    var lx = x + r, rx = x + w - r;
    var seg = 32;
    var pts = [];
    var i, a;
    for (i = 0; i <= seg; ++i) {
        a = -Math.PI / 2 + Math.PI * i / seg;
        pts.push(rx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    for (i = 0; i <= seg; ++i) {
        a = Math.PI / 2 + Math.PI * i / seg;
        pts.push(lx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    return pts;
}

function tsFillCapsule(gr, x, y, w, h, color) {
    x = Math.round(x); y = Math.round(y);
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    try {
        gr.FillPolygon(color, 1, tsCapsulePath(x, y, w, h));
        return;
    } catch (eCapPoly) {   }
    var d = Math.min(w, h), half = Math.floor(d / 2);
    var rw = Math.max(0, w - half * 2);
    try {
        if (rw > 0) gr.FillSolidRect(x + half, y, rw, h, color);
        if (half > 0) {
            gr.PushClip(x, y, half, h);
            gr.FillEllipse(x, y, d, d, color);
            gr.PopClip();
            gr.PushClip(x + w - half, y, half, h);
            gr.FillEllipse(x + w - d, y, d, d, color);
            gr.PopClip();
        }
    } catch (eCap) {
        try { gr.PopClip(); } catch (eCapPop) {   }
        try { gr.FillSolidRect(x, y, w, h, color); } catch (eCap2) {   }
    }
}

function tsStrokeCapsule(gr, x, y, w, h, color) {
    x = Math.round(x); y = Math.round(y);
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h));
    var lw = Math.max(1, Math.round(tsK()));
    var inset = lw / 2;
    try {
        var sw = Math.max(1, w - lw), sh = Math.max(1, h - lw);
        gr.DrawPolygon(color, lw, tsCapsulePath(x + inset, y + inset, sw, sh));
        return;
    } catch (eStrPoly) {   }
    var r = Math.max(1, (h - 1) / 2);
    var rr = Math.max(0, r - inset);
    var cy = y + (h - 1) / 2;
    var lx = x + r, rx = x + w - 1 - r;
    var top = cy - rr, bot = cy + rr;
    var ed = Math.max(1, Math.round(2 * rr));
    var exL = Math.round(x + inset);
    var exR = Math.round(x + w - h + inset);
    var ey = Math.round(y + inset);
    try {
        gr.DrawLine(Math.round(lx), Math.round(top), Math.round(rx), Math.round(top), lw, color);
        gr.DrawLine(Math.round(lx), Math.round(bot), Math.round(rx), Math.round(bot), lw, color);
        var clipL = Math.max(1, Math.ceil(lx) - x + 1);
        gr.PushClip(x, y, clipL, h);
        gr.DrawEllipse(exL, ey, ed, ed, lw, color);
        gr.PopClip();
        var rxStart = Math.floor(rx);
        gr.PushClip(rxStart, y, Math.max(1, x + w - rxStart), h);
        gr.DrawEllipse(exR, ey, ed, ed, lw, color);
        gr.PopClip();
    } catch (eStr) {
        try { gr.PopClip(); } catch (eStr2) {   }
    }
}
function tsTabCurrentRect() {
    var now = Date.now();
    var a = g_ts.tabAnim;
    if (a) {
        var t = (now - a.start) / a.dur;
        if (t >= 1) {
            g_ts.tabAnim = null;
            return { x: a.toX, y: a.y, w: a.toW, h: a.h };
        }
        var e = 1 - Math.pow(1 - t, 3);
        return { x: a.fromX + (a.toX - a.fromX) * e, y: a.y, w: a.fromW + (a.toW - a.fromW) * e, h: a.h };
    }
    var items = g_ts.tabItems || [];
    for (var i = 0; i < items.length; ++i) {
        if (items[i].id === g_ts.section) return { x: items[i].x, y: items[i].y, w: items[i].w, h: items[i].h };
    }
    return null;
}

function tsTabAnimKick() {
    if (g_ts.tabTimer) return;
    g_ts.tabTimer = window.SetInterval(function () {
        try { window.Repaint(); } catch (eTR0) {   }
        if (!g_ts.tabAnim || Date.now() - g_ts.tabAnim.start >= g_ts.tabAnim.dur) {
            try { window.ClearInterval(g_ts.tabTimer); } catch (eTR1) {   }
            g_ts.tabTimer = 0;
            try { window.Repaint(); } catch (eTR2) {   }
        }
    }, 16);
}

function tsDrawTabs(gr, c) {
    var L = tsTabLayout(gr);
    if (!L.items.length) return;
    g_ts.tabItems = L.items;
    try { gr.SetSmoothingMode(2); } catch (eSm0) {   }
    var o = L.outer;
    tsFillCapsule(gr, o.x, o.y, o.w, o.h, c.ctrlBg);
    tsStrokeCapsule(gr, o.x, o.y, o.w, o.h, c.ctrlBorder);
    var i;
    for (i = 0; i < L.items.length; ++i) {
        var it = L.items[i];
        var hov = tsMouseIn(it.x, it.y, it.w, it.h);
        if (it.id !== g_ts.section && hov) {
            tsFillCapsule(gr, it.x, it.y, it.w, it.h, c.ctrlBgHover);
        }
        g_ts.hits.push({ id: 'tab_' + it.id, x: it.x, y: it.y, w: it.w, h: it.h, kind: 'tab', section: it.id });
    }
    var ar = tsTabCurrentRect();
    if (ar) {
        tsFillCapsule(gr, ar.x - 1, ar.y - 1, ar.w + 2, ar.h + 2, c.tabActiveGlow);
        tsFillCapsule(gr, ar.x, ar.y, ar.w, ar.h, c.accent);
        tsStrokeCapsule(gr, ar.x, ar.y, ar.w, ar.h, c.tabActiveBorder);
    }
    for (i = 0; i < L.items.length; ++i) {
        var it2 = L.items[i];
        var active = (it2.id === g_ts.section);
        var hov2 = tsMouseIn(it2.x, it2.y, it2.w, it2.h);
        tsText(gr, it2.title, tsTabFont(false), active ? c.accentText : (hov2 ? c.tabTextHover : c.tabText),
            it2.x + 4, it2.y, Math.max(1, it2.w - 8), it2.h,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
    }
    try { gr.SetSmoothingMode(0); } catch (eSm1) {   }
}

function tsDrawRow(gr, c, row, cr, y) {
    if (row.kind === 'divider') {
        var dy = y + Math.floor(row.h / 2);
        gr.FillSolidRect(cr.x, dy, cr.w, Math.max(1, Math.round(tsK())), c.on);
        return;
    }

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

function tsDrawMiniMenu(gr, c, row, rightX, y) {
    var k = tsK();
    var mw = Math.round(78 * k), bh = Math.round(30 * k);
    var bx = rightX - mw, by = y + Math.round((row.h - bh) / 2);
    var cur = 0;
    try { cur = tsInt(row.menuGet(), 0); } catch (eMC) { cur = 0; }
    var lab = (row.menuLabels && row.menuLabels[cur] !== undefined) ? row.menuLabels[cur] : '';
    var hov = tsMouseIn(bx, by, mw, bh);
    gr.FillSolidRect(bx, by, mw, bh, hov ? c.ctrlBgHover : c.ctrlBg);
    gr.DrawRect(bx, by, mw - 1, bh - 1, 1.0, hov ? c.accent : c.ctrlBorder);
    tsText(gr, lab, tsFont('min1'), c.text, bx + 10, by, mw - 30, bh,
        DT_LEFT | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
    tsText(gr, '\u25BE', tsFont('min1'), c.sub, bx + mw - 20, by, 12, bh,
        DT_CENTER | DT_VCENTER | DT_NOPREFIX);
    var left = bx;
    if (row.menuPrefix) {
        var pw = Math.round(tsTextW(gr, row.menuPrefix, tsFont('min1'))) + Math.round(10 * k);
        tsText(gr, row.menuPrefix, tsFont('min1'), c.sub, bx - pw, by, pw - Math.round(6 * k), bh,
            DT_RIGHT | DT_VCENTER | DT_NOPREFIX);
        left = bx - pw;
    }
    return { left: left, menu: { x: bx, y: by, w: mw, h: bh } };
}

function tsIconGlyph(it) {
    var g = it && it.glyph;
    if (!g) return '';
    if (g === 'lightswitch') return tsIsDark() ? '\uE708' : '\uE706';
    if (g === 'nowplaying') {
        try { return getNowPlayingState() == 1 ? '\uE89F' : '\uE8A0'; }
        catch (eNP) { return '\uE8A0'; }
    }
    return g;
}
function tsIconGlyphFont() {
    var px = Math.max(12, Math.round(20 * tsK()));
    if (!tsIconGlyphFont._f || tsIconGlyphFont._s !== px) {
        try { tsIconGlyphFont._f = gdi.Font(TS_MDL2, px); } catch (eIG) { tsIconGlyphFont._f = null; }
        tsIconGlyphFont._s = px;
    }
    return tsIconGlyphFont._f;
}

function tsDrawControl(gr, c, row, cr, y) {
    var right = cr.x + cr.w;

    if (row.kind === 'choice') {
        var sg = tsDrawSegs(gr, c, row, right, y);
        return { x: sg.x, y: sg.y, w: sg.w, h: sg.h, type: 'segs', segs: sg.segs };

    } else if (row.kind === 'button_choice') {
        var sg2 = tsDrawSegs(gr, c, row, right, y);
        var kb2 = tsK();
        var bw2 = Math.round(tsTextW(gr, row.button || '', tsFont('min1'))) + Math.round(30 * kb2);
        var bh2 = Math.round(28 * kb2);
        var bx2 = sg2.x - Math.round(14 * kb2) - bw2;
        var by2 = y + Math.round((row.h - bh2) / 2);
        var bHov = tsMouseIn(bx2, by2, bw2, bh2);
        gr.FillSolidRect(bx2, by2, bw2, bh2, bHov ? c.ctrlBgHover : c.ctrlBg);
        gr.DrawRect(bx2, by2, bw2 - 1, bh2 - 1, 1.0, bHov ? c.accent : c.ctrlBorder);
        tsText(gr, row.button || '', tsFont('min1'), c.value, bx2, by2, bw2, bh2,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
        return {
            x: bx2, y: sg2.y, w: (right - bx2), h: sg2.h, type: 'buttonSegs',
            button: { x: bx2, y: by2, w: bw2, h: bh2 }, segs: sg2.segs
        };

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
        gr.FillSolidRect(wBox.x, ysp, vwsp, chsp, tsMouseIn(wBox.x, ysp, vwsp, chsp) ? c.ctrlBgHover : c.ctrlBg);
        tsText(gr, vwv > 0 ? vwv + ' px' : '宽', tsFont('min1'), c.value, wBox.x, ysp, vwsp, chsp, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        tsText(gr, '\u00D7', tsFont('min1'), c.sub, xsp + vwsp + gsp, ysp, sepsp, chsp, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        gr.FillSolidRect(hBox.x, ysp, vwsp, chsp, tsMouseIn(hBox.x, ysp, vwsp, chsp) ? c.ctrlBgHover : c.ctrlBg);
        tsText(gr, vhv > 0 ? vhv + ' px' : '高', tsFont('min1'), c.value, hBox.x, ysp, vwsp, chsp, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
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
        gr.FillSolidRect(sx + bw + gap, sy, vw, chh, c.ctrlBg);
        var txt = '';
        try {
            var sv = tsInt(row.get(), 0);
            txt = row.format ? row.format(sv) : String(sv);
        } catch (eS) { txt = ''; }
        tsText(gr, txt, tsFont('min1'), c.value, sx + bw + gap, sy, vw, chh,
            DT_CENTER | DT_VCENTER | DT_NOPREFIX | DT_END_ELLIPSIS);
        gr.FillSolidRect(plus.x, sy, bw, chh, tsMouseIn(plus.x, sy, bw, chh) ? c.ctrlBgHover : c.ctrlBg);
        tsText(gr, '+', tsFont('plus1'), c.text, plus.x, sy, bw, chh, DT_CENTER | DT_VCENTER | DT_NOPREFIX);
        return { x: sx, y: sy, w: tot, h: chh, type: 'step', minus: minus, plus: plus, value: { x: sx + bw + gap, y: sy, w: vw, h: chh } };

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

    } else if (row.kind === 'menu_tri') {
        var kt = tsK();
        var lblT = (row.labels && row.labels.length === 3) ? row.labels : ['左', '中', '右'];
        var tri = tsDrawTriButtons(gr, c, row, right, y, kt);
        var mm = tsDrawMiniMenu(gr, c, row, tri.x - Math.round(16 * kt), y);
        return {
            x: mm.left, y: Math.min(mm.menu.y, tri.y),
            w: (right - mm.left), h: Math.max(mm.menu.h, tri.h),
            type: 'menuTri', menu: mm.menu, items: tri.items
        };

    } else if (row.kind === 'btn3') {
        var tri3 = tsDrawTriButtons(gr, c, row, right, y, tsK());
        return { x: tri3.x, y: tri3.y, w: tri3.w, h: tri3.h, type: 'btn3', items: tri3.items };

    } else if (row.kind === 'menu_toggle') {
        var km = tsK();
        var tw2 = Math.round(100 * km), th2 = Math.round(42 * km);
        var tx2 = right - tw2;
        var ty2 = y + Math.round((row.h - th2) / 2);
        var on2 = false;
        try { on2 = !!row.get(); } catch (eO2) { on2 = false; }
        var g2 = tsMdl2Font();
        var gc2 = on2 ? c.on : (tsMouseIn(tx2, ty2, tw2, th2) ? c.text : c.sub);
        if (g2) tsText(gr, on2 ? '\uF19F' : '\uF19E', g2, gc2,
            tx2, ty2, tw2, th2, DT_CENTER | DT_VCENTER | DT_SINGLELINE);

        var mm2 = tsDrawMiniMenu(gr, c, row, tx2 - Math.round(16 * km), y);
        return {
            x: mm2.left, y: Math.min(mm2.menu.y, ty2),
            w: (tx2 + tw2) - mm2.left, h: Math.max(mm2.menu.h, th2),
            type: 'menuToggle', menu: mm2.menu,
            toggle: { x: tx2, y: ty2, w: tw2, h: th2 }
        };

    } else if (row.kind === 'iconbar') {
        var ki = tsK();
        var list = row.icons || [];
        var n = list.length;
        if (!n) return null;
        var padI = Math.round(6 * ki);
        var maxI = Math.round(22 * ki);
        var cell = maxI + padI * 2;
        var gapI = padI;
        var avail = Math.max(Math.round(90 * ki), cr.w - Math.round(140 * ki));
        var totI = cell * n + gapI * (n - 1);
        if (totI > avail && n > 1) {
            gapI = Math.floor((avail - cell * n) / (n - 1));
            if (gapI < 1) gapI = 1;
            totI = cell * n + gapI * (n - 1);
        }
        var sxI = right - totI;
        var syI = y + Math.round((row.h - cell) / 2);
        var items = [];
        for (var ii = 0; ii < n; ++ii) {
            var it = list[ii] || {};
            var ixI = sxI + ii * (cell + gapI);
            var onI = false;
            try { onI = !!row.get(it.key); } catch (eGi) { onI = false; }

            var gs = tsIconGlyph(it);
            var gfI = gs ? tsIconGlyphFont() : null;
            if (gs && gfI) {
                var gcolI = onI ? c.text : c.sub;
                tsText(gr, gs, gfI, gcolI, ixI, syI, cell, cell,
                    DT_CENTER | DT_VCENTER | DT_NOPREFIX);
            } else {
                gr.DrawRect(ixI + padI, syI + padI, cell - padI * 2, cell - padI * 2, 1.0, c.ctrlBorder);
            }
            if (onI) {
                var lwI = (gs && gfI) ? Math.round(16 * ki) : cell - padI * 2;
                if (lwI < Math.round(10 * ki)) lwI = Math.round(10 * ki);
                var lyI = Math.min(y + row.h - Math.round(3 * ki), syI + cell);
                gr.FillSolidRect(ixI + Math.floor((cell - lwI) / 2), lyI, lwI,
                    Math.max(2, Math.round(2 * ki)), c.on);
            }
            items.push({ x: ixI, y: syI, w: cell, h: cell, key: it.key, name: it.name, on: onI });
        }
        return { x: sxI, y: syI, w: totI, h: cell, type: 'icons', items: items };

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
    if (c.type === 'menuToggle') {
        var tg = c.toggle, mn = c.menu;
        return (mn && x >= mn.x - 2 && x < mn.x + mn.w + 2 && y >= mn.y - 2 && y < mn.y + mn.h + 2) ||
               (tg && x >= tg.x && x < tg.x + tg.w && y >= tg.y && y < tg.y + tg.h);
    }
    if (c.type === 'menuTri') {
        var mn3 = c.menu, its3 = c.items || [];
        if (mn3 && x >= mn3.x - 2 && x < mn3.x + mn3.w + 2 && y >= mn3.y - 2 && y < mn3.y + mn3.h + 2) return true;
        for (var i3 = 0; i3 < its3.length; ++i3) {
            var s3 = its3[i3];
            if (x >= s3.x && x < s3.x + s3.w && y >= s3.y && y < s3.y + s3.h) return true;
        }
        return false;
    }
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
        hit.kind === 'tab' || hit.kind === 'tri' || hit.kind === 'sizepair';
}

function tsSelectSection(id) {
    if (!id || g_ts.section === id) return;
    var cur = tsTabCurrentRect();
    var to = null;
    var items = g_ts.tabItems || [];
    for (var i = 0; i < items.length; ++i) {
        if (items[i].id === id) { to = items[i]; break; }
    }
    if (cur && to && (Math.abs(to.x - cur.x) > 0.2 || Math.abs(to.w - cur.w) > 0.2)) {
        g_ts.tabAnim = {
            fromX: cur.x, fromW: cur.w,
            toX: to.x, toW: to.w, y: to.y, h: to.h,
            start: Date.now(), dur: 220
        };
        tsTabAnimKick();
    }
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

function tsOpenListMenu(labels, cur, x, y, onPick) {
    if (!labels || !labels.length) return;
    var menu = window.CreatePopupMenu();
    for (var i = 0; i < labels.length; ++i) menu.AppendMenuItem(MF_STRING, 100 + i, labels[i]);
    menu.CheckMenuRadioItem(100, 99 + labels.length, 100 + tsClamp(tsInt(cur, 0), 0, labels.length - 1));
    var idx = menu.TrackPopupMenu(x, y, 0x0020);
    menu = null;
    if (!(idx >= 100)) return;
    try { onPick(idx - 100); } catch (eP) {   }
}

function tsApplyClick(hit, row, x, y) {
    if (!row) return;

    if (row.kind === 'tri') {
        var its = (hit.ctrl && hit.ctrl.items) ? hit.ctrl.items : [];
        for (var k = 0; k < its.length; ++k) {
            var sl = its[k];
            if (x >= sl.x - 4 && x < sl.x + sl.w + 4 && y >= sl.y - 4 && y < sl.y + sl.h + 4) {
                var cv = 1;
                try { cv = row.get(sl.i) ? 0 : 1; } catch (eGT2) { cv = 1; }
                try { row.set(sl.i, cv); } catch (eST) {   }
                window.Repaint();
                return;
            }
        }
        return;
    }

    if (row.kind === 'button_choice') {
        var cb = hit.ctrl || {};
        if (cb.button && x >= cb.button.x && x < cb.button.x + cb.button.w &&
            y >= cb.button.y && y < cb.button.y + cb.button.h) {
            try { if (row.action) row.action(); } catch (eBS) {   }
            window.Repaint();
            return;
        }
        var segs2 = cb.segs || [], pick2 = -1, bd2 = 1e9;
        for (var i2 = 0; i2 < segs2.length; ++i2) {
            var s2 = segs2[i2];
            if (x >= s2.x && x < s2.x + s2.w) { pick2 = s2.i; bd2 = 0; break; }
            var d2 = (x < s2.x) ? (s2.x - x) : (x - (s2.x + s2.w));
            if (d2 < bd2) { bd2 = d2; pick2 = s2.i; }
        }
        if (pick2 >= 0 && bd2 <= 6) {
            try { row.set(pick2); } catch (eP2) {   }
            window.Repaint();
        }
        return;
    }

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

    if (row.kind === 'iconbar') {
        var ci = hit.ctrl || {};
        var listI = ci.items || [];
        for (var iI = 0; iI < listI.length; ++iI) {
            var sI = listI[iI];
            if (x >= sI.x && x < sI.x + sI.w && y >= sI.y && y < sI.y + sI.h) {
                var onV = 1;
                try { onV = row.get(sI.key) ? 0 : 1; } catch (eGI2) { onV = 1; }
                try { row.set(sI.key, onV); } catch (eSI) {   }
                try { if (g_tb.hasOwnProperty(sI.key)) g_tb[sI.key] = onV; } catch (eS1) {   }
                try { if (g_ctrl.hasOwnProperty(sI.key)) g_ctrl[sI.key] = onV; } catch (eS2) {   }
                window.Repaint();
                return;
            }
        }
        return;
    }

    if (row.kind === 'menu_tri') {
        var ctl3 = hit.ctrl;
        if (!ctl3) return;
        var mn4 = ctl3.menu, its4 = ctl3.items || [], k4;
        if (mn4 && x >= mn4.x - 2 && x < mn4.x + mn4.w + 2 && y >= mn4.y - 2 && y < mn4.y + mn4.h + 2) {
            tsOpenListMenu(row.menuLabels, tsInt(row.menuGet(), 0), x, y, function (i) {
                row.menuSet(i);
                window.Repaint();
            });
            return;
        }
        for (k4 = 0; k4 < its4.length; ++k4) {
            var sl4 = its4[k4];
            if (x >= sl4.x - 4 && x < sl4.x + sl4.w + 4 && y >= sl4.y - 4 && y < sl4.y + sl4.h + 4) {
                var cv4 = 1;
                try { cv4 = row.get(sl4.i) ? 0 : 1; } catch (eGT4) { cv4 = 1; }
                try { row.set(sl4.i, cv4); } catch (eST4) {   }
                window.Repaint();
                return;
            }
        }
        return;
    }

    if (row.kind === 'menu_toggle') {
        var ctl2 = hit.ctrl;
        if (!ctl2) return;
        if (ctl2.toggle && x >= ctl2.toggle.x && x < ctl2.toggle.x + ctl2.toggle.w &&
            y >= ctl2.toggle.y && y < ctl2.toggle.y + ctl2.toggle.h) {
            var tv = 1;
            try { tv = row.get() ? 0 : 1; } catch (eTV) { tv = 1; }
            try { row.set(tv); } catch (eTS) {   }
            window.Repaint();
            return;
        }
        if (ctl2.menu) {
            tsOpenListMenu(row.menuLabels || row.labels, tsInt(row.menuGet(), 0), x, y, function (i) {
                row.menuSet(i);
                window.Repaint();
            });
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
        var curSp = 0;
        try { curSp = tsInt(isH ? row.getH() : row.getW(), 0); } catch (eSZ0) { curSp = 0; }
        var rawSp = null;
        try {
            rawSp = utils.InputBox(window.ID,
                isH ? '输入窗口高度（客户区逻辑像素，0＝不改）' : '输入窗口宽度（客户区逻辑像素，0＝不改）',
                '窗口尺寸', String(curSp), false);
        } catch (eSZ1) { rawSp = null; }
        if (rawSp === null || rawSp === undefined) return;
        var nvSp = tsInt(String(rawSp).replace(/[^\d]/g, ''), curSp);
        if (nvSp < 0) nvSp = 0;
        if (nvSp > 7680) nvSp = 7680;
        if (nvSp === curSp) return;
        try { if (isH) row.setH(nvSp); else row.setW(nvSp); } catch (eSZ2) {   }
        window.Repaint();
        return;
    }
    if (row.kind === 'step') {
        var c = hit.ctrl;
        var cur = 0;
        try { cur = tsInt(row.get(), 0); } catch (e2) { cur = 0; }
        var nv = cur;
        if (row.ask && c.value && x >= c.value.x && x < c.value.x + c.value.w && y >= c.value.y && y < c.value.y + c.value.h) {
            var inp = null;
            try { inp = utils.InputBox(window.ID, '直接输入数值', String(row.label || ''), String(cur), false); } catch (eIn) { inp = null; }
            if (inp === null || inp === undefined) return;
            var nvIn = tsInt(String(inp).replace(/[^\d-]/g, ''), cur);
            if (row.min !== undefined) nvIn = Math.max(row.min, nvIn);
            if (row.max !== undefined) nvIn = Math.min(row.max, nvIn);
            if (nvIn === cur) return;
            try { row.set(nvIn); } catch (eIn2) {   }
            window.Repaint();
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

var g_ts_poll = 0;
function tsPollStart() {
    if (g_ts_poll) return;
    try {
        g_ts_poll = window.SetInterval(function () {
            var inSettings = true;
            try { inSettings = main_panel_state.isEqual(6); } catch (eMS) { inSettings = true; }
            if (!inSettings) return;
            tsQueryControl();
            tsQueryTitlebar();
        }, 800);
    } catch (ePS) { g_ts_poll = 0; }
}

function on_size(w, h) {
    fw_setResizeBg();
    tsPollStart();
    tsRowHNormalize();    
    ww = Math.max(1, w);
    wh = Math.max(1, h);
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
    if (!ww || !wh) return;
    var c = tsColors();
    try { window.SupportPseudoTransparency = true; } catch (ePTTS) {   }
    try { window.EraseOnRepaint = false; } catch (eERTS) {   }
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
    tsMdl2Small._f = null;
    g_ts.rows = null;           
    var cr = tsContentRect();
    var max = Math.max(0, g_ts.contentH - cr.h);
    g_ts.scroll = Math.round(tsClamp(g_ts.scroll, 0, max));
    window.Repaint();
}

function on_mouse_wheel(step, stepstrait, delta) {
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
    tsMdl2Small._f = null;
    window.Repaint();
}

function darkApply(area, val) {
	var v = val ? 1 : 0;
	try {
		if (area === 'library' || area === 'all') darklib_state.value = v;
		if (area === 'playlists' || area === 'all') darkplaylist_state.value = v;
		if (area === 'bio' || area === 'all') darkbio_state.value = v;
		if (area === 'visualization' || area === 'all') darklxbox_state.value = v;
		if (area === 'all') { g_dark.val = v; g_dark.valid = true; }
	} catch (eD1) {   }
	try { window.Repaint(); } catch (eD2) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (name === 'interface_scaling_mode') { tsRefreshScalingLocal(info); return; }
    if (/^(trackinfos|nowplaying)/.test(name)) { g_ti.valid = false; tsQueryInfoLater(); }
    if (/^dark(lib|playlist|bio|lxbox)_state$/.test(name)) g_dark.valid = false;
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
                window.SupportPseudoTransparency = (info === true || Number(info) === 1);
                if (typeof get_colors_global === 'function') get_colors_global(tsIsDark());
            } catch (eFW) {   }
            break;
        case 'fullscreenWallpaperRepaint':
            try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
            break;
        case 'ts_control_refresh':
            tsQueryControl();
            g_ts.rows = null;
            window.Repaint();
            break;
        case 'ts_titlebar_refresh':
            tsQueryTitlebar();
            g_ts.rows = null;
            window.Repaint();
            break;
        case 'ts_control_state':
            if (info && typeof info === 'object') {
                var chC = false;
                var setC = function (kC, vC) {
                    vC = tsInt(vC, 0);
                    if (g_ctrl[kC] !== vC) { g_ctrl[kC] = vC; chC = true; }
                };
                setC('volume', info.volume);
                setC('cursor', info.cursor);
                setC('btn_stop', info.btn_stop);
                setC('btn_repeat', info.btn_repeat);
                setC('btn_shuffle', info.btn_shuffle);
                setC('btn_random', info.btn_random);
                setC('btn_open', info.btn_open);
                setC('btn_desktoplyric', info.btn_desktoplyric);
                setC('btn_device', info.btn_device);
                setC('btn_equalizer', info.btn_equalizer);
                setC('btn_rating', info.btn_rating);
                setC('btn_scheduler', info.btn_scheduler);
                g_ctrl.valid = true;
                if (chC) {
                    g_ts.rows = null;
                    window.Repaint();
                }
            }
            break;
        case 'ts_info_state':
            g_ti.val = tsInt(info, 0);
            g_ti.valid = true;
            g_ts.rows = null;
            window.Repaint();
            break;
        case 'ts_titlebar_state':
            if (info && typeof info === 'object') {
                var chT = false;
                for (var tbK in g_tb) {
                    if (!g_tb.hasOwnProperty(tbK) || tbK === 'valid') continue;
                    var vT = tsInt(info[tbK], 0);
                    if (g_tb[tbK] !== vT) { g_tb[tbK] = vT; chT = true; }
                }
                g_tb.valid = true;
                if (chT) {
                    g_ts.rows = null;
                    window.Repaint();
                }
            }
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
try { tsQueryControl(); } catch (eQC) {   }
try { tsQueryTitlebar(); } catch (eQT) {   }
try { tsQueryInfo(); } catch (eQI) {   }

window.SetTimeout(function () { try { window.Repaint(); } catch (e) {   } }, 300);

function tsAnnounce() {
    try { fw_notify('ts_panel_ready', 1); } catch (eA) {   }
}
try {
    tsAnnounce();
    window.SetTimeout(tsAnnounce, 800);
    window.SetTimeout(tsAnnounce, 2500);
} catch (eAnn) {   }

var TS_UPD_MANIFEST_URLS = [
    'https://raw.githubusercontent.com/zjpjp/foobar2000-Eole-dui/main/update_manifest.json',
    'https://cdn.jsdelivr.net/gh/zjpjp/foobar2000-Eole-dui@main/update_manifest.json'
];
var tsUpdState = { checked: false, version: '', upd: 0, add: 0, del: 0,
    msg: '尚未检查更新。检查只读取远端清单，不会改动任何文件。' };
var tsUpdManifest = null;
var tsUpdJob = null;
var TS_UPD_SKIP_EXT = ['.dll', '.exe', '.msi', '.pdb'];

var tsUpdChecking = false;

function tsUpdFetchText(url, timeoutMs) {
    return new Promise(function (resolve) {
        var settled = false, task = null, timer = null;
        function done(obj) {
            if (settled) return;
            settled = true;
            if (timer) { clearTimeout(timer); timer = null; }
            resolve(obj);
        }
        try {
            if (typeof http === 'undefined' || !http.RequestAsync) {
                done({ body: null, error: '当前 JSplitter 版本不支持异步网络请求' });
                return;
            }
            task = http.RequestAsync(url, {
                Method: 'GET',
                Headers: { 'User-Agent': 'Eole-Theme-Updater' }
            });
            timer = setTimeout(function () {
                try { task.Abort(); } catch (eAb) {   }
                done({ body: null, error: 'timeout' });
            }, timeoutMs || 12000);
            task.Result.then(function (res) {
                if (res && res.Status === 200 && res.Body) done({ body: String(res.Body), error: '' });
                else done({ body: null, error: 'HTTP ' + (res ? res.Status : '?') });
            }).catch(function (err) {
                var msg = (err && err.name === 'AbortError') ? 'timeout' : String((err && err.message) || err || 'network');
                done({ body: null, error: msg });
            });
        } catch (e) {
            done({ body: null, error: String(e) });
        }
    });
}

function tsUpdUseManifest(txt) {
    var m = null;
    try { m = JSON.parse(txt); } catch (e) {   }
    tsUpdManifest = m;
    if (!m || !m.files || !m.files.length) {
        tsUpdManifest = null;
        tsUpdState = { checked: false, version: '', upd: 0, add: 0, del: 0,
            msg: '更新清单解析失败，请联系维护者。' };
        tsUpdRebuild();
        return false;
    }
    var upd = 0, add = 0, del = 0;
    var hasMd5 = false;
    try { hasMd5 = (typeof utils.MD5FromFile === 'function'); } catch (eMd5) { hasMd5 = false; }
    for (var k = 0; k < m.files.length; k++) {
        var rel = String(m.files[k].path);
        var mt = tsUpdLocalMtime(rel);
        if (mt < 0) { add++; continue; }
        var same = false;
        if (hasMd5) {
            try {
                var h = String(utils.MD5FromFile(fb.ProfilePath + rel.replace(/\//g, '\\'))).toLowerCase();
                var m1 = String(m.files[k].md5 || '').toLowerCase();
                var m2 = String(m.files[k].md5lf || '').toLowerCase();
                same = (h === m1) || (!!m2 && h === m2);
            } catch (e5) { same = false; }
        }
        if (!same && !hasMd5) {
            var rm = parseInt(m.files[k].mtime, 10);
            if (!isFinite(rm)) rm = 0;
            same = (mt >= rm);
        }
        if (!same) upd++;
    }
    if (m.removed) {
        for (var r = 0; r < m.removed.length; r++) {
            var rr = m.removed[r];
            var rp = (typeof rr === 'string') ? rr : (rr && rr.path);
            if (rp && tsUpdLocalMtime(String(rp)) >= 0) del++;
        }
    }
    var ver = String(m.version || '未知');
    var msg;
    if (upd + add + del === 0) {
        msg = '已是最新（远端版本 ' + ver + '）。';
    } else {
        msg = '远端版本 ' + ver + '：更新 ' + upd + ' 个，新增 ' + add + ' 个，移除 ' + del +
              ' 个。点“立即更新”即可下载替换，过程中无需退出 foobar2000，重启后生效。';
    }
    tsUpdState = { checked: true, version: ver, upd: upd, add: add, del: del, msg: msg };
    tsUpdRebuild();
    return true;
}

async function tsUpdateCheck() {
    if (tsUpdChecking) return false;
    tsUpdChecking = true;
    tsUpdState = { checked: false, version: '', upd: 0, add: 0, del: 0, msg: '正在获取更新清单…' };
    tsUpdRebuild();
    try {
        var txt = null, lastErr = '';
        for (var i = 0; i < TS_UPD_MANIFEST_URLS.length; i++) {
            var r = await tsUpdFetchText(TS_UPD_MANIFEST_URLS[i], 12000);
            if (r && r.body) { txt = r.body; break; }
            lastErr = r ? r.error : '';
        }
        if (!txt) {
            tsUpdManifest = null;
            tsUpdState = { checked: false, version: '', upd: 0, add: 0, del: 0,
                msg: (lastErr === 'timeout') ? '获取更新清单超时，请检查网络或代理后重试。'
                    : '无法获取更新清单（网络或代理问题），请稍后再试。' };
            tsUpdRebuild();
            return false;
        }
        return tsUpdUseManifest(txt);
    } catch (eChk) {
        tsUpdManifest = null;
        tsUpdState = { checked: false, version: '', upd: 0, add: 0, del: 0,
            msg: '检查更新失败：' + String((eChk && eChk.message) || eChk) };
        tsUpdRebuild();
        return false;
    } finally {
        tsUpdChecking = false;
    }
}

function tsUpdLocalMtime(rel) {
    try {
        var fso = new ActiveXObject('Scripting.FileSystemObject');
        var f = fso.GetFile(fb.ProfilePath + String(rel).replace(/\//g, '\\'));
        return Math.floor(new Date(f.DateLastModified).getTime() / 1000);
    } catch (e) { return -1; }
}

function tsUpdRebuild() {
    g_ts.rows = null;
    window.Repaint();
}

function tsUpdNorm(rel) { return String(rel).replace(/\//g, '\\'); }

function tsUpdFso() {
    try { return new ActiveXObject('Scripting.FileSystemObject'); } catch (e) { return null; }
}

function tsUpdMkdirs(path) {
    var fso = tsUpdFso();
    if (!fso) return false;
    var full = String(path).replace(/[\\\/]+$/, '');
    if (!full) return false;
    var parts = full.split('\\');
    var cur = '';
    for (var i = 0; i < parts.length; i++) {
        if (i === 0) { cur = parts[0] + '\\'; continue; }
        if (!parts[i]) continue;
        cur = (cur.charAt(cur.length - 1) === '\\') ? cur + parts[i] : cur + '\\' + parts[i];
        try { if (!fso.FolderExists(cur)) fso.CreateFolder(cur); } catch (e) {   }
    }
    return true;
}

function tsUpdHash(path) {
    try { return String(utils.MD5FromFile(path)).toLowerCase(); } catch (e) { return ''; }
}

function tsUpdSameMd5(h, f) {
    if (!h) return false;
    var a = String(f.md5 || '').toLowerCase();
    var b = String(f.md5lf || '').toLowerCase();
    return (h === a) || (!!b && h === b);
}

function tsUpdSkipRel(rel) {
    var s = String(rel).toLowerCase();
    for (var i = 0; i < TS_UPD_SKIP_EXT.length; i++) {
        var ext = TS_UPD_SKIP_EXT[i];
        if (s.length > ext.length && s.substr(s.length - ext.length) === ext) return true;
    }
    return false;
}

function tsUpdPlan(m, prof) {
    var upd = [], add = [], del = [];
    var files = (m && m.files) ? m.files : [];
    for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var rel = String(f.path || '');
        if (!rel || tsUpdSkipRel(rel)) continue;
        var target = prof + '\\' + tsUpdNorm(rel);
        if (!utils.FileExists(target)) { add.push(f); continue; }
        if (!tsUpdSameMd5(tsUpdHash(target), f)) upd.push(f);
    }
    if (m && m.removed) {
        for (var r = 0; r < m.removed.length; r++) {
            var rr = m.removed[r];
            var rp = (typeof rr === 'string') ? rr : (rr && rr.path);
            if (!rp) continue;
            if (utils.FileExists(prof + '\\' + tsUpdNorm(rp))) del.push(String(rp));
        }
    }
    return { upd: upd, add: add, del: del };
}

function tsUpdLog(msg) {
    if (tsUpdJob) tsUpdJob.log.push(msg);
}

function tsUpdReport(msg) {
    try { utils.MessageBox(msg, 'Eole 主题更新', 0x40, 0x40); return; } catch (e) {   }
    try { var wsh = new ActiveXObject('WScript.Shell'); wsh.Popup(msg, 0, 'Eole 主题更新', 0x40); } catch (e2) {   }
}

function tsUpdAskYes(msg) {
    try { return utils.MessageBox(msg, 'Eole 主题更新', 0x4, 0x20); } catch (e) {   }
    try { var wsh = new ActiveXObject('WScript.Shell'); return wsh.Popup(msg, 0, 'Eole 主题更新', 0x4 + 0x20); } catch (e2) { return 7; }
}

function tsUpdRestartFoobar() {
    try {
        var root = String(fb.FoobarPath || '');
        if (!root) return false;
        if (root.charAt(root.length - 1) !== '\\') root += '\\';
        var exe = root + 'foobar2000.exe';
        var fso = tsUpdFso();
        if (fso && !fso.FileExists(exe)) return false;
        var cmd = 'cmd /c ping -n 3 127.0.0.1 >nul & start "" "' + exe + '"';
        new ActiveXObject('WScript.Shell').Run(cmd, 0, false);
        return true;
    } catch (e) { return false; }
}

function tsUpdBegin() {
    if (tsUpdJob) {
        tsUpdState.msg = '更新正在进行中，请等待完成。';
        tsUpdRebuild();
        return;
    }
    var m = tsUpdManifest;
    if (!m) {
        tsUpdState.msg = '还没有可用的更新清单，请先点「检查更新」。';
        tsUpdRebuild();
        return;
    }
    var prof = String(fb.ProfilePath).replace(/[\\\/]+$/, '');
    var plan = tsUpdPlan(m, prof);
    var list = plan.add.concat(plan.upd);
    if (!list.length && !plan.del.length) {
        tsUpdState.msg = '已是最新（远端版本 ' + String(m.version || '未知') + '），无需更新。';
        tsUpdRebuild();
        return;
    }
    var base = m.base || [];
    if (!base.length) {
        tsUpdState.msg = '更新清单缺少下载源（base），无法更新。';
        tsUpdRebuild();
        return;
    }
    var ver = String(m.version || 'unknown');
    tsUpdJob = {
        prof: prof,
        ver: ver,
        tmp: prof + '\\_update_tmp',
        bak: prof + '\\_update_backup\\' + ver.replace(/[^0-9A-Za-z._-]/g, '_'),
        list: list,
        del: plan.del,
        base: base,
        idx: 0, ok: 0, removed: 0, fail: [],
        srcIdx: 0,
        curTmp: '', curRel: '',
        cancelled: false, task: null,
        log: []
    };
    tsUpdMkdirs(tsUpdJob.tmp);
    tsUpdMkdirs(tsUpdJob.bak);
    tsUpdLog('START ' + ver + ' 待处理 ' + list.length + ' 个，移除 ' + plan.del.length + ' 个');
    tsUpdState.msg = '正在更新：共 ' + list.length + ' 个文件…';
    tsUpdRebuild();
    tsUpdNext();
}

function tsUpdSetProgress(job, text) {
    if (!job || job.cancelled) return;
    var now = Date.now();
    if (now - (job.lastMsgAt || 0) < 150) return;
    job.lastMsgAt = now;
    tsUpdState.msg = text;
    tsUpdRebuild();
}

function tsUpdDownload(job, url, dest) {
    return new Promise(function (resolve) {
        var settled = false, task = null, timer = null;
        function finish(r) {
            if (settled) return;
            settled = true;
            if (timer) { clearTimeout(timer); timer = null; }
            if (job.task === task) job.task = null;
            resolve(r);
        }
        function armTimer() {
            if (timer) clearTimeout(timer);
            timer = setTimeout(function () {
                try { if (task) task.Abort(); } catch (eAb) {   }
                finish({ ok: false, error: '下载超时' });
            }, 30000);
        }
        try {
            if (typeof http === 'undefined' || !http.DownloadAsync) {
                finish({ ok: false, error: '当前 JSplitter 版本不支持异步下载' });
                return;
            }
            var baseMsg = '正在下载 ' + (job.idx + 1) + ' / ' + job.list.length + '：' + job.curRel;
            task = http.DownloadAsync(url, dest, {
                Headers: { 'User-Agent': 'Eole-Theme-Updater' },
                OnProgress: function (p) {
                    if (job.cancelled) return;
                    try {
                        armTimer();
                        var tail = '';
                        if (p && p.DownloadTotal > 0)
                            tail = '（' + Math.floor(100 * p.Downloaded / p.DownloadTotal) + '%）';
                        else if (p && p.Downloaded > 0)
                            tail = '（' + Math.floor(p.Downloaded / 1024) + ' KB）';
                        tsUpdSetProgress(job, baseMsg + tail);
                    } catch (ePr) {   }
                }
            });
            job.task = task;
            armTimer();
            task.Result.then(function (res) {
                finish({ ok: true, path: (res && res.Path) ? String(res.Path) : dest });
            }).catch(function (err) {
                var msg = (err && err.name === 'AbortError') ? '已取消'
                    : String((err && err.message) || err || '网络错误');
                finish({ ok: false, error: msg });
            });
        } catch (e) {
            finish({ ok: false, error: '无法发起下载：' + e });
        }
    });
}

function tsUpdCancel() {
    var job = tsUpdJob;
    if (!job) {
        tsUpdState.msg = '当前没有正在进行的更新。';
        tsUpdRebuild();
        return;
    }
    if (job.cancelled) return;
    job.cancelled = true;
    try { if (job.task) job.task.Abort(); } catch (eC) {   }
    tsUpdState.msg = '正在取消更新…';
    tsUpdRebuild();
}

async function tsUpdNext() {
    var job = tsUpdJob;
    if (!job) return;
    if (job.cancelled) { tsUpdFinish(true); return; }
    if (job.idx >= job.list.length) { tsUpdDoRemoved(); return; }
    var f = job.list[job.idx];
    var rel = String(f.path || '');
    var tmpFile = job.tmp + '\\dl_' + job.idx + '.tmp';
    try {
        var fso = tsUpdFso();
        if (fso && fso.FileExists(tmpFile)) fso.DeleteFile(tmpFile, true);
    } catch (e0) {   }
    job.curTmp = tmpFile;
    job.curRel = rel;
    job.lastMsgAt = 0;
    tsUpdState.msg = '正在下载 ' + (job.idx + 1) + ' / ' + job.list.length + '：' + rel;
    tsUpdRebuild();
    var url = String(job.base[job.srcIdx] || '') + rel;
    var r = await tsUpdDownload(job, url, tmpFile);
    if (tsUpdJob !== job) return;
    if (job.cancelled) { tsUpdFinish(true); return; }
    if (!r || !r.ok) {
        if (job.srcIdx + 1 < job.base.length) { job.srcIdx++; tsUpdNext(); return; }
        tsUpdFileFail((r && r.error) ? r.error : '下载失败');
        return;
    }

    if (!tsUpdSameMd5(tsUpdHash(job.curTmp), f)) {
        if (job.srcIdx + 1 < job.base.length) { job.srcIdx++; tsUpdNext(); return; }
        tsUpdFileFail('校验失败（MD5 不匹配）');
        return;
    }

    var rel2 = job.curRel;
    var target = job.prof + '\\' + tsUpdNorm(rel2);
    var dir = target.substr(0, target.lastIndexOf('\\'));
    var okWrite = false;
    try {
        var fso2 = tsUpdFso();
        if (fso2) {
            tsUpdMkdirs(dir);
            if (fso2.FileExists(target)) {
                var bakFile = job.bak + '\\' + tsUpdNorm(rel2);
                tsUpdMkdirs(bakFile.substr(0, bakFile.lastIndexOf('\\')));
                try { fso2.CopyFile(target, bakFile, true); } catch (eBak) { tsUpdLog('WARN 备份失败 ' + rel2); }
            }
            fso2.CopyFile(job.curTmp, target, true);
            okWrite = fso2.FileExists(target);
        }
    } catch (eW) { okWrite = false; }

    if (!okWrite) {
        tsUpdFileFail('写入失败（文件可能被占用）');
        return;
    }

    job.ok++;
    tsUpdLog('OK ' + rel2);
    try {
        var fso3 = tsUpdFso();
        if (fso3 && fso3.FileExists(job.curTmp)) fso3.DeleteFile(job.curTmp, true);
    } catch (eDel) {   }
    job.curTmp = '';
    job.curRel = '';
    job.idx++;
    job.srcIdx = 0;
    tsUpdNext();
}

function tsUpdFileFail(reason) {
    var job = tsUpdJob;
    if (!job) return;
    job.fail.push(job.curRel + ' — ' + reason);
    tsUpdLog('FAIL ' + job.curRel + ' / ' + reason);
    try {
        var fso = tsUpdFso();
        if (fso && job.curTmp && fso.FileExists(job.curTmp)) fso.DeleteFile(job.curTmp, true);
    } catch (e) {   }
    job.curTmp = '';
    job.curRel = '';
    job.idx++;
    job.srcIdx = 0;
    tsUpdNext();
}

function tsUpdDoRemoved() {
    var job = tsUpdJob;
    if (!job) return;
    for (var i = 0; i < job.del.length; i++) {
        var rel = String(job.del[i]);
        var target = job.prof + '\\' + tsUpdNorm(rel);
        try {
            var fso = tsUpdFso();
            if (!fso || !fso.FileExists(target)) continue;
            var bakFile = job.bak + '\\' + tsUpdNorm(rel);
            tsUpdMkdirs(bakFile.substr(0, bakFile.lastIndexOf('\\')));
            try { fso.MoveFile(target, bakFile); }
            catch (eMv) { fso.DeleteFile(target, true); tsUpdLog('DEL 无备份 ' + rel); }
            job.removed++;
            tsUpdLog('DEL ' + rel);
        } catch (e) { job.fail.push(rel + ' — 移除失败'); }
    }
    tsUpdFinish();
}

function tsUpdFinish(cancelled) {
    var job = tsUpdJob;
    if (!job) return;
    cancelled = !!cancelled;
    try {
        var fso = tsUpdFso();
        if (fso && fso.FolderExists(job.tmp)) fso.DeleteFolder(job.tmp, true);
    } catch (e) {   }

    var bakRoot = job.prof + '\\_update_backup';
    tsUpdMkdirs(bakRoot);
    try {
        var head = 'Eole 主题在线更新（内置 JS）\r\n版本：' + job.ver + '\r\n完成时间：' + new Date().toLocaleString() +
                   (cancelled ? '\r\n状态：用户已取消' : '') +
                   '\r\n成功 ' + job.ok + ' / 移除 ' + job.removed + ' / 失败 ' + job.fail.length + '\r\n\r\n';
        utils.WriteTextFile(bakRoot + '\\last_update.log', head + job.log.join('\r\n') + '\r\n');
    } catch (eLog) {   }

    var lines = [];
    lines.push((cancelled ? '更新已取消：' : '更新完成：') + '成功 ' + job.ok + ' 个' +
               (job.removed ? '，移除 ' + job.removed + ' 个' : '') +
               '，失败 ' + job.fail.length + ' 个。');
    if (job.ok + job.removed) lines.push('重启 foobar2000 后生效。');
    if (job.fail.length) {
        lines.push('');
        lines.push('以下文件没有更新：');
        for (var i = 0; i < job.fail.length && i < 6; i++) lines.push('· ' + job.fail[i]);
        if (job.fail.length > 6) lines.push('… 其余 ' + (job.fail.length - 6) + ' 个见日志');
        lines.push('');
        lines.push('日志：_update_backup\\last_update.log');
    }

    var okCount = job.ok, rmCount = job.removed, failed = job.fail.length;
    tsUpdJob = null;
    tsUpdManifest = null;
    tsUpdState = { checked: true, version: job.ver, upd: 0, add: 0, del: 0,
        msg: (cancelled ? '更新已取消：' : '更新结束：') + '成功 ' + okCount + ' 个' +
             (rmCount ? '，移除 ' + rmCount + ' 个' : '') +
             '，失败 ' + failed + ' 个。' + ((okCount + rmCount) ? '重启后生效。' : '') };
    tsUpdRebuild();

    if (cancelled) return;
    var okNow = (okCount + rmCount) > 0;
    if (!okNow) { tsUpdReport(lines.join('\n')); return; }

    var r = tsUpdAskYes(lines.join('\n') + '\n\n是否立即重启 foobar2000，让更新生效？');
    if (r !== 6) return;
    if (!tsUpdRestartFoobar()) {
        tsUpdReport('没有找到 foobar2000.exe，请手动重启程序。');
        return;
    }
    try { fb.Exit(); } catch (eExit) {
        tsUpdReport('重启命令已发出，若未自动退出请手动关闭 foobar2000。');
    }
}

async function tsUpdateApply() {
    if (tsUpdJob) {
        tsUpdState.msg = '更新正在进行中，请等待完成或点击「取消更新」。';
        tsUpdRebuild();
        return;
    }
    if (!tsUpdState.checked || !tsUpdManifest) {
        if (tsUpdChecking) {
            tsUpdState.msg = '正在检查更新，请稍候…';
            tsUpdRebuild();
            return;
        }
        var chkOk = await tsUpdateCheck();
        if (!chkOk || !tsUpdManifest) return;
    }

    var prof = String(fb.ProfilePath).replace(/[\\\/]+$/, '');
    var plan = tsUpdPlan(tsUpdManifest, prof);
    var nFile = plan.add.length + plan.upd.length;
    if (!nFile && !plan.del.length) {
        tsUpdState.msg = '已是最新（远端版本 ' + String(tsUpdManifest.version || '未知') + '），无需更新。';
        tsUpdRebuild();
        return;
    }

    var ask = '将更新 ' + nFile + ' 个文件' +
              (plan.del.length ? '、移除 ' + plan.del.length + ' 个' : '') + '。\n\n' +
              '在线更新只覆盖主题的脚本与资源；组件和 node.exe 由安装包负责，因此' +
              '过程中不需要退出 foobar2000。\n\n是否开始？';
    var r = 6;
    try { r = utils.MessageBox(ask, 'Eole 主题更新', 0x4, 0x20); }
    catch (eMB) {
        try {
            var wsh = new ActiveXObject('WScript.Shell');
            r = wsh.Popup(ask, 0, 'Eole 主题更新', 0x4 + 0x20);
        } catch (eMB2) { r = 7; }
    }
    if (r !== 6) {
        tsUpdState.msg = '已取消本次更新，可稍后再试。';
        tsUpdRebuild();
        return;
    }
    tsUpdBegin();
}
