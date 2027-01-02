﻿﻿var theme_name = "eole";
function eoleDrawTextCompat(gr, text, font, color, x, y, w, h, flags) {
    if (!gr) return;
    text = String(text == null ? '' : text);
    if (typeof gr.DrawText === 'function') {
        gr.DrawText(text, font, color, x, y, w, h, flags || 0);
    } else if (typeof gr.GdiDrawText === 'function') {
        gr.GdiDrawText(text, font, color, x, y, w, h, flags || 0);
    }
}
var EOLE_LIVE_TEXT = "直播中";
var _reloadFailNotified = false;
function _reloadPanelNow(clear) {
	if (typeof window.Reload === 'function') {
		window.Reload(clear === true);
		return "Reload";
	}
	if (typeof window.SetProperties === 'function') {
		try {
			var props = null;
			try { props = window.GetProperties(); } catch (eGet) { props = null; }
			if (props && typeof props.forEach === 'function') window.SetProperties(props, true);
			else window.SetProperties(new Map(), true);
			return "SetProperties";
		} catch (eMap) {
			eoleLog("[Eole] SetProperties 重载失败：" + eMap);
		}
	}
	return "";
}
function reloadPanelSafe(clear) {
	try {
		if (typeof window.Reload !== 'function' && typeof window.SetProperties !== 'function') {
			eoleLog("[Eole] 重新加载失败：当前面板既没有 window.Reload 也没有 window.SetProperties。");
			if (!_reloadFailNotified) {
				_reloadFailNotified = true;
				try { fb.ShowPopupMessage("当前面板既没有 window.Reload 也没有 window.SetProperties，无法重新加载面板脚本。", "Eole 重新加载"); } catch (ePopup) {   }
			}
			return false;
		}
		window.SetTimeout(function () {
			try {
				if (_reloadPanelNow(clear) === "") eoleLog("[Eole] 重新加载未执行：可用接口调用失败。");
			} catch (eReloadRun) {
				eoleLog("[Eole] 重新加载运行异常：" + eReloadRun);
			}
		}, 1);
		return true;
	} catch (e) {
		eoleLog("[Eole] 重新加载调用异常：" + e);
		return false;
	}
}
var ProfilePath = fb.ProfilePath;
var skin_global_path = ProfilePath + "Eole";
var g_theme_placeholder_img_cache = {};
function themeDrawModeKey() {
	var mode = 0;
	try { if (typeof window !== 'undefined' && typeof window.DrawMode === 'number') mode = window.DrawMode; } catch (eDM) { mode = 0; }
	return String(mode) + '|';
}
function themePlaceholderImagesPath() {
	var pp = String(ProfilePath || fb.ProfilePath || '').replace(/[\\/]+$/, '');
	return pp + '\\Eole\\image\\placeholders\\';
}
function themePlaceholderImage(name) {
	if (!name) return null;
	var key = themeDrawModeKey() + String(name);
	if (Object.prototype.hasOwnProperty.call(g_theme_placeholder_img_cache, key)) return g_theme_placeholder_img_cache[key];
	var im = null;
	try { im = gdi.Image(themePlaceholderImagesPath() + String(name)); } catch (ePImg) { im = null; }
	g_theme_placeholder_img_cache[key] = im;
	return im;
}
function themeRefreshPlaceholderImages() {
	try {
		if (typeof globalProperties !== 'undefined' && globalProperties) {
			globalProperties.nocover_img = themePlaceholderImage("nocover.png");
			globalProperties.stream_img = themePlaceholderImage("stream.png");
		}
	} catch (eRPI) {   }
}
var search_results_order = fb.TitleFormat("%album artist%|%date%|%album%|%discnumber%|%tracknumber%");
var sort_by_default = "%album artist%|%date%|%album%|%discnumber%|%tracknumber%";
var sort_by_album_artist = "%album artist%|%date%|%album%|%discnumber%|%tracknumber%";
var sort_by_album = "%album%|%date%|%discnumber%|%tracknumber%";
var sort_by_path = "%path%|%album%|%date%|%discnumber%|%tracknumber%";
var sort_by_title = "%title%|%tracknumber%";
var sort_by_tracknumber = "%tracknumber%|%album artist%";
var sort_by_date = "%date%|%album artist%|%album%";
var sort_by_date_added = "$sub(9999,$year(%added%))-$sub(9999,$month(%added%))-$sub(9999,$day_of_month(%added%))|%album artist%|%date%|%album%|%tracknumber%";
var sort_by_rating = "$sub(10,%rating%)|%album artist%|%album%";
var sort_by_time = "%length%|%album artist%|%date%|%album%";
var randomBtnTimer = false;
var last_mouse_move_notified = (new Date).getTime();
var foo_playcount = utils.CheckComponent("foo_playcount", true);
var timers = [];

function fw_progressClockReset(state, time) {
	if (typeof time !== "number" || !isFinite(time) || time < 0) {
		state.valid = false;
		return false;
	}
	state.time = time;
	state.wall = Date.now();
	state.valid = true;
	return true;
}
function fw_progressClockTime(state) {
	if (!state.valid) return null;
	var elapsed = (Date.now() - state.wall) / 1000;
	if (!(elapsed >= 0)) elapsed = 0;
	return state.time + elapsed;
}
function fw_progressClockSync(state, playbackTime, fallbackTime, forceReset) {
	var playbackValid = typeof playbackTime === "number" && isFinite(playbackTime) && playbackTime >= 0;
	var fallbackValid = typeof fallbackTime === "number" && isFinite(fallbackTime) && fallbackTime >= 0;
	var target;
	if (playbackValid && fallbackValid && Math.abs(playbackTime - fallbackTime) > 2) target = fallbackTime;
	else if (playbackValid) target = playbackTime;
	else target = fallbackTime;
	if (typeof target !== "number" || !isFinite(target) || target < 0) {
		state.valid = false;
		return null;
	}
	var local = fw_progressClockTime(state);
	if (forceReset === true || local === null || Math.abs(local - target) > 1.5) {
		fw_progressClockReset(state, target);
		local = target;
	}
	return local;
}

function fw_FillProgressRect(gr, x, y, w, h, color) {
	if (!gr || !(w > 0) || !(h > 0)) return;
	var alpha = (color >>> 24) & 0xFF;
	if (alpha <= 0) return;
	var left = x;
	var right = x + w;
	var leftFloor = Math.floor(left);
	var rightFloor = Math.floor(right);
	if (leftFloor === rightFloor) {
		var coverage = right - left;
		if (coverage >= 0.999) {
			gr.FillSolidRect(leftFloor, y, 1, h, color);
		} else {
			var singleAlpha = Math.round(alpha * coverage);
			if (singleAlpha > 0) gr.FillSolidRect(leftFloor, y, 1, h, (singleAlpha << 24) | (color & 0xFFFFFF));
		}
		return;
	}
	var interiorStart = Math.ceil(left);
	var interiorEnd = rightFloor;
	if (interiorEnd > interiorStart) {
		gr.FillSolidRect(interiorStart, y, interiorEnd - interiorStart, h, color);
	}
	if (left > leftFloor) {
		var leftAlpha = Math.round(alpha * (leftFloor + 1 - left));
		if (leftAlpha > 0) gr.FillSolidRect(leftFloor, y, 1, h, (leftAlpha << 24) | (color & 0xFFFFFF));
	}
	var rightFrac = right - rightFloor;
	if (rightFrac > 0.0001) {
		var rightAlpha = Math.round(alpha * rightFrac);
		if (rightAlpha > 0) gr.FillSolidRect(rightFloor, y, 1, h, (rightAlpha << 24) | (color & 0xFFFFFF));
	}
}
function fw_DrawProgressImage(gr, img, x, y, dw, dh, sx, sy, sw, sh, alpha) {
	if (!img || !gr || !(dw > 0) || !(dh > 0)) return;
	try {
		if (img.Width > 0 && sx + sw > img.Width) sw = img.Width - sx;
		if (img.Height > 0 && sy + sh > img.Height) sh = img.Height - sy;
	} catch (eDPImg) {   }
	if (!(sw > 0) || !(sh > 0)) return;
	var baseAlpha = (typeof alpha === "number") ? alpha : 255;
	var fullWidth = Math.floor(dw);
	var frac = dw - fullWidth;
	if (fullWidth > 0) {
		var fullSrcW = Math.min(sw, sw * fullWidth / dw);
		gr.DrawImage(img, x, y, fullWidth, dh, sx, sy, fullSrcW, sh, 0, baseAlpha);
	}
	if (frac > 0.0001) {
		var edgeSrcX = sx + sw * fullWidth / dw;
		var edgeSrcW = sw / dw;
		if (edgeSrcW < 0.5) edgeSrcW = Math.min(1, sw);
		if (edgeSrcX + edgeSrcW > sx + sw) edgeSrcX = sx + sw - edgeSrcW;
		var edgeAlpha = Math.round(baseAlpha * frac);
		if (edgeAlpha > 0) gr.DrawImage(img, x + fullWidth, y, 1, dh, edgeSrcX, sy, edgeSrcW, sh, 0, edgeAlpha);
	}
}

var globalProperties = {
	theme_version: '2.2.9',
    thumbnailWidthMax: window.GetProperty("全局·缩略图最大宽度", 200),
    coverCacheWidthMax: window.GetProperty("全局·封面缓存最大宽度", 400),
	TextRendering: 4,
    ImageCacheExt: "jpg",
    ImageCacheFileType: "image/jpeg",
	fullMode_minwidth: 250,
	fullMode_minheight:250,
	miniMode_minwidth: 150,
	minMode_minheight:200,
	tooltip_delay:200,
	tooltip_button_delay:250,
	fontAdjustement_min:-5,
	fontAdjustement_max:20,
    fontAdjustement: window.GetProperty("全局·字体调整", 0),
    bottomFade: window.GetProperty("全局·底部渐隐遮罩", true) !== false,
    enableResizableBorders: window.GetProperty("全局·启用边框调整", true) !== false,
	smoothProgress: window.GetProperty("全局·平滑进度条", true) === true,
	mem_solicitation:window.GetProperty("全局·内存占用策略", 0),
	lx_artist_cache_dir: "",
	lx_lyric_dir: "",
	loaded_covers2memory:window.GetProperty("封面·已加载封面保留在内存", false),
    load_covers_at_startup: window.GetProperty("封面·启动时全部加载", true),
    load_artist_img_at_startup: window.GetProperty("艺术家图片·启动时全部加载", true),
	enableDiskCache: window.GetProperty("封面·磁盘缓存",true),
	deleteDiskCache: window.GetProperty("封面·下次启动时删除缓存",false),
	colorsMainPanel: window.GetProperty("全局·主面板配色",0),
	colorsMiniPlayer: window.GetProperty("全局·迷你播放器配色",0),
	keepProportion: window.GetProperty("全局·保持比例", false),	
	record_move_every_x_ms:3000,
	refreshRate:40,
	crc: "$if(%album artist%,$if(%album%,$crc32(%album artist%##%album%),undefined),undefined)",
	crc_artist: "$crc32('artists'$meta(artist))",
	create_playlist : "创建播放列表",
	selection_playlist : "媒体库选择",
	playing_playlist : "媒体库播放",
	filter_playlist : "筛选结果",	
	whole_library : "整个媒体库",
	media_library : "媒体库",
	default_wallpaper : skin_global_path+"\\image\\default.jpg",
    nocover_img: themePlaceholderImage("nocover.png"),
    stream_img: themePlaceholderImage("stream.png"),
	ResizeQLY: 0,
	use_ratings_file_tags: ReadRatingMode()
}
function RatingModeDir(){ return fb.ProfilePath + "Eole\\eole-settings\\"; }
function RatingModeFile(use_file_tags){ return RatingModeDir() + "RATINGMODE_" + (use_file_tags ? "1" : "0"); }
function RatingCfgFile(){ return RatingModeDir() + "rating.cfg"; }
function ReadRatingMode(){
	try {
		var cfgPath = RatingCfgFile();
		if (utils.FileExists(cfgPath)) {
			var cfgText = String(utils.ReadTextFile(cfgPath) || "").replace(/^\uFEFF/, "");
			if (cfgText.replace(/\s+/g, "")) {
				var cfg = JSON.parse(cfgText);
				if (cfg && typeof cfg.useFileTags === "boolean") return cfg.useFileTags;
			}
		}
		if (utils.FileExists(RatingModeFile(true))) { WriteRatingMode(true); return true; }
		if (utils.FileExists(RatingModeFile(false))) { WriteRatingMode(false); return false; }
	} catch (eRM) {   }
	WriteRatingMode(false);
	return false;
}
function WriteRatingMode(use_file_tags){
	try {
		utils.WriteTextFile(RatingCfgFile(), JSON.stringify({ useFileTags: !!use_file_tags }));
		var oldFiles = [RatingModeFile(true), RatingModeFile(false)];
		for (var i = 0; i < oldFiles.length; ++i) {
			if (utils.FileExists(oldFiles[i])) { try { g_files.DeleteFile(oldFiles[i]); } catch (eD) { } }
		}
	} catch (eWM) {   }
}
function ConfirmRatingFileMode(){
	var msg = '切换后，评级会写入音频文件的 RATING 标签，不再写播放统计数据库。\n\n这会改动音频文件本身，且无法撤销。确定切换？';
	var r = 7;
	try { r = utils.MessageBox(msg, 'Eole 评级保存设置', 0x4, 0x30); }
	catch(e1) {
		try { var wsh = new ActiveXObject('WScript.Shell'); r = wsh.Popup(msg, 0, 'Eole 评级保存设置', 0x4 + 0x30); }
		catch(e2) { r = 7; }
	}
	return r === 6;
}
var PlaylistExclude = Array(globalProperties.whole_library,globalProperties.filter_playlist);
globalProperties.tf_crc = fb.TitleFormat(globalProperties.crc);
globalProperties.tf_genre = fb.TitleFormat("%genre%");
globalProperties.tf_album = fb.TitleFormat("%album%");
globalProperties.tf_date = fb.TitleFormat("%date%");
globalProperties.tf_time = fb.TitleFormat("%time%");
globalProperties.tf_artist = fb.TitleFormat("%artist%");
globalProperties.tf_albumartist = fb.TitleFormat("$if2($meta(album artist),$meta(artist))");
globalProperties.tf_title = fb.TitleFormat("%title%");
globalProperties.tf_order = fb.TitleFormat("%album artist%|%date%|%album%|%discnumber%|%tracknumber%");
globalProperties.coverCacheWidthMax = Math.max(50,Math.min(2000,Number(globalProperties.coverCacheWidthMax)));
if(isNaN(globalProperties.coverCacheWidthMax)) globalProperties.coverCacheWidthMax = 200;
globalProperties.thumbnailWidthMax = Math.max(50,globalProperties.coverCacheWidthMax);
function setMemoryParameters(){
	switch(true) {
		case (globalProperties.mem_solicitation==0):
			globalProperties.loaded_covers2memory = false;
			globalProperties.load_covers_at_startup = false;
			globalProperties.load_artist_img_at_startup = false;
		break;
		case (globalProperties.mem_solicitation==1):
			globalProperties.loaded_covers2memory = true;
			globalProperties.load_covers_at_startup = false;
			globalProperties.load_artist_img_at_startup = false;
		break;
		case (globalProperties.mem_solicitation==2):
			globalProperties.loaded_covers2memory = true;
			globalProperties.load_covers_at_startup = true;
			globalProperties.load_artist_img_at_startup = false;
		break;
		case (globalProperties.mem_solicitation==3):
			globalProperties.loaded_covers2memory = true;
			globalProperties.load_covers_at_startup = true;
			globalProperties.load_artist_img_at_startup = true;
		break;
	}
}
function applyMemoryParametersLocally(info) {
	globalProperties.mem_solicitation = Number(info);
	window.SetProperty("全局·内存占用策略", globalProperties.mem_solicitation);
	setMemoryParameters();
	try {
		if (typeof g_image_cache !== 'undefined' && g_image_cache && g_image_cache.resetAll) g_image_cache.resetAll();
	} catch (e) {   }
	try { window.Repaint(); } catch (e2) {   }
}
setMemoryParameters();
var GLOBAL_PARAM_KEY = {
	"keepProportion": "全局·保持比例",
	"Font Adjustement": "全局·字体调整",
	"bottomFade": "全局·底部渐隐遮罩",
	"enableResizableBorders": "全局·启用边框调整",
	"colorsMainPanel": "全局·主面板配色",
	"colorsMiniPlayer": "全局·迷你播放器配色",
	"mem_solicitation": "全局·内存占用策略",
	"thumbnailWidthMax": "全局·缩略图最大宽度",
	"coverCacheWidthMax": "全局·封面缓存最大宽度",
	"use_ratings_file_tags": "全局·评级存入文件标签",
	"enableDiskCache": "封面·磁盘缓存",
	"loaded_covers2memory": "封面·已加载封面保留在内存",
	"load_covers_at_startup": "封面·启动时全部加载",
	"load_artist_img_at_startup": "艺术家图片·启动时全部加载"
};
function setGlobalParameter(parameter_name, parameter_value, notify_others){
	var notify_others = typeof notify_others !== 'undefined' ? notify_others : false;	
	window.SetProperty(GLOBAL_PARAM_KEY[parameter_name] || ("全局·通用" + parameter_name), parameter_value);
	globalProperties[parameter_name] = parameter_value;
	if(notify_others) fw_notify("setGlobalParameter",Array(parameter_name,parameter_value));
	if(parameter_name=="keepProportion") {
g_image_cache.resetCache();
	}
	if(parameter_name=="bottomFade") {
		try { window.Repaint(); } catch (eBFRepaint) {   }
	}
}
function eoleBorderResizeEnabled() {
	try { return globalProperties.enableResizableBorders !== false; } catch (eBR) { return true; }
}
function fw_bottomFadeAllowed(panelName) {
	var n = '';
	if (panelName !== undefined) {
		n = String(panelName);
	} else {
		try { n = String(window.Name || ''); } catch (eBFN1) { n = ''; }
		if (!n) {
			try {
				var si = window.ScriptInfo;
				if (si && si.Name) n = String(si.Name);
			} catch (eBFN2) {   }
		}
	}
	n = n.replace(/\s+/g, '').toLowerCase();
	if (n === 'playlistfilter1' || n === 'playlistfilter2' || n === 'playlistfilter3') return false;
	try {
		if (typeof globalProperties !== 'undefined' && globalProperties && globalProperties.bottomFade === false) return false;
	} catch (eBFEn) {   }
	return true;
}
var EOLE_BOTTOM_FADE_HEIGHT = 39;
function fw_bottomFadeHeight() {
	var h = EOLE_BOTTOM_FADE_HEIGHT;
	try {
		if (typeof eolePx === 'function') {
			var scaledH = eolePx(h);
			if (typeof scaledH === 'number' && scaledH > 0) h = scaledH;
		}
	} catch (eBFH) {   }
	return h;
}
function fw_bottomFadeBottomColor(isDark) {
	return GetGrey(0, isDark ? 70 : 10);
}
function fw_bottomFadeApplyColors(colorsObj, isDark) {
	if (!colorsObj) return;
	colorsObj.fading_bottom_height = fw_bottomFadeHeight();
	colorsObj.grad_bottom_1 = fw_bottomFadeBottomColor(!!isDark);
	colorsObj.grad_bottom_2 = GetGrey(0, 0);
}
function fw_bottomFadeDraw(gr, w, h, colorsObj, yOffset) {
	if (!fw_bottomFadeAllowed()) return;
	var c = colorsObj;
	if (!c) {
		try { if (typeof colors !== 'undefined') c = colors; } catch (eBFCol) { c = null; }
	}
	var fadeH = (c && c.fading_bottom_height) ? c.fading_bottom_height : fw_bottomFadeHeight();
	if (fadeH > h) fadeH = h;
	if (!(fadeH > 0)) return;
	var top = (c && c.grad_bottom_2 !== undefined) ? c.grad_bottom_2 : 0x00000000;
	var bottom = (c && c.grad_bottom_1 !== undefined) ? c.grad_bottom_1 : fw_bottomFadeBottomColor(false);
	try { gr.FillGradRect(0, h - fadeH + (yOffset || 0), w, fadeH, 90, top, bottom, 1); } catch (eBFDraw) {   }
}
var cScrollBar = {
    enabled: window.GetProperty("显示·显示滚动条", true),
    visible: true,
    themed: false,
    defaultWidth: 10,
	width: 10,
	normalWidth: 4,
	hoverWidth: 6,
	activeWidth: 20,
	minHeight: 60,
	downWidth: 6,
	marginTop: 3,
	marginBottom: 3,
	ButtonType: {cursor: 0, up: 1, down: 2},
    defaultMinCursorHeight: 40,
    minCursorHeight: 40,
    maxCursorHeight: 1000000,
    timerID: false,
	timerCounter: -1
};

function fw_scrollbarScale(k) {
    var s = Number(k);
    return (isFinite(s) && s > 0) ? s : 1;
}
function fw_scrollbarNormalWidth(k) {
    return Math.max(1, Math.round((cScrollBar.normalWidth - 2) * fw_scrollbarScale(k)));
}
function fw_scrollbarHoverWidth(k) {
    var s = fw_scrollbarScale(k);
    var n = fw_scrollbarNormalWidth(s);
    return Math.max(n + 2, Math.round(cScrollBar.hoverWidth * s));
}
function fw_scrollbarDownWidth(k) {
    var s = fw_scrollbarScale(k);
    var n = fw_scrollbarNormalWidth(s);
    return Math.max(n + 2, Math.round(cScrollBar.downWidth * s));
}
function fw_scrollbarThumbTop(k) {
    return Math.round(cScrollBar.marginTop * fw_scrollbarScale(k));
}
function fw_scrollbarThumbHeight(h, k) {
    var s = fw_scrollbarScale(k);
    var mt = Math.round(cScrollBar.marginTop * s);
    var mb = Math.round(cScrollBar.marginBottom * s);
    return Math.max(2, Math.round(h) - mt - mb);
}
function fw_scrollbarDrawThumb(gr, x, y, w, h, color) {
    if (!gr || !(w > 0) || !(h > 0)) return;
    x = Math.round(x);
    y = Math.round(y);
    w = Math.max(1, Math.round(w));
    h = Math.max(1, Math.round(h));
    try { gr.FillSolidRect(x, y, w, h, color); } catch (eSBR) {   }
}

oScrollbar = function(parentObjectName, noText) {
    this.parentObjName = parentObjectName;
    this.noTextFn = (typeof noText === 'function') ? noText : null;
	this.isVisible=false;
	this.cursorHeight=0;
    this.buttons = Array(null, null, null);
    this.draw = function(gr, x, y) {

        this.buttons[cScrollBar.ButtonType.cursor].draw(gr, this.x, this.cursorPos, 255);
    }
	this.get_h_tot = function(){
		if(g_showlist.idx>-1) {
			if((window.Height-brw.headerBarHeight)%brw.rowHeight<colors.fading_bottom_height*0.50){
				return brw.rowHeight*brw.rowsCount + g_showlist.h - g_showlist.h%brw.rowHeight + brw.rowHeight;
			} else {
				if(g_showlist.h%brw.rowHeight<20)
					return brw.rowHeight*brw.rowsCount + g_showlist.h - g_showlist.h%brw.rowHeight;
				else
					return brw.rowHeight*brw.rowsCount + g_showlist.h
			}
		} else {
			if((window.Height-brw.headerBarHeight)%brw.rowHeight<colors.fading_bottom_height*0.60){
				return brw.rowHeight*brw.rowsCount + brw.rowHeight;
			} else {
				return brw.rowHeight*brw.rowsCount;
			}
		}
	}
	this.get_h_vis = function(){
		return brw.totalRowsVis*brw.rowHeight;
	}
	this.check_scroll = function(scroll_to_check){
		h_vis = this.get_h_vis();
		h_tot = this.get_h_tot();

		if(scroll_to_check!=0 && scroll_to_check > h_tot - h_vis) {
			scroll_to_check = h_tot - h_vis;
		}
		if(scroll_to_check < 0) scroll_to_check =  0;
		return scroll_to_check;
	}
	this.setCursor = function(h_vis, h_tot, offset) {
		if(!ww || !wh || wh < 100) {
			return true;
		}

		h_vis = this.get_h_vis();
		h_tot = this.get_h_tot();

		if((h_tot > h_vis) && this.w > 2) {
			this.isVisible=true;
			this.cursorWidth = this.w;
			this.cursorWidthNormal = this.wnormal;
			prevCursorHeight = this.cursorHeight
			this.cursorHeight = Math.round((h_vis / h_tot) * this.area_h);
			if(this.cursorHeight < cScrollBar.minHeight) this.cursorHeight = cScrollBar.minHeight;
			var ratio = offset / (h_tot - h_vis);
			this.cursorPos = this.area_y + Math.round((this.area_h - this.cursorHeight) * ratio);
			if (typeof this.buttons[0] === 'undefined' || this.buttons[0] == null || prevCursorHeight!=this.cursorHeight) {
				this.setCursorButton();
			}
		} else if(brw.finishLoading) {
			this.isVisible=false;
			scroll = 0;
		}
	}
	this.cursor_total_height = function() {
		try{
			if(g_showlist.idx>-1){
				if((window.Height-brw.headerBarHeight)%brw.rowHeight+g_showlist.h<colors.fading_bottom_height*0.66) {
					return g_showlist.h + (brw.headerBarHeight)-(brw.headerBarHeight)%brw.rowHeight - g_showlist.h%brw.rowHeight + brw.rowHeight;
				} else {
					return g_showlist.h + (brw.headerBarHeight)-(brw.headerBarHeight)%brw.rowHeight
				}
			} else {
				if((window.Height-brw.headerBarHeight)%brw.rowHeight<colors.fading_bottom_height*0.66){
					return (brw.headerBarHeight)-(brw.headerBarHeight)%brw.rowHeight+brw.rowHeight;
				} else {
					return (brw.headerBarHeight)-(brw.headerBarHeight)%brw.rowHeight;
				}
			}
		} catch (e) {   }
	}

    this.setCursorButton = function() {
        var nW = fw_scrollbarNormalWidth(1);
        var hW = fw_scrollbarHoverWidth(1);
        var dW = fw_scrollbarDownWidth(1);
        var thumbTop = fw_scrollbarThumbTop(1);
        var thumbH = fw_scrollbarThumbHeight(this.cursorHeight + 2, 1);

        this.cursorImage_normal = gdi.CreateImage(this.cursorWidth, this.cursorHeight+2);
        var gb = this.cursorImage_normal.GetGraphics();
        fw_scrollbarDrawThumb(gb, this.cursorWidth - cScrollBar.normalWidth, thumbTop, nW, thumbH, colors.scrollbar_normal_cursor);
        this.cursorImage_normal.ReleaseGraphics(gb);

        this.cursorImage_hover = gdi.CreateImage(this.cursorWidth, this.cursorHeight+2);
        gb = this.cursorImage_hover.GetGraphics();
        fw_scrollbarDrawThumb(gb, this.cursorWidth - hW, thumbTop, hW, thumbH, colors.scrollbar_hover_cursor);
        this.cursorImage_hover.ReleaseGraphics(gb);

        this.cursorImage_down = gdi.CreateImage(this.cursorWidth, this.cursorHeight+2);
        gb = this.cursorImage_down.GetGraphics();
        fw_scrollbarDrawThumb(gb, this.cursorWidth - dW, thumbTop, dW, thumbH, colors.scrollbar_down_cursor);
        this.cursorImage_down.ReleaseGraphics(gb);

        this.buttons[cScrollBar.ButtonType.cursor] = new button(this.cursorImage_normal, this.cursorImage_hover, this.cursorImage_down,"scrollbarcursor");
    }

    this.setButtons = function() {
        this.upImage_normal = gdi.CreateImage(this.w, this.w);
        var gb = this.upImage_normal.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, 10, mid_x - 1, 05, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, 06, mid_x + 2, 10, 2.0, colors.scrollbar_normal_cursor);

        this.upImage_normal.ReleaseGraphics(gb);

        this.upImage_hover = gdi.CreateImage(this.w, this.w);
        gb = this.upImage_hover.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, 10, mid_x - 1, 05, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, 06, mid_x + 2, 10, 2.0, colors.scrollbar_normal_cursor);

        this.upImage_hover.ReleaseGraphics(gb);

        this.upImage_down = gdi.CreateImage(this.w, this.w);
        gb = this.upImage_down.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, 10, mid_x - 1, 05, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, 06, mid_x + 2, 10, 2.0, colors.scrollbar_normal_cursor);

        this.upImage_down.ReleaseGraphics(gb);

        this.downImage_normal = gdi.CreateImage(this.w, this.w);
        gb = this.downImage_normal.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, this.w - 11, mid_x - 1, this.w - 06, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, this.w - 07, mid_x + 2, this.w - 11, 2.0, colors.scrollbar_normal_cursor);

        this.downImage_normal.ReleaseGraphics(gb);

        this.downImage_hover = gdi.CreateImage(this.w, this.w);
        gb = this.downImage_hover.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, this.w - 11, mid_x - 1, this.w - 06, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, this.w - 07, mid_x + 2, this.w - 11, 2.0, colors.scrollbar_normal_cursor);

        this.downImage_hover.ReleaseGraphics(gb);

        this.downImage_down = gdi.CreateImage(this.w, this.w);
        gb = this.downImage_down.GetGraphics();
		gb.SetSmoothingMode(2);
		var mid_x = Math.round(this.w / 2);
		gb.DrawLine(mid_x - 5, this.w - 11, mid_x - 1, this.w - 06, 2.0, colors.scrollbar_normal_cursor);
		gb.DrawLine(mid_x - 1, this.w - 07, mid_x + 2, this.w - 11, 2.0, colors.scrollbar_normal_cursor);

        this.downImage_down.ReleaseGraphics(gb);

        for(i = 1; i < this.buttons.length; i++) {
            switch(i) {
            case cScrollBar.ButtonType.cursor:
                this.buttons[cScrollBar.ButtonType.cursor] = new button(this.cursorImage_normal, this.cursorImage_hover, this.cursorImage_down,"scrollbarcursor");
                break;
            case cScrollBar.ButtonType.up:
                this.buttons[cScrollBar.ButtonType.up] = new button(this.upImage_normal, this.upImage_hover, this.upImage_down,"scrollbarup");
                break;
            case cScrollBar.ButtonType.down:
                this.buttons[cScrollBar.ButtonType.down] = new button(this.downImage_normal, this.downImage_hover, this.downImage_down,"scrollbardown");
                break;
            };
        };
    };

    this.setSize = function(x, y, whover, h, wnormal) {
		this.x = x;
		this.y = y + (brw.headerBarHeight - ((this.noTextFn && this.noTextFn()) ? 0 : g_headerbar.white_space));
		this.w = cScrollBar.activeWidth;
		this.wnormal = wnormal;
		this.h = h - (brw.headerBarHeight - ((this.noTextFn && this.noTextFn()) ? 0 : g_headerbar.white_space));
		this.area_y = this.y;
		this.area_h = this.h;
        this.setButtons();
    }

	this.setOffsetFromCursorPos = function() {
        var ratio = (this.cursorPos - this.area_y) / (this.area_h - this.cursorHeight);
        var newOffset = Math.round(((brw.rowsCount +  Math.round(g_showlist.delta)) - brw.totalRowsVis) * ratio);
        return newOffset;
    }

    this.cursorCheck = function(event, x, y) {

        this.ishover = (x >= this.x && x <= this.x + this.w && y >= this.cursorPos && y <= (this.cursorPos + this.cursorHeight));

		if(!this.buttons[0]) return;

        switch(event) {
        case "down":
			this.buttons[0].checkstate(event, x, y);
            if(this.ishover) {
                this.cursorClickX = x;
                this.cursorClickY = y;
                this.cursorDrag = true;
                this.cursorDragDelta = y - this.cursorPos;
				this.cursorPrevY = y;
            }
            break;
        case "up":
			this.buttons[0].checkstate(event, x, y);
            if(this.cursorDrag) {
				if(this.parentObjName != "brw") {
					if(g_showlist.y<0 && g_showlist.idx>-1) {
						if(((scroll-g_showlist.h)%brw.rowHeight)/brw.rowHeight<0.5)
							scroll = scroll - (scroll-g_showlist.h)%brw.rowHeight;
						else
							scroll = scroll + (brw.rowHeight-(scroll-g_showlist.h)%brw.rowHeight);
					}
					else  {
						if((scroll%brw.rowHeight)/brw.rowHeight<0.5)
							scroll = scroll - scroll%brw.rowHeight;
						else scroll = scroll + (brw.rowHeight-scroll%brw.rowHeight);
					}
				}
				this.repaint();
            }
            this.cursorClickX = 0;
            this.cursorClickY = 0;
			this.cursorPrevY = 0;
			this.cursorDragDelta = 0;
            this.cursorDrag = false;
            break;
        case "move":

			this.buttons[0].checkstate(event, x, y);

            if(this.cursorDrag) {
				scroll += (y - this.cursorPrevY)*((brw.rowsCount/brw.totalRowsVis<1)?1:brw.rowsCount/brw.totalRowsVis);
				scroll = g_scrollbar.check_scroll(scroll);
				this.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount, this.parentObjName == "brw" ? scroll : scroll_);
				this.cursorPrevY = y
            }
            break;
		case "leave":
			this.buttons[0].checkstate(event, x, y);
			break;
		default:
        }
    }

	this.check = function(event, x, y) {
		this.hover = (x >= this.x && x <= this.x + this.w && y > this.area_y && y < this.area_y + this.area_h);

		this.cursorCheck(event, x, y);

		var totalButtonToCheck = 1;
		for(var i = 1; i < totalButtonToCheck; i++) {
			switch(event) {
				case "dblclk":
					switch(i) {
						case 1:
							if(this.buttons[i].checkstate(event, x, y) == ButtonStates.hover) {
								brw.buttonclicked = true;
								this.buttons[i].checkstate("down", x, y);
                                on_mouse_wheel(1);
							}
							break;
						case 2:
							if(this.buttons[i].checkstate(event, x, y) == ButtonStates.hover) {
								brw.buttonclicked = true;
								this.buttons[i].checkstate("down", x, y);
                                on_mouse_wheel(-1);
							}
							break;
					}
					break;
				case "down":
					switch(i) {
						case 1:
							if(this.buttons[i].checkstate(event, x, y) == ButtonStates.down) {
								brw.buttonclicked = true;
                                on_mouse_wheel(1);

							}
							break;
						case 2:
							if(this.buttons[i].checkstate(event, x, y) == ButtonStates.down) {
								brw.buttonclicked = true;
                                on_mouse_wheel(-1);

							}
							break;
					}
					break;
				case "up":
					this.buttons[i].checkstate(event, x, y);
					break;
				default:
					this.buttons[i].checkstate(event, x, y);
			}
		}
	}

    this.repaint = function() {
		eval(this.parentObjName+".repaint()");
    }
}

var WindowState = {
    Normal: 0,
    Minimized: 1,
    Maximized: 2
}

var g_drop_effect = {
    none: 0,
    copy: 1,
    move: 2,
    link: 4,
    scroll: 0x80000000
};

var oCursor = function () {
	this.x = -10;
	this.y = -10;
	this.first_x = -10;
	this.first_y = -10;
	this.active_zone = "";
	this.timer = false;
	this.cursor = IDC_ARROW;
    this.onMouse = function (state, x, y, m) {
		switch(state){
			case 'lbtn_down':
				this.down_x = x;
				this.down_y = y;
			break;
			case 'lbtn_up':
				this.up_x = x;
				this.up_y = y;
			break;
			case 'dble_click':
				this.down_x = x;
				this.down_y = y;
			break;
			case 'move':
				if(this.x==-10) this.first_x = x;
				if(this.y==-10) this.first_y = y;
				this.x = x;
				this.y = y;
			break;
			case 'leave':
				this.x = -10;
				this.y = -10;
				this.first_x = -10;
				this.first_y = -10;
				this.active_zone = "";
				this.cursor = IDC_ARROW;
			break;
		}
    }
	this.setCursor = function(cursor_code,active_zone,numberOfTry){
		var active_zone = typeof active_zone !== 'undefined' ? active_zone : "";
		var numberOfTry = typeof numberOfTry !== 'undefined' ? numberOfTry : 1;

		if(window.Name!='ArtistBio' && (this.x<0 || this.y<0 || this.x>ww || this.y>wh))
			return;

		this.cursor = cursor_code;
		this.active_zone = active_zone;
		if(numberOfTry>1 && !this.timer){
			this.timerExecution = 0;
			this.timer = setInterval(function(numberOfTry, cursor_code) {
				g_cursor.timerExecution++;
				window.SetCursor(g_cursor.cursor);
				if(g_cursor.timerExecution >= numberOfTry) {
					window.ClearInterval(g_cursor.timer);
					g_cursor.timer = false;
				};
			}, 2, numberOfTry, cursor_code);
		} else {
			window.SetCursor(cursor_code);
		}
	}
	this.getCursor = function(){
		return this.cursor;
	}
	this.getActiveZone = function(){
		return this.active_zone;
	}
}
function get_windows_version() {
    let version = '';
	var WshShell = new ActiveXObject("WScript.Shell");
    try {
        version = (WshShell.RegRead('HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\CurrentMajorVersionNumber')).toString();
        version += '.';
        version += (WshShell.RegRead('HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\CurrentMinorVersionNumber')).toString();

        return version;
    }
    catch (e) {
    }

    try {
        version = WshShell.RegRead('HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\CurrentVersion');

        return version;
    }
    catch (e) {
    }

    return '6.1';
}
function htmlCode(directory,filename) {
    let htmlCode = utils.ReadTextFile(directory+"\\"+filename);

    let cssPath = directory;
    if ( get_windows_version() === '6.1' ) {
        cssPath += "\\styles7.css";
    }
    else {
        cssPath += "\\styles10.css";
    }
    htmlCode = htmlCode.replace(/href="styles10.css"/i, `href="${cssPath}"`);
    return htmlCode;
};
function HtmlMsg(msg_title, msg_content, btn_label){
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","MsgBox.html"), {
		data: [msg_title, msg_content, btn_label, null],
	});
}
function HtmlDialog(msg_title, msg_content, btn_yes_label, btn_no_label, confirm_callback){
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","ConfirmDialog.html"), {
		data: [msg_title, msg_content, btn_yes_label, btn_no_label, confirm_callback],
	});
}
function chooseMemorySettings(title, top_msg, bottom_msg, dialog_name, inter_text){
	function ok_callback(status, mem_solicitation, covercache_max_width) {
		panels_reload = false;
		if(status!="cancel"){
			if(covercache_max_width!=globalProperties.coverCacheWidthMax){
				setCoverCacheMaxWidthGlobally(Number(covercache_max_width));
				panels_reload = true;
				globalProperties.deleteDiskCache = true;
				delete_full_cache();
			}
			if(mem_solicitation>=0 && mem_solicitation<=3 && mem_solicitation!=globalProperties.mem_solicitation && status!="cancel") {
				setMemoryUsageGlobally(Number(mem_solicitation));
			}
			if(panels_reload){
				fw_notify("WSH_panels_reload",true);
				fw_notify("eole_layout", true);
			}
		}
	}
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html",dialog_name+".html"), {
		data: [title, top_msg, '取消', ok_callback,'0 - 最小占用##1 - 已加载封面保留在内存##2 - 启动时加载所有封面##3 - 启动时加载所有封面及艺术家缩略图',globalProperties.mem_solicitation,bottom_msg,globalProperties.coverCacheWidthMax,inter_text],
	});
}

function customFilterGrouping(title, top_msg, bottom_msg, input_default_values, input_labels){
	function ok_callback(status, input_values) {
		if(status!="cancel"){
			var input_values = input_values.split('##');
			var refresh_filters = false;
			switch(properties.tagMode) {
				case 1:
					if (!(typeof input_values[0] == 'undefined' || g_tagswitcherbar.items_txt[1]==input_values[0])) {
						properties.album_customGroup_label = input_values[0].substring(0, 20);
						window.SetProperty("显示·专辑自定义分组名称", properties.album_customGroup_label);
						fw_notify("album_customGroup_label",properties.album_customGroup_label);
						refresh_filters = true;
					}
					if (!(typeof input_values[1] == 'undefined' || properties.tf_groupkey_album==input_values[1])) {
						if(input_values[1] == "") properties.tf_groupkey_album = properties.tf_groupkey_album_default;
						else properties.tf_groupkey_album = input_values[1];
						window.SetProperty("属性·专辑格式", properties.tf_groupkey_album);
						refresh_filters = true;
					}
					if (!(typeof input_values[2] == 'undefined' || properties.tf_sort_album==input_values[2])) {
						properties.tf_sort_album = input_values[2];
						window.SetProperty("排序·专辑格式", properties.tf_sort_album);
						refresh_filters = true;
					}					
				break;
				case 2:
					if (!(typeof input_values[0] == 'undefined' || g_tagswitcherbar.items_txt[2]==input_values[0])) {
						properties.artist_customGroup_label = input_values[0].substring(0, 20);
						window.SetProperty("显示·艺术家自定义分组名称", properties.artist_customGroup_label);
						fw_notify("artist_customGroup_label",properties.artist_customGroup_label);
						refresh_filters = true;
					}
					if (!(typeof input_values[1] == 'undefined' || properties.tf_groupkey_artist==input_values[1])) {
						if(input_values[1] == "") properties.tf_groupkey_artist = properties.tf_groupkey_artist_default;
						else properties.tf_groupkey_artist = input_values[1];
						window.SetProperty("属性·艺术家格式", properties.tf_groupkey_artist);
						refresh_filters = true;
					}
					if (!(typeof input_values[2] == 'undefined' || properties.tf_sort_artist==input_values[2])) {
						properties.tf_sort_artist = input_values[2];
						window.SetProperty("排序·艺术家格式", properties.tf_sort_artist);
						refresh_filters = true;
					}					
				break;
				case 3:
					if (!(typeof input_values[0] == 'undefined' || g_tagswitcherbar.items_txt[3]==input_values[0])) {
						properties.genre_customGroup_label = input_values[0].substring(0, 20);
						window.SetProperty("显示·流派自定义分组名称", properties.genre_customGroup_label);
						fw_notify("genre_customGroup_label",properties.genre_customGroup_label);
						refresh_filters = true;
					}
					if (!(typeof input_values[1] == 'undefined' || properties.tf_groupkey_genre==input_values[1])) {
						if(input_values[1] == "") properties.tf_groupkey_genre = properties.tf_groupkey_genre_default;
						else properties.tf_groupkey_genre = input_values[1];
						window.SetProperty("属性·流派格式", properties.tf_groupkey_genre);
						refresh_filters = true;
					}
					if (!(typeof input_values[2] == 'undefined' || properties.tf_sort_genre==input_values[2])) {
						properties.tf_sort_genre = input_values[2];
						window.SetProperty("排序·流派格式", properties.tf_sort_genre);
						refresh_filters = true;
					}
				break;
			}
			if(refresh_filters){
				switch(properties.tagMode) {
					case 2: properties.albumArtId = 4; break;
					case 3: properties.albumArtId = 5; break;
					default: properties.albumArtId = 0; break;
				}
				g_tagswitcherbar.on_init();
				g_filterbox.reset_layout();
				brw.populate(true,1);
			}
		}
	}
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","InputDialog.html"), {
		data: [title, top_msg, '取消', ok_callback,bottom_msg,input_default_values,input_labels],
	});
}
function customGraphicBrowserGrouping(title, top_msg, bottom_msg, input_default_values, input_labels){
	function ok_callback(status, input_values) {
		if(status!="cancel"){
			var input_values = input_values.split('##');
			if (!(input_values[0] == "" || typeof input_values[0] == 'undefined' || properties.TFgrouping==input_values[0]+" ^^ "+input_values[1])) {						
				properties.TFgrouping = input_values[0]+" ^^ "+input_values[1];
				TF.grouping = fb.TitleFormat(properties.TFgrouping);
				window.SetProperty("主面板·媒体库分组标题格式", properties.TFgrouping);
				g_showlist.close();
				brw.populate(5,false);
			}
		}
	}
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","InputDialog.html"), {
		data: [title, top_msg, '取消', ok_callback,bottom_msg,input_default_values,input_labels],
	});
}
function customNowPlayingInfos(title, top_msg, bottom_msg, input_default_values, input_labels){
	function ok_callback(status, input_values) {
		if(status!="cancel"){
			var input_values = input_values.split('##');
			if (!(properties.customInfos==input_values[0]+" ^^ "+input_values[1])) {
				if((input_values[0] == "" || typeof input_values[0] == 'undefined') && (input_values[1] == "" || typeof input_values[1] == 'undefined')) properties.customInfos = "";				
				else properties.customInfos = input_values[0]+" ^^ "+input_values[1];
				setCustominfos();
				window.SetProperty("显示·信息格式化", properties.customInfos);
				g_infos.getTrackInfos();
			}
		}
	}
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","InputDialog.html"), {
		data: [title, top_msg, '取消', ok_callback,bottom_msg,input_default_values,input_labels],
	});
}
function customTracklistDetails(title, top_msg, bottom_msg, input_default_values, input_labels){
	function ok_callback(status, input_values) {
		if(status!="cancel"){
			var input_values = input_values.split('##');
			if (!(typeof input_values[0] == 'undefined' || properties.show2linesCustomTag==input_values[0])) {
				properties.show2linesCustomTag = input_values[0];
				window.SetProperty("曲目列表·两行曲目信息(自定义标签)", properties.show2linesCustomTag);
			}
		}
	}
	utils.ShowHtmlDialog(window.ID, htmlCode(skin_global_path+"\\html","InputDialog.html"), {
		data: [title, top_msg, '取消', ok_callback,bottom_msg,input_default_values,input_labels],
	});
}

var colors = {};
var darkcolors = {};

var _list_clip_state = false;

function rowHeightForSnap() {
    try {
        if (typeof brw !== 'undefined' && brw && brw.rowHeight > 0) return brw.rowHeight;
    } catch (e) {   }
    try {
        if (properties.rowHeight > 0) return properties.rowHeight;
    } catch (e2) {   }
    return 0;
}

function snapScrollToRow(v, rowHeight) {
    var rh = rowHeight;
    if (!(rh > 0)) rh = rowHeightForSnap();
    if (!(rh > 0) || !isFinite(v)) return v;
    return Math.round(v / rh) * rh;
}

function stepScrollToRow(cur, target, rowHeight, smoothness) {
    var rh = rowHeight;
    if (!(rh > 0)) rh = rowHeightForSnap();
    if (!(rh > 0) || !isFinite(cur) || !isFinite(target)) return target;
    if (target == cur) return target;
    var sm = (smoothness > 1 ? smoothness : 1);
    var next = Math.round((cur + (target - cur) / sm) / rh) * rh;
    if (next == cur) next = cur + (target > cur ? rh : -rh);
    if ((target > cur && next >= target) || (target < cur && next <= target)) next = target;
    return next;
}

function clipListArea(gr, top) {
    _list_clip_state = false;
    if (!(top > 0)) return;
    try {
        gr.PushClip(0, top, Math.max(1, ww), Math.max(1, wh - top));
        _list_clip_state = true;
    } catch (e) {
        _list_clip_state = false;
    }
}

function unclipListArea(gr) {
    if (!_list_clip_state) return;
    try { gr.PopClip(); } catch (e) {   }
    _list_clip_state = false;
}

function darkBroadcast(area, val) {
	var s = String(area) + '|' + (val ? 1 : 0);
	try { fw_notify('eole_theme_dark', s); } catch (eB1) {   }
	try { if (typeof fw_onBusMessage === 'function') fw_onBusMessage('eole_theme_dark', s); } catch (eB2) {   }
}
function get_colors_global(forceDark){
	darkcolors.normal_txt = GetGrey(200);
	var isDarkLayout = (typeof forceDark === 'boolean') ? forceDark : (properties.darklayout || properties.stick2darklayout);
	if(isDarkLayout){
		colors.normal_bg = GetGrey(30);
		if(globalProperties.colorsMainPanel==0 || globalProperties.colorsMainPanel==1){
			colors.lightgrey_bg = GetGrey(30);
			colors.alternate_row = GetGrey(0,30);
			colors.selected_item_bg = GetGrey(255,0);
			colors.selected_item_line = GetGrey(255,35);
			colors.selected_item_line_off = GetGrey(255,0);
			colors.track_gradient_size = 20;
			colors.padding_gradient = 10;
		} else if(globalProperties.colorsMainPanel==2){
			colors.lightgrey_bg = GetGrey(27);
			colors.alternate_row = GetGrey(0,30);
			colors.selected_item_bg = GetGrey(255,15);
			colors.selected_item_line = GetGrey(255,18);
			colors.selected_item_line_off = GetGrey(255,0);
			colors.track_gradient_size = 0;
			colors.padding_gradient = 0;
		}

		colors.normal_txt = darkcolors.normal_txt;
		colors.faded_txt = GetGrey(165);
		colors.superfaded_txt = GetGrey(105);
		colors.full_txt = GetGrey(255);

		colors.selected_bg = RGBA(015,177,255,160);
		colors.highlight = RGB(255,175,050);

		colors.headerbar_bg = RGBA(0, 0, 0, 0);
		colors.headerbar_line = GetGrey(255,38);

		colors.scrollbar_normal_cursor = GetGrey(255,60);
		colors.scrollbar_hover_cursor = GetGrey(255,160);
		colors.scrollbar_down_cursor = colors.scrollbar_hover_cursor;
		colors.scrollbar_cursor_outline = GetGrey(0,45);

		colors.pm_overlay = GetGrey(0,200);
		colors.pm_bg = GetGrey(0);
		colors.pm_shadow_on = GetGrey(0,35);
		colors.pm_shadow_off = GetGrey(0,0);
		colors.pm_border = GetGrey(255,55);
		colors.pm_txt = GetGrey(255);
		colors.pm_bg2 = GetGrey(0,120);
		colors.pm_bg3 = GetGrey(0,150);
		colors.pm_bg4 = GetGrey(255,40);
		colors.pm_item_separator_line = GetGrey(255,45);
		colors.pm_item_bg1 = GetGrey(0,130);
		colors.pm_item_bg2 = GetGrey(255,20);
		colors.pm_hover_row_bg = GetGrey(255,40);
		colors.pm_blink = GetGrey(255,15);
		colors.pm_blink_rectline = GetGrey(70);
		colors.pm_scrollbar = GetGrey(240);
		colors.dragimage_border = GetGrey(255,75);
		colors.dragimage_bg = GetGrey(0);
		colors.dragimage_text = GetGrey(255);
		colors.dragimage_gradline1 = GetGrey(255,100);
		colors.dragimage_gradline2 = GetGrey(255,200);
		colors.dragcover_overlay = GetGrey(0,85);
		colors.dragcover_rectline = GetGrey(255,40);

		colors.rating_icon_on = GetGrey(150);
		colors.rating_icon_off = GetGrey(95);
		colors.rating_icon_border = GetGrey(255,0);

		colors.reseticon_down = RGB(255,50,50);
		colors.keyboard_search_bg = GetGrey(0,205);
		colors.keyboard_search_txt = GetGrey(255,245);
		colors.keyboard_search_txtred = RGB(255,80,80);

		colors.sidesline = GetGrey(255,25);
		colors.border = GetGrey(255,50);
		colors.border_dark = GetGrey(0,40);
		colors.border_light = colors.border;
		colors.border_0 = GetGrey(255,50);

		colors.marker_hover_item = GetGrey(255);
		colors.width_marker_hover_item = 2;
		colors.dragdrop_marker_line = GetGrey(255,205);
	} else {
		if(globalProperties.colorsMainPanel==0 || globalProperties.colorsMainPanel==1){
			colors.normal_bg = GetGrey(255);
			colors.lightgrey_bg = GetGrey(255);
			colors.alternate_row = GetGrey(0,3);
			colors.selected_item_bg = GetGrey(0,0);
			colors.selected_item_line = GetGrey(0,37);
			colors.selected_item_line_off = GetGrey(0,0);
			colors.track_gradient_size = 20;
			colors.padding_gradient = 10;
		} else if(globalProperties.colorsMainPanel==2){
			colors.normal_bg = GetGrey(255);
			colors.lightgrey_bg = GetGrey(245);
			colors.alternate_row = GetGrey(0,3);
			colors.selected_item_bg = GetGrey(0,15);
			colors.selected_item_line = GetGrey(0,10);
			colors.track_gradient_size = 0;
			colors.padding_gradient = 0;
		}

		colors.normal_txt = GetGrey(0);
		colors.faded_txt = GetGrey(140);
		colors.superfaded_txt = GetGrey(200);
        colors.full_txt = GetGrey(0);
		colors.selected_bg = RGBA(015,177,255,100);
		colors.highlight = RGB(255,175,050);

		colors.headerbar_bg = RGBA(0, 0, 0, 0);
		colors.headerbar_line = GetGrey(0,36);

		colors.scrollbar_normal_cursor = GetGrey(0,120);
		colors.scrollbar_hover_cursor = GetGrey(0,175);
		colors.scrollbar_down_cursor = colors.scrollbar_hover_cursor;
		colors.scrollbar_cursor_outline = GetGrey(255,35);

		colors.pm_overlay = GetGrey(255,200);
		colors.pm_bg = GetGrey(255);
		colors.pm_shadow_on = GetGrey(0,5);
		colors.pm_shadow_off = GetGrey(0,0);
		colors.pm_border = GetGrey(0,40);
		colors.pm_txt = GetGrey(0);
		colors.pm_bg2 = GetGrey(0,120);
		colors.pm_bg3 = GetGrey(0,150);
		colors.pm_bg4 = GetGrey(255,40);
		colors.pm_item_separator_line = GetGrey(0,20);
		colors.pm_item_bg1 = GetGrey(0,130);
		colors.pm_item_bg2 = GetGrey(255,20);
		colors.pm_hover_row_bg = GetGrey(0,20);
		colors.pm_blink = GetGrey(0,10);
		colors.pm_blink_rectline = GetGrey(211);
		colors.pm_scrollbar = GetGrey(30);
		colors.dragimage_border = GetGrey(0);
		colors.dragimage_bg = GetGrey(0);
		colors.dragimage_text = GetGrey(255);
		colors.dragimage_gradline1 = GetGrey(255,100);
		colors.dragimage_gradline2 = GetGrey(255,200);

		colors.rating_icon_on = GetGrey(100);
		colors.rating_icon_off = GetGrey(175);
		colors.rating_icon_border = GetGrey(0,0);

		colors.dragcover_overlay = GetGrey(0,85);
		colors.dragcover_rectline = GetGrey(0,105);

		colors.reseticon_down = RGB(255,50,50);
		colors.keyboard_search_bg = GetGrey(0,205);
		colors.keyboard_search_txt = GetGrey(255,205);
		colors.keyboard_search_txtred = RGB(255,80,80);

		colors.sidesline = GetGrey(0,37);
		colors.border = GetGrey(0,50);
		colors.border_dark = GetGrey(0,40);
		colors.border_light = GetGrey(255,50);
		colors.border_0 = GetGrey(0,0);

		colors.marker_hover_item = GetGrey(30);
		colors.width_marker_hover_item = 2;
		colors.dragdrop_marker_line = GetGrey(20);
	}
		applyDuiColours();
}
function applyDuiColours() {
	var on = true;
	try {
		var stFw = (typeof fw_sharedState === 'function') ? fw_sharedState(true) : null;
		if (typeof stFw === 'boolean') on = stFw;
		else if (typeof fw_sharedOn === 'function') on = !!fw_sharedOn(true);
	} catch (eO) { on = true; }
	if (on) return;

	var inst = -1;
	try { inst = Number(window.InstanceType); } catch (eI) { inst = -1; }

	var cTxt = null, cBg = null, cHi = null, cSel = null;
	try {
		if (inst === 1) {
			cTxt = window.GetColourDUI(0); cBg = window.GetColourDUI(1);
			cHi  = window.GetColourDUI(2); cSel = window.GetColourDUI(3);
		} else {
			cTxt = window.GetColourCUI(0); cBg = window.GetColourCUI(3);
			cHi  = window.GetColourCUI(2); cSel = window.GetColourCUI(4);
		}
	} catch (eC) { return; }
	if (cBg === null || cBg === undefined) return;

	var bg = (cBg >>> 0) & 0xffffff;
	var fg = (cTxt >>> 0) & 0xffffff;
	var hi = (cHi >>> 0) & 0xffffff;
	var se = (cSel >>> 0) & 0xffffff;

	colors.normal_bg = 0xff000000 | bg;
	colors.lightgrey_bg = blendColors(bg, fg, 0.04);
	colors.alternate_row = blendColors(bg, fg, 0.05);
	colors.selected_item_bg = blendColors(bg, se, 0.18);
	colors.selected_item_line = blendColors(bg, se, 0.38);
	colors.selected_item_line_off = blendColors(bg, fg, 0.06);

	colors.normal_txt = 0xff000000 | fg;
	colors.full_txt = 0xff000000 | fg;
	colors.faded_txt = blendColors(fg, bg, 0.38);
	colors.superfaded_txt = blendColors(fg, bg, 0.62);
	colors.selected_bg = RGBA((se >> 16) & 0xFF, (se >> 8) & 0xFF, se & 0xFF, 150);
	colors.highlight = 0xff000000 | hi;

	colors.headerbar_bg = RGBA(0, 0, 0, 0);
	colors.headerbar_line = blendColors(bg, fg, 0.16);
	colors.sidesline = blendColors(bg, fg, 0.12);
	colors.border = blendColors(bg, fg, 0.22);
	colors.border_dark = blendColors(bg, fg, 0.10);
	colors.border_light = blendColors(bg, fg, 0.30);
	colors.border_0 = blendColors(bg, fg, 0.10);

	colors.scrollbar_normal_cursor = blendColors(bg, fg, 0.42);
	colors.scrollbar_hover_cursor = blendColors(bg, fg, 0.55);
	colors.scrollbar_down_cursor = colors.scrollbar_hover_cursor;
	colors.scrollbar_cursor_outline = blendColors(bg, fg, 0.14);

	colors.pm_overlay = blendColors(bg, fg, 0.10);
	colors.pm_bg = 0xff000000 | bg;
	colors.pm_txt = 0xff000000 | fg;
	colors.pm_border = blendColors(bg, fg, 0.22);
	colors.pm_item_bg1 = blendColors(bg, fg, 0.05);
	colors.pm_item_bg2 = blendColors(bg, fg, 0.03);
	colors.pm_hover_row_bg = blendColors(bg, se, 0.16);
	colors.pm_blink = blendColors(bg, fg, 0.06);
	colors.pm_scrollbar = blendColors(bg, fg, 0.45);

	colors.keyboard_search_bg = blendColors(bg, fg, 0.08);
	colors.keyboard_search_txt = 0xff000000 | fg;
	colors.dragimage_bg = 0xff000000 | bg;
	colors.dragimage_text = 0xff000000 | fg;
	colors.dragimage_border = blendColors(bg, fg, 0.30);
	colors.dragdrop_marker_line = blendColors(bg, se, 0.70);
}
oFileSystObject = function () {
    this.fileObject = new ActiveXObject("Scripting.FileSystemObject");
    this.CreateTextFile = function (path) {
		try {
           return this.fileObject.CreateTextFile(path);
        } catch (e) {
            eoleLog(e)
        }
    };
    this.FileExists = function (path) {
		try {
           return utils.FileExists(path)
        } catch (e) {
			eoleLog(e);
		}
    };
    this.MoveFile = function (target,dest) {
		try {
           return this.fileObject.MoveFile(target,dest);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.DeleteFile = function (path) {
        return this.fileObject.DeleteFile(path);
    };
    this.FolderExists = function (path) {
        try {
           return this.fileObject.FolderExists(path);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.CreateFolder = function (path) {
        try {
           return this.fileObject.CreateFolder(path);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.DeleteFolder = function (path,force) {
        try {
           return this.fileObject.DeleteFolder(path,force);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.GetFolder = function (path) {
        try {
           return this.fileObject.GetFolder(path);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.GetExtensionName = function (path) {
        try {
            return this.fileObject.GetExtensionName(path);
        } catch (e) {
			eoleLog(e);
		}
    };
    this.OpenTextFile = function (path, openMode) {
        try {
           return this.fileObject.OpenTextFile(path, openMode);
        } catch (e) {
			eoleLog(e);
		}
    };
}
g_files = new oFileSystObject();

var EOLE_DEBUG = false;
function eoleLog() {
	if (!EOLE_DEBUG) return;
	try {
		var s = '';
		for (var i = 0; i < arguments.length; i++) {
			var a = arguments[i];
			s += (i ? ' ' : '') + ((typeof a === 'string') ? a : String(a));
		}
		console.log(s);
	} catch (eLog) {   }
}

var data_global_path = ProfilePath + "Eole";
if(!g_files.FolderExists(data_global_path))
g_files.CreateFolder(data_global_path);

var cover_img_cache = data_global_path+"\\"+theme_name+"-img-cache";
if(!g_files.FolderExists(cover_img_cache))
g_files.CreateFolder(cover_img_cache);
var SettingsPath = data_global_path+"\\"+theme_name+"-settings\\";
if (!g_files.FolderExists(SettingsPath))
g_files.CreateFolder(SettingsPath);

var EOLE_STATE_GROUPS = [
	{ name: "shell", file: "shell.cfg", keys: ["MAINPANEL", "LAYOUT", "COMPACTTITLEBAR", "MINICONTROLBAR", "INTERFACESCALING"] },
	{ name: "sidebar_library", file: "sidebar-library.cfg", keys: ["LIBRARYFILTER", "LIBRARYTREE", "FILTERSPANEL", "FILTER1", "FILTER2", "FILTER3", "SIDEBARCOLLAPSED", "SIDEBARWIDEBAR"] },
	{ name: "nowplaying", file: "nowplaying.cfg", keys: ["NOWPLAYINGLIB", "NOWPLAYINGPLAYLIST", "NOWPLAYINGBIO", "NOWPLAYINGLXBOX", "NOWPLAYINGMDROP", "NOWPLAYINGMPV", "NOWPLAYINGTHEME"] },
	{ name: "trackinfos", file: "trackinfos.cfg", keys: ["TRACKINFOSLIB", "TRACKINFOSPLAYLIST", "TRACKINFOSBIO", "TRACKINFOSLXBOX", "TRACKINFOSMDROP", "TRACKINFOSMPV", "TRACKINFOSTHEME", "TRACKINFOSTEXT"] },
	{ name: "darkmode", file: "darkmode.cfg", keys: ["DARKLIB", "DARKPLAYLIST", "DARKBIO", "DARKBIOSTICK", "DARKLXBOX", "DARKMINI"] },
	{ name: "coverpanel", file: "coverpanel.cfg", keys: ["COVERPANELMINI", "COVERPANELBIG"] },
	{ name: "visualization", file: "visualization.cfg", keys: ["MILKDROPVIS", "MILKDROPFPS"] },
	{ name: "lyrics", file: "lyrics-mode.cfg", keys: ["LYRICS"] }
];
var EOLE_STATE_KEY_TO_GROUP = {};
(function () {
	for (var i = 0; i < EOLE_STATE_GROUPS.length; ++i) {
		var keys = EOLE_STATE_GROUPS[i].keys;
		for (var j = 0; j < keys.length; ++j) EOLE_STATE_KEY_TO_GROUP[keys[j]] = EOLE_STATE_GROUPS[i].name;
	}
})();
var g_eoleStateCache = {};
var g_eoleStateDirty = {};

function eoleStateGroupDef(prefix) {
	var name = EOLE_STATE_KEY_TO_GROUP[prefix];
	if (!name) return null;
	for (var i = 0; i < EOLE_STATE_GROUPS.length; ++i) {
		if (EOLE_STATE_GROUPS[i].name === name) return EOLE_STATE_GROUPS[i];
	}
	return null;
}

function eoleStateGroupPath(def) {
	return SettingsPath + def.file;
}

function eoleStateReadJsonFile(path) {
	try {
		if (!utils.FileExists(path)) return {};
		var text = String(utils.ReadTextFile(path) || "").replace(/^\uFEFF/, "");
		if (!text.replace(/\s+/g, "")) return {};
		var data = JSON.parse(text);
		return (data && typeof data === "object") ? data : null;
	} catch (e) { return null; }
}

function eoleStateLegacyFiles(prefix) {
	try { return utils.Glob(SettingsPath + prefix + "_*") || []; }
	catch (e) { return []; }
}

function eoleStateLegacyParse(files) {
	var best;
	for (var i = 0; i < files.length; ++i) {
		var path = String(files[i]);
		var base = path.substring(Math.max(path.lastIndexOf("\\"), path.lastIndexOf("/")) + 1);
		var us = base.lastIndexOf("_");
		if (us <= 0) continue;
		var raw = base.substring(us + 1);
		var num = Number(raw);
		var value = isFinite(num) ? num : raw;
		if (best === undefined || (typeof value === "number" && typeof best.value === "number" && value > best.value)) {
			best = { value: value, path: path };
		}
	}
	return best;
}

function eoleStateDeleteFiles(files) {
	for (var i = 0; i < files.length; ++i) {
		try { if (utils.FileExists(files[i])) g_files.DeleteFile(files[i]); } catch (e) { }
	}
}

function eoleStateLoadGroup(groupName, force) {
	var def = null;
	for (var i = 0; i < EOLE_STATE_GROUPS.length; ++i) {
		if (EOLE_STATE_GROUPS[i].name === groupName) { def = EOLE_STATE_GROUPS[i]; break; }
	}
	if (!def) return null;
	if (!force && g_eoleStateCache[groupName]) return g_eoleStateCache[groupName].data;

	var path = eoleStateGroupPath(def);
	var fileExisted = false;
	try { fileExisted = !!utils.FileExists(path); } catch (eFE) { fileExisted = false; }
	var data = fileExisted ? eoleStateReadJsonFile(path) : {};
	if (!data || typeof data !== "object") {
		if (force && g_eoleStateCache[groupName] && g_eoleStateCache[groupName].data) data = g_eoleStateCache[groupName].data;
		else data = {};
	}
	var prevCache = g_eoleStateCache[groupName];
	if (prevCache && prevCache.data && g_eoleStateDirty[groupName]) {
		for (var pk in prevCache.data) {
			if (Object.prototype.hasOwnProperty.call(prevCache.data, pk)) data[pk] = prevCache.data[pk];
		}
	}

	var removable = [];
	var migrated = false;
	for (var k = 0; k < def.keys.length; ++k) {
		var key = def.keys[k];
		if (data[key] !== undefined && data[key] !== null) continue;
		var files = eoleStateLegacyFiles(key);
		var legacy = eoleStateLegacyParse(files);
		if (legacy && legacy.value !== undefined) {
			data[key] = legacy.value;
			migrated = true;
			removable = removable.concat(files);
		}
	}

	g_eoleStateCache[groupName] = { data: data, path: path, fileExisted: fileExisted };
	var saved = fileExisted;
	if (migrated) {
		try { saved = !!writeCfgAtomic(path, JSON.stringify(data)); } catch (eW) { saved = false; }
		if (saved) g_eoleStateCache[groupName].fileExisted = true;
	}
	if (saved && removable.length) eoleStateDeleteFiles(removable);
	return data;
}

function eoleStateEnsure(prefix, fallback) {
	var def = eoleStateGroupDef(prefix);
	if (!def) return { grouped: false, value: fallback, created: false };
	var data = eoleStateLoadGroup(def.name);
	if (!data || data[prefix] === undefined || data[prefix] === null) {
		if (!data) data = {};
		data[prefix] = fallback;
		g_eoleStateDirty[def.name] = true;
		if (g_eoleStateCache[def.name]) g_eoleStateCache[def.name].dirty = true;
		return { grouped: true, value: fallback, created: true };
	}
	return { grouped: true, value: data[prefix], created: false };
}

function eoleStateFlushDirty() {
	for (var groupName in g_eoleStateDirty) {
		if (!Object.prototype.hasOwnProperty.call(g_eoleStateDirty, groupName) || !g_eoleStateDirty[groupName]) continue;
		var cache = g_eoleStateCache[groupName];
		if (!cache || !cache.data) continue;
		try {
			if (writeCfgAtomic(cache.path, JSON.stringify(cache.data))) {
				g_eoleStateDirty[groupName] = false;
				cache.dirty = false;
				cache.fileExisted = true;
			}
		} catch (eFlush) {   }
	}
}

function eoleStateGet(prefix, fallback) {
	var def = eoleStateGroupDef(prefix);
	if (def) {
		var data = eoleStateLoadGroup(def.name, true);
		if (data && data[prefix] !== undefined && data[prefix] !== null) return data[prefix];
		return fallback;
	}
	var legacy = eoleStateLegacyParse(eoleStateLegacyFiles(prefix));
	return legacy ? legacy.value : fallback;
}

function eoleStateSet(prefix, value) {
	var def = eoleStateGroupDef(prefix);
	if (!def) return false;
	var path = eoleStateGroupPath(def);
	var data = eoleStateReadJsonFile(path);
	if (!data || typeof data !== "object") {
		if (g_eoleStateCache[def.name] && g_eoleStateCache[def.name].data) data = g_eoleStateCache[def.name].data;
		else data = {};
	}
	data[prefix] = value;
	var ok = false;
	try { ok = !!writeCfgAtomic(path, JSON.stringify(data)); } catch (eW) { ok = false; }
	if (ok) {
		g_eoleStateCache[def.name] = { data: data, path: path, fileExisted: true };
		g_eoleStateDirty[def.name] = false;
		try { g_settingIndex = null; } catch (eIdx) { }
		eoleStateDeleteFiles(eoleStateLegacyFiles(prefix));
	}
	return ok;
}

function eoleStateAdopt(prefix, value) {
	var def = eoleStateGroupDef(prefix);
	if (!def) return;
	var data = eoleStateLoadGroup(def.name);
	if (data) data[prefix] = value;
	try { g_settingIndex = null; } catch (eIdx) { }
}

var g_eoleFirstRun = null;
function eoleInstallMarkerPath() {
	return SettingsPath + "installed.cfg";
}

function eoleMarkInstalled() {
	g_eoleFirstRun = false;
	try { writeCfgAtomic(eoleInstallMarkerPath(), JSON.stringify({ installed: true })); }
	catch (eMark) {
		try { utils.WriteTextFile(eoleInstallMarkerPath(), JSON.stringify({ installed: true })); } catch (eMark2) { }
	}
}

function eoleIsFirstRun() {
	if (g_eoleFirstRun !== null) return g_eoleFirstRun;
	try {
		var markerPath = eoleInstallMarkerPath();
		if (utils.FileExists(markerPath)) {
			var marker = eoleStateReadJsonFile(markerPath);
			if (marker && marker.installed === true) {
				g_eoleFirstRun = false;
				return false;
			}
		}
		g_eoleFirstRun = true;
	} catch (eFirstRun) {
		g_eoleFirstRun = false;
	}
	return g_eoleFirstRun;
}

let playing_item_location = false;
function fb_play_from_playing(offset){
	if(offset<0){
		fb.Prev();
	} else {
		if(fb.IsPaused || fb.IsPlaying) fb.Next();
		else fb.Play();
	}
}

var eoleTooltips = [];
function updateEoleTooltipFonts() {
	for (var i = 0; i < eoleTooltips.length; i++) {
		try { eoleTooltips[i].configureFont(); } catch (eTipFont) {   }
	}
}

oTooltip = function (varName) {
	this.tooltip  = window.Tooltip;
	this.tooltip.TrackActivate = true;
	this.fontSize = null;
	this.fontName = '';
	this.configureFont = function () {
		// Biography 共用的全局 tooltip 保留它自己的字体策略。
		if (typeof tooltip !== 'undefined' && tooltip === this.tooltip) return;
		var adj = 0;
		try { adj = Number(globalProperties.fontAdjustement) || 0; } catch (eTipAdj) { adj = 0; }
		var size = Math.max(1, 12 + adj);
		try {
			if (typeof EoleScaling !== 'undefined' && EoleScaling && typeof EoleScaling.scale === 'function') size = Math.max(1, EoleScaling.scale(12) + adj);
		} catch (eTipSz) {   }
		var fontName = 'Microsoft YaHei UI';
		try {
			if (typeof g_fname === 'string' && g_fname) fontName = g_fname;
			else if (typeof tsResolveFontFamily === 'function') fontName = tsResolveFontFamily() || fontName;
		} catch (eTipFam) {   }
		if (size === this.fontSize && fontName === this.fontName) return;
		try {
			if (this.tooltip && typeof this.tooltip.SetFont === 'function') {
				this.tooltip.SetFont(fontName, size, 0);
				this.fontSize = size;
				this.fontName = fontName;
			}
		} catch (eTipSetFont) {   }
	};
	eoleTooltips.push(this);
	this.configureFont();
	this.showTimer = false;
	this.activated = false;
	this.toolTipText = false;
	this.varName = varName;
	this.followMouse = false;
	this.x = -1;
	this.y = -1;
	this.activeZone = '';
	this.setText = function (new_text) {
		this.tooltip.Text = new_text;
	};
	this.getText = function () {
		return this.tooltip.Text;
	}
	this.getActiveZone = function () {
		return this.activeZone;
	}
    this.ActivateDelay = function(new_text, x, y, delay, maxWith, followMouse, activeZone) {
		this.activeZone = activeZone;
		if((!this.showTimer && !this.activated) || new_text!=this.tooltip.Text){
			this.offset_x = x - g_cursor.x;
			this.offset_y = y - g_cursor.y;
			followMouse = typeof followMouse !== 'undefined' ? followMouse : false;
			maxWith = typeof maxWith !== 'undefined' ? maxWith : 0;
			this.showTimer && clearTimeout(this.showTimer);
			this.showTimer = setTimeout(function (activeTooltip) {
				activeTooltip.Activate(new_text, g_cursor.x + activeTooltip.offset_x, g_cursor.y + activeTooltip.offset_y, maxWith, followMouse, activeZone);
				window.ClearInterval(this.showTimer);
				activeTooltip.showTimer = false;
			}, delay, this);
		}
    };
    this.Activate = function(new_text, x, y, maxWith, followMouse, activeZone) {
		maxWith = typeof maxWith !== 'undefined' ? maxWith : 0;
		this.activeZone = activeZone;
		this.followMouse = typeof followMouse !== 'undefined' ? followMouse : false;
		if(x != this.x || y != this.y){
			this.tooltip.TrackActivate = true;
			this.tooltip.TrackPosition(x, y);
		}
		if(this.tooltip.Text != new_text || !this.activated){
			this.offset_x = x - g_cursor.x;
			this.offset_y = y - g_cursor.y;
			if(maxWith>0) this.tooltip.SetMaxWidth(maxWith);
			this.tooltip.Text = new_text;
			this.tooltip.Activate();
			this.activated = true;
		}
		if(x != this.x || y != this.y){
			this.tooltip.TrackActivate = true;
			this.tooltip.TrackPosition(x, y);
		}
		this.x = x;
		this.y = y;
    };
    this.Deactivate = function() {
		this.activeZone = '';
		this.followMouse = false;
		if(this.activated){
			this.tooltip.Deactivate();
			this.activated = false;
			clearTimeout(this.showTimer);
			this.showTimer = false;
		} else if(this.showTimer)	{
			clearTimeout(this.showTimer);
			this.showTimer = false;
		}
		this.x = -1;
		this.y = -1;
    };
    this.onMouse = function (state, x, y, m) {
		switch(state){
			case 'lbtn_down':
			break;
			case 'lbtn_up':
			break;
			case 'dble_click':
			break;
			case 'move':
				if(this.followMouse && (x != this.x || y != this.y)){
					this.tooltip.TrackPosition(x+this.offset_x, y+this.offset_y);
					this.x = x;
					this.y = y;
				}
			break;
			case 'leave':
				this.Deactivate();
			break;
		}
    }
};

oUIHacks = function () {
    this.useNative = (typeof fb !== 'undefined' && typeof fb.Window !== 'undefined');

    this.EnableSizing = function () {};
    this.DisableSizing = function () {};

    this.SetPseudoCaption = function (x, y, w, h) {
        if (!this.useNative) return;
        try { fb.Window.SetPseudoCaption(x, y - 2, w, h, true); }
        catch (e) { eoleLog("Native PseudoCaption Err: " + e); }
    };

    this.getFullscreenState = function () {
        if (this.useNative) { try { return !!fb.Window.Fullscreen; } catch (e) {   } }
        return false;
    };

    this.setFullscreenState = function (v) {
        if (this.useNative) { try { fb.Window.Fullscreen = !!v; } catch (e) {   } }
    };

    this.toggleFullscreen = function () {
        if (this.useNative) { try { fb.Window.Fullscreen = !fb.Window.Fullscreen; } catch (e) {   } }
    };

    this.getMainWindowState = function () {
        if (!this.useNative) return 0;
        if (fb.Window.IsMaximized) return 2;
        if (fb.Window.IsMinimized) return 1;
        return 0;
    };

    this.setMainWindowState = function (v) {
        if (!this.useNative) return;
        if (v === 2) fb.Window.Maximize();
        else if (v === 1) fb.Window.Minimize();
        else fb.Window.Restore();
    };

    this.enableMinSize = function () { try { if (fb.Window) fb.Window.MinSize = true; } catch (e) {   } };
    this.disableMinSize = function () { try { if (fb.Window) fb.Window.MinSize = false; } catch (e) {   } };
    this.setMinWidth = function (v) {
        try {
            if (fb.Window) { fb.Window.MinWidth = Math.round(v); fb.Window.MinSize = true; }
            var st = winCfgRead();
            winCfgNote(st.mini ? { mini_minw: Math.round(v) } : { minw: Math.round(v) });
        } catch (e) {   }
    };
    this.setMinHeight = function (v) {
        try {
            if (fb.Window) { fb.Window.MinHeight = Math.round(v); fb.Window.MinSize = true; }
            var st = winCfgRead();
            winCfgNote(st.mini ? { mini_minh: Math.round(v) } : { minh: Math.round(v) });
        } catch (e) {   }
    };
    this.enableMaxSize = function () { try { if (fb.Window) fb.Window.MaxSize = true; } catch (e) {   } };
    this.disableMaxSize = function () { try { if (fb.Window) fb.Window.MaxSize = false; } catch (e) {   } };
    this.setMaxWidth = function (v) {
        try { if (fb.Window) { fb.Window.MaxWidth = Math.round(v); fb.Window.MaxSize = true; } } catch (e) {   }
    };
    this.setMaxHeight = function (v) {
        try { if (fb.Window) { fb.Window.MaxHeight = Math.round(v); fb.Window.MaxSize = true; } } catch (e) {   }
    };
    this.setAero = function () {}; this.setAeroEffect = function () {};

    this.setFrameStyle = function (v) { 
        if (!this.useNative) return;
        try {
            var want = (v === 3 ? 1 : 0);
            if (fb.Window.FrameStyle !== want) fb.Window.FrameStyle = want;
        } catch (e) {   }
        try { if (typeof g_snapAreaKey !== 'undefined') g_snapAreaKey = null; } catch (e2) {   }
        try { if (typeof SetPseudoCaption === 'function') SetPseudoCaption(); } catch (e3) {   }
    };
};

var g_uihacks = new oUIHacks();

function eoleWinSizeProp(name) {
	try { return Math.round(Number(window.GetProperty(name, 0)) || 0); } catch (eW0) { return 0; }
}
var fw_liveClientW = 0;
var fw_liveClientH = 0;
function fw_clientSize() {
	if (fw_liveClientW > 0 && fw_liveClientH > 0) return { w: fw_liveClientW, h: fw_liveClientH };
	return null;
}
function eoleClientSizeApply(w, h) {
	if (!isWindowOwner()) return;
	if (!chromeAvailable()) return;
	if (typeof w !== 'number') w = eoleWinSizeProp("窗口·宽");
	if (typeof h !== 'number') h = eoleWinSizeProp("窗口·高");
	w = Math.round(Number(w) || 0); h = Math.round(Number(h) || 0);
	if (w <= 0 && h <= 0) return;
	try {
		if (fb.Window.IsMaximized || fb.Window.Fullscreen) return;
	} catch (eW1) { return; }
	try {
		var bw = fb.Window.Width - window.Width;
		var bh = fb.Window.Height - window.Height;
		var nw = w > 0 ? w + bw : fb.Window.Width;
		var nh = h > 0 ? h + bh : fb.Window.Height;
		try {
			if (fb.Window.MinSize) {
				if (fb.Window.MinWidth > 0 && nw < fb.Window.MinWidth) nw = fb.Window.MinWidth;
				if (fb.Window.MinHeight > 0 && nh < fb.Window.MinHeight) nh = fb.Window.MinHeight;
			}
		} catch (eW2) {   }
		if (nw === fb.Window.Width && nh === fb.Window.Height) return;
		fb.Window.Move(fb.Window.X, fb.Window.Y, Math.round(nw), Math.round(nh));
		setTimeout(function () {
			try {
				var dw = Math.round(w) - window.Width, dh = Math.round(h) - window.Height;
				if (dw === 0 && dh === 0) return;
				if (Math.abs(dw) > 4 || Math.abs(dh) > 4) return;
				fb.Window.Move(fb.Window.X, fb.Window.Y, fb.Window.Width + dw, fb.Window.Height + dh);
			} catch (eW4) {   }
		}, 90);
	} catch (eW3) {   }
}
var EOL_PCT_PATH = fb.ProfilePath + 'Eole\\eole-settings\\panelsize.cfg';
var g_eolePct = null;
function eolePctRead() {
	if (g_eolePct) return g_eolePct;
	var d = { l: 20, r: 20, m: 20 };
	try {
		var t = utils.ReadTextFile(EOL_PCT_PATH);
		if (t) {
			var c = JSON.parse(String(t).replace(/^\uFEFF/, ''));
			if (c && typeof c === 'object') {
				if (c.l !== undefined && isFinite(Number(c.l))) d.l = Number(c.l);
				if (c.r !== undefined && isFinite(Number(c.r))) d.r = Number(c.r);
				if (c.m !== undefined && isFinite(Number(c.m))) d.m = Number(c.m);
			}
		}
	} catch (eP0) {   }
	g_eolePct = d;
	return d;
}
function eolePctWrite(d) {
	g_eolePct = d;
	try { utils.WriteTextFile(EOL_PCT_PATH, JSON.stringify({ l: d.l, r: d.r, m: d.m })); } catch (eP1) {   }
	try { fw_notify('eole_panel_pct', [d.l, d.r, d.m]); } catch (eP2) {   }
	try { fw_notify('eole_layout', true); } catch (eP3) {   }
}
function eolePctClamp(v, maxV) {
	var hi = (typeof maxV === 'number' && maxV > 0) ? maxV : 40;
	return Math.max(10, Math.min(hi, Math.round(Number(v) * 10) / 10));
}
function eolePctSide(d, side) { return side === 'l' ? d.l : (side === 'm' ? d.m : d.r); }
function eolePctSetSide(d, side, v) { if (side === 'l') d.l = v; else if (side === 'm') d.m = v; else d.r = v; }
function eolePctMaxOf(side) { return 40; }
function eolePanelPctStep(side, dPx) {
	g_eolePct = null;
	var d = eolePctRead();
	var base = 0;
	try { base = Number(window.Width) || 0; } catch (eS0) { base = 0; }
	if (base <= 0) base = 1000;
	var cur = eolePctSide(d, side);
	if (!(cur > 0)) cur = 20;
	var np = eolePctClamp(cur + dPx / base * 100, eolePctMaxOf(side));
	if (np === cur) return;
	eolePctSetSide(d, side, np);
	eolePctWrite(d);
}
function eolePanelPctAsk(side, title) {
	try {
		g_eolePct = null;
		var d = eolePctRead();
		var cur = eolePctSide(d, side);
		var mx = eolePctMaxOf(side);
		var raw = utils.InputBox(window.ID, '请输入百分比（10 – ' + mx + '）', title || '', String(cur), false);
		if (raw === '' || typeof raw === 'undefined') return;
		var v = Number(String(raw).replace(/[^\d.]/g, ''));
		if (!isFinite(v)) return;
		eolePctSetSide(d, side, eolePctClamp(v, mx));
		eolePctWrite(d);
	} catch (eA0) {   }
}
function eolePanelPctReset(side) {
	g_eolePct = null;
	var d = eolePctRead();
	eolePctSetSide(d, side, 20);
	eolePctWrite(d);
}
function eolePanelWidthPx(side, base) {
	var d = eolePctRead();
	var pct = eolePctSide(d, side);
	if (!(pct > 0)) pct = 20;
	if (base > 0) return Math.max(1, Math.round(base * pct / 100));
	var dflt = side === 'l' ? 180 : (side === 'm' ? 180 : 210);
	try { return eolePx(dflt); } catch (eW0) { return dflt; }
}
var eoleFrameCompTimer = 0;
function eoleFrameStyleWanted() {
	try {
		var st = winCfgRead();
		if (st.frame) return 0;
		return st.hideaccent ? 2 : 1;
	} catch (eFW) { return 2; }
}
function eoleApplyFrameStyleCompensated(want) {
	try {
		if (typeof want !== 'number') want = eoleFrameStyleWanted();
		if (!chromeAvailable()) return;
		if (!isWindowOwner()) {
			if (fb.Window.FrameStyle !== want) fb.Window.FrameStyle = want;
			return;
		}
		if (fb.Window.FrameStyle === want) return;
		var maxd = false, full = false;
		try { maxd = !!fb.Window.IsMaximized; } catch (eM) {   }
		try { full = !!fb.Window.Fullscreen; } catch (eF) {   }
		if (maxd || full) { try { fb.Window.FrameStyle = want; } catch (eS) {   } return; }
		var x1 = fb.Window.X, y1 = fb.Window.Y, w1 = fb.Window.Width, h1 = fb.Window.Height;
		var cw1 = window.Width, ch1 = window.Height;
		fb.Window.FrameStyle = want;
		if (eoleFrameCompTimer) { clearTimeout(eoleFrameCompTimer); eoleFrameCompTimer = 0; }
		var pass = 0;
		var fix = function () {
			eoleFrameCompTimer = 0;
			try {
				var w2 = fb.Window.Width, h2 = fb.Window.Height;
				var cw2 = window.Width, ch2 = window.Height;
				var bx1 = w1 - cw1, by1 = h1 - ch1, bx2 = w2 - cw2, by2 = h2 - ch2;
				if (bx2 !== bx1 || by2 !== by1) {
					fb.Window.Move(Math.round(x1 + (bx1 - bx2) / 2), Math.round(y1 + (by1 - by2) / 2),
						Math.round(cw1 + bx2), Math.round(ch1 + by2));
				}
			} catch (eFix) {   }
			if (++pass < 2) eoleFrameCompTimer = setTimeout(fix, 220);
		};
		eoleFrameCompTimer = setTimeout(fix, 90);
	} catch (eAll) {   }
}function winCfgPath() {
	return fb.ProfilePath + 'Eole\\eole-settings\\windowchrome.cfg';
}
function writeCfgAtomic(path, text) {
	try {
		var tmp = path + '.tmp';
		utils.WriteTextFile(tmp, text);
		var back = String(utils.ReadTextFile(tmp) || '').replace(/^\uFEFF/, '');
		if (back !== String(text)) {
			try { g_files.DeleteFile(tmp); } catch (eD0) {   }
			return false;
		}
		try { if (utils.FileExists(path)) g_files.DeleteFile(path); } catch (eD1) {   }
		g_files.MoveFile(tmp, path);
		return true;
	} catch(eWA) {
		try { eoleLog('[cfg] 原子写入失败: ' + path + ' :: ' + eWA); } catch (eWA2) {   }
		return false;
	}
}
function winCfgDefaults() {
	return {
		frame: false, menu: false, status: false, hideaccent: true,
		minw: 650, minh: 300, mini_minw: 150, mini_minh: 150, mini: 0
	};
}
function winCfgRead() {
	var st = winCfgDefaults();
	try {
		var t = utils.ReadTextFile(winCfgPath());
		if (t) {
			var c = JSON.parse(String(t).replace(/^\uFEFF/, ""));
			if (c && typeof c === 'object') {
				if (typeof c.frame === 'boolean') st.frame = c.frame;
				if (typeof c.menu === 'boolean') st.menu = c.menu;
				if (typeof c.status === 'boolean') st.status = c.status;
				if (typeof c.hideaccent === 'boolean') st.hideaccent = c.hideaccent;
				if (typeof c.minw === 'number' && c.minw > 0) st.minw = Math.round(c.minw);
				if (typeof c.minh === 'number' && c.minh > 0) st.minh = Math.round(c.minh);
				if (typeof c.mini_minw === 'number' && c.mini_minw > 0) st.mini_minw = Math.round(c.mini_minw);
				if (typeof c.mini_minh === 'number' && c.mini_minh > 0) st.mini_minh = Math.round(c.mini_minh);
				if (typeof c.mini === 'number') st.mini = c.mini ? 1 : 0;
				else if (typeof c.mini === 'boolean') st.mini = c.mini ? 1 : 0;
			}
		}
	} catch (e) {   }
	return st;
}
function winCfgWriteRaw(st) {
	try {
		writeCfgAtomic(winCfgPath(), JSON.stringify({
			frame: !!st.frame, menu: !!st.menu, status: !!st.status, hideaccent: !!st.hideaccent,
			minw: st.minw, minh: st.minh,
			mini_minw: st.mini_minw, mini_minh: st.mini_minh,
			mini: st.mini ? 1 : 0
		}));
	} catch (e) {   }
}
function winCfgNote(patch) {
	try {
		var s = winCfgRead();
		var changed = false;
		for (var k in patch) {
			if (!Object.prototype.hasOwnProperty.call(patch, k)) continue;
			if (s[k] !== patch[k]) { s[k] = patch[k]; changed = true; }
		}
		if (!changed) return;
		winCfgWriteRaw(s);
		winCfgAppliedSig = "";    
	} catch (e) {   }
}
var winCfgAppliedSig = "";
var winCfgRecheck = 0;
function winCfgApply(st, fromRecheck) {
	var s = st || winCfgRead();
	var mini = !!s.mini;
	var eff = {
		frame: !!s.frame,
		menu: mini ? false : !!s.menu,
		status: mini ? false : !!s.status,
		minw: mini ? s.mini_minw : s.minw,
		minh: mini ? s.mini_minh : s.minh
	};
	var hideAccent = !!s.hideaccent;
	var sig = (eff.frame ? 1 : 0) + '|' + (eff.menu ? 1 : 0) + '|' + (eff.status ? 1 : 0) + '|' + (hideAccent ? 1 : 0) +
		'|' + eff.minw + 'x' + eff.minh;
	if (sig === winCfgAppliedSig) return eff;
	winCfgAppliedSig = sig;
	if (!chromeAvailable()) return eff;
	var wantFrame = eff.frame ? 0 : (hideAccent ? 2 : 1);
	try {
		if (isWindowOwner()) eoleApplyFrameStyleCompensated(wantFrame);
		else if (fb.Window.FrameStyle !== wantFrame) fb.Window.FrameStyle = wantFrame;
	} catch (e1) {   }
	try { if (fb.Window.MainMenuHidden !== !eff.menu) fb.Window.MainMenuHidden = !eff.menu; } catch (e2) {   }
	try { if (fb.Window.StatusBarHidden !== !eff.status) fb.Window.StatusBarHidden = !eff.status; } catch (e3) {   }
	try {
		if (fb.Window.MinWidth !== eff.minw) fb.Window.MinWidth = eff.minw;
		if (fb.Window.MinHeight !== eff.minh) fb.Window.MinHeight = eff.minh;
		if (fb.Window.MinSize !== true) fb.Window.MinSize = true;
	} catch (e4) {   }
	if (!winCfgRecheck && !fromRecheck) {
		winCfgRecheck = setTimeout(function () {
			winCfgRecheck = 0;
			try { if (typeof SetPseudoCaption === 'function') SetPseudoCaption(); } catch (e5) {   }
			winCfgAppliedSig = "";
			winCfgApply(winCfgRead(), true);
			try { if (typeof g_snapAreaKey !== 'undefined') g_snapAreaKey = null; } catch (e5a) {   }
			try { window.Repaint(); } catch (e6) {   }
		}, 120);
	}
	return eff;
}
function winCfgSync(mutator) {
	var s = winCfgRead();
	var before = JSON.stringify(s);
	if (typeof mutator === 'function') { try { mutator(s); } catch (em) {   } }
	if (JSON.stringify(s) !== before) winCfgWriteRaw(s);
	winCfgApply(s);
	return s;
}
function isWindowOwner() {
	try { if (String(window.Name || '') === 'Eole layout') return true; } catch (e) {   }
	try { return window.GetPanelCount() > 0; } catch (e2) { return false; }
}

function hideDuiBars() {
	if (window.InstanceType !== 1) return;
	if (!isWindowOwner()) return;
	winCfgApply(winCfgRead());
}

function winCfgEnsureSchema() {
	try {
		var t = utils.ReadTextFile(winCfgPath());
		var ok = false;
		if (t) {
			var c = JSON.parse(String(t).replace(/^\uFEFF/, ""));
			ok = !!(c && typeof c.minw === 'number' && typeof c.mini === 'number' && typeof c.hideaccent === 'boolean');
		}
		if (!ok) winCfgWriteRaw(winCfgRead());
	} catch (e) {   }
}

winCfgEnsureSchema();
hideDuiBars();
window.SetTimeout(hideDuiBars, 300);

function chromeRead() {
	var s = winCfgRead();
	return { frame: !!s.frame, menu: !!s.menu, status: !!s.status, hideaccent: !!s.hideaccent };
}
function chromeApply(st) {
	return winCfgSync(function (s) {
		if (!st) return;
		if (typeof st.frame === 'boolean') s.frame = st.frame;
		if (typeof st.menu === 'boolean') s.menu = st.menu;
		if (typeof st.status === 'boolean') s.status = st.status;
		if (typeof st.hideaccent === 'boolean') s.hideaccent = st.hideaccent;
	});
}
function chromeAvailable() {
	try { return !!(fb && fb.Window); } catch (e) { return false; }
}

function Resizing(panelName, resizing_left,resizing_right, y_min, y_max) {
	this.resizing_left = typeof resizing_left !== 'undefined' ? resizing_left : false;
	this.resizing_right = typeof resizing_right !== 'undefined' ? resizing_right : false;
	this.panelName = typeof panelName !== 'undefined' ? panelName : "unknown";
	this.y_min = typeof y_min !== 'undefined' ? y_min : 0;
	this.y_max = typeof y_max !== 'undefined' ? y_max : 0;
	this.over_resizing_left = false;
	this.over_resizing_right = false;
	this.resizing_left_active = false;
	this.resizing_right_active = false;
	this.resizing_x = 0;
	this.resizing_activate_x = -1;
	this.show_resize_border = false;
	this.enableWindowSizing = function(m){
		g_uihacks.EnableSizing(m);
	}
	this.draw = function(gr){
	}
	this.isResizing = function(){
		return (this.resizing_left_active || this.resizing_right_active);
	}
	this.showResizeBorder = function(){
		return (this.isResizing() || this.show_resize_border);
	}
	this.disableWindowSizing = function(m){
		g_uihacks.DisableSizing(m);
	}
	this.deactivatePanelSizing = function(){
		var wasLeft = this.resizing_left_active;
		var wasRight = this.resizing_right_active;
		this.resizing_left_active = false;
		this.resizing_right_active = false;
		this.over_resizing_left = false;
		this.over_resizing_right = false;
		this.resizing_x = 0;
		this.resizing_activate_x = -1;
		if(wasLeft) fw_notify("resizingleft_"+this.panelName,false);
		if(wasRight) fw_notify("resizingright_"+this.panelName,false);
		if(wasLeft || wasRight) window.Repaint();
		if(g_cursor.getActiveZone()==this.panelName) g_cursor.setCursor(IDC_ARROW,2);
	}
	this.notifyResize = function(event, x, m){
		var edge = this.resizing_right_active ? "right" : "left";
		var name = (this.panelName === "biography" || this.panelName === "lyrics_panel") ? "lyrics_width" :
			((this.panelName === "rightsidebar" || (this.panelName === "graphicbrowser" && edge === "right")) ? "rightplaylist_width" :
			(this.panelName === "playlistmanager" ? "playlistpanel_width" : "libraryfilter_width"));
		fw_notify("side_panel_splitter", [event, name, edge, x, ww, m]);
	}
	this.on_mouse = function(event, x, y, m, resizing){
		var resizing = typeof resizing !== 'undefined' ? resizing : true;
		if (!eoleBorderResizeEnabled()) {
			if (this.isResizing()) {
				this.notifyResize("up", x, m);
				this.deactivatePanelSizing();
				this.enableWindowSizing(m);
			}
			if (g_cursor.getActiveZone() == this.panelName) g_cursor.setCursor(IDC_ARROW, 2);
			return false;
		}
		if(event === "lbtn_up" || (this.isResizing() && event === "move" && typeof m === 'number' && !(m & 1))){
			var active = this.isResizing();
			if(active) this.notifyResize("up", x, m);
			this.deactivatePanelSizing();
			this.enableWindowSizing(m);
			return active;
		}
		if(event === "leave"){
			if(!this.isResizing()) g_cursor.setCursor(IDC_ARROW,3);
			return this.isResizing();
		}
		if(event === "move" && this.isResizing()){
			this.notifyResize("move", x, m);
			if(g_cursor.getCursor()!=IDC_SIZEWE) g_cursor.setCursor(IDC_SIZEWE,this.panelName);
			return true;
		}
		var hit = 10;
		var inside = resizing && y > this.y_min && y < wh - this.y_max;
		this.over_resizing_right = !!(inside && this.resizing_right && x >= ww - hit && x < ww);
		this.over_resizing_left = !!(inside && this.resizing_left && x >= 0 && x < hit);
		if(this.over_resizing_right || this.over_resizing_left) g_cursor.setCursor(IDC_SIZEWE,this.panelName);
		else if(g_cursor.getActiveZone()==this.panelName) g_cursor.setCursor(IDC_ARROW,2);
		if(event === "lbtn_down"){
			var insideDown = resizing && y > this.y_min && y < wh - this.y_max;
			this.over_resizing_right = !!(insideDown && this.resizing_right && x >= ww - hit && x < ww);
			this.over_resizing_left = !!(insideDown && this.resizing_left && x >= 0 && x < hit);
			this.resizing_right_active = this.over_resizing_right;
			this.resizing_left_active = this.over_resizing_left;
			if(this.isResizing()){
				this.notifyResize("down", x, m);
				fw_notify((this.resizing_right_active ? "resizingright_" : "resizingleft_") + this.panelName, true);
				if(typeof g_tooltip == 'object') g_tooltip.Deactivate();
			}
			this.disableWindowSizing(m);
		}
		return this.isResizing();
	}
	this.on_drag = function(event, x, y, m){
		switch(event){
			case "move":
			break;
			case "lbtn_down":
				this.disableWindowSizing(m);
			break;
			case "lbtn_up":
				this.enableWindowSizing(m);
			break;
			case "leave":
				this.on_mouse("lbtn_up", x, y, m);
			break;
		}
	}
}
function ExcludePlaylist(name){
	for (var i = 0; i < PlaylistExclude.length; i++) {
		if(PlaylistExclude[i]==name) return true;
	}
	return false;
}

function check_playlist(name){
    var pl_name = "", pl_idx = -1;
    for(var i=0; i < plman.PlaylistCount; i++) {
        pl_name = plman.GetPlaylistName(i);
        if(pl_name == name) {
            pl_idx = i;
            break;
        };
    };
    return pl_idx;
};
var setPlaybackPlaylist_timer=false;
function renamePlaybackPlaylist(){
	if(fb.IsPlaying && plman.GetPlaylistName(plman.PlayingPlaylist) == globalProperties.selection_playlist) {
		
		var found_playingPlaylist = false;
		var total = plman.PlaylistCount;
		var pidx_selection = plman.PlayingPlaylist;
		var pidx_playing = -1;
		for(var i = 0; i < total; i++) {
			if(!found_playingPlaylist && plman.GetPlaylistName(i) == globalProperties.playing_playlist) {
				pidx_playing = i;
				found_playingPlaylist = true;
			};
			if(found_playingPlaylist) break;
		};
		plman.RenamePlaylist(pidx_selection, globalProperties.playing_playlist);
		if(found_playingPlaylist) {
			plman.RenamePlaylist(pidx_playing, globalProperties.selection_playlist);
		};
		if(!setPlaybackPlaylist_timer) {
			setPlaybackPlaylist_timer = setTimeout(function() {
				
				fw_notify("UpdatePlaylistsManager",true);
				setPlaybackPlaylist_timer && clearTimeout(setPlaybackPlaylist_timer);
				setPlaybackPlaylist_timer = false;
			}, 125);
		};			
		return pidx_playing;
	}
	return false;
}
function sendandplayPlaybackPlaylist(items, play_metadb){
	play_metadb = typeof play_metadb !== 'undefined' ? play_metadb : null;
	
	var found_playingPlaylist = false;
	var total = plman.PlaylistCount;
	var pidx_selection = plman.PlayingPlaylist;
	var pidx_playing = getPlaybackPlaylist();
	if(pidx_playing>-1) {
		plman.ClearPlaylist(pidx_playing);
		plman.InsertPlaylistItems(pidx_playing, 0, items);

		plman.FlushPlaybackQueue();
		plman.PlayingPlaylist = pidx_playing;
		if(play_metadb)
			plman.SetPlaylistFocusItem(pidx_playing, play_metadb);
		else
			plman.SetPlaylistFocusItem(pidx_playing, 0);
		if(play_metadb)
			runContextCommand("Add to playback queue", play_metadb);
		else
			plman.AddPlaylistItemToPlaybackQueue(pidx_playing, 0);
		if(fb.IsPaused || fb.IsPlaying) fb.Next();
		else fb.Play();

	};
	if(!setPlaybackPlaylist_timer) {
		setPlaybackPlaylist_timer = setTimeout(function() {
			
			setPlaybackPlaylist_timer && clearTimeout(setPlaybackPlaylist_timer);
			setPlaybackPlaylist_timer = false;
		}, 125);
	};
}
function getPlaybackPlaylist(){
	var total = plman.PlaylistCount;
	var pidx_playing=-1;
	for (i=0; i < total; i++) {
		if(plman.GetPlaylistName(i)==globalProperties.playing_playlist){
			pidx_playing=i;break;
		}
	}
	if(pidx_playing<0){plman.CreatePlaylist(0, globalProperties.playing_playlist);pidx_playing=0}
	return pidx_playing;
}
function findSelectionPlaylist(){
	var total = plman.PlaylistCount;
	var pidx_selection = -1;
	var found_selectionPlaylist = false
	for(var i = 0; i < total; i++) {
		if(!found_selectionPlaylist && plman.GetPlaylistName(i) == globalProperties.selection_playlist) {
			pidx_selection = i;
			found_selectionPlaylist = true;
		};
		if(found_selectionPlaylist) break;
	};
	return pidx_selection;
}
function setMemoryUsageGlobally(mem_solicitation){
	globalProperties.mem_solicitation = mem_solicitation;
	window.SetProperty("全局·内存占用策略", globalProperties.mem_solicitation);
	setMemoryParameters();
	try {
		if (typeof g_image_cache !== 'undefined' && g_image_cache && g_image_cache.resetAll) g_image_cache.resetAll();
	} catch (e) {   }
	fw_notify("MemSolicitation",globalProperties.mem_solicitation);
	fw_notify("WSH_panels_reload",true);
	fw_notify("eole_layout", true);
}
function setCoverCacheMaxWidthGlobally(covercache_max_mwith){
	globalProperties.coverCacheWidthMax = Number(covercache_max_mwith);
	window.SetProperty("全局·封面缓存最大宽度", globalProperties.coverCacheWidthMax);
	fw_notify("coverCacheWidthMax",globalProperties.coverCacheWidthMax);
}
function enableDiskCacheGlobally(){
	globalProperties.enableDiskCache = !globalProperties.enableDiskCache;
	window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
	fw_notify("DiskCacheState",globalProperties.enableDiskCache);
	if(globalProperties.enableDiskCache) HtmlMsg("磁盘图像缓存说明", "磁盘图像缓存是一点一点建立的：显示封面时，如果尚未存入缓存，就会加入缓存。\n\n磁盘图像缓存基于 %album artist% 与 %album% 标签。\n\n更新已有封面后，必须在 foobar 中手动刷新：右键单击需要刷新的封面，会出现相应菜单项。", "确定")
	else  HtmlMsg("磁盘图像缓存说明", "警告：未启用磁盘图像缓存时，foobar 可能会变慢。\n\n要完全停用，请重启 foobar。", "确定");
}
function enableCoversAtStartupGlobally(){
	globalProperties.load_covers_at_startup = !globalProperties.load_covers_at_startup;
	window.SetProperty("封面·启动时全部加载", globalProperties.load_covers_at_startup);
	fw_notify("LoadAllCoversState",globalProperties.load_covers_at_startup);
	if(globalProperties.load_covers_at_startup) HtmlMsg("磁盘图像缓存说明", ((!globalProperties.enableDiskCache)?"如果磁盘图像缓存已启用并已建立完成，此选项效果更好（请检查下方选项）。\n\n":"")+"启用此选项后 foobar 的内存占用会更高，因为所有封面都会载入内存；如果您的媒体库不是特别庞大，应该没有问题。\n\n如需更新封面，必须在 foobar 中手动刷新：右键单击需要刷新的封面，会出现相应菜单项。\n\n磁盘图像缓存基于 %album artist% 与 %album% 标签。\n\n重启 foobar 后开始加载所有封面。", "确定")
}
function enableArtistImgAtStartupGlobally(){
	globalProperties.load_artist_img_at_startup = !globalProperties.load_artist_img_at_startup;
	window.SetProperty("艺术家图片·启动时全部加载", globalProperties.load_artist_img_at_startup);
	fw_notify("LoadAllArtistImgState",globalProperties.load_artist_img_at_startup);
	if(globalProperties.load_artist_img_at_startup) HtmlMsg("磁盘图像缓存说明",((!globalProperties.enableDiskCache)?"如果磁盘图像缓存已启用并已建立完成，此选项效果更好（请检查下方选项）。\n\n":"")+"启用此选项后 foobar 的内存占用会更高，因为所有艺术家缩略图都会载入内存；如果您的媒体库不是特别庞大，应该没有问题。\n\n如需更新艺术家图片，必须在 foobar 中手动刷新：右键单击需要刷新的艺术家缩略图，会出现相应菜单项。\n\n磁盘图像缓存基于 %album artist% 标签。\n\n重启 foobar 后开始加载所有封面。", "确定")
}
function hibernate_computer(){
	var WshShell = new ActiveXObject("WScript.Shell");
	WshShell.Run("shutdown.exe /h", 0);
}
function shutdown_computer(){
	var WshShell = new ActiveXObject("WScript.Shell");
	WshShell.Run("shutdown.exe /s /t 00", 0);
}
var MF_SEPARATOR = 0x00000800;
var MF_GRAYED = 0x00000001;
var MF_STRING = 0x00000000;
var MF_DISABLED = 0x00000002;
var MF_CHECKED = 0x00000008;
var DT_TOP = 0x00000000;
var DT_LEFT = 0x00000000;
var DT_CENTER = 0x00000001;
var DT_RIGHT = 0x00000002;
var DT_VCENTER = 0x00000004;
var DT_BOTTOM = 0x00000008;
var DT_SINGLELINE = 0x00000020;
var DT_CALCRECT = 0x00000400;
var DT_NOPREFIX = 0x00000800;
var DT_END_ELLIPSIS = 0x00008000;
var VK_F2 = 0x71;
var VK_F3 = 0x72;
var VK_F5 = 0x74;
var VK_F6 = 0x75;
var VK_BACK = 0x08;
var VK_TAB = 0x09;
var VK_RETURN = 0x0D;
var VK_SHIFT = 0x10;
var VK_CONTROL = 0x11;
var VK_ALT = 0x12;
var VK_ESCAPE = 0x1B;
var VK_PGUP = 0x21;
var VK_PGDN = 0x22;
var VK_END = 0x23;
var VK_HOME = 0x24;
var VK_LEFT = 0x25;
var VK_UP = 0x26;
var VK_RIGHT = 0x27;
var VK_DOWN = 0x28;
var VK_DELETE = 0x2E;

var IDC_ARROW = 32512;
var IDC_IBEAM = 32513;
var IDC_SIZEWE = 32644;
var IDC_SIZENS = 32645;
var IDC_HAND = 32649;
var IDC_HELP = 32651;

var KMask = {
    none: 0,
    ctrl: 1,
    shift: 2,
    ctrlshift: 3,
    ctrlalt: 4,
    ctrlaltshift: 5,
    alt: 6
};

var ButtonStates = {
    normal: 0,
    hover: 1,
    down: 2,
    hide: 3,
    active: 4,
}
var AlbumArtId = {
	front: 0,
	back: 1,
	disc: 2,
	icon: 3,
	artist: 4
};
ColorTypeCUI = {
    text: 0,
    selection_text: 1,
    inactive_selection_text: 2,
    background: 3,
    selection_background: 4,
    inactive_selection_background: 5,
    active_item_frame: 6
};
FontTypeCUI = {
    items: 0,
    labels: 1
};
FontTypeDUI = {
    defaults: 0,
    tabs: 1,
    lists: 2,
    playlists: 3,
    statusbar: 4,
    console: 5
};
function RGB(r, g, b) {
    return (0xff000000 | (r << 16) | (g << 8) | (b));
};
function RGBA(r, g, b, a) {
    return ((a << 24) | (r << 16) | (g << 8) | (b));
};
var MAIN_MENU_ALIAS = {
	"File/New playlist": "文件/新建播放列表",
	"File/Open...": "文件/打开...",
	"File/Preferences": "文件/首选项",
	"File/Save playlist...": "文件/保存播放列表...",
	"File/Save Playlist...": "文件/保存播放列表...",
	"File/Load Playlist...": "文件/载入播放列表...",
	"Edit/Search": "编辑/搜索",
	"Edit/Undo": "编辑/撤销",
	"Edit/Select all": "编辑/全选",
	"View/Always on Top": "查看/总在最前",
	"View/ElPlaylist/Refresh": "查看/ElPlaylist/刷新",
	"View/ElPlaylist/Show Now Playing": "查看/ElPlaylist/显示正在播放",
	"Library/Configure": "媒体库/配置"
};
var CONTEXT_CMD_ALIAS = {
	"Properties": "属性",
	"Add to playback queue": "添加到播放队列",
	"Open containing folder": "打开所在文件夹"
};
function aliasLookup(table, cmd) {
	for (var k in table) {
		if (k === cmd) return table[k];
		if (table[k] === cmd) return k;
	}
	return null;
}
function runMainMenuCommand(cmd) {
	var ok = false;
	try { ok = fb.RunMainMenuCommand(cmd); } catch (e) { ok = false; }
	if (ok === false) {
		var alt = aliasLookup(MAIN_MENU_ALIAS, cmd);
		if (alt) { try { ok = fb.RunMainMenuCommand(alt); } catch (e) { ok = false; } }
	}
	return ok;
}
function runContextCommand(cmd, handle, flags) {
	var ok = false;
	try {
		ok = (typeof flags === 'undefined')
			? fb.RunContextCommandWithMetadb(cmd, handle)
			: fb.RunContextCommandWithMetadb(cmd, handle, flags);
	} catch (e) { ok = false; }
	if (ok === false) {
		var alt = aliasLookup(CONTEXT_CMD_ALIAS, cmd);
		if (alt) {
			try {
				ok = (typeof flags === 'undefined')
					? fb.RunContextCommandWithMetadb(alt, handle)
					: fb.RunContextCommandWithMetadb(alt, handle, flags);
			} catch (e) { ok = false; }
		}
	}
	return ok;
}

function GetGrey(grey,alpha){
	alpha = typeof alpha !== 'undefined' ? alpha : 255;
	return RGBA(grey,grey,grey,alpha);
}

/* 封面图标自适应：按封面实际像素亮度选深浅图标，主题深浅色只在无封面/取色失败时兜底 */
function eoleCoverSRGBLinear(v) {
	v = v / 255;
	return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function eoleCoverLuminance(r, g, b) {
	return 0.2126 * eoleCoverSRGBLinear(r) + 0.7152 * eoleCoverSRGBLinear(g) + 0.0722 * eoleCoverSRGBLinear(b);
}
function eoleCoverContrastRatio(l1, l2) {
	var hi = Math.max(l1, l2), lo = Math.min(l1, l2);
	return (hi + 0.05) / (lo + 0.05);
}
function eoleCoverSampleRGB(image) {
	if (!image) return null;
	try {
		if (typeof image.GetColourSchemeJSON === 'function') {
			var raw = image.GetColourSchemeJSON(4);
			if (raw) {
				var arr = JSON.parse(raw);
				if (arr && arr.length) {
					var sr = 0, sg = 0, sb = 0, sw = 0;
					for (var i = 0; i < arr.length; i++) {
						var col = arr[i].col;
						var freq = Number(arr[i].freq);
						if (!(freq > 0)) freq = 1;
						var a = (col >>> 24) & 255;
						if (a < 8) continue;
						var w = freq * (a / 255);
						sr += ((col >>> 16) & 255) * w;
						sg += ((col >>> 8) & 255) * w;
						sb += (col & 255) * w;
						sw += w;
					}
					if (sw > 0) return { r: sr / sw, g: sg / sw, b: sb / sw };
				}
			}
		}
	} catch (eCS0) {   }
	try {
		if (typeof image.GetPixelData === 'function') {
			var data = image.GetPixelData('rgba32');
			if (data && data.length >= 4) {
				var count = Math.floor(data.length / 4);
				var step = Math.max(1, Math.floor(count / 512));
				var pr = 0, pg = 0, pb = 0, pw = 0;
				for (var p = 0; p < count; p += step) {
					var off = p * 4;
					var pa = data[off + 3];
					if (!pa) continue;
					var aw = pa / 255;
					pr += data[off] * aw;
					pg += data[off + 1] * aw;
					pb += data[off + 2] * aw;
					pw += aw;
				}
				if (pw > 0) return { r: pr / pw, g: pg / pw, b: pb / pw };
			}
		}
	} catch (eCS1) {   }
	try {
		if (typeof image.GetColourScheme === 'function') {
			var cs = image.GetColourScheme(1);
			if (cs && cs.length) {
				var c = cs[0];
				return { r: (c >>> 16) & 255, g: (c >>> 8) & 255, b: c & 255 };
			}
		}
	} catch (eCS2) {   }
	return null;
}
function eoleCoverCompositeRGB(rgb, overlayColor) {
	if (!rgb) return null;
	if (overlayColor === null || typeof overlayColor === 'undefined') return rgb;
	var oa = ((overlayColor >>> 24) & 255) / 255;
	if (!(oa > 0)) return rgb;
	var or = (overlayColor >>> 16) & 255;
	var og = (overlayColor >>> 8) & 255;
	var ob = overlayColor & 255;
	return {
		r: rgb.r * (1 - oa) + or * oa,
		g: rgb.g * (1 - oa) + og * oa,
		b: rgb.b * (1 - oa) + ob * oa
	};
}
function eoleCoverIsDarkFromRGB(rgb, overlayColor) {
	var c = eoleCoverCompositeRGB(rgb, overlayColor);
	if (!c) return null;
	var bgL = eoleCoverLuminance(c.r, c.g, c.b);
	var lightL = eoleCoverLuminance(215, 215, 215);
	var darkL = eoleCoverLuminance(45, 45, 45);
	var cl = eoleCoverContrastRatio(bgL, lightL);
	var cd = eoleCoverContrastRatio(bgL, darkL);
	if (cl !== cl || cd !== cd) return null;
	return cl >= cd;
}
function eoleCoverGlyphColorFromRGB(rgb, fallbackDark, overlayColor) {
	var isDark = eoleCoverIsDarkFromRGB(rgb, overlayColor);
	if (isDark === null || typeof isDark === 'undefined') isDark = !!fallbackDark;
	return isDark ? GetGrey(215) : GetGrey(45);
}
function HSL2RGB(zH, zS, zL, result) {
    var L = zL / 100;
    var S = zS / 100;
    var H = zH / 100;
    var R, G, B, var_1, var_2;
    if (S==0) {
       R = L * 255;
       G = L * 255;
       B = L * 255;
    } else {
       if (L<0.5) var_2 = L * (1 + S);
       else var_2 = (L + S) - (S * L);

       var_1 = 2 * L - var_2;

       R = 255 * Hue2RGB(var_1, var_2, H + ( 1 / 3 ));
       G = 255 * Hue2RGB(var_1, var_2, H );
       B = 255 * Hue2RGB(var_1, var_2, H - ( 1 / 3 ));
    }
    switch(result) {
        case "R":
            return Math.round(R);
            break;
        case "G":
            return Math.round(G);
            break;
        case "B":
            return Math.round(B);
            break;
        default:
            return RGB(Math.round(R), Math.round(G), Math.round(B));
    }
};
function Hue2RGB(v1, v2, vH) {
   if (vH < 0) vH += 1;
   if (vH > 1) vH -= 1;
   if ((6 * vH) < 1) return (v1 + ( v2 - v1 ) * 6 * vH);
   if ((2 * vH) < 1) return (v2);
   if ((3 * vH) < 2) return (v1 + ( v2 - v1 ) * ( ( 2 / 3 ) - vH ) * 6);
   return (v1);
};
function RGB2HSL(RGB_colour) {
    var R = (getRed(RGB_colour) / 255);
    var G = (getGreen(RGB_colour) / 255);
    var B = (getBlue(RGB_colour) / 255);
    var HSL_colour = {RGB:0, H:0, S:0, L:0};

    var_Min = Math.min(R, G, B);
    var_Max = Math.max(R, G, B);
    del_Max = var_Max - var_Min;

    L = ( var_Max + var_Min ) / 2;

    if ( del_Max == 0 ) {
       H = 0;
       S = 0;
    }
    else {
       if ( L < 0.5 ) S = del_Max / ( var_Max + var_Min );
       else           S = del_Max / ( 2 - var_Max - var_Min );

       del_R = ( ( ( var_Max - R ) / 6 ) + ( del_Max / 2 ) ) / del_Max;
       del_G = ( ( ( var_Max - G ) / 6 ) + ( del_Max / 2 ) ) / del_Max;
       del_B = ( ( ( var_Max - B ) / 6 ) + ( del_Max / 2 ) ) / del_Max;

       if      ( R == var_Max ) H = del_B - del_G;
       else if ( G == var_Max ) H = ( 1 / 3 ) + del_R - del_B;
       else if ( B == var_Max ) H = ( 2 / 3 ) + del_G - del_R;

       if ( H < 0 ) H += 1;
       if ( H > 1 ) H -= 1;
    }
    HSL_colour.RGB = RGB_colour;
    HSL_colour.H = Math.round(H * 100);
    HSL_colour.S = Math.round(S * 100);
    HSL_colour.L = Math.round(L * 100);
    return HSL_colour;
};
function getRed(color) {
    return ((color >> 16) & 0xff);
};
function getGreen(color) {
    return ((color >> 8) & 0xff);
};

function getBlue(color) {
    return (color & 0xff);
};
function setAlpha(color, alpha) {
	var d = (color >>> 0) & 0xffffff;
	return RGBA(d >> 16, (d >> 8) & 0xFF, d & 0xFF, alpha);
};
function blendColors(c1, c2, factor) {
	var d1 = (c1 >>> 0) & 0xffffff;
	var d2 = (c2 >>> 0) & 0xffffff;
	var r1 = d1 >> 16, g1 = (d1 >> 8) & 0xFF, b1 = d1 & 0xFF;
	var r2 = d2 >> 16, g2 = (d2 >> 8) & 0xFF, b2 = d2 & 0xFF;
	var r = Math.round(r1 + factor * (r2 - r1));
	var g = Math.round(g1 + factor * (g2 - g1));
	var b = Math.round(b1 + factor * (b2 - b1));
	return (0xff000000 | (r << 16) | (g << 8) | (b));
};
// OKLab/OKLCH 封面取色：先按感知亮度与色度选主色，再处理黑/白中性底、粉彩、连续色族与多主色竞争。
function coverTintHsl(r, g, b) {
	var max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255;
	var l = (max + min) / 2, d = max - min, h = 0, sat = 0;
	if(d > 0) {
		sat = d / (1 - Math.abs(2 * l - 1));
		if(max === r / 255) h = ((g - b) / 255 / d % 6 + 6) % 6;
		else if(max === g / 255) h = (b - r) / 255 / d + 2;
		else h = (r - g) / 255 / d + 4;
		h /= 6;
	}
	return {h:h, s:sat, l:l};
}
function readCoverTintPalette(image, maxColors) {
	var list = [];
	if(typeof image.GetColourSchemeJSONV2 === "function") {
		try { list = JSON.parse(image.GetColourSchemeJSONV2(maxColors)) || []; } catch(e) { list = []; }
	}
	if(!list.length && typeof image.GetColourSchemeJSON === "function") {
		try { list = JSON.parse(image.GetColourSchemeJSON(maxColors)) || []; } catch(e) { list = []; }
	}
	if(!list.length) {
		try { list = (image.GetColourScheme(maxColors) || []).map(function(col) { return {col:col, freq:1}; }); } catch(e) { list = []; }
	}
	var palette = [];
	for(var i = 0; i < list.length; i++) {
		var entry = list[i], col = typeof entry === "number" ? entry : entry && entry.col;
		if(typeof col !== "number") continue;
		var r = getRed(col), g = getGreen(col), b = getBlue(col), hsl = coverTintHsl(r, g, b);
		var freq = entry && typeof entry === "object" ? Number(entry.freq) : NaN;
		if(!(freq > 0)) freq = 1;
		var brightness = Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b) / 255;
		var high = Math.max(r, g, b), low = Math.min(r, g, b);
		// Perceptual chroma (OKLab/OKLCH): stable for dark colors, unlike HSL saturation.
		var lin = [r / 255, g / 255, b / 255];
		for(var c = 0; c < 3; c++) lin[c] = lin[c] <= 0.04045 ? lin[c] / 12.92 : Math.pow((lin[c] + 0.055) / 1.055, 2.4);
		var okL = Math.cbrt(0.4122214708 * lin[0] + 0.5363325363 * lin[1] + 0.0514459929 * lin[2]), okM = Math.cbrt(0.2119034982 * lin[0] + 0.6806995451 * lin[1] + 0.1073969566 * lin[2]), okS = Math.cbrt(0.0883024619 * lin[0] + 0.2817188376 * lin[1] + 0.6299787005 * lin[2]);
		var okA = 1.9779984951 * okL - 2.428592205 * okM + 0.4505937099 * okS, okB = 0.0259040371 * okL + 0.7827717662 * okM - 0.808675766 * okS;
		palette.push({r:r, g:g, b:b, h:hsl.h, s:hsl.s, l:hsl.l, purity:high > 0 ? (high - low) / high : 0, brightness:brightness, range:high - low, chroma:Math.sqrt(okA * okA + okB * okB), okHue:(Math.atan2(okB, okA) * 180 / Math.PI + 360) % 360, okLightness:0.2104542553 * okL + 0.793617785 * okM - 0.0040720468 * okS, okA:okA, okB:okB, freq:freq});
	}
	return palette;
}
function coverTintLuma(color) {
	var c = [getRed(color) / 255, getGreen(color) / 255, getBlue(color) / 255];
	for(var i = 0; i < 3; i++) c[i] = c[i] <= 0.04045 ? c[i] / 12.92 : Math.pow((c[i] + 0.055) / 1.055, 2.4);
	return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function coverTintFromOkLab(L, a, b, clampOut) {
	var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
	var lin = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
	if(!clampOut && (Math.min(lin[0], lin[1], lin[2]) < 0 || Math.max(lin[0], lin[1], lin[2]) > 1)) return null;
	return lin.map(function(v) { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); });
}
function coverTintHslResult(h, s, l) { return {h:h, s:s, l:l, lightBg:coverTintLuma(HSL2RGB(h, s, l, "RGB")) > 0.20}; }
function coverTintResult(rgb) {
	var hsl = coverTintHsl(rgb[0], rgb[1], rgb[2]), back = HSL2RGB(hsl.h * 100, hsl.s * 100, hsl.l * 100, "RGB");
	return {h:hsl.h * 100, s:hsl.s * 100, l:hsl.l * 100, lightBg:coverTintLuma(back) > 0.20};
}
function coverTintNeutralMix(palette, total, light) {
	// One neutral-substrate model for both ends: neutral area forms the actual base colour; the strongest small chromatic contributor is the dye. Dark substrates accept a little more dye so it stays visible on near-black; light substrates accept less so the result stays near-white. Mixing happens in OKLab, so a black base becomes a very dark tint and a white base becomes a pale tint with the same rule.
	var baseW = 0, baseL = 0, baseA = 0, baseB = 0, accent = null, accentScore = 0;
	for(var i = 0; i < palette.length; i++) {
		var p = palette[i], w = p.freq / total, neutral = light ? p.okLightness >= 0.82 && p.chroma <= 0.06 : p.brightness < 0.08 && p.chroma < 0.02;
		if(neutral) { baseW += w; baseL += w * p.okLightness; baseA += w * p.okA; baseB += w * p.okB; }
		if(w >= 0.01 && p.chroma >= 0.03 && w * p.chroma > accentScore) { accentScore = w * p.chroma; accent = p; }
	}
	if(!(baseW > 0) || !accent) return null;
	var baseMeanL = baseL / baseW, baseMeanA = baseA / baseW, baseMeanB = baseB / baseW;
	// Same mixture on both ends. On a light base, chroma-proportional dye is enough. On a dark base the dye amount is raised to reach a very dark perceptual lightness, retaining only 17% of its chroma. Substrate lightness blends the two continuously.
	var dyeGain = 0.90 + 0.03 * (1 - baseMeanL), alpha = Math.min(0.16, accent.chroma * dyeGain);
	var lightL = (1 - alpha) * baseMeanL + alpha * accent.okLightness, lightA = (1 - alpha) * baseMeanA + alpha * accent.okA, lightB = (1 - alpha) * baseMeanB + alpha * accent.okB;
	var targetDarkL = 0.120 + 0.072 * accent.okLightness, darkWeight = Math.max(0, Math.min(0.8, (targetDarkL - baseMeanL) / Math.max(0.001, accent.okLightness - baseMeanL)));
	var darkL = (1 - darkWeight) * baseMeanL + darkWeight * accent.okLightness, darkA = (1 - darkWeight) * baseMeanA + darkWeight * accent.okA, darkB = (1 - darkWeight) * baseMeanB + darkWeight * accent.okB;
	var darkChroma = Math.sqrt(darkA * darkA + darkB * darkB), targetDarkC = accent.chroma * 0.24; if(darkChroma > 0) { darkA *= targetDarkC / darkChroma; darkB *= targetDarkC / darkChroma; }
	var darkInfluence = Math.max(0, Math.min(1, (0.55 - baseMeanL) / 0.40));
	var mixL = lightL + (darkL - lightL) * darkInfluence, mixA = lightA + (darkA - lightA) * darkInfluence, mixB = lightB + (darkB - lightB) * darkInfluence;
	var mixed = coverTintFromOkLab(mixL, mixA, mixB, true);
	if(mixed && darkInfluence > 0) for(var mc = 0; mc < 3; mc++) mixed[mc] = mixed[mc] >= 252 ? 255 : Math.round(mixed[mc] / 4) * 4;
	return mixed ? coverTintResult(mixed) : null;
}
function chooseCoverTint(image) {
	var palette = readCoverTintPalette(image, 8), total = 0, tone = 0, best = null, strong = [], bestScore = 0;
	for(var i = 0; i < palette.length; i++) { total += palette[i].freq; tone += palette[i].freq * palette[i].brightness; }
	if(!palette.length || !(total > 0)) return null;
	tone /= total;
	// 1. Gather chromatic evidence once in OKLCH: area, total chroma mass, and circular hue coherence.
	var ev = [], chromaMass = 0, hueX = 0, hueY = 0;
	for(var i = 0; i < palette.length; i++) { var p = palette[i], w = p.freq / total; if(w < 0.01 || p.chroma < 0.03) continue; ev.push(p); chromaMass += w * p.chroma; var hr = p.okHue * Math.PI / 180; hueX += w * p.chroma * Math.cos(hr); hueY += w * p.chroma * Math.sin(hr); }
	var meanHue = Math.atan2(hueY, hueX) * 180 / Math.PI; if(meanHue < 0) meanHue += 360;
	var coherent = chromaMass > 0 && Math.sqrt(hueX * hueX + hueY * hueY) / chromaMass >= 0.707;
	for(var i = 0; i < ev.length && coherent; i++) { var dh = Math.abs(ev[i].okHue - meanHue); if(dh > 180) dh = 360 - dh; if(dh > 45) coherent = false; }
	// Neutral-accent mix: a dominant black/neutral field keeps its actual dark base and takes only a restrained amount of the strongest small accent as dye.
	var darkNeutralMass = 0; for(var dn = 0; dn < palette.length; dn++) if(palette[dn].brightness < 0.08 && palette[dn].chroma < 0.02) darkNeutralMass += palette[dn].freq / total;
	if(darkNeutralMass >= 0.80) { var darkMix = coverTintNeutralMix(palette, total, false); if(darkMix) return darkMix; }
	var blackAnchor = palette[0].chroma < 0.01 && palette[0].brightness < 0.05 && palette[0].freq / total >= 0.25;
	function evidenceColor() { var r = 0, g = 0, b = 0; for(var n = 0; n < ev.length; n++) { r += ev[n].r * ev[n].freq; g += ev[n].g * ev[n].freq; b += ev[n].b * ev[n].freq; } var sum = 0; for(var n = 0; n < ev.length; n++) sum += ev[n].freq; return coverTintHsl(r / sum, g / sum, b / sum); }
	function deepResult(hue, sat) { return coverTintHslResult(hue * 100, sat, 24); }
	// 2. Very dark coherent colors keep their hue in the common deep band. More chroma mass means the whole palette is colorful enough to retain a richer tint.
	if(coherent && (tone <= 0.22 || (tone <= 0.30 && blackAnchor && chromaMass >= 0.02))) return deepResult(evidenceColor().h, Math.min(67, 38 + Math.max(0, chromaMass - 0.062) * 3150));
	// A nearly black cover with several incompatible bright accent hues: the black is a stage, not a tint. Among sufficiently chromatic accents, coverage decides first (purity only breaks ties); brightness must not let a smaller highlight outweigh a larger vivid color area. Then apply the deep saturated-highlight treatment.
	if(!coherent && tone <= 0.22 && blackAnchor && palette[0].freq / total >= 0.40) {
		var emblem = null;
		for(var e = 0; e < palette.length; e++) { var ep = palette[e]; if(ep.freq / total < 0.02 || ep.chroma < 0.03 || ep.purity < 0.45) continue; if(!emblem || ep.freq > emblem.freq || (ep.freq === emblem.freq && ep.purity > emblem.purity)) emblem = ep; }
		if(emblem) {
			var colourTotal = 0;
			for(var e = 0; e < palette.length; e++) if(palette[e].chroma >= 0.03 && palette[e].freq / total >= 0.01) colourTotal += palette[e].freq;
			// Many tiny competing accents are a multicolour logo/sprinkle, not a dominant tint. If the leading accent is less than 35% of all chromatic area, keep the neutral black depth instead of arbitrarily electing it.
			if(emblem.freq / colourTotal < 0.35) { var darkBack = HSL2RGB(palette[0].h * 100, palette[0].s * 100 * 0.40, palette[0].l * 100, "RGB"); return {h:palette[0].h * 100, s:palette[0].s * 100 * 0.40, l:palette[0].l * 100, lightBg:coverTintLuma(darkBack) > 0.20}; }
			// Tone-map the selected accent in OKLCH, preserving its perceptual hue without any named-hue rules. A black-heavy cover gets a darker, gamut-safe, less vivid target; larger black coverage pulls target lightness down continuously.
			var blackShare = palette[0].freq / total, targetL = 0.46 - 0.04 * blackShare, targetC = emblem.chroma * 0.70, targetH = emblem.okHue, mappedRGB = null;
			while(targetC >= 0.02) { mappedRGB = coverTintFromOkLab(targetL, targetC * Math.cos(targetH * Math.PI / 180), targetC * Math.sin(targetH * Math.PI / 180), false); if(mappedRGB) break; targetC -= 0.001; }
			if(mappedRGB) return coverTintResult(mappedRGB);
		}
	}
	var familyMembers = [], familyFreq = 0, largestChromatic = 0;
	for(var g = 0; g < palette.length; g++) {
		var gm = palette[g], gmMutedDominant = gm === palette[0] && gm.brightness >= 0.08 && gm.range >= 8;
		if(gm.freq / total < 0.02 || gm.s < 0.10 || (gm.range < 18 && !gmMutedDominant)) continue;
		familyMembers.push(gm); familyFreq += gm.freq;
		if(gm.freq / total > largestChromatic) largestChromatic = gm.freq / total;
	}
	if(tone >= 0.25 && tone < 0.5 && familyFreq / total >= 0.50) {
		// Perceptual continuity: order by OKLab lightness and measure the actual OKLab distance between neighbours. A gradual colour ramp has no large local gap; the old hue/saturation span windows are no longer needed.
		var track = familyMembers.slice().sort(function(a, b) { return a.okLightness - b.okLightness; }), maxStep = 0;
		for(var g = 1; g < track.length; g++) { var dl = track[g].okLightness - track[g-1].okLightness, da = track[g].okA - track[g-1].okA, db = track[g].okB - track[g-1].okB, step = Math.sqrt(dl*dl + da*da + db*db); if(step > maxStep) maxStep = step; }
		if(maxStep <= 0.18) {
		var fr = 0, fg = 0, fb = 0;
			for(var g = 0; g < familyMembers.length; g++) { fr += familyMembers[g].r * familyMembers[g].freq; fg += familyMembers[g].g * familyMembers[g].freq; fb += familyMembers[g].b * familyMembers[g].freq; }
			fr /= familyFreq; fg /= familyFreq; fb /= familyFreq;
			var consensusHsl = coverTintHsl(fr, fg, fb), consensusHigh = Math.max(fr, fg, fb), consensusLow = Math.min(fr, fg, fb);
			var familyConsensus = {h:consensusHsl.h, s:consensusHsl.s, l:consensusHsl.l, purity:consensusHigh > 0 ? (consensusHigh - consensusLow) / consensusHigh : 0, brightness:Math.sqrt(0.299 * fr * fr + 0.587 * fg * fg + 0.114 * fb * fb) / 255, range:consensusHigh - consensusLow, chroma:consensusHsl.s, freq:familyFreq, isFamily:true};
		}
	}
	if(typeof familyConsensus !== 'undefined') palette.push(familyConsensus);
	for(var j = 0; j < palette.length; j++) {
		var p = palette[j];
		if(p.freq / total < 0.02 || p.s < 0.10 || p.range < 18 || p.chroma < 0.03) continue;
		var score = Math.pow(p.freq / total, 0.75) * (0.35 + 0.65 * p.purity);
		if(p.isFamily) score *= Math.max(0.05, 1 - Math.max(0, largestChromatic - 0.30) * 4);
		if(tone < 0.5 && p.brightness < 0.32 && (p !== palette[0] || (p.brightness >= 0.10 && p.purity >= 0.50) || (tone >= 0.30 && p.brightness < 0.10))) score *= Math.max(0.15, p.brightness / 0.32);
		if(tone >= 0.5 && p.brightness < 0.55 && p.purity < 0.55) score *= Math.max(0.2, p.brightness / 0.55);
		if(score > bestScore) { bestScore = score; best = p; }
		if(!p.isFamily && p.purity >= 0.45 && p.brightness >= 0.24 && p.freq / total >= 0.04) strong.push(p);
	}
	// Comparable, vivid clusters in clearly different hue families leave no single dominant color; keep the largest neutral instead.
	var families = [];
	for(var m = 0; m < strong.length; m++) {
		var member = strong[m], fam = {area:member.freq / total, weight:member.freq, r:member.r * member.freq, g:member.g * member.freq, b:member.b * member.freq, shade:0};
		for(var d = 0; d < palette.length; d++) {
			var shade = palette[d], shadeGap = Math.abs(shade.h - member.h) * 360;
			if(shade !== member && shade.brightness < member.brightness && shade.purity >= 0.45 && shade.s >= 0.10 && (shade.range >= 18 || (shade === palette[0] && shade.brightness >= 0.08 && shade.range >= 8)) && Math.abs(shade.s - member.s) <= 0.12 && Math.min(shadeGap, 360 - shadeGap) <= 30 && !(shade.purity >= 0.45 && shade.brightness >= 0.24 && shade.freq / total >= 0.04)) { fam.area += shade.freq / total; fam.weight += shade.freq; fam.r += shade.r * shade.freq; fam.g += shade.g * shade.freq; fam.b += shade.b * shade.freq; fam.shade += shade.freq; }
		}
		fam.rgb = {r:fam.r / fam.weight, g:fam.g / fam.weight, b:fam.b / fam.weight}; families.push(fam);
	}
	var competing = false;
	for(var m = 0; m < strong.length; m++) for(var n = m + 1; n < strong.length; n++) { var hueGap = Math.abs(strong[m].h - strong[n].h) * 360; if(Math.min(families[m].area, families[n].area) / Math.max(families[m].area, families[n].area) >= 0.5 && Math.min(hueGap, 360 - hueGap) >= 90) competing = true; }
	// One palette summary supplies neutral share, chroma strength, purity ceiling and mean OKLab colour.
	var neutralShare = 0, chromaticMass = 0, chromaticWeight = 0, maxPurity = 0, meanA = 0, meanB = 0;
	for(var q = 0; q < palette.length; q++) { var qp = palette[q], qshare = qp.freq / total; if(qp.chroma < 0.03) neutralShare = Math.max(neutralShare, qshare); else { chromaticMass += qshare * qp.chroma; chromaticWeight += qshare; } maxPurity = Math.max(maxPurity, qp.purity); meanA += qp.okA * qshare; meanB += qp.okB * qshare; }
	var accentChromaMean = chromaticWeight > 0 ? chromaticMass / chromaticWeight : 0;
	var meanChroma = Math.sqrt(meanA * meanA + meanB * meanB);
	// A whole palette of moderate/low-chroma earth or pastel tones has no vivid leader worth amplifying: mix it as a muted tonal composite.
	var mutedTonal = tone >= 0.25 && tone < 0.5 && maxPurity < 0.70 && meanChroma >= 0.03 && meanChroma < 0.065;
	var neutralBackdrop = mutedTonal || (tone < 0.5 && palette[0].chroma < 0.03 && (chromaticMass < 0.008 || (accentChromaMean < 0.07 && chromaticMass < 0.012)));
	// A weak, chromatically incoherent accent should not elect one of its pieces or collapse to charcoal. Mix the whole muted palette by area in OKLab so the result is the cover's perceptual neutral composite.
	if(neutralBackdrop) {
		var mixL = 0, mixA = 0, mixB = 0;
		for(var x = 0; x < palette.length; x++) { var mx = palette[x], mw = mx.freq / total; mixL += mx.okLightness * mw; mixA += mx.okA * mw; mixB += mx.okB * mw; }
		if(Math.sqrt(mixA * mixA + mixB * mixB) >= 0.005) { var mixedRGB = coverTintFromOkLab(mixL, mixA, mixB, true); if(mixedRGB) return coverTintResult(mixedRGB); }
	}
	// In a truly multicoloured dark cover, a neutral shadow is only background, not a result colour. If clear chromatic clusters cover at least a quarter of the cover, preserve their combined hue in a deep muted rose/plum-like range instead of letting the darkest neutral veto the colour.
	if(competing && neutralShare >= 0.25 && palette[0].brightness < 0.20) {
		var colourArea = 0, colourR = 0, colourG = 0, colourB = 0;
		for(var z = 0; z < palette.length; z++) { var zp = palette[z]; if(zp.chroma >= 0.03 && zp.freq / total >= 0.02) { colourArea += zp.freq / total; colourR += zp.r * zp.freq; colourG += zp.g * zp.freq; colourB += zp.b * zp.freq; } }
		if(colourArea >= 0.25) {
			var chromaticBase = coverTintHsl(colourR / (colourArea * total), colourG / (colourArea * total), colourB / (colourArea * total));
			return coverTintHslResult(chromaticBase.h * 100, 32, 28);
		}
	}
	if(!best || neutralBackdrop || (competing && neutralShare >= 0.25)) {
			var dominant = null;
		for(var k = 0; k < palette.length; k++) if(palette[k].chroma < 0.03 && (!dominant || palette[k].freq > dominant.freq)) dominant = palette[k];
		if(!dominant) dominant = palette[0];
		var neutralH = dominant.h * 100, neutralS = dominant.s * 100, neutralL = dominant.l * 100;
		if(neutralL < 65) neutralS *= 0.40;
		return coverTintHslResult(neutralH, neutralS, neutralL);
	}
	var blended = null;
	for(var f = 0; f < strong.length; f++) if(best === strong[f] && families[f].shade >= strong[f].freq && best.brightness < 0.40) blended = families[f].rgb;
	var outH = best.h * 100, outS = best.s * 100, outL = best.l * 100;
	if(blended) { var blendedHsl = coverTintHsl(blended.r, blended.g, blended.b); outH = blendedHsl.h * 100; outS = blendedHsl.s * 100; outL = blendedHsl.l * 100; }
	// The same neutral-substrate mixture handles a pale environment: enough genuinely near-white, low-chroma area selects the light neutral base. Dark-neutral environments were handled by the same helper above.
	var lightMass = 0;
	for(var lm = 0; lm < palette.length; lm++) if(palette[lm].okLightness >= 0.82 && palette[lm].chroma <= 0.06) lightMass += palette[lm].freq / total;
	if(lightMass >= 0.20) { var lightMix = coverTintNeutralMix(palette, total, true); if(lightMix) return lightMix; }
	var bright = tone >= 0.5, share = best.freq / total;
	// Natural tone by default: keep the selected colour's own lightness and hue, cap only excess chroma, and deepen dark-cover selections with the common ceiling. Deep saturated colours need no separate vivid class.
	var h = outH, s = Math.min(75, outS), l = bright ? outL : Math.min(outL, 20 + tone * 36);
	// A deep saturated accent on an otherwise bright cover keeps its depth too; mid-light muted fields stay natural.
	if(bright && s > 50 && best.brightness < 0.53) l = Math.min(l, 20 + tone * 36);
	return coverTintHslResult(h, s, l);}

function coverSchemeDominantPixels(img) {
    var picked = null;
    try { picked = chooseCoverTint(img); } catch (eTint) { picked = null; }
    if (picked) {
        coverSchemeDominantPixels.route = "OKLab 主色";
        return (((HSL2RGB(picked.h, picked.s, picked.l) & 0xffffff) | 0xff000000) >>> 0);
    }
    coverSchemeDominantPixels.route = "像素主色";
    return coverSchemeDominantPixelsLegacy(img);
}

function coverSchemeDominantPixelsLegacy(img) {
    if (!isImage(img)) return 0;
    var sw = 0, sh = 0;
    try { sw = img.Width | 0; sh = img.Height | 0; } catch (eD0) { sw = 0; sh = 0; }
    if (!(sw > 0 && sh > 0)) return 0;
    var small = img;
    if (sw > 48 || sh > 48) {
        var ratio = 48 / Math.max(sw, sh);
        var tw = Math.max(8, Math.round(sw * ratio));
        var th = Math.max(8, Math.round(sh * ratio));
        try { small = img.Resize(tw, th, 2); } catch (eD1) { small = null; }
        if (!isImage(small)) return 0;
    }
    var w = 0, h = 0;
    try { w = small.Width | 0; h = small.Height | 0; } catch (eD2) { w = 0; h = 0; }
    if (!(w > 0 && h > 0)) return 0;
    var data = null, ri = 0, bi = 2;
    try { if (typeof small.GetPixelData === 'function') data = small.GetPixelData('rgba32'); } catch (eD3) { data = null; }
    if (data && data.length >= w * h * 4) {
        ri = 0; bi = 2;
    } else {
        data = null;
        try { if (typeof small.GetPixelData === 'function') data = small.GetPixelData('bgra32'); } catch (eD4) { data = null; }
        ri = 2; bi = 0;
        if (!(data && data.length >= w * h * 4)) {
            data = null;
            try { if (typeof small.GetPixelData === 'function') data = small.GetPixelData(); } catch (eD5) { data = null; }
            if (!(data && data.length >= w * h * 4)) return 0;
        }
    }
    var gi = 1, ai = 3, bins = 24;
    var binW = [], binR = [], binG = [], binB = [];
    for (var bi0 = 0; bi0 < bins; bi0++) {
        binW[bi0] = 0; binR[bi0] = 0; binG[bi0] = 0; binB[bi0] = 0;
    }
    var fallR = 0, fallG = 0, fallB = 0, fallW = 0;
    var total = w * h;
    for (var i = 0; i < total; i++) {
        var idx = i * 4;
        if (data[idx + ai] < 16) continue;
        var r = data[idx + ri], g = data[idx + gi], b = data[idx + bi];
        var mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
        var mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
        var d = mx - mn;
        var L = (mx + mn) / 510;
        if (mx > 12 && mn < 245) {
            var fwgt = 1 + (d / 255) * 1.5;
            fallR += r * fwgt; fallG += g * fwgt; fallB += b * fwgt; fallW += fwgt;
        }
        if (d < 12) continue;
        var S = (L <= 0.5) ? (d / Math.max(1, mx + mn)) : (d / Math.max(1, 510 - mx - mn));
        if (S < 0.10 || L < 0.06 || L > 0.94) continue;
        var hv;
        if (mx === r) hv = ((g - b) / d) % 6;
        else if (mx === g) hv = (b - r) / d + 2;
        else hv = (r - g) / d + 4;
        if (hv < 0) hv += 6;
        var bin = Math.floor(hv / 6 * bins);
        if (bin >= bins) bin = bins - 1;
        if (bin < 0) bin = 0;
        var wgt = 0.25 + S;
        binW[bin] += wgt;
        binR[bin] += r * wgt;
        binG[bin] += g * wgt;
        binB[bin] += b * wgt;
    }
    var best = -1, bestW = 0;
    for (var j = 0; j < bins; j++) {
        if (binW[j] > bestW) { bestW = binW[j]; best = j; }
    }
    var outR = 0, outG = 0, outB = 0;
    if (best >= 0 && bestW > 0) {
        outR = Math.round(binR[best] / bestW);
        outG = Math.round(binG[best] / bestW);
        outB = Math.round(binB[best] / bestW);
    } else if (fallW > 0) {
        outR = Math.round(fallR / fallW);
        outG = Math.round(fallG / fallW);
        outB = Math.round(fallB / fallW);
    } else {
        return 0;
    }
    return (0xff000000 | (outR << 16) | (outG << 8) | outB) >>> 0;
}

function coverSchemeExtract(img, dark) {
    coverSchemeExtract.lastErr = "";
    if (!isImage(img)) { coverSchemeExtract.lastErr = "没有可用封面图"; return null; }
    try {
        var dom = coverSchemeDominantPixels(img);
        if (dom) {
            var hlDom = ((dom >>> 0) & 0xffffff) | 0xff000000;
            var bgDom = blendColors(hlDom >>> 0, dark ? 0xff000000 : 0xffffffff, 0.62);
            return { hl: hlDom >>> 0, bg: bgDom >>> 0, route: coverSchemeDominantPixels.route || "像素主色", err: "" };
        }
    } catch (eDom) { coverSchemeExtract.lastErr = "封面取色出错：" + eDom; }
    var size = 15, sc = null;
    try {
        if (typeof img.GetThemeColourSchemeJSON === 'function') {
            var cs = JSON.parse(img.GetThemeColourSchemeJSON(size));
            if (cs && typeof cs === 'object' && Object.keys(cs).length) {
                var bgc = ((cs.backgroundColor >>> 0) & 0xffffff) | 0xff000000;
                var hlc = ((cs.playingBackgroundColor >>> 0) & 0xffffff) | 0xff000000;
                if (((hlc ^ bgc) & 0xffffff) === 0)
                    hlc = blendColors(bgc, dark ? 0xffffffff : 0xff000000, 0.35);
                return { hl: hlc >>> 0, bg: bgc >>> 0, route: "主题配色方案", err: "" };
            }
            coverSchemeExtract.lastErr = "GetThemeColourSchemeJSON 返回空对象（这张图算不出配色）";
        } else {
            coverSchemeExtract.lastErr = "本机没有 GetThemeColourSchemeJSON";
        }
    } catch (eCS1) { coverSchemeExtract.lastErr = "GetThemeColourSchemeJSON 出错：" + eCS1; }
    try {
        if (typeof img.GetColourSchemeJSON === 'function') {
            var arr = JSON.parse(img.GetColourSchemeJSON(size));
            if (arr && arr.length) {
                var hl2 = (arr[0].col >>> 0) & 0xffffff;
                for (var ai = 0; ai < arr.length && ai < 8; ai++) {
                    var a0 = RGB2HSL(arr[ai].col >>> 0);
                    if (a0.L > 12 && a0.L < 92 && a0.S > 12) {
                        hl2 = (arr[ai].col >>> 0) & 0xffffff;
                        break;
                    }
                }
                hl2 |= 0xff000000;
                var bg2 = blendColors(hl2 >>> 0, dark ? 0xff000000 : 0xffffffff, 0.62);
                return { hl: hl2 >>> 0, bg: bg2 >>> 0, route: "调色板频次", err: "" };
            }
            coverSchemeExtract.lastErr = "GetColourSchemeJSON 返回空数组";
        }
    } catch (eCS2) { coverSchemeExtract.lastErr = "GetColourSchemeJSON 出错：" + eCS2; }
    return null;
}
function coverSchemeTop(img, dark) {
    var sc = coverSchemeExtract(img, dark);
    if (!sc) return 0;
    var th = RGB2HSL(sc.hl);
    var hh = th.H, topS = th.S, topL = th.L;
    if (topS < 10) topS = 0;
    else topS = Math.min(100, Math.max(45, topS));
    if (dark) {
        if (topL < 58) topL = 58;
        if (topL > 95) topL = 95;
    } else {
        if (topL > 42) topL = 42;
        if (topL < 8) topL = 8;
    }
    return HSL2RGB(hh, topS, topL);
};
oGenreCache = function () {
    this.genreList = Array();
	this.tf_genre = globalProperties.tf_genre;
    this.initialized = false;
    this.genreExist = function (genre) {
		for (var i = 0; i < this.genreList.length; i++) {
			if(this.genreList[i][0]==genre) return true;
		}
		return false;
    };
    this.add = function (genre) {
		if(!this.genreExist(genre)) {
			this.genreList[this.genreList.length] = Array(genre,"0");
			return true;
		}
		return false;
    };
	this.onFinish = function (genre) {
		this.sort();
		this.setHierarchy();
		this.initialized = true;
		fw_notify("hereIsGenreList",JSON_stringify(g_genre_cache));
	}
	this.setHierarchy = function () {
		var submenu=false;
		for (var i = 0; i < this.genreList.length; i++) {
			if(this.genreList[i][0].charAt(1)==".") {
				this.genreList[i][1]="2";
				if(submenu) this.genreList[i-1][1]="1";
				submenu=false;
			} else submenu=true;
		}
	}
	this.sort = function (genre) {
		this.genreList.sort(sortNumber);
	}
	this.isEmpty = function () {
		return (this.genreList.length == 0);
	}
    this.trace = function (genre) {
		for (var i = 0; i < this.genreList.length; i++) {
		}
    };
    this.on_metadb_changed = function (metadbs, fromhook) {
		if(fromhook) return;
		var previous = "123456789";
		var total = metadbs.Count;
		var item_genre = "";
		var genre_added = false;
		for(var i=0; i < total; i++) {
			item_genre = this.tf_genre.EvalWithMetadb(metadbs[i]);
			if(item_genre!=previous){
				if(this.add(item_genre)) genre_added = true;
				previous=item_genre;
			}
		}
		if(genre_added) this.onFinish();
    };
	this.build_from_library = function () {
		var libraryList = fb.GetLibraryItems();
		libraryList.OrderByFormat(globalProperties.tf_genre, 1);
		var i = 0;
		var previous = "123456789";
		var total = libraryList.Count;
		var item_genre = "";
		while(i < total){
			item_genre = this.tf_genre.EvalWithMetadb(libraryList[i]);
			if(item_genre!=previous){
				this.add(item_genre);
				previous=item_genre;
			}
			i++;
		}
		libraryList = undefined;
		this.onFinish();
	}
}
var_cache = function(){
	this.vars = {};
	this.set = function(name,value){
		this.vars[name] = value;
	};
	this.get = function(name){
		return this.vars[name];
	};
	this.setOnce = function(name,value){
		if(!this.isdefined(name)) this.vars[name] = value;
	};
	this.isdefined = function(name){
		return (typeof this.vars[name] != 'undefined' &&  this.vars[name]!=null);
	}
	this.reset = function(name){
		delete this.vars[name];
	}
	this.resetAll = function(){
		this.vars = {};
	}
}
function isDefined(variable){
	return (typeof variable != 'undefined' && variable!=null);
}
function sortNumber(a,b) {
    if(a[0] < b[0]) return -1;
    if(a[0] > b[0]) return 1;
    return 0;
}
function createGenrePopupMenu(firstFile, checked_item, genrePopupMenu){
	var checked_item = typeof checked_item !== 'undefined' ? checked_item : -1;
	var genrePopupMenu = typeof genrePopupMenu !== 'undefined' ? genrePopupMenu : window.CreatePopupMenu();
	if(checked_item >= 1000 && checked_item < 2001) var checked_name=g_genre_cache.genreList[checked_item-1000][0];
	else checked_name="#";

	try {
		if(!g_genre_cache.initialized) g_genre_cache.build_from_library();
	} catch (e) {
		g_genre_cache = new oGenreCache();
		g_genre_cache.build_from_library();
	}
	if(firstFile){
		var firstFileGenre = globalProperties.tf_genre.EvalWithMetadb(firstFile);
		var firstFilePath = firstFile.Path.substring(0,firstFile.Path.lastIndexOf("\\")+1)
		if(firstFilePath.indexOf(firstFileGenre)!=-1) var showBelow=true; else var showBelow=false;

		var DefaultGenreIndex=0;
		for (var i = 0; i < g_genre_cache.genreList.length; i++) {
			if(firstFilePath.indexOf(g_genre_cache.genreList[i][0])!=-1) {DefaultGenreIndex=i+1;break;}
		}
		if (DefaultGenreIndex>0 && !showBelow) {
			genrePopupMenu.AppendMenuItem(MF_STRING, DefaultGenreIndex+999, g_genre_cache.genreList[DefaultGenreIndex-1][0].replace("&","&&")+"（从首个文件路径推断）");
		}
    }

    var genre1 = window.CreatePopupMenu();
    var genre2 = window.CreatePopupMenu();
    var genre3 = window.CreatePopupMenu();
    var genre4 = window.CreatePopupMenu();
    var genre5 = window.CreatePopupMenu();
    var genre6 = window.CreatePopupMenu();
    var genre7 = window.CreatePopupMenu();

	var currentLevel=0;var flags=MF_STRING;
	if(g_genre_cache.genreList.length==0){
		if(g_genre_cache.initialized === false) genrePopupMenu.AppendMenuItem(MF_DISABLED, 0, "流派列表正在构建中，几秒后即可就绪。");
		else {
			genrePopupMenu.AppendMenuItem(MF_DISABLED, 0, "从媒体库生成的列表当前为空。");
			genrePopupMenu.AppendMenuItem(MF_DISABLED, 0, "注意：列表将在下次启动时刷新。");
			genrePopupMenu.AppendMenuItem(MF_STRING, 10000, "立即刷新");
		}
	} else {
		for (var i = 0; i < g_genre_cache.genreList.length; i++) {
			if(i+1000==checked_item) flags=MF_CHECKED;
			if(g_genre_cache.genreList[i][1]=="0") genrePopupMenu.AppendMenuItem(flags, i+1000, g_genre_cache.genreList[i][0].replace("&","&&"));
			else if(g_genre_cache.genreList[i][1]=="1") {
				currentLevel++;
				try {
					eval('genre'+currentLevel).AppendMenuItem(flags, i+1000, g_genre_cache.genreList[i][0].replace("&","&&"));
					if(checked_name.charAt(0)==g_genre_cache.genreList[i][0].charAt(0)) flags=MF_CHECKED;
					eval('genre'+currentLevel).AppendTo(genrePopupMenu, flags, g_genre_cache.genreList[i][0].replace("&","&&"));
				} catch (e) {   }
			}
			else {
				try {
					eval('genre'+currentLevel).AppendMenuItem(flags, i+1000, g_genre_cache.genreList[i][0].replace("&","&&"));
				} catch (e) {   }
			}
			flags=MF_STRING;
		}
	}
	if(firstFile){
		if(firstFileGenre!="") var currentGenre="Current genre: '"+firstFileGenre.replace("&","&&")+"'";
		genrePopupMenu.AppendMenuItem(MF_GRAYED, 0, currentGenre);
		if(showBelow && firstFileGenre!="") genrePopupMenu.AppendMenuItem(MF_GRAYED, 0, "从路径推断的流派相同");
	}
	return genrePopupMenu;
}
function showNowPlaying(force){
	var force = typeof force !== 'undefined' ? force : false;
	if(layout_state.isEqual(0) && (!main_panel_state.isEqual(1) || (getNowPlayingState()!=1 && !filters_panel_state.isMaximumValue()))){
		if(!force) fw_notify("FocusOnNowPlaying",fb.GetNowPlaying());
		else fw_notify("FocusOnNowPlayingForce",fb.GetNowPlaying());
		fw_onBusMessage("FocusOnNowPlaying",fb.GetNowPlaying());
	} else {
		if(!force) fw_notify("FocusOnNowPlaying",fb.GetNowPlaying());
		else fw_notify("FocusOnNowPlayingForce",fb.GetNowPlaying());
	}
}
function ratingContextCommand(new_rating, metadb){
	var n = Number(new_rating);
	var vals = (n == 0) ? ['<未设置>', '未设置', '<not set>', '0'] : [String(n)];
	var bases = ['播放统计信息/等级/', 'Playback Statistics/Rating/', 'Rating/'];
	for (var b = 0; b < bases.length; b++) {
		for (var i = 0; i < vals.length; i++) {
			if (runContextCommand(bases[b] + vals[i], metadb)) return true;
		}
	}
	return false;
}
function ratingNotify(metadb){
	try { fw_notify('rating_updated', metadb); } catch (eRN) {   }
}
var RATING_GLYPH_EMPTY = '\uE734';
var RATING_GLYPH_FULL = '\uE735';
var g_rating_glyph_fonts = {};
var g_rating_no_playcount_warned = false;

function ratingGlyphFont(px){
	px = Math.max(8, Math.round(px));
	if(Object.prototype.hasOwnProperty.call(g_rating_glyph_fonts, px)) return g_rating_glyph_fonts[px];
	try { g_rating_glyph_fonts[px] = gdi.Font('Segoe Fluent Icons', px); }
	catch(eRGF){ g_rating_glyph_fonts[px] = null; }
	return g_rating_glyph_fonts[px];
}
function ratingGlyphWidth(px){
	try {
		var img = gdi.CreateImage(8, 8);
		var g = img.GetGraphics();
		var w = g.CalcTextWidth(RATING_GLYPH_FULL, ratingGlyphFont(px));
		img.ReleaseGraphics(g);
		if (w > 0) return Math.ceil(w);
	} catch (eRGW) {   }
	return 19.5;
}
function ratingDrawGlyphs(gr, x, y, w, h, value, on_color, off_color){
	if(!(w > 0) || !(h > 0)) return;
	var v = Number(value);
	if(isNaN(v)) v = 0;
	v = Math.max(0, Math.min(5, Math.round(v)));
	var seg = w / 5;
	var font = ratingGlyphFont(Math.min(seg, h) * 0.8);
	if(!font) return;
	for(var i = 0; i < 5; i++){
		eoleDrawTextCompat(gr, i < v ? RATING_GLYPH_FULL : RATING_GLYPH_EMPTY, font, (i < v ? on_color : off_color),
			Math.round(x + seg * i), y, Math.round(seg), h,
			DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
	}
}
function ratingStarFromX(x, strip_x, strip_w){
	if(typeof strip_x != 'number' || !isFinite(strip_x)) return 0;
	if(!(strip_w > 0)) return 0;
	if(x < strip_x || x >= strip_x + strip_w) return 0;
	var star = Math.floor((x - strip_x) / (strip_w / 5)) + 1;
	if(star < 1) star = 1;
	if(star > 5) star = 5;
	return star;
}
function ratingApplyClick(star, current, metadb){
	var cur = Number(current);
	if(isNaN(cur)) cur = 0;
	cur = Math.max(0, Math.min(5, Math.round(cur)));
	var s = Number(star);
	if(isNaN(s) || s < 1) return false;
	s = Math.min(5, Math.round(s));
	if(s == cur) return rateSong(0, cur, metadb);
	return rateSong(s, cur, metadb);
}
function ratingWarnNoPlaycount(){
	if(g_rating_no_playcount_warned) return;
	g_rating_no_playcount_warned = true;
	var msg = '播放统计插件 foo_playcount 未加载，评级无法写入数据库。\n\n本次评级没有保存。';
	try { utils.MessageBox(msg, 'Eole 评级', 0, 0x40); }
	catch(eRNP1){
		try { var wsh = new ActiveXObject('WScript.Shell'); wsh.Popup(msg, 0, 'Eole 评级', 0x40); }
		catch (eRNP2) {   }
	}
}

function rateSong(new_rating, old_rating, metadb){
	var new_rating = Number(new_rating);
	var old_rating = Number(old_rating);
	try {
	if(!globalProperties.use_ratings_file_tags && !foo_playcount) {
		ratingWarnNoPlaycount();
		return false;
	}
	if(!globalProperties.use_ratings_file_tags) {
		if (new_rating != old_rating) {
			if (metadb) {
				ratingNotify(metadb);
				if(ratingContextCommand(new_rating, metadb)) return new_rating;
				return false;
			};
		} else {
			ratingNotify(metadb);
			if(ratingContextCommand(0, metadb)) return 0;
			return false;
		};
	} else {
		if (new_rating != old_rating) {
			if (metadb) {
				ratingNotify(metadb);
				var metadbList=new FbMetadbHandleList();
				metadbList.Add(metadb);

				var arr = [];
				arr.push({
					"RATING" : (new_rating === 0 ? "" : String(new_rating)),
				});

				metadbList.UpdateFileInfoFromJSON(JSON_stringify(arr));
				metadbList = undefined;
				return new_rating;
			};
		} else {
			ratingNotify(metadb);

			var metadbList=new FbMetadbHandleList();
			metadbList.Add(metadb);

			var arr = [];
			arr.push({
				"RATING" : "",
			});

			metadbList.UpdateFileInfoFromJSON(JSON_stringify(arr));
			metadbList = undefined;
			return 0;
		};
	};
	} catch(eRS) { return false; }
	return false;
}
function SetGenre(GenreNumber, plist_items, max_items, clean_file){
	var max_items = typeof max_items !== 'undefined' ? max_items : 9000;
	var clean_file = typeof clean_file !== 'undefined' ? clean_file : false;
    if(plist_items.Count>max_items) {
         var result = HtmlMsg("错误", "当前播放列表包含超过 "+max_items+" 个文件。请使用标准属性对话框。", "确定");
		 return false;
    } else {
		function update_confirmation(status, confirmed) {
			if(confirmed){
				var arr = [];
				for (var i = 0; i < plist_items.Count; i++) {
					arr.push({
						"GENRE" : [g_genre_cache.genreList[GenreNumber][0]]
					});
				}
				var str = JSON_stringify(arr);
				plist_items.UpdateFileInfoFromJSON(str);
			}
		}
        var QuestionString = "正在更新 "+plist_items.Count+" 个文件的流派为 '"+g_genre_cache.genreList[GenreNumber][0]+"' ?";
		HtmlDialog("请确认", QuestionString, '是', '否', update_confirmation);
    }
	return false;
}
function removeItems(plist_items, plist_Idx, ask_for_confirmation){
	var ask_for_confirmation = typeof ask_for_confirmation !== 'undefined' ? ask_for_confirmation : true;
	if(!plist_items) {
		function delete_confirmation(status, confirmed) {
			if(confirmed){
				plman.ClearPlaylist(plist_Idx)
			}
		}
        var QuestionString = "删除所有文件（"+plman.PlaylistItemCount(plist_Idx)+"）来自播放列表（"+plman.GetPlaylistName(plist_Idx)+") ?";
		HtmlDialog("请确认", QuestionString, '是', '否', delete_confirmation);
    } else {
		if(ask_for_confirmation){
			function delete_confirmation(status, confirmed) {
				if(confirmed){
					plman.RemovePlaylistSelection(plist_Idx)
				}
			}
			var QuestionString = "删除 "+plist_items.Count+" 个文件来自播放列表（"+plman.GetPlaylistName(plist_Idx)+") ?";
			HtmlDialog("请确认", QuestionString, '是', '否', delete_confirmation);
		} else plman.RemovePlaylistSelection(plist_Idx)
    }
	return false;
}
String.prototype.sanitise = function() {
    return this.replace(/[\/\\|:]/g, "-").replace(/\*/g, "x").replace(/"/g, "''").replace(/[<>]/g, "_").replace(/\?/g, "").replace(/^\./, "_").replace(/\.+$/, "").replace(/^\s+|[\n\s]+$/g, "");
}
String.prototype.extract_year = function() {
	var year = this.match(/[0-9]{4}/);
	if(year) return year[0];
	return this;
}
function trim1(str) {
    return str.replace(/^\s\s*/, '').replace(/\s\s*$/, '');
}

function apply_playlist(itemsList, play_results, order_list, undobackup){
	var undobackup = typeof undobackup !== 'undefined' ? undobackup : true;
	var pl_idx=-1;playlist_2remove=-1;
	for (i=0; i < plman.PlaylistCount; i++) {
		if(plman.GetPlaylistName(i)==globalProperties.selection_playlist){
			pl_idx=i;break;
		}
	}
	if(pl_idx<0){plman.CreatePlaylist(0, globalProperties.selection_playlist);pl_idx=0}
	else if(fb.IsPlaying && plman.PlayingPlaylist==pl_idx) {
		for (i=0; i < plman.PlaylistCount; i++) {
			if(plman.GetPlaylistName(i)==globalProperties.playing_playlist) {playlist_2remove = i;break;}
		}
		plman.RenamePlaylist(pl_idx,globalProperties.playing_playlist);
		if(playlist_2remove>-1) plman.RemovePlaylist(playlist_2remove);
		plman.CreatePlaylist(0, globalProperties.selection_playlist);pl_idx=0;
	}
	if(undobackup) plman.UndoBackup(pl_idx);
	plman.ActivePlaylist = pl_idx;
	plman.ClearPlaylist(pl_idx);
	if(order_list) itemsList.OrderByFormat(search_results_order, 1);
	plman.InsertPlaylistItems(pl_idx, 0, itemsList);
    if(play_results) plman.ExecutePlaylistDefaultAction(pl_idx,0);
}
function match(input, str){
    input = input.removeAccents().toLowerCase();
    for(var i in str){
        if(input.indexOf(str[i]) < 0)
            return false;
    }
    return true;
}

function process_string(str){
    var str_ = [];
    var str = str.removeAccents().toLowerCase();
    var str = str.split(" ").sort();
    for(var i in str){
        if(str[i] != "")
            str_.push(str[i]);
    }
    return str_;
}
function quickSearch(start,search_function){
	if(layout_state.isEqual(0) && (main_panel_state.isEqual(2) || main_panel_state.isEqual(3) || main_panel_state.isEqual(4) || main_panel_state.isEqual(5) || main_panel_state.isEqual(6))){
		main_panel_state.setValue(0);
		fw_onBusMessage("main_panel_state_force",main_panel_state.value);
	}
	switch(search_function) {
		case 'artist':
			var arr = globalProperties.tf_albumartist.EvalWithMetadb(start);
			try{
				artist_items = fb.GetQueryItems(fb.GetLibraryItems(), '"*$meta_sep(artist,*)*" HAS *'+trim1(arr)+'*');
				if(artist_items.Count>0){
					artist_items.OrderByFormat(globalProperties.tf_order, 1);
					apply_playlist(artist_items,false,false);
				} else {
					return false;
				}
				artist_items = undefined;
			} catch(e) {return false;}
			break;
		case 'album':
			var arr = globalProperties.tf_album.EvalWithMetadb(start);
			try{
				album_items = fb.GetQueryItems(fb.GetLibraryItems(), "%album% IS "+trim1(arr));
				if(album_items.Count>0){
					album_items.OrderByFormat(globalProperties.tf_order, 1);
					apply_playlist(album_items,false,false);
				} else {
					return false;
				}
				album_items = undefined;
			} catch(e) {return false;}
			break;
		case 'genre':
			var arr = globalProperties.tf_genre.EvalWithMetadb(start);
			try{
				genre_items = fb.GetQueryItems(fb.GetLibraryItems(), "%genre% IS "+trim1(arr));
				if(genre_items.Count>0){
					genre_items.OrderByFormat(globalProperties.tf_order, 1);
					apply_playlist(genre_items,false,false);
				} else {
					return false;
				}
				genre_items = undefined;
			} catch(e) {return false;}
			break;
		case 'date':
			var arr = globalProperties.tf_date.EvalWithMetadb(start);
			try{
				date_items = fb.GetQueryItems(fb.GetLibraryItems(), "%date% IS "+trim1(arr));
				if(date_items.Count>0){
					date_items.OrderByFormat(globalProperties.tf_order, 1);
					apply_playlist(date_items,false,false);
				} else {
					return false;
				}
				date_items = undefined;
			} catch(e) {return false;}
			break;
		case 'title':
			var arr = globalProperties.tf_title.EvalWithMetadb(start);
			try{
				title_items = fb.GetQueryItems(fb.GetLibraryItems(), "%title% IS "+trim1(arr));
				if(title_items.Count>0){
					title_items.OrderByFormat(globalProperties.tf_order, 1);
					apply_playlist(title_items,false,false);
				} else {
					return false;
				}
				title_items = undefined;
			} catch(e) {return false;}
			break;
	}
	return true;
}
function shuffleList(metadb_list) {
  var currentIndex = metadb_list.Count, temporaryValue, randomIndex;

  while (0 !== currentIndex) {

    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex -= 1;

    temporaryValue = metadb_list[currentIndex];
    metadb_list[currentIndex] = metadb_list[randomIndex];
    metadb_list[randomIndex] = temporaryValue;
  }
}
function pickRandom(metadb_list, nb_of_items){
	var list_count=metadb_list.Count;
	var tracks_list=new FbMetadbHandleList();
	var i=0;
	while(i < nb_of_items && i < list_count) {
		tracks_list.Add(metadb_list[Math.floor(Math.random()*list_count)]);
		i++;
	}
	return tracks_list;
}
function play_random(random_function, addAtTheEnd, current_played_track){
	var random_function = typeof random_function !== 'undefined' ? random_function : '200_tracks';
	var addAtTheEnd = typeof addAtTheEnd !== 'undefined' ? addAtTheEnd : false;
	var current_played_track = typeof current_played_track !== 'undefined' ? current_played_track : false;

	switch(random_function) {
		case '20_albums':
			var number_of_items = addAtTheEnd?1:25;
			break;
		case '1_genre':
		case 'same_genre':
			var number_of_items = addAtTheEnd?25:0;
			if(current_played_track)
				var current_genre = globalProperties.tf_genre.EvalWithMetadb(current_played_track);
			else random_function == '1_genre';
			break;
		case '1_artist':
		case 'same_artist':
			var number_of_items = addAtTheEnd?25:0;
			break;
		case '200_tracks':
			var number_of_items = addAtTheEnd?25:200;
			break;
		default:
			var genreValue=parseInt(random_function);
			if(genreValue >= 1000 && genreValue < 2001){
				var number_of_items = addAtTheEnd?25:0;
			} else {
				var number_of_items = addAtTheEnd?25:200;
			}
			break;
	}

	randomBtnTimer && clearTimeout(randomBtnTimer);
	var playlist_index = getPlaybackPlaylist();
	plman.UndoBackup(playlist_index);
	if(!addAtTheEnd) {
		plman.ClearPlaylist(playlist_index);
		var start_index = 0;
	} else {
		var start_index = plman.PlaylistItemCount(playlist_index);
	}
    plman.PlayingPlaylist=playlist_index;
	if(!g_genre_cache.initialized) g_genre_cache.build_from_library();

	var library_items = fb.GetLibraryItems();
	var library_items_number=library_items.Count;

	if(library_items_number==0) return;
	switch(random_function) {
		case '20_albums_old':
			var tfo = fb.TitleFormat("%album artist%|%date%|%album%|%discnumber%|%tracknumber%");
			var albums_list=new FbMetadbHandleList();
			var i=0;
			var query = "";
			while(i < number_of_items && i < library_items_number) {
				try {
					var random_item = library_items[Math.floor(Math.random()*library_items_number)];
					var arr = fb.TitleFormat("%album artist% ## %album%").EvalWithMetadb(random_item).split(" ## ");
					album_items = fb.GetQueryItems(library_items, "%album artist% IS "+arr[0]+" AND %album% IS "+arr[1]);
					album_items.OrderByFormat(tfo, 1);
					albums_list.AddRange(album_items);
					album_items = undefined;
				} catch (e) {   }
				i++;
			}
			plman.InsertPlaylistItems(playlist_index, start_index, albums_list);
			plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
			albums_list = undefined;
			library_items = undefined;
			break;
		case '20_albums':
			var tfo = fb.TitleFormat("%album artist%|%date%|%album%|%discnumber%|%tracknumber%");
			var albums_list=new FbMetadbHandleList();

			try {
				var random_item = library_items[Math.floor(Math.random()*library_items_number)];
				var arr = fb.TitleFormat("%album artist% ## %album%").EvalWithMetadb(random_item).split(" ## ");
				album_items = fb.GetQueryItems(library_items, "%album artist% IS "+arr[0]+" AND %album% IS "+arr[1]);
				album_items.OrderByFormat(tfo, 1);
			} catch (e) {   }

			plman.InsertPlaylistItems(playlist_index, start_index, album_items);
			plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
			album_items = undefined;
			library_items = undefined;
			break;		
		case '1_genre':
		case 'same_genre':
				if(random_function=="same_genre"){
					var genre_item_list = fb.GetQueryItems(library_items, "%genre% IS "+current_genre);
				} else
					var genre_item_list = fb.GetQueryItems(library_items, "%genre% IS "+g_genre_cache.genreList[Math.floor(Math.random()*g_genre_cache.genreList.length)][0]);
				if(number_of_items>0) genre_item_list = pickRandom(genre_item_list, number_of_items)
				else shuffleList(genre_item_list)
				plman.InsertPlaylistItems(playlist_index, start_index, genre_item_list);
				plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
				genre_item_list = undefined;
			break;
		case '1_artist':
			var tfo = fb.TitleFormat("%album artist%|%date%|%album%|%discnumber%|%tracknumber%");
			try {
				var random_item = library_items[Math.floor(Math.random()*library_items_number)];
				var artist_name = fb.TitleFormat("%artist%").EvalWithMetadb(random_item);
				var artist_list = fb.GetQueryItems(library_items, "%artist% IS "+artist_name);
				if(number_of_items>0) artist_list = pickRandom(artist_list, number_of_items)
				else shuffleList(artist_list)
				plman.InsertPlaylistItems(playlist_index, start_index, artist_list);
				plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
				artist_list = undefined;
			} catch (e) {   }
			library_items = undefined;
			break;
		case '200_tracks':
			var tracks_list=new FbMetadbHandleList();
			var i=0;
			while(i < number_of_items && i < library_items_number) {
				tracks_list.Add(library_items[Math.floor(Math.random()*library_items_number)]);
				i++;
			}
			plman.InsertPlaylistItems(playlist_index, start_index, tracks_list);
			plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
			tracks_list = undefined;
			library_items = undefined;
			break;
		default:
			var genreValue=parseInt(random_function);
			if(genreValue >= 1000 && genreValue < 2001){
				try {
					var genre_item_list = fb.GetQueryItems(library_items, "%genre% IS "+g_genre_cache.genreList[genreValue-1000][0]);
					if(number_of_items>0) genre_item_list = pickRandom(genre_item_list, number_of_items)
					else shuffleList(genre_item_list)
					plman.InsertPlaylistItems(playlist_index, start_index, genre_item_list);
					plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
					genre_item_list = undefined;
				} catch (e) {   }
			} else {
				var tracks_list=new FbMetadbHandleList();
				i=0;
				while(i < number_of_items && i < library_items_number) {
					tracks_list.Add(library_items[Math.floor(Math.random()*library_items_number)]);
					i++;
				}
				plman.InsertPlaylistItems(playlist_index, start_index, tracks_list);
				plman.ExecutePlaylistDefaultAction(playlist_index,start_index);
				tracks_list = undefined;
				library_items = undefined;
			}
			break;
	}
	fb.Stop();fb.Play();
    Randomsetfocus=true;
	fw_notify("Randomsetfocus", Randomsetfocus);
}

function arrayContains(array,name){
	for (var i = 0; i < array.length; i++) {
		if(array[i]==name) return true;
	}
	return false;
}
function delete_tags_except(track_metadb,except_array){
	var track_FileInfo = track_metadb.GetFileInfo();

	for (var i = 0; i <= track_FileInfo.MetaCount; i++) {
		if(!arrayContains(except_array , track_FileInfo.MetaName(i)))
			 track_metadb.UpdateFileInfoSimple(track_FileInfo.MetaName(i), "");
	}
}

function GetKeyboardMask() {
    var c = utils.IsKeyPressed(VK_CONTROL) ? true : false;
    var a = utils.IsKeyPressed(VK_ALT) ? true : false;
    var s = utils.IsKeyPressed(VK_SHIFT) ? true : false;
    var ret = KMask.none;
    if (c && !a && !s) ret = KMask.ctrl;
    if (!c && !a && s) ret = KMask.shift;
    if (c && !a && s) ret = KMask.ctrlshift;
    if (c && a && !s) ret = KMask.ctrlalt;
    if (c && a && s) ret = KMask.ctrlaltshift;
    if (!c && a && !s) ret = KMask.alt;
    return ret;
};

function TrackType(metadb) {
    var type;
	var trackpath = metadb.RawPath.substring(0, 4);
    switch (trackpath) {
        case "file":
        type = 0;
        break;
        case "cdda":
        type = 1;
        break;
        case "FOO_":
        type = 2;
        break;
        case "fy+h":		
        case "http":
        type = 3;
        break;
        case "mms:":
        type = 3;
        break;
        case "unpa":
        type = 4;
        break;
        default:
        type = 5;
    };
    return type;
};

var g_btn_glyph_fonts = {};
function buttonGlyphFont(size) {
    size = Math.max(10, Math.round(size));
    if (Object.prototype.hasOwnProperty.call(g_btn_glyph_fonts, size)) return g_btn_glyph_fonts[size];
    try { g_btn_glyph_fonts[size] = gdi.Font("Segoe Fluent Icons", size); }
    catch (eBGF) { g_btn_glyph_fonts[size] = null; }
    return g_btn_glyph_fonts[size];
}

function glyphUiScale() {
    var fs = (typeof g_fsize === 'number' && g_fsize > 0) ? g_fsize : 12;
    var adj = (typeof globalProperties !== 'undefined' && globalProperties.fontAdjustement) || 0;
    var base = fs - adj;
    if (!(base > 8)) base = fs || 12;
    return Math.min(1.8, Math.max(0.6, fs / base));
}

button = function (normal, hover, down, name, tooltip_text) {
    this.img = Array(normal, hover, down, down);
    this.w = this.img[0].Width;
    this.h = this.img[0].Height;
    this.state = ButtonStates.normal;
    this.hide = false;
	this.active = true;
	this.cursor = IDC_ARROW;
	this.name = name;
	this.tooltip_text = tooltip_text ? tooltip_text : '';
	this.tooltip_activated = false;
    this.update = function (normal, hover, down) {
        this.img = Array(normal, hover, down, down);
        this.w = this.img[0].Width;
        this.h = this.img[0].Height;
    };
    this.draw = function (gr, x, y, alpha, normalColor, glyphSize) {
        this.x = x;
        this.y = y;
		if(this.state==ButtonStates.hide) return false;
        var bimg = this.img[this.state] || this.img[0];
        if (bimg && bimg.glyph) {
            var bf = buttonGlyphFont((typeof glyphSize === 'number' && glyphSize > 0) ? glyphSize : eoleGlyphPx(bimg.size || 18));
            if (!bf) return false;
            eoleDrawTextCompat(gr, String.fromCharCode(bimg.glyph), bf,
                this.state == ButtonStates.hover ? colors.full_txt : (normalColor || colors.normal_txt),
                this.x, this.y, this.w, this.h,
                0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
            return true;
        }
        this.img[this.state] && gr.DrawImage(this.img[this.state], this.x, this.y, this.w, this.h, 0, 0, this.w, this.h, 0, alpha);
    };
    this.repaint = function () {
        window.RepaintRect(this.x, this.y, this.w, this.h);
    };
    this.changeState = function (state) {
        var old_state = this.state;
        this.state = state;
		if(this.state==ButtonStates.hover && this.cursor != IDC_HAND) {
			g_cursor.setCursor(IDC_HAND,this.text);
			this.cursor = IDC_HAND;
		} else if(this.cursor != IDC_ARROW && this.state!=ButtonStates.hover && this.state!=ButtonStates.down){
			g_cursor.setCursor(IDC_ARROW,26);
			this.cursor = IDC_ARROW;
		}
        return old_state;
    };
    this.checkstate = function (event, x, y) {
        this.ishover = (x > this.x && x < this.x + this.w - 1 && y > this.y && y < this.y + this.h - 1);
        this.old = this.state;
        switch (event) {
         case "down":
            switch(this.state) {
             case ButtonStates.normal:
                this.state = ButtonStates.normal;
                break;
             case ButtonStates.hover:
                this.state = this.ishover ? ButtonStates.down : ButtonStates.normal;
				this.isdown = true;
                break;
            };
			if(this.tooltip_activated){
				this.tooltip_activated = false;
				g_tooltip.Deactivate();
			}
            break;
         case "up":
            this.state = this.ishover ? ButtonStates.hover : ButtonStates.normal;
			this.isdown = false;
            break;
         case "right":
             break;
         case "move":
            switch(this.state) {
             case ButtonStates.normal:
             case ButtonStates.hover:
                this.state = this.ishover ? ButtonStates.hover : ButtonStates.normal;
                break;
            };

			if(this.state == ButtonStates.hover && this.tooltip_text!='' && g_tooltip.activeZone != this.name){
				g_tooltip.ActivateDelay(this.tooltip_text, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, this.name);
				this.tooltip_activated = true;
			} else if(this.tooltip_activated && this.state!=ButtonStates.hover && g_tooltip.activeZone == this.name){
				this.tooltip_activated = false;
				g_tooltip.Deactivate();
			}
            break;
         case "leave":
            this.state = this.isdown ? ButtonStates.down : ButtonStates.normal;
			if(this.tooltip_activated){
				this.tooltip_activated = false;
				g_tooltip.Deactivate();
			}
            break;
         case "hover":
            break;
        };
		if(this.state==ButtonStates.hover && !this.ishover) this.state = ButtonStates.normal;
        if(this.state!=this.old) this.repaint();

		if(g_cursor.getActiveZone()!=this.name && (this.state==ButtonStates.hover || this.state==ButtonStates.down)) {
			g_cursor.setCursor(IDC_HAND,this.name);
			this.cursor = IDC_HAND;
		} else if((this.old==ButtonStates.hover || this.old==ButtonStates.down) && this.state!=ButtonStates.hover && this.state!=ButtonStates.down && this.cursor!=IDC_ARROW && g_cursor.getActiveZone()==this.name) {
			g_cursor.setCursor(IDC_ARROW,4);
			this.cursor = IDC_ARROW;
		}
		if(event=="hover") return this.ishover;
        return this.state;
    };
};

function DrawPolyStar(gr, x, y, out_radius, in_radius, points, line_thickness, line_color, fill_color, angle, opacity){
    if(!opacity && opacity != 0) opacity = 255;
    if(!angle && angle != 0) angle = 0;

    var point_arr = [];
    for (var i = 0; i != points; i++) {
        i % 2 ? r = Math.round((out_radius-line_thickness*4)/2) / in_radius : r = Math.round((out_radius-line_thickness*4)/2);
        var x_point = Math.floor(r * Math.cos(Math.PI * i / points * 2 - Math.PI / 2));
        var y_point = Math.ceil(r * Math.sin(Math.PI * i / points * 2 - Math.PI / 2));
        point_arr.push(x_point + out_radius/2);
        point_arr.push(y_point + out_radius/2);
    };

    var img = gdi.CreateImage(out_radius, out_radius);
    var _gr = img.GetGraphics();
    _gr.SetSmoothingMode(2);
    _gr.FillPolygon(fill_color, 1, point_arr);
    if(line_thickness > 0)
    _gr.DrawPolygon(line_color, line_thickness, point_arr);
    img.ReleaseGraphics(_gr);

    gr.DrawImage(img, x, y, out_radius, out_radius, 0, 0, out_radius, out_radius, angle, opacity);
};

Number.prototype.toHHMMSS = function () {
    var sec_num = parseInt(this, 10);
    var hours   = Math.floor(sec_num / 3600);
    var minutes = Math.floor((sec_num - (hours * 3600)) / 60);
    var seconds = sec_num - (hours * 3600) - (minutes * 60);

    if (minutes < 10 && hours>0) {minutes = "0"+minutes;}
    if (seconds < 10) {seconds = "0"+seconds;}
    if (hours   == 0) {hours   = "";}
	else hours+=':'
    return hours+minutes+':'+seconds;
}
String.prototype.toHHMMSS = function () {
	if(this==EOLE_LIVE_TEXT) return this;
    var sec_num = parseInt(this, 10);
    var hours   = Math.floor(sec_num / 3600);
    var minutes = Math.floor((sec_num - (hours * 3600)) / 60);
    var seconds = sec_num - (hours * 3600) - (minutes * 60);

    if (minutes < 10 && hours>0) {minutes = "0"+minutes;}
    if (seconds < 10) {seconds = "0"+seconds;}
    if (hours   == 0) {hours   = "";}
	else hours+=':'
    return hours+minutes+':'+seconds;
}
String.prototype.capitalizeFirstLetter = function() {
    return this.charAt(0).toUpperCase() + this.slice(1);
}
String.prototype.repeat = function(num) {
    if(num>=0 && num<=5) {
        var g = Math.round(num);
    } else {
        return "";
    };
    return new Array(g+1).join(this);
};
var defaultDiacriticsRemovalap = [
	{'base':'A', 'letters':'\u0041\u24B6\uFF21\u00C0\u00C1\u00C2\u1EA6\u1EA4\u1EAA\u1EA8\u00C3\u0100\u0102\u1EB0\u1EAE\u1EB4\u1EB2\u0226\u01E0\u00C4\u01DE\u1EA2\u00C5\u01FA\u01CD\u0200\u0202\u1EA0\u1EAC\u1EB6\u1E00\u0104\u023A\u2C6F'},
	{'base':'AA','letters':'\uA732'},
	{'base':'AE','letters':'\u00C6\u01FC\u01E2'},
	{'base':'AO','letters':'\uA734'},
	{'base':'AU','letters':'\uA736'},
	{'base':'AV','letters':'\uA738\uA73A'},
	{'base':'AY','letters':'\uA73C'},
	{'base':'B', 'letters':'\u0042\u24B7\uFF22\u1E02\u1E04\u1E06\u0243\u0182\u0181'},
	{'base':'C', 'letters':'\u0043\u24B8\uFF23\u0106\u0108\u010A\u010C\u00C7\u1E08\u0187\u023B\uA73E'},
	{'base':'D', 'letters':'\u0044\u24B9\uFF24\u1E0A\u010E\u1E0C\u1E10\u1E12\u1E0E\u0110\u018B\u018A\u0189\uA779'},
	{'base':'DZ','letters':'\u01F1\u01C4'},
	{'base':'Dz','letters':'\u01F2\u01C5'},
	{'base':'E', 'letters':'\u0045\u24BA\uFF25\u00C8\u00C9\u00CA\u1EC0\u1EBE\u1EC4\u1EC2\u1EBC\u0112\u1E14\u1E16\u0114\u0116\u00CB\u1EBA\u011A\u0204\u0206\u1EB8\u1EC6\u0228\u1E1C\u0118\u1E18\u1E1A\u0190\u018E'},
	{'base':'F', 'letters':'\u0046\u24BB\uFF26\u1E1E\u0191\uA77B'},
	{'base':'G', 'letters':'\u0047\u24BC\uFF27\u01F4\u011C\u1E20\u011E\u0120\u01E6\u0122\u01E4\u0193\uA7A0\uA77D\uA77E'},
	{'base':'H', 'letters':'\u0048\u24BD\uFF28\u0124\u1E22\u1E26\u021E\u1E24\u1E28\u1E2A\u0126\u2C67\u2C75\uA78D'},
	{'base':'I', 'letters':'\u0049\u24BE\uFF29\u00CC\u00CD\u00CE\u0128\u012A\u012C\u0130\u00CF\u1E2E\u1EC8\u01CF\u0208\u020A\u1ECA\u012E\u1E2C\u0197'},
	{'base':'J', 'letters':'\u004A\u24BF\uFF2A\u0134\u0248'},
	{'base':'K', 'letters':'\u004B\u24C0\uFF2B\u1E30\u01E8\u1E32\u0136\u1E34\u0198\u2C69\uA740\uA742\uA744\uA7A2'},
	{'base':'L', 'letters':'\u004C\u24C1\uFF2C\u013F\u0139\u013D\u1E36\u1E38\u013B\u1E3C\u1E3A\u0141\u023D\u2C62\u2C60\uA748\uA746\uA780'},
	{'base':'LJ','letters':'\u01C7'},
	{'base':'Lj','letters':'\u01C8'},
	{'base':'M', 'letters':'\u004D\u24C2\uFF2D\u1E3E\u1E40\u1E42\u2C6E\u019C'},
	{'base':'N', 'letters':'\u004E\u24C3\uFF2E\u01F8\u0143\u00D1\u1E44\u0147\u1E46\u0145\u1E4A\u1E48\u0220\u019D\uA790\uA7A4'},
	{'base':'NJ','letters':'\u01CA'},
	{'base':'Nj','letters':'\u01CB'},
	{'base':'O', 'letters':'\u004F\u24C4\uFF2F\u00D2\u00D3\u00D4\u1ED2\u1ED0\u1ED6\u1ED4\u00D5\u1E4C\u022C\u1E4E\u014C\u1E50\u1E52\u014E\u022E\u0230\u00D6\u022A\u1ECE\u0150\u01D1\u020C\u020E\u01A0\u1EDC\u1EDA\u1EE0\u1EDE\u1EE2\u1ECC\u1ED8\u01EA\u01EC\u00D8\u01FE\u0186\u019F\uA74A\uA74C'},
	{'base':'OI','letters':'\u01A2'},
	{'base':'OO','letters':'\uA74E'},
	{'base':'OU','letters':'\u0222'},
	{'base':'OE','letters':'\u008C\u0152'},
	{'base':'oe','letters':'\u009C\u0153'},
	{'base':'P', 'letters':'\u0050\u24C5\uFF30\u1E54\u1E56\u01A4\u2C63\uA750\uA752\uA754'},
	{'base':'Q', 'letters':'\u0051\u24C6\uFF31\uA756\uA758\u024A'},
	{'base':'R', 'letters':'\u0052\u24C7\uFF32\u0154\u1E58\u0158\u0210\u0212\u1E5A\u1E5C\u0156\u1E5E\u024C\u2C64\uA75A\uA7A6\uA782'},
	{'base':'S', 'letters':'\u0053\u24C8\uFF33\u1E9E\u015A\u1E64\u015C\u1E60\u0160\u1E66\u1E62\u1E68\u0218\u015E\u2C7E\uA7A8\uA784'},
	{'base':'T', 'letters':'\u0054\u24C9\uFF34\u1E6A\u0164\u1E6C\u021A\u0162\u1E70\u1E6E\u0166\u01AC\u01AE\u023E\uA786'},
	{'base':'TZ','letters':'\uA728'},
	{'base':'U', 'letters':'\u0055\u24CA\uFF35\u00D9\u00DA\u00DB\u0168\u1E78\u016A\u1E7A\u016C\u00DC\u01DB\u01D7\u01D5\u01D9\u1EE6\u016E\u0170\u01D3\u0214\u0216\u01AF\u1EEA\u1EE8\u1EEE\u1EEC\u1EF0\u1EE4\u1E72\u0172\u1E76\u1E74\u0244'},
	{'base':'V', 'letters':'\u0056\u24CB\uFF36\u1E7C\u1E7E\u01B2\uA75E\u0245'},
	{'base':'VY','letters':'\uA760'},
	{'base':'W', 'letters':'\u0057\u24CC\uFF37\u1E80\u1E82\u0174\u1E86\u1E84\u1E88\u2C72'},
	{'base':'X', 'letters':'\u0058\u24CD\uFF38\u1E8A\u1E8C'},
	{'base':'Y', 'letters':'\u0059\u24CE\uFF39\u1EF2\u00DD\u0176\u1EF8\u0232\u1E8E\u0178\u1EF6\u1EF4\u01B3\u024E\u1EFE'},
	{'base':'Z', 'letters':'\u005A\u24CF\uFF3A\u0179\u1E90\u017B\u017D\u1E92\u1E94\u01B5\u0224\u2C7F\u2C6B\uA762'},
	{'base':'a', 'letters':'\u0061\u24D0\uFF41\u1E9A\u00E0\u00E1\u00E2\u1EA7\u1EA5\u1EAB\u1EA9\u00E3\u0101\u0103\u1EB1\u1EAF\u1EB5\u1EB3\u0227\u01E1\u00E4\u01DF\u1EA3\u00E5\u01FB\u01CE\u0201\u0203\u1EA1\u1EAD\u1EB7\u1E01\u0105\u2C65\u0250'},
	{'base':'aa','letters':'\uA733'},
	{'base':'ae','letters':'\u00E6\u01FD\u01E3'},
	{'base':'ao','letters':'\uA735'},
	{'base':'au','letters':'\uA737'},
	{'base':'av','letters':'\uA739\uA73B'},
	{'base':'ay','letters':'\uA73D'},
	{'base':'b', 'letters':'\u0062\u24D1\uFF42\u1E03\u1E05\u1E07\u0180\u0183\u0253'},
	{'base':'c', 'letters':'\u0063\u24D2\uFF43\u0107\u0109\u010B\u010D\u00E7\u1E09\u0188\u023C\uA73F\u2184'},
	{'base':'d', 'letters':'\u0064\u24D3\uFF44\u1E0B\u010F\u1E0D\u1E11\u1E13\u1E0F\u0111\u018C\u0256\u0257\uA77A'},
	{'base':'dz','letters':'\u01F3\u01C6'},
	{'base':'e', 'letters':'\u0065\u24D4\uFF45\u00E8\u00E9\u00EA\u1EC1\u1EBF\u1EC5\u1EC3\u1EBD\u0113\u1E15\u1E17\u0115\u0117\u00EB\u1EBB\u011B\u0205\u0207\u1EB9\u1EC7\u0229\u1E1D\u0119\u1E19\u1E1B\u0247\u025B\u01DD'},
	{'base':'f', 'letters':'\u0066\u24D5\uFF46\u1E1F\u0192\uA77C'},
	{'base':'g', 'letters':'\u0067\u24D6\uFF47\u01F5\u011D\u1E21\u011F\u0121\u01E7\u0123\u01E5\u0260\uA7A1\u1D79\uA77F'},
	{'base':'h', 'letters':'\u0068\u24D7\uFF48\u0125\u1E23\u1E27\u021F\u1E25\u1E29\u1E2B\u1E96\u0127\u2C68\u2C76\u0265'},
	{'base':'hv','letters':'\u0195'},
	{'base':'i', 'letters':'\u0069\u24D8\uFF49\u00EC\u00ED\u00EE\u0129\u012B\u012D\u00EF\u1E2F\u1EC9\u01D0\u0209\u020B\u1ECB\u012F\u1E2D\u0268\u0131'},
	{'base':'j', 'letters':'\u006A\u24D9\uFF4A\u0135\u01F0\u0249'},
	{'base':'k', 'letters':'\u006B\u24DA\uFF4B\u1E31\u01E9\u1E33\u0137\u1E35\u0199\u2C6A\uA741\uA743\uA745\uA7A3'},
	{'base':'l', 'letters':'\u006C\u24DB\uFF4C\u0140\u013A\u013E\u1E37\u1E39\u013C\u1E3D\u1E3B\u017F\u0142\u019A\u026B\u2C61\uA749\uA781\uA747'},
	{'base':'lj','letters':'\u01C9'},
	{'base':'m', 'letters':'\u006D\u24DC\uFF4D\u1E3F\u1E41\u1E43\u0271\u026F'},
	{'base':'n', 'letters':'\u006E\u24DD\uFF4E\u01F9\u0144\u00F1\u1E45\u0148\u1E47\u0146\u1E4B\u1E49\u019E\u0272\u0149\uA791\uA7A5'},
	{'base':'nj','letters':'\u01CC'},
	{'base':'o', 'letters':'\u006F\u24DE\uFF4F\u00F2\u00F3\u00F4\u1ED3\u1ED1\u1ED7\u1ED5\u00F5\u1E4D\u022D\u1E4F\u014D\u1E51\u1E53\u014F\u022F\u0231\u00F6\u022B\u1ECF\u0151\u01D2\u020D\u020F\u01A1\u1EDD\u1EDB\u1EE1\u1EDF\u1EE3\u1ECD\u1ED9\u01EB\u01ED\u00F8\u01FF\u0254\uA74B\uA74D\u0275'},
	{'base':'oi','letters':'\u01A3'},
	{'base':'ou','letters':'\u0223'},
	{'base':'oo','letters':'\uA74F'},
	{'base':'p','letters':'\u0070\u24DF\uFF50\u1E55\u1E57\u01A5\u1D7D\uA751\uA753\uA755'},
	{'base':'q','letters':'\u0071\u24E0\uFF51\u024B\uA757\uA759'},
	{'base':'r','letters':'\u0072\u24E1\uFF52\u0155\u1E59\u0159\u0211\u0213\u1E5B\u1E5D\u0157\u1E5F\u024D\u027D\uA75B\uA7A7\uA783'},
	{'base':'s','letters':'\u0073\u24E2\uFF53\u00DF\u015B\u1E65\u015D\u1E61\u0161\u1E67\u1E63\u1E69\u0219\u015F\u023F\uA7A9\uA785\u1E9B'},
	{'base':'t','letters':'\u0074\u24E3\uFF54\u1E6B\u1E97\u0165\u1E6D\u021B\u0163\u1E71\u1E6F\u0167\u01AD\u0288\u2C66\uA787'},
	{'base':'tz','letters':'\uA729'},
	{'base':'u','letters': '\u0075\u24E4\uFF55\u00F9\u00FA\u00FB\u0169\u1E79\u016B\u1E7B\u016D\u00FC\u01DC\u01D8\u01D6\u01DA\u1EE7\u016F\u0171\u01D4\u0215\u0217\u01B0\u1EEB\u1EE9\u1EEF\u1EED\u1EF1\u1EE5\u1E73\u0173\u1E77\u1E75\u0289'},
	{'base':'v','letters':'\u0076\u24E5\uFF56\u1E7D\u1E7F\u028B\uA75F\u028C'},
	{'base':'vy','letters':'\uA761'},
	{'base':'w','letters':'\u0077\u24E6\uFF57\u1E81\u1E83\u0175\u1E87\u1E85\u1E98\u1E89\u2C73'},
	{'base':'x','letters':'\u0078\u24E7\uFF58\u1E8B\u1E8D'},
	{'base':'y','letters':'\u0079\u24E8\uFF59\u1EF3\u00FD\u0177\u1EF9\u0233\u1E8F\u00FF\u1EF7\u1E99\u1EF5\u01B4\u024F\u1EFF'},
	{'base':'z','letters':'\u007A\u24E9\uFF5A\u017A\u1E91\u017C\u017E\u1E93\u1E95\u01B6\u0225\u0240\u2C6C\uA763'}
];

var diacriticsMap = {};
for (var i=0; i < defaultDiacriticsRemovalap.length; i++){
	var letters = defaultDiacriticsRemovalap[i].letters;
	for (var j=0; j < letters.length ; j++){
		diacriticsMap[letters[j]] = defaultDiacriticsRemovalap[i].base;
	}
}
String.prototype.removeAccents = function() {
	return this.replace(/[^\u0000-\u007E]/g, function(a){
	   return diacriticsMap[a] || a;
	});
}

var g_instancetype = window.InstanceType;

var g_font = {};
var g_font_cache = {};
var g_fdsize = 12;
var g_fontDpi = 1;

var g_font_specs = [];
(function () {
    function add(name, family, offset, style) {
        g_font_specs.push({ name: name, family: family, offset: offset, style: style });
    }
    add('normal', 'normal', 0, 'normal');
    add('min1', 'normal', -1, 'normal');
    add('min2', 'normal', -2, 'normal');
    for (var i = 1; i <= 7; i++) add('plus' + i, 'normal', i, 'normal');
    add('plus10', 'normal', 10, 'normal');
    add('bold', 'semibold', 0, 'bold');
    add('boldplus1', 'semibold', 1, 'bold');
})();

function g_font_family(kind) {
    if (kind === 'semibold') return g_fname_semibold;
    return g_fname;
}
function g_font_style(kind) {
    if (kind === 'bold') return g_fstyle_bold;
    return g_fstyle;
}
function eoleFontDpiFactor(cuiFont) {
	var need = 1;
	try {
		var f = (typeof EoleScaling !== 'undefined') ? EoleScaling.getFactor() : 1;
		if (!(f > 1.001)) return 1;
		var applied = 1;
		try {
			var bmp = gdi.CreateImage(8, 8);
			var gr = bmp.GetGraphics();
			var spec = 'Eole HiDPI 0123456789';
			var hCui = gr.CalcTextHeight(spec, cuiFont);
			var hOwn = gr.CalcTextHeight(spec, gdi.Font(g_fname || 'Microsoft YaHei UI', g_fsize, 0));
			bmp.ReleaseGraphics(gr);
			if (hCui > 0 && hOwn > 0 && hCui > hOwn * 1.02) applied = hCui / hOwn;
		} catch (eM0) {   }
		need = f / applied;
		if (!(need > 1.02)) return 1;
		if (need > 3) need = 3;
		need = Math.round(need * 100) / 100;
	} catch (e0) { need = 1; }
	return need;
}
function g_font_build(spec) {
    if (!g_fname || typeof g_fsize !== 'number' || isNaN(g_fsize)) return null;
    var base = (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize;
    var mul = (typeof g_fontDpi === 'number' && g_fontDpi > 0) ? g_fontDpi : 1;
    var off = Math.round(spec.offset * mul);
    return gdi.Font(g_font_family(spec.family), Math.max(1, base + off), g_font_style(spec.style));
}
(function () {
    for (var i = 0; i < g_font_specs.length; i++) {
        (function (spec) {
            Object.defineProperty(g_font, spec.name, {
                enumerable: true,
                configurable: true,
                get: function () {
                    if (!Object.prototype.hasOwnProperty.call(g_font_cache, spec.name)) {
                        g_font_cache[spec.name] = g_font_build(spec);
                    }
                    return g_font_cache[spec.name];
                }
            });
        })(g_font_specs[i]);
    }
})();
var TS_FONT_STATE_PATH = (typeof fb !== 'undefined' && fb.ProfilePath) ? (fb.ProfilePath + 'Eole\\font-state.txt') : '';
function tsReadFontState() {
	var mode = -1, fam = '';
	try {
		var raw = TS_FONT_STATE_PATH ? String(utils.ReadUTF8(TS_FONT_STATE_PATH) || '') : '';
		if (raw) {
			var p = raw.indexOf('|');
			if (p > 0) {
				mode = Number(raw.substring(0, p));
				fam = raw.substring(p + 1).replace(/\r/g, '').replace(/\n/g, '').trim();
			}
		}
	} catch (eFR3) { mode = -1; fam = ''; }
	if (!isFinite(mode)) mode = -1;
	return { mode: mode, fam: fam };
}
function tsResolveFontFamily() {
	var st = tsReadFontState();
	var mode = st.mode;
	if (mode < 0) {
		try { mode = Number(window.GetProperty('全局·字体样式', 0)); } catch (eFR0) { mode = 0; }
	}
	if (!isFinite(mode) || mode < 0 || mode > 2) mode = 0;
	if (mode === 2) {
		var nm = st.fam;
		if (!nm) { try { nm = String(window.GetProperty('全局·字体名称', '') || ''); } catch (eFR1) { nm = ''; } }
		return nm || 'Microsoft YaHei UI';
	}
	if (mode === 1) {
		try {
			var f = (typeof g_instancetype !== 'undefined' && g_instancetype == 0) ? window.GetFontCUI(FontTypeCUI.items) : window.GetFontDUI(FontTypeDUI.playlists);
			if (f) { var dnm = String(f.Name || ''); if (dnm) return dnm; }
		} catch (eFR2) {   }
	}
	return 'Microsoft YaHei UI';
}
function fw_fontAdjustApply(v) {
	var n = Number(v);
	if (!isFinite(n)) n = 0;
	try { if (typeof globalProperties !== 'undefined' && globalProperties) globalProperties.fontAdjustement = n; } catch (eFA0) {   }
	try { window.SetProperty('全局·字体调整', n); } catch (eFA1) {   }
	try { if (typeof updateEoleTooltipFonts === 'function') updateEoleTooltipFonts(); } catch (eFA1b) {   }
	try { if (typeof get_font === 'function') get_font(); } catch (eFA2) {   }
	try { if (typeof tsFont === 'function') tsFont._f = null; } catch (eFA3) {   }
	try { if (typeof g_ts !== 'undefined' && g_ts) g_ts.rows = null; } catch (eFA4) {   }
	try { window.Repaint(); } catch (eFA5) {   }
	return n;
}
function fw_fontAdjustSet(v, broadcast) {
	var n = Number(v);
	if (!isFinite(n)) n = 0;
	if (broadcast !== false) {
		try { fw_notify('set_font', n); } catch (eFS3) {   }
	}
	return fw_fontAdjustApply(n);
}
function fw_scalingApplyMode(mode) {
	var v = Number(mode);
	if (!isFinite(v)) return false;
	v = Math.floor(v);
	if (v < 0) v = 0;
	if (v > 11) v = 11;
	try {
		if (typeof interface_scaling_mode !== 'undefined' && interface_scaling_mode) {
			if (v !== interface_scaling_mode.value && typeof eoleStateAdopt === 'function') eoleStateAdopt(interface_scaling_mode.key, v);
		}
	} catch (eScAdopt) {   }
	try {
		if (typeof EoleScaling !== 'undefined' && EoleScaling && typeof EoleScaling.onNotify === 'function')
			EoleScaling.onNotify('interface_scaling_mode', v);
	} catch (eSc0) {   }
	try { if (typeof interface_scaling_mode !== 'undefined' && interface_scaling_mode) interface_scaling_mode.value = v; } catch (eSc1) {   }
	try { if (typeof updateEoleTooltipFonts === 'function') updateEoleTooltipFonts(); } catch (eSc1b) {   }
	try { g_font_cache = {}; } catch (eSc2) {   }
	try { g_eoleGlyphCache = {}; } catch (eSc3) {   }
	return true;
}
function tsFontStepGlobal(dir) {
	var v = Number(globalProperties.fontAdjustement);
	if (!isFinite(v)) v = 0;
	if (dir === 0) v = 0;
	else v += (dir > 0 ? 1 : -1);
	try { v = Math.min(globalProperties.fontAdjustement_max, Math.max(globalProperties.fontAdjustement_min, v)); } catch (eFS1) {   }
	if (!isFinite(v)) v = 0;
	return fw_fontAdjustSet(v, true);
}
function get_font() {
    var default_font = null;

	if (g_instancetype == 0) {
		default_font = window.GetFontCUI(FontTypeCUI.items);
		g_font_headers = window.GetFontCUI(FontTypeCUI.labels);
	} else if (g_instancetype == 1) {
		default_font = window.GetFontDUI(FontTypeDUI.playlists);
		g_font_headers = window.GetFontDUI(FontTypeDUI.tabs);
	};
    try {
		g_fsize = default_font.Size;
		g_fstyle = 0;
		g_fstyle_light = 0;
		g_fstyle_bold = 1;
		var fam = tsResolveFontFamily();
		var fam_ok = false;
		try { fam_ok = utils.CheckFont(fam); } catch (eFC0) { fam_ok = false; }
		if (!fam_ok) fam = "Microsoft YaHei UI";
		g_fname = fam;
		g_fname_light = fam;
		g_fname_semibold = fam;
		try {
			if (utils.CheckFont(fam + " Light")) g_fname_light = fam + " Light";
			if (utils.CheckFont(fam + " Bold")) g_fname_semibold = fam + " Bold";
		} catch (eFC1) {   }
    } catch(e) {
        eoleLog("SMP Panel Error: Unable to use the default font. Using Arial font instead. "+e);
        g_fname = "arial";
        g_fname_light = "arial";
        g_fname_semibold = "arial";
        g_fsize = 14;
        g_fstyle = 0;
        g_fstyle_light = 0;
        g_fstyle_bold = 0;
    };
	globalProperties.fontAdjustement = Math.min(globalProperties.fontAdjustement_max,Math.max(globalProperties.fontAdjustement_min,globalProperties.fontAdjustement));
    g_fsize += globalProperties.fontAdjustement+properties.panelFontAdjustement;
	g_fontDpi = eoleFontDpiFactor(default_font);
	g_fdsize = (g_fontDpi > 1) ? Math.max(1, Math.round(g_fsize * g_fontDpi)) : g_fsize;
	g_font_cache = {};
	if(properties.darklayout) {
		g_font_light = gdi.Font(g_fname_light, g_fdsize, g_fstyle_light);
		g_font_lightmin1 = gdi.Font(g_fname_light, g_fdsize-1, g_fstyle_light);
	} else {
		g_font_light = g_font.normal;
		g_font_lightmin1 = gdi.Font(g_fname, g_fdsize-1, g_fstyle_light);		
    }
};

var EOLE_SCALE_FACTORS = [1, 1, 1.1, 1.25, 4 / 3, 1.5, 5 / 3, 1.75, 2, 2.25, 2.5, 3];
function eoleScaleFactorQuantize(f) {
	var v = Number(f);
	if (!(v > 1)) return 1;
	var best = 1, d = 1e9;
	for (var i = 0; i < EOLE_SCALE_FACTORS.length; ++i) {
		var dd = Math.abs(v - EOLE_SCALE_FACTORS[i]);
		if (dd < d) { d = dd; best = EOLE_SCALE_FACTORS[i]; }
	}
	return best;
}
function themeUiScale() {
	var s = 1;
	try {
		var pf = Number(properties.panelFontAdjustement);
		if (!isFinite(pf)) pf = 0;
		var base = g_fsize - Number(globalProperties.fontAdjustement || 0) - pf;
		if (base > 8 && g_fsize > base) s = g_fsize / base;
	} catch (eTS) { s = 1; }
	if (!(s > 1)) s = 1;
	var df = 1;
	try { df = (typeof EoleScaling !== 'undefined') ? EoleScaling.getFactor() : 1; } catch (eDF) {   }
	if (df > s) s = df;
	if (s > 3) s = 3;
	return Math.max(1, Math.round(s * 20) / 20);
}
function eolePx(n) {
	try { return (typeof EoleScaling !== 'undefined') ? EoleScaling.scale(n) : n; } catch (eP) {   }
	return n;
}
function eoleFontPx(n) {
	var f = 1;
	try { f = (typeof g_fontDpi === 'number' && g_fontDpi > 0) ? g_fontDpi : 1; } catch (eFPX) { f = 1; }
	return Math.max(1, Math.round(n * f));
}
var g_eoleGlyphCache = {};
function eoleGlyphFont(px, family) {
	var fam = family || 'Segoe Fluent Icons';
	var sz = eoleFontPx(px);
	var key = fam + '@' + sz;
	if (!g_eoleGlyphCache[key]) {
		try { g_eoleGlyphCache[key] = gdi.Font(fam, sz, 0); } catch (eGL) { g_eoleGlyphCache[key] = null; }
	}
	return g_eoleGlyphCache[key];
}
function eoleFactor() {
	try { return (typeof EoleScaling !== 'undefined') ? EoleScaling.getFactor() : 1; } catch (eF) {   }
	return 1;
}
function eoleGlyphScale() {
	var s = 1;
	try { s = glyphUiScale(); } catch (eGS1) { s = 1; }
	if (!(s > 0)) s = 1;
	var d = 1;
	try { if (typeof g_fontDpi === 'number' && g_fontDpi > 0) d = g_fontDpi; } catch (eGS2) { d = 1; }
	if (!(d > 1)) d = 1;
	var v = Math.max(1, s, d);
	if (v > 3) v = 3;
	return Math.round(v * 100) / 100;
}
function eoleGlyphPx(n) {
	var v = Number(n);
	if (!(v > 0)) return 0;
	return Math.max(1, Math.round(v * eoleGlyphScale()));
}
function themeRebuildImages() {
	try { if (typeof build_images === "function") build_images(); } catch (eBI) {   }
	try { if (typeof get_images === "function") get_images(); } catch (eGI) {   }
}

function FormatCover(image, w, h, rawBitmap, callID, keepratio, resize_qlty) {
	var keepratio = typeof keepratio !== 'undefined' ? keepratio : false;		
	var resize_qlty = typeof resize_qlty !== 'undefined' ? resize_qlty : globalProperties.ResizeQLY;		
	if(!image || w<=0 || h<=0) return image;
	if(rawBitmap) {
		return image.Resize(w, h, resize_qlty).CreateRawBitmap();
	} else if(!keepratio){
		return image.Resize(w, h, resize_qlty);
	} else {	
		if(image.Height>=image.Width) {
			var ratio = image.Width / image.Height;
			var pw = w * ratio;
			var ph = h;
		} else {
			var ratio = image.Height / image.Width;
			var pw = w;
			var ph = h * ratio;
		};		
		return image.Resize(pw, ph, resize_qlty);
	}
};
function isImage(variable){
	return (typeof variable == 'object' && variable!=null)
}
function isValidHandle(variable){
	try{
		return (typeof variable.RawPath=='string');
	} catch(e){
		return false;
	}
}
function eoleCleanArtistName(s, max) {
	var t = String(s == null ? '' : s)
		.replace(/[\\\/:*?"<>|]/g, ' ')
		.replace(/[\x00-\x1F]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/[. ]+$/, '');
	max = max || 40;
	if (t.length > max) t = t.slice(0, max).replace(/[. ]+$/, '');
	if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(t)) t = '_' + t;
	return t;
}
function process_cachekey(metadb, titleformat, str){
	var titleformat = typeof titleformat !== 'undefined' ? titleformat : globalProperties.tf_crc;
	try{
		var str = typeof str !== 'undefined' ? str : titleformat.EvalWithMetadb(metadb);
	} catch(e){var str = "";}

    var str_return = "";
    str = str.toLowerCase();
    var len = str.length;
    for(var i  = 0;i < len; i++){
        var charcode = str.charCodeAt(i);
        if(charcode > 96 && charcode < 123)
            str_return += str.charAt(i);
        else if(charcode > 47 && charcode < 58)
            str_return += str.charAt(i);
    };
    return str;
};
function check_cache(metadb, albumIndex, crc){
	var crc = typeof crc !== 'undefined' ? crc : brw.groups[albumIndex].cachekey;
	var filename = cover_img_cache+"\\"+crc+"."+globalProperties.ImageCacheExt;
	if(crc=="undefined") return false;
    if(g_files.FileExists(filename)) {
        return filename;
    };
    return false;
};
function delete_file_cache(metadb, albumIndex, crc, delete_at_startup){
	var crc = typeof crc !== 'undefined' ? crc : brw.groups[albumIndex].cachekey;
	var filename = cover_img_cache+"\\"+crc+"."+globalProperties.ImageCacheExt;
    if(g_files.FileExists(filename)) {
		try {
			g_files.DeleteFile(filename);
		} catch(e) {
			already_asked_to_delete = false;
			crc_array = properties.deleteSpecificImageCache.split("|");
			for(var i = 0; i < crc_array.length; i++) {
				if(crc==crc_array[i]) already_asked_to_delete = true;
			}
			if(!already_asked_to_delete){
				if(properties.deleteSpecificImageCache!="")	properties.deleteSpecificImageCache=properties.deleteSpecificImageCache+"|";
				properties.deleteSpecificImageCache = properties.deleteSpecificImageCache + crc;
				window.SetProperty("封面·待删除缓存的键(下次启动)", properties.deleteSpecificImageCache);
			}
			if(delete_at_startup && delete_at_startup==true)
				HtmlMsg("无法删除此文件", "无法删除该缓存封面。\n请关闭 foobar 后手动删除以下文件：\n\n"+cover_img_cache + "\\" + crc, "确定");
			else
				HtmlMsg("无法删除此文件", "该缓存封面当前无法从 foobar 刷新（文件被占用），foobar 会在下次启动时尝试刷新", "确定");
		};
        return true;
    };
    return false;
};

function delete_full_cache(){
	if(globalProperties.deleteDiskCache) {
		g_files.DeleteFolder(cover_img_cache,true);
		timer_create_folder = setTimeout(function(){
			if(!g_files.FolderExists(cover_img_cache))
			g_files.CreateFolder(cover_img_cache);
			clearTimeout(timer_create_folder);
			timer_create_folder = false;
		},150);
		globalProperties.deleteDiskCache=false;
		window.SetProperty("封面·下次启动时删除缓存", false);
	} else {
		function delete_confirmation(status, confirmed) {
			if(confirmed){
				window.SetProperty("封面·下次启动时删除缓存", true);
				fb.Exit();
			}
		}
		var QuestionString = "确定要完全重置图像缓存吗？\n确认后，图像缓存将在下次启动时重新建立。foobar 将退出，请手动重新启动。";
		HtmlDialog("请确认", QuestionString, '是', '否', delete_confirmation);
	}
}
function load_image_from_cache(filename){
	try{
        var tdi = gdi.LoadImageAsync(window.ID, filename);
        return tdi;
	} catch(e){
		return -1;
	}
};
function load_image_from_cache_direct(filename){
	try{
        var img = gdi.Image(filename);
        return img;
	} catch(e){
		return -1;
	}
};
function get_albumArt(metadb,cachekey){
	var cachekey = typeof cachekey !== 'undefined' ? cachekey : process_cachekey(metadb);
	try{var artwork_img = g_image_cache.cachelist[cachekey];}catch (e) {   }
	if ((typeof(artwork_img) == "undefined" || artwork_img == null) && globalProperties.enableDiskCache) {
		var cache_filename = check_cache(metadb, 0, cachekey);
		if(cache_filename) {
			artwork_img = load_image_from_cache_direct(cache_filename);
		} else {
			artwork_img = utils.GetAlbumArtV2(metadb, AlbumArtId.front);
			if(!isImage(artwork_img)) {
				artwork_img = get_fallbackCover(metadb);
			}
		}
	}
	return artwork_img;
}
function get_fallbackCover(metadb, tracktype){
	var tracktype = typeof tracktype !== 'undefined' ? tracktype : TrackType(metadb);
	if(tracktype < 2) {
		return globalProperties.nocover_img;
	} else {
		return globalProperties.stream_img;
	}
}
const get_albumArt_async = async(metadb, albumIndex, cachekey, need_stub, only_embed, no_load, addArgs) =>
{
	need_stub = true;
	only_embed = false;
	no_load = false;
	var _isStreamTrack = false;
	try { var _tt = TrackType(metadb); _isStreamTrack = (_tt === 2 || _tt === 3); } catch (eST) { _isStreamTrack = false; }
    if (!metadb || g_image_cache.loadCounter>2 || window.TotalMemoryUsage>window.MemoryLimit*0.8) {
		if(g_image_cache.loadCounter>2 && !timers.loadCounterReset){
			timers.loadCounterReset = setTimeout(function() {
				if(g_image_cache.loadCounter!=0){
					g_image_cache.loadCounter = 0;
					window.Repaint();
				}
				clearTimeout(timers.loadCounterReset);
				timers.loadCounterReset = false;
			}, 3000);
		}
		freeCacheMemory();
        return;
    }
	g_image_cache.loadCounter++;			
    let result = await utils.GetAlbumArtAsyncV2(0, metadb, AlbumArtId.front, need_stub, only_embed, no_load);
	try {
		if(isImage(result.image)) {
			if(properties.disableCoverCache !== true && !_isStreamTrack) save_image_to_cache(result.image, albumIndex, cachekey, metadb);
			if (_isStreamTrack && typeof brw == "object" && brw && brw.groups && albumIndex >= 0 && brw.groups[albumIndex]) {
				var _sg = brw.groups[albumIndex];
				_sg.cover_img = result.image;
				_sg.load_requested = 2;
				_sg.cover_type = 1;
				_sg.cover_img_mask = false;
				_sg.cover_formated = false;
				_sg.mask_applied = false;
				_sg.is_fallback = false;
				_sg.lx_cover_file = '';
				if (typeof brw.repaint === 'function') brw.repaint();
			}
			if (typeof g_cover == "object") {
				if(addArgs && addArgs.isplaying) g_cover.setArtwork(result.image,true,false,addArgs.isplaying,metadb,cachekey);
				else g_cover.setArtwork(result.image,true,false,false,metadb,cachekey);
				window.Repaint();
			}
		} else if (typeof brw == "object" && albumIndex>=0) {
			if(typeof brw.groups[albumIndex] == "undefined" || (brw.groups[albumIndex].cachekey!= cachekey && brw.groups[albumIndex].cachekey_album!= cachekey)){
				var img = get_fallbackCover(metadb,undefined);
				g_image_cache.addToCache(img,cachekey);
			} else {
				brw.groups[albumIndex].cover_img = get_fallbackCover(metadb,(brw.groups[albumIndex].tracktype<0?undefined:brw.groups[albumIndex].tracktype));
				brw.groups[albumIndex].is_fallback = true;
				if(properties.panelName=="graphicbrowser") brw.groups[albumIndex].cover_img_full = brw.groups[albumIndex].cover_img;
				brw.groups[albumIndex].load_requested = 2;
				brw.repaint();
			}
		} else if (typeof g_cover == "object") {
			img = get_fallbackCover(metadb,undefined);
			g_cover.setArtwork(img,true,false,addArgs.isplaying,metadb,cachekey);
			window.Repaint();
		}
	} catch (e){
	}
	g_image_cache.loadCounter--;
};

function save_image_to_cache(image, albumIndex, cachekey, metadb){
	cachekey = typeof cachekey !== 'undefined' ? cachekey : false;
	if(!cachekey && typeof(brw) !== "undefined") var crc = brw.groups[albumIndex].cachekey;
	else var crc = cachekey;
	var save2cache = true;
	if(cachekey == "undefined") {
		var save2cache = false;
		cachekey = metadb.RawPath;
	}
	var filename = cover_img_cache+"\\"+crc+"."+globalProperties.ImageCacheExt;
    if(freeCacheMemory()) return;
	try {
		if(image.Width>globalProperties.coverCacheWidthMax || image.Height>globalProperties.coverCacheWidthMax) {
			image = FormatCover(image, globalProperties.coverCacheWidthMax, globalProperties.coverCacheWidthMax, false, "save_image_to_cache", true, 3);
		}		
		if(!g_files.FileExists(filename) && save2cache){
			image.SaveAs(cover_img_cache+"\\"+crc+"."+globalProperties.ImageCacheExt, globalProperties.ImageCacheFileType);
		}
		if (typeof brw == "object" && albumIndex>=0) {
			brw.groups[albumIndex].cover_img = image;			
			brw.groups[albumIndex].load_requested = 2;
			brw.groups[albumIndex].mask_applied = false;
			brw.groups[albumIndex].cover_formated = false;
			g_image_cache.addToCache(image,cachekey);
			brw.repaint();
		}
	} catch (e) {   }
	if (typeof brw == "object") brw.repaint();
}
function createDragText(line1, line2, cover_size){
	var drag_img = gdi.CreateImage(cover_size, cover_size);

    var gb = drag_img.GetGraphics();
	gb.SetTextRenderingHint(2);
	gb.SetSmoothingMode(1);
	var text1_width = gb.CalcTextWidth(line1, g_font.boldplus1);
	var text2_width = gb.CalcTextWidth(line2, g_font.min1);
	var rectangle_width = Math.min(Math.max(text1_width,text2_width),cover_size-40);

	var sep_width = Math.min(text1_width,text2_width)+10;
	gb.FillSolidRect(Math.round((cover_size-rectangle_width-40)/2),cover_size-75,rectangle_width+40,30,colors.dragimage_bg);
	gb.FillSolidRect(Math.round((cover_size-rectangle_width-40)/2),cover_size-45,rectangle_width+40,30,colors.dragimage_bg);

	gb.FillGradRect(Math.round((cover_size-rectangle_width-40)/2)+Math.round((rectangle_width+40-sep_width)/2),cover_size-45,sep_width, 1, 0, colors.dragimage_gradline1, colors.dragimage_gradline2, 0.5);
	gb.DrawRect(Math.round((cover_size-rectangle_width-40)/2),cover_size-75,rectangle_width+39,59,1,colors.dragimage_border);

	eoleDrawTextCompat(gb, line1, g_font.boldplus1,  colors.dragimage_text, 10, cover_size-75, cover_size-20, 30, DT_CENTER | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
	eoleDrawTextCompat(gb, line2, g_font.min1,  colors.dragimage_text, 10, cover_size-45, cover_size-20, 30, DT_CENTER | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
	drag_img.ReleaseGraphics(gb);

	return drag_img;
};
function createDragImg(img, cover_size, count){
	var drag_zone_size = 220;
	var drag_img = gdi.CreateImage(drag_zone_size, drag_zone_size);
	var left_padding = top_padding = Math.round((drag_zone_size - cover_size)/2);
	var top_padding = drag_zone_size - cover_size-15;
	var text_height = 25;
    var gb = drag_img.GetGraphics();
	gb.SetTextRenderingHint(2);
	gb.SetSmoothingMode(0);
	if(isImage(img)) gb.DrawImage(img, left_padding, top_padding, cover_size, cover_size, 0, 0, img.Width, img.Height);
    gb.FillSolidRect(left_padding, top_padding, cover_size, cover_size, colors.dragcover_overlay);
	gb.FillSolidRect(left_padding,top_padding+cover_size-text_height,cover_size,text_height,colors.dragimage_bg);
	gb.DrawRect(left_padding, top_padding, cover_size-1, cover_size-1, 1.0,colors.dragimage_border);
	eoleDrawTextCompat(gb, count+" tracks", g_font.min1,  colors.dragimage_text, left_padding, top_padding+cover_size-text_height, cover_size, text_height, DT_CENTER | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
	drag_img.ReleaseGraphics(gb);

	return drag_img;
};
function freeCacheMemory(force){
	force = typeof force !== 'undefined' ? force : false;	
	if(window.TotalMemoryUsage>window.MemoryLimit*0.8 || force) {
		g_image_cache.resetCache();
		if(typeof brw !== 'undefined') brw.freeMemory();
		fw_notify("resetCache",true);
		return true;
	}
	return false;
}
var IMAGE_CACHE_MAX_ITEMS = 400;
function imageCacheLruTouch(cache, key, cap) {
	try {
		if (!cache || key == null || key === "undefined") return;
		var max = cap || IMAGE_CACHE_MAX_ITEMS;
		if (!cache._lruKeys) cache._lruKeys = [];
		var at = -1;
		for (var i = 0; i < cache._lruKeys.length; ++i) {
			if (cache._lruKeys[i] === key) { at = i; break; }
		}
		if (at >= 0) cache._lruKeys.splice(at, 1);
		cache._lruKeys.push(key);
		while (cache._lruKeys.length > max) {
			var dead = cache._lruKeys.shift();
			try { if (cache.cachelist) delete cache.cachelist[dead]; } catch (eDel) {   }
		}
	} catch (eLru) {   }
}
var eoleRadioLogoMapCache = null;
var eoleRadioLogoMetaCache = Object.create(null);
var eoleRadioLogoImgCache = Object.create(null);
var eoleRadioLogoImgOrder = [];
var eoleRadioTFTitle = null;
var eoleRadioTFArtist = null;
var eoleRadioTFFilename = null;

function eoleRadioLogoDir() {
	var root = '';
	try { root = String(fb.ProfilePath || '').replace(/[\\\/]+$/, ''); } catch (e0) { root = ''; }
	return root ? (root + '\\Eole\\image\\radio icons') : '';
}

function eoleRadioLogoNorm(s) {
	s = String(s || '');
	s = s.replace(/\.(jpe?g|png|webp|bmp|gif)$/i, '');
	try { s = s.normalize('NFKC'); } catch (e0) {   }
	s = s.toLowerCase();
	s = s.replace(/[\s\u3000·•\-_—–#＃:：,，.。!！?？'"“”‘’()（）\[\]【】{}<>&＆\/\\|]/g, '');
	return s;
}

function eoleRadioLogoVariants(s) {
	var base = eoleRadioLogoNorm(s);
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

function eoleRadioLogoPrefer(a, b) {
	if (!b) return a;
	if (!a) return b;
	var ap = /\.png$/i.test(a);
	var bp = /\.png$/i.test(b);
	if (bp && !ap) return b;
	return a;
}

function eoleRadioLogoMap() {
	if (eoleRadioLogoMapCache) return eoleRadioLogoMapCache;
	var map = { exact: Object.create(null), alias: Object.create(null) };
	var dir = eoleRadioLogoDir();
	var files = [];
	if (dir) {
		try { files = utils.Glob(dir + '\\*') || []; } catch (e0) { files = []; }
	}
	for (var i = 0; i < files.length; i++) {
		var fp = String(files[i] || '');
		var bn = fp.replace(/^.*[\\\/]/, '');
		if (!/\.(jpe?g|png|webp|bmp|gif)$/i.test(bn)) continue;
		var stem = bn.replace(/\.[^.]+$/, '');
		var ex = eoleRadioLogoNorm(stem);
		if (!ex) continue;
		map.exact[ex] = eoleRadioLogoPrefer(map.exact[ex], fp);
		var vs = eoleRadioLogoVariants(stem);
		for (var j = 0; j < vs.length; j++) {
			if (vs[j] !== ex) map.alias[vs[j]] = eoleRadioLogoPrefer(map.alias[vs[j]], fp);
		}
	}
	eoleRadioLogoMapCache = map;
	return map;
}

function eoleRadioLogoLookup(title) {
	var t = String(title || '').replace(/^\s+|\s+$/g, '');
	if (!t || /^https?:\/\//i.test(t)) return '';
	var ex = eoleRadioLogoNorm(t);
	if (!ex) return '';
	var map = eoleRadioLogoMap();
	if (map.exact[ex]) return map.exact[ex];
	var vs = eoleRadioLogoVariants(t);
	for (var i = 0; i < vs.length; i++) {
		var v = vs[i];
		if (map.exact[v]) return map.exact[v];
		if (map.alias[v]) return map.alias[v];
	}
	return '';
}

function eoleRadioLogoTitle(metadb) {
	var t = '';
	try {
		if (!eoleRadioTFTitle) eoleRadioTFTitle = fb.TitleFormat('%title%');
		t = String(eoleRadioTFTitle.EvalWithMetadb(metadb) || '');
	} catch (e0) { t = ''; }
	if (!t || /^https?:\/\//i.test(t)) {
		try {
			if (!eoleRadioTFArtist) eoleRadioTFArtist = fb.TitleFormat('%artist%');
			var ar = String(eoleRadioTFArtist.EvalWithMetadb(metadb) || '');
			if (ar && !/^https?:\/\//i.test(ar)) t = ar;
		} catch (e1) {   }
	}
	if (!t || /^https?:\/\//i.test(t)) {
		try {
			if (!eoleRadioTFFilename) eoleRadioTFFilename = fb.TitleFormat('%filename%');
			t = String(eoleRadioTFFilename.EvalWithMetadb(metadb) || '').replace(/\.(m3u8?|pls|aac|mp3)$/i, '');
		} catch (e2) { t = ''; }
	}
	return String(t || '').replace(/^\s+|\s+$/g, '');
}

function eoleRadioLogoFile(metadb) {
	if (!metadb) return '';
	var rp = '';
	try { rp = String(metadb.RawPath || ''); } catch (e0) { rp = ''; }
	if (rp && Object.prototype.hasOwnProperty.call(eoleRadioLogoMetaCache, rp)) {
		return eoleRadioLogoMetaCache[rp];
	}
	var file = eoleRadioLogoLookup(eoleRadioLogoTitle(metadb));
	if (rp) eoleRadioLogoMetaCache[rp] = file;
	return file;
}

function eoleRadioLogoImage(metadb) {
	var file = eoleRadioLogoFile(metadb);
	if (!file) return null;
	var key = file.toLowerCase();
	var cached = eoleRadioLogoImgCache[key];
	if (cached) return cached;
	var img = null;
	try { img = gdi.Image(file); } catch (e0) { img = null; }
	if (!img) return null;
	eoleRadioLogoImgCache[key] = img;
	eoleRadioLogoImgOrder.push(key);
	while (eoleRadioLogoImgOrder.length > 96) {
		var dead = eoleRadioLogoImgOrder.shift();
		if (dead !== key) {
			try { delete eoleRadioLogoImgCache[dead]; } catch (e1) {   }
		}
	}
	return img;
}


var EOLE_LX_COVER_MAP = null;
var EOLE_LX_COVER_MAP_PATH = '';

function eoleLxCoverDefaultMapPath() {
	try {
		var root = String(fb.ProfilePath || '');
		if (!root) return '';
		root = root.replace(/[\\\/]+$/, '');
		return root + '\\Lxbox\\cache\\covers\\map.json';
	} catch (e) { return ''; }
}

function eoleLxCoverFileExists(p) {
	try {
		if (!p) return false;
		if (typeof g_files !== 'undefined' && g_files && g_files.FileExists(p)) return true;
		if (typeof utils !== 'undefined' && utils && typeof utils.FileExists === 'function' && utils.FileExists(p)) return true;
	} catch (e) {   }
	return false;
}

function eoleLxCoverIsBridgeUrl(raw) {
	return /\/lx\/play\/[^?]+/i.test(String(raw || ''));
}

function eoleLxCoverMapLoad() {
	var p = EOLE_LX_COVER_MAP_PATH || eoleLxCoverDefaultMapPath();
	var m = {};
	try {
		if (p && eoleLxCoverFileExists(p)) {
			var txt = String(utils.ReadTextFile(p, 65001) || '');
			if (txt) {
				txt = txt.replace(/^\uFEFF/, '');
				var j = JSON.parse(txt);
				if (j && typeof j === 'object') {
					for (var k in j) {
						if (Object.prototype.hasOwnProperty.call(j, k)) m[k] = j[k];
					}
				}
			}
		}
	} catch (e) { m = {}; }
	EOLE_LX_COVER_MAP_PATH = p;
	EOLE_LX_COVER_MAP = m;
	return m;
}

function eoleLxCoverReload(mapFile) {
	if (typeof mapFile === 'string' && mapFile) EOLE_LX_COVER_MAP_PATH = mapFile;
	EOLE_LX_COVER_MAP = null;
	return eoleLxCoverMapLoad();
}

var EOLE_VIDEO_COVER_SIG = String(fb.ProfilePath || '').replace(/[\\\/]+$/, '') + '\\webview-ui\\Eole\\.Eole_frame';
var EOLE_VIDEO_COVER_DIR = String(fb.ProfilePath || '').replace(/[\\\/]+$/, '') + '\\webview-ui\\Eole\\video-covers';

function eoleVideoCoverKeyHash(raw) {
	var s = String(raw || '').replace(/^\s+|\s+$/g, '').toLowerCase();
	var h = 5381;
	for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; }
	var h2 = 52711;
	for (var j = s.length - 1; j >= 0; j--) { h2 = ((h2 << 5) + h2 + s.charCodeAt(j)) >>> 0; }
	return ('00000000' + h.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
}

function eoleVideoStreamKey(raw) {
	var u = String(raw || '').replace(/^\s+|\s+$/g, '');
	if (!u) return '';
	u = u.replace(/^file:\/{2,3}/i, '').replace(/^https?:\/\//i, '');
	var q = u.indexOf('?');
	if (q >= 0) u = u.slice(0, q);
	var h = u.indexOf('#');
	if (h >= 0) u = u.slice(0, h);
	return u.replace(/\\/g, '/').toLowerCase();
}

function eoleVideoCoverCachePath(key) {
	var k = eoleVideoStreamKey(key);
	if (!k) return '';
	return EOLE_VIDEO_COVER_DIR + '\\' + eoleVideoCoverKeyHash(k) + '.jpg';
}

/* 旧版按原始地址（保留协议/查询串/反斜杠）小写哈希的封面路径，只读兼容 */
function eoleVideoCoverLegacyCachePath(key) {
	var k = String(key || '').replace(/^\s+|\s+$/g, '').toLowerCase();
	if (!k) return '';
	return EOLE_VIDEO_COVER_DIR + '\\' + eoleVideoCoverKeyHash(k) + '.jpg';
}

function eoleVideoFrameCoverLookup(metadb) {
	try {
		if (!metadb) return '';
		var candidates = [];
		try { var rp = String(metadb.RawPath || '').replace(/^\s+|\s+$/g, ''); if (rp) candidates.push(rp); } catch (eR0) {   }
		try { var pp = String(metadb.Path || '').replace(/^\s+|\s+$/g, ''); if (pp && candidates.indexOf(pp) < 0) candidates.push(pp); } catch (eP0) {   }
		for (var ci = 0; ci < candidates.length; ci++) {
			var tries = [eoleVideoCoverCachePath(candidates[ci]), eoleVideoCoverLegacyCachePath(candidates[ci])];
			for (var cj = 0; cj < tries.length; cj++) {
				var cacheFile = tries[cj];
				if (cacheFile && eoleLxCoverFileExists(cacheFile)) return cacheFile;
			}
		}
		var p = String(metadb.RawPath || metadb.Path || '').toLowerCase();
		if (!p) return '';
		var now = fb.GetNowPlaying();
		if (!now) return '';
		var np = String(now.Path || '').toLowerCase();
		var sameNow = false;
		for (var ni = 0; ni < candidates.length; ni++) {
			if (String(candidates[ni]).toLowerCase() === np) { sameNow = true; break; }
		}
		if (!sameNow && np !== p) return '';
		if (typeof fw_isVideoTrack === 'function' && !fw_isVideoTrack(now)) return '';
		var sig = '';
		try { sig = String(utils.ReadTextFile(EOLE_VIDEO_COVER_SIG, 65001) || '').replace(/\s+/g, ''); } catch (eS) { sig = ''; }
		var fp = (typeof fw_videoFramePathFromSig === 'function') ? fw_videoFramePathFromSig(sig) : '';
		if (!fp || !eoleLxCoverFileExists(fp)) return '';
		return fp;
	} catch (eVidCover) { return ''; }
}

function eoleLxCoverLookup(metadb) {
	if (!metadb) return '';
	var raw = '';
	try { raw = String(metadb.RawPath || metadb.Path || ''); } catch (e) { raw = ''; }
	if (!eoleLxCoverIsBridgeUrl(raw)) return '';
	var map = EOLE_LX_COVER_MAP || eoleLxCoverMapLoad();
	if (!map) return '';
	var low = raw.toLowerCase();
	var f = map[low] || '';
	if (!f) {
		var mm = /\/lx\/play\/([^?]+)/i.exec(raw);
		if (mm) {
			var k = mm[1];
			try { k = decodeURIComponent(k); } catch (e2) {   }
			f = map['@' + k.toLowerCase()] || '';
		}
	}
	if (f && typeof f === 'string' && eoleLxCoverFileExists(f)) return f;
	return '';
}

function eoleLxCoverResetStreamGroups() {
	try {
		if (typeof brw !== 'object' || !brw || !brw.groups || !brw.groups.length) return false;
		var changed = false;
		for (var i = 0; i < brw.groups.length; i++) {
			var grp = brw.groups[i];
			if (!grp || !grp.metadb) continue;
			var raw = '';
			try { raw = String(grp.metadb.RawPath || grp.metadb.Path || ''); } catch (eG) { raw = ''; }
			if (!eoleLxCoverIsBridgeUrl(raw)) continue;
			var f = eoleLxCoverLookup(grp.metadb);
			if (!f) continue;
			if (grp.cover_type === 1 && grp.lx_cover_file === f && isImage(grp.cover_img)) continue;
			grp.tid = -1;
			grp.load_requested = 0;
			grp.cover_type = null;
			grp.cover_img = null;
			grp.cover_img_mask = false;
			grp.cover_formated = false;
			grp.mask_applied = false;
			grp.save_requested = false;
			grp.is_fallback = false;
			grp.lx_cover_file = '';
			changed = true;
		}
		if (brw.rows && brw.rows.length) {
			for (var ri = 0; ri < brw.rows.length; ri++) {
				var row = brw.rows[ri];
				if (!row || !row.metadb) continue;
				var rraw = '';
				try { rraw = String(row.metadb.RawPath || row.metadb.Path || ''); } catch (eR) { rraw = ''; }
				if (!eoleLxCoverIsBridgeUrl(rraw)) continue;
				var rf = eoleLxCoverLookup(row.metadb);
				if (!rf) continue;
				if (row.lx_cover_file === rf && (row.lx_cover_loading || isImage(row.lx_cover_img))) continue;
				if (row.lx_cover_file || row.lx_cover_img || row.lx_cover_loading || row.lx_cover_failed) {
					row.lx_cover_file = '';
					row.lx_cover_img = null;
					row.lx_cover_loading = false;
					row.lx_cover_failed = '';
					row.lx_fmt_src = null;
					row.lx_fmt_img = null;
					changed = true;
				}
			}
		}
		return changed;
	} catch (e) { return false; }
}

oImageCache = function () {
    this.cachelist = Array();
	this.loadCounter = 0;
	this.coverCacheWidthMax = -1;
    this.addToCache = function (image, cachekey, resize_width, resize_height) {
		if(!globalProperties.loaded_covers2memory || freeCacheMemory()) return;
		var resize_height = typeof resize_height !== 'undefined' ? resize_height : resize_width;
		if(cachekey!="undefined") {
			if(this.coverCacheWidthMax>0) this.cachelist[cachekey] = FormatCover(image, this.coverCacheWidthMax, this.coverCacheWidthMax, false, "addToCache", globalProperties.keepProportion);
			else this.cachelist[cachekey] = image;
			imageCacheLruTouch(this, cachekey);
		}
	}
	this.setMaxWidth = function(maxWidth){		
		this.coverCacheWidthMax = maxWidth;
	}
    this.resetCache = function () {
		this.cachelist = Array();
	}
	this.load_image_from_cache_async = async(albumIndex, cachekey, filename, save, metadb) =>
	{
		var save = typeof save !== 'undefined' ? save : false;
		var grp = brw.groups[albumIndex];
		if(!grp) return;
		if(grp.load_requested == 0){
			grp.load_requested = 1;
			try {
				if(properties.load_image_from_cache_direct) {
					var img = await gdi.LoadImageAsyncV2(window.ID, filename);
					if(brw.groups[albumIndex] !== grp) return;
					this.addToCache(img,cachekey);
					grp.load_requested = 2;
					grp.cover_type = 1;
					grp.cover_img = img;
					grp.cover_img_mask = false;
					grp.cover_formated = false;
					brw.repaint();
					if(save){
						save_image_to_cache(img, albumIndex, cachekey, metadb);
					}
				} else {
					grp.tid = load_image_from_cache(filename);
					grp.load_requested = 1;
				}
			} catch(e) {
				grp.load_requested = 0;
			};
			brw.repaint();
		}
	};
    this.load_lx_cover_async = async function (albumIndex, filename) {
        var grp = brw.groups[albumIndex];
        if (!grp) return;
        var img = null;
        try { img = await gdi.LoadImageAsyncV2(window.ID, filename); } catch (e) { img = null; }
        if (!isImage(img)) { try { img = load_image_from_cache_direct(filename); } catch (e2) { img = null; } }
        if (brw.groups[albumIndex] !== grp) return;
        if (!isImage(img)) {
            grp.load_requested = 2;
            grp.cover_img = get_fallbackCover(grp.metadb, grp.tracktype);
            grp.cover_type = null;
            grp.cover_img_mask = false;
            grp.cover_formated = false;
            grp.is_fallback = true;
            grp.lx_cover_file = '';
            if (typeof brw.repaint === 'function') brw.repaint();
            return;
        }
        try {
            if (window.MemoryLimit > 0 && window.TotalMemoryUsage > window.MemoryLimit * 0.8 && typeof freeCacheMemory === 'function') freeCacheMemory();
        } catch (eMem) {   }
        grp.lx_cover_file = filename;
        grp.load_requested = 2;
        grp.cover_type = 1;
        grp.cover_img = img;
        grp.cover_img_mask = false;
        grp.cover_formated = false;
        grp.mask_applied = false;
        grp.is_fallback = false;
        grp.save_requested = false;
        if (typeof brw.repaint === 'function') brw.repaint();
    };
    this.hit = function (metadb, albumIndex, direct_return, cachekey, artist_name, async_ok) {
		if(albumIndex == null || typeof albumIndex !== 'number' || !brw.groups[albumIndex]) {
			return (typeof cachekey !== 'undefined') ? this.cachelist[cachekey] : undefined;
		}
		var cachekey = typeof cachekey !== 'undefined' ? cachekey : brw.groups[albumIndex].cachekey;
		var artist_name = typeof artist_name !== 'undefined' ? artist_name : '';
		var img = this.cachelist[cachekey];
		var isStreamTrack = false;
		var isLxBridgeStream = false;
		try {
			var _ttHit = TrackType(metadb);
			isStreamTrack = (_ttHit === 2 || _ttHit === 3);
			isLxBridgeStream = eoleLxCoverIsBridgeUrl(metadb.RawPath);
		} catch (eStreamHit) {   }
		try {
			var radioGrp = brw.groups[albumIndex];
			if (radioGrp && radioGrp.tracktype == 3 && metadb && typeof eoleRadioLogoImage === 'function') {
				var radioLogo = eoleRadioLogoImage(metadb);
				if (isImage(radioLogo)) {
					this.cachelist[cachekey] = radioLogo;
					imageCacheLruTouch(this, cachekey);
					radioGrp.load_requested = 2;
					return radioLogo;
				}
			}
		} catch (eRadioLogoHit) {   }
		if (isLxBridgeStream) {
			var lxCoverFile = eoleLxCoverLookup(metadb);
			if (lxCoverFile) {
				var lxGrp = brw.groups[albumIndex];
				if (lxGrp && lxGrp.load_requested != 1 &&
					!(lxGrp.cover_type === 1 && lxGrp.lx_cover_file === lxCoverFile && isImage(lxGrp.cover_img))) {
					lxGrp.load_requested = 1;
					lxGrp.lx_cover_file = '';
					this.load_lx_cover_async(albumIndex, lxCoverFile);
				}
				brw.groups[albumIndex].cover_filename = '';
				return "loading";
			}
		}
        if (typeof img == "undefined" || img==null) {
			if(globalProperties.enableDiskCache && albumIndex>-1 && !isStreamTrack) brw.groups[albumIndex].cover_filename = check_cache(metadb, albumIndex, cachekey);
			if(brw.groups[albumIndex].cover_filename && brw.groups[albumIndex].load_requested == 0) {
					brw.groups[albumIndex].save_requested=true;
					if(!isScrolling && !async_ok){
						img = load_image_from_cache_direct(brw.groups[albumIndex].cover_filename);
						this.addToCache(img,cachekey);
						brw.groups[albumIndex].cover_type = 1;
						brw.groups[albumIndex].cover_img = img;
						brw.groups[albumIndex].cover_img_mask = false;
						brw.groups[albumIndex].cover_formated = false;
						brw.groups[albumIndex].load_requested = 2;
						brw.repaint();
					} else if(!direct_return || async_ok){
						this.load_image_from_cache_async(albumIndex, cachekey, brw.groups[albumIndex].cover_filename);
						return "loading";
					} else {
						img = load_image_from_cache_direct(brw.groups[albumIndex].cover_filename)
						if(img) {
							this.addToCache(img,cachekey);
						} else this.addToCache(globalProperties.nocover_img,cachekey);
						brw.groups[albumIndex].load_requested = 2;
					}
			} else {
				if(!isStreamTrack && artist_name!=''){
					var artist_name_raw = artist_name;
					var artist_name = artist_name.sanitise();
					var filepath = '';
					var lx_dir = globalProperties.lx_artist_cache_dir || '';
					if (lx_dir) {
						var lx_file = lx_dir + "\\" + eoleCleanArtistName(artist_name_raw, 40) + ".jpg";
						if (g_files.FileExists(lx_file)) filepath = lx_file;
					}
					if (!filepath) {
						var path = ProfilePath+"\yttm\\art_img\\"+artist_name.toLowerCase().charAt(0)+"\\"+artist_name;
						var all_files = utils.Glob(path + "\\*");
						for (var j = 0; j < all_files.length; j++) {
							if ((/(?:jpe?g|gif|png|bmp)$/i).test(g_files.GetExtensionName(all_files[j]))) {
								filepath = all_files[j];
								break;
							}
						}
					}
					if(g_files.FileExists(filepath)) {
						this.load_image_from_cache_async(albumIndex, cachekey, filepath, true, metadb);
						return "loading";						
					} else if(properties.AlbumArtFallback){
						brw.groups[albumIndex].cover_img = g_image_cache.hit(metadb, albumIndex, false, brw.groups[albumIndex].cachekey_album);
						if(brw.groups[albumIndex].cover_img=='loading') {
							brw.groups[albumIndex].load_requested = 2;
							brw.groups[albumIndex].cover_type = 1;						
							brw.groups[albumIndex].cover_img_mask = false;
							brw.groups[albumIndex].cover_formated = false;
							return 'loading';
						}
					}
				} else if(!direct_return){
					try{
						get_albumArt_async(metadb,(albumIndex<0)?-1:albumIndex, cachekey);
						return 'loading';
					} catch (e) {
					}
				} else {
					img = utils.GetAlbumArtV2(metadb, 0, false);
					if(img) {
						if(!timers.saveCover && globalProperties.enableDiskCache && !isStreamTrack) {
							save_image_to_cache(img, 0,cachekey, metadb);
							timers.saveCover = setTimeout(function() {
								clearTimeout(timers.saveCover);
								timers.saveCover = false;
							}, 100);
						};
					} else this.addToCache(globalProperties.nocover_img,cachekey);
				}
			}
        };
        return img;
    };
    this.reset = function(key) {
        this.cachelist[key] = null;
    };
    this.resetMetadb = function(metadb) {
        this.cachelist[process_cachekey(metadb)] = null;
    };
	this.resetAll = function(){
		this.cachelist = Array();
	};
    this.getit = function (metadb, albumId, image, cw) {
		var cw = typeof cw !== 'undefined' ? cw : globalProperties.thumbnailWidthMax;
        var ch = cw;
        var img = null;
        var cover_type = null;
        var grp = brw.groups[albumId];
        if(!grp) return null;
        if(grp.tracktype == 3 && !isImage(image) && metadb && typeof eoleRadioLogoImage === 'function') {
            var radioLogo = eoleRadioLogoImage(metadb);
            if(isImage(radioLogo)) image = radioLogo;
        }

        if(!isImage(image)) {
            if(grp.tracktype != 3) {
                cover_type = 0;
            } else {
                cover_type = 3;
            };
        } else {
            if(cover.keepaspectratio) {
                if(image.Height>=image.Width) {
                    var ratio = image.Width / image.Height;
                    var pw = cw * ratio;
                    var ph = ch;
                } else {
                    var ratio = image.Height / image.Width;
                    var pw = cw;
                    var ph = ch * ratio;
                };
            } else {
                var pw = cw;
                var ph = ch;
            };
            if(grp.tracktype != 3) {
                if(metadb) {
                    img = FormatCover(image, pw, ph, false);
                    cover_type = 1;
                };
            } else {
                img = image;
                cover_type = 1;
            };

        };

        grp.cover_type = cover_type;
        return img;
    };
};

function openCoverFullscreen(metadb, displayedImage){
	var img = null;
	if(isValidHandle(metadb)) {
		try { img = utils.GetAlbumArtV2(metadb, 0, false); } catch (e) {   }
	}
	if(!isImage(img)) img = displayedImage;
	if(!isImage(img) || typeof img.SaveAs !== 'function') return false;
	try {
		if(!g_files.FolderExists(cover_img_cache)) g_files.CreateFolder(cover_img_cache);
		var filepath = cover_img_cache+"\\original_size."+globalProperties.ImageCacheExt;
		if(!img.SaveAs(filepath, globalProperties.ImageCacheFileType)) return false;
		var WshShell = new ActiveXObject("WScript.Shell");
		WshShell.Run("\"" + filepath + "\"");
		return true;
	} catch(e) {
		eoleLog("Eole: could not open cover image: " + e);
		return false;
	}
}

var FW_PROP_ENABLED = "显示·全屏壁纸";
var FW_PROP_SOURCE  = "显示·全屏壁纸来源(0=封面 1=指定图片 2=优先图片)";
var FW_PROP_IMAGE   = "显示·全屏壁纸图片路径";
var FW_PROP_BLUR    = "显示·全屏壁纸模糊强度(0-90)";
var FW_PROP_BLUR_LT = "显示·全屏壁纸模糊强度·浅色(0-90)";
var FW_PROP_MASK    = "显示·全屏壁纸蒙版浓度(0-255)";
var FW_PROP_MASK_LT = "显示·全屏壁纸蒙版浓度·浅色(0-255)";
var FW_PROP_QUALITY = "显示·全屏壁纸质量(1=已缩放 2=1.5x 3=2x)";
// 键名里的选项说明是历史文本，不能改键名（否则会丢失已保存的设置）；当前 4=封面取色
var FW_PROP_STYLE     = "显示·全屏壁纸样式(0=蒙版 1=云母 2=亚克力 3=液态玻璃)";
var FW_PROP_SAT_MICA  = "显示·全屏壁纸饱和度·云母(30-150)";
var FW_PROP_SAT_ACR   = "显示·全屏壁纸饱和度·亚克力(30-150)";
var FW_PROP_SAT_GLASS = "显示·全屏壁纸饱和度·液态玻璃(30-150)";
var FW_PROP_GRAIN     = "显示·全屏壁纸颗粒强度(0-100)";
var FW_PROP_GLOSS     = "显示·全屏壁纸高光强度(0-100)";
var FW_PROP_REFRACT   = "显示·全屏壁纸边缘强度(0-100)";

var FW_PROP_DARK     = "显示·全屏壁纸深色(-1=跟随 0=浅 1=深)";
var FW_PROP_DARK_REF = "显示·全屏壁纸深色·fb2k基准";
var FW_PROP_DARK_AT  = "显示·全屏壁纸深色·写入时刻";
var g_fw_bootAt = (new Date()).getTime();

var g_fw_lastHasRealImg = null;
var g_fw_lastSrcCover = false;

var FW_ID_ON          = 7100;
var FW_ID_OFF         = 7101;
var FW_ID_SRC0        = 7102;
var FW_ID_SRC1        = 7103;
var FW_ID_SRC2        = 7104;
var FW_ID_PICK        = 7105;
var FW_ID_CLEAR       = 7106;
var FW_ID_BLUR_INC    = 7110;
var FW_ID_BLUR_DEC    = 7111;
var FW_ID_BLUR_0      = 7112;
var FW_ID_BLUR_20     = 7113;
var FW_ID_BLUR_40     = 7114;
var FW_ID_BLUR_70     = 7115;
var FW_ID_MASK_INC    = 7120;
var FW_ID_MASK_DEC    = 7121;
var FW_ID_MASK_0      = 7122;
var FW_ID_MASK_120    = 7123;
var FW_ID_MASK_180    = 7124;
var FW_ID_MASK_230    = 7125;
var FW_ID_REFRESH     = 7133;
var FW_ID_STYLE0      = 7140;
var FW_ID_STYLE1      = 7141;
var FW_ID_STYLE2      = 7142;
var FW_ID_STYLE3      = 7143;
var FW_ID_STYLE4      = 7144;
var FW_ID_SAT_INC     = 7150;
var FW_ID_SAT_DEC     = 7151;
var FW_ID_GRAIN_INC   = 7160;
var FW_ID_GRAIN_DEC   = 7161;
var FW_ID_GLOSS_INC   = 7170;
var FW_ID_GLOSS_DEC   = 7171;
var FW_ID_REFR_INC    = 7180;
var FW_ID_REFR_DEC    = 7181;

var g_fwDarkV = null, g_fwDarkAt = 0;

function fw_isDark(force) {
    var now = (new Date()).getTime();
    if (!force && g_fwDarkV !== null && (now - g_fwDarkAt) < 250) return g_fwDarkV;
    var v = false;
    try { v = fw_themeDark(!!force); } catch (e) { v = false; }
    var glass = true;
    try {
        var stFw2 = (typeof fw_sharedState === 'function') ? fw_sharedState(true) : null;
        if (typeof stFw2 === 'boolean') glass = stFw2;
        else if (typeof fw_sharedOn === 'function') glass = !!fw_sharedOn(true);
    } catch (eG) { glass = true; }
    if (!glass) {
        try {
            var bg = (Number(window.InstanceType) === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3);
            if (bg !== null && bg !== undefined) {
                var lum = 0.299 * ((bg >> 16) & 0xFF) + 0.587 * ((bg >> 8) & 0xFF) + 0.114 * (bg & 0xFF);
                v = (lum < 128);
            }
        } catch (eB) {   }
    }
    g_fwDarkV = v;
    g_fwDarkAt = now;
    return v;
}

function fw_themeDark(force) {
    try { if (typeof fw_followDuiOn === 'function' && fw_followDuiOn(!!force)) return fw_bgIsDark(); } catch (eFD) {   }
    var v = -1;
    try { v = Number(window.GetProperty(FW_PROP_DARK, -1)); } catch (e) { v = -1; }
    if (v !== 0 && v !== 1) return fw_isDarkRaw();
    var at = 0;
    try { at = Number(window.GetProperty(FW_PROP_DARK_AT, 0)); } catch (eAt) { at = 0; }
    if (!(at >= g_fw_bootAt)) return fw_isDarkRaw();
    if (fw_themeStale()) return fw_isDarkRaw();
    return v === 1;
}

function fw_themeStale() {
    var ref = -1;
    try { ref = Number(window.GetProperty(FW_PROP_DARK_REF, -1)); } catch (e) { return false; }
    if (ref !== 0 && ref !== 1) return false;
    var cur = 0;
    try { cur = fw_bgIsDark() ? 1 : 0; } catch (e2) { return false; }
    return cur !== ref;
}

function fw_setThemeDark(dark) {
    dark = !!dark;
    try { window.SetProperty(FW_PROP_DARK, dark ? 1 : 0); } catch (e) {   }
    try { window.SetProperty(FW_PROP_DARK_REF, fw_bgIsDark() ? 1 : 0); } catch (e1) {   }
    try { window.SetProperty(FW_PROP_DARK_AT, (new Date()).getTime()); } catch (e2) {   }
    g_fwDarkV = dark;
    g_fwDarkAt = (new Date()).getTime();
    return dark;
}

function fw_clearThemeDark() {
    try { window.SetProperty(FW_PROP_DARK, -1); } catch (e) {   }
    try { window.SetProperty(FW_PROP_DARK_REF, -1); } catch (e1) {   }
    try { window.SetProperty(FW_PROP_DARK_AT, 0); } catch (e2) {   }
    g_fwDarkV = null;
    g_fwDarkAt = 0;
    return false;
}

function fw_applyDarkMode(val) {
    var dark = !!val;
    try { window.SetProperty("显示·深色布局", dark); } catch (eLay) {   }
    try { fw_setThemeDark(dark); } catch (eDm0) {   }
    try { fw_isDark(true); } catch (eDm1) {   }
    return dark;
}

function fw_syncThemeOnColours() {
    try { if (typeof fw_themeStale === 'function' && fw_themeStale()) fw_clearThemeDark(); } catch (eS) {   }
    var dark = false;
    try { dark = !!fw_isDark(true); } catch (e0) { dark = false; }
    return dark;
}

function fw_isDarkRaw() {
    try { if (typeof fw_followDuiOn === 'function' && fw_followDuiOn()) return fw_bgIsDark(); } catch (eFollow) {   }
    try {
        if (window.GetProperty("显示·深色布局", false)) return true;
        if (window.GetProperty("显示·强制深色布局", false)) return true;
    } catch (e0) {   }
    try {
        if (window.GetProperty("媒体库·深色主题", false)) return true;
        if (window.GetProperty("播放列表·深色主题", false)) return true;
        if (window.GetProperty("艺术家简介·深色主题", false)) return true;
        if (window.GetProperty("可视化·深色主题", false)) return true;
        if (window.GetProperty("迷你模式·深色主题", false)) return true;
    } catch (e01) {   }
    try {
        if (window.GetProperty("显示·深色布局跟随CUI", false)) {
            return fw_bgIsDark();
        }
    } catch (e1) {   }
    return fw_bgIsDark();
}

function fw_bgIsDark() {
    var c = 0;
    try {
        c = (window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3);
    } catch (e) { return false; }
    try { c = Number(c) & 0xffffff; } catch (e2) { return false; }
    if (!c) return false;
    var r = (c >> 16) & 0xff, g = (c >> 8) & 0xff, b = c & 0xff;
    var lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return lum < 0x80;
}

function fw_enabled() {
    try { return !!window.GetProperty(FW_PROP_ENABLED, false); } catch (e) { return false; }
}

var FW_SHARED_KEY = 'FULLSCREENWALLPAPER';

function fw_sharedRoot() {
    return SettingsPath;
}

function fw_themeCfgPath() {
    return SettingsPath + 'theme.cfg';
}

function fw_themeCfgRead() {
    var data = eoleStateReadJsonFile(fw_themeCfgPath());
    return (data && typeof data === 'object') ? data : {};
}

function fw_sharedSet(on) {
    try {
        var data = fw_themeCfgRead();
        data[FW_SHARED_KEY] = on ? 1 : 0;
        if (!writeCfgAtomic(fw_themeCfgPath(), JSON.stringify(data))) return false;
        g_fw_sharedRaw = !!on;
        g_fw_sharedRawAt = (new Date()).getTime();
        g_fw_live = !!on;
        return true;
    } catch (e) {
        try { eoleLog('[FW] 写共享开关失败: ' + e); } catch (x) {   }
        return false;
    }
}

var g_fw_live = null;
var g_fw_sharedRaw = null, g_fw_sharedRawAt = 0;
function fw_sharedState(force) {
    var now = (new Date()).getTime();
    if (!force && g_fw_sharedRaw !== null && (now - g_fw_sharedRawAt) < 500) return g_fw_sharedRaw;
    var v = null;
    try {
        var raw = fw_themeCfgRead()[FW_SHARED_KEY];
        if (raw === true || raw === 1) v = true;
        else if (raw === false || raw === 0) v = false;
    } catch (e) { v = null; }
    g_fw_sharedRaw = v;
    g_fw_sharedRawAt = now;
    if (force && typeof v === 'boolean') g_fw_live = v;
    return v;
}

var FW_FOLLOW_DUI_KEY = 'FOLLOWDUI';
var g_fwFollowRaw = null, g_fwFollowRawAt = 0;

function fw_followDuiOn(force) {
    var now = (new Date()).getTime();
    if (!force && g_fwFollowRaw !== null && (now - g_fwFollowRawAt) < 500) return g_fwFollowRaw === true;
    var v = false;
    try {
        var raw = fw_themeCfgRead()[FW_FOLLOW_DUI_KEY];
        v = (raw === true || raw === 1 || raw === '1');
    } catch (eF0) { v = false; }
    g_fwFollowRaw = v;
    g_fwFollowRawAt = now;
    return v;
}

function fw_setFollowDui(on) {
    on = !!on;
    try {
        var data = fw_themeCfgRead();
        data[FW_FOLLOW_DUI_KEY] = on ? 1 : 0;
        var ok = writeCfgAtomic(fw_themeCfgPath(), JSON.stringify(data));
        g_fwFollowRaw = on;
        g_fwFollowRawAt = (new Date()).getTime();
        return !!ok;
    } catch (eF1) {
        try { eoleLog('[FW] 写 DUI 跟随开关失败: ' + eF1); } catch (x) {   }
        return false;
    }
}

function fw_solidBgColour() {
    var c = 0xff1e1e1e;
    try {
        c = ((window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3)) | 0xff000000;
    } catch (e) {   }
    return c;
}

function fw_sharedOn(force) {

    if (!force && typeof g_fw_live === 'boolean') return g_fw_live === true;
    var v = fw_sharedState(force);
    if (typeof v === 'boolean') return v === true;
    if (!force && typeof g_fw_live === 'boolean') return g_fw_live;
    return false;
}

function fw_transparent(localOn) {
    if (!localOn) return false;
    return fw_sharedOn();
}

function fw_source() {
    var v = 0;
    try { v = Number(window.GetProperty(FW_PROP_SOURCE, 0)); } catch (e) { v = 0; }
    return (v === 1 || v === 2) ? v : 0;
}

function fw_normalizeImagePath(p) {
    return String(p == null ? "" : p).replace(/Eole[\\\/]img[\\\/]Background[\\\/]/i, "Eole\\image\\");
}
function fw_imagePath() {
    var p = "";
    try { p = String(window.GetProperty(FW_PROP_IMAGE, "") || ""); } catch (e) { p = ""; }
    var q = fw_normalizeImagePath(p);
    if (q !== p) {
        try { window.SetProperty(FW_PROP_IMAGE, q); } catch (e2) {   }
    }
    return q;
}
function fw_setImagePath(p) {
    try { window.SetProperty(FW_PROP_IMAGE, String(p || "")); } catch (e) {   }
}

function fw_absImagePath(p) {
    p = String(p == null ? "" : p).replace(/^\s+|\s+$/g, "").replace(/^"|"$/g, "");
    if (!p) return "";
    var prof = String(typeof fb.ProfilePath === "string" ? fb.ProfilePath : "").replace(/[\\\/]+$/, "");
    var fbr = String(typeof fb.FoobarPath === "string" ? fb.FoobarPath : "").replace(/[\\\/]+$/, "");

    var cands = [];
    if (/^%profile%[\\\/]?/i.test(p)) cands.push(prof + "\\" + p.replace(/^%profile%[\\\/]?/i, ""));
    if (/^%foobar%[\\\/]?/i.test(p)) cands.push(fbr + "\\" + p.replace(/^%foobar%[\\\/]?/i, ""));
    cands.push(p);
    if (!/^[a-z]:[\\\/]/i.test(p) && !/^\\\\/.test(p)) {
        if (prof) cands.push(prof + "\\" + p);
        if (fbr) cands.push(fbr + "\\" + p);
    }

    for (var i = 0; i < cands.length; i++) {
        var c = cands[i];
        var ok = false;
        try { ok = (typeof utils !== "undefined" && utils.IsFile) ? !!utils.IsFile(c) : false; } catch (e1) { ok = false; }
        if (!ok) {
            try {
                var im = gdi.Image(c);
                ok = !!(im && im.Width > 0 && im.Height > 0);
            } catch (e2) { ok = false; }
        }
        if (ok) return c;
    }
    return "";
}

var FW_PRESET_SUBDIR = "image";
var FW_ID_PRESET_BASE = 7300;
var FW_PRESET_MAX = 40;
var fw_presetCache = [];

function fw_presetDir() {
    var base = (typeof skin_global_path === "string" && skin_global_path)
        ? skin_global_path
        : (String(typeof fb.ProfilePath === "string" ? fb.ProfilePath : "").replace(/[\\\/]+$/, "") + "\\Eole");
    return base + "\\" + FW_PRESET_SUBDIR;
}

function fw_presetFiles() {
    var out = [];
    var list = null;
    try { list = utils.Glob(fw_presetDir() + "\\*.*"); } catch (e) { list = null; }
    if (!list || !list.length) return out;
    var seen = {};
    for (var i = 0; i < list.length; i++) {
        var fp = String(list[i] || "");
        if (!fp) continue;
        if (!/\.(jpe?g|png|bmp|gif|webp|tif|tiff)$/i.test(fp)) continue;    
        var low = fp.toLowerCase();
        if (seen[low]) continue;
        seen[low] = 1;
        var base = fp.split("\\").pop();
        out.push({ name: base.replace(/\.[^.]+$/, ""), file: base, path: fp });
    }
    out.sort(function (a, b) {
        var x = a.name.toLowerCase(), y = b.name.toLowerCase();
        return x < y ? -1 : (x > y ? 1 : 0);
    });
    return out;
}

function fw_blurValue() {
    var key = fw_isDark() ? FW_PROP_BLUR : FW_PROP_BLUR_LT;
    var def = fw_isDark() ? 20 : 30;
    var v = def;
    try { v = Number(window.GetProperty(key, def)); } catch (e) { v = def; }
    if (!isFinite(v)) v = def;
    return Math.max(0, Math.min(90, v));
}

function fw_maskAlpha() {
    var key = fw_isDark() ? FW_PROP_MASK : FW_PROP_MASK_LT;
    var def = fw_isDark() ? 180 : 150;
    var v = def;
    try { v = Number(window.GetProperty(key, def)); } catch (e) { v = def; }
    if (!isFinite(v)) v = def;
    v = Math.max(0, Math.min(255, Math.round(v)));
    if (g_fw_lastHasRealImg === false) v = Math.round(v / 3);
    return v;
}

function fw_maskRaw() {
    var key = fw_isDark() ? FW_PROP_MASK : FW_PROP_MASK_LT;
    var def = fw_isDark() ? 180 : 150;
    var v = def;
    try { v = Number(window.GetProperty(key, def)); } catch (e) { v = def; }
    if (!isFinite(v)) v = def;
    return Math.max(0, Math.min(255, Math.round(v)));
}

function fw_maskColor() {
    if (fw_isDark()) return GetGrey(25, fw_maskAlpha());
    return GetGrey(255, fw_maskAlpha());
}

function fw_setBlur(v) {
    v = Math.max(0, Math.min(90, Math.round(Number(v) || 0)));
    try { window.SetProperty(fw_isDark() ? FW_PROP_BLUR : FW_PROP_BLUR_LT, v); } catch (e) {   }
}
function fw_setMask(v) {
    v = Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
    try { window.SetProperty(fw_isDark() ? FW_PROP_MASK : FW_PROP_MASK_LT, v); } catch (e) {   }
}

function fw_quality() {
    return 1;
}

function fw_pickSource(pathOnly) {
    var src = fw_source(), p = fw_imagePath();
    if (src === 1 || src === 2) {
        if (p) {
            var pa = "";
            try { pa = fw_absImagePath(p); } catch (e0) { pa = ""; }
            if (!pa) pa = p;
            if (pathOnly) return { img: null, path: pa };
            try {
                var im = gdi.Image(pa);
                if (isImage(im)) return { img: im, path: pa };
            } catch (e) {   }
            p = pa;
        }
        if (src === 1) return { img: null, path: p };
    }
    return { img: null, path: "" };
}

var FW_VIDEO_FRAME_PATH = String(fb.ProfilePath).replace(/[\\\/]+$/, '') + '\\webview-ui\\Eole\\Eole-frame\\current.jpg';
var fw_vframeMemo = { at: 0, im: null, sig: '', path: '', key: '' };
function fw_videoFrameSig() {
    try { return String(utils.ReadTextFile(EOLE_VIDEO_COVER_SIG, 65001) || '').replace(/\s+/g, ''); } catch (eVS) { return ''; }
}
function fw_videoFramePathFromSig(sig) {
    var s = String(sig || '');
    if (/^k/i.test(s)) {
        var rest = s.slice(1);
        var bar = rest.indexOf('|');
        var base = bar >= 0 ? rest.slice(0, bar) : rest;
        if (/^[A-Za-z0-9._-]+\.jpg$/i.test(base)) return EOLE_VIDEO_COVER_DIR + '\\' + base;
        return '';
    }
    if (/^f/i.test(s)) return FW_VIDEO_FRAME_PATH;
    return '';
}

function fw_isVideoTrack(metadb) {
    var md = metadb;
    if (!md) { try { md = fb.GetNowPlaying(); } catch (e0) { md = null; } }
    var p = '';
    try { p = md ? String(md.Path || '') : ''; } catch (e1) { p = ''; }
    if (!p) return false;
    return /\.(mp4|m4v|mov|webm|ogv)(?:[?#][^|]*)?(?:\||$)/i.test(p);
}

var fw_vframeMemCache = { keys: [], map: {} };
function fw_videoExpectedCoverPath(metadb) {
    try {
        var md = metadb || null;
        var p = '';
        try { p = md ? String(md.Path || '') : ''; } catch (e0) { p = ''; }
        if (!p) return '';
        var tries = [];
        if (typeof eoleVideoCoverCachePath === 'function') tries.push(eoleVideoCoverCachePath(p));
        if (typeof eoleVideoCoverLegacyCachePath === 'function') tries.push(eoleVideoCoverLegacyCachePath(p));
        for (var i = 0; i < tries.length; i++) {
            var fp = tries[i];
            if (fp && ((typeof utils !== 'undefined' && utils.IsFile) ? utils.IsFile(fp) : false)) return fp;
        }
    } catch (eExp) {   }
    return '';
}
function fw_videoFrame() {
    var nowMs = (new Date()).getTime();
    var sig = fw_videoFrameSig();
    var np = null;
    try { np = fb.GetNowPlaying(); } catch (eNp) { np = null; }
    var isVidNow = false;
    try { isVidNow = !!(np && fw_isVideoTrack(np)); } catch (eIv) { isVidNow = false; }
    var expectedPath = isVidNow ? fw_videoExpectedCoverPath(np) : '';
    var sigPath = fw_videoFramePathFromSig(sig);
    if (/^k/i.test(sig) && expectedPath) {
        var restSig = sig.slice(1);
        var barSig = restSig.indexOf('|');
        var sigBase = (barSig >= 0 ? restSig.slice(0, barSig) : restSig).toLowerCase();
        var expBase = expectedPath.replace(/\\/g, '/').split('/').pop().toLowerCase();
        if (sigBase && sigBase !== expBase) sigPath = '';
    }
    var framePath = expectedPath || sigPath;
    var immutableCover = !!(framePath && (expectedPath || /^k/i.test(sig)));
    var memoKey = immutableCover ? ('p:' + framePath) : (sig + '|' + (framePath || ''));
    if (fw_vframeMemo.im && fw_vframeMemo.path === framePath && fw_vframeMemo.key === memoKey) return fw_vframeMemo.im;
    if (framePath && immutableCover && fw_vframeMemCache.map[memoKey]) {
        var cim = fw_vframeMemCache.map[memoKey];
        fw_vframeMemo.at = nowMs;
        fw_vframeMemo.sig = sig;
        fw_vframeMemo.path = framePath;
        fw_vframeMemo.key = memoKey;
        fw_vframeMemo.im = cim;
        return cim;
    }
    var im = null;
    try {
        var ok = !!framePath && ((typeof utils !== 'undefined' && utils.IsFile) ? !!utils.IsFile(framePath) : true);
        if (ok) im = gdi.Image(framePath);
    } catch (e2) { im = null; }
    fw_vframeMemo.at = nowMs;
    fw_vframeMemo.sig = sig;
    fw_vframeMemo.path = framePath;
    fw_vframeMemo.key = memoKey;
    if (isImage(im) && im.Width > 1 && im.Height > 1) {
        fw_vframeMemo.im = im;
        if (immutableCover) {
            if (!fw_vframeMemCache.map[memoKey]) fw_vframeMemCache.keys.push(memoKey);
            fw_vframeMemCache.map[memoKey] = im;
            while (fw_vframeMemCache.keys.length > 6) {
                var oldK = fw_vframeMemCache.keys.shift();
                try { delete fw_vframeMemCache.map[oldK]; } catch (eEv) {   }
            }
        }
        return im;
    }
    fw_vframeMemo.im = null;
    return null;
}

function fw_realArt(metadb) {
    var srcMode = fw_source();
    var img = null, fromCover = false;
    var videoFrameUsed = false;

    if (srcMode === 0) {
        try {
            var vmd = metadb;
            if (!vmd) { try { vmd = fb.GetNowPlaying(); } catch (eV0) { vmd = null; } }
            if (vmd && fw_isVideoTrack(vmd)) {
                var vim = fw_videoFrame();
                if (isImage(vim)) { img = vim; fromCover = true; videoFrameUsed = true; }
            }
        } catch (eV) {   }
    }

    if (srcMode !== 1 && !videoFrameUsed) {
        try {
            if (typeof g_fwExtCover === 'string' && g_fwExtCover) {
                var extMd = metadb;
                if (!extMd) { try { extMd = fb.GetNowPlaying(); } catch (eM) { extMd = null; } }
                var extStream = false;
                if (extMd) { try { extStream = /^https?:\/\//i.test(String(extMd.Path || '')); } catch (eP) {   } }
                if (extStream) {
                    var extIm = gdi.Image(g_fwExtCover);
                    if (isImage(extIm) && extIm.Width > 1) { img = extIm; fromCover = true; }
                }
            }
        } catch (eExt) {   }
    }

    if (!isImage(img) && (srcMode === 0 || srcMode === 2)) {
        if (!metadb) { try { metadb = fb.GetNowPlaying(); } catch (e0) { metadb = null; } }
        var cov = fw_coverArt(metadb, true);
        if (isImage(cov)) { img = cov; fromCover = true; }
    }
    if (!isImage(img) && srcMode !== 1) {
        var pick = fw_pickSource();
        if (isImage(pick.img)) img = pick.img;
    }
    if (!isImage(img) && srcMode === 1) {
        var pick1 = fw_pickSource();
        if (isImage(pick1.img)) img = pick1.img;
    }
    return { img: img, fromCover: fromCover };
}

var fw_artMemo = { id: "", sig: "", at: 0 };

function fw_artInvalidate() {
    fw_artMemo.id = "";
    fw_artMemo.sig = "";
    fw_artMemo.at = 0;
    try { fw_vframeMemo.im = null; fw_vframeMemo.at = 0; fw_vframeMemo.sig = ""; fw_vframeMemo.path = ""; fw_vframeMemo.key = ""; } catch (eV1) {   }
}
function fw_artHash(str) {
    var hh = 5381;
    for (var i = 0; i < str.length; ++i) hh = ((hh << 5) + hh + str.charCodeAt(i)) >>> 0;
    return hh.toString(16);
}
function fw_artScheme(img, n) {
    var out = "";
    try {
        if (typeof img.GetColourSchemeJSON === 'function') {
            var arr = JSON.parse(img.GetColourSchemeJSON(n));
            if (arr && arr.length) {
                var bits = [];
                for (var i = 0; i < arr.length; ++i) bits.push((arr[i].col >>> 0).toString(16));
                out = bits.join(",");
            }
        }
    } catch (e) { out = ""; }
    return out;
}
function fw_artSignature() {
    var np = null;
    try { np = fb.GetNowPlaying(); } catch (eN) { np = null; }
    var tp = "";
    try { tp = np ? String(np.Path || "") : ""; } catch (eP) { tp = ""; }
    var ext = "";
    try { if (typeof g_fwExtCover === 'string') ext = g_fwExtCover; } catch (eX) { ext = ""; }
    var ip = "";
    try { if (typeof fw_imagePath === 'function') ip = fw_imagePath(); } catch (eI) { ip = ""; }

    var vfSig = "";
    try { if (np && fw_isVideoTrack(np)) vfSig = fw_videoFrameSig(); } catch (eVFs) { vfSig = ""; }
    var id = tp + "|" + ext + "|" + fw_source() + "|" + ip + "|vf:" + vfSig;
    var nowMs = (new Date()).getTime();
    if (fw_artMemo.id === id && fw_artMemo.sig && (nowMs - fw_artMemo.at) < 2000) return fw_artMemo.sig;

    var sig = "";
    var real = null;
    try { real = fw_realArt(np); } catch (eR) { real = null; }
    var img = real ? real.img : null;
    if (!isImage(img)) {
        sig = "";
    } else {
        var iw = 0, ih = 0;
        try { iw = img.Width | 0; ih = img.Height | 0; } catch (eS) { iw = 0; ih = 0; }
        var full = fw_artScheme(img, 8);
        if (!full) {
            sig = "";            
        } else {
            var small = "";
            try {
                var th = img.Resize(24, 24, 1);
                if (isImage(th)) small = fw_artScheme(th, 16);
            } catch (eT) { small = ""; }
            sig = iw + "x" + ih + "#" + fw_artHash(full) + (small ? ("-" + fw_artHash(small)) : "");
        }
    }
    if (sig) {
        fw_artMemo.id = id;
        fw_artMemo.sig = sig;
        fw_artMemo.at = nowMs;
    }
    return sig;
}

function fw_isPlaceholderArtwork(img) {
    if (!img) return false;
    try {
        if (typeof globalProperties !== 'undefined' && globalProperties) {
            if (img === globalProperties.nocover_img || img === globalProperties.stream_img) return true;
        }
    } catch (ePh) {   }
    return false;
}

function fw_coverArt(metadb, realOnly) {
    if (!metadb) return null;
    try {
        var cached = get_albumArt(metadb);
        if (isImage(cached) && cached.Width > 1 && cached.Height > 1 &&
            !(realOnly && fw_isPlaceholderArtwork(cached))) return cached;
    } catch (e0) {   }
    try {
        var im = utils.GetAlbumArtV2(metadb, 0, false);
        if (isImage(im) && im.Width > 1 && im.Height > 1 &&
            !(realOnly && fw_isPlaceholderArtwork(im))) return im;
    } catch (e1) {   }
    try {
        var im2 = utils.GetAlbumArtV2(metadb, AlbumArtId.front);
        if (isImage(im2) && im2.Width > 1 && im2.Height > 1 &&
            !(realOnly && fw_isPlaceholderArtwork(im2))) return im2;
    } catch (e2) {   }
    return null;
}

function fw_buildWallpaper(w, h, metadb, qOverride) {
    if (!(w > 0 && h > 0)) return null;
    var q = (typeof qOverride === 'number' && qOverride > 0) ? qOverride : fw_quality();
    if (fw_d2dOn()) q = 1;
    var bw = Math.round(w * q), bh = Math.round(h * q);
    if (bw < 8) bw = 8;
    if (bh < 8) bh = 8;

    var __real = fw_realArt(metadb);
    var img = __real.img, fromCover = __real.fromCover;
    if (!isImage(img)) {
        try {
            var def = globalProperties.default_wallpaper;
            if (def) {
                var imd = gdi.Image(def);
                if (isImage(imd) && imd.Width > 1) img = imd;
            }
        } catch (e4) {   }
    }
    g_fw_lastSrcCover = fromCover;
    g_fw_lastHasRealImg = isImage(img);
    if (!isImage(img)) {
        try {
            img = gdi.CreateImage(Math.max(2, Math.round(bw / 8)), Math.max(2, Math.round(bh / 8)));
            var fg = img.GetGraphics();
            fg.FillSolidRect(0, 0, img.Width, img.Height, fw_isDark() ? GetGrey(52) : GetGrey(224));
            img.ReleaseGraphics(fg);
        } catch (e6) { img = null; }
    }
    if (!isImage(img)) return null;

    var iw = img.Width, ih = img.Height;
    var dstRatio = bw / bh;
    var srcRatio = iw / ih;
    var cx = 0, cy = 0, cw = iw, ch = ih;
    if (srcRatio > dstRatio) {
        cw = Math.round(ih * dstRatio);
        cx = Math.round((iw - cw) / 2);
    } else if (srcRatio < dstRatio) {
        ch = Math.round(iw / dstRatio);
        cy = Math.round((ih - ch) / 2);
    }
    if (cw < 1) cw = iw;
    if (ch < 1) ch = ih;

    var blur = fw_d2dOn() ? 0 : fw_blurValue();
    var tmp = null;
    if (blur > 0) {
        try {
            var div = 1 + blur / 6;
            var sw = Math.max(24, Math.round(bw / div));
            var sh = Math.max(24, Math.round(bh / div));
            var small = gdi.CreateImage(sw, sh);
            var sg = small.GetGraphics();
            sg.SetInterpolationMode(1);
            sg.DrawImage(img, 0, 0, sw, sh, cx, cy, cw, ch, 0, 255);
            small.ReleaseGraphics(sg);
            small.StackBlur(Math.max(1, Math.round(blur / 2)));
            tmp = fw_scaleClean(small, bw, bh);
        } catch (e) { tmp = null; }
    }
    if (!isImage(tmp)) {
        try {
            tmp = fw_scaleClean(img, bw, bh, cx, cy, cw, ch);
        } catch (e2) { tmp = null; }
    }
    if (!isImage(tmp)) tmp = img;
    return tmp;
}

function fw_scaleClean(src, w, h, sx, sy, sw, sh) {
    var rw = (sx === undefined) ? src.Width : sw;
    var rh = (sx === undefined) ? src.Height : sh;
    var ratio = Math.max(w / Math.max(1, rw), h / Math.max(1, rh));
    var pad = Math.max(8, Math.ceil(ratio) + 4);
    var cw = w + pad * 2, ch = h + pad * 2;
    var big = gdi.CreateImage(cw, ch);
    var bg = big.GetGraphics();
    bg.SetInterpolationMode(1);
    if (sx === undefined) bg.DrawImage(src, 0, 0, cw, ch, 0, 0, src.Width, src.Height, 0, 255);
    else bg.DrawImage(src, 0, 0, cw, ch, sx, sy, sw, sh, 0, 255);
    big.ReleaseGraphics(bg);
    var out = gdi.CreateImage(w, h);
    var og = out.GetGraphics();
    og.DrawImage(big, 0, 0, w, h, pad, pad, w, h, 0, 255);
    out.ReleaseGraphics(og);
    return out;
}

function fw_drawWallpaper(gr, w, h, wallImg) {
    if (!gr) return false;
    if (fw_styleRaw() === 4) {
        var col4 = 0;
        try { if (typeof fw_accentColor === 'function') col4 = fw_accentColor(fw_isDark()) >>> 0; } catch (eAc4) { col4 = 0; }
        if (!col4) col4 = fw_isDark() ? GetGrey(30) : GetGrey(255);
        try { gr.FillSolidRect(0, 0, w, h, (col4 & 0xffffff) | 0xff000000); } catch (eBg4) { return false; }
        var a4 = fw_maskRaw();
        if (a4 > 0) {
            try { gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(25, a4) : GetGrey(255, a4)); } catch (eMk4) {   }
        }
        return true;
    }
    if (fw_d2dOn()) return fw_drawWallpaperD2D(gr, w, h, wallImg);
    if (isImage(wallImg) && wallImg.Width > 0) {
        if (wallImg.Width === w && wallImg.Height === h) {
            gr.DrawImage(wallImg, 0, 0, w, h, 0, 0, w, h, 0, 255);
        } else {
            var ov = 8;
            gr.DrawImage(wallImg, -ov, -ov, w + ov * 2, h + ov * 2, 0, 0, wallImg.Width, wallImg.Height, 0, 255);
        }
    } else {
        gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(30) : GetGrey(255));
        return false;
    }
    var a = fw_maskAlpha();
    if (a > 0) gr.FillSolidRect(0, 0, w, h, fw_maskColor());
    return true;
}

var FW_CLS_BLUR  = '{1feb6d69-2fe6-4ac9-8c58-1d7f93e7a6a5}';
var FW_CLS_CM    = '{921F03D6-641C-47DF-852D-B4BB6153AE11}';
var FW_CLS_TURB  = '{CF2BB6AE-889A-4ad7-BA29-A2FD732C9FC9}';
var FW_CLS_OPAC  = '{811d79a4-de28-4454-8094-c64685f8bd4c}';

var g_fwFx = {};

function fw_d2dOn() {
    var m = 0;
    try { m = window.DrawMode; } catch (eDM) { m = 0; }
    return m === 1;
}

function fw_numProp(key, def, lo, hi) {
    var v = def;
    try { v = Number(window.GetProperty(key, def)); } catch (eNP) { v = def; }
    if (!isFinite(v)) v = def;
    v = Math.round(v);
    if (typeof lo === 'number' && v < lo) v = lo;
    if (typeof hi === 'number' && v > hi) v = hi;
    return v;
}

function fw_styleNorm(v) {
    v = Math.round(Number(v) || 0);
    if (!isFinite(v) || v < 0 || v > 4) return 0;
    return v;
}

function fw_styleRaw() {
    var v = fw_numProp(FW_PROP_STYLE, 0, 0, 6);
    return fw_styleNorm(v);
}

function fw_style() {
    var v = fw_styleRaw();
    if (v >= 1 && v <= 3 && !fw_d2dOn()) v = 0;
    return v;
}

function fw_setStyle(v) {
    v = Math.round(Number(v) || 0);
    if (v < 0) v = 0;
    if (v > 4) v = 4;
    try { window.SetProperty(FW_PROP_STYLE, v); } catch (eSS) {   }
    return v;
}

function fw_styleName(i) {
    if (i === 1) return '云母';
    if (i === 2) return '亚克力';
    if (i === 3) return '液态玻璃';
    if (i === 4) return '封面取色';
    return '纯色遮罩';
}

function fw_satKey(style) {
    if (style === 2) return FW_PROP_SAT_ACR;
    if (style === 3) return FW_PROP_SAT_GLASS;
    return FW_PROP_SAT_MICA;
}

function fw_satDef(style) {
    if (style === 2) return 125;
    if (style === 3) return 105;
    return 55;
}

function fw_sat(style) {
    var st = (typeof style === 'number') ? style : fw_styleRaw();
    if (st < 1) st = 1;
    return fw_numProp(fw_satKey(st), fw_satDef(st), 30, 150);
}

function fw_setSat(v, style) {
    var st = (typeof style === 'number') ? style : fw_styleRaw();
    if (st < 1) st = 1;
    v = Math.round(Number(v) || 0);
    if (v < 30) v = 30;
    if (v > 150) v = 150;
    try { window.SetProperty(fw_satKey(st), v); } catch (eSS2) {   }
}

function fw_grain() {
    return fw_numProp(FW_PROP_GRAIN, 35, 0, 100);
}

function fw_setGrain(v) {
    v = Math.round(Number(v) || 0);
    if (v < 0) v = 0;
    if (v > 100) v = 100;
    try { window.SetProperty(FW_PROP_GRAIN, v); } catch (eG1) {   }
}

function fw_gloss() {
    return fw_numProp(FW_PROP_GLOSS, 60, 0, 100);
}

function fw_setGloss(v) {
    v = Math.round(Number(v) || 0);
    if (v < 0) v = 0;
    if (v > 100) v = 100;
    try { window.SetProperty(FW_PROP_GLOSS, v); } catch (eGl) {   }
}

function fw_refract() {
    return fw_numProp(FW_PROP_REFRACT, 45, 0, 100);
}

function fw_setRefract(v) {
    v = Math.round(Number(v) || 0);
    if (v < 0) v = 0;
    if (v > 100) v = 100;
    try { window.SetProperty(FW_PROP_REFRACT, v); } catch (eRf) {   }
}

function fw_fx(key, cls) {
    if (g_fwFx[key]) return g_fwFx[key];
    var e = null;
    try { e = d2d.Effect(cls); } catch (eFx) { e = null; }
    if (e) g_fwFx[key] = e;
    return e;
}

function fw_argb(a, rgb) {
    a = Math.round(a);
    if (a < 0) a = 0;
    if (a > 255) a = 255;
    return ((a << 24) | (rgb & 0xffffff)) >>> 0;
}

function fw_satMatrix(s) {
    var lr = 0.2126, lg = 0.7152, lb = 0.0722;
    var ir = lr * (1 - s), ig = lg * (1 - s), ib = lb * (1 - s);
    return new Float32Array([
        ir + s, ig, ib, 0,
        ir, ig + s, ib, 0,
        ir, ig, ib + s, 0,
        0, 0, 0, 1,
        0, 0, 0, 0
    ]);
}

function fw_d2dBlurSigma(h) {
    var b = 0;
    try { b = fw_blurValue(); } catch (eBS) { b = 20; }
    if (!(b > 0)) return 0;
    var k = (h > 0) ? (h / 1080) : 1;
    if (!(k > 0)) k = 1;
    return b * 0.85 * k;
}

function fw_styleTintAlpha(style) {
    var raw = 0;
    try { raw = fw_maskRaw(); } catch (eTA) { raw = fw_isDark() ? 180 : 150; }
    var a = Math.round(raw);
    if (a > 255) a = 255;
    if (a < 0) a = 0;
    if (g_fw_lastHasRealImg === false) a = Math.round(a * 0.4);
    return a;
}

function fw_d2dChain(src, w, h, style) {
    var out = null;
    var sig = fw_d2dBlurSigma(h);
    if (style === 0) sig *= 2;
    else if (style === 3) sig *= 0.9;
    var bl = fw_fx('blur', FW_CLS_BLUR);
    if (bl && sig > 0.35) {
        try {
            bl.SetValue(0, sig);
            bl.SetInput(0, src);
            out = bl;
        } catch (eBl) { out = null; }
    }
    var satv = (style >= 1 ? fw_sat(style) : 100) / 100;
    if (Math.abs(satv - 1) > 0.02) {
        var cm = fw_fx('cm', FW_CLS_CM);
        if (cm) {
            try {
                cm.SetValue(0, fw_satMatrix(satv));
                if (out) cm.SetInputEffect(0, out);
                else cm.SetInput(0, src);
                out = cm;
            } catch (eCm) {   }
        }
    }
    return out;
}
function fw_drawGrainD2D(gr, w, h) {
    var gv = fw_grain();
    if (!(gv > 0)) return;
    var tb = fw_fx('turb', FW_CLS_TURB);
    var op = fw_fx('opac', FW_CLS_OPAC);
    if (!tb || !op) return;
    try {
        tb.SetValue(1, new Float32Array([w, h]));
        tb.SetValue(2, new Float32Array([0.45, 0.45]));
        tb.SetValue(3, 2);
        tb.SetValue(4, 7);
        op.SetValue(0, Math.max(0.01, Math.min(0.5, gv / 100 * 0.14)));
        op.SetInputEffect(0, tb);
        gr.DrawEffect(op, 0, 0, 0, 0, w, h);
    } catch (eGr) {   }
}

function fw_drawGlassD2D(gr, w, h) {
    var gl = fw_gloss();
    if (gl > 0) {
        var a1 = Math.round(255 * 0.16 * (gl / 100));
        var band = Math.max(8, Math.round(h * 0.30));
        try { gr.FillGradRect(0, 0, w, band, 90, fw_argb(a1, 0xffffff), fw_argb(0, 0xffffff)); } catch (eGl1) {   }
        try { gr.FillSolidRect(0, 0, w, Math.max(1, Math.round(h * 0.002)), fw_argb(Math.min(255, a1 + 24), 0xffffff)); } catch (eGl2) {   }
        var sb = Math.max(8, Math.round(h * 0.22));
        var a2 = Math.round(255 * 0.12 * (gl / 100));
        try { gr.FillGradRect(0, h - sb, w, sb, 90, fw_argb(0, 0x000000), fw_argb(a2, 0x000000)); } catch (eGl3) {   }
    }
    var rf = fw_refract();
    if (rf > 0) {
        var a3 = Math.round(255 * 0.13 * (rf / 100));
        var ew = Math.max(6, Math.round(w * 0.09));
        try { gr.FillGradRect(0, 0, ew, h, 0, fw_argb(a3, 0x000000), fw_argb(0, 0x000000)); } catch (eRf1) {   }
        try { gr.FillGradRect(w - ew, 0, ew, h, 180, fw_argb(a3, 0x000000), fw_argb(0, 0x000000)); } catch (eRf2) {   }
    }
}

function fw_drawWallpaperD2D(gr, w, h, wallImg) {
    var style = fw_style();
    if (!isImage(wallImg)) {
        try { gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(30) : GetGrey(255)); } catch (eNo) {   }
        return false;
    }
    var base = wallImg;
    try {
        var bw0 = base.Width | 0, bh0 = base.Height | 0;
        if (!(bw0 === w && bh0 === h)) {
            var rs = base.Resize(w, h, 1);
            if (isImage(rs) && (rs.Width | 0) === w && (rs.Height | 0) === h) base = rs;
        }
    } catch (eRs) { base = wallImg; }

    var drew = false;
    var out = null;
    try { out = fw_d2dChain(base, w, h, style); } catch (eChain) { out = null; }
    if (out) {
        try { gr.DrawEffect(out, 0, 0, 0, 0, w, h); drew = true; } catch (eDE) { drew = false; }
    }
    if (!drew) {
        try {
            gr.DrawImage(base, 0, 0, w, h, 0, 0, base.Width, base.Height, 0, 255);
            drew = true;
        } catch (eDI) { drew = false; }
    }
    if (!drew) {
        try { gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(30) : GetGrey(255)); } catch (eNo2) {   }
        return false;
    }
    if (style === 0) {
        var a0 = fw_maskAlpha();
        if (a0 > 0) gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(25, a0) : GetGrey(255, a0));
        return true;
    }
    var ta = fw_styleTintAlpha(style);
    if (ta > 0) gr.FillSolidRect(0, 0, w, h, fw_isDark() ? GetGrey(20, ta) : GetGrey(255, ta));
    if (style === 2) fw_drawGrainD2D(gr, w, h);
    if (style === 3) fw_drawGlassD2D(gr, w, h);
    return true;
}function fw_setOn(v) {
    g_fw_live = !!v;
}

function fw_legacyCfgPath() {
    return SettingsPath + 'FULLSCREENWALLPAPER.cfg';
}
var FW_CFG_NUM_KEYS = ['src', 'bd', 'bl', 'md', 'ml', 'q', 'st', 'sa', 'gr', 'gl', 'rf'];
var g_fwLegacyCfgChecked = false;

function fw_rawNum(key, def) {
    var v = def;
    try { v = Number(window.GetProperty(key, def)); } catch (e) { v = def; }
    return isFinite(v) ? v : def;
}

function fw_cfgParamFields() {
    return {
        src: fw_source(),
        img:  fw_imagePath(),
        bd:  fw_rawNum(FW_PROP_BLUR, 20),
        bl:  fw_rawNum(FW_PROP_BLUR_LT, 30),
        md:  fw_rawNum(FW_PROP_MASK, 180),
        ml:  fw_rawNum(FW_PROP_MASK_LT, 150),
        q:   fw_quality(),
        st:  fw_styleRaw(),
        sa:  fw_sat(fw_styleRaw() < 1 ? 1 : fw_styleRaw()),
        gr:  fw_grain(),
        gl:  fw_gloss(),
        rf:  fw_refract()
    };
}
function fw_cfgMergeLegacy(data, legacy) {
    if (!data || typeof data !== 'object' || !legacy || typeof legacy !== 'object') return false;
    var changed = false;
    for (var i = 0; i < FW_CFG_NUM_KEYS.length; i++) {
        var k = FW_CFG_NUM_KEYS[i];
        if (data[k] === undefined && typeof legacy[k] === 'number' && isFinite(legacy[k])) {
            data[k] = legacy[k];
            changed = true;
        }
    }
    if (typeof data.img !== 'string' && typeof legacy.img === 'string') {
        data.img = legacy.img;
        changed = true;
    }
    if (data[FW_SHARED_KEY] === undefined && (legacy.on === true || legacy.on === 1 || legacy.on === false || legacy.on === 0)) {
        data[FW_SHARED_KEY] = (legacy.on === true || legacy.on === 1) ? 1 : 0;
        changed = true;
    }
    return changed;
}
function fw_cfgWrite() {
    try {
        var data = fw_themeCfgRead();
        var f = fw_cfgParamFields();
        for (var k in f) {
            if (Object.prototype.hasOwnProperty.call(f, k)) data[k] = f[k];
        }
        try { if (Object.prototype.hasOwnProperty.call(data, 'on')) delete data.on; } catch (eDel) {   }
        writeCfgAtomic(fw_themeCfgPath(), JSON.stringify(data));
        return true;
    } catch (e) {
        try { eoleLog('[FW] 写配置文件失败: ' + e); } catch (x) {   }
        return false;
    }
}

function fw_cfgRead() {
    try {
        var data = fw_themeCfgRead();
        if (!g_fwLegacyCfgChecked) {
            g_fwLegacyCfgChecked = true;
            var legacyPath = fw_legacyCfgPath();
            var legacy = null;
            try { if (utils.FileExists(legacyPath)) legacy = eoleStateReadJsonFile(legacyPath); } catch (eLeg) { legacy = null; }
            if (legacy && typeof legacy === 'object') {
                fw_cfgMergeLegacy(data, legacy);
                try {
                    if (writeCfgAtomic(fw_themeCfgPath(), JSON.stringify(data))) {
                        try { if (utils.FileExists(legacyPath)) g_files.DeleteFile(legacyPath); } catch (eDLeg) {   }
                    }
                } catch (eMigW) {   }
            }
        }
        return (data && typeof data === 'object') ? data : null;
    } catch (e) { return null; }
}

function fw_broadcast(on) {
    var v = (typeof on === "boolean") ? on : fw_enabled();
    try { window.SetProperty(FW_PROP_ENABLED, v); } catch (e) {   }
    try { fw_sharedSet(v); } catch (eS) {   }
    try { fw_cfgWrite(); } catch (eW) {   }
    try { g_fw_sharedRaw = null; } catch (eC) {   }
    try { g_fw_live = v; } catch (eL) {   }
    try { fw_notify("fullscreenWallpaper", v); } catch (e) {   }
    try { window.Repaint(); } catch (e3) {   }
}

var g_fw_adopt = false;

function fw_propsSnapshot() {
    return {
        on:  fw_enabled() ? 1 : 0,
        src: fw_source(),
        img: fw_imagePath(),
        bd:  fw_rawNum(FW_PROP_BLUR, 20),
        bl:  fw_rawNum(FW_PROP_BLUR_LT, 30),
        md:  fw_rawNum(FW_PROP_MASK, 180),
        ml:  fw_rawNum(FW_PROP_MASK_LT, 150),
        q:   fw_quality(),
        st:  fw_styleRaw(),
        sa:  fw_sat(fw_styleRaw() < 1 ? 1 : fw_styleRaw()),
        gr:  fw_grain(),
        gl:  fw_gloss(),
        rf:  fw_refract(),
        dk:  fw_rawNum(FW_PROP_DARK, -1),
        dr:  fw_rawNum(FW_PROP_DARK_REF, -1),
        at:  fw_rawNum(FW_PROP_DARK_AT, 0),
        dkn: fw_isDark() ? 1 : 0
    };
}

function fw_publish() {
    if (g_fw_adopt) return;       
    try { fw_notify("fw_values", JSON.stringify(fw_propsSnapshot())); } catch (e) {   }
}

function fw_adopt(info) {
    var o = null;
    try { o = (typeof info === "string") ? JSON.parse(info) : info; } catch (e) { o = null; }
    if (!o || typeof o !== "object") return;
    g_fw_adopt = true;
    try {
        if (o.on !== undefined)  window.SetProperty(FW_PROP_ENABLED, !!o.on);
        if (o.src !== undefined) window.SetProperty(FW_PROP_SOURCE, Number(o.src) || 0);
        if (o.img !== undefined) window.SetProperty(FW_PROP_IMAGE, String(o.img || ""));
        if (o.bd !== undefined)  window.SetProperty(FW_PROP_BLUR, Number(o.bd) || 0);
        if (o.bl !== undefined)  window.SetProperty(FW_PROP_BLUR_LT, Number(o.bl) || 0);
        if (o.md !== undefined)  window.SetProperty(FW_PROP_MASK, Number(o.md) || 0);
        if (o.ml !== undefined)  window.SetProperty(FW_PROP_MASK_LT, Number(o.ml) || 0);
        if (o.q !== undefined)   window.SetProperty(FW_PROP_QUALITY, Number(o.q) || 1);
        if (o.st !== undefined)  window.SetProperty(FW_PROP_STYLE, fw_styleNorm(o.st));
        if (o.sa !== undefined)  { try { fw_setSat(Number(o.sa) || 100, fw_styleRaw() < 1 ? 1 : fw_styleRaw()); } catch (eSa2) {   } }
        if (o.gr !== undefined)  { try { fw_setGrain(Number(o.gr) || 0); } catch (eGr2) {   } }
        if (o.gl !== undefined)  { try { fw_setGloss(Number(o.gl) || 0); } catch (eGl2) {   } }
        if (o.rf !== undefined)  { try { fw_setRefract(Number(o.rf) || 0); } catch (eRf2) {   } }
        if (o.dk !== undefined)  window.SetProperty(FW_PROP_DARK, Number(o.dk));
        if (o.dr !== undefined)  window.SetProperty(FW_PROP_DARK_REF, Number(o.dr));
        if (o.at !== undefined)  window.SetProperty(FW_PROP_DARK_AT, Number(o.at));
        if (o.dkn !== undefined && o.dkn !== null && isFinite(Number(o.dkn))) {
            window.SetProperty(FW_PROP_DARK, Number(o.dkn) ? 1 : 0);
            try { window.SetProperty(FW_PROP_DARK_REF, fw_bgIsDark() ? 1 : 0); } catch (eDkR) {   }
            window.SetProperty(FW_PROP_DARK_AT, (new Date()).getTime());
        }
    } catch (eA) {   }
    g_fw_adopt = false;
    try { g_fw_sharedRaw = null; } catch (eC) {   }
    try {
        if (o.on !== undefined) g_fw_live = !!o.on;
    } catch (eL) {   }
}

function JSON_parse(info) {
	try {
	   return JSON.parse(info);
	} catch (e) {
		eoleLog(e)
		return null;
	}
}
function JSON_stringify(info) {
	try {
	   return JSON.stringify(info);
	} catch (e) {
		eoleLog(e)
	}
}
function CreatePlaylist(pl_place, pl_name) {
	try {
		result = utils.InputBox(window.ID, "为播放列表命名", "新建播放列表", "新播放列表", true);
		if (result){
			if (result == "") {
				plman.CreatePlaylist(pl_place, "新播放列表");
			} else plman.CreatePlaylist(pl_place, result);
			return true;
		} else return false;
	} catch (e) {
	}
}

var g_lx_now = null;
var g_lx_items = null;
var g_lx_urls = null;
var g_lx_file = '';
var g_lx_fileLoaded = false;

function lxEoleCacheSubPath(sub, file) {
	var base = '';
	try {
		var a = (typeof globalProperties !== 'undefined' && globalProperties) ? String(globalProperties.lx_artist_cache_dir || '') : '';
		a = a.replace(/[\\\/]+$/, '');
		if (a) {
			var i = Math.max(a.lastIndexOf('\\'), a.lastIndexOf('/'));
			if (i > 0) base = a.substring(0, i);
		}
	} catch (eBase) {   }
	if (!base) {
		try { if (fb.ProfilePath) base = String(fb.ProfilePath).replace(/[\\\/]+$/, '') + '\\Lxbox\\cache'; } catch (eBase2) {   }
	}
	if (!base) return '';
	return base + '\\' + sub + (file ? ('\\' + file) : '');
}

function lxInfoPaths() {
	var out = [];
	if (g_lx_file) out.push(g_lx_file);
	var np = lxEoleCacheSubPath('nowplaying', 'info.json');
	if (np && out.indexOf(np) < 0) out.push(np);
	try {
		if (fb.ProfilePath) {
			var defP = String(fb.ProfilePath).replace(/[\\\/]+$/, "") + "\\Lxbox\\cache\\nowplaying\\info.json";
			if (out.indexOf(defP) < 0) out.push(defP);
			var defP2 = String(fb.ProfilePath).replace(/[\\\/]+$/, "") + "\\Lxbox\\nowplaying\\info.json";
			if (out.indexOf(defP2) < 0) out.push(defP2);
			var defP3 = String(fb.ProfilePath).replace(/[\\\/]+$/, "") + "\\webview-ui\\Eole\\Eole-video-meta.json";
			if (out.indexOf(defP3) < 0) out.push(defP3);
		}
	} catch (e) {   }
	return out;
}

function lxLoadItems(force) {
	if (!g_lx_items) g_lx_items = {};
	if (!force) return g_lx_items;
	if (typeof utils.ReadTextFile !== 'function') { g_lx_fileLoaded = true; return g_lx_items; }
	var fresh = {};
	var freshCount = 0;
	var paths = lxInfoPaths();
	for (var i = 0; i < paths.length; i++) {
		try {
			var txt = String(utils.ReadTextFile(paths[i], 65001) || "");
			if (!txt) continue;
			var j = JSON.parse(txt.replace(/^\uFEFF/, ""));
			if (j && j.items && typeof j.items === 'object') {
				for (var k in j.items) {
					var v = j.items[k];
					if (v && (v.title || v.artist)) { fresh[k.toLowerCase()] = v; ++freshCount; }
				}
			}
		} catch (e) {   }
	}
	if (freshCount > 0) g_lx_items = fresh;
	g_lx_fileLoaded = true;
	return g_lx_items;
}

function lxInfoOf(metadb) {
	if (!metadb) return null;
	var p = '';
	try { p = String(metadb.Path || '').toLowerCase(); } catch (e) { return null; }
	if (!p) return null;
	if (!g_lx_fileLoaded) lxLoadItems(true);
	if (g_lx_items && g_lx_items[p]) return g_lx_items[p];
	/* 视频“歌名/歌手”映射（Eole-video-meta.json）按去协议、去时效参数后的键保存 */
	try {
		var vnk = (typeof eoleVideoStreamKey === 'function') ? eoleVideoStreamKey(p) : '';
		if (vnk && vnk !== p && g_lx_items && g_lx_items[vnk]) return g_lx_items[vnk];
	} catch (eLxVNK) {   }
	if (g_lx_urls && g_lx_urls[p]) return g_lx_urls[p];
	return null;
}

function lxTfLit(v) {
	return "'" + String(v == null ? "" : v).replace(/'/g, "''").replace(/\r?\n/g, " ") + "'";
}

function lxFillFormat(fmt) {
	if (!g_lx_now || !fmt) return fmt;
	var map = null;
	try { map = { artist: g_lx_now.artist, title: g_lx_now.title, album: g_lx_now.album }; } catch (eDead) { g_lx_now = null; return fmt; }
	var out = String(fmt);
	for (var k in map) {
		if (map[k] == null || map[k] === "") continue;
		out = out.replace(new RegExp("%" + k + "%", "gi"), lxTfLit(map[k]));
	}
	return out;
}

function lxApplyNow(info) {
	g_lx_fileLoaded = false;
	if (info && typeof info === 'object') {
		try {
			var src = info;
			var norm = {
				artist: String(src.artist || ""),
				title: String(src.title || ""),
				album: String(src.album || ""),
				url: String(src.url || ""),
				cover: String(src.cover || ""),
				file: src.file ? String(src.file) : "",
				ts: Number(src.ts) || 0
			};
			info = (norm.title || norm.artist) ? norm : null;
		} catch (eNorm) { info = null; }
	} else if (!info) {
		info = null;
	}
	if (!info) {
		g_lx_now = null;
	} else {
		g_lx_now = info;
		if (info.file) g_lx_file = String(info.file);
		if (info.url) {
			if (!g_lx_urls) g_lx_urls = {};
			g_lx_urls[String(info.url).toLowerCase()] =
				{ artist: info.artist || "", title: info.title || "", album: info.album || "", cover: info.cover || "", ts: info.ts || 0 };
		}
	}
	if (typeof lxRefresh === 'function') { try { lxRefresh(); } catch (e) {   } }
	try { window.Repaint(); } catch (e2) {   }
}

function lxNotify(name, info) {
	switch (name) {
		case "lx_cache_dir":
			globalProperties.lx_artist_cache_dir = (typeof info === 'string') ? info : '';
			return true;
		case "lx_lyric_dir":
			globalProperties.lx_lyric_dir = (typeof info === 'string') ? info : '';
			return true;
		case "lx_now_info":
			lxApplyNow(info);
			return true;
		case "lx_now_json":
			try { lxApplyNow(JSON.parse(String(info))); } catch (e) {   }
			return true;
		case "lx_now_text":
			if (typeof info === 'string' && info) {
				var p = info.split(' - ');
				lxApplyNow((p.length > 1) ? { artist: p[0], title: p.slice(1).join(' - ') } : { artist: '', title: info });
			}
			return true;
		case "lx_now_clear":
			lxApplyNow(null);
			return true;
		case "lx_cover_map_file":
			try { eoleLxCoverReload((typeof info === 'string' && info) ? info : ''); } catch (eMapF) {   }
			return false;
		case "lx_cover_warm":
			try { eoleLxCoverReload(''); } catch (eMapW) {   }
			return false;
	}
	return false;
}

setTimeout(function () { try { fw_notify('lx_now_request', true); } catch (e) {   } }, 1500);
setTimeout(function () { try { fw_notify('lx_cache_dir_request', true); } catch (e) {   } }, 1800);
setTimeout(function () { try { fw_notify('lx_cache_dir_request', true); } catch (e) {   } }, 4500);
setTimeout(function () { try { fw_notify('lx_lyric_dir_request', true); } catch (e) {   } }, 1800);
setTimeout(function () { try { fw_notify('lx_lyric_dir_request', true); } catch (e) {   } }, 4500);

var RAIL_W_EXPANDED = 110;     
var RAIL_W_COLLAPSED = 47;     
var RAIL_BREAK_W = 800;        
var RAIL_TITLEBAR_H_SMALL = 36;  
var RAIL_TITLEBAR_H_BIG = 50;    

function railCollapsePref() {
	var v = eoleStateGet('SIDEBARCOLLAPSED', null);
	if (v === null || v === undefined || v === '') return -1;
	v = Number(v);
	return (v === 0 || v === 1) ? v : -1;
}

function railCollapsePrefSet(v) {
	v = (v === 1 || v === true) ? 1 : 0;
	eoleStateSet('SIDEBARCOLLAPSED', v);
}

function railWidePref() {
	var v = Number(eoleStateGet('SIDEBARWIDEBAR', 0));
	return v === 1 ? 1 : 0;
}
function railTitlebarH() {
	var hRaw = railWidePref() === 1 ? RAIL_TITLEBAR_H_BIG : RAIL_TITLEBAR_H_SMALL;
	return (typeof eolePx === 'function') ? eolePx(hRaw) : hRaw;
}

function fwSeedShared() {
    var st = null;
    try { st = fw_sharedState(true); } catch (e) { st = null; }
    if (st !== null) return null;
    var on = false;
    try { on = !!fw_enabled(); } catch (e2) { on = false; }
    try { fw_sharedSet(on); } catch (e3) {   }
    try { g_fw_sharedRaw = null; } catch (e4) {   }
    try { g_fw_live = on; } catch (e5) {   }
    return on;
}

function fwApplyCfg() {
    var c = null;
    try { c = (typeof fw_cfgRead === 'function') ? fw_cfgRead() : null; } catch (e) { c = null; }
    if (!c) return false;
    try {
        var fwOn = fw_sharedState(true);
        if (typeof fwOn === 'boolean') window.SetProperty(FW_PROP_ENABLED, fwOn);
        if (typeof c.src === 'number')  window.SetProperty(FW_PROP_SOURCE, c.src);
        if (typeof c.img === 'string') {
            var img = c.img;
            try { if (typeof fw_normalizeImagePath === 'function') img = fw_normalizeImagePath(img); } catch (eN) {   }
            window.SetProperty(FW_PROP_IMAGE, img);
        }
        if (typeof c.bd === 'number')   window.SetProperty(FW_PROP_BLUR, c.bd);
        if (typeof c.bl === 'number')   window.SetProperty(FW_PROP_BLUR_LT, c.bl);
        if (typeof c.md === 'number')   window.SetProperty(FW_PROP_MASK, c.md);
        if (typeof c.ml === 'number')   window.SetProperty(FW_PROP_MASK_LT, c.ml);
        if (typeof c.q === 'number')    window.SetProperty(FW_PROP_QUALITY, c.q);
        if (typeof c.st === 'number')   window.SetProperty(FW_PROP_STYLE, fw_styleNorm(c.st));
        if (typeof c.sa === 'number')   { try { fw_setSat(c.sa, fw_styleRaw() < 1 ? 1 : fw_styleRaw()); } catch (eSa3) {   } }
        if (typeof c.gr === 'number')   window.SetProperty(FW_PROP_GRAIN, c.gr);
        if (typeof c.gl === 'number')   window.SetProperty(FW_PROP_GLOSS, c.gl);
        if (typeof c.rf === 'number')   window.SetProperty(FW_PROP_REFRACT, c.rf);
    } catch (e2) { return false; }
    return true;
}

var settingRoot = fb.ProfilePath + 'Eole\\eole-settings\\';

var g_settingIndex = null;

function refreshSettingIndex() {
    var files = null;
    try { files = utils.Glob(settingRoot + "*"); } catch (e) { files = null; }
    if (!files) files = [];
    var map = {};
    for (var i = 0; i < files.length; ++i) {
        var path = String(files[i]);
        var us = path.lastIndexOf('_'), sl = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));
        if (us <= sl || us <= 0) continue;
        if (path.charAt(sl + 1) === '.') continue;
        var key = path.substring(sl + 1, us), val = path.substring(us + 1);
        var old = map[key];
        if (old === undefined || Number(val) > Number(old)) map[key] = val;
    }
    try {
        for (var gi = 0; gi < EOLE_STATE_GROUPS.length; ++gi) {
            var groupData = eoleStateLoadGroup(EOLE_STATE_GROUPS[gi].name, true);
            if (!groupData) continue;
            for (var gk in groupData) {
                if (Object.prototype.hasOwnProperty.call(groupData, gk) && groupData[gk] !== undefined && groupData[gk] !== null) {
                    map[gk] = groupData[gk];
                }
            }
        }
    } catch (eGroups) {   }
    g_settingIndex = map;
    return map;
}

function eoleSetting(prefix, fallback) {
    var map = g_settingIndex;
    if (map === null) map = refreshSettingIndex();
    if (!map) return fallback;
    var raw = map[prefix];
    if (raw === undefined) return fallback;
    var value = Number(raw);
    return isFinite(value) ? value : fallback;
}

var g_fwExtCover = "";

// ---- cover accent: single scheme source + cross-panel broadcast ----
// Derived state only; intentionally NOT added to fw_propsSnapshot/fw_values.
// Panels read fw_accentColor(dark); the panel that receives the downloaded
// cover computes and broadcasts "fw_accent" so late/closed-loop panels refresh.
var g_fw_accentMemo = { path: "", ext: "", dark: null, col: 0, ok: 0 };
var g_fw_accentCssMemo = { path: "", ext: "", dark: -1, rev: -1, at: 0, hex: "" };
var g_fw_accentRemote = { path: "", dark: null, col: 0 };
var g_fw_accentRev = 0;
var g_fw_accentBcastSig = "";
var g_fw_accentBcastTimer = 0;

function fw_accentPathOf(h) {
    try { h = h || fb.GetNowPlaying(); return h ? String(h.Path || "") : ""; } catch (eP) { return ""; }
}

function fw_accentRevNow() { return g_fw_accentRev; }

function fw_accentImage(np) {
    try { if (!np) np = fb.GetNowPlaying(); } catch (e0) { np = null; }
    var path = fw_accentPathOf(np);
    var stream = /^https?:\/\//i.test(path);
    try {
        if (np && fw_isVideoTrack(np)) {
            var vim = fw_videoFrame();
            if (isImage(vim) && vim.Width > 1 && vim.Height > 1) return vim;
        }
    } catch (eV0) { }
    // Streamed tracks carry no embedded art: prefer the downloaded cover file pushed by Lxbox.
    if (stream && g_fwExtCover) {
        try {
            var sim = gdi.Image(g_fwExtCover);
            if (isImage(sim) && sim.Width > 1 && sim.Height > 1) return sim;
        } catch (e1) { }
    }
    try {
        var cov = fw_coverArt(np);
        if (isImage(cov) && cov.Width > 1 && cov.Height > 1) return cov;
    } catch (e2) { }
    if (g_fwExtCover) {
        try {
            var eim = gdi.Image(g_fwExtCover);
            if (isImage(eim) && eim.Width > 1 && eim.Height > 1) return eim;
        } catch (e3) { }
    }
    return null;
}

function fw_accentCompute(dark) {
    var path = fw_accentPathOf();
    var d = !!dark;
    var col = 0;
    try {
        var img = fw_accentImage(null);
        if (isImage(img)) col = (coverSchemeTop(img, d) >>> 0);
    } catch (eC) { col = 0; }
    return { path: path, dark: d ? 1 : 0, col: col };
}

function fw_accentColor(dark) {
    var d = !!dark;
    var path = fw_accentPathOf();
    if (!path) return 0;
    if (g_fw_accentRemote.col &&
        g_fw_accentRemote.path === path &&
        g_fw_accentRemote.dark === (d ? 1 : 0)) {
        return g_fw_accentRemote.col >>> 0;
    }
    if (g_fw_accentMemo.ok && g_fw_accentMemo.col &&
        g_fw_accentMemo.path === path &&
        g_fw_accentMemo.ext === g_fwExtCover &&
        g_fw_accentMemo.dark === d) {
        return g_fw_accentMemo.col >>> 0;
    }
    var r = fw_accentCompute(d);
    if (r.col) {
        g_fw_accentMemo = { path: path, ext: g_fwExtCover, dark: d, col: r.col, ok: 1 };
    }
    return r.col >>> 0;
}

// Public CSS colour form of fw_accentColor(): '#rrggbb' or ''. Keeps its own
// negative-retry cache so callers do not re-extract on every poll.
function fw_accentCss(dark) {
    var d = !!dark;
    var dk = d ? 1 : 0;
    var path = fw_accentPathOf();
    var rev = g_fw_accentRev;
    var now = Date.now();
    var c = g_fw_accentCssMemo;
    if (c.path === path && c.ext === g_fwExtCover && c.dark === dk && c.rev === rev &&
        (c.hex || !path || now - c.at < 2000)) {
        return c.hex;
    }
    var hex = '';
    if (path) {
        try {
            var col = fw_accentColor(d) >>> 0;
            if (col) hex = '#' + ('000000' + (col & 0xffffff).toString(16)).slice(-6);
        } catch (eCss) { hex = ''; }
    }
    g_fw_accentCssMemo = { path: path, ext: g_fwExtCover, dark: dk, rev: rev, at: now, hex: hex };
    return hex;
}

var g_fwNpTF = {};
function fw_npVal(expr) {
    var tf = g_fwNpTF[expr];
    if (!tf) {
        try { tf = fb.TitleFormat(expr); g_fwNpTF[expr] = tf; } catch (eNP0) { return ''; }
    }
    try { return String(tf.Eval(true) || '').replace(/^\s+|\s+$/g, ''); } catch (eNP1) { return ''; }
}
function fw_npHandleVal(handle, expr) {
    try { return String(fb.TitleFormat(expr).EvalWithMetadb(handle) || '').replace(/^\s+|\s+$/g, ''); } catch (eNP2) { return ''; }
}
function fw_nowPlayingInfo() {
    var out = { title: '', artist: '', album: '', path: '', stream: 0, key: '' };
    try {
        if (!fb.IsPlaying) return out;
        var h = fb.GetNowPlaying();
        if (!h) return out;
        var p = '';
        try { p = String(h.Path || h.RawPath || ''); } catch (eNP3) { p = ''; }
        var low = p.toLowerCase();
        var stream = (low.indexOf('http://') === 0 || low.indexOf('https://') === 0 ||
            low.indexOf('rtsp://') === 0 || low.indexOf('mms://') === 0) ? 1 : 0;
        var title = fw_npVal('%title%');
        var artist = fw_npVal('%artist%');
        var album = fw_npVal('%album%');
        if (!title) title = fw_npHandleVal(h, '%title%');
        if (!artist) artist = fw_npHandleVal(h, '%artist%');
        if (!album) album = fw_npHandleVal(h, '%album%');
        out.title = title.substring(0, 400);
        out.artist = artist.substring(0, 300);
        out.album = album.substring(0, 300);
        out.path = p.substring(0, 1200);
        out.stream = stream;
        out.key = out.path + '|' + stream + '|' + out.title + '|' + out.artist + '|' + out.album;
    } catch (eNP4) {   }
    return out;
}

function fw_videoThemeSnapshot() {
    var dark = 0, fontAdj = 0;
    var blur = 20, sat = 55, mask = 180;
    try { if (typeof fw_isDark === 'function' && fw_isDark()) dark = 1; } catch (eVS0) { dark = 0; }
    try {
        if (typeof globalProperties !== 'undefined' && globalProperties) fontAdj = Number(globalProperties.fontAdjustement) || 0;
    } catch (eVS8) { fontAdj = 0; }
    if (!isFinite(fontAdj)) fontAdj = 0;
    fontAdj = Math.max(-5, Math.min(20, Math.round(fontAdj)));
    try { if (typeof fw_blurValue === 'function') blur = Number(fw_blurValue()); } catch (eVS2) { blur = 20; }
    try { if (typeof fw_sat === 'function') sat = Number(fw_sat(1)); } catch (eVS3) { sat = 55; }
    try { if (typeof fw_maskRaw === 'function') mask = Number(fw_maskRaw()); } catch (eVS6) { mask = dark ? 180 : 150; }
    if (!isFinite(blur)) blur = 20;
    if (!isFinite(sat)) sat = 55;
    if (!isFinite(mask)) mask = dark ? 180 : 150;
    blur = Math.max(0, Math.min(90, blur));
    sat = Math.max(30, Math.min(150, sat));
    mask = Math.max(0, Math.min(255, Math.round(mask)));
    var accent = '';
    try { if (typeof fw_accentCss === 'function') accent = fw_accentCss(!!dark) || ''; } catch (eVS4) { accent = ''; }
    return { dark: dark, fontAdj: fontAdj, blur: blur, sat: sat, mask: mask, accent: accent };
}

function fw_accentInvalidate() {
    g_fw_accentMemo.ok = 0;
    g_fw_accentMemo.col = 0;
    g_fw_accentRev++;
}

function fw_accentBroadcast(delayMs) {
    try {
        if (g_fw_accentBcastTimer) {
            try { clearTimeout(g_fw_accentBcastTimer); } catch (eT) { }
        }
        g_fw_accentBcastTimer = setTimeout(function () {
            g_fw_accentBcastTimer = 0;
            try {
                var r = fw_accentCompute(!!fw_isDark());
                if (!r.path || !r.col) return;
                var sig = r.path + "|" + r.dark + "|" + r.col;
                if (sig === g_fw_accentBcastSig) return;
                g_fw_accentBcastSig = sig;
                g_fw_accentRemote = { path: r.path, dark: r.dark, col: r.col };
                fw_notify("fw_accent", JSON.stringify({
                    v: 1, path: r.path, dark: r.dark, col: r.col
                }));
                if (typeof wallRequestSwitch === 'function' &&
                    typeof fw_styleRaw === 'function' && fw_styleRaw() === 4) {
                    wallRequestSwitch();
                }
            } catch (eB) { }
        }, delayMs || 0);
    } catch (eS) { }
}

function fw_accentIngest(info) {
    var o = null;
    try { o = (typeof info === "string") ? JSON.parse(info) : info; } catch (eP) { o = null; }
    if (!o || !o.path || !o.col) return false;
    var cur = fw_accentPathOf();
    if (cur && String(cur).toLowerCase() !== String(o.path).toLowerCase()) return false;
    var dk = o.dark ? 1 : 0;
    var col = Number(o.col) >>> 0;
    if (g_fw_accentRemote.path === String(o.path) &&
        g_fw_accentRemote.dark === dk &&
        g_fw_accentRemote.col === col) {
        return false;
    }
    g_fw_accentRemote = { path: String(o.path), dark: dk, col: col };
    fw_accentInvalidate();
    return true;
}

// Shared handler for lx_cover_ready / lx_cover_path. Returns true when the
// pushed path belongs to the current track and was stored.
function fw_coverNotify(info) {
    try {
        if (info && typeof info === "object" && info.url) {
            var curH = null;
            try { curH = fb.GetNowPlaying(); } catch (eH) { curH = null; }
            var curP = curH ? String(curH.Path || "") : "";
            if (curP && curP.toLowerCase() !== String(info.url).toLowerCase()) return false;
        }
        var p = (typeof info === "string") ? info : ((info && info.path) || "");
        if (!p) return false;
        g_fwExtCover = String(p);
        try { if (typeof fw_artInvalidate === "function") fw_artInvalidate(); } catch (eI) { }
        fw_accentInvalidate();
        // The notification is emitted after the file is fully written; a short
        // delay also covers transient read locks while the cover is attached.
        fw_accentBroadcast(60);
        return true;
    } catch (eCv) { return false; }
}


var FW_NATIVE_SURFACE_PANELS = {
    MilkDrop: 1,
    video: 1,
    Biography: 1,
    Immersed_Lyrics: 1
};

var FW_MAIN_CONTENT_PANELS = {
    eolemain: 1, librarytree: 1, libraryfilter: 1, graphicbrowser: 1,
    smoothplaylistmanager: 1, playlistfilter1: 1, playlistfilter2: 1, playlistfilter3: 1,
    playlistheader: 1, bottomplaylist: 1, themesettings: 1, lyricspanel: 1, biography: 1
};

function fw_isMainContentPanel() {
    try { return !!FW_MAIN_CONTENT_PANELS[fw_panelBaseName().toLowerCase()]; } catch (e) { return false; }
}

function fw_syncMainSurface() {
    var on = true;
    try { on = !!fw_sharedOn(); } catch (e0) { on = true; }
    fw_setPseudoTransparency(on);
    try { window.EraseBackground = false; } catch (e1) {   }
    try { window.EraseOnRepaint = false; } catch (e2) {   }
    return !on;
}

function fw_paintMainBase(gr, w, h) {
    try { if (window.__eoleMainHosted) return false; } catch (eHost) {   }
    var opaque = false;
    try { opaque = !fw_sharedOn(); } catch (e0) { opaque = false; }
    if (!opaque) return false;
    try { gr.FillSolidRect(0, 0, w, h, fw_solidBgColour()); } catch (e1) {   }
    return true;
}

function fw_panelBaseName() {
    try {
        var name = String(window.Name === undefined ? "" : window.Name).replace(/^\s+|\s+$/g, "");
        if (!name) name = String(window.Text === undefined ? "" : window.Text).replace(/^\s+|\s+$/g, "");
        return name;
    } catch (eName) {
        return "";
    }
}

function fw_setPseudoTransparency(on) {
    on = !!on;
    try {
        if (window.SupportPseudoTransparency === on) return;
        window.SupportPseudoTransparency = on;
    } catch (eSPT) {   }
}
function fw_applyChildSurface() {
    var name = fw_panelBaseName();
    if (name.toLowerCase() === "eole layout" || FW_NATIVE_SURFACE_PANELS[name]) return false;
    if (fw_isMainContentPanel()) {
        fw_syncMainSurface();
        try { window.ShowCaption = false; } catch (eSCM) {   }
        return true;
    }
    fw_setPseudoTransparency(true);
    try { window.EraseBackground = false; } catch (eEB) {   }
    try { window.EraseOnRepaint = false; } catch (eER) {   }
    try { window.ShowCaption = false; } catch (eSC) {   }
    return true;
}

function fw_syncEraseMode() {
    fw_applyChildSurface();
}

var g_fwWallSwitchGen = 0;
var g_fwWallPending = false;
var g_fwWallHoldTimer = 0;
function fw_wallPendingSet(on) {
    g_fwWallPending = !!on;
    if (g_fwWallPending && g_fwWallHoldTimer) {
        try { clearTimeout(g_fwWallHoldTimer); } catch (ePndT) {   }
        g_fwWallHoldTimer = 0;
    }
}
function fw_wallSensitiveRepaint(delayMs) {
    if (g_fwWallPending) return true;
    if (!(delayMs > 0)) {
        try { window.Repaint(); } catch (eWsr0) {   }
        return false;
    }
    if (g_fwWallHoldTimer) {
        try { clearTimeout(g_fwWallHoldTimer); } catch (eHldT) {   }
        g_fwWallHoldTimer = 0;
    }
    g_fwWallHoldTimer = setTimeout(function () {
        g_fwWallHoldTimer = 0;
        if (g_fwWallPending) return;
        try { window.Repaint(); } catch (eWsr1) {   }
    }, delayMs);
    return false;
}
function fw_wallRepaintNow() {
    try { window.Repaint(true); }
    catch (eWrn0) {
        try { window.Repaint(); } catch (eWrn1) {   }
    }
}
function fw_wallSwitchAccept(info) {
    var gen = 0;
    if (info && typeof info === 'object') gen = Number(info.gen) || 0;
    else if (typeof info === 'number') gen = Number(info) || 0;
    if (gen > 0) {
        if (gen <= g_fwWallSwitchGen) return false;
        g_fwWallSwitchGen = gen;
    }
    fw_wallPendingSet(false);
    return true;
}

function fw_onNotify(name, info) {
    if (name === 'eole_client_size') {
        try {
            var cw = Math.round(Number(info[0]) || 0);
            var ch = Math.round(Number(info[1]) || 0);
            if (cw > 0 && ch > 0) {
                fw_liveClientW = cw;
                fw_liveClientH = ch;
            }
        } catch (eCsz) {   }
        return true;
    }
    if (name === 'set_font') {
        try { fw_fontAdjustApply(info); } catch (eFnt) {   }
        return true;
    }
    if (name === 'fw_theme_request') {
        var dreq = false;
        try { dreq = !!fw_isDark(); } catch (eReq) { dreq = false; }
        try { fw_notify('eole_theme_dark', 'wall|' + (dreq ? '1' : '0')); } catch (eReq2) {   }
        return true;
    }
    if (name === 'fw_values') {
        try { if (typeof fw_adopt === 'function') fw_adopt(info); } catch (eFv) {   }
        try { fw_isDark(true); } catch (eFv2) {   }
        window.SetTimeout(function () {
            try { fw_syncEraseMode(); } catch (eFvErase) {   }
            try {
                if (fw_sharedOn() && typeof wallQueue === 'function') wallQueue(30);
                else if (typeof wallRequestSwitch === 'function') wallRequestSwitch();
            } catch (eFv3) {   }
        }, 0);
        return true;
    }
    if (name === 'lx_cover_ready' || name === 'lx_cover_path') {
        var coverAccepted = false;
        try { coverAccepted = fw_coverNotify(info); } catch (eLxCv) { coverAccepted = false; }
        if (coverAccepted) {
            try { if (typeof wallQueue === 'function') wallQueue(60, true); } catch (eWQ) {   }
        }
        return true;
    }
    if (name === 'fw_accent') {
        var accentChanged = false;
        try { accentChanged = fw_accentIngest(info); } catch (eAI) { accentChanged = false; }
        if (accentChanged) {
            var fwWallBusy = false;
            try {
                fwWallBusy = (typeof wallBuilding !== 'undefined' && !!wallBuilding) ||
                    (typeof wallTimer !== 'undefined' && !!wallTimer) ||
                    (typeof wallTimer2 !== 'undefined' && !!wallTimer2) ||
                    (typeof rsLive !== 'undefined' && !!rsLive);
            } catch (eWb) { fwWallBusy = false; }
            if (!fwWallBusy) {
                try {
                    if (typeof wallRequestSwitch === 'function') wallRequestSwitch();
                    else if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30);
                    else window.Repaint();
                } catch (eAR) {   }
            }
        }
        return true;
    }
    if (name === 'fullscreenWallpaper') {
        try { fw_setOn(info); } catch (eFS) {   }
        window.SetTimeout(function () {
            try { fw_sharedOn(true); } catch (eS) {   }
            try { fw_syncEraseMode(); } catch (eFSErase) {   }
            if (typeof wallGlassAll === 'function') wallGlassAll(true, true);
            try {
                if (!fw_sharedOn()) {
                    if (typeof wallRequestSwitch === 'function') wallRequestSwitch();
                    return;
                }
                if (typeof wallKeySame === 'function' && wallKeySame()) {
                    if (typeof wallRequestSwitch === 'function') wallRequestSwitch();
                    return;
                }
                if (typeof wallQueue === 'function') wallQueue(30);
            } catch (eK1) {   }
        }, 0);
        return true;
    }
    if (name === 'fullscreenWallpaperRefit') {
        if (typeof wallQueue === 'function') wallQueue(30);
        return true;
    }
    if (name === 'fullscreenWallpaperCfg') {
        window.SetTimeout(function () {
            try { fwApplyCfg(); } catch (eC1) {   }
            if (typeof wallQueue === 'function') wallQueue(0);
        }, 0);
        return true;
    }
    if (name === 'fullscreenWallpaperRepaint') {
        try { fw_syncEraseMode(); } catch (eRWErase) {   }
        try { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } catch (eRW) {   }
        if (typeof wallRepaintGlass === 'function') wallRepaintGlass();
        return true;
    }
    return false;
}

try { fw_syncEraseMode(); } catch (eEraseInit) {   }
window.SetTimeout(function () {
    try { fw_syncEraseMode(); } catch (eEraseTimer) {   }
}, 0);
try {
    window.SetTimeout(function () {
        try { fw_notify('eole_panel_ready', 1); } catch (eReady) {   }
    }, 0);
} catch (eReadySchedule) {   }

try {
    if (typeof fw_busInit === 'undefined' && typeof include === 'function') {
        include(fb.ProfilePath + 'Eole\\script\\fw_bus.js');
    }
    if (typeof fw_busInit === 'function') fw_busInit();
} catch (eFwBusInit) {   }

var g_fwPaintHookInstalled = false;
var g_fwFirstPainted = false;
function fw_paintBaseColor() {
    try {
        if (typeof fw_sharedOn === 'function' && fw_sharedOn()) {
            var sc = fw_solidBgColour();
            if (sc) return sc >>> 0;
        }
    } catch (ePbc0) {   }
    try { return fw_isDark() ? GetGrey(30) : GetGrey(250); } catch (ePbc1) { return 0xff1e1e1e; }
}
function fw_paintHookInstall() {
    if (g_fwPaintHookInstalled) return;
    if (typeof on_paint !== 'function') return;
    var origOnPaint = on_paint;
    on_paint = function(gr, x, y, width, height, rects) {
        try {
            var watchTok = (typeof fw_bus_paint_watch !== 'undefined') ? fw_bus_paint_watch : '';
            var needBase = (!g_fwFirstPainted || !!watchTok) && (window.SupportPseudoTransparency !== true);
            if (needBase) {
                g_fwFirstPainted = true;
                var fwBase = fw_paintBaseColor();
                var bw = (typeof ww === 'number' && ww > 0) ? ww : window.Width;
                var bh = (typeof wh === 'number' && wh > 0) ? wh : window.Height;
                if (rects && rects.length) {
                    for (var ri = 0; ri < rects.length; ++ri) {
                        var rr = rects[ri];
                        if (rr && rr.width > 0 && rr.height > 0) gr.FillSolidRect(rr.x, rr.y, rr.width, rr.height, fwBase);
                    }
                } else if (bw > 0 && bh > 0) {
                    gr.FillSolidRect(0, 0, bw, bh, fwBase);
                }
            }
        } catch (ePHBase) {   }
        var ret = origOnPaint.apply(this, arguments);
        try {
            g_fwFirstPainted = true;
            if (typeof fw_bus_last_paint_at !== 'undefined') fw_bus_last_paint_at = (new Date()).getTime();
            var tok = (typeof fw_bus_paint_watch !== 'undefined') ? fw_bus_paint_watch : '';
            if (tok) {
                fw_bus_paint_watch = '';
                try { fw_notify('eole_panel_painted', { name: String(window.Name || ''), token: tok }); } catch (ePHN) {   }
            }
        } catch (ePH) {   }
        return ret;
    };
    g_fwPaintHookInstalled = true;
}
try { fw_paintHookInstall(); } catch (ePH0) {   }
function fw_paintHookRetry() { try { fw_paintHookInstall(); } catch (ePH1) {   } }
try { setTimeout(fw_paintHookRetry, 0); } catch (ePH1s) {   }

function fw_setResizeBg(color) {
    try {
        if (color === undefined) color = fw_paintBaseColor();
        window.ResizeBackgroundColor = (color >>> 0);
    } catch (eRBG) {   }
}
function fw_runPaintRects(gr, rects, drawFn) {
    if (typeof drawFn !== 'function') return false;
    if (rects && rects.length) {
        var did = false;
        for (var i = 0; i < rects.length; i++) {
            var r = rects[i];
            if (!r) continue;
            var rx = Number(r.x) || 0, ry = Number(r.y) || 0;
            var rw = Number(r.width) || 0, rh = Number(r.height) || 0;
            if (rw <= 0 || rh <= 0) continue;
            var pushed = false;
            try { gr.PushClip(rx, ry, rw, rh); pushed = true; } catch (ePush) {   }
            try { drawFn(r); } finally { if (pushed) { try { gr.PopClip(); } catch (ePop) {   } } }
            did = true;
        }
        return did;
    }
    if (rects && rects.length === 0) return false;
    drawFn(null);
    return true;
}
try { window.UseUpdateRegion = true; } catch (eUseUR) {   }
try { fw_setResizeBg(0xff1e1e1e); } catch (eRbgInit) {   }