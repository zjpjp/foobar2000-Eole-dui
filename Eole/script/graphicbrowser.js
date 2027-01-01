﻿window.DrawMode = 0;
try { themeRefreshPlaceholderImages(); } catch (eRPI0) {   }
var found=false;
var doubleClick=false;
var gb_playing_glyph0 = "\uE992";
var gb_playing_glyph1 = "\uE993";
var gb_playing_glyph_font = null;
function gbPlayingGlyphRefresh() {
    try { gb_playing_glyph_font = (typeof eoleGlyphFont === 'function') ? eoleGlyphFont(15) : gdi.Font("Segoe Fluent Icons", 15, 0); } catch (eGBG) {   }
}

var image_playing_playlist = gb_playing_glyph1;
var FocusOnNowPlaying=false;
var Update_Required_function="";
var randomStartTime = 0;

var g_showlist = null;

var g_genre_cache = null;
var g_seconds = 0;
var gb_progress_clock = { time: 0, wall: 0, valid: false };
var gb_progress_timer = false;
var gb_progress_interval_ms = 16;
function gbSmoothPlaybackSeconds() {
	if (fb.IsPlaying) {
		var playback_time = fb.PlaybackTime;
		if (!fb.IsPaused) {
			var local = fw_progressClockSync(gb_progress_clock, playback_time, g_seconds, false);
			if (local !== null) return local;
		} else if (gb_progress_clock.valid) {
			return gb_progress_clock.time;
		}
		if (typeof playback_time === "number" && isFinite(playback_time) && playback_time >= 0) return playback_time;
	}
	return (typeof g_seconds === "number" && isFinite(g_seconds) && g_seconds >= 0) ? g_seconds : 0;
}
function gbStopProgressTimer() {
	if (gb_progress_timer) {
		clearInterval(gb_progress_timer);
		gb_progress_timer = false;
	}
}
function gbStartProgressTimer() {
	gbStopProgressTimer();
	if (fb.IsPlaying && !fb.IsPaused) {
		gb_progress_timer = setInterval(gbProgressTimerTick, gb_progress_interval_ms);
	}
}
function gbProgressTimerTick() {
	if (!fb.IsPlaying || fb.IsPaused) {
		gbStopProgressTimer();
		return;
	}
	if (!window.IsVisible || !brw || !brw.finishLoading || !g_showlist || !properties.drawProgressBar) return;
	var playback_time = fb.PlaybackTime;
	if (typeof playback_time === "number" && isFinite(playback_time) && playback_time >= 0) {
		fw_progressClockSync(gb_progress_clock, playback_time, g_seconds, false);
	}
	if (g_showlist.idx > -1 && g_showlist.playing_row_w > 0 && g_showlist.y > 0 - g_showlist.h && g_showlist.y < wh && g_showlist.playing_row_y > 0) {
		window.RepaintRect(g_showlist.playing_row_x, g_showlist.playing_row_y, g_showlist.playing_row_w+4, g_showlist.playing_row_h+4);
	}
}

var g_avoid_on_playlists_changed = false;
var g_avoid_on_playlist_switch = false;
var g_avoid_on_mouse_leave=false;
var g_avoid_history = false;
var g_avoid_on_items_added=false;
var g_avoid_on_items_removed=false;
var g_avoid_settings_button = false;
var g_rating_updated = false;
var g_avoid_on_metadb_changed = false;
var repaintforced = false;
var isScrolling = false;
var update_size = true;
var first_on_size = true;
var brw_populate_callID = 0;
var brw_populate_force_sorting = false;
var brw_populate_keep_showlist = false;
var ww = 0, wh = 0;
var gbWinW = 0, gbWinH = 0;
var drag_x = 0, drag_y = 0;
var g_dragndrop_x, g_dragndrop_y = 0;
var g_ishover = false;
var brw = null;
var g_scrollbar = null;
var repaint_main = true,repaint_main1 = true,repaint_main2 = true;
var scroll_ = 0, scroll = 0;
var scroll_anim_from = 0;
var scroll_anim_to = 0;
var scroll_anim_clock = 0;
var scroll_anim_dur = 333;
var GB_SCROLL_STEP_ROWS = 1;
var GB_SCROLL_DURATION = 500;
var GB_SCROLL_STEP_DURATION = Math.round(GB_SCROLL_DURATION * 2 / 3);    
var g_end = 0;
var g_thumb_order = [];
var THUMB_CACHE_MAX = 120;
var EOLE_GB_FASTPATH = true;
var EOLE_GB_PREFETCH = false;
var EOLE_GB_IDLE_TICK = false;
var g_last = 0;
var rowSelection = null;
var g_dragA = false, g_dragR = false, g_dragC = false;
var g_dragA_idx = -1;
var g_drag_timer = false;
var g_dragup_timer = false;
var g_dragup_flash = false;
var g_dragup_flashescounter = 0;
var g_flash_idx = -1;
var gTime_covers = null;
var g_image_cache = false;

var update_headerbar = false;
var g_hiddenLoadTimer = false;
var LibraryItems_counter = 0;
var WshShell = new ActiveXObject("WScript.Shell")
var paint_scrollbar = true;
var get_albums_timer = [];
var populate_covers_timer = [];
var playing_track_playcount = 0;

var g_plmanager;

var covers_loading_progress = 101;
var prev_covers_loading_progress = 101;
var gradient_w = 30;
var gradient_m = 14;
var track_gradient_size = 13;
var x_previous_lbtn_up=0;
var y_previous_lbtn_up=0;
var already_saved=false;
var g_lbtn_click = false;

var properties = {
	panelName: 'graphicbrowser',
	tf_crc_artist: null,
    thumbnailWidthMin: window.GetProperty("封面·最小宽度", 40),
    thumbnailWidth: window.GetProperty("封面·宽度", 100),
	showCoverResizer: window.GetProperty("显示·封面调整器", true),
	showGridModeButton: window.GetProperty("显示·网格模式按钮", true),
	showCoverShadow: window.GetProperty("封面·显示阴影", false),
    default_CoverShadowOpacity: window.GetProperty("封面·阴影不透明度", 0),
    showdateOverCover: window.GetProperty("封面·封面上显示日期", false),
    extractYearFromDate: window.GetProperty("封面·从日期提取年份", false),
    showDiscNbOverCover: window.GetProperty("封面·封面上显示碟号", false),
    showInLibrary_RightPlaylistOn: window.GetProperty("主面板·正在播放适配(右播放列表开)", true),
    showInLibrary_RightPlaylistOff: window.GetProperty("主面板·正在播放适配(右播放列表关)", true),
    leftFilterState: window.GetProperty("主面板·左侧筛选面板状态", "genre"),
	circleMode: window.GetProperty("封面·圆形封面", false),
	roundedMode: window.GetProperty("封面·圆角封面", false),
	roundedRadius: window.GetProperty("封面·圆角半径", 15),
	CoverGridNoText : window.GetProperty("封面·无留白无文字", false),
	centerText: window.GetProperty("封面·文字居中", true),
	animateShowNowPlaying: window.GetProperty("封面·切到正在播放时动画", false),
    DragToPlaylist: window.GetProperty("主面板·允许拖拽到播放列表", true),
    showscrollbar: window.GetProperty("主面板·滚动条可见", true),
    showheaderbar: window.GetProperty("主面板·显示标题栏", true),
    showFilterBox_filter_active: window.GetProperty("主面板·显示筛选框(筛选启用时)", false),
    showFilterBox_filter_inactive: window.GetProperty("主面板·显示筛选框(筛选停用时)", false),
    filterBox_filter_tracks: window.GetProperty("主面板·筛选曲目", false),
    followNowPlaying: window.GetProperty("曲目列表·始终跟随正在播放", true),
	right_panel_follow_cursor: window.GetProperty("主面板·右侧面板跟随光标", true),
    expandInPlace: window.GetProperty("曲目列表·原地展开", true),
    expandOnHover: window.GetProperty("曲目列表·悬停展开", true),
    showListColoredOneColor: window.GetProperty("曲目列表·按封面取色(主色)", true),
    showListColoredBlurred: window.GetProperty("曲目列表·按封面取色(模糊)", false),
    showListColoredMixedColor: window.GetProperty("曲目列表·按封面取色(混合)", false),
    drawProgressBar: window.GetProperty("曲目列表·标题下绘制进度条", true),
    AlbumArtProgressbar: window.GetProperty("曲目列表·模糊封面进度条", false),
    showPlaycount: window.GetProperty("曲目列表·显示播放次数", true),
    showBitrate: window.GetProperty("曲目列表·显示比特率", false),
    showCodec: window.GetProperty("曲目列表·显示编码", false),
    showArtistName: window.GetProperty("曲目列表·显示艺术家", false),
    showRating: window.GetProperty("曲目列表·行内显示评级", false),
    showRatingSelected: window.GetProperty("曲目列表·选中行显示评级", false),
    showRatingRated: window.GetProperty("曲目列表·已评级行显示评级", false),
    show2lines: window.GetProperty("曲目列表·曲目信息显示两行", false),	
    show2linesCustomTag: window.GetProperty("曲目列表·两行曲目信息(自定义标签)", ""),
	showlistShowCover: window.GetProperty("曲目列表·显示封面", true),
    SortBy: window.GetProperty("主面板·专辑排序依据", "standard"),
    SortDescending: window.GetProperty("主面板·降序排列", false),
    SingleMultiDisc: window.GetProperty("系统·多碟合用一个缩略图", false),
    TFgrouping: window.GetProperty("主面板·媒体库分组标题格式", ""),
    TFgrouping_default_filterbox: "%album artist% ^^ %album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],) ^^ %genre% ^^ %date% ^^ %title%",
    TFgrouping_default: "%album artist% ^^ %album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],)",
    TFgrouping_singlemultidisc_filterbox: "%album artist% ^^ %album% ^^ %genre% ^^ %date% ^^ %title%",
    TFgrouping_singlemultidisc: "%album artist% ^^ %album%",
    TFgrouping_populate: "%album artist% ^^ %album%",
    TFsorting: window.GetProperty("主面板·媒体库排序格式", ""),
    TFsorting_default: window.GetProperty("主面板·媒体库默认排序格式(备用)", ""),
    TFtitle: "%artist% ^^ [%discnumber%.] ^^ %tracknumber% ^^ %title% ^^ $if2(" + (globalProperties.use_ratings_file_tags ? "$meta(rating)" : "%rating%") + ",0) ^^ $if(%length%,%length_seconds%,'" + EOLE_LIVE_TEXT + "')",
    TFbitrate: "$if2(%bitrate% kbit,'')",
    TFcodec: "$if2(%codec%,'')",
    TFplaycount: "$if2(%play_counter%,$if2(%play_count%,0)) plays",
    TFshowlist: "%album artist% ^^ %album% ^^ $ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],) ^^ %date% ^^ %genre%",
	TFshowlistReduced: "[%discnumber%]",
    TFgroupinfos: "%genre% ^^ %date% ^^ %discnumber%",
    TFgroupinfoscustom: "%album artist% ^^ %album% ^^ %genre% ^^ %date% ^^ %discnumber%",
    smooth_expand_value: window.GetProperty("曲目列表·平滑展开强度(0=关闭)", 0.3),
	smooth_expand_default_value:0.3,
    globalFontAdjustement: window.GetProperty("全局·字体调整", 0),
	panelFontAdjustement: -1,      
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
    deleteDiskCache: window.GetProperty("封面·下次启动时删除缓存", false),
	deleteSpecificImageCache : window.GetProperty("封面·待删除缓存的键(下次启动)", ""),
	darklayout: window.GetProperty("显示·深色布局", false),
	displayToggleBtns: window.GetProperty("显示·切换按钮", true),
	show_covers_progress: window.GetProperty("封面·显示加载进度", true),
	showToolTip: window.GetProperty("主面板·显示工具提示", true),
    lockOnPlaylistNamed: window.GetProperty("主面板·锁定指定播放列表名称", ""),
    lockOnFullLibrary: window.GetProperty("主面板·始终显示整个媒体库", false),
    followActivePlaylist: window.GetProperty("主面板·跟随活动播放列表", true),
	enableAutoSwitchPlaylistMode: window.GetProperty("主面板·自动切换显示的播放列表", false),
	showTotalTime: window.GetProperty("显示·总时长", true),
	fullPlaylistHistory:false,
	marginLR: window.GetProperty("封面·最小侧边距", 12),
	showlistWidthMax:1300,
	CoverHoverExtendRect:2,
	showlistRowWidthMin:100,
	showlistRowWidthMax:800,
	showlistMaxColumns: 0,
	showlistScrollbar: window.GetProperty("曲目列表·水平滚动条", true),
	showlistOneColumn: window.GetProperty("曲目列表·单列", false),
	showlistheightMin:107,
	showlistheightMinCover:147,
	showlistheightMinCoverGrid:107,
	showlistCoverMaxSize:300,
	showlistCoverMinSize:132,
	showlistCoverMargin:28,
	load_image_from_cache_direct:true,
	veryTighCoverActiveZone: window.GetProperty("封面·小激活区域", false),
	groupCustomFirstRow: window.GetProperty("主面板·媒体库自定义分组第一行", false),
	groupCustomFirstRowTF: window.GetProperty("主面板·媒体库自定义分组第一行格式", ""),
	groupCustomSecondRow: window.GetProperty("主面板·媒体库自定义分组第二行", false),
	groupCustomSecondRowTF: window.GetProperty("主面板·媒体库自定义分组第二行格式", ""),
}
properties.show2linesCustomTag_tf = fb.TitleFormat(properties.show2linesCustomTag);
properties.groupCustomFirstRow_tf = fb.TitleFormat(properties.groupCustomFirstRowTF);
properties.groupCustomSecondRow_tf = fb.TitleFormat(properties.groupCustomSecondRowTF);
properties.smooth_expand_value = properties.smooth_expand_value < 0 ? 0 : properties.smooth_expand_value > 0.9 ? 0.9 : properties.smooth_expand_value;

function setShowInLibrary(){
	if(getRightPlaylistState()) properties.showInLibrary = properties.showInLibrary_RightPlaylistOn;
	else properties.showInLibrary = properties.showInLibrary_RightPlaylistOff;
}
setShowInLibrary();

if(libraryfilter_state.isActive()){
	properties.showFilterBox = properties.showFilterBox_filter_active;
} else {
	properties.showFilterBox = properties.showFilterBox_filter_inactive;
}
var TF = {
	grouping: fb.TitleFormat(properties.TFgrouping),
	grouping_default_filterbox: fb.TitleFormat(properties.TFgrouping_default_filterbox),
	grouping_default : fb.TitleFormat(properties.TFgrouping_default),
	grouping_singlemultidisc_filterbox : fb.TitleFormat(properties.TFgrouping_singlemultidisc_filterbox),
	grouping_singlemultidisc : fb.TitleFormat(properties.TFgrouping_singlemultidisc),
	grouping_populate : fb.TitleFormat(properties.TFgrouping_populate),
	groupinfos: fb.TitleFormat(properties.TFgroupinfos+" ^^ "+globalProperties.crc),
	groupinfoscustom: fb.TitleFormat(properties.TFgroupinfoscustom+" ^^ "+globalProperties.crc),
	albumartist: fb.TitleFormat("%album artist%"),
	album: fb.TitleFormat("%album%"),
	genre: fb.TitleFormat("%genre%"),
	date: fb.TitleFormat("%date%"),
	play_count: fb.TitleFormat("%play_count%"),
	title: fb.TitleFormat(properties.TFtitle),
	titleC: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFcodec),
	titleB: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFbitrate),
	titleP: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFplaycount),
	titleCB: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFcodec+' - '+properties.TFbitrate),
	titlePC: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFplaycount+' - '+properties.TFcodec),
	titlePB: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFplaycount+' - '+properties.TFbitrate),
	titlePCB: fb.TitleFormat(properties.TFtitle+' ^^ '+properties.TFplaycount+' - '+properties.TFcodec+' - '+properties.TFbitrate),
	showlist: fb.TitleFormat(properties.TFshowlistReduced),
	showlistReduced: fb.TitleFormat(properties.TFshowlistReduced),
	playback_time_seconds: fb.TitleFormat("%playback_time_seconds%"),
	meta_changed: fb.TitleFormat("$if2(%album artist%,'Unknown artist(s)') ^^ $if2(%album%,'Single(s)')")
}
var g_gbTfCache = {};
function gbCachedTF(expr) {
	var k = String(expr);
	if (!g_gbTfCache[k]) g_gbTfCache[k] = fb.TitleFormat(k);
	return g_gbTfCache[k];
}

cFilterBox = {
    x: 50,
    y: 0,
    w: 340,
    h: 40,
	paddingInboxCursor: 7
};
timers = {
    coverLoad: false,
    coverDone: false,
    saveCover: false,
	delayForDoubleClick: false,
	showItem: false,
	updateHeaderText: false,
	CreateFolder: false,
	seekTrack: false,
	returnGenre: false,
	gScrollPlaylist: false,
	avoidCallbacks: false,
	firstPopulate: false,
	afterDoubleClick: false,
	showToolTip: false,
	ratingUpdate: false,
	generic: false,
	avoidShowNowPlaying : false,
};
cNowPlaying = {
    flashEnable: false,
    flashescounter: 0,
    flash: false,
    flashCover: false,
	flashescountermax:40
}
if(globalProperties.deleteDiskCache) {
	delete_full_cache();
}
if(properties.deleteSpecificImageCache!="") {
	crc_array = properties.deleteSpecificImageCache.split("|");
	for(var i = 0; i < crc_array.length; i++) {
		delete_file_cache(null, -1, crc_array[i],true);
	}
	properties.deleteSpecificImageCache = "";
	window.SetProperty("封面·待删除缓存的键(下次启动)", "");
}

var play_img = gdi.CreateImage(41, 41);
gb = play_img.GetGraphics();
	var xpos = 15;
	var ypos = 11;
	gb.FillSolidRect(xpos,ypos+0.5,1,15,GetGrey(255));
	gb.SetSmoothingMode(2);
	gb.FillSolidRect(xpos,ypos,1,16,GetGrey(255));
	gb.FillPolygon(GetGrey(255), 0, Array(xpos, ypos, 14+xpos, 8+ypos, xpos, 16+ypos));
	gb.SetSmoothingMode(0);
play_img.ReleaseGraphics(gb);
function gbDrawCoverPlayTriangle(gr, x, y, color) {
	if (!gr) return;
	try {
		gr.FillSolidRect(x + 15, y + 11, 1, 16, color);
		gr.SetSmoothingMode(2);
		gr.FillPolygon(color, 0, Array(x + 15, y + 11, x + 29, y + 19, x + 15, y + 27));
		gr.SetSmoothingMode(0);
	} catch (eGBP) {   }
}
function gbGroupCoverGlyphRGB(g) {
	if (!g) return null;
	if (typeof g.cover_glyph_rgb === 'undefined') {
		var src = isImage(g.cover_img) ? g.cover_img : g.cover_img_thumb;
		g.cover_glyph_rgb = eoleCoverSampleRGB(src);
	}
	return g.cover_glyph_rgb;
}
var cover = {
    margin: 0,
    max_w: 0,
    type: 0,
    image_cache_max_width: 350,
    extend_img: { glyph: 0xE96E, size: 18, Width: 22, Height: 22 },
    retract_img: { glyph: 0xE96D, size: 18, Width: 22, Height: 22 },
	btn_play: play_img,
    nocover_img: themePlaceholderImage("nocover.png"),
    stream_img: themePlaceholderImage("stream.png"),
	marginBottom:30,
    masks: window.GetProperty("封面·封面蒙版(磁盘缓存用)","*front*.*;*cover*.*;*folder*.*;*.*"),
};
var cover_path = new RegExp("(artwork)|(cover)|(scan)|(image)");
var avoidShowNowPlaying = false;
var g_filterbox = null;

oPlaylistHistory = function() {
	this.history = Array();
	this.trace = function() {
		for(i = 1; i < this.history.length; i++) {
		}
	}
	this.saveCurrent = function() {
		if(g_avoid_history){
			g_avoid_history = false;
			return;
		}
		if(properties.fullPlaylistHistory){
			if(!(plman.getPlaylistName(this.history[this.history.length-1]) == globalProperties.playing_playlist && plman.getPlaylistName(brw.SourcePlaylistIdx)==globalProperties.playing_playlist)){
				this.history.push(brw.SourcePlaylistIdx);
			}
		} else if(this.history[this.history.length-1] != brw.SourcePlaylistIdx){
			this.history.push(brw.SourcePlaylistIdx);
		}
	}
	this.getLastElem = function(){
		this.history.pop();
		return this.history[this.history.length-1];
	}
	this.restoreLastElem = function(){
		g_avoid_history = true;
		var previous_playlist = this.getLastElem();
		if (previous_playlist !== undefined){
			if(properties.fullPlaylistHistory) {
				if(previous_playlist == brw.SourcePlaylistIdx && brw.SourcePlaylistIdx!=plman.PlayingPlaylist){
					runMainMenuCommand('Edit/Undo');
				} else plman.ActivePlaylist = previous_playlist;
			} else plman.ActivePlaylist = previous_playlist;
		} else {
			var whole_library_index = brw.getWholeLibraryPlaylist();
			plman.ActivePlaylist = whole_library_index;
		}
		g_avoid_settings_button = true;
		if(window.IsVisible && !timers.generic){
			timers.generic = setTimeout(function(){
				g_avoid_settings_button = false;
				clearTimeout(timers.generic);
				timers.generic=false;
			}, 200);
		}
	}
	this.fullLibrary = function(){
		var whole_library_index = brw.getWholeLibraryPlaylist();
		g_avoid_on_playlist_switch = false;
		plman.ActivePlaylist = whole_library_index;
		g_avoid_settings_button = true;
		if(window.IsVisible && !timers.generic){
			timers.generic = setTimeout(function(){
				g_avoid_settings_button = false;
				clearTimeout(timers.generic);
				timers.generic=false;
			}, 200);
		}
		if(!brw.followActivePlaylist) brw.populate(45,false,false,whole_library_index);
	}
	this.reset = function() {
		this.history = Array();
	}
}

oFilterBox = function() {
	this.w = 0;
	this.h = 0;
	this.paddingLeft = eolePx(30);
	this.paddingTop = eolePx(2);
	this.paddingBottom = 2;
	this.isActive = false;
	this.filtered_tracks_count = 0;
	this.filtered_tracks_time = 0;

	this.images = {
		search_icon: null,
        resetIcon_off: null,
        resetIcon_ov: null
	}

	this.getImages = () => {
		let gb;
		let w = 18;

		icon_theme_subfolder = properties.darklayout ? "\\white" : "";

		this.images.search_icon = { glyph: 0xE721, size: 14, Width: 27, Height: 25 };
		this.search_bt = new button(this.images.search_icon, this.images.search_icon, this.images.search_icon,"search_bt", "筛选分组"+(properties.filterBox_filter_tracks?" 与曲目":''));

		this.images.resetIcon_off = gdi.CreateImage(w, w);
		gb = this.images.resetIcon_off.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.DrawLine(5, 5, w-5, w-5, 1.0, colors.normal_txt);
		gb.DrawLine(5, w-5, w-5, 5, 1.0, colors.normal_txt);
		gb.SetSmoothingMode(0);
		this.images.resetIcon_off.ReleaseGraphics(gb);

		this.images.resetIcon_ov = gdi.CreateImage(w, w);
		gb = this.images.resetIcon_ov.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.DrawLine(4, 4, w-4, w-4, 1.0, colors.normal_txt);
		gb.DrawLine(4, w-4, w-4, 4, 1.0, colors.normal_txt);
		gb.SetSmoothingMode(0);
		this.images.resetIcon_ov.ReleaseGraphics(gb);

		this.images.resetIcon_dn = gdi.CreateImage(w, w);
		gb = this.images.resetIcon_dn.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.DrawLine(4, 4, w-4, w-4, 1.0, colors.reseticon_down);
		gb.DrawLine(4, w-4, w-4, 4, 1.0, colors.reseticon_down);
		gb.SetSmoothingMode(0);
		this.images.resetIcon_dn.ReleaseGraphics(gb);

		if(typeof(this.reset_bt) == "undefined") {
			this.reset_bt = new button(this.images.resetIcon_off, this.images.resetIcon_ov, this.images.resetIcon_dn,"reset_bt", "重置筛选");
		} else {
			this.reset_bt.img[0] = this.images.resetIcon_off;
			this.reset_bt.img[1] = this.images.resetIcon_ov;
			this.reset_bt.img[2] = this.images.resetIcon_dn;
		}
	};

	this.on_init = () => {
		var old_x = 0;
		if(typeof this.inbutbox != 'undefined') var old_x = this.inputbox.x;
		var old_y = 0;
		if(typeof this.inbutbox != 'undefined') var old_y = this.inputbox.y;
		this.inputbox = new oInputbox(cFilterBox.w, cFilterBox.h, "", "筛选以下分组...", colors.normal_txt, 0, 0, colors.selected_bg, g_sendResponse, "brw", undefined, "g_font.plus2");
		g_headerbar.RightTextLength = -1;
				this.inputbox.autovalidation = true;
		this.inputbox.visible = true;
		this.getImages();
		this.inputbox.x = old_x;
		this.inputbox.y = old_y;
	};

	this.on_init();

	this.onFontChanged = () => {
		this.inputbox.onFontChanged();
	};

	this.draw = (gr, x , y) => {
		this.x = x;
		this.y = y;

		this.btn_left_margin = (brw.playlistName !== globalProperties.whole_library && !libraryfilter_state.isActive())
			? 0
			: -7;

		this.inputbox.text.length > 0
			? this.reset_bt.draw(gr, this.x+2+this.btn_left_margin, this.y+10, 255)
			: this.search_bt.draw(gr, this.x+this.btn_left_margin, this.y+Math.round(this.h/2-this.images.search_icon.Height/2)+1, 255);

		this.inputbox.draw(gr, this.x+this.paddingLeft+this.btn_left_margin, this.y+this.paddingTop, 0, 0);
	};

	this.clearInputbox = () => {
		if(this.inputbox.text.length > 0) {
			this.inputbox.text = "";
			this.inputbox.offset = 0;
			g_sendResponse();
			this.isActive = false;
		}
		this.inputbox.check("down", -1, -1);
	};

	this.setSize = (w, h, font_size) => {
		this.w = w;
		this.h = h;
		this.inputbox.paddingVertical = cFilterBox.paddingInboxCursor;
		this.inputbox.setSize(w-this.paddingLeft, h-this.paddingTop-this.paddingBottom, font_size);
	};

	this.on_mouse = (event, x, y, delta) => {
		switch(event) {
			case "lbtn_down":
				var force_activate = (x>this.x && x<this.x+this.w && y>this.y && y<this.y+this.h);
				this.inputbox.check("down", x, y, force_activate);
				if(this.inputbox.text.length > 0) this.reset_bt.checkstate("down", x, y);
				else this.search_bt.checkstate("down", x, y);
				break;
			case "lbtn_up":
				(this.reset_bt.checkstate("up", x, y) === ButtonStates.hover && this.inputbox.text.length > 0) && this.clearInputbox();
				this.search_bt.checkstate("up", x, y);
				this.inputbox.check("up", x, y);
				break;
			case "lbtn_dblclk":
				this.inputbox.check("dblclk", x, y);
				break;
			case "rbtn_down":
				this.inputbox.check("right", x, y);
				break;
			case "move":
				this.inputbox.check("move", x, y);
				this.inputbox.text.length > 0
					? this.reset_bt.checkstate("move", x, y)
					: this.search_bt.checkstate("move", x, y);
				break;
		}
	};

	this.on_key = (event, vkey) => {
		event === 'down' && this.inputbox.on_key_down(vkey);
	};

	this.on_char = (code) => {
		this.inputbox.on_char(code);
		this.isActive = (g_filterbox.inputbox.text.length > 0);
	};

	this.on_focus = (is_focused) => {
		this.inputbox.on_focus(is_focused);
	};

	this.search = (string) => {
		str = process_string(string);
		brw.groups_draw.splice(0, brw.groups_draw.length);
		this.filtered_tracks_count = 0;
		this.filtered_tracks_time = 0;
		for(var i in brw.groups){
			if(properties.filterBox_filter_tracks) {
				brw.groups[i].filtered_tr.splice(0, brw.groups[i].filtered_tr.length);
				group_match = false;
			}
			for(var j in brw.groups[i].tr){
				if(match(brw.groups[i].tr[j], str) || string.length == 0){
					if(properties.filterBox_filter_tracks) {
						this.filtered_tracks_count++;
						this.filtered_tracks_time+=brw.groups[i].pl[j].Length;
						brw.groups[i].filtered_tr.push(j);
						if(!group_match) {
							brw.groups_draw.push(i);
							group_match = true;
						}
					} else {
						this.filtered_tracks_count+=brw.groups[i].pl.Count;
						this.filtered_tracks_time+=brw.groups[i].length;							
						brw.groups_draw.push(i);
						break;
					}
				}
			}
		}
		scroll && (scroll_ = brw.rowHeight*2);
		scroll = 0;
		gbScrollStop();
		g_headerbar.setDisplayedInfo();
		brw.rowsCount = Math.ceil(brw.groups_draw.length / brw.totalColumns);
		g_scrollbar.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount + g_showlist.h, scroll_);
		brw.repaint();
	};
}

function g_sendResponse() {
    g_hiddenLoadTimer && clearTimeout(g_hiddenLoadTimer);
    g_hiddenLoadTimer = false;

	if(g_filterbox.inputbox.text.length == 0) {
        filter_text = "";
    } else {
	    filter_text = g_filterbox.inputbox.text;
    }
	g_showlist.close();
    g_filterbox.search(filter_text);
}

function oTimers() {
    var timer_arr = ["populate"];
    for (var i = 0; i < timer_arr.length; i++) this[timer_arr[i]] = false;
    this.reset = function(timer, n) {
        if (timer) clearTimeout(timer);
        this[timer_arr[n]] = false;
    }
    this.brw_populate = function(callID, force_sorting,keep_showlist) {
		brw_populate_callID = callID;
		brw_populate_force_sorting = force_sorting;
		brw_populate_keep_showlist = keep_showlist;
        this.reset(this.populate, 0);
        this.populate = setTimeout(function() {
            brw.populate(brw_populate_callID, brw_populate_force_sorting, brw_populate_keep_showlist);
			brw_populate_callID = '';
            timer.reset(timer.populate, 6);
        }, 500);
    }
}

oPlaylistManager = function (parentObjName) {
    this.parentObjName = parentObjName;
    this.isOpened = false;
    this.delta = 0;
    this.x = 0;
    this.y = 5;
    this.h = wh;
    this.w = 250;
    this.headerHeight = 50;
    this.side = "right";
    this.scrollStep = 50;
    this.playlists = Array();
    this.scrollOffset = 0;
    this.totalPlaylistsVis = 0;
    this.rowHeight = eoleFontPx(g_fsize)*3;
	this.refresh_required = false;
    this.setPlaylistList = function() {
        this.totalPlaylists = plman.PlaylistCount;
        this.playlists.splice(0, this.playlists.length);
        this.totalPlaylistsVis = 0;
        for(var i = 0; i < this.totalPlaylists; i++) {
			this.playlists.push(new oPlaylistItem(i, plman.GetPlaylistName(i), "g_plmanager"));
            this.playlists[i].setSize(this.x, 0, this.w, eoleFontPx(g_fsize)*3);
        }
        this.totalVisibleRows = Math.floor((wh - this.headerHeight) / this.rowHeight);
    }
    this.close = function(){
		this.isOpened = false;
	}
    this.draw = function(gr) {

		if(this.refresh_required) this.setPlaylistList();

        if(this.side=="right") {
            this.x = ww - this.delta;
        } else {
            this.x = 0 - this.w + this.delta;
        }
        this.h = wh

		gr.FillSolidRect(brw.x, 0, brw.w, wh, colors.pm_overlay);
        gr.FillSolidRect(this.x, 0, this.w, this.h, colors.pm_bg);

        gr.DrawLine(this.x+20, this.y + this.headerHeight-6, this.x+this.w-25, this.y+this.headerHeight-6, 1.0, colors.pm_item_separator_line);

		if(this.ishoverHeader)
			gr.DrawText("创建新播放列表", g_font.normal, colors.normal_txt, this.x+20, this.y+17, this.w-20, this.headerHeight, DT_VCENTER | DT_NOPREFIX);
		else
			gr.DrawText("发送到...", g_font.plus1, colors.normal_txt, this.x+20, this.y+17, this.w-20, this.headerHeight, DT_VCENTER | DT_NOPREFIX);

         if((g_dragA || g_dragR) && this.ishoverHeader) {
			gr.FillSolidRect(this.x+1, this.y+6, this.w-2, eoleFontPx(g_fsize)*3, colors.pm_hover_row_bg);
        } else if(g_dragup_flash && g_flash_idx == -99) {
           gr.FillSolidRect(this.x+1, this.y, this.w-2, eoleFontPx(g_fsize)*3, colors.pm_hover_row_bg);
        }
        var count = 0;
        for(var i = 0; i < this.totalPlaylists; i++) {
            if(this.playlists[i].type==2) {
                this.playlists[i].draw(gr, count);
                count++;
            }
        }
    }

    this.checkstate = function(event, x, y, delta) {

        this.ishover = (x > this.x && x < this.x + this.w && y >= this.y && y < this.y + this.h);
        this.ishoverHeader = (x > this.x && x < this.x + this.w && y >= this.y && y < this.y + this.headerHeight);

        switch (event) {
        case "up":
            if(this.ishoverHeader) {
                if(g_dragA) {
                    g_drag_timer = false;
                    g_dragup_flashescounter = 0;
                    g_dragup_timer = true;
                    g_flash_idx = -99;
                    var new_pl_idx = plman.PlaylistCount;
                    plman.CreatePlaylist(new_pl_idx, "");
                    plman.InsertPlaylistItems(new_pl_idx, 0, brw.groups[g_dragA_idx].pl, false);
                    g_dragA = false;
                    g_dragA_idx = -1;
					this.setPlaylistList();
                }
                if(g_dragR) {
                    g_drag_timer = false;
                    g_dragup_flashescounter = 0;
                    g_dragup_timer = true;
                    g_flash_idx = -99;
                    var new_pl_idx = plman.PlaylistCount;
                    plman.CreatePlaylist(new_pl_idx, "");
                    plman.InsertPlaylistItems(new_pl_idx, 0, plman.GetPlaylistSelectedItems(brw.getSourcePlaylist()), false);
                    g_dragR = false;
                    g_dragR_metadb = null;
					this.setPlaylistList();
                }
            }
			return this.ishoverHeader;
            break;
		case "wheel":
			var scroll_prev = this.scrollOffset;;
			this.scrollOffset -= delta;
			if(this.scrollOffset > this.totalPlaylistsVis - this.totalVisibleRows) this.scrollOffset = this.totalPlaylistsVis - this.totalVisibleRows;
			if(this.scrollOffset < 0) this.scrollOffset = 0;
			if(this.scrollOffset != scroll_prev) {
				this.checkstate("move", g_cursor.x, g_cursor.y);
				brw.repaint();
			};
			break;
        case "move":
            if(this.ishover) {
                var area_h = this.h - this.headerHeight;
                if(y > (this.y + this.headerHeight + area_h - this.rowHeight) && (this.totalPlaylistsVis - this.scrollOffset) * this.rowHeight > area_h) {
                    if(!timers.gScrollPlaylist) {
                        timers.gScrollPlaylist = setTimeout(function(){
                            if(properties.DragToPlaylist) g_plmanager.scrollOffset++;
                            clearTimeout(timers.gScrollPlaylist);
                            timers.gScrollPlaylist = false;
							brw.repaint();
                            if(properties.DragToPlaylist) g_plmanager.checkstate("move", g_cursor.x, g_cursor.y);
                        },50);
                    }
                } else if(y < this.y + this.headerHeight + 10 && this.scrollOffset > 0) {
                    if(!timers.gScrollPlaylist) {
                        timers.gScrollPlaylist = setTimeout(function(){
                            if(properties.DragToPlaylist) g_plmanager.scrollOffset--;
                            clearTimeout(timers.gScrollPlaylist);
                            timers.gScrollPlaylist = false;
							brw.repaint();
                            if(properties.DragToPlaylist) g_plmanager.checkstate("move", g_cursor.x, g_cursor.y);
                        },50);
                    }
                } else {
                    clearTimeout(timers.gScrollPlaylist);
                    timers.gScrollPlaylist = false;
                }
            }
            break;

        case "leave":

            break;
        };
    };
}

oPlaylistItem = function (id, name, parentObjName) {
    this.parentObjName = parentObjName;
    this.id = id;
    this.name = name;
    this.x = 0;
    this.y = 0;
    this.w = 260;
    this.h = eoleFontPx(g_fsize)*3;
    this.flash = false;
    switch(name) {
        case globalProperties.selection_playlist:
            this.type = 0;
            break;
        case "Album Library Selection":
            this.type = 1;
            break;
        case "Queue Content":
            this.type = 4;
            break;
        default:
            if(plman.IsAutoPlaylist(id)) {
                this.type = 3;
            } else {
                this.type = 2;
                g_plmanager.totalPlaylistsVis++;
            }
            break;
    }
    this.setSize = function(x, y, w, h){
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
	}
    this.draw = function(gr, drawIdx) {
        this.x = g_plmanager.x;
        this.y = g_plmanager.y + g_plmanager.headerHeight + (drawIdx*this.h) - (g_plmanager.scrollOffset*this.h);
        this.ishover = (g_cursor.x > this.x && g_cursor.x < this.x + this.w && g_cursor.y >= this.y && g_cursor.y < this.y + this.h);

        if(this.y >= g_plmanager.y + g_plmanager.headerHeight && this.y < wh) {
            if((g_dragA || g_dragR) && this.ishover) {
                gr.FillSolidRect(this.x+1, this.y, this.w-2, this.h-1, colors.pm_hover_row_bg);
            } else {
                if(g_dragup_timer && this.id==g_flash_idx) {
                    if(g_dragup_flash) {
                        gr.FillSolidRect(this.x+1, this.y, this.w-2, this.h-1, colors.pm_hover_row_bg);
                    }
                }
            }

			if(fb.IsPlaying && plman.PlayingPlaylist==this.id) {
				gr.DrawText(image_playing_playlist, gb_playing_glyph_font, colors.normal_txt,
					this.x+13, this.y, 24, this.h,
					DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
				gr.DrawText(this.name, g_font.normal, colors.normal_txt, this.x+38, this.y, this.w-88, this.h, DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
			} else gr.DrawText(this.name, g_font.normal, colors.normal_txt, this.x+20, this.y, this.w-70, this.h, DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);

			gr.DrawText(plman.PlaylistItemCount(this.id), g_font.min2, colors.faded_txt, this.x+20, this.y, this.w-45, this.h, DT_RIGHT| DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
        }
    }

    this.checkstate = function(event, x, y, id) {

        this.ishover = (x > this.x && x < this.x + this.w && y >= this.y && y < this.y + this.h);

        switch (event) {

        case "up":
            if(this.ishover) {

                if(g_dragA) {
                    g_drag_timer = false;
                    g_flash_idx = this.id;
                    g_dragup_flashescounter = 0;
                    g_dragup_timer = true;
                    plman.InsertPlaylistItems(this.id, plman.PlaylistItemCount(this.id),brw.groups[g_dragA_idx].pl, false);
                    g_dragA = false;
                    g_dragA_idx = -1;
                }
                if(g_dragR) {
                    g_drag_timer = false;
                    g_flash_idx = this.id;
                    g_dragup_flashescounter = 0;
                    g_dragup_timer = true;
                    plman.InsertPlaylistItems(this.id, plman.PlaylistItemCount(this.id),plman.GetPlaylistSelectedItems(brw.getSourcePlaylist()), false);
                    g_dragR = false;
                    g_dragR_metadb = null;
                }
            }
            break;

        };
        return this.ishover;
    };

}

oRow = function(metadb,itemIndex) {
	this.metadb = metadb;
	this.itemIndex = itemIndex;
	this.showToolTip = false;
	this.h = g_showlist.textHeight;
	this.isSelected = false;
	this.select_on_mouse_up = false;
	this.hover_rating = -1;
	this.tracknumber_w = 0;
	this.title_length = 0;
	this.artist_length = 0;
	this.playcount_length = 0;
	this.secondLine_length = 0;
	this.cursorHand = false;
	this.isFirstRow = false;
	this.getTags = function() {
		this.secondLine = "";
		if(properties.show2linesCustomTag!=""){
			var TagsString = TF.title.EvalWithMetadb(metadb);
			this.secondLine = properties.show2linesCustomTag_tf.EvalWithMetadb(metadb);
		} else if(properties.showPlaycount) {
			if(properties.showCodec) {
				if(properties.showBitrate)
					var TagsString = TF.titlePCB.EvalWithMetadb(metadb);
				else
					var TagsString = TF.titlePC.EvalWithMetadb(metadb);
			} else if(properties.showBitrate)
				var TagsString = TF.titlePB.EvalWithMetadb(metadb);
			else
				var TagsString = TF.titleP.EvalWithMetadb(metadb);
		} else if(properties.showCodec) {
			if(properties.showBitrate)
				var TagsString = TF.titleCB.EvalWithMetadb(metadb);
			else
				var TagsString = TF.titleC.EvalWithMetadb(metadb);
		} else if(properties.showBitrate){
			var TagsString = TF.titleB.EvalWithMetadb(metadb);
		} else
			var TagsString = TF.title.EvalWithMetadb(metadb);
		Tags = TagsString.replace(/\r?\n/gm, ' ').split(" ^^ ");
		var _lxi = lxInfoOf(metadb);
		if (_lxi) {
			if (_lxi.artist) Tags[0] = _lxi.artist;
			if (_lxi.title) Tags[3] = _lxi.title;
		}

		this.artist = Tags[0];
		if(this.artist=="?") this.artist="未知艺术家";
		this.discnumber = Tags[1];
		this.tracknumber = Tags[2];
		this.tracknumber = parseInt(this.tracknumber, 10);
		if(isNaN(this.tracknumber)) this.tracknumber="?";
		this.title = Tags[3];
		this.rating = parseInt(Tags[4], 10);
		if(isNaN(this.rating) || this.rating < 0 || this.rating > 5) {
			this.rating = 0;
		};
		this.length_seconds = Tags[5];
		this.length = Tags[5].toHHMMSS();

		if(Tags[6]) this.playcount = Tags[6];
		else this.playcount = ""
		if(!properties.show2lines && properties.showPlaycount) this.playcount = this.playcount.replace(" plays","");
	}
	this.getTags();
	this.repaint = () => {
		window.RepaintRect(this.x, this.y, this.w, this.h);
	};
	this.refresh = () => {
		this.getTags();
	};
  this.draw = (gr, x, y, w) => {
		this.x = x;
		this.y = y-3;
		this.w = w;

		var select_start = this.tracknumber > 9 ? 4: 0;
		var text_height = properties.show2lines ? Math.ceil(this.h/2) : this.h;
		var text_y = properties.show2lines ? this.y+3 : this.y;

		if((properties.showArtistName || (properties.TFgrouping!="" && properties.TFgrouping.indexOf("artist%")==-1) || (this.artist!=brw.groups[g_showlist.idx].artist && this.artist!="未知艺术家"))) this.artist_text = this.artist;
		else this.artist_text = "";

		var duration = this.length;
		var isPlaying = false;

		if(fb.IsPlaying && fb.GetNowPlaying()!=null && this.metadb.Compare(fb.GetNowPlaying())) {
			isPlaying = true;

			TimeElapsed = g_seconds.toHHMMSS();
			TimeRemaining = this.length_seconds - g_seconds;
			TimeRemaining = "-"+TimeRemaining.toHHMMSS();
			duration = TimeRemaining;

			g_showlist.playing_row_x = this.x;
			g_showlist.playing_row_y = this.y-3;
			g_showlist.playing_row_w = this.w+10;
			g_showlist.playing_row_h = this.h;

			var total_size=this.w-3+select_start-track_gradient_size;
			var elapsed_seconds = g_seconds;
			var progress_seconds = gbSmoothPlaybackSeconds();
			var ratio = progress_seconds/this.length_seconds;
			if(isFinite(ratio)) ratio = Math.max(0, Math.min(1, ratio));
			if(this.length==EOLE_LIVE_TEXT) {
				var current_size = track_gradient_size+total_size;
				duration = EOLE_LIVE_TEXT;
			} else var current_size = track_gradient_size+total_size*ratio;
			if(isNaN(current_size) || current_size<0) current_size = track_gradient_size+total_size;
		}
		if(typeof brw.max_duration_length == 'undefined' || brw.max_duration_length==0) brw.max_duration_length = gr.CalcTextWidth("00:00:00", g_font.normal);

		var length_w = duration.length*brw.max_duration_length/8+30;

		image0 = gb_playing_glyph0;
		image1 = gb_playing_glyph1;

		if(isPlaying && !(properties.AlbumArtProgressbar) && properties.drawProgressBar) var color_selected = g_showlist.showlist_selected_grad2_play;
		else var color_selected = g_showlist.showlist_selected_grad2;
			if(this.isSelected) {
			if(!(g_showlist.rows_[this.itemIndex-1] && g_showlist.rows_[this.itemIndex-1].isSelected) || this.isFirstRow) {
				gr.FillGradRect(this.x+20-track_gradient_size, this.y, track_gradient_size, 1, 0, g_showlist.showlist_selected_grad1,  color_selected, 1.0);
				gr.FillGradRect(this.x+20+this.w+5-(track_gradient_size*2), this.y, track_gradient_size, 1, 0, color_selected, g_showlist.showlist_selected_grad1, 1.0);
				gr.FillSolidRect(this.x+20, this.y, this.w+5-(track_gradient_size*2), 1, color_selected);
			}
			gr.FillGradRect(this.x+20-track_gradient_size, this.y+this.h-1, track_gradient_size, 1, 0, g_showlist.showlist_selected_grad1, color_selected, 1.0);
			gr.FillGradRect(this.x+20+this.w+5-(track_gradient_size*2), this.y+this.h-1, track_gradient_size, 1, 0, color_selected, g_showlist.showlist_selected_grad1, 1.0);
			gr.FillSolidRect(this.x+20, this.y+this.h-1, this.w+5-(track_gradient_size*2), 1, color_selected);

			}
		if(isPlaying && cNowPlaying.flashEnable && cNowPlaying.flash) {
			gr.FillSolidRect(this.x+10, y-2, this.w, this.h-2, g_showlist.g_color_flash_bg);
			gr.DrawRect(this.x+9, y-3, this.w+1, this.h-1, 1.0, g_showlist.g_color_flash_rectline);
		}
		if (isPlaying && properties.drawProgressBar && !(properties.AlbumArtProgressbar) && (cNowPlaying.flashescounter<5 || !cNowPlaying.flashEnable)) {
			gr.FillGradRect(this.x+20-track_gradient_size, y-3, (track_gradient_size>current_size+6)?current_size+6:track_gradient_size, this.h, 0, g_showlist.progressbar_color_bg_off, g_showlist.progressbar_color_bg_on, 1.0);
			fw_FillProgressRect(gr, this.x+20, y-3, current_size-7, this.h, g_showlist.progressbar_color_bg_on);

			gr.FillGradRect(this.x+20-track_gradient_size, y-3, (track_gradient_size>current_size+6)?current_size+6:track_gradient_size, 1, 0, g_showlist.progressbar_linecolor2, g_showlist.progressbar_linecolor1, 1.0);
			fw_FillProgressRect(gr, this.x+20, y-3, current_size-7, 1, g_showlist.progressbar_linecolor1);
			if(!g_showlist.light_bg) fw_FillProgressRect(gr, this.x+20-track_gradient_size, y-4, current_size-5+track_gradient_size, 1, g_showlist.progressbar_color_shadow);

			gr.FillGradRect(this.x+20-track_gradient_size, y-4+this.h, (track_gradient_size>current_size+6)?current_size+6:track_gradient_size, 1, 0, g_showlist.progressbar_linecolor2, g_showlist.progressbar_linecolor1, 1.0);
			fw_FillProgressRect(gr, this.x+20, y-4+this.h, current_size-7, 1, g_showlist.progressbar_linecolor1);
			fw_FillProgressRect(gr, this.x+current_size+12, y-2, 1, this.h-2, g_showlist.progressbar_linecolor1);
			fw_FillProgressRect(gr, this.x+current_size+13, y-4, 2, this.h+1, g_showlist.progressbar_color_shadow);
			fw_FillProgressRect(gr, this.x+20-track_gradient_size, y-3+this.h, current_size-5+track_gradient_size, 2, g_showlist.progressbar_color_shadow);
		}

		if (properties.showRating && ((properties.showRatingSelected && this.isSelected) || (properties.showRatingRated && this.rating>0) || (!properties.showRatingSelected && !properties.showRatingRated))) {
			rating_vpadding = 4;
			(typeof this.rating_length === 'undefined' || this.rating_length === 0) && (this.rating_length = gr.CalcTextWidth("HHHHH", g_font.plus6));
			this.rating_x = this.x + this.w - length_w - this.rating_length + 15;
		} else {
			this.rating_length = 0;
			this.rating_x = 0;
		};

		this.tracknumber === "NaN" && (this.tracknumber = "?");
		this.tracknumber_w === 0 && (this.tracknumber_w = gr.CalcTextWidth(this.discnumber + this.tracknumber, g_font.plus1) + 22);

		if (isPlaying) {
			gr.DrawText(elapsed_seconds % 2 === 0 ? image0 : image1,
				gb_playing_glyph_font, g_showlist.colorSchemeText,
				this.x+12, text_y + Math.ceil((text_height-16)/2), 24, 16,
				DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
		} else {
			gr.DrawText(this.discnumber + this.tracknumber, g_font.plus1, g_showlist.colorSchemeTextFaded, this.x - 2, text_y, this.tracknumber_w, text_height, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
		}

		var tx = this.x + this.tracknumber_w + 10;
		var tw = this.w - this.tracknumber_w - length_w - (this.rating_length==0?0:this.rating_length+10)
		var tw2 = this.w - this.tracknumber_w - length_w;
        gr.DrawText(this.title, g_font.plus1, g_showlist.colorSchemeText, tx, text_y, tw, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);

		this.title_length === 0 && (this.title_length = gr.CalcTextWidth(this.title, g_font.plus1));

		if (this.artist_text !== "" && !properties.show2lines) {
			gr.DrawText(` - ${this.artist_text}`, g_font.plus1, g_showlist.colorSchemeTextFaded, tx + this.title_length, text_y, tw - this.title_length, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
			this.artist_length === 0 && (this.artist_length = gr.CalcTextWidth(` - ${this.artist_text}`, g_font.plus1));
		}
		if((properties.showPlaycount || properties.showCodec || properties.showBitrate) && !properties.show2lines){
			this.playcount_text = "  ("+this.playcount+")";
			if(this.playcount_length==0) this.playcount_length = gr.CalcTextWidth(this.playcount_text, g_font.min1);
			gr.DrawText(this.playcount_text, g_font.min1, g_showlist.colorSchemeTextFaded, tx + this.title_length + this.artist_length, text_y, tw - this.title_length - this.artist_length, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
		} else {
			this.playcount_length = 0;
			this.playcount_text = '';
		}
		if(properties.show2lines) {
			if(this.secondLine=="") this.secondLine = this.artist_text+(this.artist_text!=""?" - ":"")+this.playcount;
			if(this.secondLine_length==0) this.secondLine_length = gr.CalcTextWidth(this.secondLine, g_font.plus1);
			gr.DrawText(this.secondLine, g_font.plus1, g_showlist.colorSchemeTextFaded, tx, text_y+text_height-6, tw2, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);			
		}
		if(properties.showToolTip && ((this.title_length + this.artist_length + this.playcount_length) > tw || this.secondLine_length>tw2)) {
			this.showToolTip = true;
			this.ToolTipText = this.title;
			if(this.secondLine_length==0){
				if(this.artist_text!="") this.ToolTipText += " - "+this.artist_text;
				this.ToolTipText += this.playcount_text;
			} else {
				this.ToolTipText += "\n"+this.secondLine;
			}

		} else this.showToolTip = false;

        gr.DrawText(duration, g_font.plus1, g_showlist.colorSchemeText, this.x + this.w - length_w, text_y, length_w, text_height, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);

        if(isPlaying && properties.AlbumArtProgressbar && properties.drawProgressBar && (cNowPlaying.flashescounter<5 || !cNowPlaying.flashEnable)) {
				if(!g_showlist.pbOverlay) {
					try {
						var pbCol = 0;
						try { if (typeof fw_accentColor === 'function') pbCol = fw_accentColor(!g_showlist.light_bg) >>> 0; } catch (ePBAc) { pbCol = 0; }
						if (!pbCol) { try { pbCol = coverSchemeTop(g_showlist.showlist_img, !g_showlist.light_bg) >>> 0; } catch (ePBImg) { pbCol = 0; } }
						if(pbCol) {
							g_showlist.pbOverlay = setAlpha(pbCol, g_showlist.light_bg ? 70 : 95);
							g_showlist.pbRectline = setAlpha(pbCol, 160);
						}
					} catch (ePB) {   }
				}
				var pbOverlayCol = g_showlist.pbOverlay || (g_showlist.light_bg ? colors.albumartprogressbar_overlay : dark.albumartprogressbar_overlay);
				var pbRectlineCol = g_showlist.pbRectline || g_showlist.albumartprogressbar_color_rectline;
				var playingText = gdi.CreateImage(this.w+10, this.h);
				pt = playingText.GetGraphics();
					pt.SetTextRenderingHint(5);
					var _pbWall3 = null;
					if(isImage(_pbWall3) && _pbWall3.Width > 0) {
						pt.DrawImage(_pbWall3, 10, 0, this.w, this.h, 0, 0, _pbWall3.Width, this.h);
					}
					pt.FillSolidRect (10, 0, this.w, this.h, pbOverlayCol);
					pt.DrawText(elapsed_seconds%2==0 ? gb_playing_glyph0 : gb_playing_glyph1,
						gb_playing_glyph_font, colors.albumartprogressbar_txt,
						12, text_y-this.y+Math.round((text_height-16)/2), 24, 16,
						DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
					pt.DrawString(duration, g_font.plus1, colors.albumartprogressbar_txt, 0 + this.w - length_w, text_y-this.y+1, length_w, text_height-g_showlist.textBot, 554696704);
				playingText.ReleaseGraphics(pt);
				fw_DrawProgressImage(gr, playingText, this.x, this.y, current_size+12, this.h, 0, 0, current_size+12, this.h, 255);
				gr.DrawRect(this.x+10, this.y, Math.min(current_size+1,this.w), this.h-1,1,pbRectlineCol);

				if(this.rating_x>0) var title_w = Math.min(current_size-this.tracknumber_w+2,(this.rating_x - this.x - this.tracknumber_w - 20));
				else var title_w = Math.min(current_size-this.tracknumber_w+2,this.w-this.tracknumber_w+12-length_w);
				gr.DrawText(this.title, g_font.plus1, colors.albumartprogressbar_txt, tx, text_y, title_w, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
				if(this.artist_text!="" && !properties.show2lines){
					gr.DrawText(" - "+this.artist_text, g_font.plus1, colors.albumartprogressbar_txt, tx + this.title_length, text_y, title_w - this.title_length, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
				}
				if(properties.show2lines) {
					gr.DrawText(this.artist_text+(this.artist_text!=""?" - ":"")+this.playcount, g_font.plus1, colors.albumartprogressbar_txt, tx, text_y+text_height-6, title_w, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
				}				
				if((properties.showPlaycount || properties.showCodec || properties.showBitrate) && ((tx + this.title_length+ this.artist_length+this.playcount_length+5)<this.rating_x) || (this.rating_x<=0 && (this.tracknumber_w -12 + this.title_length+ this.artist_length+this.playcount_length<this.w - length_w))){
					gr.DrawText(this.playcount_text, g_font.min1, colors.albumartprogressbar_txt, tx + this.title_length + this.artist_length, text_y, current_size-this.tracknumber_w+2 - this.title_length- this.artist_length, text_height, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
				}
        }
		if(properties.showRating && this.rating_length>0 && ((properties.showRatingSelected && this.isSelected) || (properties.showRatingRated && this.rating>0) || (!properties.showRatingSelected && !properties.showRatingRated))) {
			var rating = (this.ishover_rating && this.hover_rating>-1) ? this.hover_rating : this.rating;
			ratingDrawGlyphs(gr, this.rating_x, this.y+rating_vpadding, this.rating_length, text_height-rating_vpadding*(properties.show2lines?1:2), rating, g_showlist.rating_icon_on, g_showlist.rating_icon_off);
		};
    }
    this.check = function(event, x, y) {
        this.ishover = (x > this.x+10 && x < this.x + 10 + this.w - 5 && y >= this.y && y < this.y + this.h - 1);

        this.ishover_rating = properties.showRating && this.ishover && (x >= this.rating_x && x < this.rating_x + this.rating_length) && (!properties.showRatingSelected || this.isSelected || (properties.showRatingRated && this.rating>0));

        switch(event) {
            case "down":
                if(this.ishover && y > brw.y) {
					this.metadblist_selection = plman.GetPlaylistSelectedItems(brw.getSourcePlaylist());
                    this.sourceX = x;
                    this.sourceY = y;
                    this.clicked = true;
					brw.dragEnable = true;

					plman.SetPlaylistFocusItemByHandle(brw.getSourcePlaylist(),this.metadb);
					playlistTrackId = plman.GetPlaylistFocusItemIndex(brw.getSourcePlaylist());
					var focusTrackIndex = g_showlist.last_click_row_index;
					if(utils.IsKeyPressed(VK_SHIFT) && focusTrackIndex>-1) {
						var affectedItems = Array();
						if(focusTrackIndex < this.itemIndex) {
							var deb = focusTrackIndex;
							var fin = this.itemIndex;
						} else {
							var deb = this.itemIndex;
							var fin = focusTrackIndex;
						};
						for(var i = deb; i <= fin ;i++) {
							plman.SetPlaylistFocusItemByHandle(brw.getSourcePlaylist(),g_showlist.rows_[i].metadb);
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), plman.GetPlaylistFocusItemIndex(brw.getSourcePlaylist()), true);
							g_showlist.rows_[i].isSelected = true;
						};
					} else if(utils.IsKeyPressed(VK_CONTROL)) {
						if(plman.IsPlaylistItemSelected(brw.getSourcePlaylist(), playlistTrackId)) {
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), playlistTrackId, false);
							this.isSelected = false;
						} else {
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), playlistTrackId, true);
							this.isSelected = true;
						};
					} else {
						if(plman.IsPlaylistItemSelected(brw.getSourcePlaylist(), playlistTrackId)) {
							this.select_on_mouse_up = true;
						} else {
							g_showlist.clearSelection();
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), playlistTrackId, true);
							plman.SetPlaylistFocusItem(brw.getSourcePlaylist(), playlistTrackId);
							this.isSelected = true;
						};
						if(!g_dragR && this.ishover_rating) {
							var l_rating = ratingStarFromX(x, this.rating_x, this.rating_length);
							if(l_rating > 0) {
								g_rating_updated = true;
								brw.dragEnable = false;
								g_rating_rowId = this.itemIndex;
								var rated = ratingApplyClick(l_rating, this.rating, this.metadb);
								if(rated !== false && rated !== null && typeof rated !== 'undefined' && rated !== '') {
									this.rating = parseInt(rated, 10);
									if(isNaN(this.rating) || this.rating < 0 || this.rating > 5) this.rating = 0;
								}
							}
							g_showlist.track_rated = true;
							setTimeout(() => { try { this.refresh(); brw.repaint(); } catch (eRR) {   } }, 350);
						};
						if(trackinfoslib_state.isActive() && nowplayinglib_state.isActive() && properties.right_panel_follow_cursor)
							fw_notify("trigger_on_focus_change",Array(brw.getSourcePlaylist(),playlistTrackId,this.metadb));
					}
					brw.repaint();

					g_showlist.last_click_row_index = this.itemIndex;
                    g_showlist.selected_row = this.metadb;
                    rowSelection = this;
                } else {
                    this.clicked = false;
                }
				return this.ishover;
                break;
            case "up":
                this.clicked = false;
				brw.dragEnable = false;

                if(!g_dragR && this.select_on_mouse_up) {
					plman.SetPlaylistFocusItemByHandle(brw.getSourcePlaylist(),this.metadb);
					playlistTrackId = plman.GetPlaylistFocusItemIndex(brw.getSourcePlaylist());
					if(!utils.IsKeyPressed(VK_SHIFT) && !utils.IsKeyPressed(VK_CONTROL) && !g_showlist.track_rated) {
						if(plman.IsPlaylistItemSelected(brw.getSourcePlaylist(), playlistTrackId)) {
							g_showlist.clearSelection();
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), playlistTrackId, true);
							plman.SetPlaylistFocusItem(brw.getSourcePlaylist(), playlistTrackId);
							this.isSelected = true;
						};
					};
				}
				this.select_on_mouse_up = false;
				return this.ishover;
                break;
            case "dblclk":
                if(this.ishover) {
					if(!getRightPlaylistState() || brw.SourcePlaylistIdx==plman.PlayingPlaylist){
						if(!brw.followActivePlaylist){
							plman.ActivePlaylist = brw.SourcePlaylistIdx;
							plman.PlayingPlaylist = brw.SourcePlaylistIdx;
						}
						var a = g_showlist.idx;
						plman.SetPlaylistFocusItemByHandle(plman.ActivePlaylist, this.metadb);
						if(fb.IsPaused) fb.Stop();
						plman.FlushPlaybackQueue();
						runContextCommand("Add to playback queue", this.metadb);
						fb.Play();
					} else {
						var PlaybackPlaylist = brw.getPlaybackPlaylist();
						plman.ClearPlaylist(PlaybackPlaylist);
						plman.InsertPlaylistItems(PlaybackPlaylist, 0, brw.GetFilteredTracks(g_showlist.idx));// brw.groups[g_showlist.idx].pl);
						plman.PlayingPlaylist = PlaybackPlaylist;//plman.ActivePlaylist = PlaybackPlaylist;
						plman.SetPlaylistFocusItemByHandle(PlaybackPlaylist, this.metadb);
						if(fb.IsPaused) fb.Stop();
						plman.FlushPlaybackQueue();
						plman.AddPlaylistItemToPlaybackQueue(PlaybackPlaylist, this.itemIndex)
						fb.Play();
					}
                }
                break;
            case "right":
                if(this.ishover) {
					plman.SetPlaylistFocusItemByHandle(brw.getSourcePlaylist(),this.metadb);
					var playlistTrackId = plman.GetPlaylistFocusItemIndex(brw.getSourcePlaylist());
					if(!plman.IsPlaylistItemSelected(brw.getSourcePlaylist(), playlistTrackId)) {
						g_showlist.clearSelection();
						plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), playlistTrackId, true);
						this.isSelected = true;
					}
                    return true;
                }
                break;
            case "move":
                if(this.ishover_rating && !g_dragR) {
                    if(!this.cursorHand) {
						g_cursor.setCursor(IDC_HAND,"rating");
						this.cursorHand = true;
					}
					if(brw.TooltipRow==this.itemIndex) {
						brw.TooltipRow = -1;
						g_tooltip.Deactivate();
					}
					this.hover_rating_old = this.hover_rating;
					this.hover_rating = ratingStarFromX(x, this.rating_x, this.rating_length);
					if(this.hover_rating_old != this.hover_rating) this.repaint();
                } else if(!g_dragR){
                    if(this.cursorHand) {
						g_cursor.setCursor(IDC_ARROW,22);
						this.cursorHand = false;
						this.hover_rating = -1;
						this.repaint();
					}
					if(properties.showToolTip && this.showToolTip && !(g_dragA || g_dragR || g_scrollbar.cursorDrag)){
						if(this.ishover && brw.TooltipRow!=this.itemIndex && !this.ishover_rating) {
							brw.TooltipRow=this.itemIndex;
							new_tooltip_text=this.ToolTipText;//+"\n"+this.artist;
							g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay, 1200);
						}
						if(brw.TooltipRow==this.itemIndex && !this.ishover) {
							brw.TooltipRow = -1;
							g_tooltip.Deactivate();
						}
					}
                };
				if(properties.DragToPlaylist) {
					if(!g_dragR && this.clicked && brw.dragEnable && (Math.abs(x - this.sourceX) > 10 || Math.abs(y - this.sourceY) > 10)) {
						g_dragR = true;
						g_tooltip.Deactivate();
						g_dragR_metadb = g_showlist.selected_row;
						g_plmanager.isOpened = true;
						g_plmanager.setPlaylistList();
						if(this.sourceX > this.x + Math.round(this.w/2)) {
							g_plmanager.side = "right";
						} else {
							g_plmanager.side = "right";
						}
						g_drag_timer = true;

						brw.repaint();
					}
				}
                break;
        }
		return this.ishover;
    }

}

oColumn = function() {
   this.rows = [];
}

oShowList = function(parentPanelName) {
    this.parentPanelName = parentPanelName;
    this.y = 0;
    this.h = 0;
    this.heightMin = properties.showlistheightMin;
    this.heightMax = window.Height-brw.rowHeight*2;
	if(this.heightMin>this.heightMax) this.heightMax=this.heightMin;
    this.totalHeight = 0;
    this.idx = -1;
    this.rowIdx = -1;
    this.nbRows = 0;
    this.delta = 0;
    this.delta_ = 0;
    this.marginTop = eolePx(20);
    this.marginBot = 15;
    this.coverMarginTop = eolePx(35);
	this.click_down_scrollbar = false;
    this.paddingTop = eoleFontPx(g_fsize)*6+eolePx(30);
	this.paddingBot = 0;
	this.isPlaying = false;
    this.MarginLeft = eolePx(8);
    this.MarginRightStandard = 42;
    this.MarginRightFromCover = 10;
    this.CoverSize = properties.showlistCoverMaxSize;
	this.coverRealSize = this.CoverSize;
	this.marginCover = properties.showlistCoverMargin;
	this.cover_shadow = null;
    this.columns = [];
    this.rows_ = [];
    this.textBot = 4;
    this.columnWidthMin = 230;
    this.columnWidth = 0;
    this.columnsOffset = 0;
    this.playing_row_x = 0;
    this.playing_row_y = 0;
    this.playing_row_w = 0;
    this.playing_row_h = 0;

    this.playing_row_x = 0;
    this.playing_row_y = 0;
    this.playing_row_w = 0;
    this.playing_row_h = 0;
	this.isHoverLink = false;
	this.hscr_height = 20;
	this.hscr_vpadding = 9;
	this.hscr_vpadding_hover = 7;
	this.hscr_btn_w = 30;
	this.hscr_btn_h = this.hscr_height+2;
	this.drag_showlist_hscrollbar = false;
	this.drag_start_x = 0;
	this.drag_old_x = 0;
	this.drag_x = 0;
	this.last_click_row_index = -1;
	this.getColorSchemeFromImageDone = false;
	this.tooltipActivated = false;
	this.selected_row = false;
	this.track_rated = false;
	this.genre = '';
	this.cursor = IDC_ARROW;
	this.odd_tracks_count = false;
	this.album_info_sent = true;
	this.isHoverCover = false;
	this.cover_x = -1;
	this.cover_y = -1;
	this.links = {
		album : new SimpleButton(0, 0, 0, 0, "albumLink", "显示此专辑", function () {
			scroll = scroll_ = 0; gbScrollStop();
			quickSearch(g_showlist.pl[0],"album");
		},false,false,false,ButtonStates.normal,255),
		artist : new SimpleButton(0, 0, 0, 0, "artistLink", "显示此艺术家的全部", function () {
			scroll = scroll_ = 0; gbScrollStop();
			quickSearch(g_showlist.pl[0],"artist");
		},false,false,false,ButtonStates.normal,255),
		genre : new SimpleButton(0, 0, 0, 0, "genreLink", "显示此流派的全部", function () {
			scroll = scroll_ = 0; gbScrollStop();
			quickSearch(g_showlist.pl[0],"genre");
		},false,false,false,ButtonStates.normal,255),
	}
	this.on_init = function(){
		if(properties.CoverGridNoText){
			this.marginTop = -1;
			this.marginBot = 0;
			this.coverMarginTop = 0;
			this.paddingTop = eoleFontPx(g_fsize)*5;
			this.paddingBot = 35;
		} else {
			this.marginTop = eolePx(20);
			this.marginBot = 15;
			this.coverMarginTop = eolePx(35);
			this.paddingTop = eoleFontPx(g_fsize)*5+eolePx(22);
			this.paddingBot = 12;
		}
		this.margins_plus_paddings = this.paddingTop + this.paddingBot + (this.marginTop+this.marginBot);
	}
	this.onFontChanged = function(){		
		this.textHeight = Math.ceil(eoleFontPx(g_fsize) * 1.8)*(properties.show2lines?2:1)+this.textBot;
		this.on_init();
	}
	this.onFontChanged();
	this.setCover = function(){
		if(!isImage(brw.groups[this.idx].cover_img)) {
			brw.GetAlbumCover(this.idx);
		}
		this.showlist_img = brw.groups[this.idx].cover_img;
		this.showlist_scaled = null;
		this.showlist_scaled_src = null;
		this.showlist_scaled_size = 0;
		this.blurBg = null;    

		this.setShowListArrow();
		this.setColumnsButtons(false);
		this.setCloseButton(false);
		this.setPlayButton();
		this.cover_glyph_rgb_src = null;
		this.cover_glyph_rgb = null;
	}
	this.getCoverGlyphColor = function(){
		var img = this.showlist_img;
		if (!isImage(img)) return properties.darklayout ? GetGrey(215) : GetGrey(45);
		if (this.cover_glyph_rgb_src !== img) {
			this.cover_glyph_rgb_src = img;
			this.cover_glyph_rgb = eoleCoverSampleRGB(img);
		}
		return eoleCoverGlyphColorFromRGB(this.cover_glyph_rgb, properties.darklayout, colors.overlay_on_hover);
	}
	this.getBlurBg = function() {
		if(this.blurBg) return this.blurBg;
		if(!isImage(this.showlist_img)) this.setCover();
		if(!isImage(this.showlist_img)) return null;
		var src = this.showlist_img;
		var bw = 320;
		var bh = Math.max(1, Math.round(bw * src.Height / src.Width));
		var img = null;
		try { img = src.Resize(bw, bh, 2); } catch (eRB) { img = null; }
		if(!img) return null;
		try { img.StackBlur(Math.max(4, Math.round(bw / 32))); } catch (eSB) {   }
		this.blurBg = img;
		return img;
	}
	this.getShowlistDrawImg = function() {
		var target = Math.max(1, Math.round(this.coverRealSize));
		if(this.showlist_scaled && this.showlist_scaled_src === this.showlist_img &&
			this.showlist_scaled_size === target) return this.showlist_scaled;
		if(!isImage(this.showlist_img)) this.setCover();
		if(!isImage(this.showlist_img)) {
			this.showlist_scaled = null;
			this.showlist_scaled_src = null;
			this.showlist_scaled_size = 0;
			return null;
		}
		var src = this.showlist_img;
		var img = null;
		if(src.Width <= target && src.Height <= target) img = src;
		else {
			try { img = FormatCover(src, target, target, false, "showlist_draw"); } catch (eSD) { img = null; }
			if(!img) img = src;
		}
		this.showlist_scaled = img;
		this.showlist_scaled_src = src;
		this.showlist_scaled_size = target;
		return img;
	}
	this.paintBlurBg = function(gr, x, y, w, h) {
		var img = this.getBlurBg();
		if(!img || w <= 0 || h <= 0) return false;
		var sx = 0, sy = 0, sw = img.Width, sh = img.Height;
		var bandAspect = w / h, srcAspect = img.Width / img.Height;
		if(bandAspect > srcAspect) {
			sw = img.Width;
			sh = Math.max(1, Math.round(sw / bandAspect));
			sy = Math.round((img.Height - sh) / 2);
		} else {
			sh = img.Height;
			sw = Math.max(1, Math.round(sh * bandAspect));
			sx = Math.round((img.Width - sw) / 2);
		}
		try {
			gr.DrawImage(img, x, y, w, h, sx, sy, sw, sh);
			return true;
		} catch (ePB) { return false; }
	}
	this.getColorSchemeFromImage = function() {
        if(!isImage(this.showlist_img)) this.setCover();
		if(!isImage(this.showlist_img)) return;

		if(properties.circleMode && !properties.CoverGridNoText)
			image = brw.groups[this.idx].cover_img;
		else
			image = brw.groups[this.idx].cover_img_thumb;

		image = this.showlist_img;

		var colorScheme_array = image.GetColourScheme(1);

		var tmp_HSL_colour = RGB2HSL(colorScheme_array[0]);

		if(tmp_HSL_colour.S>70 && tmp_HSL_colour.L>40){
			this.light_bg = true;
			var new_H = tmp_HSL_colour.H;
			var new_S = Math.min(85,tmp_HSL_colour.S);
			var new_L = Math.min(96,tmp_HSL_colour.L+(100-tmp_HSL_colour.L)/3);
			this.colorSchemeBack = HSL2RGB(new_H, new_S, new_L, "RGB");
		} else if(tmp_HSL_colour.L>60) {
			this.light_bg = true;
			var new_H = tmp_HSL_colour.H;
			var new_S = Math.min(85,tmp_HSL_colour.S);
			var new_L = Math.min(96,tmp_HSL_colour.L);
			this.colorSchemeBack = HSL2RGB(new_H, new_S, new_L, "RGB");
		} else {
			this.light_bg = false;
			var new_H = tmp_HSL_colour.H;
			var new_S = Math.min(70,tmp_HSL_colour.S);
			var new_L = Math.min(30,tmp_HSL_colour.L);
			this.colorSchemeBack = HSL2RGB(new_H, new_S, new_L, "RGB");
		}
		this.setColors();
		if(properties.AlbumArtProgressbar && this.light_bg){
			this.progressbar_color_bg_on = setAlpha(HSL2RGB(new_H, Math.min(new_S*0.45,100), Math.min(40,new_L*0.75), "RGB"),200);
		} else if(properties.AlbumArtProgressbar){
			this.progressbar_color_bg_on = setAlpha(HSL2RGB(new_H, Math.min(new_S*0.75,100), Math.min(50,Math.max(35,new_L*1.6)), "RGB"),200);
		} else if(new_L<10 && (properties.showListColoredOneColor || properties.showListColoredMixedColor)) {
			this.progressbar_color_bg_on = HSL2RGB(new_H, Math.min(new_S*0.35,100), new_L+13, "RGB");
		}
		if(this.light_bg) {
			this.colorSchemeTextFaded = HSL2RGB(new_H, Math.min(new_S*0.55,50), Math.min(30,new_L), "RGB");
		} else {
			this.colorSchemeTextFaded = HSL2RGB(new_H, (new_L<10?Math.min(new_S*new_L/100,30):Math.min(new_S*0.65,15)), Math.max(70,new_L), "RGB");
		}
		this.getColorSchemeFromImageDone = true;
    }
	this.setImages = function () {
		this.setShowListArrow();
		this.setCloseButton(false);
		this.setPlayButton();
		this.setColumnsButtons(false);
		this.cover_shadow = null;
		this.reset();
	}
    this.setShowListArrow = function () {
        var gb;
        this.showListArrow = gdi.CreateImage(27, 17);
        gb = this.showListArrow.GetGraphics();
        gb.SetSmoothingMode(1);
        var pts1 = Array(2,12, 13,1, 24,12);
        gb.FillPolygon(this.color_showlist_arrow, 0, pts1);
        gb.DrawLine(2,12, 12,2, 1.0, this.border_color);
        gb.DrawLine(13,2, 23,12, 1.0, this.border_color);
        this.showListArrow.ReleaseGraphics(gb);
    }
    this.setPlayButton = function () {
		if(!this.play_bt) {
			this.play_bt = {
				w: 70,
				h: 70,
				state: ButtonStates.normal,
				changeState: function (state) {
					var old = this.state;
					this.state = state;
					return old;
				},
				draw: function (gr, x, y, opacity, color) {
					if(this.state == ButtonStates.hide) return false;
					var bf = buttonGlyphFont(eoleGlyphPx(26));
					if(!bf) return false;
					eoleDrawTextCompat(gr, String.fromCharCode(0xE768), bf, color || colors.normal_txt, x, y, this.w, this.h,
						0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
					return true;
				}
			};
		}
	}
    this.setCloseButton = function (save_btns) {
		if(typeof(save_btns) == "undefined") var save_btns = true;

		if(this.light_bg) this.close_bt = this.close_btLight;
		else this.close_bt = this.close_btDark;

		if(!this.close_bt) {
			var gb;
			this.big_CloseButton = false;
			var closeGlyphFont = buttonGlyphFont(12);
			var closeGlyph = "\uF78A";
			var closeGlyphFlags = 0x00000001 | 0x00000004 | 0x00000020 | 0x00000800;
			this.closeTracklist_off = gdi.CreateImage(18, 18);
			gb = this.closeTracklist_off.GetGraphics();
				gb.SetSmoothingMode(2);
				if(closeGlyphFont) {
					eoleDrawTextCompat(gb, closeGlyph, closeGlyphFont, this.showlist_close_icon, 0, 0, 18, 18, closeGlyphFlags);
				} else if(this.big_CloseButton){
					gb.DrawLine(4,4, 12, 12, 1.0, this.showlist_close_icon);
					gb.DrawLine(4,12, 12, 4, 1.0, this.showlist_close_icon);
				} else {
					gb.DrawLine(5,6, 11, 12, 1.0,  this.showlist_close_icon);
					gb.DrawLine(5,12, 11, 6, 1.0,  this.showlist_close_icon);
				}
			this.closeTracklist_off.ReleaseGraphics(gb);

			this.closeTracklist_ov = gdi.CreateImage(18, 18);
			gb = this.closeTracklist_ov.GetGraphics();
				gb.SetSmoothingMode(2);
				if(closeGlyphFont) {
					eoleDrawTextCompat(gb, closeGlyph, closeGlyphFont, this.showlist_close_iconhv, 0, 0, 18, 18, closeGlyphFlags);
				} else if(this.big_CloseButton){
					gb.DrawLine(4,4, 12, 12, 1.0, this.showlist_close_iconhv);
					gb.DrawLine(4,12, 12, 4, 1.0, this.showlist_close_iconhv);
				} else {
					gb.DrawLine(5,6, 11, 12, 1.0,  this.showlist_close_iconhv);
					gb.DrawLine(5,12, 11, 6, 1.0,  this.showlist_close_iconhv);
				}
			this.closeTracklist_ov.ReleaseGraphics(gb);

			if(typeof(this.close_bt) == "undefined") {
				this.close_bt = new button(this.closeTracklist_off, this.closeTracklist_ov, this.closeTracklist_ov,"showlist_close","关闭曲目列表");
			} else {
				this.close_bt.img[0] = this.closeTracklist_off;
				this.close_bt.img[1] = this.closeTracklist_ov;
				this.close_bt.img[2] = this.closeTracklist_ov;
			}

			if(this.light_bg && save_btns) this.close_btLight = this.close_bt;
			else if(save_btns) this.close_btDark = this.close_bt;
		}
    }

    this.setColumnsButtons = function (save_btns) {
		if(typeof(save_btns) == "undefined") var save_btns = true;

		if(this.light_bg) {
			this.prev_bt = this.prev_btLight;
			this.next_bt = this.next_btLight;
		} else {
			this.prev_bt = this.prev_btDark;
			this.next_bt = this.next_btDark;
		}
		if(!this.next_bt || !this.prev_bt) {
			var gb;
			var xpts_mtop = Math.ceil((this.hscr_btn_h-9)/2);
			var xpts_mright_prev = Math.floor((this.hscr_btn_w-5)/2);
			var xpts_mright_next = Math.ceil((this.hscr_btn_w-5)/2)+1;
			this.nextColumn_off = gdi.CreateImage(this.hscr_btn_w, this.hscr_btn_h);
			gb = this.nextColumn_off.GetGraphics();
				var xpts1 = Array(1+xpts_mright_next,xpts_mtop, 5+xpts_mright_next,4+xpts_mtop, 1+xpts_mright_next,8+xpts_mtop, xpts_mright_next,7+xpts_mtop, 3+xpts_mright_next,4+xpts_mtop, xpts_mright_next,1+xpts_mtop);
				var xpts2 = Array(1+xpts_mright_next,1+xpts_mtop, 4+xpts_mright_next,4+xpts_mtop, 1+xpts_mright_next,7+xpts_mtop, 4+xpts_mright_next,4+xpts_mtop);
				gb.FillPolygon(this.colorSchemeText, 0, xpts1);
				gb.FillPolygon(this.colorSchemeText, 0, xpts2);
			this.nextColumn_off.ReleaseGraphics(gb);

			this.nextColumn_ov = gdi.CreateImage(this.hscr_btn_w, this.hscr_btn_h);
			gb = this.nextColumn_ov.GetGraphics();
				gb.FillSolidRect(0, 0, 1, 25,  this.showlist_scroll_btns_line);
				gb.FillSolidRect(1, 0, 39, 1,  this.showlist_scroll_btns_line);
				gb.FillSolidRect(1, 1, 39, 24,  this.showlist_scroll_btns_bg);
				var xpts1 = Array(1+xpts_mright_next,xpts_mtop, 5+xpts_mright_next,4+xpts_mtop, 1+xpts_mright_next,8+xpts_mtop, xpts_mright_next,7+xpts_mtop, 3+xpts_mright_next,4+xpts_mtop, xpts_mright_next,1+xpts_mtop);
				var xpts2 = Array(1+xpts_mright_next,1+xpts_mtop, 4+xpts_mright_next,4+xpts_mtop, 1+xpts_mright_next,7+xpts_mtop, 4+xpts_mright_next,4+xpts_mtop);
				gb.FillPolygon(this.colorSchemeText, 0, xpts1);
				gb.FillPolygon(this.colorSchemeText, 0, xpts2);
			this.nextColumn_ov.ReleaseGraphics(gb);

			this.prevColumn_off = gdi.CreateImage(this.hscr_btn_w, this.hscr_btn_h);
			gb = this.prevColumn_off.GetGraphics();
				var xpts3 = Array(4+xpts_mright_prev,xpts_mtop, xpts_mright_prev,4+xpts_mtop, 4+xpts_mright_prev,8+xpts_mtop, 5+xpts_mright_prev,7+xpts_mtop, 2+xpts_mright_prev,4+xpts_mtop, 5+xpts_mright_prev,1+xpts_mtop);
				var xpts4 = Array(4+xpts_mright_prev,1+xpts_mtop, 1+xpts_mright_prev,4+xpts_mtop, 4+xpts_mright_prev,7+xpts_mtop, 1+xpts_mright_prev,4+xpts_mtop);
				gb.FillPolygon(this.colorSchemeText, 0, xpts3);
				gb.FillPolygon(this.colorSchemeText, 0, xpts4);
			this.prevColumn_off.ReleaseGraphics(gb);

			this.prevColumn_ov = gdi.CreateImage(this.hscr_btn_w, this.hscr_btn_h);
			gb = this.prevColumn_ov.GetGraphics();
				gb.FillSolidRect(39, 1, 1, 25,  this.showlist_scroll_btns_line);
				gb.FillSolidRect(0, 0, 40, 1,  this.showlist_scroll_btns_line);
				gb.FillSolidRect(0, 1, 39, 24,  this.showlist_scroll_btns_bg);

				var xpts3 = Array(4+xpts_mright_prev,xpts_mtop, xpts_mright_prev,4+xpts_mtop, 4+xpts_mright_prev,8+xpts_mtop, 5+xpts_mright_prev,7+xpts_mtop, 2+xpts_mright_prev,4+xpts_mtop, 5+xpts_mright_prev,1+xpts_mtop);
				var xpts4 = Array(4+xpts_mright_prev,1+xpts_mtop, 1+xpts_mright_prev,4+xpts_mtop, 4+xpts_mright_prev,7+xpts_mtop, 1+xpts_mright_prev,4+xpts_mtop);
				gb.FillPolygon(this.colorSchemeText, 0, xpts3);
				gb.FillPolygon(this.colorSchemeText, 0, xpts4);
			this.prevColumn_ov.ReleaseGraphics(gb);

			if(typeof(this.prev_bt) == "undefined") {
				this.prev_bt = new button(this.prevColumn_off, this.prevColumn_ov, this.prevColumn_ov,"showlist_prev","显示前面的曲目");
			} else {
				this.prev_bt.img[0] = this.prevColumn_off;
				this.prev_bt.img[1] = this.prevColumn_ov;
				this.prev_bt.img[2] = this.prevColumn_ov;
			}

			if(typeof(this.next_bt) == "undefined") {
				this.next_bt = new button(this.nextColumn_off, this.nextColumn_ov, this.nextColumn_ov,"showlist_next","显示后面的曲目");
			} else {
				this.next_bt.img[0] = this.nextColumn_off;
				this.next_bt.img[1] = this.nextColumn_ov;
				this.next_bt.img[2] = this.nextColumn_ov;
			}
			if(this.light_bg && save_btns) {
				this.prev_btLight = this.prev_bt;
				this.next_btLight = this.next_bt;
			} else if(save_btns) {
				this.prev_btDark = this.prev_bt;
				this.next_btDark = this.next_bt;
			}
		}
    }

    this.check = function(event, x, y) {
        this.ishover = (x > this.x && x < this.x + this.w && y >= this.y + 20 && y < this.y - 13 + this.h);
		this.ishoverTextTop = (x > this.x + this.MarginLeft && x < this.x + this.MarginLeft + this.text_w) && (y >= this.TopInfoY && y < this.TopInfoY + this.TopInfoHeight);
		var isHoverBtn = false
        switch(event) {
            case "right":
                if(this.ishover) {
                    return true;
                }
                break;
            case "down":
				if(this.ishover || brw.activeIndex < 0) changed = this.clearSelection();
				for (var i in this.links) {
					if (this.links[i].state == ButtonStates.hover) {
						this.links[i].onClick(); return;
					}
				}
				if(this.isHoverCover) brw.playGroup(this.idx);
                break;
            case "up":
				if(this.cursor!=IDC_ARROW && !this.scrollbar_cursor_hover) {
					this.cursor = IDC_ARROW;
					g_cursor.setCursor(IDC_ARROW,23);
				}
                break;
            case "leave":
				for (var i in this.links) {
					this.links[i].changeState(ButtonStates.normal);
				}
				this.isHoverCover = false;
				this.close_bt.checkstate("leave", 0, 0);
				if(this.totalCols > this.totalColsVis) {
					(this.columnsOffset > 0) && this.prev_bt.checkstate("leave", 0, 0);
					(this.columnsOffset < this.totalCols - this.totalColsVis) && this.next_bt.checkstate("leave", 0, 0);
				}				
                break;
            case "move":
				var hoverLink_save = this.isHoverLink;
				var hoverCover_save = this.isHoverCover;
				this.close_bt.checkstate("move", x, y);

				this.isHoverLink = -1;
				this.isHoverCover = (this.cover_x>=0 && x>this.cover_x && x<this.cover_x+this.coverRealSize && y>this.cover_y && y<this.cover_y+this.coverRealSize);
				if(this.isHoverCover) this.play_bt.changeState(ButtonStates.hover);
				else if(this.play_bt.state == ButtonStates.hover) this.play_bt.changeState(ButtonStates.normal);

				for (var i in this.links) {
					if (this.links[i].containXY(x, y) && this.links[i].state != ButtonStates.hide && !this.links[i].hide) {
						this.links[i].changeState(ButtonStates.hover);
						this.links[i].onMouse('move',x,y);
						this.isHoverLink = i;
					} else {
						this.links[i].changeState(ButtonStates.normal);
						this.links[i].onMouse('leave',-1,-1);
					}
				}
				if(hoverLink_save!=this.isHoverLink || hoverCover_save!=this.isHoverCover) brw.repaint();
				if(properties.showToolTip && !(g_dragA || g_dragR)){
					if(!this.ishoverTextTop && this.tooltipActivated) {
						g_tooltip.Deactivate();
						this.tooltipActivated = false;
					}
					if(this.ishoverTextTop && this.showToolTip && !g_scrollbar.cursorDrag){
						this.tooltipActivated = true;
						new_tooltip_text=this.firstRow+'\n'+this.secondRow;
						g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay,1200);
					}
				}
				if(this.totalCols > this.totalColsVis) {
					(this.columnsOffset > 0) && this.prev_bt.checkstate("move", x, y);
					(this.columnsOffset < this.totalCols - this.totalColsVis) && this.next_bt.checkstate("move", x, y);
				}
				for(var c = this.columnsOffset; c < this.columnsOffset + this.totalColsVis; c++) {
					if(this.columns[c]) {
						for(var r = 0; r < this.columns[c].rows.length; r++) {
							this.columns[c].rows[r].check("move", x, y);
						}
					}
				}
				if(this.hscr_visible){
					var scrollbar_cursor_hover_old = this.scrollbar_cursor_hover;
					this.isHover_hscrollbar(x , y);
					if(scrollbar_cursor_hover_old!=this.scrollbar_cursor_hover) brw.repaint();
					if(!this.drag_showlist_hscrollbar && this.click_down_scrollbar && this.scrollbar_hover){
						this.drag_showlist_hscrollbar = true;
						this.click_down_scrollbar = false;
					}
					if(g_showlist.drag_showlist_hscrollbar){
						this.drag_x = x;
						if(this.cursor!=IDC_HAND){
							g_cursor.setCursor(IDC_HAND,"showlist_scrollbar");
							this.cursor = IDC_HAND;
						}
					} else if(this.scrollbar_cursor_hover && this.cursor!=IDC_HAND) {
						if(this.cursor!=IDC_HAND){
							g_cursor.setCursor(IDC_HAND,"showlist_scrollbar");
							this.cursor = IDC_HAND;
						}
					} else if(!this.scrollbar_cursor_hover && this.cursor!=IDC_ARROW) {
						this.cursor = IDC_ARROW;
						g_cursor.setCursor(IDC_ARROW,24);
					}
				}
                break;
        }
    }
    this.getHeaderInfos = function(EvalWithMetadb) {
		EvalWithMetadb = typeof EvalWithMetadb !== 'undefined' ? EvalWithMetadb : false;
		var pl_count = this.pl.Count;
		if(EvalWithMetadb){
			TagsString = TF.showlist.EvalWithMetadb(this.pl[0]);
			Tags = TagsString.split(" ^^ ");
			this.artist = Tags[0];
			this.album = Tags[1];
			this.discnumber = Tags[2];
			this.date = Tags[3];
			this.genre = Tags[4];
			this.total_tracks = pl_count+(pl_count>1?"首歌":"首歌");
		} else {
			this.artist = brw.groups[this.idx].artist;
			this.album = brw.groups[this.idx].album;
			this.discnumber = '';
			if(brw.groups[this.idx].date!="?" && !brw.custom_groupby) this.date = ' ('+brw.groups[this.idx].date+')';
			else this.date = '';
			this.genre = brw.groups[this.idx].genre;
			this.total_tracks = pl_count+(pl_count>1?"首歌":"首歌");
		}

		this.firstRow = this.album+this.discnumber+this.date;
		this.secondRow = this.artist;

		if(properties.TFgrouping!="" || properties.groupCustomFirstRow == true || properties.groupCustomSecondRow == true){
			var groupinfos_rows = TF.grouping.EvalWithMetadb(this.pl[0]).split(" ^^ ");
			this.firstRow = ((properties.groupCustomFirstRow == true) ? properties.groupCustomFirstRow_tf.EvalWithMetadb(this.pl[0]) : brw.groups[this.idx].secondRow+this.date);
			this.secondRow = ((properties.groupCustomSecondRow == true) ? properties.groupCustomSecondRow_tf.EvalWithMetadb(this.pl[0]) : brw.groups[this.idx].firstRow);
		}
	}
	this.setColors = function(){
		this.color_showlist_arrow = this.colorSchemeBack;
		if(this.light_bg) {

			this.colorSchemeText = light.normal_txt;
			this.colorSchemeTextFaded = light.faded_txt;
			this.rating_icon_on = light.rating_icon_on;
			this.rating_icon_off = light.rating_icon_off;
			this.rating_icon_border = light.rating_icon_border;

			if(properties.showListColoredOneColor || properties.showListColoredMixedColor){
				if(properties.darklayout) this.border_color = light.border_color_colored_darklayout;
				else this.border_color = light.border_color_colored;
			} else
				this.border_color = colors.showlist_border_color;

			this.scrollbar_cursor_color = this.colorSchemeText;
			this.showlist_scroll_btns_bg = GetGrey(0,30);
			this.showlist_scroll_btns_line = GetGrey(0,20);
			this.showlist_scroll_btns_icon = GetGrey(255);
			this.scrollbar_border_color = colors.border_dark;

			this.progressbar_linecolor1 = light.progressbar_linecolor1;
			this.progressbar_linecolor2 = light.progressbar_linecolor2;
			this.progressbar_color_bg_off = light.progressbar_color_bg_off;
			this.progressbar_color_bg_on = light.progressbar_color_bg_on;
			this.progressbar_color_shadow = light.progressbar_color_shadow;
			this.albumartprogressbar_color_rectline = light.albumartprogressbar_color_rectline;
			this.albumartprogressbar_color_overlay = light.albumartprogressbar_color_overlay;
			this.showlist_selected_grad1 = light.showlist_selected_grad1;
			this.showlist_selected_grad2 = light.showlist_selected_grad2;
			this.g_color_flash_bg = light.g_color_flash_bg;
			this.g_color_flash_rectline = light.g_color_flash_rectline;
			this.showlist_close_bg = light.showlist_close_bg;
			this.showlist_close_icon = light.showlist_close_icon;
			this.showlist_close_iconhv = light.showlist_close_iconhv;
			this.showlist_selected_grad2_play = light.showlist_selected_grad2_play;
		} else {
			this.colorSchemeText = dark.normal_txt;
			this.colorSchemeTextFaded = dark.faded_txt;
			this.rating_icon_on = dark.rating_icon_on;
			this.rating_icon_off = dark.rating_icon_off;
			this.rating_icon_border = dark.rating_icon_border;

			this.border_color = dark.border_color;

			this.scrollbar_cursor_color = this.colorSchemeText;
			this.showlist_scroll_btns_bg = GetGrey(255,80);
			this.showlist_scroll_btns_line = GetGrey(255,50);
			this.showlist_scroll_btns_icon = GetGrey(0);
			this.scrollbar_border_color = colors.border_light;

			this.progressbar_linecolor1 = dark.progressbar_linecolor1;
			this.progressbar_linecolor2 = dark.progressbar_linecolor2;
			this.progressbar_color_bg_off = dark.progressbar_color_bg_off;
			this.progressbar_color_bg_on = dark.progressbar_color_bg_on;
			this.progressbar_color_shadow = dark.progressbar_color_shadow;
			this.albumartprogressbar_color_rectline = dark.albumartprogressbar_color_rectline;
			this.albumartprogressbar_color_overlay = dark.albumartprogressbar_color_overlay;
			this.showlist_selected_grad1 = dark.showlist_selected_grad1;
			this.showlist_selected_grad2 = dark.showlist_selected_grad2;
			this.g_color_flash_bg = dark.g_color_flash_bg;
			this.g_color_flash_rectline = dark.g_color_flash_rectline;
			this.showlist_close_bg = dark.showlist_close_bg;
			this.showlist_close_icon = dark.showlist_close_icon;
			this.showlist_close_iconhv = dark.showlist_close_iconhv;
			this.showlist_selected_grad2_play = dark.showlist_selected_grad2_play;
		}
		if(properties.showListColoredMixedColor) {
			this.colorSchemeOverlay = setAlpha(this.colorSchemeBack,170);
			this.colorSchemeBgScrollbar = setAlpha(this.colorSchemeBack,50);
		} else {
			this.colorSchemeBgScrollbar = this.colorSchemeBack;
		}
		this.colorSchemeMask = this.light_bg ? GetGrey(255,120) : GetGrey(0,110);
		if(!(properties.showListColoredOneColor || properties.showListColoredMixedColor || properties.showListColoredBlurred)){
			this.colorSchemeBack = fwListPlainBg();
			this.color_showlist_arrow = this.colorSchemeBack;
		}
        this.setShowListArrow();
        this.setColumnsButtons();
        this.setCloseButton();
		this.setPlayButton();
		this.pbOverlay = 0;
		this.pbRectline = 0;
	}
	this.setSize = function(){
		if(this.idx > -1) {
				this.rowIdx = Math.floor(this.idx / brw.totalColumns);
				var playlist = brw.groups[this.idx].pl;
				this.calcHeight(playlist, this.idx, 0, false);
				this.reset(this.idx, this.rowIdx, false);
		}
	}
    this.close = function() {
		this.drawn_idx = -1;
		this.idx = -1;
		this.h = 0;
		this.rowIdx = -1;
		this.delta = 0;
		this.delta_ = 0;
	}
    this.reset = function(idx, rowIdx, update_static_infos) {
	    idx = typeof idx !== 'undefined' ? idx : -1;
	    rowIdx = typeof rowIdx !== 'undefined' ? rowIdx : -1;
	    update_static_infos = typeof update_static_infos !== 'undefined' ? update_static_infos : true;

		nbRows = Math.round(this.h / brw.rowHeight * 100) / 100;
		height = Math.round(nbRows * brw.rowHeight);

		delete this.firstRowLength;
		delete this.secondRowLength;
		delete this.showlist_img;
		for (var i in this.links) {
			this.links[i].positioned = false;
			this.links[i].changeState(ButtonStates.normal);
		}
		if(this.idx<0 && idx<0) return;

		if(idx!=-1) this.idx = idx;
		if(rowIdx!=-1) this.rowIdx = rowIdx;
		if(nbRows!=-1) this.nbRows = nbRows;
		if(nbRows!=-1) this.delta = nbRows;
		this.hscr_visible = false;

		this.w = brw.w;
		this.x = brw.x;
		this.y = Math.round(brw.y + ((this.rowIdx + 1) * brw.rowHeight) + brw.marginTop - scroll_)

		this.genreTextLength = 0;
		this.timeTextLength = 0;

		this.playing_row_x = 0;
		this.playing_row_y = 0;
		this.playing_row_w = 0;
		this.playing_row_h = 0;
		this.selected_row = false;
		this.last_click_row_index = -1;

		if(update_static_infos){
			this.getColorSchemeFromImageDone = false;
			if(!isImage(this.showlist_img)){
				this.setCover();
			}
			if(properties.showListColoredOneColor) {
				this.getColorSchemeFromImage();
			} else if(properties.showListColoredMixedColor) {
				this.getColorSchemeFromImage();
			} else if(properties.showListColoredBlurred) {
				this.light_bg = false;
				this.getColorSchemeFromImage();
			} else {
				if(properties.darklayout) this.light_bg = false;
				else this.light_bg = true;
				this.colorSchemeBack = fwListPlainBg();
				this.setColors();
			}

			time = brw.groups[this.idx].length;

			if(time>0) this.length = brw.FormatTime(time);
			else this.length = EOLE_LIVE_TEXT;

			this.getHeaderInfos(false);
		}
		this.hscr_width = this.w - 65 - (this.hscr_btn_w*2);
		this.hscr_step_width = this.hscr_width / this.totalCols;
		this.hscr_cursor_width = this.hscr_step_width * this.totalColsVis + 41;
		this.hscr_cursor_pos = this.columnsOffset * this.hscr_step_width;
    }
	this.CheckIfPlaying = function() {
		if(this.idx<0) this.isPlaying = false;

		else {
			for(var i = 0; i < this.totaltracks; i++) {
				if(fb.IsPlaying && fb.GetNowPlaying()!=null && this.pl[i].Compare(fb.GetNowPlaying())) {
					this.isPlaying = true;
					brw.groups[this.idx].isPlaying = true;
				}
			}
		}
	}
	this.haveSelectedRows = function() {
		for(var i = 0; i < this.rows_.length; i++) {
			if(this.rows_[i].isSelected){
				return true
			}
		}
		return false;
	}
	this.getFirstSelectedRow = function() {
		for(var i = 0; i < this.rows_.length; i++) {
			if(this.rows_[i].isSelected){
				return this.rows_[i];
			}
		}
		return this.rows_[0];
	}
	this.selectAll = function() {
		var listIndex = [];
		var IndexStart=brw.groups[this.idx].trackIndex;
		var IndexEnd=IndexStart+brw.groups[this.idx].pl.Count-1;
		for (var i = IndexStart; i <= IndexEnd; i++) {
			listIndex.push(i);
		}
		for(var i = 0; i < this.rows_.length; i++) {
			this.rows_[i].isSelected = true;
		}
		plman.SetPlaylistSelection(brw.getSourcePlaylist(), listIndex, true);
	}
	this.clearSelection = function() {
		plman.ClearPlaylistSelection(brw.getSourcePlaylist());
		changed = false;
		for(var i = 0; i < this.rows_.length; i++) {
			if(this.rows_[i].isSelected){
				this.rows_[i].isSelected = false;
				changed = true;
			}
		}
		return changed;
	}
	this.resetSelection = function() {
		for(var i = 0; i < this.rows_.length; i++) {
			this.rows_[i].isSelected = false;
		}
	}
	this.removeSelectedItems = function() {
		for(var i = this.rows_.length; i--;) {
			if(this.rows_[i].isSelected){
				this.rows_.splice(i, 1);
			}
		}
	}
	this.setMarginRight = function(){
		if(properties.showlistShowCover>0 && !(properties.showlistShowCover==1 && properties.right_panel_follow_cursor && trackinfoslib_state.isActive() && nowplayinglib_state.isActive())){
			this.MarginRight = this.MarginRightFromCover + this.CoverSize;
		} else {
			this.MarginRight = this.MarginRightStandard;
		}
		if((brw.w - this.MarginLeft - this.MarginRight)>properties.showlistWidthMax){
			this.MarginRight -= properties.showlistWidthMax - (brw.w - this.MarginLeft - this.MarginRight)
		}
	}
	this.saveCurrent = function(){
		this.saved_idx = this.idx;
		this.saved_columnsOffset = this.columnsOffset;
		this.saved_rowIdx = this.rowIdx;
	}
	this.restore = function(){
		this.idx = this.saved_idx;
		this.columnsOffset = this.saved_columnsOffset;
		this.rowIdx = this.saved_rowIdx;
		this.refresh();
	}
	this.refresh = function(){
		this.on_init();
		if(this.idx>=0){
			playlist = brw.groups[this.idx].pl;
			this.calcHeight(playlist, this.idx,this.columnsOffset);
			this.reset(this.idx, this.rowIdx);
		}
	}
	this.refreshRows = function(){
		for(var i = this.rows_.length; i--;) {
			this.rows_[i].refresh();
		}
	}
	this.setFilteredPlaylist = function(){
		var playlist = new FbMetadbHandleList();
		for(var i = 0; i < brw.groups[brw.groups_draw[this.drawn_idx]].filtered_tr.length; i++) {
			playlist.Add(this.pl[brw.groups[brw.groups_draw[this.drawn_idx]].filtered_tr[i]]);
		}
		this.pl = playlist;
	}
    this.calcHeight = function(playlist, drawn_idx, columnsOffset, update_tracks, send_albums_info) {
		columnsOffset = typeof columnsOffset !== 'undefined' ? columnsOffset : 0;
		update_tracks = typeof update_tracks !== 'undefined' ? update_tracks : true;
		send_albums_info = typeof send_albums_info !== 'undefined' ? send_albums_info : true;

		if(update_tracks){
			var playlist = brw.groups[brw.groups_draw[drawn_idx]].pl;
			this.drawn_idx = drawn_idx;

			this.pl = playlist;
			if(properties.filterBox_filter_tracks && g_filterbox.isActive) this.setFilteredPlaylist();

			this.album_info_sent = !send_albums_info;
		}

		if(properties.showlistShowCover>0 && properties.CoverGridNoText && !(properties.showlistShowCover==1 && properties.right_panel_follow_cursor && trackinfoslib_state.isActive() && nowplayinglib_state.isActive())){
			this.heightMin = properties.showlistheightMinCoverGrid;
		} else if(properties.showlistShowCover>0 && !(properties.showlistShowCover==1 && properties.right_panel_follow_cursor && trackinfoslib_state.isActive() && nowplayinglib_state.isActive())){
			this.heightMin = properties.showlistheightMinCover;
		} else {
			this.heightMin = properties.showlistheightMin;
		}

		this.CoverSize = properties.showlistCoverMaxSize;
		var totalColsVisMax_old = this.totalColsVisMax;
		this.totalColsVisMax=1;
		var decrement_count = 1;
		while(this.CoverSize > properties.showlistCoverMinSize && this.totalColsVisMax==1){
			this.setMarginRight();
			this.totalColsVisMax = Math.floor((brw.w - this.MarginLeft - this.MarginRight) / this.columnWidthMin);
			if(this.totalColsVisMax > 2) this.totalColsVisMax = 2;
			else if(this.totalColsVisMax < 1) this.totalColsVisMax = 1;
			this.CoverSize -= decrement_count;
			decrement_count++;
		}
		if(properties.showlistScrollbar)
			this.heightMax = window.Height-brw.rowHeight-100;
		else
			this.heightMax = 100000;

		if(this.heightMin>this.heightMax) this.heightMax=this.heightMin;
		if(this.totalColsVisMax > properties.showlistMaxColumns && properties.showlistMaxColumns>0) this.totalColsVisMax = properties.showlistMaxColumns;

		if(properties.showlistOneColumn)	
			this.totalColsVisMax = 1;

		if(update_tracks){
			this.isPlaying = false;
			this.totaltracks = this.pl.Count;
			this.odd_tracks_count = this.totaltracks%2==1;
			this.rows_.splice(0, this.rows_.length);
			this.totalHeight = 0;
			var playing_track = fb.GetNowPlaying();
			for(var i = 0; i < this.totaltracks; i++) {
				this.rows_.push(new oRow(this.pl[i],i));
				this.totalHeight += this.textHeight;
				if(!this.isPlaying && playing_track!=null && this.pl[i].Compare(playing_track)) {
					this.isPlaying = true;
					brw.groups[brw.groups_draw[drawn_idx]].isPlaying = true;
					brw.isPlayingIdx = brw.groups_draw[drawn_idx];
				}
			}
			if(this.odd_tracks_count && this.totalColsVisMax>1)
				this.totalHeight += this.textHeight;
		} else {
			if(this.odd_tracks_count && this.totalColsVisMax>1 && totalColsVisMax_old<=1)
				this.totalHeight += this.textHeight;
			else if(!(this.odd_tracks_count && this.totalColsVisMax>1) && (this.odd_tracks_count && totalColsVisMax_old>1))
				this.totalHeight -= this.textHeight;
		}

        var a = Math.ceil(this.totalHeight / this.totalColsVisMax);
		if(this.odd_tracks_count) {a+=this.textHeight;}
        switch(true) {
        case (this.totalHeight < this.heightMin - this.margins_plus_paddings):
            this.h = this.heightMin;
            this.totalColsVis = 1;
            this.totalCols = 1;
            break;
        case (a <= this.heightMin - this.margins_plus_paddings):
            this.h = this.heightMin;
            this.totalColsVis = this.totalColsVisMax;
            this.totalCols = this.totalColsVisMax;
            break;
        default:
			var heightMax = this.heightMax - this.margins_plus_paddings
            if(a > heightMax)
				while(a>heightMax) a-=this.textHeight;
            this.h = a + this.margins_plus_paddings - (this.odd_tracks_count?this.textHeight:0);
            this.totalColsVis = this.totalColsVisMax;
            this.totalCols = Math.ceil(this.totalHeight / a);
        }

		if(this.CoverSize>this.h-this.marginCover-10) this.CoverSize=this.h-(properties.CoverGridNoText?0:this.marginCover)-10;
		this.coverRealSize = this.CoverSize-2*this.marginCover;
		this.setMarginRight();

		if(this.totalColsVis==0) this.totalColsVis=1;
		if(properties.showlistMaxColumns<this.totalColsVis && properties.showlistMaxColumns>0) this.totalColsVis=properties.showlistMaxColumns;
        this.columnWidth = Math.floor(brw.w - this.MarginLeft - this.MarginRight) / this.totalColsVis;

		this.setColumns(columnsOffset);
    }

    this.setColumns = function(columnsOffset) {
        this.columnsOffset = columnsOffset;
        this.columns.splice(0, this.columns.length);
        this.totaltracks = this.rows_.length;

		var h_max = this.h - this.margins_plus_paddings;

        if(this.totalHeight > h_max) {
            var a = Math.ceil((this.totalHeight + 23) / this.totalColsVisMax) + 8;
        } else {
            var a = h_max;
        }

        var colHeight = 0;
        var k = 0;

        for(var i = 0; i < this.totaltracks; i++) {
            if(i == 0) this.columns.push(new oColumn());
            colHeight += this.textHeight;
            if(colHeight <= h_max && colHeight <= a && Math.ceil(this.totaltracks/this.totalColsVis)>this.columns[k].rows.length) {
                this.columns[k].rows.push((this.rows_[i]));
            } else {
                this.columns.push(new oColumn());
                k++;
                this.columns[k].rows.push((this.rows_[i]));
				this.columns[k].rows[this.columns[k].rows.length-1].isFirstRow = true;
                colHeight = this.textHeight;
            }
        }
        this.totalCols = this.columns.length;
		if(this.totalCols>this.totalColsVis) {
			this.h += this.hscr_height;
		}
    }
	this.isHover_hscrollbar = function(x,y){
		if(!this.hscr_visible) {
			this.scrollbar_hover = false;
			this.scrollbar_cursor_hover = false;
			return false;
		}
		this.scrollbar_hover = (y > this.hscr_y && y < this.hscr_y + this.hscr_height && x > this.x+this.prev_bt.w && x < this.x+this.w-this.next_bt.w);
		this.scrollbar_cursor_hover = (this.scrollbar_hover && x > this.hscr_x && x < this.hscr_x+this.hscr_cursor_width);
		return this.scrollbar_hover;
	}
	this.setColumnsOffset = function(offset_value){
		this.columnsOffset = offset_value;
		this.hscr_cursor_pos = this.columnsOffset * this.hscr_step_width;
	}
    this.draw = function(gr) {

		if(this.idx < 0) return;
		if(!isImage(this.showlist_img)){
			this.setCover();
		}
		if((properties.showListColoredMixedColor || properties.showListColoredOneColor || properties.showListColoredBlurred) && !this.getColorSchemeFromImageDone){
			this.getColorSchemeFromImage();
		}
        if(this.delta > 0) {
            this.y = Math.round(eval(this.parentPanelName+".y") + ((this.rowIdx + 1) * eval(this.parentPanelName+".rowHeight")) + eval(this.parentPanelName+".marginTop") - scroll_);
            if(this.y > 0 - (eval(this.parentPanelName+".h") + this.h) && this.y < eval(this.parentPanelName+".y") + eval(this.parentPanelName+".h")) {

				var slh = Math.floor(this.delta_ < (this.marginTop+this.marginBot) ? 0 : this.delta_ - (this.marginTop+this.marginBot));

				var bgX = this.x, bgY = this.y + this.marginTop, bgW = this.w + g_scrollbar.w, bgH = slh + 1;
				if(properties.showListColoredBlurred) {
					if(!this.paintBlurBg(gr, bgX, bgY, bgW, bgH))
						gr.FillSolidRect(bgX, bgY, bgW, bgH, this.colorSchemeBack);
					gr.FillSolidRect(bgX, bgY, bgW, bgH, this.colorSchemeMask);
				}
				else if(properties.showListColoredMixedColor) {
					if(this.paintBlurBg(gr, bgX, bgY, bgW, bgH))
						gr.FillSolidRect(bgX, bgY, bgW, bgH, this.colorSchemeOverlay);
					else gr.FillSolidRect(bgX, bgY, bgW, bgH, this.colorSchemeBack);
				}
				else gr.FillSolidRect(bgX, bgY, bgW, bgH, this.color_showlist_arrow);

                if(slh > 0) {
                    var arrowItemIdx = (this.drawn_idx % brw.totalColumns) + 1;
                    var arrow_x = brw.marginLR + (arrowItemIdx * brw.thumbnailWidth) - Math.round((brw.thumbnailWidth) / 2) - 13;
                    var arrow_y = this.y - 4;
                    var arrow_offsetY = Math.floor((this.delta_ / (this.delta*brw.rowHeight)) * 19);
                    if(arrow_offsetY > 16) arrow_offsetY = 17;
                    gr.DrawImage(this.showListArrow, arrow_x, arrow_y + (9 - arrow_offsetY)+this.marginTop, 27, arrow_offsetY, 0, 0, 27, 17, 0, 255);

					gr.FillSolidRect(this.x, this.y+this.marginTop, arrow_x-this.x+2, 1, this.border_color);
					gr.FillSolidRect(this.x+arrow_x-this.x+24, this.y+this.marginTop, this.w-arrow_x-25, 1, this.border_color);

					if(slh > this.paddingBot*2 && this.totalCols > this.totalColsVis) {
						this.hscr_visible = true;

						this.hscr_y = this.y + this.marginTop + slh - this.hscr_height;
						this.hscr_x = this.x+12+(this.prev_bt.w)+this.hscr_cursor_pos;

						if(this.scrollbar_cursor_hover) var vpadding = this.hscr_vpadding_hover;
						else var vpadding = this.hscr_vpadding;

						if(this.drag_showlist_hscrollbar) {
							var vpadding = this.hscr_vpadding_hover;
							this.drag_Offset = this.drag_x - this.drag_start_x;
							if(this.hscr_x+this.drag_Offset<this.x+12+this.prev_bt.w) this.drag_Offset = this.x+12+this.prev_bt.w-this.hscr_x;
							else if(this.hscr_x+this.drag_Offset+this.hscr_cursor_width>this.x+this.hscr_width+this.prev_bt.w+52) this.drag_Offset = this.x+this.hscr_width+this.prev_bt.w+52-this.hscr_x-this.hscr_cursor_width;
						} else this.drag_Offset = 0

						gr.FillSolidRect(this.x, this.hscr_y +this.hscr_height, this.w, 1, this.border_color);

						var hscr_col = colors.scrollbar_normal_cursor || this.scrollbar_cursor_color;
						if(this.drag_showlist_hscrollbar) hscr_col = colors.scrollbar_down_cursor || colors.scrollbar_hover_cursor || hscr_col;
						else if(this.scrollbar_cursor_hover) hscr_col = colors.scrollbar_hover_cursor || hscr_col;
						gr.FillSolidRect(this.hscr_x+this.drag_Offset, this.hscr_y+vpadding, this.hscr_cursor_width, this.hscr_height-vpadding*2, hscr_col);

						gr.FillSolidRect(this.x+this.prev_bt.w-1, this.hscr_y, 1, this.hscr_height+1, this.scrollbar_border_color);
						gr.FillSolidRect(this.x+50+(this.prev_bt.w+15) + this.hscr_width, this.hscr_y, 1, this.hscr_height+1, this.scrollbar_border_color);
						gr.FillGradRect(this.x, this.hscr_y-1, this.w, 1, 0, this.scrollbar_border_color, this.scrollbar_border_color, 1.0);
						this.prev_bt.draw(gr, this.x, this.hscr_y-1, this.columnsOffset > 0 ? 255 : 55);
						this.next_bt.draw(gr, this.x+50+(this.prev_bt.w+15) + this.hscr_width, this.hscr_y-1, this.columnsOffset < this.totalCols - this.totalColsVis ? 255 : 55);
					} else {
						gr.FillSolidRect(this.x, this.y+this.marginTop+slh, this.w, 1, this.border_color);
					}
                }

                var tx = this.x + 17 + this.MarginLeft;
                var ty = this.y + this.paddingTop - eoleFontPx(g_fsize)*3;
                if(ty < this.y + slh) {
                    this.text_w = Math.floor(brw.w - this.MarginLeft - this.MarginRight) + 5;

					rowWidth = (this.totalColsVis == 1) ? this.columnWidth + 10 : this.columnWidth;
					rightfix = 0;
					if(this.totalCols==1){
						if(rowWidth<properties.showlistRowWidthMin) {
							rowWidth=properties.showlistRowWidthMin;
							if(rowWidth>=this.text_w) rowWidth=this.text_w+3;
						}
						if(rowWidth>properties.showlistRowWidthMax){
							rightfix = rowWidth - properties.showlistRowWidthMax;
							this.text_w = this.text_w - (rightfix)
							rowWidth=properties.showlistRowWidthMax;

						}
					}
					var item_height = 5+eoleFontPx(g_fsize);
					var genreText = this.genre.replace(/\s+/g, " ");
					if(this.genreTextLength==0) this.genreTextLength = gr.CalcTextWidth(genreText,g_font.normal);
					if(this.timeTextLength==0) this.timeTextLength = gr.CalcTextWidth(this.length+',  '+this.total_tracks,g_font.normal);

					if (this.links.album.state == ButtonStates.hover) {
						var first_row_color = this.colorSchemeTextFaded;
						var first_row_font = g_font.plus3;
					} else {
						var first_row_color = this.colorSchemeText;
						var first_row_font = g_font.plus3;
					}

					if (this.links.artist.state == ButtonStates.hover) {
						var second_row_color = this.colorSchemeText;
						var second_row_font = g_font.plus2;
					} else {
						var second_row_color = this.colorSchemeTextFaded;
						var second_row_font = g_font.plus2;
					}

					if (this.links.genre.state == ButtonStates.hover) {
						var genre_color = this.colorSchemeText;
						var genre_font = g_font.normal;
					} else {
						var genre_color = this.colorSchemeTextFaded;
						var genre_font = g_font.normal;
					}

						gr.DrawText(this.firstRow, first_row_font, first_row_color, tx+4, ty, this.w - this.MarginRight - 40 - this.timeTextLength, item_height, DT_LEFT | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						gr.DrawText(this.secondRow, second_row_font, second_row_color, tx+4, ty + 8+eoleFontPx(g_fsize), this.w - this.MarginRight - 25 - this.genreTextLength, item_height, DT_LEFT | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
							gr.DrawText(this.length+',  '+this.total_tracks, g_font.normal, this.colorSchemeTextFaded, (brw.groups_draw.length>1) ? tx-32 : tx-13, ty-2, this.text_w, item_height, DT_RIGHT | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
							gr.DrawText(genreText, genre_font, genre_color, tx-13, ty + item_height +1, this.text_w, item_height, DT_RIGHT | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
							if(slh > this.paddingBot*2 && brw.groups_draw.length>1) {
								this.close_bt.draw(gr, this.x+this.w-this.MarginRight-4-rightfix, ty +16-this.close_bt.img[0].Height, 255);
							}						
						if(typeof this.firstRowLength == 'undefined') this.firstRowLength = gr.CalcTextWidth(this.firstRow,g_font.plus3);
						if(typeof this.secondRowLength == 'undefined') this.secondRowLength = gr.CalcTextWidth(this.secondRow,g_font.plus2);

						if(properties.TFgrouping==""){
							this.links.album.setPosition( tx+4, ty,this.firstRowLength,item_height);
							this.links.artist.setPosition( tx+4, ty + 8+eoleFontPx(g_fsize),this.secondRowLength,item_height);
							this.links.genre.setPosition( tx-13+this.text_w-this.genreTextLength, ty + item_height,this.genreTextLength,item_height);
						} else {
							this.links.album.changeState(ButtonStates.hide);
							this.links.artist.changeState(ButtonStates.hide);
							this.links.genre.setPosition( tx-13+this.text_w-this.genreTextLength, ty + item_height,this.genreTextLength,item_height);
						}

						this.TopInfoY = ty;
						this.TopInfoHeight = 18+eoleFontPx(g_fsize)*3;

						this.showToolTip = (this.firstRowLength > (this.w - this.MarginRight - 40 - this.timeTextLength) || this.secondRowLength > (this.w - this.MarginRight - 40 - this.timeTextLength))
				}

				if(properties.showlistShowCover>0 && !(properties.showlistShowCover==1 && properties.right_panel_follow_cursor && trackinfoslib_state.isActive() && nowplayinglib_state.isActive()) && this.idx > -1 && isImage(this.showlist_img) && (this.h-this.delta_)<40){
					this.cover_x = this.x+this.w-this.CoverSize+this.marginCover;
					this.cover_y = this.y+this.marginTop+this.marginCover;
					if(properties.showCoverShadow && properties.CoverShadowOpacity>0) {
						if(!this.cover_shadow || this.cover_shadow==null) this.cover_shadow = createCoverShadowStack(this.coverRealSize, this.coverRealSize, colors.cover_shadow,10);
						gr.DrawImage(this.cover_shadow, this.cover_x-8, this.cover_y-8, this.coverRealSize+20, this.coverRealSize+20, 0, 0, this.cover_shadow.Width, this.cover_shadow.Height);
					}
					var sImg = this.getShowlistDrawImg();
					if(isImage(sImg))
						gr.DrawImage(sImg, this.cover_x, this.cover_y, this.coverRealSize, this.coverRealSize, 0, 0, sImg.Width, sImg.Height);
					else
						gr.DrawImage(this.showlist_img, this.cover_x, this.cover_y, this.coverRealSize, this.coverRealSize, 0, 0, this.showlist_img.Width, this.showlist_img.Height);
					if(this.isHoverCover){
						gr.FillSolidRect(this.cover_x, this.cover_y, this.coverRealSize, this.coverRealSize, colors.overlay_on_hover);
						this.play_bt.draw(gr, this.cover_x+ Math.round(this.coverRealSize/2)-35, this.cover_y+ Math.round(this.coverRealSize/2)-35, 255, this.getCoverGlyphColor());
					}
				} else this.cover_x = -1;

                if(this.idx > -1) {
                    var k = 0;
                    var cx = 0, cy = this.y + this.paddingTop + 11+5;

                    for(var c = this.columnsOffset; c < this.columnsOffset + this.totalColsVis; c++) {
                        if(this.columns[c]) {
                            cx = this.MarginLeft + (k*this.columnWidth) + (k*10);
                            for(var r = 0; r < this.columns[c].rows.length; r++) {
                                if(cy < this.y + slh) {
                                    this.columns[c].rows[r].draw(gr, Math.floor(cx), cy, rowWidth);
                                }
                                cy += this.columns[c].rows[r].h;
                            }
                            k++;
                            cy = this.y + this.paddingTop + 11+5;
                        }
                    }
                }
            }
        } else {
            this.y = -1;
        }
    }
}

oHeaderBar = function(name) {
	this.mainTxt="";
	this.timeTxt="";
	this.itemsTxt="";
	this.rightpadding=140;
	this.MarginLeft=23;
	this.MarginRight=28;
	this.padding_top = 9;
	this.btn_left_margin = 25;
	this.white_space = 4;
	this.RightTextLength = 0;
	this.mainTxtLength = 0;
	this.mainTxtX = 0;
	this.mainTxtSpace = 0;
	this.showToolTip = false;
	this.h = 0;
	this.tooltipActivated = false;
	this.setSize = function(x, y, w, h) {
		this.x=x;
		this.y=y;
		this.w = ww;
		var hideBtnH = brw.headerBarHeight-(properties.CoverGridNoText?0:this.white_space);
		this.h = hideBtnH;
		if(!this.hide_filters_bt || this._hide_img_h !== Math.max(1, hideBtnH)) {
			this.setHideButton();
			this._hide_img_h = this.h;
		}
	}
    this.setHideButton = function () {
        this.hscr_btn_w = 18;
        this.h = Math.max(1,this.h);
        var hideSpec = { glyph: 0xE76C, size: 16, Width: eoleGlyphPx(18), Height: this.h };
        if(typeof(this.hide_filters_bt) == "undefined") {
            this.hide_filters_bt = new button(hideSpec, hideSpec, hideSpec,"hide_filters", "显示左侧菜单");
        } else {
            this.hide_filters_bt.update(hideSpec, hideSpec, hideSpec);
        }
    }
    this.setRightListButton = function () {
        var active = false;
        try { active = nowplayinglib_state.isActive(); } catch(eRL) { active = false; }
        var glyph = active ? 0xE76C : 0xE76B;
        var tip = active ? "隐藏右侧播放列表" : "显示右侧播放列表";
        var rlSize = eoleGlyphPx(23);
        var spec = { glyph: glyph, size: 18, Width: rlSize, Height: rlSize };
        if(typeof(this.RightListButton) == "undefined") {
            this.RightListButton = new button(spec, spec, spec, "rightlist", tip);
            this.RightListButton._rl_glyph = glyph;
            this.RightListButton._rl_size = rlSize;
        } else {
            if(this.RightListButton._rl_glyph !== glyph || this.RightListButton._rl_size !== rlSize) {
                this.RightListButton.update(spec, spec, spec);
                this.RightListButton._rl_glyph = glyph;
                this.RightListButton._rl_size = rlSize;
            }
            this.RightListButton.tooltip_text = tip;
        }
    }
    this.setButtons = function () {
		var gb;

        var fullLibSpec = { glyph: 0xE77C, size: 18, Width: eoleGlyphPx(23), Height: eoleGlyphPx(23) };
        if(typeof(this.FullLibraryButton) == "undefined") {
            this.FullLibraryButton = new button(fullLibSpec, fullLibSpec, fullLibSpec,"fulllibrary","显示整个媒体库");
        } else {
            this.FullLibraryButton.update(fullLibSpec, fullLibSpec, fullLibSpec);
        }

		var bis = eoleGlyphPx(23);
		var bik = bis / 23;
		function bipx(v) { return Math.max(1, Math.round(v * bik)); }

		this.grid_mode_off = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_off.GetGraphics();
			gb.SetSmoothingMode(0);
			var rect_x = bipx(7);
			var rect_y = bipx(7);
			gb.DrawRect(rect_x, rect_y, bipx(10), bipx(10), 1.0, colors.faded_txt);
		this.grid_mode_off.ReleaseGraphics(gb);

		this.grid_mode_off_hover = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_off_hover.GetGraphics();
			gb.SetSmoothingMode(0);
			var rect_x = bipx(7);
			var rect_y = bipx(7);
			gb.DrawRect(rect_x, rect_y, bipx(10), bipx(10), 1.0, colors.normal_txt);
		this.grid_mode_off_hover.ReleaseGraphics(gb);

		this.grid_mode_off_circle = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_off_circle.GetGraphics();
			gb.SetSmoothingMode(2);
			gb.DrawEllipse(bipx(6),bipx(6),bipx(11),bipx(11),1.0, colors.faded_txt);
		this.grid_mode_off_circle.ReleaseGraphics(gb);

		this.grid_mode_off_circle_hover = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_off_circle_hover.GetGraphics();
			gb.SetSmoothingMode(2);
			gb.DrawEllipse(bipx(6),bipx(6),bipx(11),bipx(11),1.0, colors.normal_txt);
		this.grid_mode_off_circle_hover.ReleaseGraphics(gb);

		this.grid_mode_rounded = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_rounded.GetGraphics();
			gb.SetSmoothingMode(2);
			gb.DrawRoundRect(bipx(6),bipx(6),bipx(11),bipx(11),bipx(3),bipx(3),1.0, colors.faded_txt);
		this.grid_mode_rounded.ReleaseGraphics(gb);

		this.grid_mode_rounded_hover = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_rounded_hover.GetGraphics();
			gb.SetSmoothingMode(2);
			gb.DrawRoundRect(bipx(6),bipx(6),bipx(11),bipx(11),bipx(3),bipx(3),1.0, colors.normal_txt);
		this.grid_mode_rounded_hover.ReleaseGraphics(gb);

		this.grid_mode_on = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_on.GetGraphics();
			gb.SetSmoothingMode(0);
			var rect_x = bipx(7);
			var rect_y = bipx(7);
			gb.DrawRect(rect_x, rect_y, bipx(3), bipx(3), 1.0, colors.faded_txt);
			gb.DrawRect(rect_x, rect_y+bipx(7), bipx(3), bipx(3), 1.0, colors.faded_txt);
			gb.DrawRect(rect_x+bipx(7), rect_y, bipx(3), bipx(3), 1.0, colors.faded_txt);
			gb.DrawRect(rect_x+bipx(7), rect_y+bipx(7), bipx(3), bipx(3), 1.0, colors.faded_txt);
		this.grid_mode_on.ReleaseGraphics(gb);

		this.grid_mode_on_hover = gdi.CreateImage(bis, bis);
		gb = this.grid_mode_on_hover.GetGraphics();
			gb.SetSmoothingMode(0);
			var rect_x = bipx(7);
			var rect_y = bipx(7);
			gb.DrawRect(rect_x, rect_y, bipx(3), bipx(3), 1.0, colors.normal_txt);
			gb.DrawRect(rect_x, rect_y+bipx(7), bipx(3), bipx(3), 1.0, colors.normal_txt);
			gb.DrawRect(rect_x+bipx(7), rect_y, bipx(3), bipx(3), 1.0, colors.normal_txt);
			gb.DrawRect(rect_x+bipx(7), rect_y+bipx(7), bipx(3), bipx(3), 1.0, colors.normal_txt);
		this.grid_mode_on_hover.ReleaseGraphics(gb);

		if(typeof(this.GridModeButton) == "undefined") {
			if(properties.CoverGridNoText)
				this.GridModeButton = new button(this.grid_mode_on, this.grid_mode_on_hover, this.grid_mode_on,"gridmode","显示模式");
			else if(properties.roundedMode)
				this.GridModeButton = new button(this.grid_mode_rounded, this.grid_mode_rounded_hover, this.grid_mode_rounded,"gridmode","显示模式");
			else if(properties.circleMode)
				this.GridModeButton = new button(this.grid_mode_off_circle, this.grid_mode_off_circle_hover, this.grid_mode_off_circle,"gridmode","显示模式");
			else
				this.GridModeButton = new button(this.grid_mode_off, this.grid_mode_off_hover, this.grid_mode_off,"gridmode","显示模式");
		} else {
			if(properties.CoverGridNoText){
				this.GridModeButton.img[0] = this.grid_mode_on;
				this.GridModeButton.img[1] = this.grid_mode_on_hover;
				this.GridModeButton.img[2] = this.grid_mode_on;
			} else if(properties.roundedMode){
				this.GridModeButton.img[0] = this.grid_mode_rounded;
				this.GridModeButton.img[1] = this.grid_mode_rounded_hover;
				this.GridModeButton.img[2] = this.grid_mode_rounded;
			} else if(properties.circleMode){
				this.GridModeButton.img[0] = this.grid_mode_off_circle;
				this.GridModeButton.img[1] = this.grid_mode_off_circle_hover;
				this.GridModeButton.img[2] = this.grid_mode_off_circle;
			} else {
				this.GridModeButton.img[0] = this.grid_mode_off;
				this.GridModeButton.img[1] = this.grid_mode_off_hover;
				this.GridModeButton.img[2] = this.grid_mode_off;
			}
		}

		this.settings_off = gdi.CreateImage(bis, bis);
		gb = this.settings_off.GetGraphics();
			gb.SetSmoothingMode(0);
			gb.FillSolidRect(bipx(11),bipx(6),bipx(2),bipx(2),colors.faded_txt);
			gb.FillSolidRect(bipx(11),bipx(11),bipx(2),bipx(2),colors.faded_txt);
			gb.FillSolidRect(bipx(11),bipx(16),bipx(2),bipx(2),colors.faded_txt);
		this.settings_off.ReleaseGraphics(gb);

		this.settings_hover = gdi.CreateImage(bis, bis);
		gb = this.settings_hover.GetGraphics();
			gb.SetSmoothingMode(0);
			gb.FillSolidRect(bipx(11),bipx(6),bipx(2),bipx(2),colors.normal_txt);
			gb.FillSolidRect(bipx(11),bipx(11),bipx(2),bipx(2),colors.normal_txt);
			gb.FillSolidRect(bipx(11),bipx(16),bipx(2),bipx(2),colors.normal_txt);
		this.settings_hover.ReleaseGraphics(gb);

		if(typeof(this.SettingsButton) == "undefined") {
			this.SettingsButton = new button(this.settings_off, this.settings_hover, this.settings_off,"settings_bt","设置...");
		} else {
			this.SettingsButton.img[0] = this.settings_off;
			this.SettingsButton.img[1] = this.settings_hover;
			this.SettingsButton.img[2] = this.settings_off;
		}

		if(this.GridModeButton){ this.GridModeButton.w = bis; this.GridModeButton.h = bis; }
		this.SettingsButton.w = bis; this.SettingsButton.h = bis;
		this.SettingsButton.y = this.padding_top-1;
    }
	this.setButtons();
    this.onColorsChanged = function () {
		this.setButtons();
		this.setHideButton();
	}
    this.draw = function(gr) {

		if(brw.playlistName != globalProperties.whole_library && !libraryfilter_state.isActive()) {
			this.FullLibraryButton.hide = false;
			if(properties.displayToggleBtns){
				this.hide_filters_bt.hide = false;
				this.hide_filters_bt.draw(gr, this.x, this.y, 255, null, eoleGlyphPx(16));
				this.btn_left_margin = 30;
				this.FullLibraryButton.draw(gr,this.MarginLeft+4,this.padding_top-2,255, null, eoleGlyphPx(18));
			}
			else {
				this.btn_left_margin = 24;
				this.FullLibraryButton.draw(gr,this.MarginLeft-3,this.padding_top-2,255, null, eoleGlyphPx(18));
			}
		} else if(!libraryfilter_state.isActive()) {
			if(properties.displayToggleBtns){
				this.hide_filters_bt.hide = false;
				this.hide_filters_bt.draw(gr, this.x, this.y, 255, null, eoleGlyphPx(16));
				this.btn_left_margin = 10;
			} else this.btn_left_margin = 4;
		} else {
			this.FullLibraryButton.hide = true;
			this.hide_filters_bt.hide = true;
			this.btn_left_margin = 4;
		}

		this.rightpadding=eoleGlyphPx(105);

		this.setRightListButton();
		var rlX = ww-eoleGlyphPx(47);
		this.SettingsButton.y = Math.round((this.h - this.SettingsButton.h) / 2); this.RightListButton.draw(gr, rlX, this.SettingsButton.y, 255, colors.faded_txt, eoleGlyphPx(18));

		this.SettingsButton.x = rlX - this.RightListButton.w - eoleGlyphPx(16);
		this.SettingsButton.draw(gr,this.SettingsButton.x,this.SettingsButton.y,255);

		var gridmode_width = this.RightListButton.w + eoleGlyphPx(16);
		if(properties.showGridModeButton){
			this.GridModeButton.draw(gr,this.SettingsButton.x-this.SettingsButton.w-eoleGlyphPx(16),this.SettingsButton.y,255);
			gridmode_width += this.SettingsButton.w+eoleGlyphPx(15);
		}

		if(properties.showCoverResizer) {
			brw.drawResizeButton(gr,ww-this.rightpadding-eoleGlyphPx(5)-this.MarginRight-gridmode_width,Math.round((this.h-brw.resize_bt.img[0].Height)/2));
			this.resize_bt_w = brw.resize_bt.w+eoleGlyphPx(34);
		} else this.resize_bt_w = 0;

		this.mainTxtX = this.MarginLeft+this.btn_left_margin;

		if(this.RightTextLength<0) {
			this.RightTextLength = gr.CalcTextWidth(this.itemsTxt+this.timeTxt,g_font.min2);
			if(brw.showFilterBox) g_filterbox.setSize(ww-this.resize_bt_w-this.rightpadding-this.RightTextLength-this.MarginRight-this.mainTxtX+eoleGlyphPx(20), cFilterBox.h, eoleFontPx(g_fsize)+2);
		}

		if(!brw.showFilterBox) {
			this.mainTxtX = this.MarginLeft+this.btn_left_margin;
			this.mainTxtSpace = ww-this.resize_bt_w-this.rightpadding-this.RightTextLength-this.MarginRight-this.mainTxtX;
			if(this.mainTxtLength<0){
				this.mainTxtLength = gr.CalcTextWidth(this.mainTxt,g_font.plus2);
			}
			this.showToolTip = (this.mainTxtLength > this.mainTxtSpace);
			gr.DrawText(this.mainTxt, g_font.plus2, colors.normal_txt, this.mainTxtX, 1, this.mainTxtSpace, this.h-2, DT_VCENTER | DT_END_ELLIPSIS | DT_CALCRECT | DT_NOPREFIX);
		}
		if(covers_loading_progress<101 && properties.show_covers_progress)
			gr.DrawText("封面加载进度："+covers_loading_progress+"%", g_font.min1, colors.faded_txt, this.mainTxtX, 0, ww+eoleGlyphPx(60)-this.resize_bt_w-this.rightpadding-this.MarginRight-this.mainTxtX-gridmode_width, this.h, DT_VCENTER | DT_RIGHT | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
		else
			gr.DrawText(this.timeTxt+this.itemsTxt, g_font.min1, colors.faded_txt, this.mainTxtX, 0, ww+eoleGlyphPx(60)-this.resize_bt_w-this.rightpadding-this.MarginRight-this.mainTxtX-gridmode_width, this.h, DT_VCENTER | DT_RIGHT | DT_END_ELLIPSIS | DT_CALCRECT | DT_NOPREFIX);
	}
	this.isHover_Settings = function(x,y){
		if(x>this.MarginLeft-7 && x<this.MarginLeft+23 && y>this.padding_top && y<this.padding_top+23) return true;
		return false;
	}
	this.setDisplayedInfo = function() {
		this.timeTxt="";
		var time_total = 0;
		if(brw.finishLoading) {
			if(brw.playlistItemCount) {
				if(g_filterbox.isActive) {
					this.itemsTxt=((properties.showTotalTime)?',  ':'')+g_filterbox.filtered_tracks_count+'首歌'+((g_filterbox.filtered_tracks_count>1)?"":"")+',  '+brw.groups_draw.length+'张专辑'+((brw.groups_draw.length>1)?"":"");
					time_total = g_filterbox.filtered_tracks_time;
				} else {
					this.itemsTxt=((properties.showTotalTime)?',  ':'')+brw.playlistItemCount+'首歌'+((brw.playlistItemCount>1)?"":"")+',  '+brw.groups_draw.length+'张专辑'+((brw.groups_draw.length>1)?"":"");
					time_total = brw.totalTime;
				}

				if(!properties.showTotalTime) this.timeTxt = '';
				else if(brw.totalTime>0) this.timeTxt = brw.FormatTime(time_total);
				else this.timeTxt = EOLE_LIVE_TEXT;					

				if(brw.playlistName==globalProperties.whole_library){
					this.mainTxt=globalProperties.whole_library;
				} else if(brw.playlistName!=globalProperties.selection_playlist && brw.playlistName!=globalProperties.playing_playlist){
					this.mainTxt='Playlist : '+brw.playlistName;
				} else if(brw.albumName!="" && brw.albumName!="?") {
					if(brw.date!="" && brw.date!="?") var albumName = brw.albumName + ' (' + brw.date + ')';
					else var albumName = brw.albumName
					if(brw.artistName!="") this.mainTxt = albumName+' - '+brw.artistName;
					else this.mainTxt = albumName;
				} else if(brw.artistName!="" && brw.artistName!="?") {
					this.mainTxt=brw.artistName;
				} else if(brw.genreName!="" && brw.artistName!="?") {
					this.mainTxt=brw.genreName;
				} else if(brw.playlistName==globalProperties.selection_playlist || brw.playlistName==globalProperties.playing_playlist){
					if(brw.date!="" && brw.date!="?") {
						this.mainTxt='Date : '+brw.date;
					} else this.mainTxt='综合选择';
				}
				else {
					this.mainTxt='Playlist : '+brw.playlistName;
				}
			} else if(brw.playlistName==globalProperties.selection_playlist || brw.playlistName==globalProperties.playing_playlist) {
				this.mainTxt=''+brw.playlistName;
				this.itemsTxt='未选择';
			} else {
				this.mainTxt='播放列表: '+brw.playlistName;
				this.itemsTxt='空播放列表';
			}
			if(brw.SourcePlaylistIdx==plman.PlayingPlaylist) this.mainTxt+= ' (正在播放)';
		} else {
				this.mainTxt='加载中...';
				this.itemsTxt='';
		}
		g_filterbox.inputbox.empty_text = ''+this.mainTxt+'';
		this.RightTextLength = -1;
		this.mainTxtLength = -1;
		update_headerbar = false;
	}
    this.on_mouse = function(event, x, y) {
        this.ishover = (x >= this.x && x <= this.x + this.w && y >= this.y && y <= this.y + this.h);
        this.ishoverMainText = this.ishover && (x >= this.mainTxtX && x <= this.mainTxtX+this.mainTxtSpace);
        switch(event) {
            case "lbtn_up":
				if((!this.SettingsButton.hide) && this.SettingsButton.state == ButtonStates.hover) {
					if(!g_avoid_settings_button){
						this.SettingsButton.state = ButtonStates.normal;
						window.RepaintRect(this.x,this.y,this.w,this.h);
						this.draw_header_menu(this.SettingsButton.x+30, this.SettingsButton.y+25,true);
					}
				}
				if(!this.FullLibraryButton.hide && this.FullLibraryButton.state == ButtonStates.hover) {
					window.RepaintRect(this.x,this.y,this.w,this.h);
					g_history.fullLibrary();
					fw_notify("history_previous",true);
				}
				if(properties.showGridModeButton && this.GridModeButton.state == ButtonStates.hover) {
					brw.switch_display_mode();
				}
				if(!this.RightListButton.hide && this.RightListButton.checkstate("hover", x, y)){
					this.RightListButton.checkstate("up", -1, -1);
					this.RightListButton.checkstate("leave", -1, -1);
					nowplayinglib_state.toggleValue();
					if(nowplayinglib_state.isActive()){
						g_resizing.resizing_right = true;
						properties.showInLibrary = properties.showInLibrary_RightPlaylistOn;
					} else {
						g_resizing.resizing_right = false;
						properties.showInLibrary = properties.showInLibrary_RightPlaylistOff;
					}
					brw.calculateSourcePlaylist();
					window.Repaint();
				}
				if(!this.hide_filters_bt.hide && this.hide_filters_bt.checkstate("hover", x, y)){
					this.hide_filters_bt.checkstate("up", -1, -1);
					this.hide_filters_bt.checkstate("leave", -1, -1);
					libraryfilter_state.toggleValue();
					g_resizing.resizing_left = libraryfilter_state.isActive();
				}
                break;
            case "lbtn_dblclk":
				if((brw.playlistName != globalProperties.whole_library && !libraryfilter_state.isActive())  && this.FullLibraryButton.state == ButtonStates.hover) {
					g_history.fullLibrary();
					g_history.reset();
					fw_notify("history_previous",true);
				}
                break;
            case "move":
				if(typeof(this.SettingsButton) !== "undefined") this.SettingsButton.checkstate("move", x, y);
				if(typeof(this.FullLibraryButton) !== "undefined" && !this.FullLibraryButton.hide) this.FullLibraryButton.checkstate("move", x, y);
				if(typeof(this.GridModeButton) !== "undefined" && properties.showGridModeButton) this.GridModeButton.checkstate("move", x, y);
				if(typeof(this.hide_filters_bt) !== "undefined" && !this.hide_filters_bt.hide) this.hide_filters_bt.checkstate("move", x, y); if(typeof(this.RightListButton) !== "undefined" && !this.RightListButton.hide) this.RightListButton.checkstate("move", x, y);
				if(properties.showToolTip && this.showToolTip && this.ishoverMainText && !(g_dragA || g_dragR || g_scrollbar.cursorDrag)){
					new_tooltip_text=this.mainTxt;
					g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay);
					this.tooltipActivated = true;
				} else if(this.tooltipActivated) {
					g_tooltip.Deactivate();
					this.tooltipActivated = false;
				}
                break;
            case "rbtn_up":
				this.draw_header_menu(x, y,false);
                break;
            case "leave":
				if(typeof(this.SettingsButton) !== "undefined") this.SettingsButton.checkstate("move", x, y);
				if(typeof(this.FullLibraryButton) !== "undefined" && !this.FullLibraryButton.hide) this.FullLibraryButton.checkstate("move", x, y);
				if(typeof(this.GridModeButton) !== "undefined" && properties.showGridModeButton) this.GridModeButton.checkstate("move", x, y);
				if(typeof(this.hide_filters_bt) !== "undefined" && !this.hide_filters_bt.hide) this.hide_filters_bt.checkstate("move", x, y); if(typeof(this.RightListButton) !== "undefined" && !this.RightListButton.hide) this.RightListButton.checkstate("move", x, y);
                break;
        }
    }
	this.append_sort_menu = function(basemenu,actions){
			var SortMenu = window.CreatePopupMenu();
			SortMenu.AppendTo(basemenu, MF_STRING, "排序依据");

			SortMenu.AppendMenuItem(MF_STRING, 2999, "不排序（播放顺序）");
			SortMenu.AppendMenuItem(MF_STRING, 3000, "艺术家 / 专辑 / 音轨号");
			SortMenu.AppendMenuItem(MF_STRING, 3001, "标题");
			SortMenu.AppendMenuItem(MF_STRING, 3002, "音轨号");
			SortMenu.AppendMenuItem(MF_STRING, 3003, "日期");
			SortMenu.AppendMenuItem(MF_STRING, 3004, "添加到媒体库的日期（最新优先）");
			SortMenu.AppendMenuItem(MF_STRING, 3005, "曲目评级");			
			SortMenu.AppendMenuItem(MF_STRING, 3006, "自定义标题格式...");

			checked_item=0;
			switch (true) {
				case (brw.currentSorting.indexOf(sort_by_album_artist) > -1):
					checked_item=3000
					break;
				case (brw.currentSorting.indexOf(sort_by_title) > -1):
					checked_item=3001
					break;
				case (brw.currentSorting.indexOf(sort_by_tracknumber) > -1):
					checked_item=3002
					break;
				case (brw.currentSorting.indexOf(sort_by_date) > -1):
					checked_item=3003
					break;
				case (brw.currentSorting.indexOf(sort_by_date_added) > -1):
					checked_item=3004
					break;
				case (brw.currentSorting.indexOf(sort_by_rating) > -1):
					checked_item=3005
					break;					
				case (brw.currentSorting=="" || !brw.currently_sorted):
					checked_item=2999
					break;
				default:
					checked_item=3006
					break;
			}
			SortMenu.CheckMenuRadioItem(2999, 3006, checked_item);

			SortMenu.AppendMenuItem(MF_STRING, 3007, "随机化");
			SortMenu.AppendMenuItem(MF_STRING, 3008, "反转排序顺序");
			SortMenu.CheckMenuItem(3008, properties.SortDescending);
			SortMenu.AppendMenuItem(MF_STRING, 3009, "将当前排序设为默认");
			SortMenu.CheckMenuItem(3009, (brw.currentSorting==properties.TFsorting_default));

			actions[2999] = function(){
				properties.TFsorting = "";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(4,true);
			}
			actions[3000] = function(){
				properties.TFsorting = sort_by_album_artist+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(5,true);
			}
			actions[3001] = function(){
				properties.TFsorting = sort_by_title+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(6,true);
			}
			actions[3002] = function(){
				properties.TFsorting = sort_by_tracknumber+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(7,true);
			}
			actions[3003] = function(){
				properties.TFsorting = sort_by_date+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(8,true);
			}
			actions[3004] = function(){
				properties.TFsorting = sort_by_date_added+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(9,true);
			}
			actions[3005] = function(){
				properties.TFsorting = sort_by_rating+"#1";
				window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
				g_showlist.close();
				brw.populate(9,true);
			}			
			actions[3006] = function(){
				try {
					new_TFsorting = utils.InputBox(window.ID, "请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\nSee http://tinyurl.com/lwhay6f\n了解 foobar 标题格式化。", "自定义排序顺序", brw.currentSorting, true);
					if (!(new_TFsorting == "" || typeof new_TFsorting == 'undefined')) {
						properties.TFsorting = new_TFsorting;
						window.SetProperty("主面板·媒体库排序格式", properties.TFsorting);
						g_showlist.close();
						brw.populate(5,true);
					}
				} catch (e) {
				}
			}
			actions[3007] = function(){
				brw.dont_sort_on_next_populate = true;
				plman.SortByFormat(brw.SourcePlaylistIdx,"");
				g_showlist.close();
				brw.populate("randomize",true);
			}
			actions[3008] = function(){
                properties.SortDescending = !properties.SortDescending;
                window.SetProperty("主面板·降序排列", properties.SortDescending);
				g_showlist.close();
				brw.populate(11,true);
			}
			actions[3009] = function(){
				if(properties.TFsorting_default != properties.TFsorting){
					properties.TFsorting_default = properties.TFsorting;
					window.SetProperty("主面板·媒体库默认排序格式(备用)", properties.TFsorting_default);
				} else {
					properties.TFsorting_default = "";
					window.SetProperty("主面板·媒体库默认排序格式(备用)", "");
				}
			}
	}
	this.append_group_menu = function(basemenu,actions){
		var GroupMenu = window.CreatePopupMenu();
		GroupMenu.AppendTo(basemenu, MF_STRING, "分组依据");

		GroupMenu.AppendMenuItem(MF_STRING, 4000, "默认（专辑-专辑艺术家）");
		GroupMenu.AppendMenuItem(MF_STRING, 4001, "自定义标题格式...");
		GroupMenu.AppendMenuItem(MF_STRING, 4002, "合并多碟专辑的所有曲目");
		GroupMenu.CheckMenuItem(4002, properties.SingleMultiDisc);
		checked_item=0;
		switch (true) {
			case (properties.TFgrouping.length == 0):
				checked_item=4000
				break;
			default:
				checked_item=4001
				break;

		}
		GroupMenu.CheckMenuRadioItem(4000, 4001, checked_item);

		actions[4000] = function(){
			properties.TFgrouping = ""
			TF.grouping = fb.TitleFormat("");
			window.SetProperty("主面板·媒体库分组标题格式", properties.TFgrouping);
			g_showlist.close();
			brw.populate(5,false);
		}
		actions[4001] = function(){
			try {
				var currrent_grouping_splitted = brw.current_grouping.split(" ^^ ");
				customGraphicBrowserGrouping("自定义分组"
									,"<div class='titleBig'>自定义分组</div><div class='separator'></div><br/>为分组的每一行文字输入标题格式化脚本。注意：它不会对曲目排序，而是在相邻两行内容相同时把这两首曲目归为一组。\n此处可使用完整的 foobar2000 标题格式化语法。<br/><a href=\"http://tinyurl.com/lwhay6f\" target=\"_blank\">点击此处</a> 了解 foobar 标题格式化。 (http://tinyurl.com/lwhay6f)<br/>"
									,''
									,'分组第一行（默认 %album artist%）：##第二行（默认 %album%，留空则显示曲目数量）：'
									,currrent_grouping_splitted[0]+'##'+currrent_grouping_splitted[1]);
			} catch (e) {
			}
		}
		actions[4002] = function(){
			properties.SingleMultiDisc = !properties.SingleMultiDisc;
			window.SetProperty("系统·多碟合用一个缩略图", properties.SingleMultiDisc);
			g_showlist.close();
			brw.populate("MultiDisc",false);
		}
	}
	this.append_properties_menu = function(basemenu,actions){
		if(fb.IsPlaying) basemenu.AppendMenuItem(MF_STRING, 802, "显示当前播放");
		basemenu.AppendMenuItem(MF_STRING, 803, "播放全部");

		actions[801] = function(){
			runContextCommand("Properties", plman.GetPlaylistItems(brw.getSourcePlaylist()), 0);
		}
		actions[802] = function(){
			brw.focus_on_nowplaying(fb.GetNowPlaying());
		}
		actions[803] = function(){
			apply_playlist(plman.GetPlaylistItems(brw.SourcePlaylistIdx),true,false,false);
		}
	}
	this.draw_header_menu = function(x,y,right_align){
		var basemenu = window.CreatePopupMenu();
		var actions = Array();

		if (typeof x == "undefined") x=this.MarginLeft-7;
		if (typeof y == "undefined") y=this.padding_top+28;

		basemenu.AppendMenuItem(MF_STRING, 1, "设置...");

		this.append_sort_menu(basemenu, actions);
		this.append_group_menu(basemenu, actions);
		this.append_properties_menu(basemenu, actions);

		if(utils.IsKeyPressed(VK_SHIFT)) {
			basemenu.AppendMenuItem(MF_STRING, 3100, "属性 ");
			basemenu.AppendMenuItem(MF_STRING, 3101, "配置...");
			basemenu.AppendMenuItem(MF_STRING, 3102, "重新加载");
		}

		idx = 0;
		if(right_align)
			idx = basemenu.TrackPopupMenu(x, y, 0x0008);
		else
			idx = basemenu.TrackPopupMenu(x, y);

		if(properties.SortDescending) sort_order=-1
		else sort_order=1

		switch (true) {
            case (idx == 1):
                draw_settings_menu(x,y,right_align,false);
                break;
            case (idx == 5):
                reloadPanelSafe();
                break;
            case (idx == 6):
                window.ShowConfigureV2();
                break;
            case (idx == 7):
                window.ShowProperties();
                break;
            case (idx == 8):
                scroll = scroll_ = 0; gbScrollStop();
                brw.populate(19);
                break;
			case (idx >= 1000 && idx < 2001):
				SetGenre(idx-1000,plman.GetPlaylistItems(plman.ActivePlaylist));
				break;
			case (idx == 3100):
				window.ShowProperties();
				break;
			case (idx == 3101):
				window.ShowConfigureV2();
				break;
			case (idx == 3102):
				reloadPanelSafe();
				break;
		}
		if(actions[idx]) actions[idx]();
		window.Repaint();

		basemenu = undefined;
		if (typeof SortMenu != "undefined") SortMenu = undefined;
		if (typeof GroupMenu != "undefined") GroupMenu = undefined;
	}
}
function draw_settings_menu(x,y,right_align,sort_group){
	var _menu = window.CreatePopupMenu();
	var _menuGroupDisplay = window.CreatePopupMenu();
	var _menuCoverShadow = window.CreatePopupMenu();
	var _menuFilters = window.CreatePopupMenu();
	var _menuTracklist = window.CreatePopupMenu();
	var _menuCover = window.CreatePopupMenu();	
	var _menuProgressBar = window.CreatePopupMenu();
	var _menuBackground = window.CreatePopupMenu();
	var _menuRating = window.CreatePopupMenu();
	var _menuHeaderBar = window.CreatePopupMenu();
	var _menuGroupHeader = window.CreatePopupMenu();
	var _menuGroupRow1 = window.CreatePopupMenu();
	var _menuGroupRow2 = window.CreatePopupMenu();
	var _additionalInfos = window.CreatePopupMenu();
	var _dateMenu = window.CreatePopupMenu();
	var _filterMenu = window.CreatePopupMenu();
	var _NowPlaying = window.CreatePopupMenu();
	var actions = Array();

	if(sort_group){
		g_headerbar.append_sort_menu(_menu, actions);
		g_headerbar.append_group_menu(_menu, actions);
	}
	_menu.AppendMenuItem(MF_STRING, 10, "跟随当前播放（右侧播放列表隐藏）");
	_menu.CheckMenuItem(10, properties.followNowPlaying);
	_menu.AppendMenuItem(MF_STRING, 31, "显示工具提示");
	_menu.CheckMenuItem(31, properties.showToolTip);

	_NowPlaying.AppendMenuItem(MF_GRAYED, 0, "右侧播放列表可见：");
	_NowPlaying.AppendMenuItem(MF_STRING, 51, "在媒体库中显示");
	_NowPlaying.AppendMenuItem(MF_STRING, 52, "在当前播放列表中显示");
	_NowPlaying.CheckMenuRadioItem(51, 52, (properties.showInLibrary_RightPlaylistOn) ? 51 : 52);
	_NowPlaying.AppendMenuItem(MF_GRAYED, 0, "右侧播放列表隐藏：");
	_NowPlaying.AppendMenuItem(MF_STRING, 53, "在媒体库中显示");
	_NowPlaying.AppendMenuItem(MF_STRING, 54, "在当前播放列表中显示");
	_NowPlaying.CheckMenuRadioItem(53, 54, (properties.showInLibrary_RightPlaylistOff) ? 53 : 54);
	_NowPlaying.AppendTo(_menu,MF_STRING, '"显示当前播放"行为');
	_menuHeaderBar.AppendMenuItem(MF_STRING, 27, "显示");
	_menuHeaderBar.CheckMenuItem(27, properties.showheaderbar);

	_filterMenu.AppendMenuItem((!properties.showheaderbar)?MF_DISABLED:MF_STRING, 30, "显示")
	_filterMenu.CheckMenuItem(30, properties.showFilterBox);
	_filterMenu.AppendMenuItem(MF_STRING, 50, "同时筛选曲目（会略微降低搜索速度）");
	_filterMenu.CheckMenuItem(50, properties.filterBox_filter_tracks);
	_filterMenu.AppendTo(_menuHeaderBar,MF_STRING, "筛选字段");

	_menuHeaderBar.AppendMenuItem((!properties.showheaderbar)?MF_DISABLED:MF_STRING, 41, "显示总时长");
	_menuHeaderBar.CheckMenuItem(41, properties.showTotalTime);
	_menuHeaderBar.AppendMenuItem((!properties.showheaderbar)?MF_DISABLED:MF_STRING, 42, "显示封面调整器");
	_menuHeaderBar.CheckMenuItem(42, properties.showCoverResizer);
	_menuHeaderBar.AppendMenuItem((!properties.showheaderbar)?MF_DISABLED:MF_STRING, 55, "显示显示模式按钮");
	_menuHeaderBar.CheckMenuItem(55, properties.showGridModeButton);
	_menuHeaderBar.AppendTo(_menu,MF_STRING, "标题栏");

	_menuFilters.AppendMenuItem(MF_STRING, 40, (!libraryfilter_state.isActive())?"显示":"隐藏");
	_menuFilters.AppendMenuItem(MF_STRING, 39, "折叠按钮");
	_menuFilters.CheckMenuItem(39, properties.displayToggleBtns);
	_menuFilters.AppendTo(_menu,MF_STRING, "左侧菜单");

	_menuGroupDisplay.AppendMenuItem(MF_STRING, 100, "方形封面");
	_menuGroupDisplay.AppendMenuItem(MF_STRING, 103, "圆角封面");
	_menuGroupDisplay.AppendMenuItem(MF_STRING, 101, "圆形封面");
	_menuGroupDisplay.AppendMenuItem(MF_STRING, 102, "网格模式，无边距，无标签");
	_menuGroupDisplay.CheckMenuRadioItem(100, 103, (properties.CoverGridNoText) ? 102 : (properties.roundedMode) ? 103 : (properties.circleMode) ? 101 : 100);
	_menuGroupDisplay.AppendMenuItem((properties.roundedMode && !properties.CoverGridNoText)?MF_STRING:MF_GRAYED, 119, "圆角半径（当前："+properties.roundedRadius+"%）...");

	_dateMenu.AppendMenuItem(MF_STRING, 25, "显示");
	_dateMenu.CheckMenuItem(25, properties.showdateOverCover);
	_dateMenu.AppendMenuItem(MF_STRING, 49, "提取只显示年份");
	_dateMenu.CheckMenuItem(49, properties.extractYearFromDate);
	_dateMenu.AppendTo(_menuGroupDisplay,MF_STRING, "封面上的日期");

	_menuGroupDisplay.AppendMenuItem(MF_STRING, 26, "在封面上显示碟号");
	_menuGroupDisplay.CheckMenuItem(26, properties.showDiscNbOverCover);
	_menuGroupDisplay.AppendMenuItem(MF_STRING, 46, "显示当前播放时动画");
	_menuGroupDisplay.CheckMenuItem(46, properties.animateShowNowPlaying);

	_menuGroupDisplay.AppendMenuItem((properties.CoverGridNoText | properties.circleMode)?MF_GRAYED:MF_STRING, 38, "居中文本");
	_menuGroupDisplay.CheckMenuItem(38, properties.centerText);
	_menuCoverShadow.AppendMenuItem(MF_STRING, 47, "在封面下显示阴影");
	_menuCoverShadow.CheckMenuItem(47, properties.showCoverShadow);
	_menuCoverShadow.AppendMenuItem(MF_STRING, 48, "设置阴影透明度（当前："+properties.default_CoverShadowOpacity+")");
	_menuCoverShadow.AppendTo(_menuGroupDisplay,MF_STRING, "封面阴影");

	_menuGroupDisplay.AppendTo(_menu,MF_STRING, "封面网格");

	_menuTracklist.AppendMenuItem(MF_STRING, 11, "激活曲目列表");
	_menuTracklist.CheckMenuItem(11, properties.expandInPlace);
	_menuTracklist.AppendMenuItem(MF_STRING, 13, "动画展开");
	_menuTracklist.CheckMenuItem(13, properties.smooth_expand_value>0);
	_menuTracklist.AppendMenuItem(MF_STRING, 14, "仅显示一列");
	_menuTracklist.CheckMenuItem(14, properties.showlistOneColumn);
	_menuTracklist.AppendMenuItem(MF_STRING, 15, "水平滚动条");
	_menuTracklist.CheckMenuItem(15, properties.showlistScrollbar);

	_menuCover.AppendMenuItem(MF_STRING, 80, "始终");
	_menuCover.CheckMenuItem(80, properties.showlistShowCover==2);
	_menuCover.AppendMenuItem(MF_STRING, 81, "当右侧边栏未显示时");
	_menuCover.CheckMenuItem(81, properties.showlistShowCover==1);
	_menuCover.AppendMenuItem(MF_STRING, 82, "从不");
	_menuCover.CheckMenuItem(82, properties.showlistShowCover==0);	
	_menuCover.AppendTo(_menuTracklist,MF_STRING, "右侧显示封面");

	var custom_tag = properties.show2linesCustomTag!="";
	_additionalInfos.AppendMenuItem(MF_STRING, 60, "信息双行显示");
	_additionalInfos.CheckMenuItem(60, properties.show2lines);		
	_additionalInfos.AppendMenuItem(MF_STRING, 61, "自定义第二行...");
	_additionalInfos.CheckMenuItem(61, custom_tag);	
	if(properties.show2linesCustomTag!="")
	_additionalInfos.AppendMenuItem(MF_STRING, 62, "重置");
	_additionalInfos.AppendMenuItem(custom_tag?MF_GRAYED:MF_STRING, 28, "显示艺术家名称");
	_additionalInfos.CheckMenuItem(28, properties.showArtistName);
	_additionalInfos.AppendMenuItem(custom_tag?MF_GRAYED:MF_STRING, 56, "显示播放次数");
	_additionalInfos.CheckMenuItem(56, properties.showPlaycount);
	_additionalInfos.AppendMenuItem(custom_tag?MF_GRAYED:MF_STRING, 44, "显示编码格式");
	_additionalInfos.CheckMenuItem(44, properties.showCodec);
	_additionalInfos.AppendMenuItem(custom_tag?MF_GRAYED:MF_STRING, 43, "显示比特率");
	_additionalInfos.CheckMenuItem(43, properties.showBitrate);
	_additionalInfos.AppendMenuItem(MF_GRAYED, 0, "按此顺序显示：");
	_additionalInfos.AppendMenuItem(MF_GRAYED, 0, "[艺术家名称]（[播放次数] - [编码格式] - [比特率]）");

	_additionalInfos.AppendTo(_menuTracklist,MF_STRING, "曲目详情");

	_menuGroupRow1.AppendMenuItem(MF_STRING, 300, "默认");
	_menuGroupRow1.AppendMenuItem(MF_STRING, 301, "自定义标题格式...");
	_menuGroupRow1.CheckMenuItem(300, !properties.groupCustomFirstRow);
	_menuGroupRow1.CheckMenuItem(301, properties.groupCustomFirstRow);

	_menuGroupRow2.AppendMenuItem(MF_STRING, 310, "默认");
	_menuGroupRow2.AppendMenuItem(MF_STRING, 311, "自定义标题格式...");
	_menuGroupRow2.CheckMenuItem(310, !properties.groupCustomSecondRow);
	_menuGroupRow2.CheckMenuItem(311, properties.groupCustomSecondRow);

	_menuGroupRow1.AppendTo(_menuGroupHeader,MF_STRING, "第一行");
	_menuGroupRow2.AppendTo(_menuGroupHeader,MF_STRING, "第二行");
	_menuGroupHeader.AppendTo(_menuTracklist,MF_STRING, "标题栏");

	_menuProgressBar.AppendMenuItem(MF_STRING, 21, "没有进度条");
	_menuProgressBar.AppendMenuItem(MF_STRING, 24, "白色进度条");
	_menuProgressBar.AppendMenuItem(MF_STRING, 23, "封面进度条");
	_menuProgressBar.CheckMenuRadioItem(21, 24, (!properties.drawProgressBar) ? 21 : (properties.AlbumArtProgressbar) ? 23 : 24);
	_menuProgressBar.AppendTo(_menuTracklist,MF_STRING, "进度条");

	_menuRating.AppendMenuItem(MF_STRING, 32, "为每首曲目显示评级");
	_menuRating.AppendMenuItem(MF_STRING, 33, "为选中曲目显示评级");
	_menuRating.AppendMenuItem(MF_STRING, 36, "为已评级的曲目显示评级");
	_menuRating.AppendMenuItem(MF_STRING, 34, "为选中和已评级的曲目显示评级");
	_menuRating.AppendMenuItem(MF_STRING, 35, "不显示评级");
	_menuRating.CheckMenuRadioItem(32, 36, (properties.showRating && !properties.showRatingSelected && !properties.showRatingRated) ? 32 : (properties.showRating && properties.showRatingSelected && !properties.showRatingRated) ? 33 : (properties.showRating && properties.showRatingSelected && properties.showRatingRated) ? 34 : (properties.showRating && properties.showRatingRated) ? 36 : 35);
	_menuRating.AppendTo(_menuTracklist,MF_STRING, "评级显示");

	_menuBackground.AppendMenuItem(MF_STRING, 16, "封面主色");
	_menuBackground.AppendMenuItem(MF_STRING, 17, "封面模糊");
	_menuBackground.AppendMenuItem(MF_STRING, 18, "封面混合");
	_menuBackground.AppendMenuItem(MF_STRING, 19, "透明背景");
	_menuBackground.CheckMenuRadioItem(16, 19, (properties.showListColoredOneColor) ? 16 : (properties.showListColoredBlurred) ? 17 :  (properties.showListColoredMixedColor) ? 18 : 19);
	_menuBackground.AppendTo(_menuTracklist,MF_STRING, "列表背景");

	_menuTracklist.AppendTo(_menu,MF_STRING, "曲目列表");

	_menu.AppendMenuItem(MF_STRING, 9, "刷新图像缓存");

	idx = 0;
	if(right_align)
		idx = _menu.TrackPopupMenu(x, y, 0x0008);
	else
		idx = _menu.TrackPopupMenu(x, y);

	switch (true) {
		case (idx == 5):
			reloadPanelSafe();
			break;
		case (idx == 6):
			window.ShowConfigureV2();
			break;
		case (idx == 7):
			window.ShowProperties();
			break;
		case (idx == 8):
			scroll = scroll_ = 0; gbScrollStop();
			brw.populate(28);
			break;
		case (idx == 9):
			delete_full_cache();
			break;
		case (idx == 10):
			properties.followNowPlaying = !properties.followNowPlaying;
			window.SetProperty("曲目列表·始终跟随正在播放", properties.followNowPlaying);
			break;
		case (idx == 11):
			properties.expandInPlace = !properties.expandInPlace;
			window.SetProperty("曲目列表·原地展开", properties.expandInPlace);
			if(!properties.expandInPlace){
				g_showlist.close();
			}
			brw.repaint();
			break;
		case (idx == 45):
			properties.expandOnHover = !properties.expandOnHover;
			window.SetProperty("曲目列表·悬停展开", properties.expandOnHover);
			if(!properties.expandOnHover){
				g_showlist.close();
			}
			brw.repaint();
			break;
		case (idx == 46):
			properties.animateShowNowPlaying = !properties.animateShowNowPlaying;
			window.SetProperty("封面·切到正在播放时动画", properties.animateShowNowPlaying);
			break;
		case (idx == 12):
			enableCoversAtStartupGlobally();
			break;
		case (idx == 13):
			properties.smooth_expand_value = properties.smooth_expand_value > 0 ? 0 : properties.smooth_expand_default_value;
			window.SetProperty("曲目列表·平滑展开强度(0=关闭)", properties.smooth_expand_value);
			break;
		case (idx == 14):	
			properties.showlistOneColumn = !properties.showlistOneColumn;
			window.SetProperty("曲目列表·单列", properties.showlistOneColumn);
			g_showlist.refresh();
			brw.repaint();			
			break;
		case (idx == 15):
			properties.showlistScrollbar = !properties.showlistScrollbar;
			window.SetProperty("曲目列表·水平滚动条", properties.showlistScrollbar);			
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 16):
			properties.showListColoredBlurred = false;
			properties.showListColoredOneColor = true;
			properties.showListColoredMixedColor = false;
			get_colors();
			window.SetProperty("曲目列表·按封面取色(主色)", properties.showListColoredOneColor);
			window.SetProperty("曲目列表·按封面取色(模糊)", properties.showListColoredBlurred);
			window.SetProperty("曲目列表·按封面取色(混合)", properties.showListColoredMixedColor);
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 17):
			properties.showListColoredBlurred = true;
			properties.showListColoredOneColor = false;
			properties.showListColoredMixedColor = false;
			get_colors();
			window.SetProperty("曲目列表·按封面取色(主色)", properties.showListColoredOneColor);
			window.SetProperty("曲目列表·按封面取色(模糊)", properties.showListColoredBlurred);
			window.SetProperty("曲目列表·按封面取色(混合)", properties.showListColoredMixedColor);
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 18):
			properties.showListColoredBlurred = false;
			properties.showListColoredOneColor = false;
			properties.showListColoredMixedColor = true;
			get_colors();
			window.SetProperty("曲目列表·按封面取色(主色)", properties.showListColoredOneColor);
			window.SetProperty("曲目列表·按封面取色(模糊)", properties.showListColoredBlurred);
			window.SetProperty("曲目列表·按封面取色(混合)", properties.showListColoredMixedColor);
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 19):
			properties.showListColoredBlurred = false;
			properties.showListColoredOneColor = false;
			properties.showListColoredMixedColor = false;
			get_colors();
			window.SetProperty("曲目列表·按封面取色(主色)", properties.showListColoredOneColor);
			window.SetProperty("曲目列表·按封面取色(模糊)", properties.showListColoredBlurred);
			window.SetProperty("曲目列表·按封面取色(混合)", properties.showListColoredMixedColor);
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 80):
			properties.showlistShowCover = 2;
			window.SetProperty("曲目列表·显示封面", properties.showlistShowCover);
			g_showlist.refresh();
			brw.refresh_thumbnails();
			brw.repaint();
			break;
		case (idx == 81):
			properties.showlistShowCover = 1;
			window.SetProperty("曲目列表·显示封面", properties.showlistShowCover);
			g_showlist.refresh();
			brw.refresh_thumbnails();
			brw.repaint();
			break;
		case (idx == 82):
			properties.showlistShowCover = 0;
			window.SetProperty("曲目列表·显示封面", properties.showlistShowCover);
			g_showlist.refresh();
			brw.refresh_thumbnails();
			brw.repaint();
			break;			
		case (idx == 26):
			properties.showDiscNbOverCover = !properties.showDiscNbOverCover;
			window.SetProperty("封面·封面上显示碟号", properties.showDiscNbOverCover);
			brw.refresh_thumbnails();
			brw.refreshDates();
			brw.repaint();
			break;
		case (idx == 27):
			properties.showheaderbar = !properties.showheaderbar;
			window.SetProperty("主面板·显示标题栏", properties.showheaderbar);
			brw.showheaderbar();
			on_size(window.Width, window.Height);
			break;
		case (idx == 30):
			properties.showFilterBox = !properties.showFilterBox;
			if(libraryfilter_state.isActive()){
				window.SetProperty("主面板·显示筛选框(筛选启用时)", properties.showFilterBox);
				properties.showFilterBox_filter_active = properties.showFilterBox;
			} else {
				window.SetProperty("主面板·显示筛选框(筛选停用时)", properties.showFilterBox);
				properties.showFilterBox_filter_inactive = properties.showFilterBox;
			}
			brw.showFilterBox = properties.showFilterBox;
			g_headerbar.RightTextLength = -1;
			g_filterbox.on_init();
			brw.repaint();
			break;
		case (idx == 50):
			properties.filterBox_filter_tracks = !properties.filterBox_filter_tracks;
			window.SetProperty("主面板·筛选曲目", properties.filterBox_filter_tracks);
			g_filterbox.getImages();
			break;
		case (idx == 51):
			properties.showInLibrary_RightPlaylistOn = true;
			window.SetProperty("主面板·正在播放适配(右播放列表开)", properties.showInLibrary_RightPlaylistOn);
			fw_notify("showInLibrary_RightPlaylistOn", properties.showInLibrary_RightPlaylistOn);
			setShowInLibrary();
			break;
		case (idx == 52):
			properties.showInLibrary_RightPlaylistOn = false;
			window.SetProperty("主面板·正在播放适配(右播放列表开)", properties.showInLibrary_RightPlaylistOn);
			fw_notify("showInLibrary_RightPlaylistOn", properties.showInLibrary_RightPlaylistOn);
			setShowInLibrary();
			break;
		case (idx == 53):
			properties.showInLibrary_RightPlaylistOff = true;
			window.SetProperty("主面板·正在播放适配(右播放列表关)", properties.showInLibrary_RightPlaylistOff);
			fw_notify("showInLibrary_RightPlaylistOff", properties.showInLibrary_RightPlaylistOff);
			setShowInLibrary();
			break;
		case (idx == 54):
			properties.showInLibrary_RightPlaylistOff = false;
			window.SetProperty("主面板·正在播放适配(右播放列表关)", properties.showInLibrary_RightPlaylistOff);
			fw_notify("showInLibrary_RightPlaylistOff", properties.showInLibrary_RightPlaylistOff);
			setShowInLibrary();
			break;
		case (idx == 55):
			properties.showGridModeButton = !properties.showGridModeButton;
			window.SetProperty("显示·网格模式按钮", properties.showGridModeButton);
			brw.repaint();
			break;
		case (idx == 21):
			properties.drawProgressBar = false;
			window.SetProperty("曲目列表·标题下绘制进度条", properties.drawProgressBar);
			brw.repaint();
			break;
		case (idx == 23):
			properties.AlbumArtProgressbar = true;
			properties.drawProgressBar = true;
			window.SetProperty("曲目列表·标题下绘制进度条", properties.drawProgressBar);
			window.SetProperty("曲目列表·模糊封面进度条", properties.AlbumArtProgressbar);
			get_colors();
			g_showlist.backgroungImg = null;
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 24):
			properties.AlbumArtProgressbar = false;
			properties.drawProgressBar = true;
			window.SetProperty("曲目列表·标题下绘制进度条", properties.drawProgressBar);
			window.SetProperty("曲目列表·模糊封面进度条", properties.AlbumArtProgressbar);
			get_colors();
			g_showlist.backgroungImg = null;
			g_showlist.reset();
			brw.repaint();
			break;
		case (idx == 25):
			properties.showdateOverCover = !properties.showdateOverCover;
			window.SetProperty("封面·封面上显示日期", properties.showdateOverCover);
			brw.refresh_thumbnails();
			brw.refreshDates();
			brw.repaint();
			break;
		case (idx == 28):
			properties.showArtistName = !properties.showArtistName;
			window.SetProperty("曲目列表·显示艺术家", properties.showArtistName);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 56):
			properties.showPlaycount = !properties.showPlaycount;
			window.SetProperty("曲目列表·显示播放次数", properties.showPlaycount);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 44):
			properties.showCodec = !properties.showCodec;
			window.SetProperty("曲目列表·显示编码", properties.showCodec);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 43):
			properties.showBitrate = !properties.showBitrate;
			window.SetProperty("曲目列表·显示比特率", properties.showBitrate);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 60):
			properties.show2lines = !properties.show2lines;
			window.SetProperty("曲目列表·曲目信息显示两行", properties.show2lines);
			g_showlist.onFontChanged();
			g_showlist.refresh();
			brw.repaint();
			break;		
		case (idx == 61):
			customTracklistDetails("自定义第二行"
								,"<div class='titleBig'>自定义第二行</div><div class='separator'></div><br/>请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。<br/><a href=\"http://tinyurl.com/lwhay6f\" target=\"_blank\">点击此处</a> 了解 foobar 标题格式化。<br/>"
								,'默认为 %artist% - %play_count% - %codec% - %bitrate%。'
								,'第二行标题格式化脚本：'
								,properties.show2linesCustomTag);
			properties.show2linesCustomTag_tf = fb.TitleFormat(properties.show2linesCustomTag);
			g_showlist.refresh();
			brw.repaint();
			break;		
		case (idx == 62):
			properties.show2linesCustomTag = "";
			window.SetProperty("曲目列表·两行曲目信息(自定义标签)", properties.show2linesCustomTag);
			properties.show2linesCustomTag_tf = fb.TitleFormat(properties.show2linesCustomTag);
			g_showlist.refresh();
			brw.repaint();
			break;				
		case (idx == 31):
			properties.showToolTip = !properties.showToolTip;
			window.SetProperty("主面板·显示工具提示", properties.showToolTip);
			brw.repaint();
			break;
		case (idx == 32):
			properties.showRating = true;
			properties.showRatingSelected = false;
			properties.showRatingRated = false;
			window.SetProperty("曲目列表·行内显示评级", properties.showRating);
			window.SetProperty("曲目列表·选中行显示评级", properties.showRatingSelected);
			window.SetProperty("曲目列表·已评级行显示评级", properties.showRatingRated);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 33):
			properties.showRating = true;
			properties.showRatingSelected = true;
			properties.showRatingRated = false;
			window.SetProperty("曲目列表·行内显示评级", properties.showRating);
			window.SetProperty("曲目列表·选中行显示评级", properties.showRatingSelected);
			window.SetProperty("曲目列表·已评级行显示评级", properties.showRatingRated);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 34):
			properties.showRating = true;
			properties.showRatingSelected = true;
			properties.showRatingRated = true;
			window.SetProperty("曲目列表·行内显示评级", properties.showRating);
			window.SetProperty("曲目列表·选中行显示评级", properties.showRatingSelected);
			window.SetProperty("曲目列表·已评级行显示评级", properties.showRatingRated);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 35):
			properties.showRating = false;
			properties.showRatingSelected = false;
			properties.showRatingRated = false;
			window.SetProperty("曲目列表·行内显示评级", properties.showRating);
			window.SetProperty("曲目列表·选中行显示评级", properties.showRatingSelected);
			window.SetProperty("曲目列表·已评级行显示评级", properties.showRatingRated);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 36):
			properties.showRating = true;
			properties.showRatingSelected = false;
			properties.showRatingRated = true;
			window.SetProperty("曲目列表·行内显示评级", properties.showRating);
			window.SetProperty("曲目列表·选中行显示评级", properties.showRatingSelected);
			window.SetProperty("曲目列表·已评级行显示评级", properties.showRatingRated);
			g_showlist.refresh();
			brw.repaint();
			break;
		case (idx == 38):
			properties.centerText = !properties.centerText;
			window.SetProperty("封面·文字居中", properties.centerText);
			brw.repaint();
			break;
		case (idx == 39):
			properties.displayToggleBtns = !properties.displayToggleBtns;
			window.SetProperty("显示·切换按钮", properties.displayToggleBtns);
			fw_notify("showFiltersTogglerBtn",properties.displayToggleBtns);
			brw.repaint();
			break;
		case (idx == 40):
			toggleLibraryFilterState();
			break;
		case (idx == 41):
			properties.showTotalTime = !properties.showTotalTime;
			window.SetProperty("显示·总时长", properties.showTotalTime);
			g_headerbar.setDisplayedInfo();
			brw.repaint();
			break;
		case (idx == 42):
			properties.showCoverResizer = !properties.showCoverResizer;
			window.SetProperty("显示·封面调整器", properties.showCoverResizer);
			g_headerbar.setDisplayedInfo();
			brw.repaint();
			break;
		case (idx == 47):
			properties.showCoverShadow = !properties.showCoverShadow;
			window.SetProperty("封面·显示阴影", properties.showCoverShadow);
			brw.refresh_shadows();
			brw.refresh_thumbnails();			
			brw.repaint();
			break;
		case (idx == 48):
			try {
				new_value = utils.InputBox(window.ID, "请输入所需的不透明度，范围 0（完全透明）到 255（完全不透明）。", "封面阴影不透明度", properties.default_CoverShadowOpacity, true);
				if (!(new_value == "" || typeof new_value == 'undefined')) {
					properties.default_CoverShadowOpacity = Math.min(255,Math.max(0,Number(new_value)));
					window.SetProperty("封面·阴影不透明度", properties.default_CoverShadowOpacity);
					get_colors();
					brw.refresh_shadows();
					brw.refresh_thumbnails();
					brw.repaint();
				}
			} catch (e) {
			}
			break;
		case (idx == 49):
			properties.extractYearFromDate = !properties.extractYearFromDate;
			window.SetProperty("封面·从日期提取年份", properties.extractYearFromDate);
			brw.refresh_thumbnails();
			brw.refreshDates();
			brw.repaint();
			break;
		case (idx == 100):
			brw.toggle_grid_mode(false,false,false);
			brw.repaint();
			break;
		case (idx == 103):
			brw.toggle_grid_mode(false,false,true);
			brw.repaint();
			break;
		case (idx == 101):
			brw.toggle_grid_mode(true,false,false);
			brw.repaint();
			break;
		case (idx == 102):
			brw.toggle_grid_mode(false,true,false);
			brw.repaint();
			break;
		case (idx == 119):
			try {
				var _rrInput = utils.InputBox(window.ID, "输入圆角半径比例（单位 %，0–50）。\n数值为封面边长的百分比，默认 15。", "圆角半径", properties.roundedRadius, true);
				if (!(_rrInput == "" || _rrInput == null || typeof _rrInput == 'undefined')) {
					brw.set_round_radius(_rrInput);
				}
			}
			catch (e) {   }
			break;
		case (idx == 300):
			properties.groupCustomFirstRow = false;
			window.SetProperty("主面板·媒体库自定义分组第一行", properties.groupCustomFirstRow);
			brw.repaint();
			g_showlist.refresh();
			break;
		case (idx == 301):
			try {
				new_TFsorting = utils.InputBox(window.ID, "请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\nSee http://tinyurl.com/lwhay6f\n了解 foobar 标题格式化。\n\nLeave blank to reset to default.", "自定义排序顺序", properties.groupCustomFirstRowTF, true);
				if (!(new_TFsorting == "" || typeof new_TFsorting == 'undefined')) {
					properties.groupCustomFirstRowTF = new_TFsorting;
					properties.groupCustomFirstRow_tf = fb.TitleFormat(properties.groupCustomFirstRowTF);
					properties.groupCustomFirstRow = true;
					window.SetProperty("主面板·媒体库自定义分组第一行", properties.groupCustomFirstRow);
					window.SetProperty("主面板·媒体库自定义分组第一行格式", properties.groupCustomFirstRowTF);
				}
				brw.repaint();
				g_showlist.refresh();
			}
			catch (e) {   }
			break;
		case (idx == 310):
			properties.groupCustomSecondRow = false;
			window.SetProperty("主面板·媒体库自定义分组第二行", properties.groupCustomSecondRow);
			brw.repaint();
			g_showlist.refresh();
			break;
		case (idx == 311):
			try {
				new_TFsorting = utils.InputBox(window.ID, "请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\nSee http://tinyurl.com/lwhay6f\n了解 foobar 标题格式化。\n\nLeave blank to reset to default.", "自定义排序顺序", properties.groupCustomSecondRowTF, true);
				if (!(new_TFsorting == "" || typeof new_TFsorting == 'undefined')) {
					properties.groupCustomSecondRowTF = new_TFsorting;
					properties.groupCustomSecondRow_tf = fb.TitleFormat(properties.groupCustomSecondRowTF);
					properties.groupCustomSecondRow = true;
					window.SetProperty("主面板·媒体库自定义分组第二行", true),
					window.SetProperty("主面板·媒体库自定义分组第二行格式", properties.groupCustomSecondRowTF);
				} else {
					properties.groupCustomSecondRow = false;
					window.SetProperty("主面板·媒体库自定义分组第二行", properties.groupCustomSecondRow);
				}
				brw.repaint();
				g_showlist.refresh();
			}
			catch (e) {   }
			break;
		case (idx == 328):
			properties.enableAutoSwitchPlaylistMode = !properties.enableAutoSwitchPlaylistMode;
			window.SetProperty("主面板·自动切换显示的播放列表", properties.enableAutoSwitchPlaylistMode);
			brw.populate(15);
			break;
		case (idx == 329):
			properties.lockOnPlaylistNamed="";
			properties.lockOnFullLibrary=false;
			properties.followActivePlaylist=true;
			window.SetProperty("主面板·跟随活动播放列表", properties.followActivePlaylist);
			window.SetProperty("主面板·始终显示整个媒体库", properties.lockOnFullLibrary);
			window.SetProperty("主面板·锁定指定播放列表名称", properties.lockOnPlaylistNamed);
			brw.populate(16);
			break;
		case (idx == 330):
			properties.lockOnPlaylistNamed="";
			properties.lockOnFullLibrary=true;
			properties.followActivePlaylist=false;
			window.SetProperty("主面板·跟随活动播放列表", properties.followActivePlaylist);
			window.SetProperty("主面板·始终显示整个媒体库", properties.lockOnFullLibrary);
			window.SetProperty("主面板·锁定指定播放列表名称", properties.lockOnPlaylistNamed);
			brw.populate(17);
			break;
		case (idx > 331 && idx < 2999):
			properties.lockOnPlaylistNamed=plman.GetPlaylistName(idx-331);
			properties.lockOnFullLibrary=false;
			properties.followActivePlaylist=false;
			window.SetProperty("主面板·跟随活动播放列表", properties.followActivePlaylist);
			window.SetProperty("主面板·始终显示整个媒体库", properties.lockOnFullLibrary);
			window.SetProperty("主面板·锁定指定播放列表名称", properties.lockOnPlaylistNamed);
			brw.populate(25);
			break;
	}
	if(actions[idx]) actions[idx]();
	window.Repaint();

	_menu = undefined;
	_menuTracklist = undefined;
	_menuCover = undefined;	
	_menuProgressBar = undefined;
	_menuRating = undefined;
	_menuHeaderBar = undefined;
	_menuBackground = undefined;
	_additionalInfos = undefined;
}

oBrowser = function(name) {
    this.name = name;
    this.groups = [];
	this.groups_draw = [];
	this.activeRow=0;
	this.activeIndexSaved = -1;
	this.headerbar_hover = false;
	this.activeTextIndex = -1;
	this.album_Rclicked_index = -1;
    this.rows = [];
    this.rowHeight = 0;
    this.thumbnailWidth = properties.thumbnailWidth;
    this.scroll = 0;
    this.scroll_ = 0;
    this.scrollTimer = false;
	this.TooltipRow = -1;
	this.TooltipAlbum = -1;
    this.resize_drag = false;
	this.forceActivePlaylist = false;
    this.resize_click = false;
    this.resize_sourceX = 0;
    this.resize_sourceY = 0;
	this.finishLoading = false;
	this.firstInitialisation = true;
	this.currently_sorted=false;
	this.dragEnable=false;
	this.gTime = fb.CreateProfiler();
	this.SourcePlaylistIdx = 0;
	this.dontFlashNowPlaying = true;
	this.dont_sort_on_next_populate = false;
	this.click_down = false;
	this.custom_groupby = false;
	this.force_sorted = false;
	this.currentSorting = "";
	this.get_metrics_called = false;
	this.searched_track = null;
	this.found_albumIdx = -1
	this.previousPlaylistIdx = -1;
	this.found_searched_track = false;
	this.setSizeFirstCall = false;
    this.cover_img_mask = null;
	this.coverMask = false;
	this.roundBorderCache = null;
	this.roundBorderCacheKey = '';
	this.dateCircleBG = false;
	this.drawRightLine = false;
	this.external_dragging = false;
	this.cover_shadow = null;
	this.cover_shadow_hover = null;
	this.isPlayingIdx = -1;
	this.dontRetractOnMouseUp = false;
	this.avoidDlbePlay = false;
	this.searched_track_rawpath = "";
	this.repaint_rect = false;
	if(properties.showheaderbar)
		this.headerBarHeight = (properties.CoverGridNoText ? eoleGlyphPx(33) : eoleGlyphPx(33) + 4);
	else
		this.headerBarHeight = (properties.CoverGridNoText?0:0);

   timers.firstPopulate = setTimeout(function(){
		if(!brw.finishLoading && brw.firstInitialisation) eval(name+".populate(13)");
        clearTimeout(timers.firstPopulate);
        timers.firstPopulate = false;
    }, 10);
    this.repaint = function() {
        repaint_main1 = repaint_main2;
        try { if (window.IsVisible) window.Repaint(); } catch (eRP) {   }
    }
    this.RepaintRect = function(x,y,w,h) {
		if(this.repaint_rect) {
			repaint_main1 = repaint_main2;
			this.repaint_rect = false;
			return;
		}
		this.repaint_x = x;
		this.repaint_y = y;
		this.repaint_w = w;
		this.repaint_h = h;
		this.repaint_rect = true;
    }
	this.FormatTime = function(time) {
		time_txt = "";
		if (time > 0) {
			totalS = Math.round(time);

			totalS -= (totalW = Math.floor(totalS / 604800)) * 604800;
			totalS -= (totalD = Math.floor(totalS / 86400)) * 86400;
			totalS -= (totalH = Math.floor(totalS / 3600)) * 3600;
			totalS -= (totalM = Math.floor(totalS / 60)) * 60;

			txt_week = (totalW > 0) ? `${totalW}周${totalW > 1 ? '' : ''} ` : '';
			txt_day = (totalD > 0) ? `${totalD}天${totalD > 1 ? '' : ''} ` : '';
			txt_hour = (totalH > 0) ? `${totalH}小时` : '';
            txt_mins = (totalM > 0) ? `${totalM}分钟` : '';

			time_txt = `${txt_week}${txt_day}${txt_hour}${txt_mins}${totalS}秒`;
		}
		return time_txt;
	}
	this.showheaderbar = function(){
		if(properties.showheaderbar)
			this.headerBarHeight = (properties.CoverGridNoText ? eoleGlyphPx(33) : eoleGlyphPx(33) + 4);
		else
			this.headerBarHeight = (properties.CoverGridNoText?0:0);
		if(properties.showheaderbar){
			g_headerbar.setDisplayedInfo();
			g_headerbar.setSize(0,0,this.w,this.headerBarHeight);
		}
	}
	this.toggle_grid_mode = function(circleMode, gridMode, roundedMode) {
		circleMode = typeof circleMode !== 'undefined' ? circleMode : null;
		gridMode = typeof gridMode !== 'undefined' ? gridMode : null;
		roundedMode = typeof roundedMode !== 'undefined' ? roundedMode : null;

		if(circleMode!==null){
			properties.circleMode = circleMode;
			window.SetProperty("封面·圆形封面", properties.circleMode);
			if(circleMode){
				properties.roundedMode = false;
				window.SetProperty("封面·圆角封面", false);
			}
		}

		if(roundedMode!==null){
			properties.roundedMode = roundedMode;
			window.SetProperty("封面·圆角封面", properties.roundedMode);
			if(roundedMode){
				properties.circleMode = false;
				window.SetProperty("封面·圆形封面", false);
			}
		}

		if(gridMode!==null){
			properties.CoverGridNoText = gridMode;
			window.SetProperty("封面·无留白无文字", properties.CoverGridNoText);
			if(gridMode){
				properties.circleMode = false;
				properties.roundedMode = false;
				window.SetProperty("封面·圆形封面", false);
				window.SetProperty("封面·圆角封面", false);
			}
			this.on_init();
			this.showheaderbar();

			g_showlist.refresh();
		}

		this.refresh_shadows();
		this.refresh_thumbnails();
		this.refreshDates();
		g_headerbar.setButtons();

		on_size(window.Width, window.Height);
		window.Repaint();
	}

	this.switch_display_mode = function() {
		if(properties.CoverGridNoText){
			this.toggle_grid_mode(null,false,null);
		} else if(properties.circleMode){
			this.toggle_grid_mode(false,true,null);
		} else if(properties.roundedMode){
			this.toggle_grid_mode(true,null,null);
		} else {
			this.toggle_grid_mode(null,null,true);
		}
	}
	this.set_round_radius = function(pct) {
		pct = parseInt(pct, 10);
		if(isNaN(pct)) return;
		pct = Math.max(0, Math.min(50, pct));
		properties.roundedRadius = pct;
		window.SetProperty("封面·圆角半径", pct);
		this.refresh_shadows();
		this.refresh_thumbnails();
		this.refreshDates();
		g_headerbar.setButtons();
		on_size(window.Width, window.Height);
		this.repaint();
	}
	this.on_font_changed = function(refreshDates) {
		this.fontDate = gdi.Font((typeof g_fname === 'string' && g_fname) ? g_fname : "Segoe UI", (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : eoleFontPx(g_fsize), 0);
		if(refreshDates) {
			this.refresh_thumbnails();
			this.refreshDates();
		}
		this.max_duration_length = 0;
	}
	this.on_font_changed();
	this.on_init = function(){
		if(properties.CoverGridNoText){
			this.marginTop = 0;
			this.marginBot = 0;
			this.CoverMarginTop = 0;
		} else {
			this.marginTop = 0;
			this.marginBot = 2;
			this.CoverMarginTop = 15;
		}
	}
	this.on_init();
    this.setSize = function(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;

		this.setSizeFirstCall = true;

		this.coverRealWith = properties.thumbnailWidth;

		if (properties.CoverGridNoText) {
			this.totalColumns = Math.ceil(this.w / this.coverRealWith);
			this.marginLR = 0;
			this.rowHeight = this.thumbnailWidth = this.coverRealWith -= Math.round(((this.totalColumns * this.coverRealWith) - this.w) / this.totalColumns);
		} else {
			this.marginLR = properties.marginLR;
			this.totalColumns = Math.floor((this.w - 2 * this.marginLR) / this.coverRealWith);
			while (this.w - this.totalColumns * this.coverRealWith < this.marginLR * (this.totalColumns + 1)) this.totalColumns--
			this.marginLR = Math.round((this.w - this.coverRealWith * this.totalColumns) / (this.totalColumns + 1));
			this.thumbnailWidth = this.coverRealWith + this.marginLR;
			this.marginLR = Math.round(this.marginLR / 2);
			this.rowHeight = eoleFontPx(g_fsize)*2 + this.coverRealWith + cover.marginBottom;
		}

		this.coverHalfWidth = Math.round(this.coverRealWith / 2);

		if(properties.showheaderbar) {
			g_headerbar.setSize(0,0,this.w,this.headerBarHeight);
			if(this.showFilterBox) g_filterbox.setSize(ww-g_headerbar.resize_bt_w-g_headerbar.rightpadding-g_headerbar.RightTextLength-g_headerbar.MarginRight-g_headerbar.mainTxtX +20, cFilterBox.h, eoleFontPx(g_fsize)+2);
		}

        this.totalRows = Math.ceil(this.h / this.rowHeight);
        this.totalRowsVis = Math.floor(this.h / this.rowHeight);
        this.rowsCount = Math.ceil(this.groups_draw.length / this.totalColumns);

        repaint_main1 = repaint_main2;

        if(properties.expandInPlace) {
			g_showlist.setSize();
        }
    }
   this.get_metrics = function(gr){
		this.get_metrics_called = true;
	   	this.firstRowHeight = gr.CalcTextHeight("Wcgregor", g_font.plus2);
	   	this.secondRowHeight = gr.CalcTextHeight("Wcgregor", g_font.normal);
		this.setResizeButton(65,14);
	}

    this.get_albums = function(start, str_comp){
        if(start == null){
            scroll = 0;
            gbScrollStop();
            start = 0;
            this.found_searched_track = false;
            this.groups.splice(0, this.groups.length);
            this.groups_draw.splice(0, this.groups_draw.length);
            str_comp = "123456789123456789";
			this.totalTime = 0;
			this.finishLoading = false;
			this.found_albumIdx = -1;
			this.isPlayingIdx = -1;
			if(this.showFilterBox) g_filterbox.clearInputbox();
			this.custom_groupby = (properties.TFgrouping!="");
			this.get_metrics_called	= false;
			this.totalTracks = this.list.Count;
			this.ellipse_size = 0;
        }

        var i = this.groups.length, k = start, temp = "", string_compare = str_comp;
		var currentCallIndex = 0;
        this.gTime.Reset();
        var trackinfos = "", arr = [], group = "";
		var trackinfosTF = fb.TitleFormat('%TITLE%');

		if(this.list==undefined) return;
        while(k < this.totalTracks){
            if(properties.TFgrouping.length > 0) {
                group_string = TF.grouping.EvalWithMetadb(this.list[k]);
				trackinfos = trackinfosTF.EvalWithMetadb(this.list[k]);
				this.current_grouping = properties.TFgrouping;
            } else {
				if(this.showFilterBox){
					if(properties.SingleMultiDisc) {
						trackinfos = TF.grouping_singlemultidisc_filterbox.EvalWithMetadb(this.list[k]);
						this.current_grouping = properties.TFgrouping_singlemultidisc;
					} else {
						trackinfos = TF.grouping_default_filterbox.EvalWithMetadb(this.list[k]);
						this.current_grouping = properties.TFgrouping_default;
					}
					arr = trackinfos.replace(/\r?\n/gm, ' ').split(" ^^ ");
					group_string = arr[0]+arr[1];
				} else {
					if(properties.SingleMultiDisc) {
						trackinfos = TF.grouping_singlemultidisc.EvalWithMetadb(this.list[k]);
						this.current_grouping = properties.TFgrouping_singlemultidisc;
					} else {
						trackinfos = TF.grouping_default.EvalWithMetadb(this.list[k]);
						this.current_grouping = properties.TFgrouping_default;
					}
					group_string = trackinfos;
				}
            }

            temp = group_string;

            if(string_compare != temp){
                string_compare = temp;

				if(i>0) {
					if(this.custom_groupby) {
						var groupinfos_rows = TF.grouping.EvalWithMetadb(this.groups[i-1].pl[0]).replace(/\r?\n/gm, ' ').split(" ^^ ");
						this.groups[i-1].firstRow = groupinfos_rows[0];
						this.groups[i-1].secondRow = (groupinfos_rows[1]!="")?groupinfos_rows[1]:this.groups[i-1].pl.Count+(this.groups[i-1].pl.Count>1?" tracks":" track");
					} else {
						this.groups[i-1].firstRow = this.groups[i-1].artist
						this.groups[i-1].secondRow = this.groups[i-1].album;
					}
					this.totalTime += this.groups[i-1].length;
				}

                this.groups[i] = {};
				this.groups_draw.push(i);
                this.groups[i].trackIndex = k;
				this.groups[i].tracktype = TrackType(this.list[k]);

				if(properties.TFgrouping.length > 0) {
					groupinfoscustom = TF.groupinfoscustom.EvalWithMetadb(this.list[k]);
					groupinfoscustom = groupinfoscustom.replace(/\r?\n/gm, ' ').split(" ^^ ");
					this.groups[i].artist = groupinfoscustom[0];
					this.groups[i].album = groupinfoscustom[1];
					this.groups[i].genre = groupinfoscustom[2];
					this.groups[i].date = groupinfoscustom[3];
					this.groups[i].discnb = groupinfoscustom[4];
					this.groups[i].cachekey = process_cachekey(this.list[k]);
				} else {
					if(!this.showFilterBox) arr = trackinfos.replace(/\r?\n/gm, ' ').split(" ^^ ");
					groupinfos = TF.groupinfos.EvalWithMetadb(this.list[k]);
					groupinfos = groupinfos.replace(/\r?\n/gm, ' ').split(" ^^ ");
					this.groups[i].artist = arr[0];
					this.groups[i].album = arr[1];
					this.groups[i].genre = groupinfos[0];
					this.groups[i].date = groupinfos[1];
					this.groups[i].discnb = groupinfos[2];
					this.groups[i].cachekey = process_cachekey(this.list[k],'',groupinfos[3]);
				}

				if(this.groups[i].album=="?") this.groups[i].album="单曲";
				if(this.groups[i].artist=="?") this.groups[i].artist="未知艺术家";
				if(this.groups[i].genre=="?") this.groups[i].genre="";

				if(properties.extractYearFromDate && properties.showdateOverCover) this.groups[i].year = this.groups[i].date.extract_year();

                this.groups[i].pl = plman.GetPlaylistItems(-1);
                this.groups[i].pl.Add(this.list[k]);
                this.groups[i].tr = [];
				this.groups[i].filtered_tr = [];
                this.groups[i].tr.push(trackinfos);
                this.groups[i].length = this.list[k].Length;

                this.groups[i].metadb = this.list[k];
                this.groups[i].tid = -1;
				this.groups[i].mask_applied=false;
                this.groups[i].idx = i;

				if(k==0){
					this.albumName = this.groups[i].album;
					this.artistName = this.groups[i].artist;
					this.genreName = this.groups[i].genre;
					this.date = this.groups[i].date;
				} else {
					if(this.albumName!= "" && this.albumName.toUpperCase()!=this.groups[i].album.toUpperCase()) this.albumName="";
					if(this.artistName!= "" && this.artistName.toUpperCase()!=this.groups[i].artist.toUpperCase()) this.artistName="";
					if(this.genreName!= "" && this.genreName.toUpperCase()!=this.groups[i].genre.toUpperCase()) this.genreName="";
					if(this.date!= "" && this.date.toUpperCase()!=this.groups[i].date.toUpperCase()) this.date="";
				}
				this.groups[i].save_requested=false;
				this.groups[i].load_requested=0;
                i++;
            } else {
                this.groups[i-1].pl.Add(this.list[k]);
                this.groups[i-1].length += this.list[k].Length;
                this.groups[i-1].tr.push(trackinfos);
            }
			if((this.searched_track!=null || this.searched_track_rawpath!="") && !this.found_searched_track)  {
				if(this.searched_track_rawpath!="" && this.searched_track_rawpath==this.list[k].RawPath) {
					this.found_searched_track = true;
					this.searched_track = this.list[k];
				} else if(this.searched_track!=null) this.found_searched_track = this.list[k].Compare(this.searched_track);
				if(this.found_searched_track) {
					this.found_albumIdx=this.groups_draw.length-1;
				}
			}
            k++;currentCallIndex++;
            if(currentCallIndex > 500 && this.gTime.Time > 150){
				string_compare_timeout=string_compare;
				if(this.firstInitialisation) this.get_albums(k, string_compare_timeout);
				else {
					get_albums_timer[get_albums_timer.length] = setTimeout(function(){
						clearTimeout(get_albums_timer[get_albums_timer.length-1]);
						brw.get_albums(k, string_compare_timeout);
					}, 30);
				}
                return;
            }
        }

		if(k==this.totalTracks) {
			if(this.groups.length>0){

				if(this.custom_groupby) {
					var groupinfos_rows = TF.grouping.EvalWithMetadb(this.groups[i-1].pl[0]).split(" ^^ ");
					this.groups[this.groups.length-1].firstRow = groupinfos_rows[0];
					this.groups[this.groups.length-1].secondRow = (groupinfos_rows[1]!="")?groupinfos_rows[1]:this.groups[this.groups.length-1].pl.Count+(this.groups[this.groups.length-1].pl.Count>1?" tracks":" track");
				} else {
					this.groups[this.groups.length-1].firstRow = this.groups[this.groups.length-1].artist
					this.groups[this.groups.length-1].secondRow = this.groups[this.groups.length-1].album;
				}

				this.totalTime += this.groups[this.groups.length-1].length;
				if(this.searched_track!=null && this.found_albumIdx>-1) {
					this.seek_track(this.searched_track, this.found_albumIdx);
					this.found_albumIdx=-1;
				} else if(!this.found_searched_track){
					scroll = scroll_ = 0; gbScrollStop();
				}
			}

			this.finishLoading = true;
			this.get_metrics_called	= false;
			this.firstInitialisation=false;
			if(properties.showheaderbar) g_headerbar.setDisplayedInfo();
			this.list = undefined;

		}
        this.rowsCount = Math.ceil(this.groups.length / this.totalColumns);
        g_scrollbar.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount, scroll);
        repaint_main1 = repaint_main2;
		this.dontFlashNowPlaying=false;
		this.searched_track=null;
		this.searched_track_rawpath = "";
    }
	this.refreshDates = function() {
		for(var i = 0;i < this.groups.length;i++){
			delete this.groups[i].dateWidth;
			delete this.groups[i].dateHeight;
			delete this.dateCircleBG;
			if(properties.extractYearFromDate) this.groups[i].year = this.groups[i].date.extract_year();
		}
	}
	this.getPlaybackPlaylist = function() {
		g_avoid_on_playlists_changed = true;
		var isPlaybackPlaylistFound = false;
		var total = plman.PlaylistCount;
		for (var i = 0; i < total; i++) {
			if(plman.GetPlaylistName(i) == globalProperties.playing_playlist) {
				var PlaybackPlaylistIndex = i;
				isPlaybackPlaylistFound = true;
				break;
			}
		}
		if(!isPlaybackPlaylistFound) {
			plman.CreatePlaylist(total, globalProperties.playing_playlist);
			plman.MovePlaylist(total, 0);
			PlaybackPlaylistIndex = 0;
		}
		g_avoid_on_playlists_changed = false;
		return PlaybackPlaylistIndex;
	}
	this.getSelectionPlaylist = function() {
		g_avoid_on_playlists_changed = true;
		var isSelectionPlaylistFound = false;
		var total = plman.PlaylistCount;
		for (var i = 0; i < total; i++) {
			if(plman.GetPlaylistName(i) == globalProperties.selection_playlist) {
				var SelectionPlaylistIndex = i;
				isSelectionPlaylistFound = true;
				break;
			}
		}
		if(!isSelectionPlaylistFound) {
			plman.CreatePlaylist(total, globalProperties.selection_playlist);
			plman.MovePlaylist(total, 0);
			SelectionPlaylistIndex = 0;
		}
		g_avoid_on_playlists_changed = false;
		return SelectionPlaylistIndex;
	}
	this.getWholeLibraryPlaylist = function() {
		g_avoid_on_playlists_changed = true;
		var isWholeLibraryPlaylistFound = false;
		var total = plman.PlaylistCount;
		for (var i = 0; i < total; i++) {
			if(plman.GetPlaylistName(i) == globalProperties.whole_library) {
				var WholeLibraryPlaylistIndex = i;
				isWholeLibraryPlaylistFound = true;
				break;
			}
		}
		if(!isWholeLibraryPlaylistFound) {
			plman.CreateAutoPlaylist(total, globalProperties.whole_library, "ALL ", "%artist% | %album% | $if(%album%,%date%,'9999') | %tracknumber% | %title%", 1);
			plman.MovePlaylist(total, 0);
			WholeLibraryPlaylistIndex = 0;
		}
		g_avoid_on_playlists_changed = false;
		return WholeLibraryPlaylistIndex;
	}
	this.setSourcePlaylist = function() {
		this.SourcePlaylistIdx = this.calculateSourcePlaylist();
	}
	this.calculateSourcePlaylist = function() {
		var new_SourcePlaylistIdx = -1;
		var old_g_avoid_on_playlists_changed = g_avoid_on_playlists_changed;
		g_avoid_on_playlists_changed = true;

		if((!properties.showInLibrary && !getRightPlaylistState()) || this.followActivePlaylist_temp){
			new_SourcePlaylistIdx = plman.ActivePlaylist;
			this.followActivePlaylist = (properties.followNowPlaying && !getRightPlaylistState());
			this.followActivePlaylist_temp = false;
		} else if(properties.showInLibrary && !libraryfilter_state.isActive()){
			var active_playlist_name = plman.GetPlaylistName(plman.ActivePlaylist);
			if(active_playlist_name==globalProperties.whole_library) {
				new_SourcePlaylistIdx = plman.ActivePlaylist;
				this.followActivePlaylist = true;
			} else if(active_playlist_name==globalProperties.playing_playlist) {
				new_SourcePlaylistIdx = this.getWholeLibraryPlaylist();
				this.followActivePlaylist = true;
			} else if(window.IsVisible){
				new_SourcePlaylistIdx = this.getSelectionPlaylist();
				this.followActivePlaylist = false;
			} else {
				new_SourcePlaylistIdx = this.getWholeLibraryPlaylist();
				this.followActivePlaylist = true;
			}
		} else if(properties.showInLibrary && libraryfilter_state.isActive()){
			new_SourcePlaylistIdx = this.getSelectionPlaylist();
			this.followActivePlaylist = false;
		}
		if (new_SourcePlaylistIdx<0 && properties.followActivePlaylist){
			this.followActivePlaylist = true;
		} else if(new_SourcePlaylistIdx<0 && properties.lockOnFullLibrary) {
			new_SourcePlaylistIdx = this.getWholeLibraryPlaylist();
			this.followActivePlaylist = false;
		} else if(new_SourcePlaylistIdx<0){
			new_SourcePlaylistIdx = plman.ActivePlaylist;
		}
		g_avoid_on_playlists_changed = old_g_avoid_on_playlists_changed;

		return new_SourcePlaylistIdx;
	}
	this.getSourcePlaylist = function() {
		return this.SourcePlaylistIdx;
	}
    this.populate = function(call_id, force_sorting, keep_showlist, playlistIdx) {
		force_sorting = typeof force_sorting !== 'undefined' ? force_sorting : false;
		keep_showlist = typeof keep_showlist !== 'undefined' ? keep_showlist : false;
		playlistIdx = typeof playlistIdx !== 'undefined' ? playlistIdx : -1;
		this.force_sorted = force_sorting;
		this.currentSorting = "";
		this.currently_sorted=false;
		this.activeIndexFirstClick=-1;
		this.activeTextIndex=-1;
		this.activeIndex=-1;
		this.dontRetractOnMouseUp=false;

		if(!globalProperties.loaded_covers2memory) g_image_cache.resetAll();

        if(playlistIdx<0) {
			this.SourcePlaylistIdx = this.calculateSourcePlaylist();
		} else {
			this.SourcePlaylistIdx = playlistIdx;
			this.followActivePlaylist = true;
		}
		if(keep_showlist && g_showlist.rows_.length>0 && g_showlist.idx>-1 && !FocusOnNowPlaying){
			var first_selected_row = g_showlist.getFirstSelectedRow();
			this.searched_track = first_selected_row.metadb;
		} else if((this.SourcePlaylistIdx==plman.PlayingPlaylist || FocusOnNowPlaying) && !this.searched_track){
			this.searched_track = fb.GetNowPlaying();
		}
		g_showlist.close();

		g_history.saveCurrent();

        this.list = plman.GetPlaylistItems(this.SourcePlaylistIdx);
		this.playlistName = plman.GetPlaylistName(this.SourcePlaylistIdx);
		this.playlistItemCount = this.list.Count;
		this.showFilterBox = properties.showFilterBox;
		if((force_sorting || properties.TFsorting.length > 0 || properties.TFsorting_default.length > 0) && !this.dont_sort_on_next_populate)
			 this.sortAccordingToProperties(force_sorting);
        if(this.playlistName == globalProperties.whole_library && properties.TFsorting.length == 0 && properties.TFsorting_default.length == 0 && !this.dont_sort_on_next_populate){
            try {
                this.list.OrderByFormat(gbCachedTF("%album artist%|%album%|%discnumber%|%tracknumber%|%date%|%title%"), 1);
                this.currently_sorted = true;
            } catch(eWholeLibSort) {}
        }
        this.get_albums();
		this.dont_sort_on_next_populate = false;
		this.previousPlaylistIdx = this.SourcePlaylistIdx;
		FocusOnNowPlaying = false;
    }
	this.sortAccordingToProperties = function(force_sorting) {
		if((properties.TFsorting!=properties.TFsorting_default && force_sorting) || properties.TFsorting_default==""){
			sort_order = properties.TFsorting.split("#");
			this.currentSorting = properties.TFsorting;
		} else {
			sort_order = properties.TFsorting_default.split("#");
			this.currentSorting = properties.TFsorting_default;
		}
		try{
			if(sort_order[1] != parseInt(sort_order[1], 10)) sort_order[1]=1;
		} catch (e){sort_order[1]=1}
		if(properties.SortDescending) sort_order[1]=sort_order[1]*-1
		try{
			this.list.OrderByFormat(gbCachedTF(sort_order[0]),sort_order[1]);
			this.currently_sorted=true;
		} catch(e) {this.currently_sorted=false;}
	}
    this.refresh_thumbnails = function () {
		this.coverMask = false;
		this.dateCircleBG = false;
		g_thumb_order = [];
		for(var i = 0;i < this.groups.length;i++){
			this.groups[i].cover_img_thumb=null;
			this.groups[i].cover_glyph_rgb=undefined;
			this.groups[i].mask_applied=false;
			this.groups[i].tid=-1;
			this.groups[i].thumb_created = false;
		}
	}
    this.refresh_shadows = function () {
		g_showlist.cover_shadow = null;
		this.cover_shadow = null;
		this.cover_shadow_hover = null;
	}
    this.refresh_one_image = function (albumIndex) {
		this.groups[albumIndex].cover_img=null;
		if(g_showlist.idx == albumIndex) g_showlist.showlist_img=null;
		this.groups[albumIndex].mask_applied=false;
		this.groups[albumIndex].thumb_created = false;
		this.groups[albumIndex].cover_img_thumb=null;
		this.groups[albumIndex].cover_glyph_rgb=undefined;
		this.groups[albumIndex].tid=-1;
		this.groups[albumIndex].load_requested = 0;
		g_image_cache.reset(this.groups[albumIndex].cachekey);
	}
    this.refresh_all_images = function () {
		this.coverMask = false;
		this.dateCircleBG = false;
		for(var i = 0;i < this.groups.length;i++){
			this.groups[i].cover_img=null;
			g_showlist.showlist_img=null;
			this.groups[i].thumb_created = false;
			this.groups[i].cover_img_thumb=null;
			this.groups[i].cover_glyph_rgb=undefined;
			this.groups[i].mask_applied=false;
			this.groups[i].tid=-1;
			this.groups[i].load_requested = 0;
		}
		brw.repaint();
	}
	this.freeMemory = function () {
		this.refresh_all_images();
	}
    this.GetAllFilteredTracks = function () {
		if(properties.filterBox_filter_tracks && g_filterbox.isActive){
			var playlist = new FbMetadbHandleList();
			for(var idx = 0;idx < this.groups.length;idx++){		
				for(var i = 0; i < brw.groups[idx].filtered_tr.length; i++) {
					playlist.Add(brw.groups[idx].pl[brw.groups[idx].filtered_tr[i]]);
				}
			}
			return playlist;
		}
		else return plman.GetPlaylistItems(brw.getSourcePlaylist());
	}	
	this.GetFilteredTracks = function(idx){
		if(properties.filterBox_filter_tracks && g_filterbox.isActive){
			var playlist = new FbMetadbHandleList();		
			for(var i = 0; i < brw.groups[idx].filtered_tr.length; i++) {
				playlist.Add(brw.groups[idx].pl[brw.groups[idx].filtered_tr[i]]);
			}
			return playlist;
		}
		else return brw.groups[idx].pl;
	}
	this.GetAlbumCover = function(idx){
		var img_thumb = null;
		var img_full = null;

		if (isImage(this.groups[idx].cover_img)) {
			img_thumb = FormatCover(this.groups[idx].cover_img, this.coverRealWith+(properties.CoverGridNoText?2:0), this.coverRealWith+(properties.CoverGridNoText?2:0), false, "GetAlbumCover1");
		} else {
			var nowMs = new Date().getTime();
			if (EOLE_GB_FASTPATH && this.groups[idx].noCoverAt && nowMs - this.groups[idx].noCoverAt < 600) return;
			img_full = g_image_cache.hit(this.groups[idx].metadb, idx, false, this.groups[idx].cachekey, false, true);
			if (img_full === "loading") return;    
			if (isImage(img_full)) {
				this.groups[idx].cover_img = img_full;
				this.groups[idx].noCoverAt = 0;
				img_thumb = FormatCover(this.groups[idx].cover_img, this.coverRealWith+(properties.CoverGridNoText?2:0), this.coverRealWith+(properties.CoverGridNoText?2:0), false, "GetAlbumCover2");
			} else {
				this.groups[idx].noCoverAt = nowMs;
			}
		}
		this.groups[idx].cover_img_thumb = img_thumb;
		this.groups[idx].cover_glyph_rgb = eoleCoverSampleRGB(img_thumb);
	}
	this.SetAlbumCoverColorScheme = function(idx){
		if (isImage(this.groups[idx].cover_img_thumb)) {
			main_color = this.groups[idx].cover_img_thumb.GetColourScheme(1);

			var tmp_HSL_colour = RGB2HSL(main_color[0]);
			if(tmp_HSL_colour.L>30){
				var new_H = tmp_HSL_colour.H;
				var new_S = Math.min(85,tmp_HSL_colour.S);
				var new_L = Math.max(70,tmp_HSL_colour.L+(100-tmp_HSL_colour.L)/3);
				this.groups[idx].CoverMainColor = HSL2RGB(new_H, new_S, 40, "RGB");
			} else {
				this.groups[idx].CoverMainColor = main_color[0];
			}
		} else {
			this.groups[idx].CoverMainColor = colors.cover_hoverOverlay;
		}
	}
    this.DefineDateCircleBG = function(size,index){
		if(properties.showdateOverCover || properties.showDiscNbOverCover){
			var dateCircleBG = gdi.CreateImage(size, size);
			dg = dateCircleBG.GetGraphics();
			dg.SetSmoothingMode(2);
			dg.FillEllipse(-Math.round(size/3), -size+1+this.groups[index].dateHeight, Math.round(size*5/3), size, colors.cover_date_bg);
			dateCircleBG.ReleaseGraphics(dg);
			dateCircleBG.ApplyMask(this.coverMask);
			this.dateCircleBG = dateCircleBG;
		}
	}
    this.DefineCircleMask = function(size){
		var Mimg = gdi.CreateImage(size, size);
		gb = Mimg.GetGraphics();
		gb.FillSolidRect(0, 0, size, size, GetGrey(255));
		gb.SetSmoothingMode(2);
		gb.FillEllipse(1, 1, size-2, size-2, GetGrey(0));
		Mimg.ReleaseGraphics(gb);
		this.coverMask = Mimg;
	}
    this.DefineRoundMask = function(size){
		this.coverMask = gbCreateRoundedRectMask(size, size, roundRadiusPx(size));
	}
	this.GetRoundHoverOverlay = function(color){
		var size = this.coverRealWith;
		var key = size + ':' + roundRadiusPx(size) + ':' + color;
		if(this.roundOverlayCache && this.roundOverlayCacheKey === key) return this.roundOverlayCache;
		if(!this.coverMask) this.DefineRoundMask(size);
		var ov = gdi.CreateImage(size, size);
		var og = ov.GetGraphics();
		og.FillSolidRect(0, 0, size, size, color);
		ov.ReleaseGraphics(og);
		ov.ApplyMask(this.coverMask);
		this.roundOverlayCache = ov;
		this.roundOverlayCacheKey = key;
		return ov;
	}
	this.GetRoundBorder = function(color){
		var size = this.coverRealWith;
		var key = size + ':' + roundRadiusPx(size) + ':' + color;
		if(this.roundBorderCache && this.roundBorderCacheKey === key) return this.roundBorderCache;
		var mask = gbCreateRoundedRectRingMask(size, size, roundRadiusPx(size), 1);
		var bimg = gdi.CreateImage(size, size);
		var bg = bimg.GetGraphics();
		bg.FillSolidRect(0, 0, size, size, color);
		bimg.ReleaseGraphics(bg);
		bimg.ApplyMask(mask);
		this.roundBorderCache = bimg;
		this.roundBorderCacheKey = key;
		return bimg;
	}
	this.FormatThumb = function(idx){
		if(this.groups[idx].thumb_created) return;
		var cover =  this.groups[idx].cover_img_thumb;
		var _thumbShape = (properties.circleMode && !properties.CoverGridNoText) ? 1 : (properties.roundedMode && !properties.CoverGridNoText) ? 2 : 0;
		if(!this.groups[idx].mask_applied && _thumbShape!==0){
			if(!this.coverMask){
				if(_thumbShape===1) this.DefineCircleMask(this.coverRealWith);
				else this.DefineRoundMask(this.coverRealWith);
			}
			width = cover.Width;
			height = cover.Height;
			if(_thumbShape===2 && width===this.coverMask.Width && height===this.coverMask.Height)
				coverMask = this.coverMask;
			else if(_thumbShape===2)
				coverMask = gbCreateRoundedRectMask(width, height, roundRadiusPx(Math.min(width, height)));
			else
				coverMask = this.coverMask.Resize(width, height, 7);
			cover.ApplyMask(coverMask);
			this.groups[idx].mask_applied = true;
		}
		var Thumb = gdi.CreateImage(this.coverRealWith+28, this.coverRealWith+28);
		gb = Thumb.GetGraphics();
			if(properties.showCoverShadow && properties.CoverShadowOpacity>0) {
				if(!this.cover_shadow || this.cover_shadow==null) this.cover_shadow = createCoverShadowStack(this.coverRealWith, this.coverRealWith, colors.cover_shadow,10, (properties.circleMode && !properties.CoverGridNoText)?1:((properties.roundedMode && !properties.CoverGridNoText)?2:0));
				gb.DrawImage(this.cover_shadow, 0, 0, this.coverRealWith+20, this.coverRealWith+20, 0, 0, this.cover_shadow.Width, this.cover_shadow.Height);
			}
			if(properties.CoverGridNoText)
				gb.DrawImage(cover, 8, 8, this.coverRealWith, this.coverRealWith, 1, 1, cover.Width-2, cover.Height-2);			
			else {
				gb.DrawImage(cover, 8, 8, this.coverRealWith, this.coverRealWith, 0, 0, cover.Width, cover.Height);	
				if(properties.circleMode)
					gb.DrawEllipse(9, 9, this.coverRealWith-2, this.coverRealWith-2, 1.0, colors.cover_rectline);
				else if(properties.roundedMode)
					gb.DrawImage(this.GetRoundBorder(colors.cover_rectline), 8, 8, this.coverRealWith, this.coverRealWith, 0, 0, this.coverRealWith, this.coverRealWith);
				else
					gb.DrawRect(8, 8, this.coverRealWith-1, this.coverRealWith-1, 1.0, colors.cover_rectline);
			}	

			var overlayTxt = "";
			if(properties.showDiscNbOverCover && this.groups[idx].discnb!="?") {
				if(this.groups[idx].discnb!="?") overlayTxt = this.groups[idx].discnb;
			}
			if(properties.showdateOverCover && this.groups[idx].date!="?") {
				if(properties.extractYearFromDate) overlayTxt += ((overlayTxt!="")?" - ":"")+this.groups[idx].year;
				else overlayTxt += ((overlayTxt!="")?" - ":"")+this.groups[idx].date;
			}
			if(overlayTxt!=""){
				try{
					if(typeof this.groups[idx].dateWidth == 'undefined') {
						var string_size = gb.MeasureString(overlayTxt, this.fontDate,8, 8,this.coverRealWith, this.coverRealWith);
						this.groups[idx].dateWidth=string_size.Width+8;
						this.groups[idx].dateHeight=string_size.Height+2;
						if(this.groups[idx].dateWidth>this.coverRealWith) this.groups[idx].dateWidth=this.coverRealWith;
					}
				} catch (e) {   }
				if(properties.circleMode && !properties.CoverGridNoText) {
					if(!this.dateCircleBG) this.DefineDateCircleBG(this.coverRealWith,idx); 
					gb.DrawImage(this.dateCircleBG,8,8, this.dateCircleBG.Width, this.dateCircleBG.Height, 0, 0, this.dateCircleBG.Width, this.dateCircleBG.Height);
					gb.SetTextRenderingHint(5);
					gb.DrawString(overlayTxt,  this.fontDate,  colors.cover_date_txt, 12+Math.round((this.coverRealWith-this.groups[idx].dateWidth)/2), 10, this.coverRealWith, this.groups[idx].dateHeight,  0x00004000)
				}
				else {
					gb.FillSolidRect(8, 8, this.groups[idx].dateWidth, this.groups[idx].dateHeight, colors.cover_date_bg);
					gb.SetTextRenderingHint(5);
					gb.DrawString(overlayTxt, this.fontDate, colors.cover_date_txt, 12, 9, this.groups[idx].dateWidth, this.groups[idx].dateHeight, 0x00004000);
				}
			}							
		Thumb.ReleaseGraphics(gb);
		this.groups[idx].cover_img_thumb = Thumb;
		this.groups[idx].thumb_created = true;
		this.TouchThumb(idx);

	}
	this.TouchThumb = function(idx){
		if(!EOLE_GB_FASTPATH) return;
		var at = g_thumb_order.indexOf(idx);
		if(at >= 0) g_thumb_order.splice(at, 1);
		g_thumb_order.push(idx);
		while(g_thumb_order.length > THUMB_CACHE_MAX){
			var dead = g_thumb_order.shift();
			if(dead === idx) continue;
			var dg = this.groups[dead];
			if(!dg) continue;
			dg.cover_img_thumb = null;
			dg.thumb_created = false;
		}
	}
	this.PrepareThumb = function(idx){
		try{
			var g = this.groups[idx];
			if(!g || g.thumb_created) return true;
			if(g.cover_img_thumb == null) this.GetAlbumCover(idx);
			var t = g.cover_img_thumb;
			if(t == null || typeof t == "string") return false;
			this.FormatThumb(idx);
			return true;
		}catch(e){ return false; }
	}
	this.PrefetchRows = function(fromIdx, count){
		try{
			var n = Math.min(this.groups_draw.length, fromIdx + count);
			for(var i = fromIdx; i < n; i++){
				var lid = this.groups_draw[i];
				if(lid == null) continue;
				if(!this.groups[lid] || this.groups[lid].thumb_created) continue;
				this.PrepareThumb(lid);
			}
		}catch (e) {   }
	}
    this.draw = function(gr) {
        if(repaint_main || repaint_f || !repaintforced){
            repaint_main = false;
            repaint_f = false;
            repaintforced = false;
            gr.SetTextRenderingHint(globalProperties.TextRendering);

            var rowPosition = 0;
            var ax, ay, by, rowStart, row, coverTop;
            var aw = this.coverRealWith;
			var awhalf = this.coverHalfWidth;
            var firstalbum_x = this.x + this.marginLR + Math.floor((this.thumbnailWidth-this.coverRealWith)/2);
            var firstalbum_y = Math.floor(this.y + this.marginTop - scroll_);

			if(this.groups_draw.length==1 && g_showlist.idx<0 && properties.expandInPlace) {
				g_showlist.calcHeight(this.groups[this.groups_draw[0]].pl, 0, 0, true, false);
				g_showlist.reset(this.groups_draw[0], 0);
			}
            if(this.groups_draw.length <= this.totalRowsVis*this.totalColumns) {
                var start_ = 0;
                var end_ = this.groups_draw.length;
            } else {
				if(g_showlist.idx>-1 && scroll_ > g_showlist.y+g_showlist.h){
					var start_ = Math.round((scroll_ - g_showlist.h)/this.rowHeight - 0.6) * this.totalColumns;
				} else {
					var start_ = Math.round(scroll_/this.rowHeight - 0.6) * this.totalColumns;
				}
                var end_ = Math.round((scroll_ + wh)/this.rowHeight) * this.totalColumns;
					end_ = end_ + this.totalColumns;
                if(this.groups_draw.length < end_) end_ = this.groups_draw.length;
				if(start_ < 0) start_ = 0;
            }

            if(g_showlist.idx > -1) {
                g_showlist.delta = g_showlist.nbRows;
                rowStart = Math.floor(start_/this.totalColumns);
                if(rowStart > g_showlist.rowIdx + 1) start_ -= this.totalColumns*Math.floor(g_showlist.delta);
                if(start_ < 0) start_ = 0;
                g_showlist.delta_ = Math.ceil((g_showlist.delta_ < g_showlist.delta*this.rowHeight) ? g_showlist.delta_ + (g_showlist.delta*this.rowHeight - g_showlist.delta_) * (1-properties.smooth_expand_value) : g_showlist.delta*this.rowHeight);

            } else {
                g_showlist.delta_ = Math.ceil((g_showlist.delta_ > 5) ? g_showlist.delta_ - (g_showlist.delta_ * (1-properties.smooth_expand_value)) : 0);
                if(g_showlist.delta_ == 0) {
                    g_showlist.delta = 0;
                    g_showlist.rowIdx = -1;
                }
            }
			if(!this.get_metrics_called)
				this.get_metrics(gr);

            g_end = end_;

			var boxBottom = this.headerBarHeight;
			if(properties.showheaderbar && this.showFilterBox && g_filterbox && g_filterbox.inputbox.visible) {
				boxBottom = Math.max(boxBottom, cFilterBox.y + cFilterBox.h);
			}
			var coverClipTop = Math.min(boxBottom, this.y + this.marginTop + Math.max(0, this.CoverMarginTop - 8));
			var drawCoverBelow = function(img, dx, dy, dsize) {
				if(!img || !img.Width || !img.Height) return;
				var cut = coverClipTop - dy;
				if(cut <= 0) {
					gr.DrawImage(img, dx, dy, dsize, dsize, 0, 0, img.Width, img.Height);
					return;
				}
				if(cut >= dsize) return;
				var sy = Math.round(cut * img.Height / dsize);
				if(sy < 0) sy = 0;
				if(sy >= img.Height) return;
				gr.DrawImage(img, dx, coverClipTop, dsize, dsize - cut, 0, sy, img.Width, img.Height - sy);
			};

			if(properties.animateShowNowPlaying && cNowPlaying.flashEnable && this.isPlayingIdx>-1) {
				if(this.ellipse_size==0){
					this.ellipse_size = this.coverRealWith;
				} else this.ellipse_size+=4*(cNowPlaying.flashCover?-1:1);
				var row = Math.floor(this.isPlayingIdx/this.totalColumns);
				var column = ((this.isPlayingIdx % this.totalColumns)) * this.thumbnailWidth;

				ax = firstalbum_x + column;
				ay = firstalbum_y + (row * this.rowHeight);
				coverTop = ay + this.CoverMarginTop;

				if(coverTop - 8 >= coverClipTop) gr.FillEllipse(ax+1-Math.round((this.ellipse_size-this.coverRealWith)/2), coverTop+1-Math.round((this.ellipse_size-this.coverRealWith)/2), this.ellipse_size-2, this.ellipse_size-2, colors.nowplaying_animation_circle);
			}

            for(var i = start_;i < end_;i++){
				row = Math.floor(i/this.totalColumns);
				loop_id = this.groups_draw[i];
				ax = firstalbum_x + (rowPosition * this.thumbnailWidth);
				ay = firstalbum_y + (row * this.rowHeight);

				if(g_showlist.delta_ > 0) {
					if(row > g_showlist.rowIdx) {
						ay = ay + g_showlist.delta_;
					}
				}

				if(!this.groups[loop_id].thumb_created) {
					if(EOLE_GB_FASTPATH) this.PrepareThumb(loop_id);
					else if(this.groups[loop_id].cover_img_thumb==null) this.GetAlbumCover(loop_id);
				}

				if(ay >= (0 - this.rowHeight) && ay < this.y + this.h) {
					coverTop = ay + this.CoverMarginTop;
					this.groups[loop_id].x = ax;
					this.groups[loop_id].y = coverTop;
				if(coverTop - 8 < coverClipTop) {
					if(this.groups[loop_id].cover_img_thumb!=null && typeof this.groups[loop_id].cover_img_thumb != "string") {
						this.FormatThumb(loop_id);
						drawCoverBelow(this.groups[loop_id].cover_img_thumb, ax-8, coverTop-8, this.coverRealWith+28);
						if(properties.CoverGridNoText){
							this.groups[loop_id].text_y = coverTop;
							this.groups[loop_id].showToolTip = true;
						}
					} else if(this.groups[loop_id].cover_img_thumb=="no_cover") {
						drawCoverBelow(globalProperties.nocover_img, ax, coverTop, this.coverRealWith);
					}
				} else if(this.groups[loop_id].cover_img_thumb!=null && typeof this.groups[loop_id].cover_img_thumb != "string") {

					this.FormatThumb(loop_id);
					gr.DrawImage(this.groups[loop_id].cover_img_thumb, ax-8, coverTop-8, this.coverRealWith+28, this.coverRealWith+28, 0, 0,this.groups[loop_id].cover_img_thumb.Width, this.groups[loop_id].cover_img_thumb.Height);
						if(properties.CoverGridNoText){
							this.groups[loop_id].text_y = coverTop;
							this.groups[loop_id].showToolTip = true;
						}
						var _gbGroup = this.groups[loop_id];
						var _gbRGB = gbGroupCoverGlyphRGB(_gbGroup);
						var _gbIsRound = (properties.circleMode && !properties.CoverGridNoText) || (properties.roundedMode && !properties.CoverGridNoText);
						var _gbGradAlpha = ((colors.covergrad_hoverOverlay >>> 24) & 255);
						var _gbGradOverlay = GetGrey(0, Math.round(_gbGradAlpha * 0.5));
						var _gbPlayOverlay = _gbIsRound ? colors.cover_ellipse_hover : _gbGradOverlay;
						var _gbArrowOverlay = _gbIsRound ? colors.cover_hoverOverlay : _gbGradOverlay;
						var _gbPlayColor = eoleCoverGlyphColorFromRGB(_gbRGB, properties.darklayout, _gbPlayOverlay);
						var _gbArrowColor = eoleCoverGlyphColorFromRGB(_gbRGB, properties.darklayout, _gbArrowOverlay);

						if((!properties.expandInPlace || this.groups_draw.length==1) && ((i == this.activeIndex && this.activeRow>-1) || i==this.album_Rclicked_index)) {
							if(!(properties.circleMode && !properties.CoverGridNoText) && !(properties.roundedMode && !properties.CoverGridNoText)){
								gr.FillGradRect(ax, coverTop, this.coverRealWith, this.coverRealWith, 91, colors.covergrad_hoverOverlay, GetGrey(0,0), 0);
								gbDrawCoverPlayTriangle(gr, ax + awhalf - 20, coverTop + awhalf - 20, _gbPlayColor);
							} else {
								gr.SetSmoothingMode(2);
								if(properties.roundedMode && !properties.CoverGridNoText){
									var hoverOv = this.GetRoundHoverOverlay(colors.cover_ellipse_hover);
									if(hoverOv) gr.DrawImage(hoverOv, ax, coverTop, this.coverRealWith, this.coverRealWith, 0, 0, hoverOv.Width, hoverOv.Height);
								}else{
									gr.FillEllipse(ax, coverTop, this.coverRealWith, this.coverRealWith, colors.cover_ellipse_hover);
								}
								gr.SetSmoothingMode(0);
								gbDrawCoverPlayTriangle(gr, ax + awhalf - 20, coverTop + awhalf - 20, _gbPlayColor);
							}
							if((i == this.activeIndex && this.activeRow>-1) && !(g_cursor.getActiveZone()=="cover"+i)){
								g_cursor.setCursor(IDC_HAND,"cover"+i);
							}
						}
						else if(((i == this.activeIndex && this.activeRow>-1) || i==this.album_Rclicked_index)) {
							if(!(g_cursor.getActiveZone()=="cover"+i)){
								g_cursor.setCursor(IDC_HAND,"cover"+i);
							}
							if(!(properties.circleMode && !properties.CoverGridNoText) && !(properties.roundedMode && !properties.CoverGridNoText)){
								gr.FillGradRect(ax, coverTop, this.coverRealWith, this.coverRealWith, 91, colors.covergrad_hoverOverlay, GetGrey(0,0), 0);
							} else {
								gr.SetSmoothingMode(2);
								if(properties.roundedMode && !properties.CoverGridNoText){
									var hoverOvRef = this.GetRoundHoverOverlay(colors.cover_hoverOverlay);
									if(hoverOvRef) gr.DrawImage(hoverOvRef, ax, coverTop, this.coverRealWith, this.coverRealWith, 0, 0, hoverOvRef.Width, hoverOvRef.Height);
								}else{
									gr.FillEllipse(ax, coverTop, this.coverRealWith-1, this.coverRealWith-1, colors.cover_hoverOverlay);
								}
								gr.SetSmoothingMode(0);
							}

							var cglyph = (i == g_showlist.idx) ? cover.retract_img : cover.extend_img;
							if (cglyph && cglyph.glyph) {
								var cs = eoleGlyphPx(22);
								var cf = buttonGlyphFont(eoleGlyphPx(cglyph.size || 20));
								if (cf) gr.DrawText(String.fromCharCode(cglyph.glyph), cf, _gbArrowColor,
									Math.round(ax + awhalf - cs / 2), Math.round(coverTop + awhalf - cs / 2), cs, cs,
									0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
							} else if (i == g_showlist.idx) {
								var _cszR = eoleGlyphPx(22); gr.DrawImage(cover.retract_img, Math.round(ax + awhalf - _cszR / 2), Math.round(coverTop + awhalf - _cszR / 2), _cszR, _cszR, 0, 0, 22, 22);
							} else {
								var _cszE = eoleGlyphPx(22); gr.DrawImage(cover.extend_img, Math.round(ax + awhalf - _cszE / 2), Math.round(coverTop + awhalf - _cszE / 2), _cszE, _cszE, 0, 0, 22, 22);
							}
						} else if(this.activeIndex<0 && g_cursor.getActiveZone()=="cover"+i) {
							g_cursor.setCursor(IDC_ARROW,25);
						}

					} else if (this.groups[loop_id].cover_img_thumb=="no_cover") {
						gr.DrawImage(globalProperties.nocover_img, ax, coverTop, this.coverRealWith, this.coverRealWith, 0, 0, globalProperties.nocover_img.Width, globalProperties.nocover_img.Height);
						if(!(properties.circleMode && !properties.CoverGridNoText) && !(properties.roundedMode && !properties.CoverGridNoText))
							gr.DrawRect(ax, coverTop, this.coverRealWith-1, this.coverRealWith-1, 1.0, colors.cover_nocover_rectline);
						else
							if(properties.roundedMode && !properties.CoverGridNoText){gr.DrawImage(this.GetRoundBorder(colors.cover_nocover_rectline), ax, coverTop, this.coverRealWith, this.coverRealWith, 0, 0, this.coverRealWith, this.coverRealWith);}else{gr.DrawEllipse(ax+1, coverTop+1, this.coverRealWith-2, this.coverRealWith-2, 1.0, colors.cover_nocover_rectline);}
					} else {
						if(!(properties.circleMode && !properties.CoverGridNoText) && !(properties.roundedMode && !properties.CoverGridNoText))
							gr.DrawRect(ax, coverTop, this.coverRealWith-1, this.coverRealWith-1, 1.0, colors.cover_nocover_rectline);
						else
							if(properties.roundedMode && !properties.CoverGridNoText){gr.DrawImage(this.GetRoundBorder(colors.cover_nocover_rectline), ax, coverTop, this.coverRealWith, this.coverRealWith, 0, 0, this.coverRealWith, this.coverRealWith);}else{gr.DrawEllipse(ax+1, coverTop+1, this.coverRealWith-2, this.coverRealWith-2, 1.0, colors.cover_nocover_rectline);}
					}

					if(!properties.CoverGridNoText){
						try {
							this.groups[loop_id].text_y = coverTop + this.coverRealWith + 6;
							var space_between_lines = 2;
							this.groups[loop_id].showToolTip = ( (this.groups[loop_id].firstRowLength > this.coverRealWith) || (this.groups[loop_id].secondRowLength > this.coverRealWith) )

						if(this.groups[loop_id].text_y >= coverClipTop)
							gr.DrawText(this.groups[loop_id].firstRow, g_font.plus2, colors.normal_txt, ax, this.groups[loop_id].text_y, this.coverRealWith, 50+eoleFontPx(g_fsize), ((properties.centerText | properties.circleMode)?DT_CENTER:DT_LEFT) | DT_TOP | DT_END_ELLIPSIS | DT_NOPREFIX);

						if(this.groups[loop_id].text_y + this.firstRowHeight + space_between_lines >= coverClipTop)
							gr.DrawText(this.groups[loop_id].secondRow, g_font.plus1, colors.faded_txt, ax, this.groups[loop_id].text_y + this.firstRowHeight + space_between_lines, this.coverRealWith, 50+eoleFontPx(g_fsize), ((properties.centerText | properties.circleMode)?DT_CENTER:DT_LEFT) | DT_TOP | DT_END_ELLIPSIS | DT_NOPREFIX);

							if(typeof this.groups[loop_id].firstRowLength == 'undefined') this.groups[loop_id].firstRowLength = gr.CalcTextWidth(this.groups[loop_id].firstRow,g_font.plus2);
							if(typeof this.groups[loop_id].secondRowLength == 'undefined') this.groups[loop_id].secondRowLength = gr.CalcTextWidth(this.groups[loop_id].secondRow,g_font.normal);
						} catch (e) {   }
					}
				}
				if(rowPosition == this.totalColumns - 1) {
					rowPosition = 0;
				} else {
					rowPosition++;
				}

            }
			try { if(EOLE_GB_FASTPATH && EOLE_GB_PREFETCH && !isScrolling) this.PrefetchRows(end_, 3); } catch (ePf) {   }

            clipListArea(gr, this.headerBarHeight);
            try { g_showlist.draw(gr); } finally { unclipListArea(gr); }

			if(properties.showheaderbar) {
				g_headerbar.draw(gr);
				if(this.showFilterBox && g_filterbox.inputbox.visible) {
					g_filterbox.draw(gr, g_headerbar.mainTxtX, cFilterBox.y - Math.round((cFilterBox.h - g_headerbar.h) / 2));
				}
			}

            if(properties.DragToPlaylist) {
                if(g_plmanager.isOpened) g_plmanager.draw(gr);
            }

			if(g_resizing.isResizing()) {
				if(g_resizing.resizing_right_active) gr.FillSolidRect(ww-1, 0, 1, wh, colors.dragdrop_marker_line);
				else gr.FillSolidRect(0, 0, 1, wh, colors.dragdrop_marker_line);
			}

            if(this.groups_draw.length == 0) {
                var px = 0;
                var py = this.y + Math.floor(this.h / 2);
				if(this.firstInitialisation) {
					gr.DrawText("加载中...",  g_font.plus10, colors.normal_txt, px, py - 80, this.w, 35, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					gr.FillSolidRect(Math.round(this.w/2) -125, py-46, 250, 1, colors.border);
					gr.DrawText("媒体库浏览器", g_font.plus2, colors.faded_txt, px, py - 38, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
				}
				else {
					var playlistname=plman.GetPlaylistName(this.SourcePlaylistIdx);
					if(LibraryItems_counter<1){
						gr.DrawText("未找到音乐。",  g_font.plus10, colors.normal_txt, px, py - 80, this.w, 35, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						gr.FillSolidRect(Math.round(this.w/2) -125, py-46, 250, 1, colors.border);
						gr.DrawText("单击此处配置媒体库。", g_font.plus2, colors.faded_txt, px, py - 38, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					} else if(playlistname==globalProperties.selection_playlist || playlistname==globalProperties.playing_playlist) {
						gr.FillSolidRect(Math.round(this.w/2) -150, py-46, 300, 1, colors.border);
						gr.DrawText(playlistname+" :",  g_font.plus10, colors.normal_txt, px, py - 80, this.w, 35, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						gr.DrawText("无可显示内容。", g_font.plus2, colors.faded_txt, px, py - 38, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					} else {
						gr.DrawText(playlistname+" :", g_font.plus10, colors.normal_txt, px, py - 80, this.w, 35, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						gr.FillSolidRect(Math.round(this.w/2) -125, py-46, 250, 1, colors.border);
						gr.DrawText("此播放列表为空。", g_font.plus2, colors.faded_txt, px, py - 38, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					}
				}
            }

        }
    }
	this.stopResizing = function() {
		if(this.resize_click || this.resize_drag) {
			this.resize_click = false;
			this.resize_drag = false;
			this.resize_bt.checkstate("up", g_cursor.x, g_cursor.y);
			this.resize_bt.repaint();
		}
	}
	this.stopDragging = function(x,y) {
		if(g_dragA) {
			g_dragA_idx = -1;
			g_dragA = false;
			g_drag_timer = true;
		}
		if(g_dragR) {
			g_dragR = false;
			g_drag_timer = true;
			rowSelection = null;
		}
		if(this.resize_click || this.resize_drag) {
			this.resize_click = false;
			this.resize_drag = false;
			this.resize_bt.checkstate("up", g_cursor.x, g_cursor.y);
			this.resize_bt.repaint();
		}
		this.dragEnable=false;
		g_dragC = false;
		this.setActiveRow(x,y);
	}
	this.playGroup = function(group_id){

		if(group_id > -1 && !this.avoidDlbePlay){
			plman.FlushPlaybackQueue();
			var PlaybackPlaylist = this.getPlaybackPlaylist();
			var gi = this.groups_draw[group_id];
			var grp = this.groups[gi];
			if(!grp || !grp.pl || !grp.pl.Count) return;
			var tracks = grp.pl;
			if(properties.filterBox_filter_tracks && g_filterbox.isActive && grp.filtered_tr && grp.filtered_tr.length){
				tracks = new FbMetadbHandleList();
				for(var ti = 0; ti < grp.filtered_tr.length; ti++) tracks.Add(grp.pl[grp.filtered_tr[ti]]);
			}
			plman.ClearPlaylist(PlaybackPlaylist);
			plman.InsertPlaylistItems(PlaybackPlaylist, 0, tracks);
			plman.ActivePlaylist = PlaybackPlaylist;
			plman.PlayingPlaylist = PlaybackPlaylist;
			if(fb.IsPaused || fb.IsPlaying) fb.Stop();
			plman.ExecutePlaylistDefaultAction(PlaybackPlaylist, 0);
			if(!fb.IsPlaying) fb.Play();
			setTimeout(function(){
				fw_notify("expand_playing_group", true);
			}, 120);
			this.avoidDlbePlay = true;
			timers.showItem = setTimeout(function(brw){
				brw.avoidDlbePlay = false;
				clearTimeout(timers.showItem);
				timers.showItem=false;
			}, 300, this);
		}		
	}
    this.on_mouse = function(event, x, y) {
        this.ishover = (x >= this.x && x <= this.x + this.w && y >= this.y && y <= this.y + this.h);

        switch(event) {
            case "lbtn_down":
                this.album_Rclicked_index = -1;
                if(this.resize_bt.checkstate("hover", x, y)) {
                    this.resize_click = true;
                    this.resize_sourceX = x;
                    this.resize_sourceY = y;
					this.resize_bt.checkstate("down", g_cursor.x, g_cursor.y);
					this.moveResizeBtn(x,y);
                    this.repaint();
                    return;
                } else {
                    this.resize_click = false;
                }

                if(this.ishover && this.rowsCount == 0 && LibraryItems_counter==0) {
                    runMainMenuCommand("Library/Configure");
                } else {
					this.sourceX = x;
					this.sourceY = y;
					this.dragEnable = true;
                    if(this.ishover && this.activeIndex > -1 && Math.abs(scroll - scroll_) < 2) {
                        this.clicked = true;
                        this.clicked_id = this.activeIndex;
                    } else {
                        this.clicked = false;
                        this.clicked_id = -1;
                    }
                }
                break;
            case "lbtn_up":
                if(this.resize_click || this.resize_drag) {
					this.resize_bt.checkstate("up", g_cursor.x, g_cursor.y);
                    this.resize_click = false;
                    this.resize_drag = false;
                    this.resize_bt.repaint();
                }
                g_dragC = false;

                this.clicked = false;
                if((g_dragA || g_dragR) && properties.DragToPlaylist) {
                    len = g_plmanager.playlists.length;
                    for(var i = 0; i < len ; i++) {
                        if(g_plmanager.playlists[i].type==2) {
                            g_plmanager.playlists[i].checkstate("up", x, y, i);
                        }
                    }
					g_plmanager.checkstate("up", x, y);
					if(g_dragA || g_dragR) this.stopDragging(x, y);
                    this.repaint();
                }
				else if(this.activeIndexFirstClick > -1 && (!properties.expandInPlace || this.groups_draw.length==1) && !this.avoidDlbePlay){
					this.dontRetractOnMouseUp = true;
					this.on_mouse("lbtn_dblclk", x, y);
					this.avoidDlbePlay = true;
				}
                break;
            case "lbtn_dblclk":
                this.playGroup(this.activeIndexFirstClick);
                break;
            case "mbtn_down":
                if(this.activeIndex > -1){
					runContextCommand("Properties",this.groups[this.groups_draw[this.activeIndex]].pl);
                }
                break;
            case "move":
				this.setActiveRow(x,y);
                this.resize_bt.checkstate("move", x, y);
                this.album_Rclicked_index = -1;
                if(this.resize_click) {
                    this.resize_drag = true;
                    g_dragC = true;
					this.moveResizeBtn(x,y);
                    return;
                }
				if(properties.showToolTip && !(g_dragA || g_dragR || g_scrollbar.cursorDrag)){
					if((this.TooltipAlbum!=this.activeIndex || (this.activeIndex>-1 && this.groups[this.groups_draw[this.activeIndex]].text_y > y)) && this.TooltipAlbum > -1) {
						this.TooltipAlbum = -1;
						g_tooltip.Deactivate();
					}
					if(this.activeTextIndex>-1 && this.TooltipAlbum!=this.activeTextIndex && this.groups[this.groups_draw[this.activeTextIndex]].showToolTip && this.groups[this.groups_draw[this.activeTextIndex]].text_y < y){
							this.TooltipAlbum=this.activeTextIndex;
							new_tooltip_text=this.groups[this.groups_draw[this.activeTextIndex]].firstRow+'\n'+this.groups[this.groups_draw[this.activeTextIndex]].secondRow;
							g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay,1000);
					} else if(properties.CoverGridNoText && this.activeIndex>-1 && this.TooltipAlbum!=this.activeIndex && this.groups[this.groups_draw[this.activeIndex]].showToolTip && this.groups[this.groups_draw[this.activeIndex]].text_y < y){
							this.TooltipAlbum=this.activeIndex;
							new_tooltip_text=this.groups[this.groups_draw[this.activeIndex]].firstRow+'\n'+this.groups[this.groups_draw[this.activeIndex]].secondRow;
							g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay,1000);
					}
				}
                if(properties.DragToPlaylist && !g_dragA && this.clicked && brw.dragEnable && (Math.abs(x - this.sourceX) > 10 || Math.abs(y - this.sourceY) > 10) && this.finishLoading) {
                    g_dragA = true;
					g_tooltip.Deactivate();
                    g_dragA_idx = this.clicked_id;
                    g_plmanager.isOpened = true;
                    g_plmanager.setPlaylistList();
                    if(this.sourceX > this.x + Math.round(this.w/2)) {
                        g_plmanager.side = "right";
                    } else {
                        g_plmanager.side = "right";
                    }
                    g_drag_timer = true;

                    len = g_plmanager.playlists.length;
                    for(var i = 0; i < len ; i++) {
                        if(g_plmanager.playlists[i].type==2) {
                            g_plmanager.playlists[i].checkstate("move", x, y, i);
                        }
                    }
                    this.repaint();
                }
				if(properties.showheaderbar && ((y>0 && y<this.headerBarHeight) || g_headerbar.tooltipActivated)) {
					g_headerbar.on_mouse("move", x, y);
					this.headerbar_hover = true;
				} else if(this.headerbar_hover){
					g_headerbar.on_mouse("leave", x, y);
					this.headerbar_hover = false;
				}
                break;
            case "leave":
                this.activeIndex = -1;
				this.activeTextIndex = -1;
				this.activeRow = -1;
				this.repaint();
				if(properties.showToolTip) {
					brw.TooltipRow = -1;
					brw.TooltipAlbum = -1;
					g_tooltip.Deactivate();
				}
				g_headerbar.on_mouse("leave", x, y);
                break;
        }
    }
    this.setActiveRow = function(x,y){
        if(!g_dragA && !g_dragR && !g_dragC) {
            if(g_showlist.idx > -1) {
                if(y > g_showlist.y) {
                    if(y < g_showlist.y + g_showlist.h + this.CoverMarginTop) {
                        this.activeRow = -10;
                    } else {
                        this.activeRow = Math.ceil((y + scroll_ - this.y - g_showlist.h  - this.CoverMarginTop) / this.rowHeight) - 1;
						if(this.activeRow*this.rowHeight + (g_showlist.h/2)-scroll_<g_showlist.y) {
							this.activeRow = -10;
						}
                    }
                } else {
                    this.activeRow = Math.ceil((y + scroll_ - this.y - this.CoverMarginTop) / this.rowHeight) - 1;
                }
            } else {
                this.activeRow = Math.ceil((y + scroll_ - this.y - this.CoverMarginTop) / this.rowHeight) - 1;
            }

            if(y > this.y && x > this.x && x < this.x + this.w - g_scrollbar.w && this.activeRow > -10) {
				if(properties.veryTighCoverActiveZone){
					if((x - this.x - this.marginLR)%this.thumbnailWidth < ((this.thumbnailWidth - this.coverRealWith)/2) || (x - this.x - this.marginLR)%this.thumbnailWidth > ((this.thumbnailWidth + this.coverRealWith)/2)) {
						this.activeColumn = 0;
						this.activeIndex = -1;
						this.activeTextIndex = -1;
					} else {
						if(x < this.x + this.marginLR) this.activeColumn=0;
						else this.activeColumn = Math.ceil((x - this.x - this.marginLR) / this.thumbnailWidth) - 1;
						this.activeIndex = (this.activeRow * this.totalColumns) + this.activeColumn;
						this.activeIndex = this.activeIndex > this.groups_draw.length - 1 ? -1 : this.activeIndex;
						if((y + scroll_ - this.y - this.CoverMarginTop-1 - ((y > g_showlist.y)?g_showlist.h:0))%this.rowHeight>this.coverRealWith){
							this.activeTextIndex = this.activeIndex;
							this.activeIndex = -1;
							this.activeColumn = 0;
						}
					}
				} else {
					if(x < this.x + this.marginLR) this.activeColumn=0;
					else this.activeColumn = Math.ceil((x - this.x - this.marginLR) / this.thumbnailWidth) - 1;
					this.activeIndex = (this.activeRow * this.totalColumns) + this.activeColumn;
					this.activeIndex = this.activeIndex > this.groups_draw.length - 1 ? -1 : this.activeIndex;
					if((y + scroll_ - this.y - this.CoverMarginTop-1 - ((y > g_showlist.y)?g_showlist.h:0))%this.rowHeight>this.coverRealWith){
						this.activeTextIndex = this.activeIndex;
					} else this.activeTextIndex = -1;
				}
            } else {
                this.activeIndex = -1;
				this.activeTextIndex = -1;
            }
        }
	}
	this.resetTimer = function(){
		if(this.g_time) {
			window.ClearInterval(this.g_time);
			this.g_time = false;
		};
	}
	this.startTimer = function(){
		this.resetTimer();
		try {
			this.timerStartTime = Date.now();
		} catch (e) {   }
		brw.timerCounter = 0;
		this.g_time = setInterval(function() {
			brw.timerCounter++;
			try{
				if(Math.abs(brw.timerStartTime+brw.timerCounter*globalProperties.refreshRate-Date.now())>500){
					brw.startTimer();
				}
			}catch (e) {   }
			brw.timerScript();
		}, globalProperties.refreshRate);
	}
    this.timerScript = function() {

		if(randomStartTime>0 && Date.now()-10000>randomStartTime){
			fw_notify("Randomsetfocus", false);
			randomStartTime=0;
		}

        if(!window.IsVisible) return;

        var repaint_1 = false,
			repaint_2 = false;
		var repaint_x = 0,
			repaint_y = 0,
			repaint_x_end = 0,
			repaint_y_end = 0;

        if(cNowPlaying.flashEnable) {
            cNowPlaying.flashescounter++;
            if(cNowPlaying.flashescounter%5 == 0 && cNowPlaying.flashescounter <= cNowPlaying.flashescountermax && cNowPlaying.flashescounter>0) {
                cNowPlaying.flash = !cNowPlaying.flash;
				if(cNowPlaying.flashescounter%(cNowPlaying.flashescountermax/4) == 0) cNowPlaying.flashCover = !cNowPlaying.flashCover;
            }
            if(cNowPlaying.flashescounter > cNowPlaying.flashescountermax) {
                this.stopFlashNowPlaying();
            }
            repaint_1 = true;
        }

        if(g_drag_timer && properties.DragToPlaylist) {
            if(g_dragA || g_dragR) {
                g_plmanager.delta += g_plmanager.scrollStep;
				if(g_plmanager.delta < Math.round(g_plmanager.w/3)){
					g_plmanager.delta = Math.round(g_plmanager.w/3)
				}
                if(g_plmanager.delta > g_plmanager.w) {
                    g_plmanager.delta = g_plmanager.w;
                    g_drag_timer = false;
                }
            } else {
                g_plmanager.delta -= g_plmanager.scrollStep;
                if(g_plmanager.delta < Math.round(g_plmanager.w/3)) {
                    g_plmanager.delta = 0;
                    g_drag_timer = false;
                    g_plmanager.isOpened = false;
                }
            }
            repaint_1 = true;
        }

        if(g_dragup_timer && properties.DragToPlaylist) {
            g_dragup_flashescounter++;
            if(g_dragup_flashescounter%5 == 0 && g_dragup_flashescounter <= 25) {
                g_dragup_flash = !g_dragup_flash;
            }
            if(g_dragup_flash && g_dragup_flashescounter > 25) {
                g_dragup_flash = false;
            }
            if(g_dragup_flashescounter > 40) {
                g_flash_idx = -1;
                g_drag_timer = true;
            }
            repaint_1 = true;
        }

		if(g_showlist.hscr_cursor_width/2<20) var x_hover_cursor_fix = 0;
		else var x_hover_cursor_fix = 20;
		if(g_showlist.idx>-1 && g_showlist.drag_showlist_hscrollbar && g_showlist.drag_x!=g_showlist.drag_old_x && !(g_showlist.drag_x<=g_showlist.hscr_x+x_hover_cursor_fix && g_showlist.columnsOffset==0) && !(g_showlist.drag_x>g_showlist.hscr_x+g_showlist.hscr_cursor_width-x_hover_cursor_fix && g_showlist.columnsOffset == g_showlist.totalCols-g_showlist.totalColsVis)){
			g_showlist.drag_old_x = g_showlist.drag_x;
			if(g_showlist.drag_x-g_showlist.drag_start_x>Math.round((g_showlist.hscr_step_width)*2/3)){
				g_showlist.setColumnsOffset(g_showlist.columnsOffset + Math.round((g_showlist.drag_x - g_showlist.drag_start_x)/g_showlist.hscr_step_width));
				if (g_showlist.columnsOffset > g_showlist.totalCols-g_showlist.totalColsVis) g_showlist.setColumnsOffset(g_showlist.totalCols-g_showlist.totalColsVis);
				g_showlist.drag_start_x = g_showlist.drag_x
			} else if((g_showlist.drag_x-g_showlist.drag_start_x)*-1 > Math.round((g_showlist.hscr_step_width)*2/3)){
				g_showlist.setColumnsOffset(g_showlist.columnsOffset + Math.round((g_showlist.drag_x - g_showlist.drag_start_x)/g_showlist.hscr_step_width));
				if(g_showlist.columnsOffset<0) g_showlist.setColumnsOffset(0);
				g_showlist.drag_start_x = g_showlist.drag_x;
			}
			repaint_1 = true;
		}
		if((g_dragA || g_dragR) && (g_cursor.x!=drag_x || g_cursor.y!=drag_y)) {
			drag_x = g_cursor.x;
			drag_y = g_cursor.y;
			repaint_1 = true;
		}

        if(repaint_main1 == repaint_main2){
            repaint_main2 = !repaint_main1;
            if(EOLE_GB_IDLE_TICK || isScrolling ||
               (properties.animateShowNowPlaying && cNowPlaying.flashEnable && brw.isPlayingIdx > -1) ||
               g_showlist.delta_ > 0 || scroll_ != scroll) {
                repaint_1 = true;
            }
        }

        var nowTick = new Date().getTime();
        if(isScrolling) {
            if(scroll != scroll_anim_to) {
                gbScrollStop();
                scroll = g_scrollbar.check_scroll(scroll);
                scroll_ = scroll;
                repaint_1 = true;
                brw.setActiveRow(g_cursor.x,g_cursor.y);
                gbScrollUpdateCursor();
            } else {
                var scrollElapsed = nowTick - scroll_anim_clock + 16;
                if(scrollElapsed >= scroll_anim_dur) {
                    scroll_ = scroll_anim_to;
                    isScrolling = false;
                } else {
                    scroll_ = scroll_anim_from + (scroll_anim_to - scroll_anim_from) * gbScrollEase(scrollElapsed / scroll_anim_dur);
                    if(Math.abs(scroll_anim_to - scroll_) <= 0.5) {
                        scroll_ = scroll_anim_to;
                        isScrolling = false;
                    }
                }
                repaint_1 = true;
                brw.setActiveRow(g_cursor.x,g_cursor.y);
                gbScrollUpdateCursor();
                if(!isScrolling && g_showlist.delta_ > 0 && g_showlist.delta_ < g_showlist.delta * brw.rowHeight) {
                    repaint_1 = true;
                }
            }
        } else if(scroll_ != scroll) {
            scroll = g_scrollbar.check_scroll(scroll);
            scroll_ = scroll;
            repaint_1 = true;
            brw.setActiveRow(g_cursor.x,g_cursor.y);
            gbScrollUpdateCursor();
        } else {
            if(g_showlist.delta_ > 0 && g_showlist.delta_ < g_showlist.delta * brw.rowHeight) {
                repaint_1 = true;
            } else {
                isScrolling = false;
            }
        }

		if(brw.activeIndex != brw.activeIndexSaved) {
			try{
				repaintIndexSaved = (brw.activeIndexSaved>=0)?brw.activeIndexSaved:brw.activeIndex;
				repaintIndex = (brw.activeIndex>=0)?brw.activeIndex:brw.activeIndexSaved;

				if(repaintIndex>=0){
					active_x_saved = brw.groups[brw.groups_draw[repaintIndexSaved]].x-8;
					active_x = brw.groups[brw.groups_draw[repaintIndex]].x-8;
					if(active_x > active_x_saved) {
						repaint_x = active_x_saved;
						repaint_x_end = active_x + brw.coverRealWith;
					} else {
						repaint_x = active_x;
						repaint_x_end = active_x_saved + brw.coverRealWith;
					}
					active_y_saved = brw.groups[brw.groups_draw[repaintIndexSaved]].y-8;
					active_y = brw.groups[brw.groups_draw[repaintIndex]].y-8;
					if(active_y > active_y_saved) {
						repaint_y = active_y_saved;
						repaint_y_end = active_y + brw.coverRealWith;
					} else {
						repaint_y = active_y;
						repaint_y_end = active_y_saved + brw.coverRealWith;
					}
					brw.RepaintRect(repaint_x, repaint_y, repaint_x_end-repaint_x+20, repaint_y_end-repaint_y+20);
				} else repaint_1 = true;
			} catch(e){
				repaint_1 = true;
			}
			brw.activeIndexSaved = brw.activeIndex;
		}

		if(properties.showheaderbar && brw.finishLoading && properties.show_covers_progress && covers_loading_progress!=prev_covers_loading_progress) {
			repaint_1 = true;
			prev_covers_loading_progress = covers_loading_progress;
		}

        if(repaint_1 && brw.finishLoading){
            repaintforced = true;
            repaint_main = true;
			brw.repaint_rect = false;
            window.Repaint();
        } else if(brw.repaint_rect && brw.finishLoading){
			window.RepaintRect(brw.repaint_x, brw.repaint_y, brw.repaint_w, brw.repaint_h);
			brw.repaint_rect = false;
		}
    }

    this.setResizeButton = function (w,h) {
        var gb;
		this.thumbnailWidthMax = Math.min(((this.w - this.x - this.marginLR)/2),globalProperties.thumbnailWidthMax);
        this.ResizeButton_off = gdi.CreateImage(w, h);
        gb = this.ResizeButton_off.GetGraphics();
			gb.FillSolidRect(0,Math.round(h/2)-1, w, 1, colors.faded_txt);
        this.ResizeButton_off.ReleaseGraphics(gb);

        this.ResizeButton_hover = gdi.CreateImage(w, h);
        gb = this.ResizeButton_hover.GetGraphics();
			gb.FillSolidRect(0,Math.round(h/2)-1, w, 1, colors.normal_txt);
        this.ResizeButton_hover.ReleaseGraphics(gb);

        if(typeof(this.resize_bt) == "undefined") {
            this.resize_bt = new button(this.ResizeButton_off, this.ResizeButton_hover, this.ResizeButton_hover,"resize_bt","调整封面大小");
        } else {
            this.resize_bt.img[0] = this.ResizeButton_off;
            this.resize_bt.img[1] = this.ResizeButton_hover;
            this.resize_bt.img[2] = this.ResizeButton_hover;
        }
		this.resize_bt.w=w;
		this.resize_bt.h=h;
    }
	this.drawResizeButton = function (gr,x,y){
		 this.resize_bt.draw(gr,x,y,255);
		 resizeCursorPos=Math.round(this.resize_bt.w*(properties.thumbnailWidth-properties.thumbnailWidthMin)/(this.thumbnailWidthMax-properties.thumbnailWidthMin));
		 if(this.resize_bt.state==ButtonStates.hover || this.resize_bt.state==ButtonStates.down)
			gr.FillSolidRect(x+resizeCursorPos, y+Math.round(this.resize_bt.h/2)-6, 1, 10, colors.normal_txt);
		 else
			gr.FillSolidRect(x+resizeCursorPos, y+Math.round(this.resize_bt.h/2)-6, 1, 10, colors.faded_txt);
	}
	this.moveResizeBtn = function (x,y){
		var new_value = Math.max(x-this.resize_bt.x,0)/(this.resize_bt.w);
		this.thumbnailWidthMax = Math.min(((ww - this.x - this.marginLR)/2),globalProperties.thumbnailWidthMax);
		properties.thumbnailWidth = Math.round((this.thumbnailWidthMax-properties.thumbnailWidthMin)*(new_value)+properties.thumbnailWidthMin);
		if(properties.thumbnailWidth>this.thumbnailWidthMax) properties.thumbnailWidth=this.thumbnailWidthMax;
		else if(properties.thumbnailWidth<properties.thumbnailWidthMin) properties.thumbnailWidth=properties.thumbnailWidthMin;
		window.SetProperty("封面·宽度", properties.thumbnailWidth);
		this.refresh_thumbnails();
		this.refresh_shadows();
		this.refreshDates();
		on_size(window.Width, window.Height);
	}    
    this.setResizeButton(65,14);	
	this.stopFlashNowPlaying = function (){
		cNowPlaying.flashEnable = false;
		cNowPlaying.flashescounter = 0;
		cNowPlaying.flash = false;
		this.ellipse_size = 0;
	}
	this.seek_track = function (metadb, albumIdx){
		var total_albums = this.groups_draw.length;
		var total_tracks = 0;

		if(typeof(albumIdx) == "undefined") {
			found = false;
			for(var a = 0; a < total_albums; a++) {
				total_tracks = this.groups[this.groups_draw[a]].pl.Count;
				for(var t = 0; t < total_tracks; t++) {
					found = this.groups[this.groups_draw[a]].pl[t].Compare(metadb);
					if(found) break;
				}
				if(found) break;
			}
		} else {a=albumIdx;found=true;}
		if(found) {
			FocusOnNowPlaying = false;
			if(typeof this.groups[this.groups_draw[a]] !== "undefined" && this.groups[this.groups_draw[a]].pl) {
				var playlist = this.groups[this.groups_draw[a]].pl;
				g_showlist.calcHeight(playlist, a);
				if(g_showlist.totalCols > g_showlist.totalColsVis) {
					for(var c=0; c < g_showlist.columns.length; c++) {
						for(var r=0; r < g_showlist.columns[c].rows.length; r++) {
							found = g_showlist.columns[c].rows[r].metadb.Compare(metadb);
							if(found) break;
						}
						if(found) break;
					}
					if(found) {
						g_showlist.setColumnsOffset(c < g_showlist.totalColsVis ? 0 : c - g_showlist.totalColsVis + 1);
					}
				}

				if(g_showlist.idx < 0) {
					if(g_showlist.close_bt) g_showlist.close_bt.state = ButtonStates.normal;
					if(properties.expandInPlace) g_showlist.reset(this.groups_draw[a], Math.floor(a / this.totalColumns));
				} else if(g_showlist.idx == a){

				} else {
					g_showlist.close_bt.state = ButtonStates.normal;
					g_showlist.delta_ = 0;
					g_showlist.reset(this.groups_draw[a], Math.floor(a / this.totalColumns));
				}

				g_showlist.selected_row = metadb;
				if(this.followActivePlaylist) {
					plman.SetPlaylistFocusItemByHandle(plman.ActivePlaylist,metadb);
				}

				gbScrollStop();
				scroll = Math.floor(a / this.totalColumns) * this.rowHeight;
				if(scroll > scroll_ && scroll - scroll_ > wh) {
					scroll_ = scroll - (Math.ceil(wh / this.rowHeight) * this.rowHeight);
				} else if(scroll < scroll_ && scroll_ - scroll > wh) {
					scroll_ = scroll + (Math.ceil(wh / this.rowHeight) * this.rowHeight);
				}
				g_scrollbar.setCursor(this.totalRowsVis*this.rowHeight, this.rowHeight*this.rowsCount, scroll);
			}

			this.repaint();

		}

		return found;
	}
	this.focus_on_track = function (track){
		FocusOnNowPlaying = true;
		if(!track) return;
		var isFound = this.seek_track(track);
		if(!isFound) {
			this.searched_track_rawpath = track.RawPath;
			if(!libraryfilter_state.isActive()) g_history.fullLibrary();
			else var results = quickSearch(track,properties.leftFilterState);
		} else {
			FocusOnNowPlaying = false;
		}
		if(!cNowPlaying.flashEnable && !this.dontFlashNowPlaying) {
			cNowPlaying.flashEnable = true;
			cNowPlaying.flashescounter = -2;
			cNowPlaying.flash = false;
		} else this.dontFlashNowPlaying=false;
	}
	this.focus_on_nowplaying = function (track){
		FocusOnNowPlaying = true;
		if(!track) return;
		if(this.getSourcePlaylist()!=plman.PlayingPlaylist && (this.getSourcePlaylist()!=this.getWholeLibraryPlaylist() || !properties.showInLibrary)){
			if(this.followActivePlaylist || this.followActivePlaylist_temp){
				plman.ActivePlaylist = plman.PlayingPlaylist;
				g_avoid_on_playlist_switch = true;
				this.populate(29, false, false, plman.PlayingPlaylist);
			} else {
				if(properties.showInLibrary){
					var results = quickSearch(track,properties.leftFilterState);
				}
				if(!properties.showInLibrary || !results){
					plman.ClearPlaylist(this.getSourcePlaylist());
					plman.InsertPlaylistItems(this.getSourcePlaylist(), 0, plman.GetPlaylistItems(plman.PlayingPlaylist), false);
				}
			}
		} else {
			if(!(properties.showInLibrary && ((this.getSourcePlaylist()!=this.getSelectionPlaylist() && libraryfilter_state.isActive()) || (this.getSourcePlaylist()!=this.getWholeLibraryPlaylist() && !libraryfilter_state.isActive()))))
				var isFound = this.seek_track(track);
			if(!isFound) {
				if(fb.GetNowPlaying()!=null) {
					if(plman.ActivePlaylist!=plman.PlayingPlaylist && this.followActivePlaylist){
						plman.ActivePlaylist = plman.PlayingPlaylist;
					} else {
						if(properties.showInLibrary){
							if(!libraryfilter_state.isActive()) g_history.fullLibrary();
							else var results = quickSearch(track,properties.leftFilterState);
						}
						else {
							this.populate(26);
						}
					}
				} else {
					timers.showItem = setTimeout(function(){
						brw.populate(27);
						clearTimeout(timers.showItem);
						timers.showItem=false;
					}, 30);
				}
			} else {
				FocusOnNowPlaying = false;
			}
		}
		if(!cNowPlaying.flashEnable && !this.dontFlashNowPlaying) {
			cNowPlaying.flashEnable = true;
			cNowPlaying.flashescounter = -2;
			cNowPlaying.flash = false;
		} else this.dontFlashNowPlaying=false;
	}
	this.Dispose = function (){
		for(var i=0; i < this.groups.length; i++) {
			this.groups[i].pl = undefined;
		}
	}
}
function toggleLibraryFilterState(){
	libraryfilter_state.toggleValue();
	if(libraryfilter_state.isActive()){
		properties.showFilterBox = properties.showFilterBox_filter_active;
		brw.showFilterBox = properties.showFilterBox;
	} else {
		properties.showFilterBox = properties.showFilterBox_filter_inactive;
		brw.showFilterBox = properties.showFilterBox;
	}
	g_history.reset();
	g_history.saveCurrent();
	brw.repaint();
}
function SimpleButton(x, y, w, h, text, tooltip_text, fonClick, fonDbleClick, N_img, H_img, state,opacity) {
    this.state = state ? state : ButtonStates.normal;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.text = text;
    this.fonClick = fonClick;
    this.fonDbleClick = fonDbleClick;
    this.N_img = N_img;
    this.H_img = H_img;
	this.opacity = opacity;
	this.cursor = IDC_ARROW;
	if (typeof opacity == "undefined") this.opacity = 255;
	else this.opacity = opacity;
	this.tooltip_activated = false;
    this.tooltip_text = tooltip_text;

	this.setPosition = function(x,y,w,h){
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
		this.positioned = true;
	}
    this.containXY = function (x, y) {
        return (this.x <= x) && (x <= this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
    }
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
    }
    this.draw = function (gr) {
        if (this.state == ButtonStates.hide) return;
        b_img=this.N_img;
        switch (this.state)
        {
        case ButtonStates.normal:
            b_img=this.N_img;
            break;
        case ButtonStates.hover:
            b_img=this.H_img;
            break;
        case ButtonStates.down:
            break;

        case ButtonStates.hide:
            return;
        }
        switch (this.state)
        {
        case ButtonStates.hover:
        default:
			gr.DrawImage(b_img, this.x, this.y, b_img.Width, b_img.Height, 0, 0, b_img.Width, b_img.Height,0,this.opacity);
            break;
        }

    }

    this.onClick = function () {
        this.fonClick && this.fonClick();
    }
    this.onDbleClick = function () {
        if(this.fonDbleClick) {this.fonDbleClick && this.fonDbleClick();}
    }
    this.onMouse = function (state,x,y) {
		switch(state){
			case 'lbtn_down':
				this.fonDown && this.fonDown();
			break;
			case 'lbtn_up':
				this.fonUp && this.fonUp();
				if (this.containXY(x, y) && this.state != ButtonStates.hide && !this.hide){
					this.changeState(ButtonStates.hover);
				}
			break;
			case 'dble_click':
				if(this.fonDbleClick) {this.fonDbleClick && this.fonDbleClick();}
				else this.onMouse('lbtn_up',x,y);
			break;
			case 'leave':
				if(this.tooltip_activated){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;
			case 'move':
				if(this.tooltip_text!='' && g_tooltip.activeZone != this.text){
					g_tooltip.ActivateDelay(this.tooltip_text, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, this.text);
					this.tooltip_activated = true;
				} else if(this.tooltip_activated && this.state!=ButtonStates.hover && g_tooltip.activeZone == this.text){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;
		}
    }
}
function on_get_album_art_done(metadb, art_id, image, image_path) {
    var i = art_id - 5;
    g_last = i;
	if(i<0){
		cachekey = process_cachekey(metadb);
		if(image) {
			g_image_cache.addToCache(image,cachekey);
			if(image.Width>globalProperties.thumbnailWidthMax || image.Height>globalProperties.thumbnailWidthMax) {
				g_image_cache.addToCache(image,cachekey,globalProperties.thumbnailWidthMax);
			} else g_image_cache.addToCache(image,cachekey);
		} else {
			g_image_cache.addToCache(globalProperties.nocover_img,cachekey);
		}
    } else if(i < brw.groups.length && i>=0) {
        if(brw.groups[i].metadb) {
				if(image) {
					if(image.Width>globalProperties.thumbnailWidthMax || image.Height>globalProperties.thumbnailWidthMax) {
						g_image_cache.addToCache(image,brw.groups[i].cachekey,globalProperties.thumbnailWidthMax);
					} else g_image_cache.addToCache(image,brw.groups[i].cachekey);
				} else {
					if(brw.groups[i].tracktype == 3 ) {
						g_image_cache.addToCache(globalProperties.stream_img,brw.groups[i].cachekey);
					} else {
						g_image_cache.addToCache(globalProperties.nocover_img,brw.groups[i].cachekey);
					}
					brw.groups[i].save_requested = true;
				}
				try { if(i <= g_end) brw.groups[i].noCoverAt = 0; } catch (ePT2) {   }
				if(globalProperties.enableDiskCache && !brw.groups[i].save_requested && typeof brw.groups[i].cover_img_thumb != "string" && image) {
					if(!timers.saveCover) {
						brw.groups[i].save_requested = true;
						save_image_to_cache(image, i, "undefined", brw.groups[i].metadb);
							timers.saveCover = false;
					};
				}
                if(i <= g_end) {
					if (!timers.coverDone) {
						timers.coverDone = true;
						timers.coverDone = setTimeout(function () {
								brw.repaint();
								clearTimeout(timers.coverDone);
								timers.coverDone = false;
						}, 100);
					}
                }
        }
    }
};

function on_load_image_done(tid, image){
	for(var k = 0; k < brw.groups.length; k++) {
		if(brw.groups[k].metadb) {
			if(brw.groups[k].tid == tid && brw.groups[k].load_requested == 1) {

				brw.groups[k].load_requested = 2;

				if(image.Width>globalProperties.thumbnailWidthMax || image.Height>globalProperties.thumbnailWidthMax) {
					g_image_cache.addToCache(image,brw.groups[k].cachekey,globalProperties.thumbnailWidthMax);
				} else g_image_cache.addToCache(image,brw.groups[k].cachekey);

				if(k <= g_end) {
					if(!timers.coverDone) {
						timers.coverDone = setTimeout(function() {
							brw.repaint();
							timers.coverDone && clearTimeout(timers.coverDone);
							timers.coverDone = false;
						}, 5);
					};
				}
				break;
			}
		}
	}
};

async function preload_cached_covers_browser() {
	if (!globalProperties.loaded_covers2memory || !globalProperties.load_covers_at_startup || !globalProperties.enableDiskCache) return;
	if (typeof g_image_cache === 'undefined' || !g_image_cache) return;
	var files = null;
	try { files = utils.Glob(cover_img_cache + "\\*"); } catch (e) { files = null; }
	if (!files || !files.length) return;
	for (var i = 0; i < files.length; i++) {
		var path = files[i];
		var slash = path.lastIndexOf('\\');
		if (slash < 0) slash = path.lastIndexOf('/');
		var name = path.substring(slash + 1);
		var dot = name.lastIndexOf('.');
		if (dot <= 0) continue;
		var ext = name.substring(dot + 1).toLowerCase();
		if (ext !== 'jpg' && ext !== 'jpeg' && ext !== 'png' && ext !== 'gif' && ext !== 'bmp') continue;
		var key = name.substring(0, dot);
		if (g_image_cache.cachelist[key]) continue;
		if (window.TotalMemoryUsage > window.MemoryLimit * 0.8) break;
		try {
			var img = await gdi.LoadImageAsyncV2(window.ID, path);
			if (isImage(img)) g_image_cache.addToCache(img, key);
		} catch (e2) {   }
	}
	try { window.Repaint(); } catch (e3) {   }
}
function populate_with_library_covers(start_items, str_comp_items){
	if(start_items == 0){
		covers_FullLibraryList = fb.GetLibraryItems(); start_items = 0;
		covers_FullLibraryList.OrderByFormat(gbCachedTF(sort_by_default), 1);
		covers_loading_progress = 0;
		gTime_covers = fb.CreateProfiler();
	}
	var covers_current_item = start_items;
	var string_current_item = "";
	var string_compare_items = str_comp_items;
	gTime_covers.Reset();
	var total = covers_FullLibraryList.Count;
	while(covers_current_item < total){
		string_current_item = TF.grouping_populate.EvalWithMetadb(covers_FullLibraryList[covers_current_item]);
		string_current_item = string_current_item.toUpperCase();
		if(string_compare_items != string_current_item){
			covers_loading_progress = Math.round((covers_current_item/total)*100);
			string_compare_items = string_current_item;
			if(globalProperties.load_covers_at_startup) cachekey_album = process_cachekey(covers_FullLibraryList[covers_current_item]);
			if(globalProperties.load_artist_img_at_startup) {
				if(!properties.tf_crc_artist) properties.tf_crc_artist = fb.TitleFormat(globalProperties.crc_artist);
				cachekey_artist = process_cachekey(covers_FullLibraryList[covers_current_item],properties.tf_crc_artist);
			}
			if(globalProperties.enableDiskCache) {
				if(globalProperties.load_covers_at_startup && cachekey_album!='undefined') {
					current_item_filename_album = check_cache(covers_FullLibraryList[covers_current_item], 0, cachekey_album);
					if(current_item_filename_album) {
						g_image_cache.addToCache(load_image_from_cache_direct(current_item_filename_album),cachekey_album);
					}
				}
				if(globalProperties.load_artist_img_at_startup && cachekey_artist!='undefined') {
					current_item_filename_artist = check_cache(covers_FullLibraryList[covers_current_item], 0, cachekey_artist);
					if(current_item_filename_artist) {
						g_image_cache.addToCache(load_image_from_cache_direct(current_item_filename_artist),cachekey_artist);
					}
				}
			} else {
				if(cachekey_album!='undefined') g_image_cache.hit(covers_FullLibraryList[covers_current_item], -1, true, cachekey_album, false);
			}
		}
		covers_current_item++;
		if(covers_current_item%250 == 0 && gTime_covers.Time > 100){
			string_compare_items_timeout=string_compare_items;
			populate_covers_timer[populate_covers_timer.length] = setTimeout(function(){
				clearTimeout(populate_covers_timer[populate_covers_timer.length-1]);
				populate_with_library_covers(covers_current_item,string_compare_items_timeout);
			}, 25);
			return;
		}
	}
	if(covers_current_item==covers_FullLibraryList.Count) {
		covers_FullLibraryList = undefined;
		ClearCoversTimers();
		gTime_covers = null;
		covers_loading_progress = 101;
	}
}

function ClearCoversTimers(){
	for(var i=0; i < populate_covers_timer.length; i++) {
		window.ClearInterval(populate_covers_timer[i]);
	}
	populate_covers_timer = [];
	for(var i=0; i < get_albums_timer.length; i++) {
		window.ClearInterval(get_albums_timer[i]);
	}
	get_albums_timer = [];
};

function roundRadiusRatio(){
	var r = Number(properties.roundedRadius);
	if(isNaN(r)) r = 15;
	r = Math.max(0, Math.min(50, r));
	return r / 100;
}
function roundRadiusPx(size){
	return Math.max(1, Math.round(size * roundRadiusRatio()));
}

var GB_ROUND_SUPER_N = 5;
var GB_ROUND_CURVE_STEPS = 64;

function gbFillContinuousRoundedRect(gb, x, y, w, h, rad, color){
	x = Math.round(x); y = Math.round(y);
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	rad = Math.max(0, Math.min(rad, w / 2, h / 2));
	if(rad <= 0.001){ gb.FillSolidRect(x, y, w, h, color); return; }
	var n = GB_ROUND_SUPER_N, invN = 1 / n, steps = GB_ROUND_CURVE_STEPS;
	var pts = [];
	function addCorner(cx, cy, sx, sy, startPi2, endPi2){
		for(var i = 0; i <= steps; ++i){
			var t = i / steps;
			var phi = startPi2 + (endPi2 - startPi2) * t;
			var c = Math.cos(phi), s = Math.sin(phi);
			var d = Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), invN);
			pts.push(x + cx + sx * rad * c / d, y + cy + sy * rad * s / d);
		}
	}
	// 顺时针：右上(上→右) → 右下(右→下) → 左下(下→左) → 左上(左→上)
	addCorner(w - rad, rad, 1, -1, Math.PI / 2, 0);
	addCorner(w - rad, h - rad, 1, 1, 0, Math.PI / 2);
	addCorner(rad, h - rad, -1, 1, Math.PI / 2, 0);
	addCorner(rad, rad, -1, -1, 0, Math.PI / 2);
	try { gb.SetSmoothingMode(2); } catch(eRR0){   }
	gb.FillPolygon(color, 1, pts);
	try { gb.SetSmoothingMode(0); } catch(eRR1){   }
}

function gbCreateRoundedRectMask(w, h, radius){
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	radius = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
	var ss = 4, sw = w * ss, sh = h * ss;
	var img = gdi.CreateImage(sw, sh);
	var g = img.GetGraphics();
	g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
	try { g.SetSmoothingMode(0); } catch(eRM0){   }
	gbFillContinuousRoundedRect(g, 0, 0, sw, sh, radius * ss, GetGrey(0));
	img.ReleaseGraphics(g);
	return img.Resize(w, h, 7);
}

function gbCreateRoundedRectRingMask(w, h, radius, lineWidth){
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	radius = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
	lineWidth = Math.max(1, Math.round(lineWidth || 1));
	var ss = 4, sw = w * ss, sh = h * ss;
	var img = gdi.CreateImage(sw, sh);
	var g = img.GetGraphics();
	g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
	try { g.SetSmoothingMode(0); } catch(eRRM0){   }
	var sr = radius * ss;
	gbFillContinuousRoundedRect(g, 0, 0, sw, sh, sr, GetGrey(0));
	var d = lineWidth * ss;
	var iw = sw - d * 2, ih = sh - d * 2;
	if(iw > 0 && ih > 0){
		var ir = Math.max(0, sr - d);
		gbFillContinuousRoundedRect(g, d, d, iw, ih, ir, GetGrey(255));
	}
	img.ReleaseGraphics(g);
	return img.Resize(w, h, 7);
}

function createCoverShadowStack(cover_width, cover_height, color, radius, shape){
	var shadow = gdi.CreateImage(cover_width, cover_height);
    var gb = shadow.GetGraphics();
	var radius = Math.floor(Math.min(cover_width/2,cover_height/2,radius));
	if(shape === true) shape = 1;

	if(shape === 1){
		gb.FillEllipse(radius, radius, cover_width-radius*2, cover_height-radius*2, color);
	} else if(shape === 2){
		var innerW = cover_width - radius * 2, innerH = cover_height - radius * 2;
		if(innerW > 0 && innerH > 0){
			var rr = Math.max(0, roundRadiusPx(cover_width) - radius);
			var sm = gbCreateRoundedRectMask(innerW, innerH, rr);
			var sfill = gdi.CreateImage(innerW, innerH);
			var sg = sfill.GetGraphics();
			sg.FillSolidRect(0, 0, innerW, innerH, color);
			sfill.ReleaseGraphics(sg);
			sfill.ApplyMask(sm);
			gb.DrawImage(sfill, radius, radius, innerW, innerH, 0, 0, innerW, innerH);
		}
	} else {
		gb.FillSolidRect(radius, radius, cover_width-radius*2, cover_height-radius*2, color);
	}

	shadow.ReleaseGraphics(gb);
	shadow.StackBlur(radius);
	return shadow;
};

function fwListPlainBg() {
	var base = colors.showlist_bg;
	var wp = false;
	try { wp = true; } catch (eFW) { wp = false; }
	if (!wp) return base;
	try { return properties.darklayout ? GetGrey(25, 0) : GetGrey(255, 0); } catch (eFW2) { return base; }
}

function on_size(w, h) {
    fw_setResizeBg();
    gbPlayingGlyphRefresh();
    gbWinW = w;
    gbWinH = h;
    ww = Math.max(w,globalProperties.fullMode_minwidth);
    wh = Math.max(h,globalProperties.fullMode_minheight);
	if(window.IsVisible || first_on_size){
		gbScrollStop();
		if(properties.CoverGridNoText){
			brw.refresh_thumbnails();
			brw.refresh_shadows();
		}
		brw.setSize(0, brw.headerBarHeight, ww, wh-brw.headerBarHeight);
		g_scrollbar.setSize(ww - cScrollBar.activeWidth, brw.y-brw.headerBarHeight, cScrollBar.activeWidth, wh - brw.y+brw.headerBarHeight, cScrollBar.normalWidth);
		if(g_showlist.idx > -1) {
			scroll = Math.floor(g_showlist.idx / brw.totalColumns) * brw.rowHeight;
			if(scroll > scroll_ && scroll - scroll_ > wh) {
				scroll_ = scroll - (Math.ceil(wh / brw.rowHeight) * brw.rowHeight);
			} else if(scroll < scroll_ && scroll_ - scroll > wh) {
				scroll_ = scroll + (Math.ceil(wh / brw.rowHeight) * brw.rowHeight);
			}
		} else {
			scroll = g_scrollbar.check_scroll(scroll);
		}
		g_scrollbar.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount, scroll);
		update_size = false;
		first_on_size = false;
	} else {
		update_size = true;
	}
}

function set_update_function(string){
	if(string=="") Update_Required_function=string;
	else if( Update_Required_function.indexOf("brw.populate(")!=-1) return;
	else Update_Required_function=string;
}

function gbFlushDeferredOnShow() {
	if (update_size || window.Width !== gbWinW || window.Height !== gbWinH) {
		try { on_size(window.Width, window.Height); } catch (eGSz) {   }
	}
	if (Update_Required_function != "") {
		var uf = Update_Required_function;
		Update_Required_function = "";
		try { eval(uf); } catch (eGUf) {   }
	}
}

function on_visibility_changed(is_visible) {
	if (!is_visible) return;
	try {
		gbFlushDeferredOnShow();
		window.Repaint();
	} catch (eGVis) {   }
}

function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	var mainOpaque = false;
	try { if (typeof fw_syncMainSurface === 'function') mainOpaque = fw_syncMainSurface(); } catch (eMainS) {   }
	gbFlushDeferredOnShow();
	if(update_headerbar) g_headerbar.setDisplayedInfo();
	if (mainOpaque) { try { fw_paintMainBase(gr, ww, wh); } catch (eMainB) {   } }

    brw && brw.draw(gr);
	fw_bottomFadeDraw(gr, ww, wh, colors, 0);

	if(!properties.showheaderbar && !properties.CoverGridNoText) gr.FillSolidRect(0, 0, ww-1, brw.marginTop+brw.headerBarHeight,colors.no_headerbar_top);

	if(properties.DragToPlaylist){
		if(!g_plmanager.isOpened || g_plmanager.side == "left") paint_scrollbar=true;
		else paint_scrollbar=false;
	} else paint_scrollbar=true;

    if(paint_scrollbar && g_scrollbar.isVisible) {
        g_scrollbar.draw(gr);
    }
}
function on_mouse_mbtn_down(x, y, mask) {
	if(brw.activeIndex > -1) {
		brw.on_mouse("mbtn_down", x, y);
	}
}
function on_mouse_mbtn_up(x, y, mask) {
	if(brw.activeIndex > -1)
		return;

	on_mouse_lbtn_down(x, y);
	on_mouse_lbtn_up(x, y);

	if(g_showlist.haveSelectedRows()) {
		var metadblist_selection = plman.GetPlaylistSelectedItems(brw.getSourcePlaylist());
		let selection = metadblist_selection;
		for (let i = 0; i < selection.Count; ++i) {
			let item = selection[i];
			plman.AddItemToPlaybackQueue(item);
		}
	}
}
function on_mouse_lbtn_down(x, y, m) {
	g_lbtn_click = true;
	var isResizing = g_resizing.on_mouse("lbtn_down", x, y, m, !g_scrollbar.ishover && ((g_showlist.idx > -1 && g_showlist.prev_bt.state != ButtonStates.hover && g_showlist.next_bt.state != ButtonStates.hover) || (g_showlist.idx<=-1)));
	if(!isResizing){
		gbScrollStop();
		if(g_cursor.x!=x || g_cursor.y!=y) on_mouse_move(x,y);

		doubleClick=false;
		brw.click_down = true;
		brw.on_mouse("lbtn_down", x, y);
		g_showlist.click_down_scrollbar = false;

		if(!already_saved){
			x_previous_lbtn_up=x;
			y_previous_lbtn_up=y;
			brw.activeIndexFirstClick=brw.activeIndex;
			already_saved=true;
		}
		timers.afterDoubleClick = setTimeout(function() {
			already_saved=false;
			clearTimeout(timers.afterDoubleClick);
			timers.afterDoubleClick = false;
		},150);

		if(g_showlist.idx > -1) {
			if(g_showlist.close_bt.checkstate("down", x, y)){
				g_showlist.close_bt.state=ButtonStates.hide;
				g_showlist.close_bt.isdown = false;
				g_showlist.close();
				g_cursor.setCursor(IDC_ARROW,27);
				g_showlist.close_bt.cursor = IDC_ARROW;
			}
			if(g_showlist.totalCols > g_showlist.totalColsVis) {
				(g_showlist.columnsOffset > 0) && g_showlist.prev_bt.checkstate("down", x, y);
				(g_showlist.columnsOffset < g_showlist.totalCols - g_showlist.totalColsVis) && g_showlist.next_bt.checkstate("down", x, y);
			}
		}

		if(g_showlist.idx > -1) {
			isHover_Row = false;
			for(var c = g_showlist.columnsOffset; c < g_showlist.columnsOffset + g_showlist.totalColsVis; c++) {
				if(g_showlist.columns[c]) {
					for(var r = 0; r < g_showlist.columns[c].rows.length; r++) {
						check_isHover_Row = g_showlist.columns[c].rows[r].check("down", x, y);
						if(check_isHover_Row) isHover_Row = true;
					}
				}
			}
			if(g_showlist.hscr_visible && g_showlist.isHover_hscrollbar(x,y)) {
					g_showlist.drag_start_x = x;
					g_showlist.drag_x = x;
					g_showlist.drag_old_x = x;
					g_showlist.click_down_scrollbar = true;
			} else if(!isHover_Row) g_showlist.check("down", x, y);
		}

		if(properties.showscrollbar && g_scrollbar && g_scrollbar.isVisible) {
			g_scrollbar.check("down", x, y);
		}

		if(brw.showFilterBox && properties.showheaderbar && g_filterbox.inputbox.visible) {
			g_filterbox.on_mouse("lbtn_down", x, y);
		}
	};
}

function on_mouse_lbtn_up_delayed(x, y){
	var changed_showlist = false;
	if(!g_drag_up_action && !doubleClick) {
		if(properties.expandInPlace && y > brw.headerBarHeight) {
			if(x < brw.x + brw.w && brw.activeIndexFirstClick > -1) {
				if(brw.clicked_id == brw.activeIndexFirstClick && (properties.expandInPlace && brw.groups_draw.length>1)) {
					changed_showlist = true;
					if(brw.activeIndexFirstClick != g_showlist.drawn_idx) {
						var playlist = brw.groups[brw.groups_draw[brw.activeIndexFirstClick]].pl;
						g_showlist.calcHeight(playlist, brw.activeIndex);

						if(brw.groups_draw.length <= brw.totalColumns) {
							scroll = 0;
							scroll_ = 0;
							gbScrollStop();
						}
					}

					if(g_showlist.idx < 0) {
						if(g_showlist.close_bt) g_showlist.close_bt.state = ButtonStates.normal;
						g_showlist.reset(brw.groups_draw[brw.activeIndexFirstClick], brw.activeRow);
					} else if(g_showlist.idx == brw.groups_draw[brw.activeIndexFirstClick] && !brw.dontRetractOnMouseUp){
						g_showlist.close();
					} else if(!brw.dontRetractOnMouseUp){
						g_showlist.close_bt.state = ButtonStates.normal;
						g_showlist.delta_ = 0;
						g_showlist.reset(brw.groups_draw[brw.activeIndexFirstClick], brw.activeRow);
					}
					if(!brw.dontRetractOnMouseUp){
						if(g_showlist.y + g_showlist.h > window.Height-brw.rowHeight/2 || g_showlist.y - brw.rowHeight < 0){
							scroll = brw.activeRow*brw.rowHeight
							scroll = scroll - scroll%brw.rowHeight
						}
						scroll = g_scrollbar.check_scroll(scroll);
						g_scrollbar.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount, scroll);

						brw.repaint();
					}
				}
			}
		}
	}
	brw.dontRetractOnMouseUp = false;

	isHover_Row = false;
	if(g_showlist.idx > -1 && !changed_showlist) {
		for(var c = g_showlist.columnsOffset; c < g_showlist.columnsOffset + g_showlist.totalColsVis; c++) {
			if(g_showlist.columns[c]) {
				for(var r = 0; r < g_showlist.columns[c].rows.length; r++) {
					check_isHover_Row = g_showlist.columns[c].rows[r].check("up", x, y);
					if(check_isHover_Row) isHover_Row = true;
				}
			}
		}
		g_showlist.track_rated = false;
		if(!isHover_Row) g_showlist.check("up", x, y);
	}
	brw.on_mouse("lbtn_up", x, y);
	brw.stopDragging(x, y);
	brw.buttonclicked = false;
}

function on_mouse_lbtn_up(x, y, m) {
	if(!g_lbtn_click) return;
	g_lbtn_click = false;
	if(g_dragA || g_dragR) g_drag_up_action=true;
	else g_drag_up_action=false;

	brw.click_down = false;
	g_showlist.click_down_scrollbar = false;

	var isResizing = g_resizing.on_mouse("lbtn_up", x, y, m);
		if(!isResizing){

		if(properties.DragToPlaylist) g_plmanager.checkstate("up", x, y);

		if(g_dragA || g_dragR){
			on_mouse_lbtn_up_delayed(x, y);
		} else {
			if(g_showlist.idx == brw.activeIndex && brw.activeIndex > -1){
				timers.delayForDoubleClick = setTimeout(function() {
					clearTimeout(timers.delayForDoubleClick);
					timers.delayForDoubleClick = false;
					on_mouse_lbtn_up_delayed(x_previous_lbtn_up, y_previous_lbtn_up);
				},150);
			} else on_mouse_lbtn_up_delayed(x, y);
		}

		g_showlist_click_on_next=false;
		g_showlist_click_on_prev=false;
		if(g_showlist.idx > -1 && !g_showlist.drag_showlist_hscrollbar) {
			if(g_showlist.totalCols > g_showlist.totalColsVis) {
				if((g_showlist.columnsOffset > 0) && g_showlist.prev_bt.checkstate("up", x, y) == ButtonStates.hover) {
					g_showlist_click_on_prev=true;
					g_showlist.setColumnsOffset(g_showlist.columnsOffset > 0 ? g_showlist.columnsOffset-1 : 0);
					if(g_showlist.columnsOffset == 0) {
						g_showlist.prev_bt.state = ButtonStates.normal;
						g_cursor.setCursor(IDC_ARROW,28);
						g_showlist.prev_bt.cursor = IDC_ARROW;
					}
					brw.repaint();
				}
				else if((g_showlist.columnsOffset < g_showlist.totalCols - g_showlist.totalColsVis) && g_showlist.next_bt.checkstate("up", x, y) == ButtonStates.hover) {
					g_showlist_click_on_next=true;
					g_showlist.setColumnsOffset((g_showlist.totalCols - g_showlist.columnsOffset) > g_showlist.totalColsVis ? g_showlist.columnsOffset+1 : g_showlist.columnsOffset);
					if(g_showlist.columnsOffset >= g_showlist.totalCols - g_showlist.totalColsVis) {
						g_showlist.next_bt.state = ButtonStates.normal;
						g_cursor.setCursor(IDC_ARROW,29);
						g_showlist.prev_bt.cursor = IDC_ARROW;
					}
					brw.repaint();
				}
				else if(y > g_showlist.hscr_y && y < g_showlist.hscr_y + g_showlist.hscr_height && x < g_showlist.hscr_x && !g_showlist_click_on_prev ){
					g_showlist_click_on_prev=true;
					g_showlist.setColumnsOffset(g_showlist.columnsOffset > 0 ? g_showlist.columnsOffset-1 : 0);
					if(g_showlist.columnsOffset == 0) g_showlist.prev_bt.state = ButtonStates.normal;
					brw.repaint();
				}
				else if(y > g_showlist.hscr_y && y < g_showlist.hscr_y + g_showlist.hscr_height && x > g_showlist.hscr_x + g_showlist.hscr_cursor_width && !g_showlist_click_on_next ){
					g_showlist_click_on_next=true;
					g_showlist.setColumnsOffset((g_showlist.totalCols - g_showlist.columnsOffset) > g_showlist.totalColsVis ? g_showlist.columnsOffset+1 : g_showlist.columnsOffset);
					if(g_showlist.columnsOffset >= g_showlist.totalCols - g_showlist.totalColsVis) g_showlist.next_bt.state = ButtonStates.normal;
					brw.repaint();
				}
			}
		}

		if(g_scrollbar.hover && !g_scrollbar.cursorDrag && !g_showlist_click_on_next && !g_showlist.drag_showlist_hscrollbar) {
			var scrollstep = brw.totalRowsVis;
			if(y < g_scrollbar.cursorPos) {
				if(!brw.buttonclicked) {
					brw.buttonclicked = true;
					on_mouse_wheel(1*scrollstep);
				};
			} else {
				if(!brw.buttonclicked) {
					brw.buttonclicked = true;
					on_mouse_wheel(-1*scrollstep);
				};
			};
		};
		brw.stopResizing();
		g_showlist.drag_showlist_hscrollbar = false;
		if(properties.showscrollbar && g_scrollbar && g_scrollbar.isVisible) {
			g_scrollbar.check("up", x, y);
		}

		if(properties.showheaderbar && y>0 && y<brw.headerBarHeight) {
			g_headerbar.on_mouse("lbtn_up", x, y);
			if(brw.showFilterBox && g_filterbox.inputbox.visible) {
				g_filterbox.on_mouse("lbtn_up", x, y);
			}
		}
	};
}

function on_mouse_lbtn_dblclk(x, y, mask) {
    doubleClick=true;
    brw.on_mouse("lbtn_dblclk", x_previous_lbtn_up, y_previous_lbtn_up);

	if(brw.activeIndexFirstClick < 0){
		if(g_showlist.idx > -1) {
			for(var c = g_showlist.columnsOffset; c < g_showlist.columnsOffset + g_showlist.totalColsVis; c++) {
				if(g_showlist.columns[c]) {
					for(var r = 0; r < g_showlist.columns[c].rows.length; r++) {
						g_showlist.columns[c].rows[r].check("dblclk", x_previous_lbtn_up, y_previous_lbtn_up);
					}
				}
			}
		}
	}

    if(x > brw.x + brw.w) {
        if(properties.showscrollbar && g_scrollbar && g_scrollbar.isVisible) {
            g_scrollbar.check("dblclk", x, y);
            if(g_scrollbar.hover) {
                on_mouse_lbtn_down(x, y);
            }
        }
    }
    if(brw.showFilterBox && properties.showheaderbar && g_filterbox.inputbox.visible) {
        if(g_filterbox.inputbox.hover) {
            g_filterbox.on_mouse("lbtn_dblclk", x, y);
        }
    }
	if(properties.showheaderbar && y>0 && y<brw.headerBarHeight) g_headerbar.on_mouse("lbtn_dblclk", x, y);
}

function on_mouse_rbtn_down(x, y){
	var track_clicked=false;
	var album_clicked=false;
	var track_clicked_metadb = false;
	var actions = Array();

	brw.setActiveRow(x,y);
	if(brw.activeIndex != brw.activeIndexSaved) {
		brw.activeIndexSaved = brw.activeIndex;
		brw.repaint();
	}
	g_avoid_on_mouse_leave=true;

    if(!g_dragA && !g_dragR && wh > 10) {
        var MF_SEPARATOR = 0x00000800;
        var MF_STRING = 0x00000000;
        var _menu = window.CreatePopupMenu();
        var Context = fb.CreateContextMenuManager();
		var sendTo = window.CreatePopupMenu();
		var contextMenu = window.CreatePopupMenu();
        var idx;

        var check__ = brw.activeIndex;

		_menu.AppendMenuItem(MF_STRING, 1, "设置...");

        if(check__ > -1) {
			album_clicked = true;
			brw.album_Rclicked_index = check__;
			metadblist_selection = brw.groups[brw.groups_draw[check__]].pl;

			var quickSearchMenu = window.CreatePopupMenu();
			quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
			quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
			quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
			quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
			quickSearchMenu.AppendTo(_menu, MF_STRING, "快速搜索...");

			var genrePopupMenu = createGenrePopupMenu(brw.groups[brw.groups_draw[check__]].pl[0]);
			genrePopupMenu.AppendTo(_menu, MF_STRING, "编辑流派");
			_menu.AppendMenuItem(MF_STRING, 19, "刷新此图像");

			sendTo.AppendTo(_menu, MF_STRING, "发送到...");
			sendTo.AppendMenuItem(MF_STRING, 5000, "新建播放列表...");
			var pl_count = plman.PlaylistCount;
			if(pl_count > 1) {
				sendTo.AppendMenuItem(MF_SEPARATOR, 0, "");
			};
			for(var i=0; i < pl_count; i++) {
				if(i != this.playlist && !plman.IsAutoPlaylist(i)) {
					sendTo.AppendMenuItem(MF_STRING, 5001 + i, plman.GetPlaylistName(i));
				};
			};
			if(!getRightPlaylistState() && brw.currentSorting=='' && !brw.currently_sorted  && !plman.IsAutoPlaylist(brw.SourcePlaylistIdx)) {
				_menu.AppendMenuItem(MF_STRING, 16, "从播放列表中删除项目");
			}

            Context.InitContext(brw.groups[brw.groups_draw[check__]].pl);
            Context.BuildMenu(_menu, 100, -1);

			track_clicked_metadb = brw.groups[brw.groups_draw[check__]].pl[0];
        } else {
            if(g_showlist.idx > -1) {

                for(var c = g_showlist.columnsOffset; c < g_showlist.columnsOffset + g_showlist.totalColsVis; c++) {
                    if(g_showlist.columns[c]) {
                        for(var r = 0; r < g_showlist.columns[c].rows.length; r++) {
                            if(g_showlist.columns[c].rows[r].check("right", x, y)) {

								metadblist_selection = plman.GetPlaylistSelectedItems(brw.getSourcePlaylist());

								var quickSearchMenu = window.CreatePopupMenu();
								quickSearchMenu.AppendMenuItem(MF_STRING, 34,"相同标题");
								quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
								quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
								quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
								quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
								quickSearchMenu.AppendTo(_menu, MF_STRING, "快速搜索...");
								sendTo.AppendTo(_menu, MF_STRING, "发送到...");
								sendTo.AppendMenuItem(MF_STRING, 5000, "新建播放列表...");
								var pl_count = plman.PlaylistCount;
								if(pl_count > 1) {
									sendTo.AppendMenuItem(MF_SEPARATOR, 0, "");
								};
								for(var i=0; i < pl_count; i++) {
									if(i != this.playlist && !plman.IsAutoPlaylist(i)) {
										sendTo.AppendMenuItem(MF_STRING, 5001 + i, plman.GetPlaylistName(i));
									};
								};
								if(!getRightPlaylistState() && brw.currentSorting=='' && !plman.IsAutoPlaylist(brw.SourcePlaylistIdx)) {

									if(metadblist_selection.Count>1)
										_menu.AppendMenuItem(MF_STRING, 17, "从播放列表中删除项目");
									else
										_menu.AppendMenuItem(MF_STRING, 17, "从播放列表中删除项目");
								}

								track_clicked = true;
								track_clicked_metadb = g_showlist.columns[c].rows[r].metadb;
								Context.InitContext(metadblist_selection);
                                Context.BuildMenu(_menu, 100, -1);
                            }
                        }
                    }
                }
				if(!track_clicked &&  g_showlist.check("right", x, y)) {
					album_clicked = true;

					sendTo.AppendTo(_menu, MF_STRING, "发送到...");
					sendTo.AppendMenuItem(MF_STRING, 5000, "新建播放列表...");
					var pl_count = plman.PlaylistCount;
					if(pl_count > 1) {
						sendTo.AppendMenuItem(MF_SEPARATOR, 0, "");
					};
					for(var i=0; i < pl_count; i++) {
						if(i != this.playlist && !plman.IsAutoPlaylist(i)) {
							sendTo.AppendMenuItem(MF_STRING, 5001 + i, plman.GetPlaylistName(i));
						};
					};
					metadblist_selection = g_showlist.pl;
					Context.InitContext(g_showlist.pl);
					Context.BuildMenu(_menu, 100, -1);
				}
            }
        }
		if(!track_clicked && !album_clicked){
			g_headerbar.append_sort_menu(_menu, actions);
			g_headerbar.append_group_menu(_menu, actions);
			g_headerbar.append_properties_menu(_menu, actions);

			Context.InitContext(brw.GetAllFilteredTracks());
			Context.BuildMenu(contextMenu, 100, -1);	
			contextMenu.AppendTo(_menu, MF_STRING, "曲目右键菜单");	

		}

		if(y>0 && y<brw.headerBarHeight && properties.showheaderbar) {
			 g_headerbar.on_mouse("rbtn_up",x,y); return true;
		}

		if(utils.IsKeyPressed(VK_SHIFT)) {
			_menu.AppendMenuItem(MF_STRING, 7, "属性 ");
			_menu.AppendMenuItem(MF_STRING, 6, "配置...");
			_menu.AppendMenuItem(MF_STRING, 5, "重新加载");
		}
        idx = _menu.TrackPopupMenu(x,y);
        switch(true) {
		    case (idx == 1):
                draw_settings_menu(x,y,false,(track_clicked || album_clicked));
                break;
            case (idx == 5):
                reloadPanelSafe();
                break;
            case (idx == 6):
                window.ShowConfigureV2();
                break;
            case (idx == 7):
                window.ShowProperties();
                break;
            case (idx == 8):
                scroll = scroll_ = 0; gbScrollStop();
                brw.populate(14);
                break;
            case (idx == 9):
				delete_full_cache();
                break;
            case (idx == 16):
				plman.ClearPlaylistSelection(plman.ActivePlaylist);
				var listIndex = [];
				var IndexStart=brw.groups[brw.groups_draw[check__]].trackIndex;
				var IndexEnd=IndexStart+brw.groups[brw.groups_draw[check__]].pl.Count-1;
				for (var i = IndexStart; i <= IndexEnd; i++) {
					listIndex.push(i);
				}
				plman.SetPlaylistSelection(plman.ActivePlaylist, listIndex, true);
				plman.RemovePlaylistSelection(plman.ActivePlaylist, false);
                break;
            case (idx == 17):
				g_showlist.removeSelectedItems();
				plman.RemovePlaylistSelection(plman.ActivePlaylist, false);
                break;
            case (idx == 18):
				delete_tags_except(g_showlist.selected_row,["album","artist","composer","date","genre","title","tracknumber"]);
                break;
            case (idx == 19):
				delete_file_cache(brw.groups[brw.groups_draw[check__]].metadb, brw.groups_draw[check__]);
				brw.refresh_one_image(check__);
				brw.refresh_thumbnails();
				fw_notify("RefreshImageCover",brw.groups[brw.groups_draw[check__]].metadb);
                break;
            case (idx == 30):
				quickSearch(track_clicked_metadb,"artist");
                break;
            case (idx == 31):
				quickSearch(track_clicked_metadb,"album");
                break;
            case (idx == 32):
				quickSearch(track_clicked_metadb,"genre");
                break;
            case (idx == 33):
				quickSearch(track_clicked_metadb,"date");
                break;
            case (idx == 34):
				quickSearch(track_clicked_metadb,"title");
                break;
			case (idx >= 1000 && idx < 2001):
				SetGenre(idx-1000, brw.groups[brw.groups_draw[check__]].pl);
				if(g_showlist.idx > -1) g_showlist.refresh();
				break;
            case (idx > 0 && idx < 800):
                Context.ExecuteByID(idx - 100);
                break;
			case (idx == 10000):
				g_genre_cache.build_from_library();
				break;
			case (idx == 5000):
				var total = plman.PlaylistCount;
				if(CreatePlaylist(total, "")){
					plman.InsertPlaylistItems(total, 0, metadblist_selection, false);
				}			
				break;
			case (idx > 5000):
				var insert_index = plman.PlaylistItemCount(idx-5001);
				plman.InsertPlaylistItems((idx-5001), insert_index, metadblist_selection, false);
				break;
        }
		if(actions[idx]) actions[idx]();
		window.Repaint();
        Context = undefined;
        _menu = undefined;
		sendTo = undefined;
		contextMenu = undefined;
        return true;
    } else {
        return true;
    }
}
function on_mouse_move(x, y, m) {

    if(x == g_cursor.x && y == g_cursor.y) return;
	g_cursor.onMouse("move", x, y, m);

	var isResizing = g_resizing.on_mouse("move", x, y, m, layout_state.isEqual(0));
	if(!isResizing){
		g_ishover = (x > 0 && x < ww && y > 0 && y < wh);
		g_ishover && brw.on_mouse("move", x, y);

		if(!g_dragA && !g_dragR && !brw.external_dragging) {
			if(g_showlist.idx > -1) {
				g_showlist.check("move", x, y);
			}
			if(properties.showscrollbar && g_scrollbar && g_scrollbar.isVisible) {
				g_scrollbar.check("move", x, y);
			}
			if(brw.showFilterBox && properties.showheaderbar  && g_filterbox.inputbox.visible) {
				g_filterbox.on_mouse("move", x, y);
			}
		} else {
			if(properties.DragToPlaylist) g_plmanager.checkstate("move", x, y);
		}

		if(g_dragA) {
			g_avoid_on_playlist_switch = true;
			var items = brw.groups[brw.groups_draw[brw.clicked_id]].pl;
			brw.external_dragging = true;
			var options = {
				show_text : false,
				use_album_art : false,
				use_theming : false,
				custom_image : createDragImg(brw.groups[brw.groups_draw[brw.clicked_id]].cover_img, 80, brw.groups[brw.groups_draw[brw.clicked_id]].pl.Count),
			}
			var effect = fb.DoDragDrop(window.ID, items, g_drop_effect.copy | g_drop_effect.move | g_drop_effect.link, options);
			brw.on_mouse("lbtn_up", g_cursor.x, g_cursor.y);
			brw.external_dragging = false;
			brw.stopDragging();
			items = undefined;
		}
		if(g_dragR) {
			g_avoid_on_playlist_switch = true;
			var items = plman.GetPlaylistSelectedItems(brw.getSourcePlaylist());
			showlist_selected_count = 0;
			for(var i = 0; i < g_showlist.rows_.length; i++) {
				if(g_showlist.rows_[i].isSelected) showlist_selected_count++;
			}
			if(showlist_selected_count==items.Count) var drag_img = createDragImg(brw.groups[g_showlist.idx].cover_img, 80,items.Count);
			else drag_img = createDragText("Dragging", items.Count+" tracks", 220);
			brw.external_dragging = true;
			var options = {
				show_text : false,
				use_album_art : false,
				use_theming : false,
				custom_image : drag_img,
			}
			var effect = fb.DoDragDrop(window.ID, items, g_drop_effect.copy | g_drop_effect.move | g_drop_effect.link, options);
			brw.on_mouse("lbtn_up", g_cursor.x, g_cursor.y);			
			brw.external_dragging = false;
			brw.stopDragging();
			items = undefined;
		}
	}
}

function gbScrollEase(x) {
	if(x <= 0) return 0;
	if(x >= 1) return 1;
	var cp1x = 0.25, cp1y = 0.1, cp2x = 0.25, cp2y = 1;
	var t = x;
	for(var i = 0; i < 8; i++) {
		var mt = 1 - t;
		var bx = 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t;
		var dx = 3 * mt * mt * cp1x + 6 * mt * t * (cp2x - cp1x) + 3 * t * t * (1 - cp2x);
		if(Math.abs(dx) < 1e-6) break;
		t -= (bx - x) / dx;
		if(t < 0) t = 0;
		else if(t > 1) t = 1;
	}
	var mt2 = 1 - t;
	return 3 * mt2 * mt2 * t * cp1y + 3 * mt2 * t * t * cp2y + t * t * t;
}

function gbScrollStop() {
	isScrolling = false;
}

function gbScrollUpdateCursor() {
	if(g_scrollbar && g_scrollbar.isVisible && !g_scrollbar.cursorDrag) {
		g_scrollbar.setCursor(brw.totalRowsVis*brw.rowHeight, brw.rowHeight*brw.rowsCount, scroll_);
	}
}

function gbScrollWheelTarget(cur, step) {
	var rh = brw.rowHeight;
	if(!(rh > 0)) return cur;
	var raw = g_scrollbar.check_scroll(cur - step * GB_SCROLL_STEP_ROWS * rh);
	var maxScroll = g_scrollbar.check_scroll(999999999);
	var hasList = g_showlist.rowIdx > -1 && (g_showlist.idx > -1 || g_showlist.delta_ > 0.5);
	var delta = hasList ? g_showlist.delta_ : 0;
	var rowIdx = hasList ? g_showlist.rowIdx : -1;
	var cands = [0, maxScroll];
	var k0 = Math.floor(raw / rh) - 4;
	for(var k = k0; k <= k0 + 8; k++) {
		if(k < 0) continue;
		if(!hasList || k <= rowIdx) cands.push(k * rh);
	}
	if(hasList && delta > 0) {
		var k1 = Math.floor((raw - delta) / rh) - 4;
		for(var k2 = k1; k2 <= k1 + 8; k2++) {
			if(k2 > rowIdx) cands.push(k2 * rh + delta);
		}
		var listDivider = (rowIdx + 1) * rh + brw.marginTop + g_showlist.marginTop;
		cands.push(listDivider);
	}
	var best = raw;
	var bestD = 1e15;
	for(var i = 0; i < cands.length; i++) {
		var cc = cands[i];
		if(cc < 0 || cc > maxScroll) continue;
		var d = Math.abs(cc - raw);
		if(d < bestD) {
			bestD = d;
			best = cc;
		}
	}
	var stepDist = Math.abs(raw - cur);
	if(bestD <= stepDist * 0.6) return best;
	return raw;
}

function gbWheelScroll(step) {
	if(!g_scrollbar || !brw) return;
	if(!step) return;
	var target = gbScrollWheelTarget(scroll, step);
	target = g_scrollbar.check_scroll(target);
	if(target == scroll) return;
	scroll = target;
	scroll_anim_from = scroll_;
	scroll_anim_to = target;
	scroll_anim_clock = Date.now();
	scroll_anim_dur = GB_SCROLL_STEP_DURATION;
	isScrolling = true;
	if(!brw.g_time) brw.startTimer();
	brw.setActiveRow(g_cursor.x, g_cursor.y);
	gbScrollUpdateCursor();
	brw.repaint();
}

function on_mouse_wheel(step, stepstrait, delta){
	var gb_wheel_precise = !(typeof(stepstrait) == "undefined" || typeof(delta) == "undefined");
	if(!gb_wheel_precise) intern_step = step;
	else intern_step = stepstrait/delta;

	if(utils.IsKeyPressed(VK_CONTROL)) {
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
					fw_onBusMessage('set_font',globalProperties.fontAdjustement);
					fw_notify('set_font',globalProperties.fontAdjustement);
					timers.mouseWheel && clearTimeout(timers.mouseWheel);
					timers.mouseWheel = false;
				}, 100);
			};
		};
	} else {
		if(utils.IsKeyPressed(VK_SHIFT) || brw.resize_bt.checkstate("hover", g_cursor.x, g_cursor.y)) {
			properties.thumbnailWidth += (intern_step)*4;
			if(properties.thumbnailWidth>brw.thumbnailWidthMax) properties.thumbnailWidth=brw.thumbnailWidthMax;
			else if(properties.thumbnailWidth<properties.thumbnailWidthMin) properties.thumbnailWidth=properties.thumbnailWidthMin;
			window.SetProperty("封面·宽度", properties.thumbnailWidth);
			brw.refresh_thumbnails();
			brw.refresh_shadows();
			brw.refreshDates();
			on_size(window.Width, window.Height);
			return;
		}
		if(!g_dragA && !g_dragR) {
			if(g_showlist.idx > -1 && g_showlist.hscr_visible && (g_showlist.isHover_hscrollbar(g_cursor.x , g_cursor.y))) {
					if(intern_step<0) {
						g_showlist.setColumnsOffset((g_showlist.totalCols - g_showlist.columnsOffset) > g_showlist.totalColsVis ? g_showlist.columnsOffset+1 : g_showlist.columnsOffset);
					} else {
						g_showlist.setColumnsOffset(g_showlist.columnsOffset > 0 ? g_showlist.columnsOffset-1 : 0);
					}
					brw.repaint();
			} else {
				var gbWheelStep = step;
				if(!gbWheelStep && intern_step) gbWheelStep = intern_step > 0 ? 1 : -1;
				gbWheelScroll(gbWheelStep);
				g_tooltip.Deactivate();
			}
		} else {
			if(properties.DragToPlaylist) g_plmanager.checkstate("wheel", g_cursor.x, g_cursor.y, intern_step);
		}
	}
}

function on_mouse_leave() {
	g_resizing.on_mouse("leave", -1, -1);
	g_cursor.onMouse("leave");
	if(brw.album_Rclicked_index>-1 && !g_avoid_on_mouse_leave) brw.album_Rclicked_index = -1;
	else g_avoid_on_mouse_leave=false;

    if(properties.showscrollbar && g_scrollbar && g_scrollbar.isVisible) {
        g_scrollbar.check("leave", 0, 0);
    }

    if(g_showlist.idx > -1) {
		g_showlist.check("leave", -1, -1);
    }

    brw.on_mouse("leave", 0, 0);

	g_cursor.x = 0;
    g_cursor.y = 0;

    g_ishover = false;
    brw.repaint();
}

function gbApplyDuiBg() {
	try {
		var fwOffGb = (typeof fw_sharedOn === 'function') ? !fw_sharedOn(true) : false;
		if (fwOffGb && colors && colors.normal_bg !== undefined && colors.normal_bg !== null) {
			colors.showlist_bg = colors.normal_bg;
			colors.showlist_arrow = colors.normal_bg;
		}
	} catch (eDuiGb2) {   }
}
function get_colors() {
	get_colors_global();
	dark = {
		normal_txt : darkcolors.normal_txt,
		faded_txt : colors.faded_txt,
		progressbar_linecolor1 : GetGrey(255,25),
		progressbar_linecolor2 : GetGrey(255,0),
		progressbar_color_bg_off : GetGrey(0,0),
		progressbar_color_bg_on : GetGrey(255,25),
		progressbar_color_shadow : GetGrey(0,6),
		albumartprogressbar_color_rectline : GetGrey(255,30),
		albumartprogressbar_color_overlay : GetGrey(255,30),
		showlist_selected_grad1 : GetGrey(255,0),
		showlist_selected_grad2 : GetGrey(255,45),
		showlist_selected_grad2_play : GetGrey(255,30),
		g_color_flash_bg : GetGrey(255,40),
		g_color_flash_rectline : GetGrey(255,71),
		showlist_close_bg : RGB(232,17,35),
		rating_icon_on : GetGrey(150),
		rating_icon_off : GetGrey(95),
		rating_icon_border : GetGrey(0,0),
		showlist_close_icon : GetGrey(255),
		showlist_close_iconhv : RGB(232,17,35),
		border_color : GetGrey(255,30),
		albumartprogressbar_overlay : GetGrey(255,30),
	}
	light = {
		normal_txt : GetGrey(0),
		faded_txt : GetGrey(70),
		progressbar_linecolor1 : GetGrey(0,50),
		progressbar_linecolor2 : GetGrey(255,0),
		progressbar_color_bg_off : GetGrey(255,0),
		progressbar_color_bg_on : GetGrey(255,70),
		progressbar_color_shadow : GetGrey(0,4),
		albumartprogressbar_color_rectline : GetGrey(0,40),
		albumartprogressbar_color_overlay : GetGrey(0,80),
		showlist_selected_grad1 : GetGrey(255,0),
		showlist_selected_grad2 : GetGrey(0,36),
		showlist_selected_grad2_play : GetGrey(0,26),
		g_color_flash_bg : GetGrey(0,15),
		g_color_flash_rectline : GetGrey(0,46),
		showlist_close_bg : RGB(232,17,35),
		rating_icon_on : GetGrey(100),
		rating_icon_off : GetGrey(175),
		rating_icon_border : GetGrey(0,0),
		showlist_close_icon : GetGrey(0,165),
		showlist_close_iconhv : RGB(232,17,35),
		border_color : GetGrey(0,60),
		border_color_colored : GetGrey(0,20),
		border_color_colored_darklayout : GetGrey(255,30),
		albumartprogressbar_overlay : GetGrey(0,80),
	}
	colors.showlist_arrow = colors.showlist_bg;
	if(properties.darklayout){
		switch (globalProperties.colorsMainPanel) {
			case 1:
				colors.showlist_bg = GetGrey(25, 70);
				colors.showlist_arrow = GetGrey(25,255);
				colors.showlist_border_color = GetGrey(255,30);
				break;

			case 2:
				colors.showlist_bg = GetGrey(25, 70);
				colors.showlist_border_color = GetGrey(255,50);
				break;

			case 3:
				colors.showlist_bg = GetGrey(25, 70);
				colors.showlist_arrow = GetGrey(25,255);
				colors.showlist_border_color = GetGrey(255,30);
				break;

			default:
				colors.showlist_bg = GetGrey(25);
				colors.showlist_arrow = GetGrey(25,255);
				colors.showlist_border_color = GetGrey(255,30);
				break;
		}
		fw_bottomFadeApplyColors(colors, true);

		colors.flash_bg = GetGrey(255,40);
		colors.flash_rectline = GetGrey(255,71);

		image_playing_playlist = gb_playing_glyph1;

		colors.headerbar_settings_bghv = GetGrey(255,40);
		colors.headerbar_grad1 = GetGrey(0,0);
		colors.headerbar_grad2 = GetGrey(0,0);
		colors.headerbar_resize_btn = GetGrey(255,200);
		colors.headerbar_resize_btnhv = GetGrey(255);
		colors.no_headerbar_top = GetGrey(0,0);

		colors.albumartprogressbar_txt = darkcolors.normal_txt;
		colors.albumartprogressbar_overlay = GetGrey(0,80);
		colors.albumartprogressbar_rectline = GetGrey(255,40);

		colors.cover_hoverOverlay = GetGrey(0,155);
		colors.covergrad_hoverOverlay = GetGrey(0,255);
		colors.cover_rectline = GetGrey(255,20);
		colors.cover_nocover_rectline = GetGrey(255,45);
		colors.play_bt = GetGrey(255);

		colors.cover_ellipse_before_rectline = GetGrey(255,30);
		colors.cover_ellipse_nowplaying_rectline = GetGrey(255,30);
		colors.cover_ellipse_after_rectline = GetGrey(255,10);
		colors.cover_ellipse_notloaded_rectline = GetGrey(255,50);
		colors.cover_ellipse_nowplaying = GetGrey(0,150);
		colors.cover_ellipse_hover = GetGrey(0,220);

		colors.nowplaying_animation_circle = GetGrey(255,50);
		colors.nowplaying_animation_line = GetGrey(255,35);

		properties.CoverShadowOpacity = (255-properties.default_CoverShadowOpacity)*0.2+properties.default_CoverShadowOpacity;

		colors.cover_shadow = GetGrey(0, properties.CoverShadowOpacity);
		colors.cover_shadow_hover = GetGrey(0, (255-properties.CoverShadowOpacity)*2/3+properties.CoverShadowOpacity);
		colors.cover_shadow_bg = GetGrey(255);

		colors.cover_date_bg = GetGrey(255,185);
		colors.cover_date_txt = GetGrey(0);
		colors.cover_date_bg_fast = GetGrey(0,155);
		colors.cover_date_txt_fast = GetGrey(255,155);
		colors.dragcover_itemsbg = GetGrey(240,255);
		colors.dragcover_itemstxt = GetGrey(0);

		colors.showlist_color_overlay = GetGrey(0,80);
		colors.showlist_close_bg = RGB(232,17,35);
		colors.showlist_close_icon =  GetGrey(255);
		colors.showlist_close_iconhv =  RGB(232,17,35);
		colors.showlist_selected_grad1=GetGrey(255,0);
		colors.showlist_selected_grad2=GetGrey(255,45);
		colors.showlist_selected_grad2_play=GetGrey(255,30);
		colors.showlist_scroll_btns_bg = GetGrey(255);
		colors.showlist_scroll_btns_icon = GetGrey(0);
		colors.showlist_dragtrackbg = GetGrey(255,175);
		colors.showlist_dragitemstxt = GetGrey(0);

		colors.overlay_on_hover = GetGrey(0,130);
		gbApplyDuiBg();
	} else {
		switch (globalProperties.colorsMainPanel) {
			case 1:
				colors.showlist_bg = GetGrey(255,70);
				colors.showlist_arrow = GetGrey(255,255);
				colors.showlist_border_color = GetGrey(210);
				break;

			case 2:
				colors.showlist_bg = GetGrey(0,10);
				colors.showlist_border_color = GetGrey(210);
				break;

			case 3:
				colors.showlist_bg = GetGrey(255,70);
				colors.showlist_arrow = GetGrey(255,255);
				colors.showlist_border_color = GetGrey(210);
				break;

			default:
				colors.showlist_bg = GetGrey(255);
				colors.showlist_arrow = GetGrey(255,255);
				colors.showlist_border_color = GetGrey(210);
				break;
		}
		fw_bottomFadeApplyColors(colors, false);

		colors.flash_bg = GetGrey(0,10);
		colors.flash_rectline = GetGrey(0,41);

		gbApplyDuiBg();

		image_playing_playlist = gb_playing_glyph1;

		colors.headerbar_settings_bghv = GetGrey(230);
		colors.headerbar_grad1 = GetGrey(255,0);
		colors.headerbar_grad2 = GetGrey(255,40);
		colors.headerbar_resize_btn = GetGrey(0,120);
		colors.headerbar_resize_btnhv = GetGrey(0);
		colors.no_headerbar_top = GetGrey(255);

		colors.albumartprogressbar_txt = GetGrey(255);
		colors.albumartprogressbar_overlay = GetGrey(0,80);
		colors.albumartprogressbar_rectline = GetGrey(0,40);

		colors.cover_hoverOverlay = GetGrey(0,155);
		colors.covergrad_hoverOverlay = GetGrey(0,255);
		colors.cover_rectline = GetGrey(0,25);
		colors.cover_nocover_rectline = GetGrey(0,35);
		colors.play_bt = GetGrey(255);

		colors.cover_ellipse_before_rectline = GetGrey(255,30);
		colors.cover_ellipse_nowplaying_rectline = GetGrey(255,30);
		colors.cover_ellipse_after_rectline = GetGrey(255,10);
		colors.cover_ellipse_notloaded_rectline = GetGrey(0,25);
		colors.cover_ellipse_nowplaying = GetGrey(0,150);
		colors.cover_ellipse_hover = GetGrey(0,160);

		colors.nowplaying_animation_circle = GetGrey(0,20);
		colors.nowplaying_animation_line = GetGrey(0,35);

		properties.CoverShadowOpacity = properties.default_CoverShadowOpacity;
		colors.cover_shadow = GetGrey(0, properties.CoverShadowOpacity);
		colors.cover_shadow_hover = GetGrey(0, (255-properties.CoverShadowOpacity)*0.15+properties.CoverShadowOpacity);
		colors.cover_shadow_bg = GetGrey(255);

		colors.cover_date_bg = GetGrey(0,115);
		colors.cover_date_txt = GetGrey(255);
		colors.cover_date_bg_fast = GetGrey(0,155);
		colors.cover_date_txt_fast = GetGrey(255,155);
		colors.dragcover_itemsbg = GetGrey(20);
		colors.dragcover_itemstxt = GetGrey(255);

		colors.showlist_color_overlay = GetGrey(0,80);
		colors.showlist_close_bg = RGB(232,17,35);
		colors.showlist_close_icon =  GetGrey(0,165);
		colors.showlist_close_iconhv =  RGB(232,17,35);
		colors.showlist_selected_grad1=GetGrey(255,0);
		colors.showlist_selected_grad2=GetGrey(0,36);
		colors.showlist_selected_grad2_play=GetGrey(0,26);
		colors.showlist_scroll_btns_bg = GetGrey(30);
		colors.showlist_scroll_btns_icon = GetGrey(255);
		colors.showlist_dragtrackbg = GetGrey(0,175);
		colors.showlist_dragitemstxt = GetGrey(255);

		colors.overlay_on_hover = GetGrey(0,130);		
	}
}

function get_images() {
	if (typeof cover !== "undefined" && cover) {
		cover.extend_img = { glyph: 0xE96E, size: 18, Width: 22, Height: 22 };
		cover.retract_img = { glyph: 0xE96D, size: 18, Width: 22, Height: 22 };
		cover.nocover_img = themePlaceholderImage("nocover.png");
		cover.stream_img = themePlaceholderImage("stream.png");
	}
	if (g_filterbox && g_filterbox.images)
		g_filterbox.images.search_icon = { glyph: 0xE721, size: 14, Width: 27, Height: 25 };
}
function on_font_changed() {
    get_font();
	themeRebuildImages();
	brw.on_font_changed(true);
	g_showlist.onFontChanged();
	brw.get_metrics_called = false;
	g_filterbox.onFontChanged();
	on_size(window.Width, window.Height);
}

function on_colours_changed() {
    get_colors();
	brw.refresh_thumbnails();
	brw.refresh_shadows();
	brw.refreshDates();	
	g_showlist.setImages();
	g_filterbox.on_init();
	g_headerbar.onColorsChanged();
	brw.setResizeButton(65,14);
	if(g_scrollbar.isVisible) g_scrollbar.setCursorButton();
    brw.repaint();
}

function on_script_unload() {
	gbStopProgressTimer();
}

function lxRefresh() {
	try { window.Repaint(); } catch (e) {   }
}

function on_playback_stop(reason) {
	g_seconds = 0;
	gbStopProgressTimer();
	fw_progressClockReset(gb_progress_clock, -1);
	g_showlist.CheckIfPlaying();
	if(window.IsVisible) {
		if(g_showlist.idx > -1) {
			if(g_showlist.y > 0 - g_showlist.h && g_showlist.y < wh) {
				brw.repaint();
			}
		}
		switch(reason) {
		case 0:
		case 1:
			brw.repaint();
			break;
		case 2:
			break;
		};
	}
}

function on_playback_pause() {
	if (fb.IsPaused) {
		var local = fw_progressClockTime(gb_progress_clock);
		if (local === null) local = fb.PlaybackTime;
		fw_progressClockReset(gb_progress_clock, local);
		gbStopProgressTimer();
	} else if (fb.IsPlaying) {
		fw_progressClockSync(gb_progress_clock, fb.PlaybackTime, g_seconds, true);
		gbStartProgressTimer();
	}
	if (window.IsVisible && brw) brw.repaint();
}
function on_playback_start() {
	fw_progressClockSync(gb_progress_clock, fb.PlaybackTime, g_seconds, true);
	gbStartProgressTimer();
}

function on_playback_new_track(metadb) {
	g_showlist.CheckIfPlaying();
	try { g_showlist.pbOverlay = 0; g_showlist.pbRectline = 0; } catch (ePBNew) {   }
	g_seconds = 0;
	fw_progressClockReset(gb_progress_clock, 0);
	if (fb.IsPlaying && !fb.IsPaused) gbStartProgressTimer();
	try{
		playing_track_playcount = TF.play_count.Eval();
	} catch (e) {   }
	if(window.IsVisible){
		if((properties.followNowPlaying && !getRightPlaylistState()) || g_showlist.isPlaying || FocusOnNowPlaying && !brw.firstInitialisation) {

			if(plman.ActivePlaylist!=plman.PlayingPlaylist && (properties.followNowPlaying && !getRightPlaylistState())) {
				plman.ActivePlaylist = plman.PlayingPlaylist;
			}

			var isFound = brw.seek_track(metadb);
			if(!isFound) {
				if((properties.followNowPlaying && !getRightPlaylistState()) || FocusOnNowPlaying && !brw.firstInitialisation){
					FocusOnNowPlaying = true;
					if(fb.GetNowPlaying()) {
						brw.populate(18);
					} else {
						timers.showItem = setTimeout(function(){
							brw.populate(19);
							clearTimeout(timers.showItem);
							timers.showItem=false;
						}, 200);
					}
				}
			}
		}
		timers.updateHeaderText = setTimeout(function(){			g_headerbar.setDisplayedInfo();
			brw.repaint();
			clearTimeout(timers.updateHeaderText);
			timers.updateHeaderText=false;
		}, 200);
		brw.repaint();
	} else {
		update_headerbar = true;
	}
}

function on_playback_time(time) {
	g_seconds = time;
	if (fb.IsPlaying && !fb.IsPaused) {
		fw_progressClockSync(gb_progress_clock, fb.PlaybackTime, time, false);
		if (!gb_progress_timer) gbStartProgressTimer();
	}
	if(window.IsVisible) {
		if(g_showlist.idx > -1 && g_showlist.playing_row_w>0) {
			if(g_showlist.y > 0 - g_showlist.h && g_showlist.y < wh && g_showlist.playing_row_y>0) {
				brw.RepaintRect(g_showlist.playing_row_x, g_showlist.playing_row_y, g_showlist.playing_row_w+4, g_showlist.playing_row_h+4);
			}
		}
	}
}
function on_playback_seek(time) {
	g_seconds = time;
	fw_progressClockSync(gb_progress_clock, fb.PlaybackTime, time, true);
	if (fb.IsPlaying && !fb.IsPaused && !gb_progress_timer) gbStartProgressTimer();
	if(window.IsVisible) {
		if(g_showlist.idx > -1 && g_showlist.playing_row_w>0) {
			if(g_showlist.y > 0 - g_showlist.h && g_showlist.y < wh) {
				brw.RepaintRect(g_showlist.playing_row_x, g_showlist.playing_row_y, g_showlist.playing_row_w+4, g_showlist.playing_row_h+4);
			}
		}
	}
}

function on_playlist_switch() {
	if(brw.followActivePlaylist){
		if(!g_avoid_on_playlist_switch) {
			if(window.IsVisible) {
				if(!g_avoid_on_playlists_changed) {
					var new_SourcePlaylistIdx = brw.calculateSourcePlaylist();
				}
				if(new_SourcePlaylistIdx!=brw.SourcePlaylistIdx){
					if(window.IsVisible) brw.populate(20);
					else set_update_function('brw.populate(20);');
					g_avoid_on_items_added=true;
					g_avoid_on_items_removed=true;
				}
				timers.avoidCallbacks && clearTimeout(timers.avoidCallbacks);
				timers.avoidCallbacks = setTimeout(function() {
					g_avoid_on_items_added=false;
					g_avoid_on_items_removed=false;
					clearTimeout(timers.avoidCallbacks);
					timers.avoidCallbacks = false;
				}, 30);
			}
		} else g_avoid_on_playlist_switch = false;
	}
}
function on_playlist_items_reordered(playlist) {
	source_playlist_idx = brw.calculateSourcePlaylist();
	if(brw.followActivePlaylist || source_playlist_idx==playlist){
		if(window.IsVisible) {
			if(playlist==brw.SourcePlaylistIdx) brw.populate(21);
			set_update_function("");
		} else set_update_function('on_playlist_items_reordered('+playlist+')');
	}
}
var gbPlaylistsChangedTimer = 0;
function gbApplyPlaylistsChanged() {
	new_playlist_idx = brw.calculateSourcePlaylist();
	if(new_playlist_idx!=brw.SourcePlaylistIdx && !g_avoid_on_playlists_changed) brw.populate(46);
	if(brw.followActivePlaylist){
		if(!g_avoid_on_playlists_changed){
			if(window.IsVisible) {
				if(properties.DragToPlaylist) g_plmanager.setPlaylistList();
				set_update_function("");
			} else {
				set_update_function('on_playlists_changed();');
				if(properties.DropInplaylist) g_plmanager.refresh_required = true;
			}
		}
	}
	if(!window.IsVisible) {
		if(properties.DropInplaylist) g_plmanager.refresh_required = true;
	}
}
function on_playlists_changed() {
	if(window.IsVisible) {
		if(g_avoid_on_playlists_changed) return;
		if(gbPlaylistsChangedTimer) clearTimeout(gbPlaylistsChangedTimer);
		gbPlaylistsChangedTimer = setTimeout(function() {
			gbPlaylistsChangedTimer = 0;
			if(g_avoid_on_playlists_changed) return;
			gbApplyPlaylistsChanged();
		}, 120);
		return;
	}
	gbApplyPlaylistsChanged();
}function on_playlist_items_selection_change() {
	if(window.IsVisible) brw.repaint();
	else g_showlist.resetSelection();
};

function on_playlist_items_added(playlist) {
	source_playlist_idx = brw.calculateSourcePlaylist();
	if(brw.followActivePlaylist || source_playlist_idx==playlist){
		if(!g_avoid_on_items_added){
			g_avoid_on_items_removed=true;
			g_avoid_on_playlist_switch=true;
			if(playlist==source_playlist_idx && !brw.external_dragging) {
				if(!window.IsVisible) set_update_function("brw.populate(22)");
				else {
					brw.populate(22,false,true);
					window.Repaint();
					set_update_function("");
				}
			}
			timers.avoidCallbacks && clearTimeout(timers.avoidCallbacks);
			timers.avoidCallbacks = setTimeout(function() {
				g_avoid_on_items_removed=false;
				g_avoid_on_playlist_switch=false;
				clearTimeout(timers.avoidCallbacks);
				timers.avoidCallbacks = false;
			}, 30);
		}
	}
}

function on_playlist_items_removed(playlist) {
	source_playlist_idx = brw.calculateSourcePlaylist();
	if(brw.followActivePlaylist || source_playlist_idx==playlist){
		if(!g_avoid_on_items_removed && !g_avoid_on_playlists_changed){
			g_avoid_on_items_added=true;
			g_avoid_on_playlist_switch=true;
			if(playlist==source_playlist_idx && !brw.external_dragging) {
				if(!window.IsVisible) set_update_function("brw.populate(23)");
				else {
					brw.populate(23,false,true);
					window.Repaint();
					set_update_function("");
				}
			}
			timers.avoidCallbacks && clearTimeout(timers.avoidCallbacks);
			timers.avoidCallbacks = setTimeout(function() {
				g_avoid_on_items_added=false;
				g_avoid_on_playlist_switch=false;
				clearTimeout(timers.avoidCallbacks);
				timers.avoidCallbacks = false;
			}, 30);
		}
	}
}
function on_library_items_added() {
	if(LibraryItems_counter<1) {
		LibraryItems_counter = fb.GetLibraryItems().Count;
		brw.repaint();
	}
	if(brw_populate_callID == 'on_metadb_changed') {
		timer.reset(timer.populate, 0);
		brw_populate_callID = '';
	}
};
function on_metadb_changed(metadbs, fromhook) {
	if(window.IsVisible) {
		playing_track_new_count = parseInt(playing_track_playcount,10)+1;
		try{
			if(fb.IsPlaying && metadbs.Count==1 && metadbs[0].RawPath==fb.GetNowPlaying().RawPath && TF.play_count.Eval()==(playing_track_new_count)) {
				playing_track_playcount = playing_track_new_count;
				return;
			}
			if(metadbs.Count==1 && TrackType(metadbs[0])>=3) return;

		} catch (e) {   }

		if(g_rating_updated || fromhook) {
			g_rating_updated = false;
			return;
		};
			timer.brw_populate('on_metadb_changed',false,true);
			return;
	} else {
		if(g_avoid_on_metadb_changed || fromhook) {
			g_avoid_on_metadb_changed = false;
			return;
		}
		Update_Required_function = 'brw.populate(24);';
	}
}

function on_drag_enter(action, x, y, mask) {
	action.Effect = 0;
}

function on_drag_leave() {
	g_lbtn_click = false;
	g_resizing.on_mouse("lbtn_up", 0, 0, null);
	if(properties.DragToPlaylist) {
		len = g_plmanager.playlists.length;
		for(var i = 0; i < len ; i++) {
			if(g_plmanager.playlists[i].type==2) {
				g_plmanager.playlists[i].checkstate("move", -1, -1, i);
			}
		}
		g_plmanager.checkstate("move", -1, -1);
		g_cursor.x = g_cursor.y = -1;
		brw.repaint();
	}
}

function on_drag_drop(action, x, y, mask) {
	g_lbtn_click = false;
	if(g_dragA || g_dragR) {
		g_resizing.on_mouse("lbtn_up", 0, 0, null);
	}
	action.Effect = 0;
	brw.click_down = false;
	if(properties.DragToPlaylist) g_plmanager.checkstate("up", x, y);
	brw.on_mouse("lbtn_up", x, y);
	brw.repaint();
}

function on_drag_over(action, x, y, mask) {
	if(!(g_dragA || g_dragR)) {
		action.Effect = 0;
		return;
	}
    if(x == g_cursor.x && y == g_cursor.y) return true;
	if(properties.DragToPlaylist) g_plmanager.checkstate("move", x, y);
	try{
	} catch (e) {   }
    g_cursor.x = x;
    g_cursor.y = y;
}
function darkApply(area, val) {
	if (!(area === 'library' || area === 'all')) return;
	properties.darklayout = val;
	try { window.SetProperty("显示·深色布局", val); } catch (eD1) {   }
	try { on_colours_changed(); } catch (eD2) {   }
	try { brw.repaint(); } catch (eD3) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'library_selection_reloaded') {
		var _lp = parseInt(info, 10);
		if (brw && !isNaN(_lp) && _lp === brw.SourcePlaylistIdx) {
			if (window.IsVisible) {
				brw.populate(47, false, true);
				window.Repaint();
			} else {
				set_update_function("brw.populate(47)");
			}
		}
		return;
	}
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		if (name === 'interface_scaling_mode') {
			try {
				try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScGb0) {   }
				var _gbScaleAnchor = 0;
				try {
					if (brw && brw.rowHeight > 0) _gbScaleAnchor = scroll_ / Math.max(1, brw.rowHeight) * Math.max(1, brw.totalColumns || 1);
				} catch (eScGbAn) { _gbScaleAnchor = 0; }
				var _gbScaleExpanded = -1, _gbScaleColOffset = 0;
				try { _gbScaleExpanded = g_showlist.idx; _gbScaleColOffset = g_showlist.columnsOffset; } catch (eScGbEx) {   }
				try { if (typeof gbScrollStop === 'function') gbScrollStop(); } catch (eScGbSt) {   }
				try { if (typeof on_mouse_leave === 'function') on_mouse_leave(); } catch (eScGbLv) {   }
				try { if (typeof g_tooltip !== 'undefined' && g_tooltip) g_tooltip.Deactivate(); } catch (eScGbTt) {   }
				try { get_font(); } catch (eScGb1) {   }
				try { if (brw && brw.showheaderbar) brw.showheaderbar(); } catch (eScGb2) {   }
				try { if (g_filterbox) { g_filterbox.paddingLeft = eolePx(30); g_filterbox.paddingTop = eolePx(2); } } catch (eScGb3) {   }
				try {
					if (typeof g_plmanager !== 'undefined' && g_plmanager) {
						g_plmanager.rowHeight = eoleFontPx(g_fsize) * 3;
						if (g_plmanager.isOpened) g_plmanager.setPlaylistList();
					}
				} catch (eScGb4) {   }
				try { if (g_headerbar) g_headerbar.RightTextLength = -1; } catch (eScGb5) {   }
				on_font_changed();
				try {
					if (brw) {
						var _gbScaleScroll = _gbScaleAnchor / Math.max(1, brw.totalColumns || 1) * brw.rowHeight;
						if (g_scrollbar && typeof g_scrollbar.check_scroll === 'function') _gbScaleScroll = g_scrollbar.check_scroll(_gbScaleScroll);
						scroll = scroll_ = _gbScaleScroll;
						if (_gbScaleExpanded > -1 && g_showlist.idx === _gbScaleExpanded) {
							g_showlist.setColumnsOffset(Math.max(0, Math.min(_gbScaleColOffset, g_showlist.totalCols - g_showlist.totalColsVis)));
						}
						g_scrollbar.setCursor(brw.totalRowsVis * brw.rowHeight, brw.rowHeight * brw.rowsCount, scroll);
						window.Repaint();
					}
				} catch (eScGbRs) {   }
			} catch (eScGb6) {   }
			return;
		}
		try { window.Repaint(); } catch (eSyncRp) {   }
	}
	if (lxNotify(name, info)) return;
	if (name === 'lx_cover_ready' || name === 'lx_cover_path') {
		try { if (typeof fw_coverNotify === 'function') fw_coverNotify(info); } catch (esCv) {   }
		try { g_showlist.pbOverlay = 0; g_showlist.pbRectline = 0; } catch (esPb) {   }
		try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (esRp) {   }
	}
	if (name === 'fw_accent') {
		var _gbAccChanged = false;
		try { if (typeof fw_accentIngest === 'function') _gbAccChanged = fw_accentIngest(info); } catch (esAi) { _gbAccChanged = false; }
		if (_gbAccChanged) {
			try { g_showlist.pbOverlay = 0; g_showlist.pbRectline = 0; } catch (esPb2) {   }
			try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (esRp2) {   }
		}
	}
    switch(name) {
		case "fw_values": try { fw_adopt(info); } catch (eFV) {   } try { g_showlist.reset(); } catch (eFW2) {   } break;
		case "fullscreenWallpaper":
			fw_setOn(info);
			try { fw_setPseudoTransparency(!!info); } catch (e) {   }
			try { g_showlist.reset(); } catch (eFW3) {   }
			try { get_colors(); } catch (eGC) {   }
		break;
		case "fullscreenWallpaperRepaint":
			try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
		break;
		case "setGlobalParameter":
			setGlobalParameter(info[0],info[1]);
		break;			
		case "use_ratings_file_tags":
			globalProperties.use_ratings_file_tags = info;
			window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
			reloadPanelSafe();
		break;
		case "colors":
			if(layout_state.isEqual(0)) {
				globalProperties.colorsMainPanel = info;
				window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
				get_colors();
				g_showlist.reset();
				brw.repaint();
			}
		break;
		case "Right_panel_follow_cursor":
			properties.right_panel_follow_cursor = info;
			window.SetProperty("主面板·右侧面板跟随光标", properties.right_panel_follow_cursor);
			g_showlist.refresh();
			brw.refresh_thumbnails();
			brw.repaint();
			break;
		case "MemSolicitation":
			applyMemoryParametersLocally(info);
			if(globalProperties.load_covers_at_startup && globalProperties.enableDiskCache) setTimeout(preload_cached_covers_browser, 300);
		break;
		case "showFiltersTogglerBtn":
			properties.displayToggleBtns=info;
			window.SetProperty("显示·切换按钮", properties.displayToggleBtns);
			brw.repaint();
		break;
		case "thumbnailWidthMax":
			globalProperties.thumbnailWidthMax = Number(info);
			window.SetProperty("全局·缩略图最大宽度", globalProperties.thumbnailWidthMax);
		break;
		case "coverCacheWidthMax":
			globalProperties.coverCacheWidthMax = Number(info);
			window.SetProperty("全局·封面缓存最大宽度", globalProperties.coverCacheWidthMax);
		break;
		case "Randomsetfocus":
			randomStartTime = Date.now();
		break;
		case "UpdatePlaylists":
			brw.setSourcePlaylist();
		break;
		case "nowPlayingTrack":
			g_avoid_on_playlist_switch = true;
		break;
		case "left_filter_state":
			properties.leftFilterState = info;
			window.SetProperty("主面板·左侧筛选面板状态", properties.leftFilterState);
		break;
		case "titlebar_search":
		break;
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement),
			on_font_changed();
			if(g_showlist.idx>=0){
				playlist = brw.groups[g_showlist.idx].pl;
				g_showlist.calcHeight(playlist, g_showlist.idx);
				g_showlist.reset(g_showlist.idx, g_showlist.rowIdx);
			}
			brw.repaint();
		break;
		case "rating_updated":
			g_rating_updated=true;
			if(properties.showRating && g_showlist.idx > -1){
				if(window.IsVisible && !timers.ratingUpdate){
					timers.ratingUpdate = setTimeout(function(){
						g_showlist.refreshRows();
						brw.repaint();
						clearTimeout(timers.ratingUpdate);
						timers.ratingUpdate=false;
					}, 300);
				} else set_update_function("g_showlist.refresh();brw.repaint();");
			}
		break;
		case "refresh_filters":
			timers.ratingUpdate = setTimeout(function(){
				g_avoid_history = true;
				clearTimeout(timers.ratingUpdate);
				timers.ratingUpdate=false;
			}, 300);
		break;
		case "reset_filters":
			g_filterbox.clearInputbox();
		break;
		case "nowplayinglib_state":
			nowplayinglib_state.value=info;
			if(nowplayinglib_state.isActive()) {
				g_resizing.resizing_right = true;
				properties.showInLibrary = properties.showInLibrary_RightPlaylistOn;
				brw.calculateSourcePlaylist();
			} else {
				g_resizing.resizing_right = false;
				properties.showInLibrary = properties.showInLibrary_RightPlaylistOff;
				brw.calculateSourcePlaylist();
			}
			try { if(typeof(g_headerbar)!=="undefined" && g_headerbar && g_headerbar.setRightListButton) g_headerbar.setRightListButton(); } catch(eRLH) {}
			try { if(typeof(brw)!=="undefined" && brw && brw.repaint) brw.repaint(); } catch(eRLR) {}
		break;
		case "nowplayingplaylist_state":
			nowplayingplaylist_state.value=info;
		break;
		case "nowplayingbio_state":
			nowplayingbio_state.value=info;
		break;
		case "nowplayinglxbox_state":
			nowplayinglxbox_state.value=info;
		break;
		case "trackinfostext_state":
			trackinfostext_state.value=info;
			g_showlist.refresh();
		break;		
		case "trackinfoslib_state":
			trackinfoslib_state.value=info;
			if(getRightPlaylistState()) {
				properties.showInLibrary = properties.showInLibrary_RightPlaylistOn;
				brw.calculateSourcePlaylist();
			} else {
				properties.showInLibrary = properties.showInLibrary_RightPlaylistOff;
				brw.calculateSourcePlaylist();
			}
			g_showlist.refresh();
			brw.refresh_thumbnails();
		break;
		case "trackinfosplaylist_state":
			trackinfosplaylist_state.value=info;
		break;
		case "trackinfosbio_state":
			trackinfosbio_state.value=info;
		break;
		case "trackinfoslxbox_state":
			trackinfoslxbox_state.value=info;
		break;
		case "stopFlashNowPlaying":
			brw.stopFlashNowPlaying();
			brw.repaint();
		break;
		case "DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
			brw.repaint();
		break;
		case "DeleteCacheState":
			globalProperties.deleteDiskCache = !!info;
			window.SetProperty("封面·下次启动时删除缓存", globalProperties.deleteDiskCache);
		break;
		case "LoadAllCoversState":
			globalProperties.load_covers_at_startup = info;
			window.SetProperty("封面·启动时全部加载", globalProperties.load_covers_at_startup);
		break;
		case "LoadAllArtistImgState":
			globalProperties.load_artist_img_at_startup = info;
			window.SetProperty("艺术家图片·启动时全部加载", globalProperties.load_artist_img_at_startup);
		break;
		case "libraryfilter_state":
			libraryfilter_state.value=info;
			g_resizing.resizing_left = libraryfilter_state.isActive();
		break;
		case "RefreshImageCover":
			brw.refresh_all_images();
			var metadb = new FbMetadbHandleList(info);
			g_image_cache.resetMetadb(metadb[0])
		break;
        case "FocusOnTrack":
			if(window.IsVisible && !avoidShowNowPlaying){
				avoidShowNowPlaying = true;
				brw.focus_on_track(info);
				if(timers.avoidShowNowPlaying) clearTimeout(timers.avoidShowNowPlaying);
				timers.avoidShowNowPlaying = setTimeout(function() {
					avoidShowNowPlaying = false;
					FocusOnNowPlaying = false;
					clearTimeout(timers.avoidShowNowPlaying);
					timers.avoidShowNowPlaying = false;
				}, 500);
			}
            break;
        case "FocusOnNowPlayingForce":
        case "FocusOnNowPlaying":
			if(window.IsVisible && (!getRightPlaylistState() || name=='FocusOnNowPlayingForce') && !avoidShowNowPlaying){
				brw.followActivePlaylist_temp = !properties.showInLibrary;
				avoidShowNowPlaying = true;
				if(info!=null) {
					brw.focus_on_nowplaying(info);
				} else {
					FocusOnNowPlaying = true;
					clearTimeout(timers.showItem);
					timers.showItem = setTimeout(function(){
						FocusOnNowPlaying = false;
						clearTimeout(timers.showItem);
						timers.showItem = false;
					}, 2000);
				}
				if(timers.avoidShowNowPlaying) clearTimeout(timers.avoidShowNowPlaying);
				timers.avoidShowNowPlaying = setTimeout(function() {
					avoidShowNowPlaying = false;
					FocusOnNowPlaying = false;
					clearTimeout(timers.avoidShowNowPlaying);
					timers.avoidShowNowPlaying = false;
				}, 500);
			}
            break;
        case "WSH_panels_reload":
			reloadPanelSafe();
            break;
		case "hereIsGenreList":
			var genreParsed = JSON_parse(info);
			if (genreParsed) g_genre_cache = genreParsed;
			break;
		case "giveMeGenreList":
			if(!timers.returnGenre && !g_genre_cache.isEmpty()){
				timers.returnGenre=true;
				timers.returnGenre = setTimeout(function() {
					clearTimeout(timers.returnGenre);
					timers.returnGenre=false;
					fw_notify("hereIsGenreList",JSON_stringify(g_genre_cache));
				}, 150);
			}
            break;
    }
}

function on_char(code) {
    if(brw.showFilterBox && properties.showheaderbar  && g_filterbox.inputbox.visible) {
        g_filterbox.on_char(code);
    }
};

function on_key_up(vkey) {
    if(brw.showFilterBox && properties.showheaderbar  && g_filterbox.inputbox.visible) {
        g_filterbox.on_key("up", vkey);

    }
};

function on_key_down(vkey) {
    var mask = GetKeyboardMask();
	var active_filterbox = false;
    if(brw.showFilterBox && properties.showheaderbar  && g_filterbox.inputbox.visible) {
		active_filterbox = g_filterbox.inputbox.isActive();
        g_filterbox.on_key("down", vkey);
    }
	if (mask == KMask.none) {
		switch (vkey) {
		case VK_F2:
			break;
		case VK_F3:
			break;
		case VK_F5:
			brw.repaint();
			break;
		case VK_F6:
			break;
		case VK_TAB:
			break;
		case VK_BACK:
			break;
		case VK_ESCAPE:
			if(active_filterbox) g_filterbox.clearInputbox();
			else if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
			break;
		case 222:
			break;
		case VK_UP:
			on_mouse_wheel(1);
			break;
		case VK_DOWN:
			on_mouse_wheel(-1);
			break;
		case VK_PGUP:
			gbScrollStop();
			scroll-=brw.totalRowsVis*brw.rowHeight;
			scroll=g_scrollbar.check_scroll(scroll);
			g_scrollbar.setCursor(0, 0, scroll);
			break;
		case VK_PGDN:
			gbScrollStop();
			scroll+=brw.totalRowsVis*brw.rowHeight;
			scroll=g_scrollbar.check_scroll(scroll);
			g_scrollbar.setCursor(0, 0, scroll);
			break;
		case VK_RETURN:
			break;
		case VK_END:
			gbScrollStop();
			scroll=brw.rowHeight*brw.rowsCount + g_showlist.h;
			scroll=g_scrollbar.check_scroll(scroll);
			g_scrollbar.setCursor(0, 0, scroll);
			break;
		case VK_HOME:
			gbScrollStop();
			scroll=0;
			g_scrollbar.setCursor(0, 0, scroll);
			break;
		case VK_DELETE:
			if(g_showlist.haveSelectedRows()){
				var metadblist_selection = plman.GetPlaylistSelectedItems(brw.getSourcePlaylist());
				if(!plman.IsAutoPlaylist(brw.getSourcePlaylist()) && metadblist_selection.Count>0) {
					function delete_confirmation(status, confirmed) {
						if(confirmed){
							plman.RemovePlaylistSelection(brw.getSourcePlaylist(), false);
							plman.SetPlaylistSelectionSingle(brw.getSourcePlaylist(), plman.GetPlaylistFocusItemIndex(brw.getSourcePlaylist()), true);
						}
					}
					var QuestionString = '从当前媒体库选择中删除 '+metadblist_selection.Count+' 个文件吗？';
					HtmlDialog("请确认", QuestionString, '是', '否', delete_confirmation);
				};
			}
			break;
		};
	} else {
		switch(mask) {
			case KMask.shift:
				switch(vkey) {
					case VK_SHIFT:

						break;
					case VK_UP:

						break;
					case VK_DOWN:

						break;
				};
				break;
			case KMask.ctrl:
				if(vkey==65) {
					if(g_showlist.idx>-1){
						g_showlist.selectAll();
						brw.repaint();
					}
				};
				if(vkey==66) {
				};
				if(vkey==88) {
				};
				if(vkey==67) {

				};
				if(vkey==86) {

				};
				if(vkey==70) {
					runMainMenuCommand("Edit/Search");
				};
				if(vkey==73) {

				};
				if(vkey==78) {
					runMainMenuCommand("File/New playlist");
				};
				if(vkey==79) {
					runMainMenuCommand("File/Open...");
				};
				if(vkey==80) {
					runMainMenuCommand("File/Preferences");
				};
				if(vkey==83) {
					runMainMenuCommand("File/Save playlist...");
				};
				if(vkey==84) {
				};
				if(vkey == 48 || vkey == 96) {
				};
				break;
			case KMask.alt:
				switch(vkey) {
				case 65:
					runMainMenuCommand("View/Always on Top");
					break;
				case VK_ALT:
					break;
				};
				break;
		};
	};
};
function on_focus(is_focused) {
	g_filterbox.on_focus(is_focused)
}

function on_init() {
    try { themeRefreshPlaceholderImages(); } catch (eRPI1) {   }
    get_font();
	get_colors(); 
	themeRebuildImages();
    brw = new oBrowser("brw");
	brw.startTimer();

	g_cursor = new oCursor();
	g_headerbar = new oHeaderBar("g_headerbar");
	g_filterbox = new oFilterBox();
	g_filterbox.inputbox.visible = true;
	g_tooltip = new oTooltip('brw');

	g_resizing = new Resizing("graphicbrowser",libraryfilter_state.isActive(),nowplayinglib_state.isActive());

	g_history = new oPlaylistHistory();

    g_showlist = new oShowList("brw");
    g_scrollbar = new oScrollbar("brw", function () { return properties.CoverGridNoText; });
	brw.dontFlashNowPlaying=true;
    if(properties.DragToPlaylist) g_plmanager = new oPlaylistManager("brw");

	g_image_cache = new oImageCache();
	g_genre_cache = new oGenreCache();

	timer = new oTimers();

	LibraryItems_counter = fb.GetLibraryItems().Count;

	if(globalProperties.load_covers_at_startup && globalProperties.enableDiskCache) {
		setTimeout(preload_cached_covers_browser, 500);
	}
    if(fb.IsPlaying) {
		g_seconds = TF.playback_time_seconds.Eval();
		playing_track_playcount = TF.play_count.Eval();
	}

}

on_init();
