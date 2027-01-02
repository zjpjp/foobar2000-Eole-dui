﻿// LyricsPanel - merged lyrics surface: info header + scrolling lyrics + vis spectrum.
// Render: pure JS self-paint, DrawMode 1 (D2D) only.
// Lyric data: %LYRICS% tag, then sidecar .lrc next to the track file, then built-in demo.
// Lyric search is delegated to ESLyric through its main menu command.

if (typeof get_colors_global !== 'function') {
	try { include(fb.ProfilePath + 'Eole\\script\\theme_common.js'); } catch (eInc) {   }
}
if (typeof layout_state === 'undefined') {
	try { include(fb.ProfilePath + 'Eole\\script\\pss_switch.js'); } catch (ePssInc) {   }
}
if (typeof layout_state === 'undefined') {
	var layout_state = {
		value: 0,
		isEqual: function (v) { return Number(this.value) === Number(v); }
	};
}

function lpPx(n) {
	try { if (typeof eolePx === 'function') return eolePx(n); } catch (e) {   }
	return n;
}
function lpPxSigned(n) {
	var v = Number(n) || 0;
	if (v < 0) return -lpPx(-v);
	return lpPx(v);
}
function lpFontPx(n) {
	try { if (typeof eoleFontPx === 'function') return eoleFontPx(n); } catch (e) {   }
	return n;
}

var LP_MF_STRING = (typeof MF_STRING !== 'undefined') ? MF_STRING : 0x00000000;
var LP_MF_GRAYED = (typeof MF_GRAYED !== 'undefined') ? MF_GRAYED : 0x00000001;
var LP_A_LEFT = 0x00000000;
var LP_A_CENTER = 0x00000001;
var LP_A_RIGHT = 0x00000002;
// Packed D2D StringFormat flags for glyph buttons: h_align Center << 28 | v_align Center << 24
var LP_GF_CENTER = 0x11000000;
// Same script file serves both panels; the host panel named Immersed_Lyrics gets the immersive layout.
var LP_IMMERSED = (function () {
	try {
		var n = String(window.Name || '').replace(/^\s+|\s+$/g, '').toLowerCase();
		if (n === 'immersed_lyrics') return true;
	} catch (e0) {   }
	try {
		var si = window.ScriptInfo;
		if (si && String(si.Name || '').replace(/^\s+|\s+$/g, '').toLowerCase() === 'immersed_lyrics') return true;
	} catch (e1) {   }
	return false;
})();

// ---------------- panel properties (shared with theme_common) ----------------
// theme_common reads properties.darklayout / properties.stick2darklayout in get_colors_global(),
// and properties.panelFontAdjustement in get_font(). Guard the object so both keep working.
// Dark/light follows the theme's own layout state (same value title_bar paints with), never the legacy
// panel-local "显示·固定深色布局" key, which was a lyrics-only forced-dark switch.
var properties = (typeof properties === 'undefined' || properties === null) ? {} : properties;
function lpThemeDarkGuess() {
	try {
		if (typeof fw_followDuiOn === 'function' && fw_followDuiOn() && typeof fw_bgIsDark === 'function')
			return !!fw_bgIsDark();
	} catch (eF) {   }
	// Same source as the shared layout property written by every panel's darkApply().
	// When this property exists it is authoritative in both directions (true = dark, false = light).
	try {
		var sp = window.GetProperty("显示·深色布局", null);
		if (sp === true || sp === false) return sp;
		if (sp === 1 || sp === 0 || sp === '1' || sp === '0') return (sp === 1 || sp === '1');
	} catch (eS0) {   }
	var v = -1;
	try { v = Number(window.GetProperty("显示·全屏壁纸深色(-1=跟随 0=浅 1=深)", -1)); } catch (e0) { v = -1; }
	if (v === 0 || v === 1) return v === 1;
	try { if (typeof fw_isDark === 'function') return !!fw_isDark(); } catch (e1) {   }
	try { if (typeof fw_isDarkRaw === 'function') return !!fw_isDarkRaw(); } catch (e1b) {   }
	try { if (window.GetProperty("艺术家简介·深色主题", false)) return true; } catch (e2) {   }
	return false;
}
function lpThemeDark(v) {
	v = !!v;
	lpP.darklayout = v;
	try {
		properties.darklayout = v;
		properties.stick2darklayout = v;
	} catch (ePr) {   }
}
function lpSyncThemeProps() {
	try {
		if (window.GetProperty("显示·固定深色布局", false)) window.SetProperty("显示·固定深色布局", false);
		lpThemeDark(lpThemeDarkGuess());
		if (typeof properties.panelFontAdjustement !== 'number' || !isFinite(properties.panelFontAdjustement))
			properties.panelFontAdjustement = 0;
		// One-time migration: LyricsPanel's stored "global" font adjust drifted to 1 while all
		// other Eole panels are 0, making its g_fsize (and the property view) one step larger.
		if (!window.GetProperty("歌词·字体调整已对齐", false)) {
			var gfa = Number(window.GetProperty("全局·字体调整", 0));
			if (gfa === 1) {
				window.SetProperty("全局·字体调整", 0);
				if (typeof globalProperties !== 'undefined' && globalProperties) globalProperties.fontAdjustement = 0;
			}
			window.SetProperty("歌词·字体调整已对齐", true);
		}
	} catch (e) {   }
}

// ---------------- properties ----------------
var lpP = {
	darklayout: false,
	stick2darklayout: false,
	hide_info: 0,
	info_single: 0,
	info_format: '',
	info_refresh: 1,
	show_buttons: 1,
	font_gear: 0,
	line_gap: 0,
	prop_gap: 0,
	highlight_grow: 0,
	align: 0,
	karaoke: 1,
	bar_mode: 1,
	hl_bold: 1,
	fade: 1,
	scroll_mode: 1,
	show_trans: 1,
	side_pad: 0,
	demo: 0,
	spec_show: 1,
	spec_h: 76,
	spec_fps: 60,
	engine_iv: 16,
	style_idx: 0,
	immersed_fade: 0
};
var g_gapMigrated = false;

var WSH_DEFAULT_TITLE_FORMAT = "艺术家: %ARTIST%$crlf()$crlf()标题: %TITLE%$crlf()$crlf()[专辑: %ALBUM%$crlf()$crlf()]$if2(%playback_time%,0:00)[ / %length%]";

function lpGetNum(key, def, lo, hi) {
	var v = def;
	try { v = Number(window.GetProperty(key, def)); } catch (e) { v = def; }
	if (!isFinite(v)) v = def;
	v = Math.round(v);
	if (typeof lo === 'number' && v < lo) v = lo;
	if (typeof hi === 'number' && v > hi) v = hi;
	return v;
}
function lpGetBool(key, def) {
	try { return window.GetProperty(key, def) ? 1 : 0; } catch (e) { return def ? 1 : 0; }
}
function lpGetStr(key, def) {
	try {
		var v = window.GetProperty(key, def);
		return (v === undefined || v === null) ? def : String(v);
	} catch (e) { return def; }
}

function lpLoadProps() {
	// dark/light is owned by lpThemeDark() (theme broadcast); do not read "显示·固定深色布局" here
	try {
		if (typeof properties.panelFontAdjustement !== 'number' || !isFinite(properties.panelFontAdjustement))
			properties.panelFontAdjustement = 0;
	} catch (ePr) {   }
	lpP.hide_info = lpGetBool("歌词·隐藏信息", false);
	lpP.info_single = lpGetBool("歌词·信息单行", false);
	lpP.info_format = lpGetStr("歌词·标题文字(title format，留空显示 歌词)", WSH_DEFAULT_TITLE_FORMAT);
	lpP.info_refresh = lpGetNum("歌词·标题时间刷新秒数(0=不刷新)", 1, 0, 60);
	lpP.show_buttons = lpGetBool("歌词·显示按钮", true);

	// 绝对像素旧属性「歌词·字号」不再读取；新字号用相对 Eole 基准字号的档位保存。
	lpP.font_gear = lpGetNum('歌词·字号档位', 0, LP_FONT_GEAR_MIN, LP_FONT_GEAR_MAX);
	if (!g_gapMigrated) {
		g_gapMigrated = true;
		try {
			if (Number(window.GetProperty('歌词·行距', 0)) < 0) window.SetProperty('歌词·行距', 0);
			if (Number(window.GetProperty('属性·行距', 0)) < 0) window.SetProperty('属性·行距', 0);
		} catch (eMig) {   }
	}
	lpP.line_gap = lpGetNum('歌词·行距', 0, -8, 120);
	lpP.prop_gap = lpGetNum('属性·行距', 0, -500, 500);
	lpP.highlight_grow = lpGetNum('歌词·高亮放大', 0, -4, 20);
	lpP.align = lpGetNum('歌词·对齐', 0, 0, 2);
	lpP.karaoke = lpGetNum('歌词·卡拉OK', 1, 0, 1);
	lpP.bar_mode = lpGetNum('歌词·进度条模式', 1, 0, 1);
	lpP.hl_bold = lpGetBool('歌词·高亮加粗', true);
	lpP.fade = lpGetBool('歌词·渐隐', true);
	lpP.alt_row = lpGetBool('歌词·交替行背景色', true);
	lpP.scroll_mode = lpGetNum('歌词·滚动方式', 1, 0, 1);
	lpP.show_trans = lpGetNum('歌词·显示翻译', 1, 0, 1);
	lpP.side_pad = lpGetNum('歌词·左右留白', 0, 0, 400);
	lpP.demo = lpGetNum('歌词·无歌词演示', 0, 0, 1);

	lpP.spec_show = lpGetBool("频谱·显示", true);
	lpP.spec_h = lpGetNum("频谱·高度(px)", 76, 24, 240);
	lpP.spec_fps = lpGetNum("可视化·绘制帧率", 60, 30, 120);
	if (lpP.spec_fps !== 30 && lpP.spec_fps !== 60 && lpP.spec_fps !== 120) lpP.spec_fps = 60;
	lpP.engine_iv = lpGetNum("可视化·引擎间隔", 16, 8, 32);
	if (lpP.engine_iv !== 8 && lpP.engine_iv !== 16 && lpP.engine_iv !== 32) lpP.engine_iv = 16;
	lpP.style_idx = lpGetNum('可视化样式', 0, 0, 999);
	lpP.immersed_fade = lpGetBool('沉浸歌词·底部渐隐遮罩', false);
}

function lpSetNum(key, v) {
	try { window.SetProperty(key, v); } catch (e) {   }
	lpLoadProps();
	lpInvalidateLayout();
	window.Repaint();
}
function lpSetBool(key, v) {
	try { window.SetProperty(key, !!v); } catch (e) {   }
	lpLoadProps();
	lpInvalidateLayout();
	window.Repaint();
}

// ---------------- fonts ----------------
var ww = 0, wh = 0;
var g_fonts = {};
var g_head_font_n = null;
var g_head_font_b = null;

function lpFamily() {
	return (typeof g_fname === 'string' && g_fname) ? g_fname : 'Microsoft YaHei UI';
}

function lpFont(size, bold) {
	var px = Math.max(8, lpFontPx(size));
	var key = px + '|' + (bold ? 1 : 0);
	if (g_fonts[key]) return g_fonts[key];
	var f = null;
	try { f = gdi.Font(lpFamily(), px, bold ? 1 : 0); } catch (e) { f = null; }
	g_fonts[key] = f;
	return f;
}

// header text always uses Eole's standard theme font size (g_fsize from get_font())
function lpHeadBaseSize() {
	return (typeof g_fsize === 'number' && g_fsize > 0) ? g_fsize : 12;
}

function lpHeadFont(bold) {
	// Use Eole's own shared font objects (title_bar paints its caption with g_font.normal)
	var key = 'eole|' + (bold ? 'b' : 'n') + '|' + (typeof g_fsize !== 'undefined' ? g_fsize : 0)
		+ '|' + (typeof g_fdsize !== 'undefined' ? g_fdsize : 0);
	var slot = bold ? g_head_font_b : g_head_font_n;
	if (slot && slot.key === key) return slot.f;
	var f = null;
	try { if (typeof g_font !== 'undefined' && g_font) f = bold ? g_font.bold : g_font.normal; } catch (eG) { f = null; }
	if (!f) {
		var px = Math.max(9, lpFontPx(lpHeadBaseSize()));
		try { f = gdi.Font(lpFamily(), px, bold ? 1 : 0); } catch (e) { f = null; }
	}
	if (bold) g_head_font_b = { key: key, f: f };
	else g_head_font_n = { key: key, f: f };
	return f;
}

function lpClearHeadFonts() {
	g_head_font_n = null;
	g_head_font_b = null;
}

function lpGlyphFont(px) {
	var p = Math.max(10, Math.round(lpFontPx(px)));
	var key = p + '|g';
	if (g_fonts[key]) return g_fonts[key];
	var f = null;
	try {
		f = (typeof buttonGlyphFont === 'function') ? buttonGlyphFont(p) : gdi.Font('Segoe Fluent Icons', p, 0);
	} catch (e) { f = null; }
	g_fonts[key] = f;
	return f;
}

function lpTextW(gr, text, font) {
	try { return gr.CalcTextWidth(text, font); } catch (e) { return String(text).length * 9; }
}
function lpTextH(gr, font) {
	try { return gr.CalcTextHeight('Ag', font); } catch (e) { return lpFontPx(18); }
}
// Same probe glyphs Biography's calcText() uses for heading_h
function lpTextHStr(gr, font) {
	try { return gr.CalcTextHeight('String', font); } catch (e) { return lpFontPx(18); }
}

// ---------------- zones ----------------
var g_head_measured = 0;
var LP_HEAD_GAP = 6;
var LP_BTN_SIZE = 22;
var LP_WBTN_W = 15;
var LP_WBTN_H = 21;
var LP_WBTN_GAP = 12;
var LP_FSLIDER_MIN = 10;
var LP_FSLIDER_MAX = 72;
var LP_FONT_GEAR_MIN = -20;
var LP_FONT_GEAR_MAX = 48;

function lpWidthEnabled() {
	try { if (typeof lyrics_state !== 'undefined' && lyrics_state) return !!lyrics_state.isActive(); } catch (eW0) {   }
	return true;
}
function lpBorderResizeAllowed() {
	if (LP_IMMERSED) return false;
	try { return main_panel_state.isEqual(2) && layout_state.isEqual(0) && lyrics_state.isActive(); } catch (eLRA) { return false; }
}
function lpWidthVisible() {
	return !!(lpP.show_buttons && !lpP.hide_info && lpWidthEnabled());
}
function lpWidthStep(dir) {
	try {
		if (typeof lyrics_state !== 'undefined' && lyrics_state) {
			if (dir > 0) lyrics_state.increment(1); else lyrics_state.decrement(1);
		}
	} catch (eW) {   }
	try { window.Repaint(); } catch (eW2) {   }
}

function lpSpecHMax() {
	var h = lpP.spec_h > 0 ? lpP.spec_h : 76;
	h = Math.max(24, Math.min(240, Math.round(h)));
	return lpPx(h);
}
function lpSpecH() {
	if (!lpP.spec_show) return 0;
	return lpSpecHMax();
}

function lpMinHeadH() {
	return lpPx(46);
}

function lpHeadEstH() {
	if (lpP.hide_info) return lpP.show_buttons ? lpPx(30) : 0;
	var lh = Math.round(lpFontPx(lpHeadBaseSize()) * 1.4);
	return Math.max(lpMinHeadH(), Math.round(lh * 1.25) + lpPx(LP_HEAD_GAP) + lh + lpPx(8));
}

function lpImmersedLead() {
	return Math.max(lpPx(28), Math.round(ww * 0.04));
}

var g_imm_info = { key: '', lines: [] };
var g_imm_tf = {};
var g_stream_meta_key = '';
function lpMetaPath(meta) {
	if (!meta) return '';
	try { return String(meta.RawPath || meta.Path || ''); } catch (e) { return ''; }
}
function lpPathIsStream(p) {
	var s = String(p || '').toLowerCase();
	return s.indexOf('http://') === 0 || s.indexOf('https://') === 0 ||
		s.indexOf('rtsp://') === 0 || s.indexOf('mms://') === 0;
}
function lpIsCurrentStream(meta) {
	if (!meta) return false;
	var playing = false;
	try { playing = !!fb.IsPlaying; } catch (e0) { playing = false; }
	if (!playing) return false;
	var h = null;
	try { h = fb.GetNowPlaying(); } catch (e1) { h = null; }
	if (h) {
		var hp = lpMetaPath(h), mp = lpMetaPath(meta);
		if (hp && mp && hp !== mp) return false;
		try { if (String(h.SubSong || 0) !== String(meta.SubSong || 0)) return false; } catch (e2) {   }
	}
	var p = lpMetaPath(meta);
	if (lpPathIsStream(p)) return true;
	if (!p) {
		try { return String(fb.TitleFormat('%length%').EvalWithMetadb(meta) || '') === ''; } catch (e3) { return false; }
	}
	return false;
}
function lpImmTFVal(meta, expr) {
	if (!meta) return '';
	try {
		var tf = g_imm_tf[expr];
		if (!tf) { tf = fb.TitleFormat(expr); g_imm_tf[expr] = tf; }
		var s = '';
		if (lpIsCurrentStream(meta)) { try { s = String(tf.Eval(true) || ''); } catch (e0) { s = ''; } }
		if (!s) s = String(tf.EvalWithMetadb(meta) || '');
		return s.replace(/^\s+|\s+$/g, '');
	} catch (e) { return ''; }
}
var LP_IMM_INFO_EXPRS = [
	'$if2(%title%,) - $if2(%artist%,)',
	"$if(%album%,%album%,)$if(%date%,' ('%date%')',)",
	'%codec%$if(%codec_profile%, | %codec_profile%)$if(%bitrate%, | %bitrate%K) | $if2(%play_count%,0) 次播放'
];
function lpImmInfoLines() {
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (e0) { meta = null; }
	var key = lpImmTrackKey(meta);
	if (g_imm_info.key === key) return g_imm_info.lines;
	var lines = [];
	if (meta) {
		for (var i = 0; i < LP_IMM_INFO_EXPRS.length; i++) {
			var s = lpImmTFVal(meta, LP_IMM_INFO_EXPRS[i]);
			if (s) lines.push(s);
		}
	}
	g_imm_info = { key: key, lines: lines };
	return lines;
}

function lpImmTrackKey(meta) {
	if (!meta) return 'none';
	var key = '';
	try { key = String(meta.Path || '') + '|' + String(meta.RawPath || '') + '|' + String(meta.SubSong || 0); } catch (e) { key = 'none'; }
	if (lpIsCurrentStream(meta)) {
		key += '|' + lpImmTFVal(meta, '%title%') + '|' + lpImmTFVal(meta, '%artist%') + '|' + lpImmTFVal(meta, '%album%');
	}
	return key;
}
function lpImmInfoLineH() {
	return Math.max(1, Math.round(lpFontPx(16) * 1.3));
}
function lpImmInfoBlockH(lines, lh) {
	var n = lines ? lines.length : 0;
	if (!n) return 0;
	var h = n * lh;
	if (n >= 2) h += lpPx(10);
	if (n >= 3) h += lpPx(8);
	return h;
}

function lpImmersedIsMini() {
	try {
		return (typeof layout_state !== 'undefined') && layout_state &&
			typeof layout_state.isEqual === 'function' && layout_state.isEqual(1);
	} catch (eMini) {
		return false;
	}
}

function lpImmersedMiniZones(w, h) {
	var mt = Math.max(lpPx(6), Math.round(h * 0.04));
	var lead = lpImmersedLead() + lpPx(lpP.side_pad);
	var contentW = Math.max(1, w - lead * 2);
	var gapSpec = lpPx(10);
	var gapLyr = lpPx(10);
	var specH = lpSpecH();
	if (specH > 0) {
		var specCap = Math.max(lpPx(24), Math.round(h * 0.16));
		if (specH > specCap) specH = specCap;
	}
	var infoLines = lpImmInfoLines();
	var infoLH = lpImmInfoLineH();
	var infoH = lpImmInfoBlockH(infoLines, infoLH);
	var infoGap = infoH > 0 ? lpPx(10) : 0;
	var lyrMinH = Math.max(lpPx(48), Math.round(h * 0.34));
	var topBudget = Math.max(1, h - mt * 2 - gapLyr - lyrMinH);
	var maxCover = Math.min(contentW, Math.max(lpPx(24), Math.round(w * 0.80)));
	var gapBetweenInfoCover = infoGap;
	var stackHeight = function (cov, inf, infGap) {
		var total = inf + cov + specH;
		if (inf > 0 && cov > 0) total += infGap;
		if (specH > 0 && (cov > 0 || inf > 0)) total += gapSpec;
		return total;
	};
	var minCover = Math.max(lpPx(16), 16);
	var miniCoverW = function () {
		return Math.max(0, Math.min(maxCover, topBudget - stackHeight(0, infoH, gapBetweenInfoCover)));
	};
	var coverW = miniCoverW();
	if (coverW < minCover && infoH > 0) {
		infoH = 0;
		infoGap = 0;
		gapBetweenInfoCover = 0;
		coverW = miniCoverW();
	}
	if (coverW < minCover && specH > 0) {
		specH = 0;
		coverW = miniCoverW();
	}
	if (coverW < minCover) coverW = 0;

	var curY = mt;
	var infoY = curY;
	if (infoH > 0) curY += infoH;
	var coverY = curY + ((infoH > 0 && coverW > 0) ? gapBetweenInfoCover : 0);
	if (coverW > 0) curY = coverY + coverW;
	var specY = curY + ((coverW > 0 || infoH > 0) && specH > 0 ? gapSpec : 0);
	if (specH > 0) curY = specY + specH;

	var infoX = Math.round((w - contentW) / 2);
	if (infoX < 0) infoX = 0;
	var coverX = Math.round((w - coverW) / 2);
	if (coverX < 0) coverX = 0;
	var specX = infoX;
	var specW = contentW;
	var lyrY = curY + gapLyr;
	var lyrH = Math.max(0, h - mt - lyrY);
	return {
		w: w, h: h, immersive: true, headH: 0, specGap: 0,
		infoX: infoX, infoY: infoY, infoW: contentW, infoH: infoH, infoLineH: infoLH,
		coverX: coverX, coverY: coverY, coverW: coverW,
		reflY: 0, reflH: 0,
		specX: specX, specY: specY, specW: specW, specH: specH,
		lyrX: 0, lyrY: lyrY, lyrW: w, lyrH: lyrH
	};
}

function lpImmersedZones() {
	if (lpImmersedIsMini()) return lpImmersedMiniZones(ww, wh);
	var w = ww, h = wh;
	var mt = Math.max(0, Math.round(h * 0.07));
	var leftW = Math.max(1, Math.round(w * 0.40));
	var leftH = Math.max(1, h - mt * 2);
	var lyrX = leftW;
	var lyrY = mt;
	var lyrW = Math.max(1, w - lyrX);
	var lyrH = Math.max(0, h - mt * 2);
	var specH = lpSpecH();
	var baseSpecH = lpSpecHMax();
	var gapSpec = lpPx(12);
	var gap = specH > 0 ? gapSpec : 0;
	var contentW = Math.max(1, Math.round(leftW * 0.92));
	var infoLines = lpImmInfoLines();
	var infoLH = lpImmInfoLineH();
	var infoH = lpImmInfoBlockH(infoLines, infoLH);
	var infoGap = infoH > 0 ? lpPx(14) : 0;
	var coverMax = contentW;
	var fitCover = Math.max(lpPx(32), leftH - infoH - infoGap - gapSpec - baseSpecH);
	if (coverMax > fitCover) coverMax = fitCover;
	if (coverMax < 1) coverMax = 1;
	var coverW = coverMax;
	var specW = coverW;
	// Keep the cover size and vertical anchor identical whether spectrum is shown or hidden.
	var stackH = infoH + infoGap + coverW + gapSpec + baseSpecH;
	var topY = mt + Math.max(0, Math.round((leftH - stackH) / 2));
	var textStartX = lyrX + lpImmersedLead() + lpPx(lpP.side_pad);
	var alignCenterX = Math.round(textStartX / 2);
	var infoX = Math.round(alignCenterX - contentW / 2);
	if (infoX < 0) infoX = 0;
	var infoY = topY;
	var coverX = Math.round(alignCenterX - coverW / 2);
	if (coverX < 0) coverX = 0;
	var coverY = topY + infoH + infoGap;
	var specX = coverX;
	var specY = coverY + coverW + gapSpec;
	var reflY = 0, reflH = 0;
	if (!lpP.spec_show) {
		var availBottom = Math.max(0, mt + leftH - (coverY + coverW));
		var wantReflH = Math.round(coverW);
		var fitReflH = Math.min(availBottom, wantReflH);
		if (fitReflH > 0) {
			reflY = coverY + coverW;
			reflH = Math.floor(fitReflH);
		}
	}
	return {
		w: w, h: h, immersive: true, headH: 0, specGap: 0,
		infoX: infoX, infoY: infoY, infoW: contentW, infoH: infoH, infoLineH: infoLH,
		coverX: coverX, coverY: coverY, coverW: coverW,
		reflY: reflY, reflH: reflH,
		specX: specX, specY: specY, specW: specW, specH: specH,
		lyrX: lyrX, lyrY: lyrY, lyrW: lyrW, lyrH: lyrH
	};
}

function lpZones() {
	if (LP_IMMERSED) return lpImmersedZones();
	var h = wh, w = ww;
	var specH = lpSpecH();
	var headH = g_head_measured > 0 ? g_head_measured : lpHeadEstH();
	var minLyr = lpPx(72);
	if (headH + specH + minLyr > h) {
		var room = Math.max(0, h - headH - minLyr);
		if (specH > room) specH = Math.max(0, room);
		if (headH + specH + minLyr > h) headH = Math.max(0, h - specH - minLyr);
	}
	var specGap = specH > 0 ? lpPx(24) : 0;
	var specY = h - specH;
	var lyrY = headH + lpPx(10);
	var lyrBottom = specY - specGap;
	if (lyrY > lyrBottom) lyrY = Math.min(lyrBottom, headH);
	return { w: w, h: h, headH: headH, specH: specH, specY: specY, specGap: specGap,
		specX: 0, specW: w, lyrX: 0, lyrY: lyrY, lyrW: w, lyrH: Math.max(0, lyrBottom - lyrY) };
}

// ---------------- header fields ----------------
var g_head_layout = null;
var g_font_slider_rect = null;
var g_font_slider_drag = false;
var g_font_slider_hover = false;
var g_head_key = '';
var g_head_up = '';
var g_head_down = '';
var g_tf_a = null, g_tf_al = null, g_tf_t = null, g_tf_l = null;

function lpEnsureTF() {
	if (!g_tf_a) { try { g_tf_a = fb.TitleFormat("$if2(%artist%,)"); } catch (e1) { g_tf_a = null; } }
	if (!g_tf_al) { try { g_tf_al = fb.TitleFormat("$if2(%album%,)"); } catch (e2) { g_tf_al = null; } }
	if (!g_tf_t) { try { g_tf_t = fb.TitleFormat("$if2(%title%,)"); } catch (e3) { g_tf_t = null; } }
	if (!g_tf_l) { try { g_tf_l = fb.TitleFormat("%length%"); } catch (e4) { g_tf_l = null; } }
}

function lpEvalTF(tf, meta) {
	if (!tf || !meta) return '';
	try {
		var s = '';
		if (lpIsCurrentStream(meta)) { try { s = String(tf.Eval(true) || ''); } catch (e0) { s = ''; } }
		if (!s) s = String(tf.EvalWithMetadb(meta) || '');
		return s.replace(/^\s+|\s+$/g, '');
	} catch (e) { return ''; }
}

function lpHeadFields() {
	var m = null;
	try { m = fb.GetNowPlaying(); } catch (e0) { m = null; }
	lpEnsureTF();
	var key = 'none';
	try {
		key = m ? (String(m.Path || '') + '|' + String(m.RawPath || '') + '|' + String(m.SubSong || 0)) : 'none';
		if (m && lpIsCurrentStream(m)) {
			key += '|' + lpEvalTF(g_tf_t, m) + '|' + lpEvalTF(g_tf_a, m) + '|' + lpEvalTF(g_tf_al, m);
		}
	} catch (e1) { key = 'none'; }
	if (key === g_head_key) return { up: g_head_up, down: g_head_down };
	g_head_key = key;

	var artist = lpEvalTF(g_tf_a, m);
	var album = lpEvalTF(g_tf_al, m);
	var title = lpEvalTF(g_tf_t, m);
	var len = lpEvalTF(g_tf_l, m);

	if (!artist && m) artist = '未知艺术家';
	if (!title && m) title = '未知曲目';

	g_head_up = artist + ' - ' + title + (album ? ' 《' + album + '》' : '');
	g_head_down = '';
	return { up: g_head_up, down: g_head_down };
}

function lpHeadLayout(gr) {
	var f = lpHeadFields();
	var key = ww + '|' + wh + '|' + lpP.hide_info + '|' + lpP.show_buttons + '|' + (lpWidthVisible() ? 1 : 0)
		+ '|' + (typeof g_fsize !== 'undefined' ? g_fsize : 0) + '|' + f.up + '|' + f.down;
	if (g_head_layout && g_head_layout.key === key) return g_head_layout;

	var fUp = lpFont(lpHeadBaseSize() + 1, false);
	var fDown = lpHeadFont(false);
	var lh = Math.max(1, Math.max(lpTextHStr(gr, fUp), lpTextHStr(gr, fDown)));
	var padX = Math.max(lpPx(12), Math.min(lpPx(35), Math.round(ww * 0.07)));
	var textX = lpPx(8);
	var bs = lpPx(LP_BTN_SIZE);
	var btnRoom = lpP.show_buttons ? (bs + lpPx(10)) : 0;
	var wVis = lpWidthVisible();
	var wbW = lpPx(LP_WBTN_W), wbH = lpPx(LP_WBTN_H);
	var leftRoom = wVis ? (wbW * 2 + lpPx(LP_WBTN_GAP) + lpPx(6)) : 0;
	var downX = padX + leftRoom;
	var textMaxW = Math.max(lpPx(40), ww - textX - padX - btnRoom);
	var downMaxW = Math.max(lpPx(40), ww - padX - btnRoom - downX);

	// Divider matches Biography header: full width, headerH 42 - line thickness.
	var headTop = lpPx(11);
	var oldLineY = headTop + Math.round(lh * 1.25);
	var lineThick = Math.max(1, lpPx(1));
	var lineY = lpPx(42) - lineThick;
	var upY = Math.round((lpPx(42) - lh) / 2);
	var downY = oldLineY + lpPx(LP_HEAD_GAP);
	var headH;
	if (lpP.hide_info) headH = lpP.show_buttons ? Math.max(lpPx(30), bs + lpPx(8)) : 0;
	else {
		headH = Math.max(lpMinHeadH(), downY + lh + lpPx(8));
		if (wVis) headH = Math.max(headH, downY + wbH + lpPx(6));
	}

	var slider = null;
	if (!lpP.hide_info) {
		var sLeft = padX + leftRoom + lpPx(10);
		var sRight = ww - padX - btnRoom - lpPx(6);
		var sAvail = sRight - sLeft;
		if (sAvail >= lpPx(80)) {
			var sW = Math.min(lpPx(260), Math.round(sAvail * 0.5));
			if (sW < lpPx(80)) sW = lpPx(80);
			if (sW > sAvail) sW = sAvail;
			var sX = Math.round(ww / 2 - sW / 2);
			if (sX < sLeft) sX = sLeft;
			if (sX + sW > sRight) sX = sRight - sW;
			var sCy = Math.round(downY + lh / 2);
			var sHitH = Math.max(lpPx(18), Math.round(lh * 1.1));
			slider = { x: sX, y: sCy - Math.round(sHitH / 2), w: sW, h: sHitH, cy: sCy };
		}
	}
	g_font_slider_rect = slider;

	g_head_layout = {
		key: key, fUp: fUp, fDown: fDown, lh: lh, padX: padX, textX: textX, bs: bs,
		textMaxW: textMaxW, downX: downX, downMaxW: downMaxW, lineY: lineY, lineThick: lineThick, downY: downY, headH: headH,
		upY: upY, up: f.up, down: f.down, slider: slider
	};
	return g_head_layout;
}

function lpInvalidateLayout() {
	g_head_layout = null;
	g_head_key = '';
	g_head_measured = 0;
	g_layout = null;
}

// ---------------- header buttons ----------------
var g_hover_btn = '';
var g_btn_cache = [];

function lpBtnRects(lay) {
	var out = [];
	if (!lpP.show_buttons || !lay) return out;
	var bs = lay.bs;
	if (lpP.hide_info) {
		var cy = Math.max(0, Math.round(lay.headH / 2 - bs / 2));
		var rx2 = ww - lay.padX - bs;
		var rx1 = rx2 - bs - lpPx(8);
		if (rx1 < lpPx(2)) rx1 = lpPx(2);
		var hfs = Math.round(LP_BTN_SIZE * 0.72);
		out.push({ id: 'search', glyph: '\uE721', x: rx1, y: cy, w: bs, h: bs, fs: hfs, tip: 'ESLyric 搜索歌词' });
		out.push({ id: 'spec', glyph: '\uE659', x: rx2, y: cy, w: bs, h: bs, fs: hfs, tip: '显示 / 隐藏频谱' });
		return out;
	}
	var x = ww - lay.padX - bs;
	if (x < lpPx(2)) x = lpPx(2);
	var glyphFs = Math.round(LP_BTN_SIZE * 0.72);
	var y1 = Math.round(lay.upY + (lay.lh - bs) / 2 + lpPx(2));
	if (y1 < 0) y1 = 0;
	var y2 = Math.round(lay.downY + (lay.lh - bs) / 2 + lpPx(2));
	out.push({ id: 'search', glyph: '\uE721', x: x, y: y1, w: bs, h: bs, fs: glyphFs, tip: 'ESLyric 搜索歌词' });
	out.push({ id: 'spec', glyph: '\uE659', x: x, y: y2, w: bs, h: bs, fs: glyphFs, tip: '显示 / 隐藏频谱' });
	if (lpWidthVisible()) {
		var wbW = lpPx(LP_WBTN_W), wbH = lpPx(LP_WBTN_H);
		var wy = Math.round(lay.downY + (lay.lh - wbH) / 2);
		var maxY = lay.headH - wbH - lpPx(2);
		if (wy > maxY) wy = maxY;
		if (wy < lay.lineY + lpPx(2)) wy = Math.round(lay.lineY + lpPx(2));
		var wx = lay.padX;
		out.push({ id: 'wup', glyph: '\uEDE2', x: wx, y: wy, w: wbW, h: wbH, fs: LP_WBTN_H - 6, tip: '加宽歌词 / 缩窄简介' });
		out.push({ id: 'wdn', glyph: '\uEDE1', x: wx + wbW + lpPx(LP_WBTN_GAP), y: wy, w: wbW, h: wbH, fs: LP_WBTN_H - 6, tip: '缩窄歌词 / 加宽简介' });
	}
	return out;
}

function lpBtnAt(x, y) {
	for (var i = 0; i < g_btn_cache.length; i++) {
		var b = g_btn_cache[i];
		if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b;
	}
	return null;
}

function lpDrawButtons(gr, lay) {
	var list = lpBtnRects(lay);
	g_btn_cache = list;
	for (var i = 0; i < list.length; i++) {
		var b = list[i];
		var hov = (g_hover_btn === b.id);
		var col = hov ? ((colors && colors.highlight) ? colors.highlight : 0xffffaf32) : lpInkColor();
		var f = lpGlyphFont(b.fs || Math.round(LP_BTN_SIZE * 0.72));
		var gp = lpPx(2);
		if (g_lp_gdi_text && !LP_IMMERSED) {
			lpDrawText(gr, b.glyph, f, col, b.x - gp, b.y - gp, b.w + gp * 2, b.h + gp * 2, LP_A_CENTER | 0x00000004);
		} else {
			try {
				gr.DrawString(b.glyph, f, col, b.x - gp, b.y - gp, b.w + gp * 2, b.h + gp * 2, LP_GF_CENTER);
			} catch (eD) {   }
		}
	}
}

// ---------------- immersive top bar ----------------
var g_lp_logo = { path: '', img: null, tried: false, sw: 0, sh: 0, simg: null };
var LP_IMM_BTN_SIZE = 32;

function lpFbLogoImage(w, h) {
	var path = fb.ProfilePath + 'Eole\\image\\placeholders\\logo.png';
	if (!(g_lp_logo.tried && g_lp_logo.path === path)) {
		var src = null;
		try { if (typeof gdi !== 'undefined' && typeof gdi.Image === 'function') src = gdi.Image(path); } catch (e) { src = null; }
		g_lp_logo = { path: path, img: src, tried: true, sw: 0, sh: 0, simg: null };
	}
	var img = g_lp_logo.img;
	if (!img || !(w > 0) || !(h > 0)) return img;
	if (g_lp_logo.sw === w && g_lp_logo.sh === h && g_lp_logo.simg) return g_lp_logo.simg;
	var simg = null, tmp = null, tg = null;
	try {
		tmp = gdi.CreateImage(w, h);
		tg = tmp.GetGraphics();
		try { tg.SetInterpolationMode(7); } catch (eI) {   }
		tg.DrawImage(img, 0, 0, w, h, 0, 0, img.Width, img.Height);
		tmp.ReleaseGraphics(tg);
		tg = null;
		simg = tmp;
	} catch (eS) {
		try { if (tg && tmp) tmp.ReleaseGraphics(tg); } catch (eR) {   }
		simg = null;
	}
	if (simg) {
		g_lp_logo.sw = w; g_lp_logo.sh = h; g_lp_logo.simg = simg;
		return simg;
	}
	return img;
}

function lpImmBtnRects() {
	if (!LP_IMMERSED || !(ww > 0) || !(wh > 0)) return [];
	var bs = Math.max(lpPx(26), lpPx(LP_IMM_BTN_SIZE));
	var padX = lpPx(12);
	var mt = Math.max(0, Math.round(wh * 0.07));
	var y = Math.max(lpPx(4), Math.round(mt / 2 - bs / 2));
	var out = [];
	out.push({ id: 'fbmenu', x: padX, y: y, w: bs, h: bs, fs: Math.round(bs * 0.6), tip: 'FB 主菜单' });
	var rx = ww - padX - bs;
	out.push({ id: 'collapse', glyph: '\uE70D', x: rx, y: y, w: bs, h: bs, fs: Math.round(bs * 0.6), tip: '收起沉浸歌词' });
	return out;
}

function lpCollapseImmersed() {
	try { fw_notify('immersed_lyrics_close', true); } catch (e) {   }
}

// TitleBar's oUIHacks pseudo-caption drag region is a native per-panel request that persists after
// the layout hides TitleBar. While Immersed_Lyrics is visible, override it so the top-bar buttons
// (FB menu beside the left edge, collapse on the right) receive clicks instead of dragging the window.
function lpSyncImmersedPseudoCaption() {
	if (!LP_IMMERSED) return;
	try { if (window.IsVisible === false) return; } catch (eV) {   }
	try { if (typeof fb !== 'undefined' && fb && fb.Window && typeof fb.Window.ClearPseudoCaption === 'function') fb.Window.ClearPseudoCaption(); } catch (ePc) {   }
}

function lpShowFbMainMenu(x, y) {
	try {
		var basemenu = window.CreatePopupMenu();
		var child1 = window.CreatePopupMenu();
		var child2 = window.CreatePopupMenu();
		var child3 = window.CreatePopupMenu();
		var child4 = window.CreatePopupMenu();
		var child5 = window.CreatePopupMenu();
		var child6 = window.CreatePopupMenu();
		child1.AppendTo(basemenu, LP_MF_STRING, '文件');
		child2.AppendTo(basemenu, LP_MF_STRING, '编辑');
		child3.AppendTo(basemenu, LP_MF_STRING, '视图');
		child4.AppendTo(basemenu, LP_MF_STRING, '播放');
		child5.AppendTo(basemenu, LP_MF_STRING, '媒体库');
		child6.AppendTo(basemenu, LP_MF_STRING, '帮助');

		var mm1 = fb.CreateMainMenuManager();
		var mm2 = fb.CreateMainMenuManager();
		var mm3 = fb.CreateMainMenuManager();
		var mm4 = fb.CreateMainMenuManager();
		var mm5 = fb.CreateMainMenuManager();
		var mm6 = fb.CreateMainMenuManager();
		mm1.Init('file');
		mm2.Init('edit');
		mm3.Init('View');
		mm4.Init('playback');
		mm5.Init('library');
		mm6.Init('help');
		mm1.BuildMenu(child1, 1, 200);
		mm2.BuildMenu(child2, 201, 200);
		mm3.BuildMenu(child3, 401, 200);
		mm4.BuildMenu(child4, 601, 300);
		mm5.BuildMenu(child5, 901, 300);
		mm6.BuildMenu(child6, 1201, 100);

		var cm = null;
		if (fb.IsPlaying) {
			var child7 = window.CreatePopupMenu();
			basemenu.AppendMenuSeparator();
			child7.AppendTo(basemenu, LP_MF_STRING, '正在播放');
			cm = fb.CreateContextMenuManager();
			cm.InitNowPlaying();
			cm.BuildMenu(child7, 1301, -1);
		}

		var idx = basemenu.TrackPopupMenu(x, y);
		if (idx >= 1 && idx < 201) mm1.ExecuteByID(idx - 1);
		else if (idx >= 201 && idx < 401) mm2.ExecuteByID(idx - 201);
		else if (idx >= 401 && idx < 601) mm3.ExecuteByID(idx - 401);
		else if (idx >= 601 && idx < 901) mm4.ExecuteByID(idx - 601);
		else if (idx >= 901 && idx < 1201) mm5.ExecuteByID(idx - 901);
		else if (idx >= 1201 && idx < 1301) mm6.ExecuteByID(idx - 1201);
		else if (idx >= 1301 && cm) cm.ExecuteByID(idx - 1301);
	} catch (e) {   }
}

function lpDrawImmersedTopBar(gr) {
	var list = lpImmBtnRects();
	g_btn_cache = list;
	var hoverBg = null;
	try { hoverBg = lpP.darklayout ? GetGrey(255, 30) : GetGrey(0, 18); } catch (e0) { hoverBg = lpP.darklayout ? 0x33111111 : 0x22000000; }
	var rad = lpPx(6);
	for (var i = 0; i < list.length; i++) {
		var b = list[i];
		var hov = (g_hover_btn === b.id);
		if (hov && hoverBg !== null) {
			try { gr.FillRoundRect(b.x, b.y, b.w, b.h, rad, rad, hoverBg); } catch (e1) {   }
		}
		var col = hov ? ((colors && colors.highlight) ? colors.highlight : 0xffffaf32) : lpInkColor();
		if (b.id === 'fbmenu') {
			var inset = lpPx(4);
			var dw = Math.max(1, b.w - inset * 2);
			var dh = Math.max(1, b.h - inset * 2);
			var img = lpFbLogoImage(dw, dh);
			if (img) {
				try { gr.DrawImage(img, b.x + inset, b.y + inset, dw, dh, 0, 0, img.Width, img.Height); } catch (e2) {   }
				continue;
			}
			b = { id: b.id, glyph: '\uE700', x: b.x, y: b.y, w: b.w, h: b.h, fs: b.fs };
		}
		var f = lpGlyphFont(b.fs || Math.round(LP_BTN_SIZE * 0.72));
		var gp = lpPx(2);
		try {
			gr.DrawString(b.glyph, f, col, b.x - gp, b.y - gp, b.w + gp * 2, b.h + gp * 2, LP_GF_CENTER);
		} catch (e3) {   }
	}
}

function lpImmBtnClick(b) {
	if (!b) return;
	if (b.id === 'fbmenu') lpShowFbMainMenu(b.x, b.y + b.h);
	else if (b.id === 'collapse') lpCollapseImmersed();
	_lpTooltipDeactivate();
}

// ---------------- header color helpers ----------------
// Header ink follows Eole's standard text colour, the exact value title_bar.js paints its caption with
// (title_bar.js L134; theme_common get_colors_global: darklayout -> GetGrey(200), light -> GetGrey(0))
function lpInkColor() {
	if (colors && typeof colors.normal_txt === 'number') return colors.normal_txt;
	return 0xFF000000;
}

// Public-layer cover accent colour, same source controls.js uses for its progress bar:
// utils.GetAlbumArtV2(meta, front) -> theme_common.coverSchemeTop(img, dark layout)
var g_accent_cache = { key: '', dark: null, col: 0 };
function lpCoverAccentColor() {
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (e0) { meta = null; }
	var key = 'none';
	try { key = meta ? (String(meta.Path || '') + '|' + String(meta.RawPath || '') + '|' + String(meta.SubSong || 0)) : 'none'; } catch (e1) { key = 'none'; }
	try { if (typeof fw_accentRevNow === 'function') key += '|ar' + fw_accentRevNow(); } catch (eAr) {   }
	var dark = !!lpP.darklayout;
	if (g_accent_cache.key === key && g_accent_cache.dark === dark && g_accent_cache.col) return g_accent_cache.col;
	var col = 0;
	try {
		if (typeof fw_accentColor === 'function') col = fw_accentColor(dark) >>> 0;
	} catch (eAc) { col = 0; }
	if (!col) {
		try {
			if (meta && typeof coverSchemeTop === 'function' && typeof utils.GetAlbumArtV2 === 'function') {
				var img = utils.GetAlbumArtV2(meta, AlbumArtId.front);
				if (img) col = coverSchemeTop(img, dark) >>> 0;
			}
		} catch (e2) { col = 0; }
	}
	if (!col) col = (colors && colors.highlight) ? colors.highlight : 0xffffaf32;
	g_accent_cache = { key: key, dark: dark, col: col };
	return col;
}
function lpDrawText(gr, text, font, color, x, y, w, h, flags) {
	if (!gr || !font || w <= 0 || h <= 0) return;
	var s = String(text == null ? '' : text);
	var rx = Math.round(x), ry = Math.round(y);
	var rw = Math.max(1, Math.round(w)), rh = Math.max(1, Math.round(h));
	var fl = (flags || 0) | 0x00000020 | 0x00000800;
	try {
		gr.DrawText(s, font, color, rx, ry, rw, rh, fl);
	} catch (eLDT0) {
		try { gr.GdiDrawText(s, font, color, rx, ry, rw, rh, fl); } catch (eLDT1) {   }
	}
}

// 正常模式托管在 Eole_main（GDI+）时，歌词与属性文字改走 GDI DrawText，与简介面板一致；
// 沉浸模式（D2D）或独立 D2D 面板仍保留 DrawString。
var g_lp_gdi_text = false;

function lpCanGdiText(gr) {
	if (LP_IMMERSED || !gr) return false;
	try { if (typeof gr._emGetNativeGraphics === 'function') return true; } catch (eG0) {   }
	try { return window.DrawMode !== 1; } catch (eG1) { return false; }
}

function lpGdiBgColour() {
	try { if (typeof fw_solidBgColour === 'function') return fw_solidBgColour(); } catch (eBg0) {   }
	if (colors && colors.normal_bg) return colors.normal_bg;
	return lpP.darklayout ? 0xff1e1e1e : 0xffffffff;
}

function lpRowColor(c, alpha) {
	if (!(alpha < 1)) return c;
	if (!g_lp_gdi_text || LP_IMMERSED) return lpWithAlpha(c, alpha);
	try {
		if (typeof blendColors === 'function') return blendColors(c, lpGdiBgColour(), 1 - alpha);
	} catch (eRc) {   }
	return lpWithAlpha(c, alpha);
}

function lpDrawRowText(gr, text, font, color, x, y, w, h, flags) {
	if (g_lp_gdi_text && !LP_IMMERSED) {
		lpDrawText(gr, text, font, color, x, y, w, h, flags);
		return;
	}
	try { gr.DrawString(text, font, color, x, y, w, h, flags); } catch (eRt) {   }
}

function lpLineColor() {
	var dark = !!lpP.darklayout;
	return GetGrey(dark ? 255 : 0, dark ? 32 : 28);
}

function lpEllipsize(gr, text, font, maxW) {
	var s = String(text || '');
	if (!s) return '';
	if (lpTextW(gr, s, font) <= maxW) return s;
	var lo = 0, hi = s.length;
	while (lo < hi) {
		var mid = (lo + hi + 1) >> 1;
		if (lpTextW(gr, s.substring(0, mid) + '\u2026', font) <= maxW) lo = mid; else hi = mid - 1;
	}
	return lo > 0 ? s.substring(0, lo) + '\u2026' : '';
}

function lpOpenSearch() {
	try { fb.RunMainMenuCommand('视图/ESLyric/搜索歌词...'); } catch (e) {   }
}

function lpToggleSpec() {
	lpP.spec_show = lpP.spec_show ? 0 : 1;
	try { window.SetProperty("频谱·显示", !!lpP.spec_show); } catch (e) {   }
	lpLoadProps();
	g_head_measured = 0;
	lpApplyStyle(lpP.style_idx);
	lpSyncTick();
	lpInvalidateLayout();
	window.Repaint();
}

// ---------------- header paint ----------------
// ---------------- header font size slider ----------------
function lpFontSliderVal() {
	var v = Math.round(lpBaseSize());
	if (v < LP_FSLIDER_MIN) v = LP_FSLIDER_MIN;
	if (v > LP_FSLIDER_MAX) v = LP_FSLIDER_MAX;
	return v;
}

function lpDrawFontSlider(gr, lay) {
	var s = lay && lay.slider;
	if (!s || !(s.w > 0)) return;
	if (!(g_font_slider_hover || g_font_slider_drag)) return;
	var v = lpFontSliderVal();
	var ratio = (v - LP_FSLIDER_MIN) / (LP_FSLIDER_MAX - LP_FSLIDER_MIN);
	if (ratio < 0) ratio = 0;
	if (ratio > 1) ratio = 1;
	var barH = Math.max(2, lpPx(2));
	var top = Math.round(s.cy - barH / 2);
	var fillW = Math.round(s.w * ratio);
	var baseCol = lpInkColor();
	var accentCol = lpCoverAccentColor();
	var dotD = lpPx(7);
	try {
		gr.FillSolidRect(s.x, top, s.w, barH, baseCol);
		if (fillW > 0) gr.FillSolidRect(s.x, top, fillW, barH, accentCol);
		gr.FillEllipse(s.x + fillW - Math.round(dotD / 2), s.cy - Math.round(dotD / 2), dotD, dotD, accentCol);
	} catch (eFS) {   }
}

function lpFontSliderSetAt(x) {
	var s = g_font_slider_rect;
	if (!s || !(s.w > 0)) return;
	var ratio = (x - s.x) / s.w;
	if (ratio < 0) ratio = 0;
	if (ratio > 1) ratio = 1;
	var v = Math.round(LP_FSLIDER_MIN + ratio * (LP_FSLIDER_MAX - LP_FSLIDER_MIN));
	if (v === lpFontSliderVal()) return;
	var gear = Math.max(LP_FONT_GEAR_MIN, Math.min(LP_FONT_GEAR_MAX, v - lpDefaultScrollSize()));
	lpSetNum('歌词·字号档位', gear);
}

function lpFontSliderHit(x, y) {
	if (LP_IMMERSED) return false;
	var s = g_font_slider_rect;
	if (!s) return false;
	if (y < s.y - lpPx(4) || y > s.y + s.h + lpPx(4)) return false;
	var pad = lpPx(8);
	return x >= s.x - pad && x <= s.x + s.w + pad;
}

function lpDrawHead(gr, z) {
	if (z.headH <= 0) return;
	var lay = lpHeadLayout(gr);
	if (!lay) return;

	var changed = false;
	if (Math.abs(lay.headH - z.headH) > 1) {
		g_head_measured = lay.headH;
		changed = true;
	}

	if (!lpP.hide_info) {
		var colUp = lpInkColor();
		var colDown = colUp;

		var up = lpEllipsize(gr, lay.up, lay.fUp, lay.textMaxW);
		var down = lpEllipsize(gr, lay.down, lay.fDown, lay.downMaxW);

		if (up) {
			lpDrawText(gr, up, lay.fUp, colUp, lay.textX, lay.upY, lay.textMaxW, lay.lh + 2, LP_A_LEFT);
		}

		// divider: same full-width style as Biography header divider
		var lineT = (!lay.lineThick || lay.lineThick <= 0) ? Math.max(1, lpPx(1)) : lay.lineThick;
		lineT = Math.max(1, Math.round(lineT));
		try { gr.SetSmoothingMode(0); } catch (eLS0) {   }
		try { gr.FillSolidRect(0, Math.round(lay.lineY), Math.max(0, Math.round(ww)), lineT, lpLineColor()); } catch (eL) {   }
		try { gr.SetSmoothingMode(2); } catch (eLS1) {   }

		if (down) {
			lpDrawText(gr, down, lay.fDown, colDown, lay.downX, lay.downY, lay.downMaxW, lay.lh + 2, LP_A_LEFT);
		}
	}

	lpDrawFontSlider(gr, lay);
	lpDrawButtons(gr, lay);

	if (changed) {
		try { window.Repaint(); } catch (eR) {   }
	}
}

// ---------------- lrc parse ----------------
var g_rows = [];
var g_src = '';
var g_track_key = '';
var g_missing = false;

var TS_RE = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
var WT_RE = /<(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?>/g;

function lpTimeOf(mm, ss, frac) {
	var t = parseInt(mm, 10) * 60 + parseInt(ss, 10);
	if (frac) t += parseInt(frac, 10) / Math.pow(10, String(frac).length);
	return t;
}

function lpParseWords(body) {
	WT_RE.lastIndex = 0;
	if (!WT_RE.test(body)) return null;
	var out = [];
	var last = 0, t = 0, first = true, m;
	WT_RE.lastIndex = 0;
	while ((m = WT_RE.exec(body))) {
		var seg = body.substring(last, m.index);
		if (seg !== '' || first) out.push({ t: t, txt: seg });
		first = false;
		t = lpTimeOf(m[1], m[2], m[3]);
		last = m.index + m[0].length;
	}
	var tail = body.substring(last);
	if (tail !== '') out.push({ t: t, txt: tail });
	var vis = [];
	for (var i = 0; i < out.length; i++) if (out[i].txt !== '') vis.push(out[i]);
	if (!vis.length) return null;
	for (var k = 0; k < vis.length; k++) vis[k].end = (k + 1 < vis.length) ? vis[k + 1].t : vis[k].t + (k > 0 ? Math.max(0.3, vis[k].t - vis[k - 1].t) : 0.8);
	return vis;
}

function lpParseLrc(text) {
	var rows = [];
	if (!text) return rows;
	var lines = String(text).replace(/\r\n|\r/g, '\n').split('\n');
	for (var i = 0; i < lines.length; i++) {
		var line = lines[i];
		if (!line) continue;
		var times = [], m;
		TS_RE.lastIndex = 0;
		while ((m = TS_RE.exec(line))) times.push(lpTimeOf(m[1], m[2], m[3]));
		if (!times.length) continue;
		TS_RE.lastIndex = 0;
		var body = line.replace(TS_RE, '').replace(/^\s+|\s+$/g, '');
		var words = lpParseWords(body);
		if (words) {
			var plain = '';
			for (var w = 0; w < words.length; w++) plain += words[w].txt;
			body = plain;
		}
		for (var k = 0; k < times.length; k++) rows.push({ t: times[k], text: body, trans: '', words: words });
	}
	rows.sort(function (a, b) { return a.t - b.t; });
	var merged = [];
	for (var r = 0; r < rows.length; r++) {
		var cur = rows[r];
		var prev = merged.length ? merged[merged.length - 1] : null;
		if (prev && Math.abs(cur.t - prev.t) < 0.05 && cur.text !== '' && cur.text !== prev.text) {
			prev.trans = prev.trans ? (prev.trans + ' / ' + cur.text) : cur.text;
			continue;
		}
		if (cur.text === '') continue;
		merged.push(cur);
	}
	return merged;
}

var LP_DEMO_LRC = [
	'[00:00.00]滚动歌词面板 · 界面演示',
	'[00:05.00]当前行放大加粗并高亮',
	'[00:09.50]其余行按距离淡出',
	'[00:13.50]滚动是缓动的，不是跳行',
	'[00:18.00]<00:18.00>逐<00:18.50>字<00:19.00>高<00:19.50>亮<00:20.00>示<00:20.50>例',
	'[00:24.00]第二语言行会作为翻译显示',
	'[00:24.00]Translation line appears under the main lyric',
	'[00:29.00]长句会按面板宽度自动缩小',
	'[00:29.00]Longer lines shrink to fit the panel width',
	'[00:34.00]右键可调字号、行距与对齐',
	'[00:34.00]Right click for size, spacing and alignment',
	'[00:39.00]双击调用 ESLyric 搜索歌词',
	'[00:39.00]Double click to run ESLyric lyric search',
	'[00:44.00]演示结束'
].join('\n');

function lpSidecarPath(path) {
	var s = String(path || '');
	if (!s) return '';
	var q = s.lastIndexOf('.');
	var slash = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
	if (q > slash) s = s.substring(0, q);
	return s + '.lrc';
}

function lpReadTextSafe(p) {
	try {
		var raw = String(utils.ReadTextFile(p) || '').replace(/^\uFEFF/, '');
		return raw;
	} catch (e) { return ''; }
}

function lpNormName(s) {
	return String(s || '').toLowerCase().replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
}

function lpCachedTF(expr) {
	var tf = g_imm_tf[expr];
	if (!tf) { tf = fb.TitleFormat(expr); g_imm_tf[expr] = tf; }
	return tf;
}
function lpTFVal(meta, expr) {
	try {
		var s = '';
		var tf = lpCachedTF(expr);
		if (lpIsCurrentStream(meta)) { try { s = String(tf.Eval(true) || ''); } catch (e0) { s = ''; } }
		if (!s) s = String(tf.EvalWithMetadb(meta) || '');
		return s.replace(/^\s+|\s+$/g, '');
	} catch (e) { return ''; }
}

function lpBaseNoExt(p) {
	var s = String(p || '');
	var slash = Math.max(s.lastIndexOf('\\'), s.lastIndexOf('/'));
	if (slash >= 0) s = s.substring(slash + 1);
	var q = s.lastIndexOf('.');
	if (q > 0) s = s.substring(0, q);
	return s;
}

function lpStripTrackNo(s) {
	return String(s || '').replace(/^\s*\d{1,3}\s*[._\-、]?\s+/, '');
}
function lpLyricNameScore(base, title, artist) {
	if (!base) return 0;
	var b = lpStripTrackNo(base);
	var full = (artist && title) ? (artist + ' - ' + title) : '';
	var full2 = (artist && title) ? (artist + '-' + title) : '';
	var score = 0;
	if (full && (base === full || b === full || b === full2)) score = 9;
	else if (title && (base === title || b === title)) score = 8;
	else if (full && (b.indexOf(full) === 0 || b.indexOf(full) >= 0)) score = 7;
	else if (artist && title && base.indexOf(artist) >= 0 && base.indexOf(title) >= 0) score = 6;
	else if (title && base.indexOf(title) >= 0) score = 5;
	else if (title && title.length >= 4 && base.indexOf(title.substring(0, Math.min(title.length, 8))) >= 0) score = 2;
	return score;
}
// Search profile\lyrics (ESLyric's default save folder) and the audio folder for a lyric file.
// Common naming is "[Artist - ]Title.lrc" (track-number prefixes tolerated).
function lpLxLyricDir() {
	try {
		if (typeof globalProperties !== 'undefined' && globalProperties) {
			return String(globalProperties.lx_lyric_dir || '').replace(/[\\\/]+$/, '');
		}
	} catch (eLD) {   }
	return '';
}

function lpFindProfileLyrics(meta) {
	var title = lpNormName(lpTFVal(meta, '%title%'));
	var artist = lpNormName(lpTFVal(meta, '%artist%'));
	var dirs = [];
	var lxDir = lpLxLyricDir();
	if (lxDir) dirs.push(lxDir);
	dirs.push(fb.ProfilePath + 'lyrics');
	try {
		var ap = String(meta.Path || '');
		if (!lpPathIsStream(ap)) {
			var sl = Math.max(ap.lastIndexOf('\\'), ap.lastIndexOf('/'));
			if (sl > 0) dirs.push(ap.substring(0, sl));
		}
	} catch (eD) {   }
	var best = null, bestScore = 0;
	for (var di = 0; di < dirs.length; di++) {
		var dir = String(dirs[di] || '');
		if (!dir) continue;
		var files = null;
		try { files = utils.Glob(dir.replace(/[\\\/]+$/, '') + '\\*'); } catch (e0) { files = null; }
		if (!files || !files.length) continue;
		for (var i = 0; i < files.length; i++) {
			var f = String(files[i] || '');
			var lf = f.toLowerCase();
			if (lf.length < 5) continue;
			var ext = lf.substring(lf.length - 4);
			if (ext !== '.lrc' && ext !== '.txt') continue;
			var base = lpNormName(lpBaseNoExt(f));
			var score = lpLyricNameScore(base, title, artist);
			if (score > bestScore) { bestScore = score; best = f; }
		}
		if (bestScore >= 8) break;
	}
	if (!best) return null;
	var raw = lpReadTextSafe(best);
	if (!raw) return null;
	var src = '同目录 ' + best;
	var bl = best.toLowerCase();
	var lxDirLow = lpLxLyricDir().toLowerCase();
	if (lxDirLow && bl.indexOf(lxDirLow + '\\') === 0) src = '歌词目录 ' + best;
	else if (bl.indexOf(String(fb.ProfilePath + 'lyrics').toLowerCase()) === 0) src = 'ESL 歌词库 ' + best;
	return { path: best, text: raw, src: src };
}

function lpFindExternalLyrics(meta) {
	var r = lpFindProfileLyrics(meta);
	if (r && lpParseLrc(r.text).length) return r;
	var p = '';
	try { p = lpPathIsStream(lpMetaPath(meta)) ? '' : lpSidecarPath(meta.Path); } catch (e3) { p = ''; }
	if (p) {
		var raw = lpReadTextSafe(p);
		if (raw && lpParseLrc(raw).length) return { path: p, text: raw, src: '文件 ' + p };
	}
	return null;
}

var g_esl_ctrl = null;
var g_esl_key = '';
var g_esl_timers = [];

function lpEslControl() {
	if (g_esl_ctrl) return g_esl_ctrl;
	var exposed = false;
	try { exposed = (fb.TitleFormat("%esl_expose_api%").Eval(true) === '1'); } catch (e0) { exposed = false; }
	if (!exposed) return null;
	try { g_esl_ctrl = new ActiveXObject("ESLyric"); } catch (e1) { g_esl_ctrl = null; }
	return g_esl_ctrl;
}

function lpEslAutoSearch(meta, key) {
	if (g_esl_key === key) return;
	g_esl_key = key;
	for (var ti = 0; ti < g_esl_timers.length; ti++) { try { clearTimeout(g_esl_timers[ti]); } catch (eT) {   } }
	g_esl_timers = [];
	var ctrl = lpEslControl();
	if (!ctrl) return;
	var title = lpTFVal(meta, '%title%');
	var artist = lpTFVal(meta, '%artist%');
	if (!title && !artist) return;
	try { ctrl.RequestLyric(title, artist); } catch (eReq) { return; }
	var delays = [1500, 3500, 7000, 12000];
	for (var di = 0; di < delays.length; di++) {
		(function (ms) {
			g_esl_timers.push(setTimeout(function () {
				if (g_esl_key !== key || g_track_key !== key) return;
				var m = null;
				try { m = fb.GetNowPlaying(); } catch (eM) { m = null; }
				if (!m || (g_rows.length && g_src !== '演示')) return;
				var r = lpFindExternalLyrics(m);
				if (!r) return;
				var rows = lpParseLrc(r.text);
				if (!rows.length) return;
				g_rows = rows; g_src = r.src; g_missing = false; g_layout = null;
				g_cur_idx = -1; g_offset = 0; g_offset_target = 0; g_offset_vel = 0;
				try { window.Repaint(); } catch (eRp) {   }
			}, ms));
		})(delays[di]);
	}
}

function lpLoadLyrics(force) {
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (e0) { meta = null; }
	if (!meta) {
		g_rows = []; g_src = ''; g_missing = true; g_layout = null;
		g_cur_idx = -1; g_offset = 0; g_offset_target = 0; g_offset_vel = 0;
		if (lpP.demo) { g_rows = lpParseLrc(LP_DEMO_LRC); g_src = '演示'; }
		window.Repaint();
		return;
	}

	var key = '';
	try {
		key = String(meta.Path || '') + '|' + String(meta.RawPath || '');
		if (lpIsCurrentStream(meta)) key += '|' + lpTFVal(meta, '%title%') + '|' + lpTFVal(meta, '%artist%');
	} catch (e1) { key = ''; }
	if (!force && key === g_track_key && (g_rows.length || g_missing)) return;
	if (key !== g_track_key) g_esl_key = '';
	g_track_key = key;

	var txt = '';
	g_src = '';
	// 1. profile\lyrics (ESLyric save folder)  2. beside the audio file  3. tag
	var ext = lpFindExternalLyrics(meta);
	if (ext) { txt = ext.text; g_src = ext.src; }
	if (!String(txt).replace(/\s+/g, '')) {
		try {
			var tagExpr = '$if2(%LYRICS%,%UNSYNCED LYRICS%)';
			if (lpIsCurrentStream(meta)) {
				try { txt = String(fb.TitleFormat(tagExpr).Eval(true) || ''); } catch (e20) { txt = ''; }
			}
			if (!txt) txt = String(fb.TitleFormat(tagExpr).EvalWithMetadb(meta) || '');
			if (txt) g_src = '标签';
		} catch (e2) { txt = ''; }
	}

	g_rows = lpParseLrc(txt);
	if (!g_rows.length) {
		// nothing local: ask ESLyric to search/download automatically, retry picks up the saved file
		lpEslAutoSearch(meta, key);
		if (lpP.demo) { g_rows = lpParseLrc(LP_DEMO_LRC); g_src = '演示'; }
	}
	g_missing = g_rows.length === 0;
	g_layout = null;
	g_cur_idx = -1;
	g_offset = 0;
	g_offset_target = 0;
	g_offset_vel = 0;
	try { window.Repaint(); } catch (e5) {   }
}

// ---------------- lyric state ----------------
var g_offset = 0;
var g_offset_target = 0;
var g_offset_vel = 0;
var g_last_offset_ms = 0;
var g_last_time = -1;
var g_cur_idx = -1;
var g_browsing = false;
var g_browse_until = 0;
var g_browse_offset = 0;
var g_layout = null;

function lpPlayTime() {
	try { if (fb.IsPlaying) return fb.PlaybackTime || 0; } catch (e) {   }
	return 0;
}

function lpIndexAt(t) {
	var lo = 0, hi = g_rows.length - 1, ans = -1;
	while (lo <= hi) {
		var mid = (lo + hi) >> 1;
		if (g_rows[mid].t <= t + 0.001) { ans = mid; lo = mid + 1; }
		else hi = mid - 1;
	}
	return ans;
}

// ---------------- lyric layout ----------------
function lpEoleBaseSize() {
	return (typeof g_fsize === 'number' && g_fsize > 0) ? g_fsize : 12;
}
// 默认滚动歌词 = Eole 基准 12 时为 24；默认沉浸歌词 = Eole 基准 12 时为 36。
// 全局字号 +1 时滚动 +1、沉浸 +2；自定义档位同样按 1x / 2x 步长叠加。
function lpDefaultScrollSize() {
	return lpEoleBaseSize() + 12;
}
function lpDefaultImmersedSize() {
	return (lpEoleBaseSize() + 6) * 2;
}
function lpBaseSize() {
	var gear = lpP.font_gear | 0;
	if (LP_IMMERSED) return Math.max(10, lpDefaultImmersedSize() + gear * 2);
	return Math.max(10, lpDefaultScrollSize() + gear);
}
function lpGearLabel(n) {
	n = n | 0;
	return n > 0 ? '+' + n : String(n);
}

function lpBuildLayout(gr, z) {
	var baseSize = lpBaseSize();
	var hlSize = baseSize + lpP.highlight_grow;
	var trSize = Math.max(9, baseSize - (LP_IMMERSED ? 8 : 4));
	var rowGap = lpPx(10) + lpPxSigned(lpP.line_gap);
	var padL = (LP_IMMERSED ? lpImmersedLead() : lpPx(28)) + lpPx(lpP.side_pad);
	var lyrX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
	var lyrW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;
	var availW = Math.max(60, lyrW - padL * 2);

	var rows = [];
	var y = 0;
	for (var i = 0; i < g_rows.length; i++) {
		var r = g_rows[i];
		var isHl = (i === g_cur_idx);
		var size = isHl ? hlSize : baseSize;
		var font = lpFont(size, isHl && !!lpP.hl_bold);
		var lh = lpTextH(gr, font);
		var tw = lpTextW(gr, r.text, font);
		if (tw > availW && tw > 0) {
			var scale = availW / tw;
			size = Math.max(9, Math.floor(size * scale));
			font = lpFont(size, isHl && !!lpP.hl_bold);
			lh = lpTextH(gr, font);
			tw = lpTextW(gr, r.text, font);
		}
		var tFont = null, tH = 0;
		if (lpP.show_trans && r.trans) {
			tFont = lpFont(trSize, false);
			tH = lpTextH(gr, tFont);
		}
		rows.push({ i: i, y: y, h: lh, font: font, tw: tw, tFont: tFont, tH: tH });
		y += lh + rowGap;
		if (tH) y += tH + Math.round(rowGap * 0.4);
	}
	return { rows: rows, padL: padL, availW: availW, total: y, x0: lyrX };
}

function lpEnsureLayout(gr, z) {
	var key = g_rows.length + '|' + g_cur_idx + '|' + (typeof z.lyrX === 'number' ? z.lyrX : 0) + '|' + (typeof z.lyrW === 'number' ? z.lyrW : z.w) + '|' + z.lyrH + '|' + lpP.font_gear + '|' + lpP.line_gap
		+ '|' + lpP.highlight_grow + '|' + lpP.show_trans + '|' + lpP.side_pad + '|' + lpP.hl_bold
		+ '|' + (typeof g_fsize !== 'undefined' ? g_fsize : 0)
		+ '|' + (typeof g_fontDpi !== 'undefined' ? g_fontDpi : 1);
	if (g_layout && g_layout.key === key) return g_layout;
	var lay = lpBuildLayout(gr, z);
	lay.key = key;
	g_layout = lay;
	g_offset_target = lpRowOffset(lay, g_cur_idx);
	return lay;
}

function lpRowOffset(lay, idx) {
	if (idx < 0 || idx >= lay.rows.length) return 0;
	var r = lay.rows[idx];
	return r.y + (r.h + r.tH) / 2;
}

// ---------------- lyric paint ----------------
function lpRowX(lay, row) {
	var x0 = (typeof lay.x0 === 'number') ? lay.x0 : 0;
	if (LP_IMMERSED || lpP.align === 1) return x0 + lay.padL;
	if (lpP.align === 2) return x0 + lay.padL + Math.round(lay.availW - row.tw);
	return x0 + lay.padL + Math.round((lay.availW - row.tw) / 2);
}

function lpFadeForRow(idx, curIdx) {
	var d = Math.abs(idx - curIdx);
	if (d <= 0) return 1;
	var a = 1 - d * 0.30;
	if (a < 0.10) a = 0.10;
	return a;
}

function lpWithAlpha(c, alpha) {
	var a = Math.max(0, Math.min(255, Math.round(alpha * 255)));
	return ((c & 0x00FFFFFF) | (a << 24)) >>> 0;
}

// Track properties block shown when no lyric is available (fields follow foobox infoArt.js)
// Track properties list shown when no lyric is available (layout and fields follow foobox properties.js)
var LP_PROP_LANG_META = {
	'TITLE': '标题', 'ALBUM': '专辑', 'ARTIST': '艺术家', 'ALBUM ARTIST': '专辑艺术家',
	'TRACKNUMBER': '音轨号', 'DISCNUMBER': '碟片编号', 'DATE': '日期', 'RATING': '等级',
	'GENRE': '流派', 'COMMENT': '注释', 'COMPOSER': '作曲', 'PERFORMER': '指挥',
	'MOOD': '喜爱', 'TOTALTRACKS': '合计音轨', 'TOTALDISCS': '合计碟片'
};
var LP_PROP_LANG_TECH = {
	'bitrate': '比特率', 'bitspersample': '采样比特', 'channels': '声道', 'codec': '编解码',
	'encoding': '编码类型', 'cue_embedded': '内嵌 CUE', 'samplerate': '采样率', 'tool': '工具',
	'codec_profile': '编解码配置', 'tagtype': '标签类型', 'composer': '作曲', 'performer': '指挥',
	'totaltracks': '合计音轨'
};
var LP_PROP_LOCATION = ['文件名', '文件夹名', '文件路径', '子曲目索引', '文件大小', '修改日期'];
var LP_PROP_LOCATION_TF = ['%filename_ext%', '$directory_path(%path%)', '%path%', '%subsong%', '[%filesize_natural%]', '[%last_modified%]'];
var g_prop_key = '';
var g_prop_rows = [];
var g_prop_name_w = 0;
var g_prop_scroll = 0;
var g_prop_view = { rows: 0, rowH: 0, top: 0, h: 0, groups: [] };
var g_prop_collapsed = {};
var g_prop_col_loaded = false;
function lpPropLoadCollapsed() {
	g_prop_col_loaded = true;
	g_prop_collapsed = {};
	var s = '';
	try { s = String(window.GetProperty('属性·折叠', '')) || ''; } catch (e0) { s = ''; }
	if (!s) return;
	var arr = s.split(',');
	for (var i = 0; i < arr.length; i++) {
		if (arr[i]) g_prop_collapsed[arr[i]] = true;
	}
}
function lpPropSaveCollapsed() {
	var ids = [];
	for (var k in g_prop_collapsed) {
		if (g_prop_collapsed[k]) ids.push(k);
	}
	try { window.SetProperty('属性·折叠', ids.join(',')); } catch (e0) {   }
}
function lpPropToggleGroup(gid) {
	if (!gid) return;
	if (g_prop_collapsed[gid]) delete g_prop_collapsed[gid];
	else g_prop_collapsed[gid] = true;
	lpPropSaveCollapsed();
	g_prop_key = '';
	window.Repaint();
}

function lpPropTF(meta, t) {
	try {
		var p = lpCachedTF('$if2(%__@%,%path%)').EvalWithMetadb(meta) || '';
		var tf = lpCachedTF(t);
		if (fb.IsPlaying && (p.indexOf('http') === 0 || p.indexOf('mms') === 0)) return tf.Eval() || '';
		return tf.EvalWithMetadb(meta) || '';
	} catch (e0) { return ''; }
}
function lpPropNumStr(v) {
	return String(v == null ? '' : v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
function lpPropResolve(meta) {
	try {
		var np = fb.GetNowPlaying();
		if (np) return np;
	} catch (eN) {   }
	try { return fb.GetFocusItem(); } catch (eF) { return null; }
}
function lpPropLines(meta) {
	var key = 'none';
	if (meta) {
		try { key = String(meta.Path || '') + '|' + String(meta.RawPath || '') + '|' + String(meta.SubSong || 0) + '|' + String(meta.Length || 0); } catch (e0) { key = 'none'; }
	}
	if (key === g_prop_key) return g_prop_rows;
	if (!g_prop_col_loaded) lpPropLoadCollapsed();
	g_prop_key = key;
	g_prop_scroll = 0;
	var out = [];
	if (meta) {
		var fi = null;
		try { fi = meta.GetFileInfo(); } catch (eI) { fi = null; }
		// metadata
		if (fi) {
			out.push({ group: '元数据', gid: '元数据' });
			try {
				for (var i = 0; i < fi.MetaCount; i++) {
					var name = String(fi.MetaName(i) || '');
					var upper = name.toUpperCase();
					if (upper.indexOf('LYRICS') > -1) continue;
					if (upper.indexOf('MUSICBRAINZ') === 0) continue;
					var num = fi.MetaValueCount(i);
					for (var j = 0; j < num; j++) {
						var val = String(fi.MetaValue(i, j) || '').replace(/\s{2,}/g, ' ');
						var label = LP_PROP_LANG_META[upper];
						if (!label) label = name;
						out.push({ name: label, value: val, gid: '元数据' });
					}
				}
			} catch (eM) {   }
		}
		// location
		out.push({ group: '位置', gid: '位置' });
		for (var li = 0; li < LP_PROP_LOCATION.length; li++) {
			var lv = '';
			if (li === 3) { try { lv = String(meta.SubSong); } catch (eS) { lv = ''; } }
			else if (li === 2) { try { lv = String(meta.Path || ''); } catch (eP) { lv = ''; } }
			else lv = String(lpPropTF(meta, LP_PROP_LOCATION_TF[li]) || '').replace(/^\s+|\s+$/g, '');
			out.push({ name: LP_PROP_LOCATION[li], value: lv, gid: '位置' });
		}
		// tech
		out.push({ group: '常规', gid: '常规' });
		var dur = '';
		try { dur = utils.FormatDuration(Math.max(0, meta.Length || 0)); } catch (eD) { dur = ''; }
		var samples = lpPropNumStr(lpPropTF(meta, '%length_samples%').replace(/^\s+|\s+$/g, ''));
		out.push({ name: '持续时间', value: dur + (samples ? ' (' + samples + ' samples)' : ''), gid: '常规' });
		if (fi) {
			try {
				for (var k = 0; k < fi.InfoCount; k++) {
					var iname = String(fi.InfoName(k) || '');
					var low = iname.toLowerCase();
					if (low === 'md5') continue;
					var ival = String(fi.InfoValue(k) || '').replace(/\s{2,}/g, ' ');
					var ilabel = LP_PROP_LANG_TECH[low];
					if (!ilabel) ilabel = iname;
					out.push({ name: ilabel, value: ival, gid: '常规' });
				}
			} catch (eT) {   }
		}
	}
	if (out.length) {
		var filt = [];
		for (var qi = 0; qi < out.length; qi++) {
			var q = out[qi];
			if (q.group) { filt.push(q); continue; }
			if (!g_prop_collapsed[q.gid]) filt.push(q);
		}
		out = filt;
	}
	g_prop_rows = out;
	return out;
}
function lpPropActive() {
	if (g_rows.length) return false;
	try { if (lpP.demo) return false; } catch (e0) {   }
	return true;
}
function lpDrawProps(gr, z, meta) {
	var rows = lpPropLines(meta);
	if (!rows.length) return;
	var lyrX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
	var lyrW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;
	var font = lpFont(lpHeadBaseSize(), false);
	var lh = lpTextHStr(gr, font);
	var rowH = Math.max(1, Math.round(lh * 1.25) + lpPxSigned(lpP.prop_gap));
	var padL = (LP_IMMERSED ? lpImmersedLead() : lpPx(28)) + lpPx(lpP.side_pad);
	var padTop = lpPx(6);
	var areaTop = z.lyrY + padTop;
	var areaH = Math.max(rowH, z.lyrH - padTop * 2);
	var viewRows = Math.max(1, Math.floor(areaH / rowH));
	var maxOff = Math.max(0, rows.length - viewRows);
	if (g_prop_scroll > maxOff) g_prop_scroll = maxOff;
	if (g_prop_scroll < 0) g_prop_scroll = 0;
	// name column width
	var nameW = 0;
	for (var i = 0; i < rows.length; i++) {
		if (rows[i].sep || rows[i].group) continue;
		var nw = 0;
		try { nw = gr.CalcTextWidth(rows[i].name, font); } catch (eW) { nw = String(rows[i].name).length * lh; }
		if (nw > nameW) nameW = nw;
	}
	nameW = Math.round(nameW + lpPx(20));
	var valX = padL + nameW;
	var valW = Math.max(lpPx(40), lyrW - valX - padL);
	g_prop_view = { rows: viewRows, rowH: rowH, top: areaTop, h: areaH, groups: [] };
	g_prop_name_w = nameW;
	var nameCol = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
	var valCol = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
	var accentCol = lpCoverAccentColor();
	var altCol = (colors && colors.alternate_row !== undefined && colors.alternate_row !== null) ? colors.alternate_row : null;
	var altIdx = 0;
	var gFont = lpGlyphFont(10);
	var drawH = lh + 2;
	for (var r = 0; r < viewRows; r++) {
		var idx = g_prop_scroll + r;
		if (idx >= rows.length) break;
		var item = rows[idx];
		var y = areaTop + r * rowH;
		if (item.sep) continue;
		if (item.group) {
			var gid = item.gid || item.group;
			var isCol = !!g_prop_collapsed[gid];
			g_prop_view.groups.push({ gid: gid, x: lyrX + padL, y: y, w: Math.max(lpPx(40), lyrW - padL * 2), h: rowH });
			try { gr.DrawString(isCol ? '\uE76C' : '\uE70D', gFont, accentCol, lyrX + padL, y, drawH, drawH, LP_GF_CENTER); } catch (eGG) {   }
			var gxRel = padL + drawH + lpPx(2);
			lpDrawRowText(gr, String(item.group), font, accentCol, lyrX + gxRel, y, Math.max(lpPx(40), lyrW - gxRel - padL), drawH, LP_A_LEFT);
			continue;
		}
		if (lpP.alt_row && altCol !== null && (altIdx % 2) === 0) {
			try { gr.FillSolidRect(lyrX, y, lyrW, rowH, altCol); } catch (eAlt) {   }
		}
		altIdx++;
		lpDrawRowText(gr, String(item.name), font, nameCol, lyrX + padL, y, nameW - lpPx(8), drawH, LP_A_LEFT);
		var sv = lpEllipsize(gr, String(item.value), font, valW);
		if (sv) lpDrawRowText(gr, sv, font, valCol, lyrX + valX, y, valW, drawH, LP_A_LEFT);
	}
}

function lpDrawLineProgress(gr, x, cy, w, ratio, mode) {
	if (!mode || !(w > 0)) return;
	if (ratio < 0) ratio = 0;
	if (ratio > 1) ratio = 1;
	var normalCol = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
	var accentCol = lpCoverAccentColor();
	var barH = Math.max(2, lpPx(2));
	var top = Math.round(cy - barH / 2);
	var fillW = Math.max(0, Math.min(w, Math.round(w * ratio)));
	var dotD = lpPx(7);
	var dotX = x + fillW;
	var dotY = cy;
	try {
		gr.FillSolidRect(x, top, w, barH, normalCol);
		if (fillW > 0) gr.FillSolidRect(x, top, fillW, barH, accentCol);
		gr.FillEllipse(dotX - Math.round(dotD / 2), dotY - Math.round(dotD / 2), dotD, dotD, accentCol);
	} catch (eProg) {   }
}

var LP_USAGE_TITLE = '歌词面板使用说明';
var LP_USAGE_SUB = '当前未播放歌曲，也没有可显示的歌词或歌曲属性。';
var LP_USAGE_ITEMS = [
	'播放与歌词来源：播放歌曲后，面板会依次读取 ESLyric 保存目录、音频同目录的 .lrc 文件以及音轨标签中的歌词；本地未找到时会尝试调用 ESLyric 自动搜索。',
	'滚动歌词：在歌词区域滚动普通滚轮可浏览歌词；双击歌词区域调用 ESLyric 搜索歌词；右键可设置对齐方式、滚动方式、逐字进度条、高亮行加粗、歌词渐隐、翻译行以及自定义字号。',
	'字号与行距：CTRL+滚轮 或顶部字号滑块可调整歌词字号档位，滚动歌词默认 24 号、沉浸歌词默认 36 号；Shift+滚轮 在歌词或属性区域调整行距，在频谱区域调整频谱高度；右键“自定义字号”可选择默认档位或输入自定义档位。',
	'频谱与封面：在滚动歌词和沉浸歌词的频谱区域，普通滚轮可调整频谱高度（步长 8，范围 24–240）；沉浸歌词中，普通滚轮在封面区域切换封面与歌手图片，频谱隐藏时在倒影区域滚动可重新显示频谱；顶部按钮可收起沉浸歌词，鼠标悬停按钮可查看文字提示。',
	'属性视图：没有歌词但当前或选中的曲目可用时，面板会显示歌曲属性；点击分组标题可折叠分组，普通滚轮可滚动属性内容；右键菜单中的“无歌词演示”可开启或关闭滚动歌词演示。'
];

function lpUsageWrapLines(gr, text, font, maxW) {
	var out = [];
	var s = String(text == null ? '' : text);
	if (!s) return out;
	var cur = '';
	for (var i = 0; i < s.length; i++) {
		var ch = s.charAt(i);
		if (ch === '\n') { if (cur) out.push(cur); cur = ''; continue; }
		if (cur && lpTextW(gr, cur + ch, font) > maxW) { out.push(cur); cur = ch; }
		else cur += ch;
	}
	if (cur) out.push(cur);
	return out;
}

function lpBuildUsageLayout(gr, z, bodySize) {
	var headFont = lpFont(Math.max(14, bodySize + 5), true);
	var bodyFont = lpFont(bodySize, false);
	var lyrX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
	var lyrW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;
	var padL = (LP_IMMERSED ? lpImmersedLead() : lpPx(28)) + lpPx(lpP.side_pad);
	var areaX = lyrX + padL;
	var areaW = Math.max(lpPx(120), lyrW - padL * 2);
	var headLH = lpTextH(gr, headFont) + lpPx(2);
	var bodyLH = lpTextH(gr, bodyFont) + lpPx(2);
	var itemGap = lpPx(6);
	var lines = [];
	var y = 0;
	var headLines = lpUsageWrapLines(gr, LP_USAGE_TITLE, headFont, areaW);
	for (var h = 0; h < headLines.length; h++) {
		lines.push({ text: headLines[h], font: headFont, kind: 'head', y: y, lh: headLH });
		y += headLH;
	}
	y += lpPx(4);
	var subLines = lpUsageWrapLines(gr, LP_USAGE_SUB, bodyFont, areaW);
	for (var s = 0; s < subLines.length; s++) {
		lines.push({ text: subLines[s], font: bodyFont, kind: 'sub', y: y, lh: bodyLH });
		y += bodyLH;
	}
	y += lpPx(9);
	for (var i = 0; i < LP_USAGE_ITEMS.length; i++) {
		var itemLines = lpUsageWrapLines(gr, '· ' + LP_USAGE_ITEMS[i], bodyFont, areaW);
		for (var j = 0; j < itemLines.length; j++) {
			lines.push({ text: itemLines[j], font: bodyFont, kind: 'body', y: y, lh: bodyLH });
			y += bodyLH;
		}
		if (i < LP_USAGE_ITEMS.length - 1) y += itemGap;
	}
	return { x: areaX, w: areaW, lines: lines, total: y, bodySize: bodySize };
}

function lpDrawUsageGuide(gr, z) {
	var lyrX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
	var lyrW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;
	var lyrY = z.lyrY;
	var lyrH = z.lyrH;
	var padTop = lpPx(8);
	var availH = Math.max(1, lyrH - padTop * 2);
	var baseSize = Math.max(11, Math.min(15, lpEoleBaseSize() + 1));
	var lay = lpBuildUsageLayout(gr, z, baseSize);
	if (lay.total > availH) {
		var scaled = Math.max(10, Math.floor(baseSize * availH / Math.max(1, lay.total)));
		if (scaled < baseSize) lay = lpBuildUsageLayout(gr, z, scaled);
	}
	var y0 = lyrY + Math.max(padTop, Math.round((lyrH - lay.total) / 2));
	var headCol = lpCoverAccentColor();
	var subCol = (colors && colors.superfaded_txt) ? colors.superfaded_txt : 0x99ffffff;
	var bodyCol = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
	var clipped = false;
	try { if (gr.PushClip) { gr.PushClip(lyrX, lyrY, lyrW, lyrH); clipped = true; } } catch (eClipG) { clipped = false; }
	for (var i = 0; i < lay.lines.length; i++) {
		var ln = lay.lines[i];
		var col = (ln.kind === 'head') ? headCol : ((ln.kind === 'sub') ? subCol : bodyCol);
		var flags = ((ln.kind === 'body' || LP_IMMERSED) ? LP_A_LEFT : LP_A_CENTER);
		lpDrawRowText(gr, ln.text, ln.font, col, lay.x, y0 + ln.y, lay.w, ln.lh, flags);
	}
	if (clipped) { try { gr.PopClip(); } catch (ePC2) {   } }
}

function lpDrawLyrics(gr, z) {
	if (z.lyrH <= 0) return;

	if (!g_rows.length) {
		var meta = lpPropResolve();
		if (meta) { lpDrawProps(gr, z, meta); return; }
		var stopped = false;
		try { stopped = !fb.IsPlaying; } catch (eStopChk) { stopped = true; }
		if (stopped) { lpDrawUsageGuide(gr, z); return; }
		var font = lpFont(lpBaseSize(), false);
		var msg = '无曲目信息';
		var col = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
		var lh = lpTextH(gr, font);
		var msgX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
		var msgW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;
		var msgFlags = LP_IMMERSED ? LP_A_LEFT : LP_A_CENTER;
		if (LP_IMMERSED) msgX += lpImmersedLead() + lpPx(lpP.side_pad);
		lpDrawRowText(gr, msg, font, col, msgX, Math.round(z.lyrY + z.lyrH / 2 - lh / 2), msgW, lh + 2, msgFlags);
		return;
	}

	var lay = lpEnsureLayout(gr, z);
	var centerY = z.lyrY + z.lyrH / 2;
	var lyrX = (typeof z.lyrX === 'number') ? z.lyrX : 0;
	var lyrW = (typeof z.lyrW === 'number') ? z.lyrW : z.w;

	var normalCol = (colors && colors.normal_txt) ? colors.normal_txt : 0xff000000;
	var hlCol = lpCoverAccentColor();
	var transCol = (colors && colors.faded_txt) ? colors.faded_txt : 0xccffffff;
	var flags = LP_IMMERSED ? LP_A_LEFT : ((lpP.align === 1) ? LP_A_LEFT : ((lpP.align === 2) ? LP_A_RIGHT : LP_A_CENTER));
	var t = fb.IsPlaying ? lpPlayTime() : 0;

	var clipped = false;
	try {
		if (gr.PushClip) { gr.PushClip(lyrX, z.lyrY, lyrW, z.lyrH); clipped = true; }
	} catch (eClip) { clipped = false; }

	for (var i = 0; i < lay.rows.length; i++) {
		var row = lay.rows[i];
		var yTop = Math.round(centerY + (row.y - g_offset) - (row.h + row.tH) / 2);
		if (yTop > z.lyrY + z.lyrH + row.h) break;
		if (yTop + row.h + row.tH < z.lyrY - 4) continue;

		var r = g_rows[row.i];
		if (!r) continue;
		var cy = yTop + (row.h + row.tH) / 2;
		var isHl = (row.i === g_cur_idx);
		var rowAlpha = (!lpP.fade || g_cur_idx < 0) ? 1 : lpFadeForRow(row.i, g_cur_idx);
		var x = lpRowX(lay, row);
		var col = isHl ? hlCol : lpRowColor(normalCol, rowAlpha);
		lpDrawRowText(gr, r.text, row.font, col, x, yTop, row.tw + 4, row.h + 2, flags);
		if (isHl && lpP.bar_mode > 0 && fb.IsPlaying) {
			var lineStart = r.t || 0;
			var lineEnd = 0;
			if (row.i + 1 < g_rows.length) lineEnd = g_rows[row.i + 1].t || 0;
			if (!(lineEnd > lineStart)) {
				try { lineEnd = fb.PlaybackLength || 0; } catch (eLen) { lineEnd = 0; }
			}
			if (!(lineEnd > lineStart)) lineEnd = lineStart + 5;
			var ratio = (t - lineStart) / (lineEnd - lineStart);
			if (ratio < 0) ratio = 0;
			if (ratio > 1) ratio = 1;
			var bw = Math.max(lpPx(40), row.tw);
			var bx = x - Math.round((bw - row.tw) / 2);
			var rowBottom = yTop + row.h + (row.tH ? row.tH + Math.round(row.tH * 0.15) : 0);
			lpDrawLineProgress(gr, bx, rowBottom + lpPx(8), bw, ratio, lpP.bar_mode);
		}

		if (row.tH) {
			var ty = yTop + row.h + Math.round(row.tH * 0.15);
			lpDrawRowText(gr, r.trans, row.tFont, lpRowColor(transCol, rowAlpha), lay.x0 + lay.padL, ty, lay.availW, row.tH + 2, flags);
		}
	}

	if (clipped) {
		try { gr.PopClip(); } catch (ePop) {   }
	}
}

// ---------------- spectrum styles ----------------
var COLOR = {
	blue: 0xff63a4ff,
	cyan: 0xff55d6d9,
	green: 0xff63d471,
	yellow: 0xffffd166,
	orange: 0xffff9f43,
	red: 0xffff5d73,
	purple: 0xffc792ea,
	white: 0xffedf2f7,
	black: 0xff000000
};

var SPEC_RANGES_A = [
	{ to: -36, color: COLOR.blue },
	{ to: -18, color: COLOR.green },
	{ to: -6, color: COLOR.yellow },
	{ to: 0, color: COLOR.red }
];
var SPEC_RANGES_B = [
	{ to: -48, color: COLOR.purple },
	{ to: -24, color: COLOR.cyan },
	{ to: -12, color: COLOR.green },
	{ to: 0, color: COLOR.orange }
];
var METER_RANGES_A = [
	{ to: -18, color: COLOR.green },
	{ to: -6, color: COLOR.yellow },
	{ to: 0, color: COLOR.red }
];
var METER_RANGES_B = [
	{ to: -24, color: COLOR.blue },
	{ to: -9, color: COLOR.green },
	{ to: -3, color: COLOR.yellow },
	{ to: 0, color: COLOR.red }
];
var VU_RANGES_A = [
	{ to: -10, color: COLOR.green },
	{ to: 0, color: COLOR.yellow },
	{ to: 3, color: COLOR.red }
];
var VU_RANGES_B = [
	{ to: -12, color: COLOR.cyan },
	{ to: -3, color: COLOR.green },
	{ to: 0, color: COLOR.yellow },
	{ to: 6, color: COLOR.red }
];

function lpPreset(name, values) { return { name: name, values: values }; }

function lpSpectrum(o) {
	return Object.assign({
		Channel: 'mix', FftSize: 4096, FftWindow: 'nuttall4b', FftWindowDurationMs: 0, FftRateDivisor: 2,
		Bands: 96, BarWidth: 0, Gap: 1, SegmentSize: 6, SegmentGap: 0, ColorMode: 'gradient',
		MinFrequency: 40, MaxFrequency: 20000, MinDb: -78, MaxDb: 0,
		AttackMs: 18, ReleaseMs: 120, PeakHoldMs: 180, PeakGravity: 3,
		Gain: 1, Ranges: SPEC_RANGES_A, ShowPeak: true, PeakColor: COLOR.white, PeakSize: 1
	}, o || {});
}
function lpWaveform(o) {
	return Object.assign({
		Channel: 'mix', Points: 'auto', DurationMs: 300, Gain: 1,
		LineWidth: 1.25, GlowStrength: 0.2, GlowRadius: 3, Smoothing: 0.1,
		Style: 'line', Color: COLOR.cyan
	}, o || {});
}
function lpPeak(o) {
	return Object.assign({
		Channel: 'mix', MinDb: -60, MaxDb: 0, AttackMs: 0, ReleaseMs: 150,
		PeakHoldMs: 500, PeakGravity: 3, Ranges: METER_RANGES_A,
		SegmentSize: 6, SegmentGap: 0, ColorMode: 'gradient',
		PeakColor: COLOR.white, PeakSize: 1, ShowPeak: true,
		ClipWidth: 4, ShowClip: false, ClipHoldMs: 1000, ClipColor: COLOR.red
	}, o || {});
}
function lpVu(o) {
	return Object.assign({
		Channel: 'mix', ReferenceDbfs: -18, MinVu: -20, MaxVu: 3,
		AttackMs: 300, ReleaseMs: 300, PeakHoldMs: 150, PeakGravity: 3,
		Ranges: VU_RANGES_A, SegmentSize: 6, SegmentGap: 0, ColorMode: 'gradient',
		PeakColor: COLOR.white, PeakSize: 1, ShowPeak: false
	}, o || {});
}
function lpSpectrogram(o) {
	return Object.assign({
		Channel: 'mix', Style: 'scrolling', FftSize: 4096, FftWindow: 'nuttall4b',
		FftWindowDurationMs: 0, ColumnIntervalMs: 16, MinFrequency: 40, MaxFrequency: 20000,
		MinDb: -84, MaxDb: 0, Gain: 1, Scale: 'log', Palette: 'inferno',
		Color: COLOR.white, BackgroundColor: COLOR.black
	}, o || {});
}
function lpVectorscope(o) {
	return Object.assign({
		DurationMs: 40, Points: 1024, LeftChannel: 0, RightChannel: 1,
		Color: COLOR.cyan, Mode: 'points', Scale: 1, AspectScale: true,
		PointSize: 1.5, LineWidth: 1, GlowStrength: 0.25, GlowRadius: 3, PersistenceMs: 300
	}, o || {});
}

var SPECTRUM_PRESETS = [
	lpPreset('平滑', lpSpectrum()),
	lpPreset('细节', lpSpectrum({
		FftSize: 16384, Bands: 192, Gap: 0, SegmentSize: 5, SegmentGap: 2,
		ColorMode: 'discrete', MinFrequency: 25, MaxFrequency: 22000,
		MinDb: -96, ReleaseMs: 170, PeakHoldMs: 320, PeakGravity: 2,
		Ranges: SPEC_RANGES_B, PeakSize: 2
	})),
	lpPreset('柱条', lpSpectrum({
		FftSize: 2048, Bands: 80, BarWidth: 5, Gap: 2,
		SegmentSize: 7, SegmentGap: 3, ColorMode: 'discrete',
		MinDb: -72, AttackMs: 8, ReleaseMs: 80, Gain: 1.15,
		Ranges: SPEC_RANGES_A, ShowPeak: false
	})),
	lpPreset('渐变', lpSpectrum({
		FftSize: 4096, Bands: 112, BarWidth: 0, Gap: 1,
		SegmentSize: 5, SegmentGap: 2, ColorMode: 'gradient',
		MinFrequency: 35, MaxFrequency: 20000, MinDb: -84,
		AttackMs: 12, ReleaseMs: 130, PeakHoldMs: 220, PeakGravity: 3,
		Ranges: SPEC_RANGES_B, PeakSize: 2
	}))
];

var WAVEFORM_PRESETS = [
	lpPreset('轨迹', lpWaveform()),
	lpPreset('包络', lpWaveform({
		Points: 512, DurationMs: 500, Gain: 1.25, LineWidth: 2,
		GlowStrength: 0.5, GlowRadius: 7, Smoothing: 0.4,
		Style: 'envelope', Color: COLOR.purple
	})),
	lpPreset('快速', lpWaveform({
		Points: 192, DurationMs: 80, Gain: 1.4, LineWidth: 1.5,
		GlowStrength: 0.15, GlowRadius: 2, Smoothing: 0.05,
		Style: 'line', Color: COLOR.green
	})),
	lpPreset('辉光', lpWaveform({
		Points: 384, DurationMs: 220, Gain: 1.35, LineWidth: 1,
		GlowStrength: 0.5, GlowRadius: 4, Smoothing: 0.25,
		Style: 'line', Color: COLOR.blue
	}))
];

var PEAK_PRESETS = [
	lpPreset('平滑', lpPeak()),
	lpPreset('渐变', lpPeak({
		MinDb: -66, ReleaseMs: 180, PeakHoldMs: 600, PeakGravity: 2.5,
		Ranges: METER_RANGES_B, SegmentSize: 6, SegmentGap: 2,
		ColorMode: 'gradient', PeakSize: 2, ShowClip: true,
		ClipWidth: 4, ClipHoldMs: 1200
	})),
	lpPreset('离散', lpPeak({
		MinDb: -72, ReleaseMs: 220, PeakHoldMs: 750, PeakGravity: 2,
		Ranges: METER_RANGES_B, SegmentSize: 5, SegmentGap: 2,
		ColorMode: 'discrete', PeakSize: 3, ShowClip: true,
		ClipWidth: 5, ClipHoldMs: 1500
	})),
	lpPreset('快速', lpPeak({
		MinDb: -48, ReleaseMs: 70, PeakHoldMs: 100, PeakGravity: 6,
		SegmentSize: 3, SegmentGap: 1, ColorMode: 'discrete',
		PeakSize: 1, ShowClip: true, ClipWidth: 3, ClipHoldMs: 400
	}))
];

var VU_PRESETS = [
	lpPreset('经典', lpVu()),
	lpPreset('渐变', lpVu({
		ReferenceDbfs: -18, MinVu: -24, MaxVu: 3,
		AttackMs: 260, ReleaseMs: 320, PeakHoldMs: 250, PeakGravity: 3,
		Ranges: VU_RANGES_B, SegmentSize: 6, SegmentGap: 2,
		ColorMode: 'gradient', PeakSize: 2, ShowPeak: true
	})),
	lpPreset('宽幅', lpVu({
		ReferenceDbfs: -20, MinVu: -40, MaxVu: 6,
		AttackMs: 500, ReleaseMs: 550, PeakHoldMs: 500, PeakGravity: 1.5,
		Ranges: VU_RANGES_B, SegmentSize: 8, SegmentGap: 0, ColorMode: 'gradient',
		PeakSize: 3, ShowPeak: true
	})),
	lpPreset('离散', lpVu({
		ReferenceDbfs: -18, MinVu: -24, MaxVu: 3,
		AttackMs: 180, ReleaseMs: 220, PeakHoldMs: 100, PeakGravity: 5,
		SegmentSize: 5, SegmentGap: 2, ColorMode: 'discrete',
		PeakSize: 2, ShowPeak: true
	}))
];

var SPECTROGRAM_PRESETS = [
	lpPreset('滚动', lpSpectrogram()),
	lpPreset('静止', lpSpectrogram({
		Style: 'stationary', FftSize: 8192, ColumnIntervalMs: 32,
		MinFrequency: 30, MaxFrequency: 18000, MinDb: -96,
		Gain: 1.15, Scale: 'linear', Palette: 'grayscale', Color: COLOR.cyan
	})),
	lpPreset('快速', lpSpectrogram({
		Style: 'scrolling', FftSize: 2048, ColumnIntervalMs: 8,
		MinFrequency: 60, MaxFrequency: 16000, MinDb: -72,
		Gain: 1.2, Scale: 'log', Palette: 'inferno'
	}))
];

var VECTORSCOPE_PRESETS = [
	lpPreset('点', lpVectorscope()),
	lpPreset('线', lpVectorscope({
		DurationMs: 80, Points: 2048, Mode: 'lines', Scale: 1.15, LineWidth: 1.5,
		GlowStrength: 0.55, GlowRadius: 7, PersistenceMs: 700, Color: COLOR.purple
	})),
	lpPreset('宽幅', lpVectorscope({
		DurationMs: 160, Points: 4096, Mode: 'points', Scale: 1.4,
		AspectScale: false, PointSize: 2.25, GlowStrength: 0.5,
		GlowRadius: 7, PersistenceMs: 1100, Color: COLOR.orange
	}))
];

var STYLE_GROUPS = [
	{ label: '频谱', source: 1, kind: 'single', presets: SPECTRUM_PRESETS },
	{ label: '波形', source: 0, kind: 'single', presets: WAVEFORM_PRESETS },
	{ label: '峰值表', source: 2, kind: 'stereo', presets: PEAK_PRESETS },
	{ label: 'VU表', source: 3, kind: 'stereo', presets: VU_PRESETS },
	{ label: '频谱图', source: 4, kind: 'single', presets: SPECTROGRAM_PRESETS },
	{ label: '矢量示波器', source: 5, kind: 'single', presets: VECTORSCOPE_PRESETS }
];

var STYLES = [];
(function lpFlattenStyles() {
	for (var gi = 0; gi < STYLE_GROUPS.length; gi++) {
		var g = STYLE_GROUPS[gi];
		for (var pi = 0; pi < g.presets.length; pi++) {
			STYLES.push({ group: g.label, name: g.presets[pi].name, source: g.source, kind: g.kind, values: g.presets[pi].values });
		}
	}
})();

// ---------------- vis management ----------------
var g_vis = { source: -1, single: null, stereo: [null, null] };
var g_prev_engine_iv = 16;
var g_style_idx = 0;

function lpApplyVisProps(obj, values) {
	for (var k in values) {
		try { obj[k] = values[k]; } catch (e) {   }
	}
}

function lpReleaseVis() {
	g_vis.single = null;
	g_vis.stereo = [null, null];
	g_vis.source = -1;
}

function lpApplyStyle(idx) {
	var st = STYLES[idx];
	if (!st) return;
	if (!lpP.spec_show) { lpReleaseVis(); return; }
	try {
		if (g_vis.source !== st.source) {
			lpReleaseVis();
			g_vis.source = st.source;
			if (st.kind === 'stereo') {
				g_vis.stereo = [vis.Create(st.source, {}, {}), vis.Create(st.source, {}, {})];
			} else {
				g_vis.single = vis.Create(st.source, {}, {});
			}
		}
		if (st.kind === 'stereo') {
			for (var ch = 0; ch < 2; ch++) {
				var v = g_vis.stereo[ch];
				if (!v) continue;
				lpApplyVisProps(v, st.values);
				try { v.Channel = ch; } catch (eCh) {   }
			}
		} else if (g_vis.single) {
			lpApplyVisProps(g_vis.single, st.values);
		}
	} catch (eCreate) {   }
}

function lpApplyEngineIv(v) {
	if (v !== 8 && v !== 16 && v !== 32) return;
	lpP.engine_iv = v;
	try { vis.UpdateIntervalMs = v; } catch (e) {   }
	try { window.SetProperty("可视化·引擎间隔", v); } catch (eP) {   }
}

// ---------------- immersive track info / cover ----------------
function lpDrawImmersedInfo(gr, z) {
	if (!(z.infoH > 0)) return;
	var lines = lpImmInfoLines();
	if (!lines.length) return;
	var font = lpFont(16, false);
	var col = lpInkColor();
	var y = z.infoY;
	for (var i = 0; i < lines.length; i++) {
		var txt = lpEllipsize(gr, lines[i], font, z.infoW);
		if (txt) {
			var tw = lpTextW(gr, txt, font);
			var tx = z.infoX + Math.round((z.infoW - tw) / 2);
			if (tx < z.infoX) tx = z.infoX;
			try { gr.DrawString(txt, font, col, tx, y, tw + 4, z.infoLineH + 2, LP_A_LEFT); } catch (eI) {   }
		}
		y += z.infoLineH;
		if (i === 0 && lines.length > 1) y += lpPx(10);
		if (i === 1 && lines.length > 2) y += lpPx(8);
	}
}

var g_imm_cover = { key: '', img: null, nextTry: 0 };
var g_imm_cover_visible = false;
var g_imm_lx_cover = { key: '', path: '' };
var g_imm_render = { key: '', img: null };
var g_imm_mask = null;
var g_imm_mask_key = '';
var g_imm_render_artist = { key: '', img: null };
var g_imm_refl = { key: '', img: null };
var g_imm_refl_mask = { key: '', img: null };
var g_imm_fill = { key: '', img: null };
var LP_IMM_PAGE_MS = 5000;
var LP_IMM_FLIP_MS = 450;
var LP_IMM_COVER_RADIUS_RATIO = 0.25;
var LP_IMM_ROUND_SUPER_N = 5;
var LP_IMM_ROUND_CURVE_STEPS = 64;
var g_imm_artist = { key: '', path: '', img: null, started: 0, nextTry: 0, fallback: false };
var g_imm_show = 0;
var g_imm_flip = { active: false, from: 0, to: 0, start: 0, dur: LP_IMM_FLIP_MS };
var g_imm_next_flip = 0;

function lpImmResetCarousel() {
	g_imm_show = 0;
	g_imm_flip = { active: false, from: 0, to: 0, start: 0, dur: LP_IMM_FLIP_MS };
	g_imm_next_flip = Date.now() + LP_IMM_PAGE_MS;
}

function lpImmFinishFlip() {
	if (!g_imm_flip.active) return false;
	g_imm_show = g_imm_flip.to;
	g_imm_flip.active = false;
	g_imm_next_flip = Date.now() + LP_IMM_PAGE_MS;
	return true;
}

function lpImmFlipNow() {
	if (!LP_IMMERSED) return false;
	var cover = lpImmCoverImage();
	var artist = lpImmArtistImage();
	if (!cover || !artist) return false;
	if (g_imm_flip.active) lpImmFinishFlip();
	var now = Date.now();
	g_imm_flip = { active: true, from: g_imm_show, to: (g_imm_show === 0 ? 1 : 0), start: now, dur: LP_IMM_FLIP_MS };
	g_imm_next_flip = now + LP_IMM_PAGE_MS;
	try { window.Repaint(); } catch (eFl) {   }
	return true;
}

function lpImmCleanName(s, max) {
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

function lpImmArtistNorm(s) {
	return String(s || '').toLowerCase().replace(/[\\\/:*?"<>|]/g, '').replace(/[\s\-_.,'’"()\[\]]/g, '').trim();
}

function lpImmFileExists(p) {
	try { if (typeof utils.FileExists === 'function') return !!utils.FileExists(p); } catch (eF) {   }
	return false;
}

function lpImmArtistDirs() {
	var out = [];
	function addDir(d) {
		d = String(d || '').replace(/[\\\/]+$/, '');
		if (!d) return;
		var low = d.toLowerCase();
		for (var i = 0; i < out.length; i++) if (out[i].toLowerCase() === low) return;
		out.push(d);
	}
	try { addDir(globalProperties.lx_artist_cache_dir); } catch (eD0) {   }
	try { addDir(fb.ProfilePath + 'Lxbox\\cache\\artist'); } catch (eD1) {   }
	return out;
}

function lpImmArtistNames(name) {
	var a = String(name || '').trim();
	if (!a) return [];
	var out = [a];
	var first = a.split(/\s*(?:;|&|\/|,|\bfeat\.?\b|\bft\.?\b|\bvs\.?\b)\s*/i)[0].trim();
	if (first && first !== a) out.push(first);
	return out;
}

function lpImmArtistSpecificPath(name) {
	var dirs = lpImmArtistDirs();
	var names = lpImmArtistNames(name);
	if (!names.length) return '';
	var exts = ['.jpg', '.jpeg', '.png', '.webp', '.bmp'];
	var norms = [];
	for (var n0 = 0; n0 < names.length; n0++) norms.push(lpImmArtistNorm(names[n0]));
	for (var di = 0; di < dirs.length; di++) {
		var dir = dirs[di];
		for (var ni = 0; ni < names.length; ni++) {
			var c = lpImmCleanName(names[ni], 40);
			if (!c) continue;
			for (var ei = 0; ei < exts.length; ei++) {
				var p = dir + '\\' + c + exts[ei];
				if (lpImmFileExists(p)) return p;
			}
		}
		var files = null;
		try { if (typeof utils.Glob === 'function') files = utils.Glob(dir + '\\*'); } catch (eG) { files = null; }
		if (!files || !files.length) continue;
		for (var fi = 0; fi < files.length; fi++) {
			var f = String(files[fi] || '');
			var leaf = f;
			var sl = Math.max(f.lastIndexOf('\\'), f.lastIndexOf('/'));
			if (sl >= 0) leaf = f.substring(sl + 1);
			var dot = leaf.lastIndexOf('.');
			if (dot <= 0) continue;
			var ext = leaf.substring(dot).toLowerCase();
			var extOk = false;
			for (var ex = 0; ex < exts.length; ex++) if (exts[ex] === ext) { extOk = true; break; }
			if (!extOk) continue;
			var fn = lpImmArtistNorm(leaf.substring(0, dot));
			for (var nn = 0; nn < norms.length; nn++) if (norms[nn] && fn === norms[nn]) return f;
		}
	}
	return '';
}

function lpImmArtistPlaceholderPath() {
	var dirs = lpImmArtistDirs();
	var names = ['未知歌手'];
	var exts = ['.jpg', '.jpeg', '.png', '.webp', '.bmp'];
	for (var di = 0; di < dirs.length; di++) {
		for (var ni = 0; ni < names.length; ni++) {
			for (var ei = 0; ei < exts.length; ei++) {
				var p = dirs[di] + '\\' + names[ni] + exts[ei];
				if (lpImmFileExists(p)) return p;
			}
		}
	}
	return '';
}

function lpImmArtistImage() {
	if (!LP_IMMERSED) return null;
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (eA0) { meta = null; }
	if (!meta) return null;
	var name = lpTFVal(meta, '%artist%');
	if (!name) return null;
	var now = Date.now();
	if (g_imm_artist.key !== name) g_imm_artist = { key: name, path: '', img: null, started: now, nextTry: 0, fallback: false };
	if (g_imm_artist.img) {
		if (!g_imm_artist.fallback) return g_imm_artist.img;
		if (g_imm_artist.nextTry && now < g_imm_artist.nextTry) return g_imm_artist.img;
		var realPath = lpImmArtistSpecificPath(name);
		if (!realPath) {
			g_imm_artist.nextTry = now + ((now - g_imm_artist.started < 60000) ? 2500 : 10000);
			return g_imm_artist.img;
		}
		var realImg = null;
		try { if (typeof gdi.Image === 'function') realImg = gdi.Image(realPath); } catch (eAReal) { realImg = null; }
		if (realImg && !(realImg.Width > 1 && realImg.Height > 1)) realImg = null;
		if (!realImg) {
			g_imm_artist.nextTry = now + ((now - g_imm_artist.started < 60000) ? 2500 : 10000);
			return g_imm_artist.img;
		}
		g_imm_artist.path = realPath;
		g_imm_artist.img = realImg;
		g_imm_artist.fallback = false;
		g_imm_render_artist = { key: '', img: null };
		return realImg;
	}
	if (g_imm_artist.nextTry && now < g_imm_artist.nextTry) return null;
	var wait = (now - g_imm_artist.started < 60000) ? 2500 : 10000;
	g_imm_artist.nextTry = now + wait;
	var path = lpImmArtistSpecificPath(name);
	var isFallback = false;
	if (!path) {
		path = lpImmArtistPlaceholderPath();
		isFallback = !!path;
	}
	if (!path) return null;
	var img = null;
	try { if (typeof gdi.Image === 'function') img = gdi.Image(path); } catch (eA1) { img = null; }
	if (img && !(img.Width > 1 && img.Height > 1)) img = null;
	if (!img) return null;
	g_imm_artist.path = path;
	g_imm_artist.img = img;
	g_imm_artist.fallback = isFallback;
	return img;
}

function lpImmRenderedImage(slot, img, srcKey, size, rad) {
	var cache = (slot === 'artist') ? g_imm_render_artist : g_imm_render;
	var rk = srcKey + '|' + size + '|' + rad;
	if (cache.key === rk && cache.img) return cache.img;
	var rimg = null, tmp = null, tg = null;
	try {
		tmp = gdi.CreateImage(size, size);
		tg = tmp.GetGraphics();
		try { tg.SetInterpolationMode(1); } catch (eI) {   }
		var iw = img.Width, ih = img.Height;
		var side = Math.min(iw, ih);
		if (side < 1) side = 1;
		var sx = Math.floor((iw - side) / 2), sy = Math.floor((ih - side) / 2);
		tg.DrawImage(img, 0, 0, size, size, sx, sy, side, side);
		tmp.ReleaseGraphics(tg);
		tg = null;
		if (rad > 0) {
			var mask = lpImmRoundMask(size, rad);
			if (mask) tmp.ApplyMask(mask);
		}
		rimg = tmp;
	} catch (eCover) {
		if (tg) { try { tmp.ReleaseGraphics(tg); } catch (eCR) {   } }
		rimg = null;
	}
	var next = { key: rk, img: rimg };
	if (slot === 'artist') g_imm_render_artist = next; else g_imm_render = next;
	return rimg;
}

function lpImmCarouselTick(now, playing) {
	if (!LP_IMMERSED || !playing) return false;
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (eC0) { meta = null; }
	if (!meta) return false;
	var cover = lpImmCoverImage();
	var artist = lpImmArtistImage();
	if (!cover || !artist) {
		var changed = false;
		if (lpImmFinishFlip()) changed = true;
		if (g_imm_show !== 0) { g_imm_show = 0; changed = true; }
		g_imm_next_flip = now + LP_IMM_PAGE_MS;
		return changed;
	}
	if (!g_imm_next_flip) g_imm_next_flip = now + LP_IMM_PAGE_MS;
	if (g_imm_flip.active) {
		var p = (now - g_imm_flip.start) / g_imm_flip.dur;
		if (p >= 1) {
			g_imm_show = g_imm_flip.to;
			g_imm_flip.active = false;
			g_imm_next_flip = now + LP_IMM_PAGE_MS;
		}
		return true;
	}
	if (now >= g_imm_next_flip) {
		g_imm_flip = { active: true, from: g_imm_show, to: (g_imm_show === 0 ? 1 : 0), start: now, dur: LP_IMM_FLIP_MS };
		return true;
	}
	return false;
}
function lpImmCoverImage() {
	var meta = null;
	try { meta = fb.GetNowPlaying(); } catch (e0) { meta = null; }
	if (!meta) { g_imm_cover = { key: 'none', img: null, nextTry: 0 }; return null; }
	var key = lpImmTrackKey(meta);
	var now = Date.now();
	if (g_imm_cover.key === key) {
		if (g_imm_cover.img) return g_imm_cover.img;
		if (g_imm_cover.nextTry && now < g_imm_cover.nextTry) return null;
	}
	var img = null;
	try {
		if (typeof gdi.Image === 'function' && lpIsCurrentStream(meta) && g_imm_lx_cover &&
			g_imm_lx_cover.key === key && g_imm_lx_cover.path && lpImmFileExists(g_imm_lx_cover.path)) {
			img = gdi.Image(g_imm_lx_cover.path);
		}
	} catch (eLxCover) { img = null; }
	if (img && !(img.Width > 1 && img.Height > 1)) img = null;
	if (!img) {
		try { if (typeof fw_coverArt === 'function') img = fw_coverArt(meta); } catch (e1) { img = null; }
	}
	if (!img) { try { img = utils.GetAlbumArtV2(meta, AlbumArtId.front); } catch (e2) { img = null; } }
	if (img && !(img.Width > 1 && img.Height > 1)) img = null;
	g_imm_cover = { key: key, img: img, nextTry: img ? 0 : (now + 1000) };
	return img;
}
function lpImmFillContinuousRoundedRect(gb, x, y, w, h, rad, color) {
	x = Math.round(x); y = Math.round(y);
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	rad = Math.max(0, Math.min(rad, w / 2, h / 2));
	if (rad <= 0.001) { gb.FillSolidRect(x, y, w, h, color); return; }
	var n = LP_IMM_ROUND_SUPER_N, invN = 1 / n, steps = LP_IMM_ROUND_CURVE_STEPS;
	var pts = [];
	function addCorner(cx, cy, sx, sy, startPi2, endPi2) {
		for (var i = 0; i <= steps; ++i) {
			var t = i / steps;
			var phi = startPi2 + (endPi2 - startPi2) * t;
			var c = Math.cos(phi), s = Math.sin(phi);
			var d = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), invN);
			pts.push(x + cx + sx * rad * c / d, y + cy + sy * rad * s / d);
		}
	}
	addCorner(w - rad, rad, 1, -1, Math.PI / 2, 0);
	addCorner(w - rad, h - rad, 1, 1, 0, Math.PI / 2);
	addCorner(rad, h - rad, -1, 1, Math.PI / 2, 0);
	addCorner(rad, rad, -1, -1, 0, Math.PI / 2);
	try { gb.SetSmoothingMode(2); } catch (eRR0) {   }
	gb.FillPolygon(color, 1, pts);
	try { gb.SetSmoothingMode(0); } catch (eRR1) {   }
}
function lpImmRoundMask(size, rad) {
	size = Math.max(1, Math.round(size));
	rad = Math.max(0, Math.min(Math.round(rad), Math.floor(size / 2)));
	var key = 'super5:' + size + 'x' + rad;
	if (g_imm_mask && g_imm_mask_key === key) return g_imm_mask;
	var m = null;
	try {
		var ss = 4, sw = size * ss, sh = size * ss;
		m = gdi.CreateImage(sw, sh);
		var g = m.GetGraphics();
		g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
		try { g.SetSmoothingMode(0); } catch (eS) {   }
		lpImmFillContinuousRoundedRect(g, 0, 0, sw, sh, rad * ss, GetGrey(0));
		m.ReleaseGraphics(g);
		m = m.Resize(size, size, 7);
	} catch (eMask) { return null; }
	g_imm_mask = m;
	g_imm_mask_key = key;
	return m;
}
function lpImmRoundedFillImage(size, rad, color) {
	var key = size + 'x' + rad + ':' + color;
	if (g_imm_fill.key === key && g_imm_fill.img) return g_imm_fill.img;
	var img = null, g = null;
	try {
		var mask = lpImmRoundMask(size, rad);
		if (mask) {
			img = gdi.CreateImage(size, size);
			g = img.GetGraphics();
			g.FillSolidRect(0, 0, size, size, color);
			img.ReleaseGraphics(g);
			g = null;
			img.ApplyMask(mask);
		}
	} catch (eFill) {
		if (g && img) { try { img.ReleaseGraphics(g); } catch (eFR) {   } }
		img = null;
	}
	g_imm_fill = { key: key, img: img };
	return img;
}
function lpImmReflMask(size, reflH) {
	var key = size + 'x' + reflH;
	if (g_imm_refl_mask.key === key && g_imm_refl_mask.img) return g_imm_refl_mask.img;
	var mask = null, mg = null;
	try {
		mask = gdi.CreateImage(size, reflH);
		mg = mask.GetGraphics();
		// Biography-style reflection mask: 20% strength, 10% gradient.
		// ApplyMask keeps dark pixels, so start light (255 - strength) at the top
		// and brighten to white (fully transparent) at the end of the reflection.
		var strength = 255 * 20 / 100;
		var gradient = 10 / 10 - 1;
		var km = strength / 500 + gradient / 10;
		for (var k = 0; k < reflH; ++k) {
			var kk = (k + 0.5) * 500 / reflH;
			var v = strength - kk * km;
			if (v < 0) v = 0; else if (v > 255) v = 255;
			mg.FillSolidRect(0, k, size, 1, GetGrey(Math.round(255 - v)));
		}
		mask.ReleaseGraphics(mg);
		mg = null;
	} catch (eRM) {
		if (mg && mask) { try { mask.ReleaseGraphics(mg); } catch (eRM2) {   } }
		mask = null;
	}
	g_imm_refl_mask = { key: key, img: mask };
	return mask;
}
function lpImmReflectionImage(rendered, srcKey, size, rad, reflH) {
	if (!rendered || !(reflH > 0) || reflH > size) return null;
	var key = srcKey + '|' + size + '|' + rad + '|' + reflH;
	if (g_imm_refl.key === key && g_imm_refl.img) return g_imm_refl.img;
	var refl = null;
	try {
		var slice = rendered.Clone(0, size - reflH, size, reflH);
		if (slice) {
			slice.RotateFlip(6);
			var mask = lpImmReflMask(size, reflH);
			if (mask) {
				slice.ApplyMask(mask);
				refl = slice;
			}
		}
	} catch (eRefl) { refl = null; }
	g_imm_refl = { key: key, img: refl };
	return refl;
}
function lpDrawImmersedCover(gr, z) {
	var size = Math.round(z.coverW);
	if (!(size > 0)) return;
	var x = Math.round(z.coverX), y = Math.round(z.coverY);
	var rad = Math.min(Math.floor(size / 2), Math.max(1, Math.round(size * LP_IMM_COVER_RADIUS_RATIO)));
	var img = lpImmCoverImage();
	var coverR = img ? lpImmRenderedImage('cover', img, g_imm_cover.key, size, rad) : null;
	var artistImg = lpImmArtistImage();
	var artistR = artistImg ? lpImmRenderedImage('artist', artistImg, g_imm_artist.key, size, rad) : null;
	var shownR = null, shownKey = '';

	if (coverR || artistR) {
		if (!coverR) {
			gr.DrawImage(artistR, x, y, size, size, 0, 0, size, size);
			shownR = artistR;
			shownKey = 'a|' + g_imm_artist.key;
		} else if (!artistR) {
			gr.DrawImage(coverR, x, y, size, size, 0, 0, size, size);
			shownR = coverR;
			shownKey = 'c|' + g_imm_cover.key;
		} else if (g_imm_flip.active) {
			var p = (Date.now() - g_imm_flip.start) / g_imm_flip.dur;
			if (p < 0) p = 0;
			if (p > 1) p = 1;
			var fromR = (g_imm_flip.from === 1) ? artistR : coverR;
			var toR = (g_imm_flip.to === 1) ? artistR : coverR;
			gr.DrawImage(toR, x, y, size, size, 0, 0, size, size);
			var fw = Math.round(size * (1 - p));
			if (fw > 0) {
				gr.DrawImage(fromR, x, y, fw, size, 0, 0, size, size);
				var shY = y + rad;
				var shH = size - rad * 2;
				var shadeW = Math.max(1, Math.round(fw * 0.32));
				if (shH > 0 && shadeW > 0) {
					try { gr.FillGradRect(x + fw - shadeW, shY, shadeW, shH, 0, 0x00000000, 0x55000000, 1); } catch (eSh) {   }
					try { gr.FillSolidRect(x + fw - 1, shY, 1, shH, 0x40000000); } catch (eLn) {   }
				}
			}
			shownR = toR;
			shownKey = (g_imm_flip.to === 1) ? ('a|' + g_imm_artist.key) : ('c|' + g_imm_cover.key);
		} else {
			var curR = (g_imm_show === 1) ? artistR : coverR;
			gr.DrawImage(curR, x, y, size, size, 0, 0, size, size);
			shownR = curR;
			shownKey = (g_imm_show === 1) ? ('a|' + g_imm_artist.key) : ('c|' + g_imm_cover.key);
		}
	} else {
		var bg = lpP.darklayout ? GetGrey(48) : GetGrey(236);
		var bgImg = lpImmRoundedFillImage(size, rad, bg);
		try {
			if (bgImg) gr.DrawImage(bgImg, x, y, size, size, 0, 0, size, size);
			else if (gr.FillRoundRect) gr.FillRoundRect(x, y, size, size, rad, rad, bg);
			else gr.FillSolidRect(x, y, size, size, bg);
		} catch (eBg) {   }
		try {
			var gf = lpGlyphFont(Math.max(16, Math.round(size * 0.26)));
			if (gf) gr.DrawString('\uE72C', gf, lpInkColor(), x, y, size, size, LP_GF_CENTER);
		} catch (eGlyph) {   }
	}

	if (shownR && z.reflH > 0 && !lpP.spec_show) {
		var reflH = Math.round(z.reflH);
		var refl = lpImmReflectionImage(shownR, shownKey, size, rad, reflH);
		if (refl) {
			try { gr.DrawImage(refl, x, Math.round(z.reflY), size, reflH, 0, 0, size, reflH); } catch (eDrawRefl) {   }
		}
	}
}

// ---------------- spectrum paint ----------------
function lpDrawBottomFade(gr, w, z) {
	try {
		if (LP_IMMERSED && !lpP.immersed_fade) return;
		if (typeof fw_bottomFadeDraw === 'function') fw_bottomFadeDraw(gr, w, z.h, colors, 0);
	} catch (eBand) {   }
}

function lpDrawVis(visObj, gr, x, y, w, h) {
	if (!visObj) return;
	try {
		if (gr && typeof gr._emGetNativeGraphics === 'function') {
			var st = gr._emGetNativeGraphics();
			if (st && st.gr) {
				visObj.Draw(st.gr, x + (Number(st.ox) || 0), y + (Number(st.oy) || 0), w, h);
				return;
			}
		}
	} catch (eNative) {   }
	visObj.Draw(gr, x, y, w, h);
}

function lpDrawSpec(gr, z) {
	if (z.specH <= 0) return;
	var sx = (typeof z.specX === 'number') ? z.specX : 0;
	var sw = (typeof z.specW === 'number') ? z.specW : z.w;
	try {
		if (g_vis.source === 2 || g_vis.source === 3) {
			if (g_vis.stereo[0] && g_vis.stereo[1]) {
				var gap = lpPx(4);
				var firstH = Math.max(0, Math.floor((z.specH - gap) * 0.5));
				var secondH = Math.max(0, z.specH - gap - firstH);
				lpDrawVis(g_vis.stereo[0], gr, sx, z.specY, sw, firstH);
				lpDrawVis(g_vis.stereo[1], gr, sx, z.specY + firstH + gap, sw, secondH);
			}
		} else if (g_vis.single) {
			lpDrawVis(g_vis.single, gr, sx, z.specY, sw, z.specH);
		}
	} catch (eDraw) {   }
}

function lpRefreshColors() {
	try {
		if (typeof fw_bottomFadeApplyColors === 'function') fw_bottomFadeApplyColors(colors, !!lpP.darklayout);
	} catch (eC) {   }
}

// ---------------- paint ----------------
function on_paint(gr, x, y, width, height, rects) {
	try {
		var lpPW = window.Width, lpPH = window.Height;
		if (lpPW > 0 && lpPH > 0 && (lpPW !== ww || lpPH !== wh)) {
			ww = lpPW; wh = lpPH;
			lpInvalidateLayout();
		}
	} catch (eLPPS) {   }
	if (!LP_IMMERSED && g_head_measured <= 0) {
		try {
			var lpHeadPre = lpHeadLayout(gr);
			if (lpHeadPre && lpHeadPre.headH > 0) g_head_measured = lpHeadPre.headH;
		} catch (eLPHM) {   }
	}
	var z = lpZones();
	if (z.w <= 0 || z.h <= 0) return;
	if (rects && rects.length === 0) return;

	var mainOpaque = false;
	try { if (typeof fw_syncMainSurface === 'function') mainOpaque = fw_syncMainSurface(); } catch (eMainS) {   }

	fw_runPaintRects(gr, rects, function () {
		if (mainOpaque) { try { fw_paintMainBase(gr, z.w, z.h); } catch (eMainB) {   } }
		if (LP_IMMERSED) {
			g_lp_gdi_text = false;
			try { gr.SetSmoothingMode(2); } catch (eS) {   }
			lpDrawImmersedInfo(gr, z);
			lpDrawImmersedCover(gr, z);
			lpDrawSpec(gr, z);
			lpDrawLyrics(gr, z);
			lpDrawBottomFade(gr, z.w, z);
			lpDrawImmersedTopBar(gr);
			try { gr.SetSmoothingMode(0); } catch (eS2) {   }
		} else {
			g_lp_gdi_text = lpCanGdiText(gr);
			try { gr.SetSmoothingMode(2); } catch (eS0) {   }
			lpDrawHead(gr, z);
			lpDrawLyrics(gr, z);
			lpDrawSpec(gr, z);
			lpDrawBottomFade(gr, z.w, z);
		}
	});
}

// ---------------- tick ----------------
var g_tick_timer = null;
var g_tick_iv = 0;
var g_last_spec_paint = 0;
var g_last_head_paint = 0;
var g_last_prog_paint = 0;

function lpSyncTick() {
	var iv = Math.max(8, Math.min(16, Math.round(1000 / Math.max(30, lpP.spec_fps))));
	if (g_tick_timer && g_tick_iv === iv) return;
	if (g_tick_timer) { clearInterval(g_tick_timer); g_tick_timer = null; }
	g_tick_iv = iv;
	g_tick_timer = setInterval(lpTick, iv);
}

function lpStopTick() {
	if (g_tick_timer) { clearInterval(g_tick_timer); g_tick_timer = null; }
	g_tick_iv = 0;
}

function lpAdvanceOffset(now) {
	if (!(now > 0)) now = Date.now();
	var dt = g_last_offset_ms ? (now - g_last_offset_ms) / 1000 : 0.016;
	g_last_offset_ms = now;
	if (!(dt > 0.001)) dt = 0.016;
	if (dt > 0.05) dt = 0.05;
	if (lpP.scroll_mode === 1) {
		var d = g_offset_target - g_offset;
		if (Math.abs(d) < 0.05 && Math.abs(g_offset_vel) < 0.5) {
			if (g_offset !== g_offset_target) { g_offset = g_offset_target; g_offset_vel = 0; return true; }
			g_offset_vel = 0;
			return false;
		}
		var steps = Math.max(1, Math.ceil(dt * 240));
		var h = dt / steps;
		var k = 180, c = 18;
		for (var s = 0; s < steps; s++) {
			var acc = k * (g_offset_target - g_offset) - c * g_offset_vel;
			g_offset_vel += acc * h;
			g_offset += g_offset_vel * h;
		}
		return true;
	}
	var d2 = g_offset_target - g_offset;
	if (Math.abs(d2) > 0.4) { g_offset += d2 * 0.20; return true; }
	if (Math.abs(d2) > 0.01) { g_offset = g_offset_target; return true; }
	return false;
}

function lpTick() {
	var need = false;
	var now = Date.now();
	var playing = false;
	try { playing = !!fb.IsPlaying; } catch (e) { playing = false; }

	if (playing) {
		var t = lpPlayTime();
		var idx = lpIndexAt(t);
		if (idx !== g_cur_idx) { g_cur_idx = idx; g_layout = null; need = true; }
	} else if (g_last_time !== -2) {
		g_last_time = -2;
		if (g_rows.length) need = true;
	}

	if (g_browsing && now >= g_browse_until) {
		g_browsing = false;
		g_layout = null;
		need = true;
	}

	if (!(g_browsing && now < g_browse_until)) {
		if (lpAdvanceOffset(now)) need = true;
	}

	if (lpP.spec_show && playing) {
		var specIv = 1000 / Math.max(30, lpP.spec_fps);
		if (now - g_last_spec_paint >= specIv) { g_last_spec_paint = now; need = true; }
	}

	if (playing && lpP.bar_mode && g_rows.length) {
		if (now - g_last_prog_paint >= 16) { g_last_prog_paint = now; need = true; }
	}

		if (LP_IMMERSED) {
			var immHasCover = !!lpImmCoverImage();
			if (immHasCover !== g_imm_cover_visible) { g_imm_cover_visible = immHasCover; need = true; }
			if (lpImmCarouselTick(now, playing)) need = true;
		}

	if (!LP_IMMERSED && lpP.info_refresh > 0) {
		if (now - g_last_head_paint >= lpP.info_refresh * 1000) {
			g_last_head_paint = now;
			var oldUp = g_head_up, oldDown = g_head_down;
			g_head_key = '\u0000force';
			var fNow = lpHeadFields();
			if (fNow.up !== oldUp || fNow.down !== oldDown) { g_head_layout = null; need = true; }
		}
	}

	if (need) { try { window.Repaint(); } catch (eR) {   } }
}

// ---------------- events ----------------
var g_mx = 0, g_my = 0;
var g_cursor = null;
var g_lp_resizing = null;
var g_lp_tooltip = null;

function _lpTooltipDeactivate() {
	try { if (g_lp_tooltip) g_lp_tooltip.Deactivate(); } catch (eTd) {   }
}

function _lpTooltipUpdate(x, y, b) {
	if (!g_lp_tooltip) return;
	if (b && b.tip) {
		var delay = (typeof globalProperties !== 'undefined' && globalProperties && typeof globalProperties.tooltip_button_delay === 'number')
			? globalProperties.tooltip_button_delay : 500;
		try { g_lp_tooltip.ActivateDelay(b.tip, x + lpPx(8), b.y + b.h + lpPx(4), delay, lpPx(240), false, b.id); } catch (eTu) {   }
	} else _lpTooltipDeactivate();
}

function on_size() {
	ww = window.Width;
	wh = window.Height;
	fw_setResizeBg();
	lpSyncImmersedPseudoCaption();
	g_head_measured = 0;
	lpInvalidateLayout();
	try { if (typeof fw_applyChildSurface === 'function') fw_applyChildSurface(); } catch (eS) {   }
}

function on_font_changed() {
	g_fonts = {};
	lpClearHeadFonts();
	lpInvalidateLayout();
	window.Repaint();
}

function on_colours_changed() {
	lpThemeDark(lpThemeDarkGuess());
	try { get_colors_global(); } catch (e) {   }
	lpRefreshColors();
	try { fw_notify('fw_theme_request', ''); } catch (eReq) {   }
	window.Repaint();
}

function lpCurrentStreamKey() {
	var m = null;
	try { m = fb.GetNowPlaying(); } catch (e0) { m = null; }
	if (!m || !lpIsCurrentStream(m)) return '';
	return lpTFVal(m, '%title%') + '|' + lpTFVal(m, '%artist%') + '|' + lpTFVal(m, '%album%');
}

function lpRefreshStreamIfChanged() {
	var k = lpCurrentStreamKey();
	if (!k || k === g_stream_meta_key) return false;
	g_stream_meta_key = k;
	g_head_key = '';
	g_imm_info.key = '';
	g_layout = null;
	lpLoadLyrics(true);
	try { window.Repaint(); } catch (eRp) {   }
	return true;
}

function on_playback_dynamic_info_track() {
	lpRefreshStreamIfChanged();
}

function on_playback_time(time) {
	lpRefreshStreamIfChanged();
}

function on_playback_new_track() {
	lpLoadLyrics(true);
	g_stream_meta_key = lpCurrentStreamKey();
	g_head_key = '';
	g_head_layout = null;
	g_last_time = -1;
	g_imm_cover = { key: '', img: null, nextTry: 0 };
	g_imm_info.key = '';
	lpImmResetCarousel();
	window.Repaint();
}

function on_playback_start() {
	lpLoadLyrics(false);
	g_stream_meta_key = lpCurrentStreamKey();
	g_last_time = -1;
	window.Repaint();
}

function on_playback_stop() {
	g_last_time = -1;
	g_stream_meta_key = '';
	g_head_key = '';
	g_head_layout = null;
	g_imm_cover = { key: '', img: null, nextTry: 0 };
	g_imm_info.key = '';
	lpImmResetCarousel();
	// 停止播放后不再保留上一首的滚动歌词；无属性可显示时由 lpDrawLyrics 显示使用说明。
	g_rows = []; g_src = ''; g_missing = true; g_layout = null; g_track_key = '';
	g_cur_idx = -1; g_offset = 0; g_offset_target = 0; g_offset_vel = 0;
	g_prop_key = '';
	if (lpP.demo) { g_rows = lpParseLrc(LP_DEMO_LRC); g_src = '演示'; }
	window.Repaint();
}

function on_playback_pause() {
	g_last_time = -1;
	lpImmFinishFlip();
	window.Repaint();
}

function on_playback_seek() {
	g_last_time = -1;
	g_layout = null;
	g_offset = g_offset_target;
	g_offset_vel = 0;
	window.Repaint();
}

function on_visibility_changed(is_visible) {
	if (!is_visible) return;
	var lpSizeChanged = false;
	try {
		var lpVW = window.Width, lpVH = window.Height;
		if (lpVW > 0 && lpVH > 0 && (lpVW !== ww || lpVH !== wh)) { ww = lpVW; wh = lpVH; lpSizeChanged = true; }
	} catch (eLPVW) {   }
	lpSyncImmersedPseudoCaption();
	try { if (typeof fw_applyChildSurface === 'function') fw_applyChildSurface(); } catch (e) {   }
	if (lpSizeChanged) lpInvalidateLayout();
	else g_layout = null;
	window.Repaint();
}

function lpApplyThemeColors(noRepaint) {
	try { if (typeof get_colors_global === 'function') get_colors_global(); } catch (eC) {   }
	lpRefreshColors();
	// Colors only: keep fonts and measured layout untouched so switching dark/light does not shift lyric rows.
	if (!noRepaint) {
		try { window.Repaint(); } catch (eR) {   }
	}
}

function fw_onBusMessage(name, info) {
	if (name === 'layout_state') {
		try {
			var lpLayoutSynced = (typeof syncStateFromNotify === 'function') ? syncStateFromNotify(name, info) : false;
			if (!lpLayoutSynced && typeof layout_state !== 'undefined' && layout_state) {
				var lpLayoutVal = Number(info);
				if (isFinite(lpLayoutVal)) layout_state.value = lpLayoutVal;
			}
		} catch (eLyLayout) {   }
		lpInvalidateLayout();
		try { window.Repaint(); } catch (eLyLayoutR) {   }
		return;
	}
	if (name === 'interface_scaling_mode') {
		try {
			if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info);
			if (typeof get_font === 'function') get_font();
			if (typeof themeRebuildImages === 'function') themeRebuildImages();
			on_font_changed();
		} catch (eScLy) {   }
		return;
	}
	if (name === 'set_font') {
		try {
			var fa = Number(info);
			if (isFinite(fa)) {
				if (typeof fw_fontAdjustApply === 'function') fw_fontAdjustApply(fa);
				else {
					if (typeof globalProperties !== 'undefined' && globalProperties) globalProperties.fontAdjustement = fa;
					window.SetProperty("全局·字体调整", fa);
					if (typeof get_font === 'function') get_font();
				}
			}
		} catch (eFS) {   }
		g_fonts = {};
		lpClearHeadFonts();
		lpInvalidateLayout();
		try { window.Repaint(); } catch (eRp0) {   }
		return;
	}
	if (name === 'setGlobalParameter') {
		try { setGlobalParameter(info[0], info[1]); } catch (eSGP) {   }
		return;
	}
	if (name === 'eole_theme_dark') {
		var s = String(info === undefined ? '' : info), i = s.indexOf('|');
		var area = (i >= 0 ? s.substring(0, i) : s);
		var val = ((i >= 0 ? s.substring(i + 1) : '') === '1');
		if (area === 'bio' || area === 'visualization' || area === 'all' || area === 'wall') {
			lpThemeDark(val);
			try { window.SetProperty("显示·深色布局", val); } catch (eDL) {   }
			lpApplyThemeColors();
		}
		return;
	}
	if (name === 'colors') {
		try {
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
		} catch (eCol) {   }
		lpApplyThemeColors();
		return;
	}
	if (name === 'color_scheme_changed' || name === 'colours_changed') {
		on_colours_changed();
		return;
	}
	if (name === 'lx_lyric_dir') {
		try {
			if (typeof globalProperties !== 'undefined' && globalProperties) {
				globalProperties.lx_lyric_dir = (typeof info === 'string') ? String(info).replace(/[\\\/]+$/, '') : '';
			}
		} catch (eLd) {   }
		try { if (g_missing && !g_rows.length) lpLoadLyrics(true); } catch (eLd2) {   }
		return;
	}
	if (name === 'lx_lyric_ready') {
		try {
			var lxLyrPath = (info && info.path) ? String(info.path) : '';
			var lxCurOk = lxLyrPath ? true : false;
			if (lxCurOk && info && typeof info === 'object') {
				try {
					var lxMeta = fb.GetNowPlaying();
					if (lxMeta) {
						var lxCurT = lpNormName(lpTFVal(lxMeta, '%title%'));
						var lxNewT = lpNormName(info.title);
						if (lxCurT && lxNewT && lxCurT !== lxNewT) lxCurOk = false;
					}
				} catch (eLxM) {   }
			}
			if (lxCurOk) {
				var lxRaw = lpReadTextSafe(lxLyrPath);
				var lxRows = lpParseLrc(lxRaw);
				if (lxRows.length) {
					g_rows = lxRows; g_src = 'Lxbox 歌词 ' + lxLyrPath; g_missing = false; g_layout = null;
					g_cur_idx = -1; g_offset = 0; g_offset_target = 0; g_offset_vel = 0;
					try {
						var lxD = lxLyrPath.replace(/[\\\/][^\\\/]*$/, '');
						if (lxD && typeof globalProperties !== 'undefined' && globalProperties) globalProperties.lx_lyric_dir = lxD;
					} catch (eLd3) {   }
					try { window.Repaint(); } catch (eRp) {   }
					return;
				}
			}
		} catch (eLxLyr) {   }
		try { lpLoadLyrics(true); } catch (eLyr) {   }
		return;
	}
	if (name === 'lx_cover_ready' || name === 'lx_cover_path') {
		if (info && typeof info === 'object' && info.url) {
			var lxCurCoverPath = '';
			try { var lxCurCoverH = fb.GetNowPlaying(); lxCurCoverPath = lxCurCoverH ? String(lxCurCoverH.Path || '') : ''; } catch (eLxCv) { lxCurCoverPath = ''; }
			if (lxCurCoverPath && lxCurCoverPath.toLowerCase() !== String(info.url).toLowerCase()) return;
		}
		var lxPath = (typeof info === 'string') ? info : ((info && info.path) || '');
		if (lxPath) {
			var lxMeta = null;
			try { lxMeta = fb.GetNowPlaying(); } catch (eLxM) { lxMeta = null; }
			g_imm_lx_cover = { key: lxMeta ? lpImmTrackKey(lxMeta) : '', path: String(lxPath) };
			g_imm_cover = { key: '', img: null, nextTry: 0 };
			g_imm_render = { key: '', img: null };
			lpImmResetCarousel();
		}
		try { if (typeof fw_onNotify === 'function') fw_onNotify(name, info); } catch (eLxN) {   }
		try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (eLxR) {   }
		return;
	}
	if (name === 'fw_values') {
		try { if (typeof fw_onNotify === 'function') fw_onNotify(name, info); } catch (eFv) {   }
		lpThemeDark(lpThemeDarkGuess());
		lpApplyThemeColors(true);
		return;
	}
	if (name === 'fullscreenWallpaper') {
		try { if (typeof fw_onNotify === 'function') fw_onNotify(name, info); } catch (eFwOn) {   }
		try { if (typeof fw_syncEraseMode === 'function') fw_syncEraseMode(); } catch (e1) {   }
		lpThemeDark(lpThemeDarkGuess());
		lpApplyThemeColors(true);
		return;
	}
	if (name === 'fullscreenWallpaperRepaint') {
		var fwWallOk = true;
		try { if (typeof fw_wallSwitchAccept === 'function') fwWallOk = fw_wallSwitchAccept(info); } catch (eFwAcc) { fwWallOk = true; }
		if (!fwWallOk) return;
		try { if (typeof fw_syncEraseMode === 'function') fw_syncEraseMode(); } catch (eFwSync) {   }
		lpThemeDark(lpThemeDarkGuess());
		lpApplyThemeColors(true);
		try { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } catch (eLpWrp) {   }
		return;
	}
	try { if (typeof fw_onNotify === 'function' && fw_onNotify(name, info)) {
		if (name === 'fullscreenWallpaper' || name === 'fullscreenWallpaperRepaint') {
			lpThemeDark(lpThemeDarkGuess());
			lpApplyThemeColors(true);
			try { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } catch (eLpWrp2) {   }
		}
		return;
	} } catch (eN) {   }
	if (name === 'fullscreenWallpaper' || name === 'fullscreenWallpaperRepaint') {
		try { if (typeof fw_syncEraseMode === 'function') fw_syncEraseMode(); } catch (e1) {   }
		lpThemeDark(lpThemeDarkGuess());
		lpApplyThemeColors(true);
		try { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } catch (eLpWrp3) {   }
		return;
	}
}

function on_mouse_move(x, y, m) {
	g_mx = x; g_my = y;
	try { if (g_cursor) g_cursor.onMouse('move', x, y, m); } catch (eCm) {   }
	if (g_lp_resizing && g_lp_resizing.on_mouse('move', x, y, m, lpBorderResizeAllowed())) {
		if (g_hover_btn) { g_hover_btn = ''; window.Repaint(); }
		_lpTooltipDeactivate();
		return;
	}
	if (g_font_slider_drag) {
		g_font_slider_hover = true;
		_lpTooltipDeactivate();
		lpFontSliderSetAt(x);
		return;
	}
	var sh = lpFontSliderHit(x, y);
	if (sh !== g_font_slider_hover) {
		g_font_slider_hover = sh;
		window.Repaint();
	}
	var b = lpBtnAt(x, y);
	var id = b ? b.id : '';
	if (id !== g_hover_btn) {
		g_hover_btn = id;
		window.Repaint();
	}
	_lpTooltipUpdate(x, y, b);
}

function on_mouse_leave() {
	if (g_lp_resizing) g_lp_resizing.on_mouse('leave', -1, -1);
	try { if (g_cursor) g_cursor.onMouse('leave', -10, -10, 0); } catch (eCl) {   }
	_lpTooltipDeactivate();
	if (g_font_slider_hover || g_font_slider_drag) {
		g_font_slider_hover = false;
		g_font_slider_drag = false;
		window.Repaint();
	}
	if (g_hover_btn) { g_hover_btn = ''; window.Repaint(); }
}

function lpPropInRect(x, y, r) {
	return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
function lpPropClickGroup(x, y) {
	if (g_rows.length || !lpPropActive()) return false;
	if (!g_prop_view.groups) return false;
	for (var gi = 0; gi < g_prop_view.groups.length; gi++) {
		if (lpPropInRect(x, y, g_prop_view.groups[gi])) {
			lpPropToggleGroup(g_prop_view.groups[gi].gid);
			return true;
		}
	}
	return false;
}
function on_mouse_lbtn_down(x, y, m) {
	if (g_lp_resizing && g_lp_resizing.on_mouse('lbtn_down', x, y, 1, lpBorderResizeAllowed())) return true;
	if (LP_IMMERSED) {
		if (lpBtnAt(x, y)) return true;
		var topH = lpPx(44);
		var list = lpImmBtnRects();
		if (list && list.length) topH = Math.max(topH, list[0].y + list[0].h + lpPx(6));
		if (y >= 0 && y <= topH) {
			try { if (typeof fb !== 'undefined' && fb && fb.Window && typeof fb.Window.MoveStart === 'function') { fb.Window.MoveStart(); return true; } } catch (eMv) {   }
		}
		return false;
	}
	if (lpFontSliderHit(x, y)) {
		g_font_slider_drag = true;
		g_font_slider_hover = true;
		lpFontSliderSetAt(x);
		window.Repaint();
		return true;
	}
	return false;
}

function on_mouse_lbtn_up(x, y) {
	if (g_lp_resizing && g_lp_resizing.on_mouse('lbtn_up', x, y, 0)) return;
	if (LP_IMMERSED) {
		var bi = lpBtnAt(x, y);
		if (bi) lpImmBtnClick(bi);
		else lpPropClickGroup(x, y);
		return;
	}
	if (g_font_slider_drag) {
		g_font_slider_drag = false;
		return;
	}
	var b = lpBtnAt(x, y);
	if (!b) {
		lpPropClickGroup(x, y);
		return;
	}
	if (b.id === 'search') lpOpenSearch();
	else if (b.id === 'spec') lpToggleSpec();
	else if (b.id === 'wup') lpWidthStep(1);
	else if (b.id === 'wdn') lpWidthStep(-1);
}

function lpRectHit(x, y, rx, ry, rw, rh) {
	return x >= rx && x < rx + rw && y >= ry && y < ry + rh;
}

function on_mouse_lbtn_dblclk(x, y) {
	var z = lpZones();
	if (LP_IMMERSED) {
		if (!g_rows.length && lpPropActive()) return;
		if (lpRectHit(x, y, z.lyrX, z.lyrY, z.lyrW, z.lyrH)) lpOpenSearch();
		return;
	}
	if (lpBtnAt(x, y)) return;
	if (!g_rows.length && lpPropActive()) return;
	if (y >= z.lyrY && y < z.lyrY + z.lyrH) lpOpenSearch();
}

// Ctrl+wheel: adjust this panel's lyric font gear (shared by the font slider and context menu).
// Immersed lyrics use a 2x gear step inside lpBaseSize(), so one gear step grows 1 px normally / 2 px immersed.
function lpStepFontGear(dir) {
	var cur = lpP.font_gear | 0;
	var next = Math.max(LP_FONT_GEAR_MIN, Math.min(LP_FONT_GEAR_MAX, cur + dir));
	if (next === cur) return;
	lpSetNum('歌词·字号档位', next);
}

function on_mouse_wheel(step, stepstrait, delta) {
	var z = lpZones();
	var ctrl = false, shift = false;
	var vkCtrl = (typeof VK_CONTROL !== 'undefined') ? VK_CONTROL : 0x11;
	var vkShift = (typeof VK_SHIFT !== 'undefined') ? VK_SHIFT : 0x10;
	try { ctrl = !!utils.IsKeyPressed(vkCtrl); } catch (e1) {   }
	try { shift = !!utils.IsKeyPressed(vkShift); } catch (e2) {   }
	var intern = step;
	if (typeof stepstrait !== 'undefined' && typeof delta !== 'undefined' && delta !== 0) intern = stepstrait / delta;
	if (!(intern > 0) && !(intern < 0)) intern = (step > 0 ? 1 : (step < 0 ? -1 : 0));
	var dir = intern > 0 ? 1 : (intern < 0 ? -1 : 0);
	if (!dir) return true;

	// Ctrl+Shift+wheel is intentionally disabled.
	if (ctrl && shift) return true;
	if (ctrl) { lpStepFontGear(dir); return true; }

	var mx = g_mx;
	var my = g_my;
	if (mx < 0 || mx > ww) mx = z.lyrX + z.lyrW / 2;
	if (my < 0 || my > wh) my = z.lyrY + z.lyrH / 2;

	var overSpec = false;
	if (z.specH > 0) {
		if (LP_IMMERSED) overSpec = lpRectHit(mx, my, z.specX, z.specY, z.specW, z.specH);
		else overSpec = my >= z.specY;
	}

	if (shift) {
		if (overSpec) {
			lpSetNum("频谱·高度(px)", Math.max(24, Math.min(240, lpP.spec_h + dir * 8)));
			return true;
		}
		if (!g_rows.length && lpPropActive()) {
			lpSetNum('属性·行距', Math.max(-500, Math.min(500, lpP.prop_gap + dir * 2)));
		} else {
			lpSetNum('歌词·行距', Math.max(-8, Math.min(120, lpP.line_gap + dir * 2)));
		}
		return true;
	}

	if (LP_IMMERSED) {
		if (z.coverW > 0 && lpRectHit(mx, my, z.coverX, z.coverY, z.coverW, z.coverW)) {
			lpImmFlipNow();
			return true;
		}
		if (overSpec) {
			lpSetNum("频谱·高度(px)", Math.max(24, Math.min(240, lpP.spec_h + dir * 8)));
			return true;
		}
		var overRefl = (!lpP.spec_show && z.reflH > 0 && lpRectHit(mx, my, z.coverX, z.reflY, z.coverW, z.reflH));
		if (overRefl) { lpToggleSpec(); return true; }
	} else {
		if (overSpec) {
			lpSetNum("频谱·高度(px)", Math.max(24, Math.min(240, lpP.spec_h + dir * 8)));
			return true;
		}
		if (my < z.lyrY) return true;
	}

	g_browsing = true;
	if (!g_rows.length && lpPropActive()) {
		var metaP = lpPropResolve();
		var rowsP = metaP ? lpPropLines(metaP) : [];
		var viewR = g_prop_view.rows || 1;
		var maxOff = Math.max(0, rowsP.length - viewR);
		g_prop_scroll = Math.max(0, Math.min(maxOff, g_prop_scroll - dir * 3));
		window.Repaint();
		return true;
	}
	g_browse_until = Date.now() + 2500;
	g_browse_offset = Math.max(0, g_browse_offset - dir * lpPx(28));
	g_offset = g_browse_offset;
	g_offset_vel = 0;
	window.Repaint();
	return true;
}

// ---------------- menus ----------------
function lpGlobalBottomFadeOn() {
	try {
		if (typeof globalProperties !== 'undefined' && globalProperties && globalProperties.bottomFade === false) return false;
	} catch (eGBF) {   }
	return true;
}
function lpAppendImmersedFadeMenuItem(m, id) {
	if (!LP_IMMERSED) return;
	if (!lpGlobalBottomFadeOn()) {
		m.AppendMenuItem(LP_MF_GRAYED, 0, '底部渐隐遮罩（全局已关闭）');
		return;
	}
	m.AppendMenuItem(LP_MF_STRING, id, '底部渐隐遮罩');
	m.CheckMenuItem(id, !!lpP.immersed_fade);
}
function lpToggleImmersedFade() {
	lpSetBool('沉浸歌词·底部渐隐遮罩', !lpP.immersed_fade);
}
function lpMenuStyle(parent, baseId) {
	var styleMenu = window.CreatePopupMenu();
	var flatIdx = 0;
	for (var gi = 0; gi < STYLE_GROUPS.length; gi++) {
		var grp = STYLE_GROUPS[gi];
		var groupMenu = window.CreatePopupMenu();
		for (var pi = 0; pi < grp.presets.length; pi++) {
			var gid = baseId + flatIdx;
			groupMenu.AppendMenuItem(LP_MF_STRING, gid, grp.presets[pi].name);
			if (g_style_idx === flatIdx) groupMenu.CheckMenuItem(gid, true);
			flatIdx++;
		}
		groupMenu.AppendTo(styleMenu, LP_MF_STRING, grp.label);
	}
	styleMenu.AppendTo(parent, LP_MF_STRING, '可视化样式');
	return flatIdx;
}

function on_mouse_rbtn_up(x, y) {
	var z = lpZones();
	if (LP_IMMERSED) {
		if (z.specH > 0 && lpRectHit(x, y, z.specX, z.specY, z.specW, z.specH)) return lpSpecMenu(x, y);
		return lpLyricMenu(x, y);
	}
	if (z.specH > 0 && y >= z.specY) return lpSpecMenu(x, y);
	if (y < z.lyrY) return lpHeadMenu(x, y);
	return lpLyricMenu(x, y);
}

function lpHeadMenu(x, y) {
	var m = window.CreatePopupMenu();
	m.AppendMenuItem(LP_MF_STRING, 2058, '显示频谱');
	m.CheckMenuItem(2058, !!lpP.spec_show);
	m.AppendMenuSeparator();
	m.AppendMenuItem(LP_MF_STRING, 1001, '显示歌曲信息');
	m.CheckMenuItem(1001, !lpP.hide_info);
	m.AppendMenuItem(LP_MF_STRING, 1003, '显示面板按钮');
	m.CheckMenuItem(1003, !!lpP.show_buttons);
	m.AppendMenuSeparator();
	m.AppendMenuItem(LP_MF_STRING, 1090, '属性');
	m.AppendMenuItem(LP_MF_STRING, 1091, '配置…');
	m.AppendMenuItem(LP_MF_STRING, 1092, '重新读取歌曲信息');

	var cmd = m.TrackPopupMenu(x, y);
	if (cmd === 1001) { lpSetBool("歌词·隐藏信息", lpP.hide_info ? false : true); }
	else if (cmd === 1003) { lpSetBool("歌词·显示按钮", lpP.show_buttons ? false : true); }
	else if (cmd === 2058) { lpToggleSpec(); }
	else if (cmd === 1090) { window.ShowProperties(); }
	else if (cmd === 1091) { window.ShowConfigureV2(); }
	else if (cmd === 1092) { lpInvalidateLayout(); window.Repaint(); }
	return true;
}

function lpLyricMenu(x, y) {
	var m = window.CreatePopupMenu();
	m.AppendMenuItem(LP_MF_STRING, 2058, '显示频谱');
	m.CheckMenuItem(2058, !!lpP.spec_show);
	m.AppendMenuSeparator();

	var alignMenu = window.CreatePopupMenu();
	alignMenu.AppendMenuItem(LP_MF_STRING, 2001, '居中对齐');
	alignMenu.AppendMenuItem(LP_MF_STRING, 2002, '左对齐');
	alignMenu.AppendMenuItem(LP_MF_STRING, 2003, '右对齐');
	alignMenu.CheckMenuItem(2001 + (lpP.align | 0), true);
	alignMenu.AppendTo(m, LP_MF_STRING, '对齐方式');

	var scrollMenu = window.CreatePopupMenu();
	scrollMenu.AppendMenuItem(LP_MF_STRING, 2081, '平滑滚动');
	scrollMenu.AppendMenuItem(LP_MF_STRING, 2082, '弹性滚动');
	scrollMenu.CheckMenuItem(2081 + (lpP.scroll_mode | 0), true);
	scrollMenu.AppendTo(m, LP_MF_STRING, '滚动方式');

	m.AppendMenuItem(LP_MF_STRING, 2071, '逐字进度条');
	m.CheckMenuItem(2071, !!lpP.bar_mode);

	m.AppendMenuItem(LP_MF_STRING, 2055, '高亮行加粗');
	m.CheckMenuItem(2055, !!lpP.hl_bold);
	m.AppendMenuItem(LP_MF_STRING, 2056, '歌词渐隐');
	m.CheckMenuItem(2056, !!lpP.fade);
	m.AppendMenuItem(LP_MF_STRING, 2057, '交替行背景色');
	m.CheckMenuItem(2057, !!lpP.alt_row);
	lpAppendImmersedFadeMenuItem(m, 2060);
	m.AppendMenuSeparator();

	var trans = window.CreatePopupMenu();
	trans.AppendMenuItem(LP_MF_STRING, 2021, '显示翻译行');
	trans.AppendMenuItem(LP_MF_STRING, 2022, '隐藏翻译行');
	trans.CheckMenuItem(lpP.show_trans ? 2021 : 2022, true);
	trans.AppendTo(m, LP_MF_STRING, '翻译行');

	m.AppendMenuSeparator();

	var fontMenu = window.CreatePopupMenu();
	var fsBase = lpDefaultScrollSize();
	var fiBase = lpDefaultImmersedSize();
	fontMenu.AppendMenuItem(LP_MF_STRING, 2100, '默认档位（滚动 ' + Math.max(10, fsBase) + ' / 沉浸 ' + Math.max(10, fiBase) + '）');
	fontMenu.CheckMenuItem(2100, (lpP.font_gear | 0) === 0);
	fontMenu.AppendMenuItem(LP_MF_STRING, 2101, '自定义字号…（当前 ' + lpGearLabel(lpP.font_gear) + ' 档）');
	fontMenu.AppendMenuItem(LP_MF_GRAYED, 0, 'CTRL+滚轮 调节字号档位');
	fontMenu.AppendTo(m, LP_MF_STRING, '自定义字号');

	m.AppendMenuSeparator();
	m.AppendMenuItem(LP_MF_STRING, 2041, '重新读取歌词');
	m.AppendMenuItem(LP_MF_STRING, 2042, 'ESLyric搜索…');
	m.AppendMenuItem(LP_MF_STRING, 2051, (lpP.demo ? '关闭' : '开启') + '无歌词演示');

	var cmd = m.TrackPopupMenu(x, y);
	if (cmd === 2001) lpSetNum('歌词·对齐', 0);
	else if (cmd === 2002) lpSetNum('歌词·对齐', 1);
	else if (cmd === 2003) lpSetNum('歌词·对齐', 2);
	else if (cmd === 2081) { g_offset_vel = 0; lpSetNum('歌词·滚动方式', 0); }
	else if (cmd === 2082) { g_offset_vel = 0; lpSetNum('歌词·滚动方式', 1); }
	else if (cmd === 2071) lpSetNum('歌词·进度条模式', lpP.bar_mode ? 0 : 1);
	else if (cmd === 2011) lpSetNum('歌词·卡拉OK', 1);
	else if (cmd === 2012) lpSetNum('歌词·卡拉OK', 0);
	else if (cmd === 2021) lpSetNum('歌词·显示翻译', 1);
	else if (cmd === 2022) lpSetNum('歌词·显示翻译', 0);
	else if (cmd === 2055) lpSetBool('歌词·高亮加粗', lpP.hl_bold ? false : true);
	else if (cmd === 2056) lpSetBool('歌词·渐隐', lpP.fade ? false : true);
	else if (cmd === 2057) lpSetBool('歌词·交替行背景色', lpP.alt_row ? false : true);
	else if (cmd === 2058) lpToggleSpec();
	else if (cmd === 2060) lpToggleImmersedFade();
	else if (cmd === 2100) lpSetNum('歌词·字号档位', 0);
	else if (cmd === 2101) {
		var rawG = '';
		try {
			rawG = utils.InputBox(window.ID, '请输入字号档位（0 为默认基准，正数加大，负数减小）', '自定义字号', String(lpP.font_gear), true);
		} catch (eIG) { rawG = ''; }
		if (rawG !== '' && rawG !== undefined && rawG !== null) {
			var gv = parseInt(rawG, 10);
			if (!isNaN(gv)) lpSetNum('歌词·字号档位', Math.max(LP_FONT_GEAR_MIN, Math.min(LP_FONT_GEAR_MAX, gv)));
		}
	}
	else if (cmd === 2041) lpLoadLyrics(true);
	else if (cmd === 2042) lpOpenSearch();
	else if (cmd === 2051) { lpSetBool('歌词·无歌词演示', lpP.demo ? false : true); lpLoadLyrics(true); }
	return true;
}

function lpSpecMenu(x, y) {
	var m = window.CreatePopupMenu();
	m.AppendMenuItem(LP_MF_STRING, 3001, '显示频谱');
	m.CheckMenuItem(3001, !!lpP.spec_show);
	lpAppendImmersedFadeMenuItem(m, 3002);

	var styleCount = lpMenuStyle(m, 3100);

	var engMenu = window.CreatePopupMenu();
	var ENG = [8, 16, 32];
	for (var e = 0; e < ENG.length; e++) {
		engMenu.AppendMenuItem(LP_MF_STRING, 3201 + e, ENG[e] + ' ms');
		if (lpP.engine_iv === ENG[e]) engMenu.CheckMenuItem(3201 + e, true);
	}
	engMenu.AppendTo(m, LP_MF_STRING, '引擎间隔');

	var fpsMenu = window.CreatePopupMenu();
	var FPS = [30, 60, 120];
	for (var f = 0; f < FPS.length; f++) {
		fpsMenu.AppendMenuItem(LP_MF_STRING, 3211 + f, FPS[f] + ' fps');
		if (lpP.spec_fps === FPS[f]) fpsMenu.CheckMenuItem(3211 + f, true);
	}
	fpsMenu.AppendTo(m, LP_MF_STRING, '绘制帧率');

	m.AppendMenuSeparator();
	m.AppendMenuItem(LP_MF_STRING, 3301, '加高频谱（当前 ' + lpP.spec_h + ' px）');
	m.AppendMenuItem(LP_MF_STRING, 3302, '压低频谱（当前 ' + lpP.spec_h + ' px）');
	m.AppendMenuSeparator();
	m.AppendMenuItem(LP_MF_STRING, 3090, '属性');
	m.AppendMenuItem(LP_MF_STRING, 3091, '配置…');

	var cmd = m.TrackPopupMenu(x, y);
	if (!cmd) return true;

	if (cmd === 3001) { lpToggleSpec(); return true; }
	if (cmd === 3002) { lpToggleImmersedFade(); return true; }
	if (cmd >= 3100 && cmd < 3100 + styleCount) {
		g_style_idx = cmd - 3100;
		try { window.SetProperty('可视化样式', g_style_idx); } catch (eP) {   }
		lpApplyStyle(g_style_idx);
		window.Repaint();
		return true;
	}
	if (cmd >= 3201 && cmd <= 3203) { lpApplyEngineIv(ENG[cmd - 3201]); return true; }
	if (cmd >= 3211 && cmd <= 3213) {
		var nf = FPS[cmd - 3211];
		try { window.SetProperty("可视化·绘制帧率", nf); } catch (eF) {   }
		lpLoadProps();
		lpSyncTick();
		return true;
	}
	if (cmd === 3301) { lpSetNum("频谱·高度(px)", Math.min(240, lpP.spec_h + 8)); return true; }
	if (cmd === 3302) { lpSetNum("频谱·高度(px)", Math.max(24, lpP.spec_h - 8)); return true; }
	if (cmd === 3090) { window.ShowProperties(); return true; }
	if (cmd === 3091) { window.ShowConfigureV2(); return true; }
	return true;
}

// ---------------- init ----------------
function lpInit() {
	ww = window.Width;
	wh = window.Height;
	try { if (typeof oCursor === 'function' && !g_cursor) g_cursor = new oCursor(); } catch (eCur0) {   }
	try { if (!LP_IMMERSED && !g_lp_resizing && typeof Resizing === 'function') g_lp_resizing = new Resizing('lyrics_panel', true, false); } catch (eRes0) {   }
	try { if (typeof oTooltip === 'function') g_lp_tooltip = new oTooltip('lyrics_panel'); } catch (eTip0) {   }
	lpLoadProps();
	lpSyncThemeProps();

	try { if (typeof get_font === 'function') get_font(); } catch (eF0) {   }
	try { get_colors_global(); } catch (eC0) {   }
	lpRefreshColors();
	try { fw_notify('fw_theme_request', ''); } catch (eReq0) {   }
	try { if (typeof fw_applyChildSurface === 'function') fw_applyChildSurface(); } catch (eS) {   }

	try { if (window.DrawMode !== 1) window.DrawMode = 1; } catch (eDM) {   }

	try { g_prev_engine_iv = vis.UpdateIntervalMs; } catch (eIv) { g_prev_engine_iv = 16; }
	lpApplyEngineIv(lpP.engine_iv);

	g_style_idx = (lpP.style_idx >= 0 && lpP.style_idx < STYLES.length) ? lpP.style_idx : 0;
	lpApplyStyle(g_style_idx);

	lpLoadLyrics(true);
	lpSyncTick();
	window.Repaint();
}

lpInit();

function on_script_unload() {
	_lpTooltipDeactivate();
	g_lp_tooltip = null;
	lpStopTick();
	for (var ti = 0; ti < g_esl_timers.length; ti++) { try { clearTimeout(g_esl_timers[ti]); } catch (eT) {   } }
	g_esl_timers = [];
	try { vis.UpdateIntervalMs = g_prev_engine_iv; } catch (e) {   }
	lpReleaseVis();
}
