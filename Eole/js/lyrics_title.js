var padding_top = 27;
var padding_left = 35;
var padding_right = 35;
var ww = 0;
var wh = 0;
var lyricsText_Width = -1;
var esl = null;
var eslPanel = null;
var esl_font_applied = false;

function eslErr(e) {
	try { return e.description || e.message || ("" + e); } catch (e2) { return "未知错误"; }
}
function eslLog(s) {
	try { eoleLog("[Eole/ESLyric] " + s); } catch (e) { /* 静默忽略 */ }
}
function eslCreate() {
	if (esl) return esl;
	try { fb.TitleFormat("%esl_expose_api%").Eval(true); } catch (e) { /* 静默忽略 */ }
	try {
		esl = new ActiveXObject("ESLyric");
		eslLog("ActiveXObject 创建成功");
	} catch (e) {
		esl = null;
		eslLog("创建失败: " + eslErr(e));
	}
	return esl;
}
function eslCall(label, fn) {
	try { fn(); return true; }
	catch (e) { eslLog(label + "：" + eslErr(e)); return false; }
}
var Update_Required_function= "";
var btn_initialized = false;
var images = {};
var WSH_TITLE_ALIGN = "line";

var WSH_SINGLE_LINE_FORMAT = "%artist% - %title%";
var WSH_DEFAULT_TITLE_FORMAT = "艺术家: %ARTIST%$crlf()$crlf()标题: %TITLE%$crlf()$crlf()[专辑: %ALBUM%$crlf()$crlf()]$if2(%playback_time%,0:00)[ / %length%]";
var WSH_LEGACY_TITLE_FORMATS = [
	"%artist% - %title%",
	"艺术家: %BIO_ARTIST%$crlf()$crlf()标题: %BIO_TITLE%$crlf()$crlf()[专辑: %BIO_ALBUM%$crlf()$crlf()]$if2(%playback_time%,0:00)[ / %length%]"
];
var properties = {
	panelName: 'lyrics_title',
	panelFontAdjustement: 0,       
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
	darklayout: window.GetProperty("显示·深色布局", false),
	stick2darklayout: window.GetProperty("显示·固定深色布局", true),
    album_review: window.GetProperty("系统·显示专辑评论", false),

	esl_highlight_bold: window.GetProperty("歌词·高亮行加粗", false),


	esl_bg_type: window.GetProperty("歌词·背景类型(0纯色 1图片 2动态模糊 3仿真透明)", 3),
	title_format: window.GetProperty("歌词·标题文字(title format，留空显示 歌词)", WSH_DEFAULT_TITLE_FORMAT),
	title_font_size: window.GetProperty("歌词·标题字号(0=跟随主题)", 0),
	title_refresh_sec: window.GetProperty("歌词·标题时间刷新秒数(0=不刷新)", 1),
	spec_show: window.GetProperty("频谱·显示", true),
	spec_height: window.GetProperty("频谱·高度(px)", 76),
	spec_fps: window.GetProperty("频谱·帧率(5-60)", 60),
	spec_barw: window.GetProperty("频谱·柱宽(px)", 4),
	spec_cover_colour: window.GetProperty("频谱·柱色跟随封面", true),
	spec_colour_gain: window.GetProperty("频谱·柱色提亮(0-100)", 60),
	hide_info: window.GetProperty("歌词·隐藏信息", false),
	single_line_info: window.GetProperty("歌词·信息单行", false),
	show_buttons: window.GetProperty("歌词·显示按钮", true)
}
;(function () {
	try {
		if (window.GetProperty("频谱·配置版本", 0) >= 1) return;
		if (properties.spec_fps === 30) {
			properties.spec_fps = 60;
			window.SetProperty("频谱·帧率(5-60)", 60);
		}
		window.SetProperty("频谱·配置版本", 1);
	} catch (eSpecMig) { /* 静默忽略 */ }
})();
;(function () {
	try {
		if (window.GetProperty("歌词·标题格式版本", 0) >= 3) return;
		for (var i = 0; i < WSH_LEGACY_TITLE_FORMATS.length; i++) {
			if (properties.title_format === WSH_LEGACY_TITLE_FORMATS[i]) {
				properties.title_format = WSH_DEFAULT_TITLE_FORMAT;
				window.SetProperty("歌词·标题文字(title format，留空显示 歌词)", properties.title_format);
				window.SetProperty("歌词·标题格式版本", 3);
				return;
			}
		}
		window.SetProperty("歌词·标题格式版本", 3);
	} catch (eMig) { /* 静默忽略 */ }
})();


var LYRICS_TITLE_BASE_MULTI = 126;
var LYRICS_TITLE_BASE_SINGLE = 40;
var LYRICS_TITLE_MIN_H = 28;
var LYRICS_TITLE_MAX_H = 300;
var TITLE_H_CFG = fb.ProfilePath + 'Eole\\eole-settings\\lyrics_title_h.cfg';

var LYRICS_BTN_GLYPHS = {
	spec: '\uE659',        
	search: '\uE721'       /* Search */
};
var LYRICS_BTN_GAP = 6;

var LYRICS_WBTN_W = 15;
var LYRICS_WBTN_H = 21;
var LYRICS_WBTN_GAP = 12;
var LYRICS_WBTN_GLYPHS = {
	up: '\uEDE2',          
	down: '\uEDE1'         
};
var LYRICS_SEARCH_CMD = '视图/ESLyric/搜索歌词...';

function specLayoutH(){
	var h = parseInt(properties.spec_height, 10);
	if (!isFinite(h) || h <= 0) h = 76;
	h = Math.max(24, Math.min(240, h));
	return properties.spec_show ? h : 0;
}
function infoBaseH(){
	if (properties.hide_info) return 0;
	if (properties.single_line_info) {


		var extra = 0;
		if (properties.show_buttons && g_bioHeading) {
			var rowH = Math.max(lyricBtnSize(), LYRICS_WBTN_H);
			var need = g_bioHeading.lineY + 6 + rowH + 2;
			extra = Math.max(0, need - LYRICS_TITLE_BASE_SINGLE);
		}
		return LYRICS_TITLE_BASE_SINGLE + extra;
	}
	return LYRICS_TITLE_BASE_MULTI;
}
function titleAreaH(){
	var h = infoBaseH() + specLayoutH();
	return Math.max(LYRICS_TITLE_MIN_H, Math.min(LYRICS_TITLE_MAX_H, h));
}
function syncSpecLayout(){
	var h = titleAreaH();
	var needWrite = true;
	try {
		var old = parseInt(String(utils.ReadTextFile(TITLE_H_CFG) || '').replace(/^\uFEFF/, '').replace(/\s+/g, ''), 10);
		needWrite = (old !== h);
	} catch (eRead) { needWrite = true; }
	if (needWrite) { try { utils.WriteTextFile(TITLE_H_CFG, String(h), true); } catch (eWrite) { /* 静默忽略 */ } }
	try { window.NotifyOthers('lyrics_title_h', h); } catch (eNotify) { /* 静默忽略 */ }
}

function lyricBtnSize(){
	var s = Math.round((typeof g_fsize === 'number' && g_fsize > 0 ? g_fsize : 14) * 1.5);
	if (s < 20) s = 20;
	if (s > 30) s = 30;
	return s;
}
function setLyricBtnGlyph(btn, glyph, size){
	if (!btn) return;
	var f = null;
	try { f = buttonGlyphFont(size > 0 ? size : (lyricBtnSize() - 4)); } catch (eGF) { f = null; }
	if (!f) return;
	btn.glyph = glyph;
	btn.glyph_font = f;
	btn.glyph_color = null;
	btn.glyph_hover_color = null;
}

function stepLyricsWidth(dir){
	try {
		if (typeof lyrics_state === 'undefined' || !lyrics_state) return;
		if (dir > 0) lyrics_state.increment(1); else lyrics_state.decrement(1);
	} catch (eSW) { /* 静默忽略 */ }
	window.Repaint();
}
var lyric_no_img = null;
function lyricNoImage(){
	if (!lyric_no_img) {
		try { lyric_no_img = gdi.CreateImage(1, 1); } catch (eNI) { lyric_no_img = null; }
	}
	return lyric_no_img;
}

function btnInsets(){
	var o = { l: 0, r: 0 };
	if (!properties.show_buttons) return o;
	var bs = lyricBtnSize();
	if (properties.single_line_info && !properties.hide_info) {
		o.r = bs + LYRICS_BTN_GAP;
		return o;
	}
	o.r = 2 * bs + LYRICS_BTN_GAP;
	if (lyricsWidthEnabled()) o.l = 2 * LYRICS_WBTN_W + LYRICS_WBTN_GAP + LYRICS_BTN_GAP;
	return o;
}
function btnsTotalW(){
	var o = btnInsets();
	return o.l + o.r;
}

function lyricsWidthEnabled(){
	try {
		if (typeof lyrics_state === 'undefined' || !lyrics_state) return false;
		return lyrics_state.isActive();
	} catch (eLWE) { return false; }
}

function toggleSpecShow(){
	properties.spec_show = !properties.spec_show;
	window.SetProperty("频谱·显示", properties.spec_show);
	try { if (properties.spec_show) specStart(); else specStop(); } catch (eSS) { /* 静默忽略 */ }
	syncSpecLayout();
	window.Repaint();
}
function toggleInfoShow(){
	properties.hide_info = !properties.hide_info;
	window.SetProperty("歌词·隐藏信息", properties.hide_info);
	syncSpecLayout();
	window.Repaint();
}
function toggleSingleLine(){
	properties.single_line_info = !properties.single_line_info;
	window.SetProperty("歌词·信息单行", properties.single_line_info);
	syncSpecLayout();
	g_header_text = null;
	g_header_layout = null;
	window.Repaint();
}
function openLyricSearch(){
	try { fb.RunMainMenuCommand(LYRICS_SEARCH_CMD); } catch (eLS) { /* 静默忽略 */ }
}

try { syncSpecLayout(); } catch (eSync0) { /* 静默忽略 */ }

function build_buttons(){
	if(btn_initialized) return;
	btn_initialized = true;
	var bs = lyricBtnSize();
	var img = lyricNoImage();
	buttons = {
		Search: new JSButton(0, 0, bs, bs, "", "lyricsearch", "搜索歌词（ESLyric）", false, function () { openLyricSearch(); }, false, img, img),
		Spec: new JSButton(0, 0, bs, bs, "", "lyricspec", "显隐频谱", false, function () { toggleSpecShow(); }, false, img, img),
		LyricsUp: new JSButton(0, 0, LYRICS_WBTN_W, LYRICS_WBTN_H, "", "lyricsup", "放大歌词 / 缩小简介", false, function () { stepLyricsWidth(1); }, false, img, img),
		LyricsDown: new JSButton(0, 0, LYRICS_WBTN_W, LYRICS_WBTN_H, "", "lyricsdown", "缩小歌词 / 放大简介", false, function () { stepLyricsWidth(-1); }, false, img, img)
	};

	all_btns = new JSButtonGroup("top-right", padding_right, padding_top, 'all_btns', true);
	all_btns.addButtons(buttons, [0, 0, 0, LYRICS_BTN_GAP]);
	setLyricBtnGlyph(buttons.Spec, LYRICS_BTN_GLYPHS.spec);
	setLyricBtnGlyph(buttons.Search, LYRICS_BTN_GLYPHS.search);
	setLyricBtnGlyph(buttons.LyricsUp, LYRICS_WBTN_GLYPHS.up, LYRICS_WBTN_H - 6);
	setLyricBtnGlyph(buttons.LyricsDown, LYRICS_WBTN_GLYPHS.down, LYRICS_WBTN_H - 6);
}
function positionButtons(){
	if (!all_btns) return;
	all_btns.x = padding_right;
	all_btns.y = padding_top;
}
function lyricBtnList(){
	var l = [];
	if (buttons && buttons.Spec) l.push(buttons.Spec);
	if (buttons && buttons.Search) l.push(buttons.Search);
	return l;
}

function widthBtnList(){
	var l = [];
	if (buttons && buttons.LyricsUp) l.push(buttons.LyricsUp);
	if (buttons && buttons.LyricsDown) l.push(buttons.LyricsDown);
	return l;
}
function widthButtonsVisible(){
	if (!properties.show_buttons) return false;
	if (!properties.single_line_info || properties.hide_info) return false;
	return lyricsWidthEnabled();
}
function drawWidthButtons(gr, dividerY, textX, specH) {
	var list = widthBtnList();
	var i;
	if (!list.length) return;
	if (!(dividerY > 0)) return;   
	var by = Math.round(dividerY + 6);
	var show = widthButtonsVisible();
	
	if (show && wh > 0) {
		var limit = wh - (specH > 0 ? specH : 0);
		if (by + LYRICS_WBTN_H > limit) by = limit - LYRICS_WBTN_H;
		if (by < dividerY + 2) by = Math.round(dividerY + 2);
	}
	if (!show) {
		for (i = 0; i < list.length; i++) list[i].visible = false;
		return;
	}
	var bx = (typeof textX === 'number' && textX > 0) ? Math.round(textX) : padding_left;
	var hovCol = null;
	try { if (colors && typeof colors.highlight === 'number') hovCol = colors.highlight; } catch (eHov) { hovCol = null; }
	for (i = 0; i < list.length; i++) {
		list[i].visible = true;
		list[i].glyph_hover_color = hovCol;
		list[i].draw(gr, bx, by);
		bx += LYRICS_WBTN_W + LYRICS_WBTN_GAP;
	}
}
function drawAllButtons(gr, lay, dividerY) {
	if (!all_btns) return;
	var list = lyricBtnList();      
	var arrows = widthBtnList();    
	var i;
	if (!properties.show_buttons) {
		for (i = 0; i < list.length; i++) list[i].visible = false;
		for (i = 0; i < arrows.length; i++) arrows[i].visible = false;
		return;
	}
	var bs = lyricBtnSize(), gap = LYRICS_BTN_GAP;
	var hovCol = null;
	try { if (colors && typeof colors.highlight === 'number') hovCol = colors.highlight; } catch (eBH) { hovCol = null; }

	if (dividerY > 0) {
		
		var bx = Math.max(0, ww - padding_right - bs);
		var specBtn = buttons && buttons.Spec, srchBtn = buttons && buttons.Search;
		
		var specH1 = lay ? specAreaHeight(lay) : 0;
		var belowY = Math.round(dividerY + 6);
		if (specH1 > 0 || wh > 0) {
			var lim1 = wh - specH1;
			if (belowY + bs > lim1) belowY = lim1 - bs;
		}
		if (belowY < dividerY + 2) belowY = Math.round(dividerY + 2);
		if (srchBtn) {
			srchBtn.visible = true;
			srchBtn.glyph_hover_color = hovCol;
			srchBtn.draw(gr, bx, Math.max(0, Math.round(dividerY - 4 - bs)));
		}
		if (specBtn) {
			specBtn.visible = true;
			specBtn.glyph_hover_color = hovCol;
			specBtn.draw(gr, bx, belowY);
		}
		return;   
	}

	
	var specH = lay ? specAreaHeight(lay) : 0;
	var textH = wh - specH;
	var hy = padding_top;
	if (lay && lay.total > 0) {
		var ty = (textH >= lay.total) ? Math.round((textH - lay.total) / 2) : 0;
		
		hy = ty + Math.round(Math.max(0, (lay.lh - bs) / 2));
	} else if (textH > bs) {
		hy = Math.round((textH - bs) / 2);
	}
	
	var rightW = list.length * bs + (list.length - 1) * gap;
	var rx = Math.max(0, ww - padding_right - rightW);
	for (i = 0; i < list.length; i++) {
		list[i].visible = true;
		list[i].glyph_hover_color = hovCol;
		list[i].draw(gr, rx, hy);
		rx += bs + gap;
	}
	
	var showArrows = lyricsWidthEnabled();
	var lx = Math.max(2, Math.round(padding_left));
	for (i = 0; i < arrows.length; i++) {
		if (!showArrows) { arrows[i].visible = false; continue; }
		var ay = hy + Math.round((bs - arrows[i].h) / 2);
		if (ay < 0) ay = 0;
		arrows[i].visible = true;
		arrows[i].glyph_hover_color = hovCol;
		arrows[i].draw(gr, lx, ay);
		lx += LYRICS_WBTN_W + LYRICS_WBTN_GAP;
	}
}
function on_mouse_move(x,y,m){
	if(g_cursor.x==x && g_cursor.y==y) return;
	g_cursor.onMouse("move", x, y, m);
	all_btns.on_mouse("move",x,y);
}
function on_mouse_leave() {
	all_btns.on_mouse("leave");
}
function on_mouse_lbtn_down(x,y){
	all_btns.on_mouse("lbtn_down",x, y);
}
function on_mouse_lbtn_up(x,y){
	all_btns.on_mouse("lbtn_up",x, y);
}
function on_mouse_lbtn_dblclk(x, y) {
	all_btns.on_mouse("dble_click",x, y);
}
function on_key_down(vkey) {
    var mask = GetKeyboardMask();
	if (mask == KMask.none) {
		switch (vkey) {
			case VK_ESCAPE:
				if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
				break;
		};
	}
};
function on_size(w, h) {
    ww = w;
    wh = h;
	var pad = Math.max(10, Math.min(35, Math.round(w * 0.07)));
	padding_left = pad;
	padding_right = pad;
	lyricsText_Width = -1;
	requestBioHeading();
}

function on_paint(gr) {
	try {
		if (typeof fw_sharedOn === 'function' && fw_sharedOn() &&
			window.SupportPseudoTransparency !== true) window.SupportPseudoTransparency = true;
	} catch (ePT) { /* 静默忽略 */ }
	try {
		if (typeof fw_sharedOn === 'function' && !fw_sharedOn() &&
			window.Width >= 8 && window.Height >= 8) {
			var bgOwnLT2 = (colors && colors.normal_bg !== undefined && colors.normal_bg !== null)
				? colors.normal_bg : ((typeof fw_solidBgColour === 'function') ? fw_solidBgColour() : 0xff1e1e1e);
			gr.FillSolidRect(0, 0, window.Width, window.Height, bgOwnLT2);
		}
	} catch (eBGOwnLT2) { /* 静默忽略 */ }
	if(Update_Required_function!="") {
		eval(Update_Required_function);
		Update_Required_function = "";
	}
	gr.SetTextRenderingHint(globalProperties.TextRendering);
	var lay = headerLayout(gr);
	if(lyricsText_Width<0 || lay.key !== g_header_drawn) {
		g_header_drawn = lay.key;
		positionButtons();
	}
	var specH = specAreaHeight(lay);
	var textH = wh - specH;
	var y = (textH >= lay.total) ? Math.round((textH - lay.total) / 2) : 0;

	var singleAlign = !!(properties.single_line_info && !properties.hide_info && g_bioHeading && lay.total > 0);
	if (!singleAlign && properties.single_line_info && !g_bioHeading) requestBioHeading();
	if (singleAlign) {
		y = g_bioHeading.top + Math.round((g_bioHeading.h - lay.lh) / 2);
		if (y < 0) y = 0;
	}
	var textW = lay.text_w ? lay.text_w : 0;
	for (var i = 0; i < lay.lines.length; i++) {
		var ln = lay.lines[i];
		if (y > textH) break;
		if (ln) gr.GdiDrawText(ln, font_title, colors.normal_txt, lay.xs[i], y,
			textW > 0 ? textW : Math.max(20, ww - lay.xs[i]), lay.lh, DT_LEFT | DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS);
		y += ln ? lay.lh : lay.gap;
	}
	var dividerY = -1;
	if (properties.single_line_info && !properties.hide_info && lay.total > 0) {


		var ur = null;
		if (colors && typeof colors.highlight !== 'undefined' && colors.highlight !== null) {
			var hv = colors.highlight;
			ur = RGBA((hv >> 16) & 0xFF, (hv >> 8) & 0xFF, hv & 0xFF, 130);
		}
		if (ur === null) ur = (colors && typeof colors.pm_item_separator_line !== 'undefined') ? colors.pm_item_separator_line : colors.faded_txt;
		var uy = singleAlign ? g_bioHeading.lineY : (y + 5);
		gr.DrawLine(padding_left, uy, ww - padding_right, uy, 1.0, ur);
		dividerY = uy;
	}
	var txtX = (lay.xs && lay.xs.length) ? lay.xs[0] : padding_left;
	drawWidthButtons(gr, dividerY, txtX, specH);
	if (specH > 0) {
		drawSpectrum(gr, padding_left, wh - specH,
			Math.max(20, ww - padding_left - padding_right), specH);
	}
	drawAllButtons(gr, lay, dividerY);
}
function on_font_changed() {
	build_header_font();
	get_colors();
	esl_font_applied = false;
	applyESLyricStyle();
	lyricsText_Width = -1;
    all_btns.calculateSize(true);
	window.Repaint();
};


function appleCoverColours() {
	var dark = true;
	try { if (typeof fw_isDark === 'function') dark = !!fw_isDark(); } catch (eD) { /* 静默忽略 */ }
	var normal = 0xB4D79B00;                        
	var highlight = 0xffffc100;
	try {
		if (typeof colors.highlight_txt !== 'undefined')
			highlight = ((colors.highlight_txt >>> 0) & 0xffffff) | 0xff000000;
	} catch (eH) { /* 静默忽略 */ }
	var sc = (typeof spec_cover !== 'undefined' && spec_cover) ? spec_cover.scheme : null;
	if (!sc) { try { sc = applePeekCoverScheme(); } catch (eP) { sc = null; } }
	if (sc && sc.hl && typeof specRGB2HSL === 'function' && typeof specHSL2RGB === 'function') {
		try {
			var base = specRGB2HSL(sc.hl);
			var hue = base[0], sat = base[1];
			if (sat > 0.08) {
				highlight = specHSL2RGB(hue, Math.min(1, Math.max(0.5, sat)), dark ? 0.74 : 0.30);
				var nRGB = specHSL2RGB(hue, Math.min(0.42, sat * 0.6), dark ? 0.56 : 0.38);
				normal = (((nRGB >>> 0) & 0xffffff) | 0xb4000000) >>> 0;
			}
		} catch (eC) { /* 静默忽略 */ }
	}
	return { normal: normal >>> 0, highlight: highlight >>> 0 };
}
function appleApplyESLColours() {
	if (!eslPanel) return;
	var c = appleCoverColours();
	try { eslPanel.SetTextColor(c.normal); } catch (e1) { /* 静默忽略 */ }
	try { eslPanel.SetTextHighlightColor(c.highlight); } catch (e2) { /* 静默忽略 */ }
}
var apple_cover_cache = { key: null, scheme: null };
function applePeekCoverScheme() {
	var key = specCoverItemKey();
	if (!key) return null;
	if (key === apple_cover_cache.key) return apple_cover_cache.scheme;
	apple_cover_cache.key = key;
	apple_cover_cache.scheme = null;
	try {
		if (typeof utils.GetAlbumArtV2 === 'function' && typeof specCoverScheme === 'function') {
			var md = fb.GetNowPlaying();
			var img = md ? utils.GetAlbumArtV2(md, 0, false) : null;
			if (img) apple_cover_cache.scheme = specCoverScheme(img);
		}
	} catch (ePeek) { /* 静默忽略 */ }
	return apple_cover_cache.scheme;
}

var g_eslBgSynced = false;
function eslSyncBgType(wallOn, force) {
	if (g_eslBgSynced && force !== true) return false;
	if (!eslCreate()) return false;
	try { eslPanel = esl.GetAll(); }
	catch (e) { eslLog("GetAll()：" + eslErr(e)); eslPanel = null; }
	if (!eslPanel) return false;
	var on = false;
	if (typeof wallOn !== 'undefined') {
		on = !!wallOn;
	} else {
		try { on = (typeof fw_sharedOn === 'function') ? !!fw_sharedOn(true) : false; } catch (eFW) { on = false; }
	}
	var p = on ? 3 : 0;
	properties.esl_bg_type = p;
	try { window.SetProperty("歌词·背景类型(0纯色 1图片 2动态模糊 3仿真透明)", p); } catch (eP) { /* 静默忽略 */ }
	var ok = eslCall("SetBackgroundType(" + p + ")", function () { eslPanel.SetBackgroundType(p); });
	if (ok) g_eslBgSynced = true;
	return ok;
}
function applyESLyricStyle() {
	if (!eslCreate()) return false;
	try { eslPanel = esl.GetAll(); }
	catch (e) { eslLog("GetAll()：" + eslErr(e)); eslPanel = null; }
	if (!eslPanel) {
		eslLog("GetAll() 返回空：当前进程里没有活着的 ESLyric 面板实例");
		return false;
	}
	if (properties.esl_bg_type >= 0) {
		eslCall("SetBackgroundType(" + properties.esl_bg_type + ")",
			function () { eslPanel.SetBackgroundType(properties.esl_bg_type); });
	}
	appleApplyESLColours();
	eslCall("SetBackgroundColor", function () { eslPanel.SetBackgroundColor(colors.normal_bg); });
	eslCall("SetUseCustomTextColor(1)", function () { eslPanel.SetUseCustomTextColor(1); });
	eslCall("SetUseCustomHighlightColor(1)", function () { eslPanel.SetUseCustomHighlightColor(1); });
	eslCall("SetUseCustomBackgroundColor(1)", function () { eslPanel.SetUseCustomBackgroundColor(1); });
	eslCall("SetHighlightBoldFont(" + (properties.esl_highlight_bold ? 1 : 0) + ")",
		function () { eslPanel.SetHighlightBoldFont(properties.esl_highlight_bold ? 1 : 0); });
	// 字号/字体/行距不再接管，交回 ESLyric 面板自身的字体设置
	esl_font_applied = true;
	var appleGrow = 6;    
	var appleSs = 15;	// 句间距固定值（不再随接管字号变化）
	eslCall("SetScrollStyle(2) 弹性滚动", function () { eslPanel.SetScrollStyle(2); });
	eslCall("SetShowAlterLyric(1) 显示参照行", function () { eslPanel.SetShowAlterLyric(1); });
	eslCall("SetVariesFontDeltaHeight(" + appleGrow + ") 高亮行渐大",
		function () { eslPanel.SetVariesFontDeltaHeight(appleGrow); });
	eslCall("SetTextFadeHeight(100) 渐隐 100px", function () { eslPanel.SetTextFadeHeight(100); });
	eslCall("SetSentenceSpace(" + appleSs + ") 句间距",
		function () { eslPanel.SetSentenceSpace(appleSs); });
	var APPLE_SHADOW = false;
	var shadowOff = -1;
	if (APPLE_SHADOW) {
		var isDarkBg = !!(properties.darklayout || properties.stick2darklayout);
		try {
			if (typeof colors.normal_bg !== 'undefined') {
				var bgc = colors.normal_bg;
				var lum = 0.299 * ((bgc >> 16) & 0xff) + 0.587 * ((bgc >> 8) & 0xff) + 0.114 * (bgc & 0xff);
				isDarkBg = (lum < 128);
			}
		} catch (eShadow) { /* 静默忽略 */ }
		shadowOff = isDarkBg ? 5 : 1;
		eslCall("SetTextShadowColor(0xFF000000) 阴影黑",
			function () { eslPanel.SetTextShadowColor(0xFF000000); });
	}
	eslCall("SetTextShadowOffset(" + shadowOff + ") 阴影" + (APPLE_SHADOW ? "偏移 " + shadowOff + "px" : "关闭"),
		function () { eslPanel.SetTextShadowOffset(shadowOff); });
	return true;
}
function get_colors() {
	get_colors_global();
	if(properties.darklayout || properties.stick2darklayout){
		colors.highlight_txt = RGB(255,193,0);
		colors.icons_folder = "white";
		colors.btn_inactive_opacity = 255;
		colors.inactive_txt = colors.normal_txt;
	} else {
		colors.highlight_txt = RGB(215,155,0);
		colors.icons_folder = "";
		colors.btn_inactive_opacity = 255;
		colors.inactive_txt = colors.normal_txt;
	}
	specBuildPalette();
	applyESLyricStyle();
};
function on_mouse_rbtn_up(x, y){
	var _menu = window.CreatePopupMenu();
	var idx;

	_menu.AppendMenuItem(MF_STRING, 99, "强制深色模式");
	_menu.CheckMenuItem(99,properties.stick2darklayout);

	_menu.AppendMenuItem(MF_STRING, 100, "属性 ");
	_menu.AppendMenuItem(MF_STRING, 101, "配置...");
	_menu.AppendMenuItem(MF_STRING, 102, "重新加载");
	_menu.AppendMenuItem(MF_STRING, 103, "重新应用 ESLyric 样式");
	_menu.AppendMenuItem(MF_STRING, 106, "歌词背景类型：" + (properties.esl_bg_type < 0 ? "保持现状" : properties.esl_bg_type) + "（点击切换）");
	_menu.AppendMenuItem(MF_STRING, 107, "清除歌词背景图片");
	_menu.AppendMenuItem(MF_STRING, 108, "高亮行加粗：" + (properties.esl_highlight_bold ? "开" : "关") + "（点击切换）");
	_menu.AppendMenuItem(MF_STRING, 109, "频谱：" + (properties.spec_show ? "开" : "关") + "（点击切换，布局立即调整）");
	_menu.AppendMenuItem(MF_STRING, 110, "频谱柱色跟随封面："
		+ (!properties.spec_cover_colour ? "关"
			: (spec_cover.scheme ? "开（" + (spec_cover.route || "已拾到") + "）"
				: "开（未提取到，同进度条）"))
		+ "（点击切换）");
	_menu.AppendMenuItem(MF_STRING, 111, "频谱重新拾取封面色（当前：" + ((spec_cover && spec_cover.colour) ? "已拾到" : "未拾到，用主题色") + "）");
	_menu.AppendMenuItem(MF_STRING, 112, "单行信息显示");
	_menu.CheckMenuItem(112, properties.single_line_info);
	_menu.AppendMenuItem(MF_STRING, 113, "隐藏歌曲信息");
	_menu.CheckMenuItem(113, properties.hide_info);
	_menu.AppendMenuItem(MF_STRING, 114, "显示面板按钮");
	_menu.CheckMenuItem(114, properties.show_buttons);
	idx = _menu.TrackPopupMenu(x,y);
	switch(true) {
		case (idx == 99):
			properties.stick2darklayout=!properties.stick2darklayout;
			window.SetProperty("显示·固定深色布局", properties.stick2darklayout);
			get_colors();
			window.Repaint();
			break
		case (idx == 100):
			window.ShowProperties();
			break;
		case (idx == 101):
			window.ShowConfigure();
			break;
		case (idx == 102):
			reloadPanelSafe();
			break;
		case (idx == 103):
			esl_font_applied = false;
			esl = null;
			applyESLyricStyle();
			break;
		case (idx == 106):
			var bg_seq = [-1, 0, 1, 2, 3];
			var bg_pos = 0;
			for (var bi = 0; bi < bg_seq.length; bi++) {
				if (bg_seq[bi] == properties.esl_bg_type) bg_pos = bi;
			}
			bg_pos = (bg_pos + 1) % bg_seq.length;
			properties.esl_bg_type = bg_seq[bg_pos];
			window.SetProperty("歌词·背景类型(0纯色 1图片 2动态模糊 3仿真透明)", properties.esl_bg_type);
			applyESLyricStyle();
			window.Repaint();
			break;
		case (idx == 107):
			if (eslCreate()) {
				try { eslPanel = esl.GetAll(); } catch (e) { eslPanel = null; }
				if (eslPanel) { try { eslPanel.SetBackgroundImagePath(""); } catch (e) { /* 静默忽略 */ } }
			}
			applyESLyricStyle();
			break;
		case (idx == 108):
			properties.esl_highlight_bold = !properties.esl_highlight_bold;
			window.SetProperty("歌词·高亮行加粗", properties.esl_highlight_bold);
			esl_font_applied = false;
			applyESLyricStyle();
			break;
		case (idx == 109):
			toggleSpecShow();
			break;
		case (idx == 110):
			properties.spec_cover_colour = !properties.spec_cover_colour;
			window.SetProperty("频谱·柱色跟随封面", properties.spec_cover_colour);
			if (properties.spec_cover_colour) { specCoverRequest(true); }
			else {
				spec_cover.colour = 0; spec_cover.scheme = null; spec_cover.route = "";
				specBuildPalette(); window.Repaint();
			}
			break;
		case (idx == 111):
			specCoverRequest(true);
			break;
		case (idx == 112):
			toggleSingleLine();
			break;
		case (idx == 113):
			toggleInfoShow();
			break;
		case (idx == 114):
			properties.show_buttons = !properties.show_buttons;
			window.SetProperty("歌词·显示按钮", properties.show_buttons);
			g_header_layout = null;
			syncSpecLayout();   
			window.Repaint();
			break;
		default:
			return true;
	}
	_menu = undefined;
	return true;
}
var searching_img = gdi.CreateImage(50, 50);
gb = searching_img.GetGraphics();
	gb.SetSmoothingMode(2);
	gb.DrawLine(5, 5, 50-5, 50-5, 1.0, colors.normal_txt);
	gb.DrawLine(5, 50-5, 50-5, 5, 1.0, colors.normal_txt);
	gb.SetSmoothingMode(0);
searching_img.ReleaseGraphics(gb);

function on_playback_stop(){
	g_header_text = null;
	window.Repaint();
}
function on_playback_new_track(){
	setTimeout(function () { try { applyESLyricStyle(); } catch (e) { /* 静默忽略 */ } }, 600);
	g_header_text = null;
	window.Repaint();
	specCoverRequest(false);
	if(!esl_font_applied) applyESLyricStyle();
	if(window.IsVisible && eslPanel) {
		eslPanel.RunContextMenu("Reload Lyric");
	} else set_update_function("on_playback_new_track()");
}
function set_update_function(string){
	if(string=="") Update_Required_function=string;
	else if( Update_Required_function.indexOf("on_playback_new_track")!=-1) return;
	else Update_Required_function=string;
}
function on_mouse_wheel(step, stepstrait, delta){
	if(typeof(stepstrait) == "undefined" || typeof(delta) == "undefined") intern_step = step;
	else intern_step = stepstrait/delta;
	if(utils.IsKeyPressed(VK_CONTROL)) { // zoom all elements
		var zoomStep = 1;
		var previous = globalProperties.fontAdjustement;
		if(!timers.mouseWheel) {
			if(intern_step > 0) {
				globalProperties.fontAdjustement += zoomStep;
				if(globalProperties.fontAdjustement > globalProperties.fontAdjustement_max) globalProperties.fontAdjustement = globalProperties.fontAdjustement_max;
			} else {
				globalProperties.fontAdjustement -= zoomStep;
				if(globalProperties.fontAdjustement < globalProperties.fontAdjustement_min) globalProperties.fontAdjustement = globalProperties.fontAdjustement_min;
			};
			if(previous != globalProperties.fontAdjustement) {
				timers.mouseWheel = setTimeout(function() {
					on_notify_data('set_font',globalProperties.fontAdjustement);
					window.NotifyOthers('set_font',globalProperties.fontAdjustement);
					timers.mouseWheel && clearTimeout(timers.mouseWheel);
					timers.mouseWheel = false;
				}, 100);
			};
		};
	}
}
function darkApply(area, val) {
	if (!(area === 'bio' || area === 'visualization' || area === 'all')) return;
	properties.darklayout = val;
	try { window.SetProperty("显示·深色布局", val); } catch (eD1) { /* 静默忽略 */ }
	try { get_colors(); } catch (eD2) { /* 静默忽略 */ }
	try { window.Repaint(); } catch (eD3) { /* 静默忽略 */ }
}

function on_notify_data(name, info) {

	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		try { window.Repaint(); } catch (eSyncRp) { /* 静默忽略 */ }
	}
	if (lxNotify(name, info)) return;
    switch(name) {
		case "fw_values": try { fw_adopt(info); } catch (eFV) { /* 静默忽略 */ } window.Repaint(); break;
		case "fullscreenWallpaper":
			fw_setOn(info);
			try { eslSyncBgType(!!info, true); } catch (eEslBg2) { /* 静默忽略 */ }
			try { window.SupportPseudoTransparency = !!info; } catch (e) { /* 静默忽略 */ }
			try { get_colors(); } catch (eGC) { /* 静默忽略 */ }
			window.Repaint();
		break;
		case "fullscreenWallpaperRepaint":
			window.Repaint();
		break;
		case "colors":
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			get_colors();
			window.Repaint();
		break;
		case "use_ratings_file_tags":
			globalProperties.use_ratings_file_tags = info;
			window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
			reloadPanelSafe();
		break;
		case "WSH_panels_reload":
			reloadPanelSafe();
            break;
		case "DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
			window.Repaint();
		break;
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement),
			on_init();
			window.Repaint();
		break;
		case "cover_cache_finalized":
			window.Repaint();
		break;
		case "bio_heading_geom":
			setBioHeading(info);
		break;
    }
}
var g_tf_header = null;
var g_tf_header_src = '';
var g_header_text = null;
var g_header_drawn = null;

var g_bioHeading = null;
var g_bioAsked = false;
function requestBioHeading(){
	if (g_bioAsked) return;
	g_bioAsked = true;
	try { window.NotifyOthers("bio_heading_geom_req", 1); } catch (eBR) { /* 静默忽略 */ }

	setTimeout(function () { if (!g_bioHeading) g_bioAsked = false; }, 1500);
}
function setBioHeading(info){
	var p = ("" + info).split("|");
	if (p.length < 3) return;
	var lineY = parseInt(p[0], 10), top = parseInt(p[1], 10), fh = parseInt(p[2], 10);
	if (!isFinite(lineY) || !isFinite(top) || !isFinite(fh) || fh < 1) return;
	var old = g_bioHeading;
	g_bioHeading = { lineY: lineY, top: top, h: fh };
	if (!old || old.lineY !== lineY || old.top !== top || old.h !== fh) {

		if (properties.single_line_info && properties.show_buttons) { try { syncSpecLayout(); } catch (eSSL) { /* 静默忽略 */ } }
		window.Repaint();
	}
}
function lxRefresh() {
	try { g_header_text = null; window.Repaint(); } catch (e) { /* 静默忽略 */ }
}

function build_header_font() {
	var fs = (properties.title_font_size > 0) ? eoleFontPx(properties.title_font_size) : (eoleFontPx((typeof g_fdsize === 'number' && g_fdsize > 0 ? g_fdsize : g_fsize) + 1));
	font_title = gdi.Font(g_fname, fs, g_fstyle);
	g_header_text = null;
	g_header_layout = null;
	lyricsText_Width = -1;
}
function headerText() {
	var singleFmt = properties.single_line_info ? WSH_SINGLE_LINE_FORMAT : "";
	if (!singleFmt && !properties.title_format) return "歌词";
	if (g_header_text === null) {
		var s = "";
		try {
			var _lxFmt = lxFillFormat(singleFmt || properties.title_format);
			if (!g_tf_header || _lxFmt !== g_tf_header_src) {
				g_tf_header_src = _lxFmt;
				g_tf_header = fb.TitleFormat(_lxFmt);
			}
			var m = fb.GetNowPlaying();
			s = m ? g_tf_header.EvalWithMetadb(m) : "";
		} catch (e) { s = ""; }
		s = "" + s;
		if (s.indexOf("\n") < 0 && s.indexOf("\r") < 0)
			s = s.replace(/^\s*-\s*/, "").replace(/\s*-\s*$/, "");
		g_header_text = (s.replace(/[ \t\r\n]+$/, "") !== "") ? s : "歌词";
	}
	return g_header_text;
}
function headerLines() {
	var raw = headerText().replace(/\r\n|\r/g, "\n").split("\n");
	var out = [];
	for (var i = 0; i < raw.length; i++) {
		var t = raw[i].replace(/[ \t]+$/, "");
		if (/^[^:：]{0,10}[:：]\s*$/.test(t)) continue;
		out.push(t);
	}
	var fin = [];
	for (var j = 0; j < out.length; j++) {
		if (out[j] === "" && (fin.length === 0 || fin[fin.length - 1] === "")) continue;
		fin.push(out[j]);
	}
	while (fin.length && fin[fin.length - 1] === "") fin.pop();
	if (!fin.length) fin.push("歌词");
	return fin;
}
var g_header_layout = null;
function headerLayout(gr) {
	var hiddenInfo = !!properties.hide_info;
	var single = !!properties.single_line_info;
	var lines = hiddenInfo ? [] : headerLines();
	var key = (hiddenInfo ? "hidden" : (single ? "single" : "multi")) + "|" + lines.join("\n") + "|" + ww + "|" + wh
		+ "|" + properties.title_font_size + "|" + (typeof g_fsize !== 'undefined' ? g_fsize : 0) + "|" + btnsTotalW();
	if (g_header_layout && g_header_layout.key === key) return g_header_layout;

	if (hiddenInfo) {
		g_header_layout = { key: key, lines: [], lh: 0, gap: 0, total: 0, first_w: 0,
			widths: [], xs: [], block_x: 0, text_w: 0 };
		return g_header_layout;
	}

	
	var insets = btnInsets();
	var textL, textR;
	if (single) {
		
		textL = Math.max(2, Math.round(padding_left));
		textR = Math.max(2, Math.round(padding_right + insets.r));
	} else {
		
		var m = Math.max(padding_left + insets.l, padding_right + insets.r);
		textL = textR = Math.max(2, Math.round(m));
	}
	var maxw = Math.max(40, ww - textL - textR);
	var lh = 0;
	try { lh = gr.CalcTextHeight("Ag", font_title); } catch (e) { lh = 0; }
	if (!lh || lh < 1) lh = (properties.title_font_size > 0 ? properties.title_font_size : 14) + 5;

	var rows = [];
	if (single) {
		var one = [];
		for (var s0 = 0; s0 < lines.length; s0++) {
			if (String(lines[s0]).replace(/^\s+|\s+$/g, '') !== "") one.push(lines[s0]);
		}
		rows.push(one.join(" · "));
	} else {
		for (var i = 0; i < lines.length; i++) {
			var t = lines[i];
			if (t === "") { rows.push(""); continue; }
			if (gr.CalcTextWidth(t, font_title) <= maxw) { rows.push(t); continue; }
			var cur = "";
			for (var j = 0; j < t.length; j++) {
				var ch = t.charAt(j);
				if (cur !== "" && gr.CalcTextWidth(cur + ch, font_title) > maxw) { rows.push(cur); cur = ch; }
				else cur += ch;
			}
			if (cur !== "") rows.push(cur);
		}
	}

	var gap = Math.max(2, Math.round(lh / 2));
	function measure(rw) {
		var t = 0;
		for (var n = 0; n < rw.length; n++) t += (rw[n] === "" ? gap : lh);
		return t;
	}
	if (measure(rows) > wh + Math.round(lh * 0.5)) {
		var compact = [];
		for (var m = 0; m < rows.length; m++) if (rows[m] !== "") compact.push(rows[m]);
		if (compact.length) rows = compact;
	}

	var xs = [], widths = [], first_w = 0, block_w = 0;
	for (var k = 0; k < rows.length; k++) {
		var tw = rows[k] ? Math.min(gr.CalcTextWidth(rows[k], font_title), maxw) : 0;
		widths.push(tw);
		if (!first_w && tw) first_w = tw;
		if (tw > block_w) block_w = tw;
	}
	var block_x = textL + Math.round((maxw - block_w) / 2);
	if (block_x < 2) block_x = 2;
	for (var q = 0; q < widths.length; q++) {
		var lx;
		if (single) lx = textL;
		else if (WSH_TITLE_ALIGN === "block") lx = textL + Math.round((maxw - block_w) / 2);
		else lx = textL + Math.round((maxw - widths[q]) / 2);
		if (lx < 2) lx = 2;
		xs.push(lx);
	}
	g_header_layout = { key: key, lines: rows, lh: lh, gap: gap, total: measure(rows),
		first_w: first_w, widths: widths, xs: xs, block_x: block_x, text_w: maxw };
	return g_header_layout;
}
var g_header_timer = null;
function startHeaderTimer() {
	if (g_header_timer) { clearInterval(g_header_timer); g_header_timer = null; }
	var iv = properties.title_refresh_sec;
	if (!iv || iv <= 0) return;
	if (("" + properties.title_format).indexOf("playback_time") < 0) return;
	g_header_timer = setInterval(function () {
		try {
			if (!window.IsVisible) return;
			var old = g_header_text;
			g_header_text = null;
			var now = headerText();
			if (now !== old) { g_header_layout = null; window.Repaint(); }
		} catch (e) { /* 静默忽略 */ }
	}, Math.max(1, iv) * 1000);
}

var SPEC_N = 2048;
var SPEC_FMIN = 30, SPEC_FMAX = 16000;
var SPEC_MAXBARS = 96;
var spec = null;

function specRGB2HSL(c) {
	var r = ((c >> 16) & 0xff) / 255, g = ((c >> 8) & 0xff) / 255, b = (c & 0xff) / 255;
	var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
	var l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
	if (d > 0.00001) {
		s = (l > 0.5) ? d / (2 - mx - mn) : d / (mx + mn);
		if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
		else if (mx === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
		h /= 6;
	}
	return [h, s, l];
}
function specHSL2RGB(h, s, l) {
	h = ((h % 1) + 1) % 1;
	if (s < 0) s = 0; else if (s > 1) s = 1;
	if (l < 0) l = 0; else if (l > 1) l = 1;
	var r, g, b;
	if (s === 0) { r = g = b = l; }
	else {
		var q = (l < 0.5) ? l * (1 + s) : l + s - l * s;
		var p = 2 * l - q;
		var hue = function (t) {
			if (t < 0) t += 1;
			if (t > 1) t -= 1;
			if (t < 1 / 6) return p + (q - p) * 6 * t;
			if (t < 1 / 2) return q;
			if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
			return p;
		};
		r = hue(h + 1 / 3); g = hue(h); b = hue(h - 1 / 3);
	}
	return (0xff000000 | (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255)) >>> 0;
}
function specMixColour(c1, c2, t) {
	if (t < 0) t = 0; else if (t > 1) t = 1;
	var r = Math.round(((c1 >> 16) & 0xff) + (((c2 >> 16) & 0xff) - ((c1 >> 16) & 0xff)) * t);
	var g = Math.round(((c1 >> 8) & 0xff) + (((c2 >> 8) & 0xff) - ((c1 >> 8) & 0xff)) * t);
	var b = Math.round((c1 & 0xff) + ((c2 & 0xff) - (c1 & 0xff)) * t);
	return (0xff000000 | (r << 16) | (g << 8) | (b)) >>> 0;
}
var spec_cover = {
	key: null, colour: 0, scheme: null, route: "", pending: false, retry: 0, poll: 0,
	requested: 0, hasArt: false, lastErr: "", lastImg: ""
};
function specCoverItemKey() {
	try {
		var it = fb.GetNowPlaying();
		if (!it) return null;
		var p = "";
		try { p = it.Path || ""; } catch (e0) { p = ""; }
		return p ? p : null;
	} catch (e) { return null; }
}
function specCoverScheme(img) {
	var dark = true;
	try { if (typeof fw_isDark === 'function') dark = !!fw_isDark(); } catch (eD) { /* 静默忽略 */ }
	var sc = coverSchemeExtract(img, dark);
	if (sc) {
		spec_cover.route = sc.route || "原生配色";
		spec_cover.lastErr = "";
		return { hl: sc.hl, bg: sc.bg };
	}
	spec_cover.lastErr = coverSchemeExtract.lastErr || "算不出配色";
	return null;
}
function specCoverRequest(force) {
	if (!properties.spec_cover_colour) return;
	var key = specCoverItemKey();
	if (!key) {
		if (spec_cover.colour || spec_cover.scheme) {
			spec_cover.colour = 0; spec_cover.scheme = null; specBuildPalette();
		}
		spec_cover.key = null;
		return;
	}
	if (!force) {
		if (key === spec_cover.key) {
			if (spec_cover.colour || spec_cover.hasArt || spec_cover.pending) return;
			if (spec_cover.retry >= 5) return;
			spec_cover.retry++;
		} else {
			spec_cover.key = key;
			spec_cover.retry = 0;
			spec_cover.hasArt = false;
		}
	} else {
		spec_cover.key = key;
		spec_cover.retry = 0;
		spec_cover.hasArt = false;
	}

	var md = null;
	try { md = fb.GetNowPlaying(); } catch (e0) { md = null; }
	if (!md) return;
	spec_cover.requested++;

	var img = null;
	try {
		if (typeof utils.GetAlbumArtV2 === 'function') {
			try { img = utils.GetAlbumArtV2(md, 0, false); } catch (eV1) { img = null; }
			if (!img) { try { img = utils.GetAlbumArtV2(md, 0); } catch (eV2) { img = null; } }
		}
	} catch (eV0) { img = null; }

	if (img) {
		spec_cover.hasArt = true;
		spec_cover.pending = false;
		try { spec_cover.lastImg = img.Width + "x" + img.Height; } catch (eSz) { spec_cover.lastImg = ""; }
		var sc = null;
		spec_cover.lastErr = "";
		try { sc = specCoverScheme(img); } catch (eSch) {
			spec_cover.lastErr = "取色异常：" + eslErr(eSch);
		}
		spec_cover.scheme = sc;
		spec_cover.colour = sc ? sc.hl : 0;
		if (!sc) spec_cover.lastErr = (spec_cover.lastErr || "算不出配色") + "，改用主题进度条色";
		specBuildPalette();
		try { appleApplyESLColours(); } catch (eAC) { /* 静默忽略 */ }
		try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
		return;
	}
	spec_cover.lastErr = "utils.GetAlbumArtV2 取不到封面（这首可能没有内嵌封面）";
}
function specBuildPalette() {
	if (!spec) return;
	var dark = true;
	try { if (typeof fw_isDark === 'function') dark = !!fw_isDark(); } catch (eD) { /* 静默忽略 */ }

	var sc = (properties.spec_cover_colour && spec_cover.scheme) ? spec_cover.scheme : null;
	var hh = 0, topS = 0, topL, botL;

	if (sc) {
		var th = specRGB2HSL(sc.hl), bh = specRGB2HSL(sc.bg);
		hh = th[0];
		topS = th[1];
		topL = th[2];
		botL = bh[2] * 0.55 + th[2] * 0.45;
		spec.colourSrc = "封面 · " + (spec_cover.route || "原生配色");
	} else {
		topL = dark ? 0.76 : 0.16;
		botL = dark ? 0.36 : 0.58;
		spec.colourSrc = "主题进度条";
	}

	var gain = properties.spec_colour_gain;
	if (isNaN(gain)) gain = 60;
	gain = Math.max(0, Math.min(100, gain)) / 100;
	var lift = (dark ? 1 : -1) * gain * 0.16;
	topL += lift;
	botL += lift * 0.8;

	if (topS < 0.10) topS = 0;
	else topS = Math.min(1, Math.max(0.45, topS));
	var botS = topS * 0.85;

	var delta = 0.18;
	if (dark) {
		if (topL < 0.58) topL = 0.58;
		if (topL > 0.95) topL = 0.95;
		if (botL > topL - delta) botL = topL - delta;
		if (botL < 0.24) botL = 0.24;
	} else {
		if (topL > 0.42) topL = 0.42;
		if (topL < 0.08) topL = 0.08;
		if (botL < topL + delta) botL = topL + delta;
		if (botL > 0.92) botL = 0.92;
	}

	spec.topColour = specHSL2RGB(hh, topS, topL);
	spec.botColour = specHSL2RGB(hh, botS, botL);
	spec.peakColour = dark
		? specMixColour(spec.topColour, 0xfff7faff, 0.42)
		: specMixColour(spec.topColour, 0xff000000, 0.35);
	spec.palVer = (spec.palVer || 0) + 1;
	spec.ramp = null;
}
function specRamp(n) {
	if (!spec) return null;
	if (n < 2) n = 2;
	if (spec.ramp && spec.rampKey === n) return spec.ramp;
	var a = [];
	var c0 = spec.botColour, c1 = spec.topColour;
	for (var i = 0; i < n; i++) {
		var t = i / (n - 1);
		a.push(specMixColour(c0, c1, Math.pow(t, 0.72)));
	}
	spec.ramp = a;
	spec.rampKey = n;
	return a;
}
function specInit() {
	if (spec) return;
	spec = {
		pcm: new Float32Array(131072),
		info: { SampleCount: 0, ChannelCount: 0, SampleRate: 0, ChannelConfig: 0 },
		re: new Float64Array(SPEC_N),
		im: new Float64Array(SPEC_N),
		mag: new Float64Array((SPEC_N >> 1) + 1),
		win: new Float64Array(SPEC_N),
		lo: new Int32Array(SPEC_MAXBARS),
		hi: new Int32Array(SPEC_MAXBARS),
		p0: new Float64Array(SPEC_MAXBARS),
		p1: new Float64Array(SPEC_MAXBARS),
		level: new Float64Array(SPEC_MAXBARS),
		peak: new Float64Array(SPEC_MAXBARS),
		pvel: new Float64Array(SPEC_MAXBARS),
		hold: new Float64Array(SPEC_MAXBARS),
		bands: 0, sr: 0, timer: null, lastTick: 0, quiet: true, ok: false,
		topColour: 0, botColour: 0, peakColour: 0, colourSrc: "",
		ramp: null, rampKey: 0, palVer: 0
	};
	for (var i = 0; i < SPEC_N; i++)
		spec.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (SPEC_N - 1));
	specBuildPalette();
	spec_cover.key = null;
	spec_cover.retry = 0;
	specCoverRequest(true);
}
function specFFT(re, im, n) {
	var i, j, k, len, half, wr, wi, cr, ci, tr, ti, ur, ui, vr, vi, bit, ang, ncr;
	for (i = 1, j = 0; i < n; i++) {
		bit = n >> 1;
		for (; j & bit; bit >>= 1) j ^= bit;
		j ^= bit;
		if (i < j) {
			tr = re[i]; re[i] = re[j]; re[j] = tr;
			ti = im[i]; im[i] = im[j]; im[j] = ti;
		}
	}
	for (len = 2; len <= n; len <<= 1) {
		half = len >> 1;
		ang = -2 * Math.PI / len;
		wr = Math.cos(ang); wi = Math.sin(ang);
		for (i = 0; i < n; i += len) {
			cr = 1; ci = 0;
			for (k = 0; k < half; k++) {
				ur = re[i + k]; ui = im[i + k];
				vr = re[i + k + half] * cr - im[i + k + half] * ci;
				vi = re[i + k + half] * ci + im[i + k + half] * cr;
				re[i + k] = ur + vr; im[i + k] = ui + vi;
				re[i + k + half] = ur - vr; im[i + k + half] = ui - vi;
				ncr = cr * wr - ci * wi;
				ci = cr * wi + ci * wr;
				cr = ncr;
			}
		}
	}
}
function specConfigBands(count, sr) {
	if (count > SPEC_MAXBARS) count = SPEC_MAXBARS;
	if (count !== spec.bands) {
		for (var z = 0; z < SPEC_MAXBARS; z++) {
			spec.level[z] = 0; spec.peak[z] = 0; spec.pvel[z] = 0; spec.hold[z] = 0;
		}
	}
	var half = SPEC_N >> 1;
	var scale = SPEC_N / (sr || 44100);
	var ratio = SPEC_FMAX / SPEC_FMIN;
	for (var i = 0; i < count; i++) {
		var f0 = SPEC_FMIN * Math.pow(ratio, i / count);
		var f1 = SPEC_FMIN * Math.pow(ratio, (i + 1) / count);
		var a = f0 * scale, b = f1 * scale;
		spec.p0[i] = a; spec.p1[i] = b;
		var b0 = Math.max(1, Math.floor(a));
		var b1 = Math.min(half, Math.max(b0 + 1, Math.ceil(b)));
		spec.lo[i] = b0; spec.hi[i] = b1;
	}
	spec.bands = count;
	spec.sr = sr || 44100;
}
function specGrab() {
	var info = spec.info;
	info.SampleCount = 0;
	try {
		if (typeof fb.GetAudioChunkTo === 'function') {
			if (!fb.GetAudioChunkTo(spec.pcm, 0.05, -0.02, info)) return false;
		} else if (typeof fb.GetAudioChunk === 'function') {
			var c = fb.GetAudioChunk(0.05, -0.02);
			if (!c) return false;
			info.SampleCount = c.SampleCount || 0;
			info.ChannelCount = c.ChannelCount || 0;
			info.SampleRate = c.SampleRate || 0;
			if (typeof c.CopyDataTo === 'function') {
				var need = info.SampleCount * info.ChannelCount;
				if (need > 0) {
					if (spec.pcm.length < need) spec.pcm = new Float32Array(need);
					if (!c.CopyDataTo(spec.pcm)) return false;
				}
			} else if (c.Data) {
				spec.pcm = c.Data;
			} else return false;
		} else return false;
	} catch (e) { return false; }
	return info.SampleCount > 0 && info.ChannelCount > 0 && info.SampleRate > 0;
}
function specAnalyse(dt) {
	var info = spec.info, n = SPEC_N, half = n >> 1;
	var ch = info.ChannelCount || 2;
	var used = 0, i, k;

	if (spec.ok) {
		used = Math.min(info.SampleCount, n);
		if (used < 64) used = 0;
	}
	if (used > 0) {
		var first = info.SampleCount - used;
		for (i = 0; i < n; i++) { spec.re[i] = 0; spec.im[i] = 0; }
		for (i = 0; i < used; i++) {
			var sum = 0, off = (first + i) * ch;
			for (k = 0; k < ch; k++) sum += spec.pcm[off + k] || 0;
			spec.re[i] = (sum / ch) * spec.win[i];
		}
		specFFT(spec.re, spec.im, n);
		var gain = 4 / used;
		for (i = 0; i <= half; i++)
			spec.mag[i] = Math.sqrt(spec.re[i] * spec.re[i] + spec.im[i] * spec.im[i]) * gain;
	}

	var attack = 1 - Math.exp(-dt / 0.018);
	var release = 1 - Math.exp(-dt / 0.095);
	var gravity = 3.0;

	for (i = 0; i < spec.bands; i++) {
		var target = 0;
		if (used > 0) {
			var a = spec.p0[i], b = spec.p1[i], mag;
			if (b - a < 1) {
				var cPos = Math.max(1, Math.min(half - 1, Math.sqrt(a * b)));
				var bIdx = Math.floor(cPos), frac = cPos - bIdx;
				var m0 = spec.mag[bIdx], m1 = spec.mag[Math.min(half, bIdx + 1)];
				mag = m0 + (m1 - m0) * frac;
			} else {
				var energy = 0, cnt = 0;
				for (k = spec.lo[i]; k < spec.hi[i] && k <= half; k++) { energy += spec.mag[k] * spec.mag[k]; cnt++; }
				mag = Math.sqrt(energy / Math.max(1, cnt));
			}
			var db = 20 * Math.log(Math.max(1e-12, mag)) / Math.LN10;
			target = (db + 72) / 72;     // -72dB..0dB → 0..1
			if (target < 0) target = 0; else if (target > 0.98) target = 0.98;
		}

		var lv = spec.level[i];
		lv += (target - lv) * (target >= lv ? attack : release);
		if (lv < 0) lv = 0; else if (lv > 0.98) lv = 0.98;
		spec.level[i] = lv;

		var pk = spec.peak[i];
		if (lv >= pk) { pk = lv; spec.pvel[i] = 0; spec.hold[i] = 0.10; }
		else {
			var hd = spec.hold[i] - dt;
			if (hd < 0) hd = 0;
			spec.hold[i] = hd;
			if (hd <= 0) {
				var vel = spec.pvel[i] + gravity * dt;
				pk -= vel * dt;
				spec.pvel[i] = vel;
				if (pk <= lv) { pk = lv; spec.pvel[i] = 0; }
			}
		}
		if (pk < lv) pk = lv; else if (pk > 0.98) pk = 0.98;
		spec.peak[i] = pk;
	}
}
function specAreaHeight(lay) {
	if (!properties.spec_show || !spec) return 0;
	if (wh < 80) return 0;
	var room = wh - lay.total - (lay.total > 0 ? 4 : 0);
	if (room < 16) return 0;
	
	if (properties.single_line_info && !properties.hide_info && properties.show_buttons) {
		var dY = g_bioHeading ? g_bioHeading.lineY : (lay.total > 0 ? lay.total + 5 : 0);
		var cap = wh - (dY + 6 + LYRICS_WBTN_H + 2);
		if (cap < room) room = cap;
		if (room < 16) return 0;
	}
	var h = properties.spec_height > 0 ? properties.spec_height : 76;
	return h > room ? room : h;
}
function specBarCount() {
	var barW = properties.spec_barw > 0 ? Math.round(properties.spec_barw) : 4;
	var gap = Math.max(1, Math.round(barW / 2));
	var w = Math.max(20, ww - padding_left - padding_right);
	var c = Math.floor((w + gap) / (barW + gap));
	if (c < 4) c = 4;
	if (c > SPEC_MAXBARS) c = SPEC_MAXBARS;
	return c;
}
function drawSpectrum(gr, x0, y0, w, h) {
	if (!spec || w < 24 || h < 12) return;
	var barW = properties.spec_barw > 0 ? Math.round(properties.spec_barw) : 4;
	var gap = Math.max(1, Math.round(barW / 2));
	var count = Math.floor((w + gap) / (barW + gap));
	if (count < 4) return;
	if (count > SPEC_MAXBARS) count = SPEC_MAXBARS;
	if (count !== spec.bands) specConfigBands(count, spec.info.SampleRate || spec.sr || 44100);

	var totalW = count * barW + (count - 1) * gap;
	var left = x0 + Math.floor((w - totalW) / 2);
	if (left < x0) left = x0;
	var plotH = h - 4;
	if (plotH < 8) return;
	var baseY = y0 + h - 2;
	var ramp = specRamp(plotH);
	if (!ramp) return;
	var rampN = ramp.length;
	var peakCol = spec.peakColour || ramp[rampN - 1];

	for (var i = 0; i < count; i++) {
		var lv = spec.level[i];
		var px = left + i * (barW + gap);
		if (lv > 0.003) {
			var bh = Math.round(lv * plotH);
			if (bh < 1) bh = 1;
			specFillBar(gr, px, barW, baseY - bh, baseY, bh, plotH, ramp, rampN);
		}
		var pk = spec.peak[i];
		if (pk > lv + 0.008 && pk > 0.01) {
			gr.FillSolidRect(px, baseY - Math.round(pk * plotH), barW, 1, peakCol);
		}
	}
}
function specFillBar(gr, px, barW, topY, baseY, bh, plotH, ramp, rampN) {
	if (bh <= 1) { gr.FillSolidRect(px, topY, barW, 1, ramp[rampN - 1]); return; }
	var segH = bh >= 30 ? 6 : (bh >= 12 ? 4 : 2);
	var y = baseY;
	var guard = 0;
	while (y > topY && guard++ < 64) {
		var sh = segH;
		if (sh > y - topY) sh = y - topY;
		var y2 = y - sh;
		var tAbs = (baseY - y2) / plotH;
		var tBar = (baseY - y2) / bh;
		var t = tAbs * 0.62 + tBar * 0.38;
		if (t > 1) t = 1; else if (t < 0) t = 0;
		var ci = Math.round(t * (rampN - 1));
		if (ci < 0) ci = 0; else if (ci > rampN - 1) ci = rampN - 1;
		gr.FillSolidRect(px, y2, barW, sh, ramp[ci]);
		y = y2;
	}
	if (barW >= 3) gr.FillSolidRect(px, topY, barW, 1, ramp[rampN - 1]);
}
function specTick() {
	if (!spec || !properties.spec_show) return;
	try {
		var vis = true;
		try { vis = window.IsVisible !== false; } catch (eVis) { vis = true; }
		if (!vis) return;
		var now = Date.now();
		var dt = spec.lastTick ? (now - spec.lastTick) / 1000 : 0.033;
		spec.lastTick = now;
		if (dt < 0.002) dt = 0.002; else if (dt > 0.25) dt = 0.25;

		spec.ok = specGrab();
		spec_cover.poll++;
		if (spec_cover.poll >= 30) { spec_cover.poll = 0; specCoverRequest(false); }
		var cnt = specBarCount();
		if (cnt !== spec.bands || !spec.sr) specConfigBands(cnt, spec.info.SampleRate || 44100);
		specAnalyse(dt);

		var active = spec.ok;
		if (!active) {
			for (var i = 0; i < spec.bands; i++) {
				if (spec.level[i] > 0.004 || spec.peak[i] > 0.004) { active = true; break; }
			}
		}
		if (active) {
			spec.quiet = false;
			window.Repaint();
		} else if (!spec.quiet) {
			spec.quiet = true;
			window.Repaint();
		}
	} catch (e) { /* 静默忽略 */ }
}
function specStart() {
	specStop();
	if (!properties.spec_show) return;
	specInit();
	var fps = properties.spec_fps > 0 ? properties.spec_fps : 30;
	if (fps < 5) fps = 5; else if (fps > 60) fps = 60;
	spec.lastTick = 0;
	spec.quiet = true;
	spec.timer = setInterval(specTick, Math.round(1000 / fps));
}
function specStop() {
	if (spec && spec.timer) { clearInterval(spec.timer); spec.timer = null; }
}

function on_init(){
	get_font();
	get_colors();
	build_buttons();
	positionButtons();
	g_cursor = new oCursor();
	g_tooltip = new oTooltip();
	build_header_font();
	startHeaderTimer();
	specStart();
}
on_init();
(function () {
	var delays = [0, 250, 800, 1800, 3500, 6000, 9000, 15000, 25000];
	for (var i = 0; i < delays.length; i++) {
		(function (d) {
			setTimeout(function () {
				if (d === 0) { get_colors(); return; }
				applyESLyricStyle();
				try { eslSyncBgType(); } catch (eEslBg3) { /* 静默忽略 */ }
			}, d);
		})(delays[i]);
	}
})();
