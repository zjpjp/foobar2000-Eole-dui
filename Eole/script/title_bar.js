﻿window.DrawMode = 0;
try { window.SupportPseudoTransparency = true; } catch (eTBGlass0) {   }
try { window.EraseOnRepaint = false; } catch (eTBGlass1) {   }
try { window.EraseBackground = false; } catch (eTBGlass2) {   }
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }
var HEADER_BTN_KEYS = [
    ["显示·显示深浅色切换按钮", "_DISPLAY: show light switch btn"],
    ["显示·显示全屏按钮",     "_DISPLAY: show fullscreen btn"],
    ["显示·显示布局配置按钮", "_DISPLAY: show configure layout btn"],
    ["显示·显示右侧栏按钮",   "_DISPLAY: show right sidebar btn"],
    ["显示·显示正在播放按钮", "_DISPLAY: show now playing btn"]
];

if (!window.GetProperty("Eole 标题栏控制项 v1", false)) {
    HEADER_BTN_KEYS.forEach(function (pair) { window.SetProperty(pair[0], true); });
    window.SetProperty("显示·迷你主菜单按钮", false);
    window.SetProperty("Eole 标题栏控制项 v1", true);
}

try {
    HEADER_BTN_KEYS.forEach(function (pair) {
        var oldVal = window.GetProperty(pair[1], null);
        if (oldVal === null || oldVal === undefined) return;
        var cur = window.GetProperty(pair[0], null);
        if (cur === null || cur === undefined) window.SetProperty(pair[0], oldVal);
        window.SetProperty(pair[1], null);
    });
} catch (e) {   }
var colors = {};

var properties = {
	panelName: 'title_bar',
	Remember_previous_state: window.GetProperty("启动时恢复面板状态(可视效果页除外)", false),
	background_color: window.GetProperty("背景颜色", "255-255-255"),
	fullMode_savedwidth: window.GetProperty("完整模式·保存宽度", 1100),
	fullMode_pmanagerheight: window.GetProperty("完整模式·播放列表管理器保存高度", 820),
	miniMode_savedwidth: window.GetProperty("迷你模式·保存宽度", 300),
	miniMode_playlistheight: window.GetProperty("迷你模式·播放列表保存高度", 380),
	autosearch: window.GetProperty("显示·自动搜索", true),
	miniMode_defaultwidth:300,
	miniMode_defaultheight:380,
	fullMode_defaultwidth:1100,
	fullMode_defaultheight:820,
	fullMode_minwidth:600,
	fullMode_minheight:500,
	fullcontrolsHeight:72,
	compactNoTrackcontrolsHeight:47,
	miniNoTrackcontrolsHeight:43,
	full_titlebar_height:64,
	minimode_titlebar_height:64,
	compact_titlebar_height:36,
	compact_titlebar_big_height:50,	
	searchHistory_max_items: window.GetProperty("搜索历史最大条数", 6),
	library_dark_theme: window.GetProperty("媒体库·深色主题", false),
	playlists_dark_theme: window.GetProperty("播放列表·深色主题", false),
	bio_dark_theme: window.GetProperty("艺术家简介·深色主题", false),
	bio_stick2darklayout: window.GetProperty("艺术家简介·跟随深色布局",false),
	visualization_dark_theme: window.GetProperty("可视效果·深色主题", false),
	minimode_dark_theme: window.GetProperty("迷你模式·深色主题", false),
	darklayout: window.GetProperty("显示·深色布局", false),
	darklayout_follow_cui: window.GetProperty("显示·深色布局跟随CUI", false),
	tracktitle_ontop: window.GetProperty("显示·曲目标题", true),
	tracktitle_format: window.GetProperty("显示·曲目标题格式", "[%artist%  -  ][%album%[  -  %tracknumber%] : ]%title%[  -  %date%]"),
	showRightSidebarBtn: window.GetProperty("显示·显示右侧栏按钮", true),
	showConfigLayoutBtn: window.GetProperty("显示·显示布局配置按钮", true),	
	showLightswitchBtn: window.GetProperty("显示·显示深浅色切换按钮", true),
	showPanelBtnText: window.GetProperty("显示·显示面板按钮文字", true),
	showNowPlayingBtn: window.GetProperty("显示·显示正在播放按钮", true),
	showFullscreenBtn: window.GetProperty("显示·显示全屏按钮", true),
	showThemeSettingsBtn: window.GetProperty("显示·显示主题设置按钮", true),
	LightswitchBtnGlobal: window.GetProperty("显示·全局深浅色切换按钮", true),
	savedFilterState: window.GetProperty("属性·已保存的筛选状态", -1),
	deleteDiskCache: window.GetProperty("封面·下次启动时删除缓存", false),
	SuperCompact_titlebar: window.GetProperty("属性·精简面板按钮", false),
	panelFontAdjustement: 0,       
	toUpperCase: window.GetProperty("显示·面板按钮文字大写", false),
	alwaysShowSearch: window.GetProperty("显示·始终显示搜索框", true),
	showSearchBtn: window.GetProperty("显示·搜索按钮", false),
	mini_mainmenu_button: window.GetProperty("显示·迷你主菜单按钮", false),
}
if(globalProperties.deleteDiskCache) {
	delete_full_cache();
}

var g_railMode = false;
var g_railPanelState = -1;   
var g_railAnswer = -1;       

function railWideNow() {
	try { return (typeof railWidePref === 'function') && railWidePref() === 1; } catch (eRW) { return false; }
}
function railTitleMode() {
	try {
		if (Number(compact_titlebar.value) !== 3) return false;
		if (layout_state.isEqual(1)) return false;
		return g_railAnswer !== 0;
	} catch (eRTM) { return false; }
}
function tbWideTitleMode() {
	try { return railTitleMode() && railWideNow(); } catch (eTBW) { return false; }
}
(function () {
	try {
		var _railEq = compact_titlebar.isEqual, _railAct = compact_titlebar.isActive;
		compact_titlebar.isEqual = function (v) {
			var n = Number(v);
			if (n === 3) return (Number(this.value) === 3);
			if (railTitleMode()) return (n === (railWideNow() ? 2 : 1));
			return _railEq.apply(this, arguments);
		};
		compact_titlebar.isActive = function () {
			if (railTitleMode()) return true;
			return _railAct.apply(this, arguments);
		};
	} catch (eRailPatch) {   }
})();

function railAskState() {
	try { fw_notify('rail_query', true); } catch (eRQ) {   }
}

function railPanelQuery() {
	g_railPanelState = -1;
	try { fw_notify('rail_panel_query', true); } catch (eRPQ) {   }
	return g_railPanelState;
}

function railBarH() {
	try {
		if (railWideNow()) return (properties.compact_titlebar_big_height || 50);
		return (properties.compact_titlebar_height || 36);
	} catch (eBH) { return railWideNow() ? 50 : 36; }
}

function railPaintExtras(gr) {
	var h = railBarH();
	var searchOpen = false;
	try { searchOpen = !!(g_searchbox && !g_searchbox.hide); } catch (eSO0) { searchOpen = false; }
	var txt = (colors && colors.normal_txt) ? colors.normal_txt : GetGrey(0);

	var leftW = 0;
	try { leftW = rail_btns.getWidth(); } catch (eLW) { leftW = 0; }
	var rightW = 0;
	try { rightW = window_btns.getWidth(); } catch (eRW2) { rightW = 0; }
	var infoX = leftW + 12;
	var infoW = Math.max(0, ww - rightW - infoX - 12);
	var infoFont = null;
	try { infoFont = railWideNow() ? g_font.plus1 : g_font.normal; } catch (eIF) { infoFont = null; }
	if (infoFont && infoW > 30 && properties.tracktitle_ontop && !searchOpen) {
		gr.DrawText(caption_title, infoFont, txt, infoX, 0, infoW, h,
			DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS);
	}
}

var RAIL_PROP_INIT = '显示·折叠侧边栏·标题信息已初始化';
function railFirstInit() {
	try {
		if (Number(window.GetProperty(RAIL_PROP_INIT, 0)) === 1) return;
		window.SetProperty(RAIL_PROP_INIT, 1);
		if (!properties.tracktitle_ontop) {
			properties.tracktitle_ontop = true;
			window.SetProperty("显示·曲目标题", true);
		}
		window.Repaint();
	} catch (eRFI) {   }
}

var scheduler = {
	shutdown_after_current: false,
	shutdown_after_playlist: false,
	hibernate_after_current: false,
	hibernate_after_playlist: false
}
var g_searchbox = null;
var g_fsize=12;
var cSearchBox = {};
var g_genre_cache = null;
var main_panel_btns = null;
var rail_btns = null;         
var g_lightswitchAt = 0;

function fwWallPropName() {
    return (typeof FW_PROP_DARK === 'string') ? FW_PROP_DARK : "显示·全屏壁纸深色(-1=跟随 0=浅 1=深)";
}
function fwWallRefName() {
    return (typeof FW_PROP_DARK_REF === 'string') ? FW_PROP_DARK_REF : "显示·全屏壁纸深色·fb2k基准";
}
function fwWallBgDark() {
    if (typeof fw_bgIsDark === 'function') { try { return fw_bgIsDark(); } catch (e0) {   } }
    var c = 0;
    try { c = (window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3); } catch (e) { return false; }
    try { c = Number(c) & 0xffffff; } catch (e2) { return false; }
    if (!c) return false;
    var r = (c >> 16) & 0xff, g = (c >> 8) & 0xff, b = c & 0xff;
    return (0.299 * r + 0.587 * g + 0.114 * b) < 0x80;
}
function fwWriteWallDark(dark) {
    dark = !!dark;
    try { window.SetProperty(fwWallPropName(), dark ? 1 : 0); } catch (e1) {   }
    try { window.SetProperty(fwWallRefName(), fwWallBgDark() ? 1 : 0); } catch (e2) {   }
    try { window.SetProperty("显示·全屏壁纸深色·写入时刻", (new Date()).getTime()); } catch (eAt) {   }
    try { if (typeof fw_setThemeDark === 'function') fw_setThemeDark(dark); } catch (e3) {   }
    try { fw_notify("eole_theme_dark", "wall|" + (dark ? "1" : "0")); } catch (e4) {   }
    return dark;
}

var g_fwFollowSynced = false, g_fwFollowLast = -1;
function fwFollowDuiTarget() {
    try { if (typeof fw_bgIsDark === 'function') return !!fw_bgIsDark(); } catch (eF0) {   }
    try {
        var col = (window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3);
        if (!col) return false;
        var r = (col >> 16) & 0xFF, g = (col >> 8) & 0xFF, b = col & 0xFF;
        return (0.299 * r + 0.587 * g + 0.114 * b) < 0x80;
    } catch (eF1) { return false; }
}
function fwFollowDuiSync(force) {
    if (!properties.darklayout_follow_cui) return false;
    var target = fwFollowDuiTarget();
    var tv = target ? 1 : 0;
    if (!force && g_fwFollowSynced && g_fwFollowLast === tv) return false;
    g_fwFollowSynced = true;
    g_fwFollowLast = tv;
    try { Lightswitch(true, target, true); } catch (eF2) {   }
    try { if (typeof fw_isDark === 'function') fw_isDark(true); } catch (eF3) {   }
    return true;
}

var cSearchBoxMainLight = {
	width:240,
	marginRight:128,
	marginLeft:5,
	marginTop:31,
	marginBottom:0,
	paddingLeft:37,
	paddingRight:40,
	paddingTop:5,
	paddingBottom:6
};
var cSearchBoxCompact = {
	width:240,
	marginRight:190,
	marginRightSmall:185,	
	marginRightBig:198,	
	marginLeft:5,
	marginTop:1,
	marginBottom:0,
	paddingLeft:27,
	paddingRight:40,
	paddingTop:5,
	paddingBottom:6
};
var cSearchBoxMainDark = {
	width:240,
	marginRight:128,
	marginLeft:5,
	marginTop:31,
	marginBottom:0,
	paddingLeft:37,
	paddingRight:40,
	paddingTop:5,
	paddingBottom:6
};
var cSearchBoxMini = {
	width:300,
	marginRight:34,
	marginLeft:5,
	marginTop:30,
	marginBottom:4,
	paddingLeft:37,
	paddingRight:40,
	paddingTop:6,
	paddingBottom:4
};
var btn = {
	width:85,
	width_small_btns:27,
	width_small_btns_compact:36,
	width_small_btns_compact_big:43,	
	width_window_btns:40,
	width_window_btns_big:46,
	width_window_close_mini:32,
	width_window_btns_mini:28,
	width_window_restore_mini:32,
	height_window_btns:29,
	height_window_btns_mini:28,
	height_window_btns_compact:36,
	height_window_btns_big:50,
	height:33,
	height_small:33,		
	height_big:47,	
	padding:[0,7,0,0],
	top_m:31,
	top_m_to_uppercase:32,
	top_m_compact:1,
	top_padding:1,
	left_m:23,
	left_m_compact:56,
	left_m_compact_mini:50,
	left_m_hide_search_compact:26,
	left_m_hide_search_compact_mini:20,
	margin:15,
};

var ww = 0, wh = 0;
var caption_title_default = "无音频输出（未播放音乐）";
var caption_title = caption_title_default;

var Settings_width = 102;
var btn_initialized = false;

function setScheduler(schedulerState, dontNotify) {
	dontNotify = typeof dontNotify !== 'undefined' ? dontNotify : false;
	!dontNotify && fw_notify("schedulerState", schedulerState);

	scheduler.hibernate_after_current = false;
	scheduler.shutdown_after_current = false;
	scheduler.hibernate_after_playlist = false;
	scheduler.shutdown_after_playlist = false;
	fb.StopAfterCurrent=false;

	switch (schedulerState) {
		case 0:
			break;
		case 1:
			fb.StopAfterCurrent=true;
			break;
		case 2:
			scheduler.hibernate_after_current = true;
			fb.StopAfterCurrent=true;
			break;
		case 3:
			scheduler.shutdown_after_current = true;
			fb.StopAfterCurrent=true;
			break;
		case 4:
			scheduler.hibernate_after_playlist = true;
			break;
		case 5:
			scheduler.shutdown_after_playlist = true;
			break;
	}
}

var images = {}

function tb_icon_box(w, h) {
	var s = themeUiScale();
	return { Width: Math.max(1, Math.round(w * s)), Height: Math.max(1, Math.round(h * s)), noImage: true };
}

function build_images() {
	properties.darklayout ? (colors.icons_folder = "white") : (colors.icons_folder = "");

	images = {
		config_layout_img: tb_icon_box(27, 25),
		artist_bio_img: tb_icon_box(27, 25),
		playlist_img: tb_icon_box(27, 25),
		visualization_img: tb_icon_box(27, 25),
		visual_effects_img: tb_icon_box(27, 25),
		video_img: tb_icon_box(27, 25),
		trackinfos_on: tb_icon_box(27, 25),
		trackinfos_off: tb_icon_box(27, 25),
		fullscreen_img: tb_icon_box(27, 25),
		theme_settings_img: tb_icon_box(27, 25),
		search_toggle_img: tb_icon_box(27, 25),
		lightswitch_img: tb_icon_box(27, 25),
		minimode_on_img: tb_icon_box(27, 25),
		minimode_off_img: tb_icon_box(27, 25),
		library_img: tb_icon_box(27, 25),
		global_settings_img: tb_icon_box(27, 25),
		global_settings_big_img: tb_icon_box(27, 25),
		nowplaying_off_icon: tb_icon_box(27, 25),
		nowplaying_off_hover_icon: tb_icon_box(27, 25),
		nowplaying_on_icon: tb_icon_box(27, 25),
		nowplaying_on_hover_icon: tb_icon_box(45, 29),
		nowplaying_on_hover_icon_hover: tb_icon_box(45, 29),
		max_icon: tb_icon_box(45, 29),
		maxon_icon: tb_icon_box(45, 29),
		reduce_icon: tb_icon_box(45, 29),
		mini_icon: tb_icon_box(45, 29)
	}

	build_buttons();
}

function setDarkLayout(){
	switch(true){
		case (main_panel_state.isEqual(0) && properties.library_dark_theme && layout_state.isEqual(0)):
		case (main_panel_state.isEqual(1) && properties.playlists_dark_theme && layout_state.isEqual(0)):
		case (main_panel_state.isEqual(2) && properties.bio_dark_theme && layout_state.isEqual(0)):
		case ((main_panel_state.isEqual(3) || main_panel_state.isEqual(4) || main_panel_state.isEqual(5) || main_panel_state.isEqual(6)) && properties.visualization_dark_theme && layout_state.isEqual(0)):
		case (properties.minimode_dark_theme && layout_state.isEqual(1)):
			properties.darklayout = true;
		break;
		default:
			properties.darklayout = false;
		break;
	}
}

function get_colors(){
	setDarkLayout();
	get_colors_global();
	if (properties.darklayout) {
		colors.albumartbg_overlay = GetGrey(0,80);

		colors.btn_inactive_opacity = 110;
		colors.active_tab = GetGrey(255);
		colors.active_tab_line_height = 1;

		colors.inactive_txt = GetGrey(175);
		colors.faded_txt = GetGrey(240);

		colors.search_txt = GetGrey(240);
		colors.search_reset_icon = GetGrey(255);
		colors.bottom_line = GetGrey(255,35);
		colors.icons_folder = "white";

		colors.titlebar_btn_hover_bg = GetGrey(255,50);
		colors.settings_btn_hover_bg = GetGrey(255,30);
		if(compact_titlebar.isActive()) {
			colors.settings_btn_line = GetGrey(255,35);
			colors.search_line = GetGrey(255,35);
		} else {
			colors.settings_btn_line = GetGrey(255,45);
			colors.search_line = GetGrey(255,35);
		}
		cSearchBox.marginBottom = 3;
	}
	else {
		colors.albumartbg_overlay = GetGrey(0,80);

		colors.btn_inactive_opacity = 255;
		colors.inactive_txt = GetGrey(0);
		colors.active_tab = GetGrey(0);
		colors.active_tab_line_height = 2;

		colors.faded_txt = GetGrey(0);

		colors.search_txt = GetGrey(70);

		colors.search_line=GetGrey(0,49);
		colors.search_reset_icon = GetGrey(0);
		colors.bottom_line =  colors.sidesline;
		colors.icons_folder = "";

		colors.titlebar_btn_hover_bg = GetGrey(0,27);
		colors.settings_btn_hover_bg = GetGrey(0,7);
		if(compact_titlebar.isActive()) {
			colors.settings_btn_line = GetGrey(210);
			colors.search_line = GetGrey(210);
		} else {
			colors.settings_btn_line = GetGrey(210);
			colors.search_line = GetGrey(0,49);
		}
	}
	build_images();
	try { tb_apply_glyphs(); } catch (eTBG) {   }
}

function Lightswitch(switch_all,new_state,force){
	if (!force && switch_all && properties.darklayout_follow_cui) return;
	switch_all = typeof switch_all !== 'undefined' ? switch_all : false;
	new_state = typeof new_state !== 'undefined' ? new_state : !properties.darklayout;

	if(layout_state.isEqual(1) || switch_all){
		if(switch_all) properties.minimode_dark_theme=new_state;
		else properties.minimode_dark_theme=!properties.minimode_dark_theme;
		try { if (!switch_all) darkBroadcast('minimode', properties.minimode_dark_theme); } catch (eDB_minimode) {   }
		window.SetProperty("迷你模式·深色主题", properties.minimode_dark_theme);
        if(!switch_all){get_colors();g_searchbox.adapt_look_to_layout();window.Repaint();}
	}
	if((main_panel_state.isEqual(0) && layout_state.isEqual(0)) || switch_all){
		if(switch_all) properties.library_dark_theme=new_state;
		else properties.library_dark_theme=!properties.library_dark_theme;
		try { if (!switch_all) darkBroadcast('library', properties.library_dark_theme); } catch (eDB_library) {   }
		window.SetProperty("媒体库·深色主题", properties.library_dark_theme);
        if(!switch_all) window.Repaint();
	}
	if((main_panel_state.isEqual(1) && layout_state.isEqual(0)) || switch_all){
		if(switch_all) properties.playlists_dark_theme=new_state;
		else properties.playlists_dark_theme=!properties.playlists_dark_theme;
		try { if (!switch_all) darkBroadcast('playlists', properties.playlists_dark_theme); } catch (eDB_playlists) {   }
		window.SetProperty("播放列表·深色主题", properties.playlists_dark_theme);
		runMainMenuCommand("View/ElPlaylist/Refresh");
        if(!switch_all) window.Repaint();
	}
	if((main_panel_state.isEqual(2) && layout_state.isEqual(0)) || switch_all){
		if(switch_all) properties.bio_dark_theme=new_state;
		else properties.bio_dark_theme=!properties.bio_dark_theme;
		try { if (!switch_all) darkBroadcast('bio', properties.bio_dark_theme); } catch (eDB_bio) {   }
		window.SetProperty("艺术家简介·深色主题", properties.bio_dark_theme);
        if(!switch_all) window.Repaint();
	}
	if(((main_panel_state.isEqual(3) || main_panel_state.isEqual(4) || main_panel_state.isEqual(5) || main_panel_state.isEqual(6)) && layout_state.isEqual(0)) || switch_all){
		if(switch_all) properties.visualization_dark_theme=new_state;
		else properties.visualization_dark_theme=!properties.visualization_dark_theme;
		try { if (!switch_all) darkBroadcast('visualization', properties.visualization_dark_theme); } catch (eDB_visualization) {   }
		window.SetProperty("可视效果·深色主题", properties.visualization_dark_theme);
	}
	if(switch_all){
		get_colors();
		g_searchbox.adapt_look_to_layout();
		try { darkBroadcast('all', new_state); } catch (eDB_all) {   }
		try { fwWriteWallDark(new_state); } catch (eD1) {   }
		window.Repaint();
	}
}
function tbRepaintButton(b) {
	if (!b) return;
	var bx = Number(b.x) || 0, by = Number(b.y) || 0, bw = Number(b.w) || 0, bh = Number(b.h) || 0;
	if (bw <= 0 || bh <= 0) return;
	if (bx < 0) bx = window.Width + bx;
	try { window.RepaintRect(bx - 2, by - 2, bw + 4, bh + 4); } catch (eRR) { try { window.Repaint(); } catch (eRR2) {   } }
}
function tbRefreshStateButtons() {
	if (!btn_initialized) {
		try { build_buttons(); } catch (eTB0) {   }
		try { window.Repaint(); } catch (eTB1) {   }
		return;
	}
	try {
		var npImg = (getNowPlayingState() == 1) ? images.nowplaying_on_icon : images.nowplaying_off_icon;
		buttons.NowPlaying.H_img = npImg; buttons.NowPlaying.N_img = npImg; buttons.NowPlaying.D_img = npImg;
		var tinfoImg = (getTrackInfosState() >= 1) ? images.trackinfos_off : images.trackinfos_on;
		if (!tinfoImg) tinfoImg = images.nowplaying_off_icon;
		buttons.RightSidebar.H_img = tinfoImg; buttons.RightSidebar.N_img = tinfoImg; buttons.RightSidebar.D_img = tinfoImg;
		tbRepaintButton(buttons.NowPlaying);
		tbRepaintButton(buttons.RightSidebar);
	} catch (eTB2) {
		try { build_buttons(); } catch (eTB3) {   }
		try { window.Repaint(); } catch (eTB4) {   }
	}
}
function toggleNowPlayingState(switch_all,new_state, refresh_panel){
	switch_all = typeof switch_all !== 'undefined' ? switch_all : false;
	new_state = typeof new_state !== 'undefined' ? new_state : false;
	refresh_panel = typeof refresh_panel !== 'undefined' ? refresh_panel : true;
	if(switch_all){
		if(new_state===false) {
			nowplayinglib_state.toggleValue(refresh_panel);
			nowplayingplaylist_state.toggleValue(refresh_panel);
			nowplayingbio_state.toggleValue(refresh_panel);
			nowplayinglxbox_state.toggleValue(refresh_panel);
			nowplayingmdrop_state.toggleValue(refresh_panel);
			nowplayingmpv_state.toggleValue(refresh_panel);
			nowplayingtheme_state.toggleValue(refresh_panel);
		} else {
			nowplayinglib_state.setValue(new_state,refresh_panel);
			nowplayingplaylist_state.setValue(new_state,refresh_panel);
			nowplayingbio_state.setValue(new_state,refresh_panel);
			nowplayinglxbox_state.setValue(new_state,refresh_panel);
			nowplayingmdrop_state.setValue(new_state,refresh_panel);
			nowplayingmpv_state.setValue(new_state,refresh_panel);
			nowplayingtheme_state.setValue(new_state,refresh_panel);
		}
	} else {
		switch(main_panel_state.value){
			case 0:
				if(new_state!==false) nowplayinglib_state.setValue(new_state,refresh_panel);
				else nowplayinglib_state.toggleValue(refresh_panel);
			break;
			case 1:
				if(new_state!==false) nowplayingplaylist_state.setValue(new_state,refresh_panel);
				else nowplayingplaylist_state.toggleValue(refresh_panel);
			break;
			case 2:
				if(new_state!==false) nowplayingbio_state.setValue(new_state,refresh_panel);
				else nowplayingbio_state.toggleValue(refresh_panel);
			break;
			case 3:
				if(new_state!==false) nowplayinglxbox_state.setValue(new_state,refresh_panel);
				else nowplayinglxbox_state.toggleValue(refresh_panel);
			break;
			case 4:
				if(new_state!==false) nowplayingmdrop_state.setValue(new_state,refresh_panel);
				else nowplayingmdrop_state.toggleValue(refresh_panel);
			break;
			case 5:
				if(new_state!==false) nowplayingmpv_state.setValue(new_state,refresh_panel);
				else nowplayingmpv_state.toggleValue(refresh_panel);
			break;
			case 6:
				if(new_state!==false) nowplayingtheme_state.setValue(new_state,refresh_panel);
				else nowplayingtheme_state.toggleValue(refresh_panel);
			break;
		}
	}
	tbRefreshStateButtons();
}
function toggleTrackInfosState(switch_all,new_state, refresh_panel){
	switch_all = typeof switch_all !== 'undefined' ? switch_all : false;
	new_state = typeof new_state !== 'undefined' ? new_state : false;
	refresh_panel = typeof refresh_panel !== 'undefined' ? refresh_panel : true;

	if(switch_all){
		if(new_state===false) {
			trackinfoslib_state.cycleIncrement(1,refresh_panel);
			trackinfosplaylist_state.cycleIncrement(1,refresh_panel);
			trackinfosbio_state.cycleIncrement(1,refresh_panel);
			trackinfoslxbox_state.cycleIncrement(1,refresh_panel);
			trackinfosmdrop_state.cycleIncrement(1,refresh_panel);
			trackinfosmpv_state.cycleIncrement(1,refresh_panel);
			trackinfostheme_state.cycleIncrement(1,refresh_panel);
		} else {
			trackinfoslib_state.setValue(new_state,refresh_panel);
			trackinfosplaylist_state.setValue(new_state,refresh_panel);
			trackinfosbio_state.setValue(new_state,refresh_panel);
			trackinfoslxbox_state.setValue(new_state,refresh_panel);
			trackinfosmdrop_state.setValue(new_state,refresh_panel);
			trackinfosmpv_state.setValue(new_state,refresh_panel);
			trackinfostheme_state.setValue(new_state,refresh_panel);
		}
	} else {
		switch(main_panel_state.value){
			case 0:
				if(new_state!==false) trackinfoslib_state.setValue(new_state,refresh_panel);
				else trackinfoslib_state.cycleIncrement(1,refresh_panel);
			break;
			case 1:
				if(new_state!==false) trackinfosplaylist_state.setValue(new_state,refresh_panel);
				else trackinfosplaylist_state.cycleIncrement(1,refresh_panel);
			break;
			case 2:
				if(new_state!==false) trackinfosbio_state.setValue(new_state,refresh_panel);
				else trackinfosbio_state.cycleIncrement(1,refresh_panel);
			break;
			case 3:
				if(new_state!==false) trackinfoslxbox_state.setValue(new_state,refresh_panel);
				else trackinfoslxbox_state.cycleIncrement(1,refresh_panel);
			break;
			case 4:
				if(new_state!==false) trackinfosmdrop_state.setValue(new_state,refresh_panel);
				else trackinfosmdrop_state.cycleIncrement(1,refresh_panel);
			break;
			case 5:
				if(new_state!==false) trackinfosmpv_state.setValue(new_state,refresh_panel);
				else trackinfosmpv_state.cycleIncrement(1,refresh_panel);
			break;
			case 6:
				if(new_state!==false) trackinfostheme_state.setValue(new_state,refresh_panel);
				else trackinfostheme_state.cycleIncrement(1,refresh_panel);
			break;
		}
	}
	tbRefreshStateButtons();
}
function saveFilterState(){
	properties.savedFilterState = filters_panel_state.value;
	window.SetProperty("属性·已保存的筛选状态", properties.savedFilterState);
	fw_notify("save_filter_state",properties.savedFilterState);
}
function setMaxButton(){
	if(g_uihacks.getMainWindowState()==WindowState.Normal) buttons.Max.H_img = images.max_icon;
	else buttons.Max.H_img = images.maxon_icon;
	buttons.Max.N_img = buttons.Max.H_img;
	buttons.Max.D_img = buttons.Max.H_img;	
	tb_apply_glyphs();
}
function maximizeMainWindow(){
	if(g_uihacks.getFullscreenState()){
		g_uihacks.setFullscreenState(false);
		return;
	}
	var wasNormal = g_uihacks.getMainWindowState()==WindowState.Normal;
	if(wasNormal)
		g_uihacks.setMainWindowState(WindowState.Maximized);
	else
		g_uihacks.setMainWindowState(WindowState.Normal);
	if(layout_state.isEqual(1)) mini_return_maximized = wasNormal;
}

var TB_GLYPHS = {
	menu: '\uE700',          
	library: '\uE8F1',       
	playlists: '\uE90B',      
	artistBio: '\uE779',      
	visualization: '\uE8D6',  
	visualEffects: '\uE9D9',
	video: '\uE786',
	nowPlayingOff: '\uE8A0',  
	nowPlayingOn: '\uE89F',   
	configLayout: '\uE8C0',   
	themeSettings: '\uE713',  
	rightSidebar: '\uE77B',   
	lightswitchLight: '\uE706',  
	lightswitchDark: '\uE708',   
	fullscreen: '\uE9E3',     
	search: '\uE721',        
	minimize: '\uE921',      
	maximize: '\uE922',       
	restoreMax: '\uE923',     
	close: '\uE8BB',         
	pinOn: '\uE718',
	pinOff: '\uE77A',
	mini: '\uE73F',           
	standard: '\uE93A'        
};
var g_tb_glyph_checked = false;
var g_tb_glyph_ok = false;
function tb_glyph_ready(){
	if(!g_tb_glyph_checked){
		g_tb_glyph_checked = true;
		try { g_tb_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eTB0) { g_tb_glyph_ok = false; }
	}
	return g_tb_glyph_ok;
}
function tb_glyph_px(){
	var s = 1;
	try {
		var baseF = 0;
		try { baseF = g_fsize - globalProperties.fontAdjustement - properties.panelFontAdjustement; } catch(eTBB) { baseF = 0; }
		var curF = (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize;
		if(baseF > 8 && curF > baseF) s = curF / baseF;
	} catch(eTBS) { s = 1; }
	if(!(s > 1)) s = 1;
	var px = Math.round(14 * s);
	var maxPx = 31;
	if(px > maxPx) px = maxPx;
	if(px < 9) px = 9;
	return px;
}
function tb_ui_scale(){
	var s = 1;
	try {
		if(tb_glyph_ready()) s = tb_glyph_px() / 14;
	} catch(eTUS) { s = 1; }
	if(!(s > 1)) s = 1;
	return s;
}
function tb_ui_px(n){
	return Math.max(1, Math.round(n * tb_ui_scale()));
}
function tb_set_group_gap(group, gap){
	if(!group || !group.buttons) return;
	for(var k in group.buttons){
		try { group.buttons[k].margins[1] = gap; } catch (eTGG) {   }
	}
}
function tb_glyph_font(){
	if(!tb_glyph_ready()) return null;
	return buttonGlyphFont(tb_glyph_px());
}
function tb_glyph_font_at(px){
	if(!tb_glyph_ready()) return null;
	return buttonGlyphFont(px);
}
function tb_window_glyph_px(){
	var s = 1;
	try { s = tb_ui_scale(); } catch(eTWU) { s = 1; }
	var px = Math.round(12 * s);
	if(px > 27) px = 27;
	if(px < 8) px = 8;
	return px;
}
function tb_set_glyph(btn, glyph, hover_color, inline, px){
	if(!btn) return;
	var f = (typeof px !== 'undefined') ? tb_glyph_font_at(px) : tb_glyph_font();
	if(!f) return;
	btn.glyph = glyph;
	btn.glyph_font = f;
	btn.glyph_color = null;
	btn.glyph_hover_color = (typeof hover_color !== 'undefined') ? hover_color : null;
	btn.glyph_inline = !!inline;
}
function tb_set_mini_glyph(isMini){
	if(!buttons || !buttons.Mini) return;
	tb_set_glyph(buttons.Mini, isMini ? TB_GLYPHS.standard : TB_GLYPHS.mini,
		null, false, tb_window_glyph_px());
}
function tb_pin_on(){
	var on = false;
	try { on = !!fb.AlwaysOnTop; } catch(eTP0) { on = false; }
	return on;
}
function tb_set_pin_glyph(px){
	if(!buttons || !buttons.Pin) return;
	if(!tb_glyph_ready()) { buttons.Pin.setVisibility(false); return; }
	if(typeof px === 'undefined') px = tb_window_glyph_px();
	tb_set_glyph(buttons.Pin, tb_pin_on() ? TB_GLYPHS.pinOn : TB_GLYPHS.pinOff, null, false, px);
}
function tb_toggle_pin(){
	var v = true;
	try { v = !fb.AlwaysOnTop; } catch(eTP1) { v = true; }
	try { fb.AlwaysOnTop = v; } catch (eTP2) {   }
	tb_set_pin_glyph();
	window.Repaint();
}
function tb_apply_glyphs(){
	if(!tb_glyph_ready() || !buttons) return;
	var g = TB_GLYPHS;
	tb_set_glyph(buttons.Settings, g.menu, null, true);
	tb_set_glyph(buttons.Library, g.library, null, true);
	tb_set_glyph(buttons.Playlists, g.playlists, null, true);
	tb_set_glyph(buttons.Artist_Bio, g.artistBio, null, true);
	tb_set_glyph(buttons.Visualization, g.visualization, null, true);
	tb_set_glyph(buttons.VisualEffects, g.visualEffects, null, true);
	tb_set_glyph(buttons.Video, g.video, null, true);
	var npGlyph = g.nowPlayingOff;
	try { if(getNowPlayingState()==1) npGlyph = g.nowPlayingOn; } catch (eNP) {   }
	tb_set_glyph(buttons.NowPlaying, npGlyph);
	tb_set_glyph(buttons.ConfigLayout, g.configLayout);
	tb_set_glyph(buttons.ThemeSettings, g.themeSettings);
	tb_set_glyph(buttons.RightSidebar, g.rightSidebar);
	tb_set_glyph(buttons.Lightswitch, properties.darklayout ? g.lightswitchDark : g.lightswitchLight);
	tb_set_glyph(buttons.Fullscreen, g.fullscreen);
	tb_set_glyph(buttons.ShowSearch, g.search);
	var winPx = tb_window_glyph_px();
	tb_set_glyph(buttons.Reduce, g.minimize, null, false, winPx);
	tb_set_pin_glyph(winPx);
	tb_set_glyph(buttons.Close, g.close, RGB(255,255,255), false, winPx);
	var maxed = false;
	try { maxed = g_uihacks.getMainWindowState() != WindowState.Normal; } catch(eTB2) { maxed = false; }
	tb_set_glyph(buttons.Max, maxed ? g.restoreMax : g.maximize, null, false, winPx);
	tb_set_mini_glyph(layout_state.isEqual(1));
}

function build_buttons(){
	if(btn_initialized){
		buttons.Library.N_img = images.library_img;
		buttons.Library.H_img = images.library_img;
		buttons.Library.D_img = buttons.Library.H_img;

		buttons.Playlists.N_img = images.playlist_img;
		buttons.Playlists.H_img = images.playlist_img;
		buttons.Playlists.D_img = buttons.Playlists.H_img;

		buttons.Artist_Bio.H_img = images.artist_bio_img;
		buttons.Artist_Bio.N_img = images.artist_bio_img;
		buttons.Artist_Bio.D_img = buttons.Artist_Bio.H_img;

		buttons.Visualization.H_img = images.visualization_img;
		buttons.Visualization.N_img = images.visualization_img;
		buttons.Visualization.D_img = buttons.Visualization.H_img;

		buttons.VisualEffects.H_img = images.visual_effects_img;
		buttons.VisualEffects.N_img = images.visual_effects_img;
		buttons.VisualEffects.D_img = buttons.VisualEffects.H_img;

		buttons.Video.H_img = images.video_img;
		buttons.Video.N_img = images.video_img;
		buttons.Video.D_img = buttons.Video.H_img;

		buttons.Lightswitch.H_img = images.lightswitch_img;
		buttons.Lightswitch.N_img = images.lightswitch_img;
		buttons.Lightswitch.D_img = buttons.Lightswitch.H_img;

		if(getNowPlayingState()==1) buttons.NowPlaying.H_img = images.nowplaying_on_icon;
		else buttons.NowPlaying.H_img = images.nowplaying_off_icon;
		buttons.NowPlaying.N_img = buttons.NowPlaying.H_img;
		buttons.NowPlaying.D_img = buttons.NowPlaying.H_img;

		buttons.ConfigLayout.H_img = images.config_layout_img;
		buttons.ConfigLayout.N_img = images.config_layout_img;
		buttons.ConfigLayout.D_img = buttons.ConfigLayout.H_img;

		buttons.ThemeSettings.H_img = images.theme_settings_img;
		buttons.ThemeSettings.N_img = images.theme_settings_img;
		buttons.ThemeSettings.D_img = buttons.ThemeSettings.H_img;

		var tinfo_img = (getTrackInfosState()>=1) ? images.trackinfos_off : images.trackinfos_on;
		if(!tinfo_img) tinfo_img = images.nowplaying_off_icon;
		buttons.RightSidebar.H_img = tinfo_img;
		buttons.RightSidebar.N_img = tinfo_img;
		buttons.RightSidebar.D_img = tinfo_img;

		buttons.ShowSearch.H_img = images.search_toggle_img;
		buttons.ShowSearch.N_img = images.search_toggle_img;
		buttons.ShowSearch.D_img = buttons.ShowSearch.H_img;

		buttons.Fullscreen.H_img = images.fullscreen_img;
		buttons.Fullscreen.N_img = images.fullscreen_img;
		buttons.Fullscreen.D_img = buttons.Fullscreen.H_img;
		if(tbWideTitleMode() && layout_state.isEqual(0)){
			buttons.Settings.H_img = images.global_settings_big_img;
			buttons.Settings.N_img = images.global_settings_big_img;
		} else {
			buttons.Settings.H_img = images.global_settings_img;
			buttons.Settings.N_img = images.global_settings_img;			
		}
		buttons.Settings.D_img = buttons.Settings.H_img;

		buttons.Close.N_img = images.nowplaying_on_hover_icon;
		buttons.Close.H_img = images.nowplaying_on_hover_icon_hover;
		buttons.Close.D_img = buttons.Close.H_img;

		setMaxButton();
		buttons.Max.hover_color = colors.titlebar_btn_hover_bg;

		buttons.Mini.N_img = layout_state.isEqual(1) ? images.minimode_off_img : images.mini_icon;
		buttons.Mini.H_img = buttons.Mini.N_img;
		buttons.Mini.D_img = buttons.Mini.H_img;
		buttons.Mini.hover_color = colors.titlebar_btn_hover_bg;

		buttons.Reduce.H_img = images.reduce_icon;
		buttons.Reduce.N_img = images.reduce_icon;
		buttons.Reduce.D_img = buttons.Reduce.H_img;
		buttons.Reduce.hover_color = colors.titlebar_btn_hover_bg;
	} else {
		btn_initialized = true;
		if(tbWideTitleMode() && layout_state.isEqual(0)){
			btn.height = btn.height_big;
		} else {
			btn.height = btn.height_small;			
		}
		var smallW = tb_ui_px(btn.width_small_btns);
		buttons = {
			Library: new JSButton(btn.left_m+btn.margin*0, btn.top_m, btn.width, btn.height, "本地音乐", "Library", "", function () {
				main_panel_state.setValue(0);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.library_img,images.library_img,0, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			Playlists: new JSButton(btn.left_m+btn.width+btn.margin*1, btn.top_m, btn.width, btn.height, "播放列表", "Playlists", "", function () {
				main_panel_state.setValue(1);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.playlist_img,images.playlist_img,1, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			Artist_Bio: new JSButton(btn.left_m+btn.width+btn.width+btn.margin*2, btn.top_m, btn.width, btn.height, "简介歌词", "Now playing", "", function () {
				main_panel_state.setValue(2);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.artist_bio_img,images.artist_bio_img,2, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			Visualization: new JSButton(btn.left_m+btn.width+btn.width+btn.width+btn.margin*3, btn.top_m, btn.width, btn.height, "洛雪音源", "Visualization", "", function () {
				main_panel_state.setValue(3);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.visualization_img,images.visualization_img,3, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			VisualEffects: new JSButton(btn.left_m+btn.width*4+btn.margin*4, btn.top_m, btn.width, btn.height, "可视效果", "VisualEffects", "", function () {
				main_panel_state.setValue(4);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.visual_effects_img,images.visual_effects_img,4, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			Video: new JSButton(btn.left_m+btn.width*5+btn.margin*5, btn.top_m, btn.width, btn.height, "视频面板", "Video", "", function () {
				main_panel_state.setValue(5);
				get_colors();g_searchbox.adapt_look_to_layout();
			}, false,false,images.video_img,images.video_img,5, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			NowPlaying: new JSButton(-38, btn.top_m, smallW, btn.height, "", "nowplaying", "隐藏/显示右侧栏", function () {
				toggleNowPlayingState();
			}, false, false,images.nowplaying_off_icon,images.nowplaying_off_icon,-1, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			ConfigLayout: new JSButton(-38, btn.top_m, smallW, btn.height, "", "Configlayout", "布局配置", function () {
				draw_layout_menu(this.x+this.w,this.y+this.h-1);
			}, false, false,images.config_layout_img,images.config_layout_img,-1, false, false, true,(tbWideTitleMode()?'plus1':'normal')),
			ThemeSettings: new JSButton(-38, btn.top_m, smallW, btn.height, "", "themesettings", "打开主题设置面板", function () {
				openThemeSettingsPanel();
			}, false, false,images.theme_settings_img,images.theme_settings_img,-1, false, false, true,(tbWideTitleMode()?'plus1':'normal')),			
			RightSidebar: new JSButton(-38, btn.top_m, smallW, btn.height, "", "rightsidebar", "隐藏/显示曲目信息", function () {
				if(getNowPlayingState()==1) {
					toggleTrackInfosState();
				} else {
					if(getTrackInfosState()==0) toggleTrackInfosState(false,1,false);
					toggleNowPlayingState();
				}
			}, false, false,images.nowplaying_off_icon,images.nowplaying_off_icon,-1, false, false, true),
			Lightswitch: new JSButton(-38, btn.top_m, smallW, btn.height, "", "lightswitch", "深色与浅色切换按钮"+"\n"+"切换全部面板和壁纸", false, function () {
				if (properties.darklayout_follow_cui) return;
				var now = (new Date()).getTime();
				if (now - g_lightswitchAt < 300) return;
				g_lightswitchAt = now;
				var target = !properties.darklayout;
				try { if (typeof fw_themeDark === 'function') target = !fw_themeDark(); } catch (e0) {   }
				Lightswitch(true, target);    
			}, false, images.lightswitch_img,images.lightswitch_img,-1, false, false, true),
			Fullscreen: new JSButton(-112, btn.top_m, smallW, btn.height, "", "fullscreen", "全屏", function () {
				g_uihacks.toggleFullscreen();
			}, false,false,images.fullscreen_img,images.fullscreen_img,-1, false, false, true),
			ShowSearch: new JSButton(-150, btn.top_m, smallW, btn.height, "", "search", "显示搜索输入框", function () {
				toggleSearch();
				g_cursor.setCursor(IDC_ARROW,2);
			}, false,false,images.search_toggle_img,images.search_toggle_img,-1, false, false, true),
			Settings: new JSButton(2, -1, Settings_width, btn.height-3, "Foobar", "Foobar", "主菜单", function () {
				g_tooltip.Deactivate();
				draw_main_menu(0, 28);
			}, false,false,((tbWideTitleMode() && layout_state.isEqual(0))?images.global_settings_big_img:images.global_settings_img),((tbWideTitleMode() && layout_state.isEqual(0))?images.global_settings_big_img:images.global_settings_img),-1, false, false, false,'normal'),
			Close: new JSButton(-45, 0, btn.width_window_btns, btn.height_window_btns, "", "close", "", false, function () {
				if (typeof fb.Window !== 'undefined' && fb.Window && typeof fb.Window.Close === 'function') fb.Window.Close();
				else fb.Exit();
			},false,images.nowplaying_on_hover_icon,images.nowplaying_on_hover_icon_hover,-1,false,RGB(232,17,35),true),
			Max: new JSButton(-90, 0, btn.width_window_btns, btn.height_window_btns, "", "max", "最大化/还原", false, function () {
				maximizeMainWindow();
				setMaxButton();
				window.Repaint();
				window.SetTimeout(function () {
					setMaxButton();
					window.Repaint();
				}, 120);
			},false,images.max_icon,images.max_icon,-1,false,colors.titlebar_btn_hover_bg,true),
			Mini: new JSButton(-135, 0, btn.width_window_btns, btn.height_window_btns, "", "mini", "迷你模式", false, function () {
				toggleLayoutMode();get_colors();g_searchbox.adapt_look_to_layout();
			},false,images.mini_icon,images.mini_icon,-1,false,colors.titlebar_btn_hover_bg,true),
			Reduce: new JSButton(-180, 0, btn.width_window_btns, btn.height_window_btns, "", "reduce", "", false, function () {
				g_uihacks.setMainWindowState(WindowState.Minimized);
			},false,images.reduce_icon,images.reduce_icon,-1,false,colors.titlebar_btn_hover_bg,true),
			Pin: new JSButton(-225, 0, btn.width_window_btns, btn.height_window_btns, "", "pin", "窗口置顶 / 取消置顶", false, function () {
				tb_toggle_pin();
			},false,images.reduce_icon,images.reduce_icon,-1,false,colors.titlebar_btn_hover_bg,true)
		}

		var tinfo_img_first = (getTrackInfosState()>=1) ? images.trackinfos_off : images.trackinfos_on;
		if(!tinfo_img_first) tinfo_img_first = images.nowplaying_off_icon;
		buttons.RightSidebar.H_img = tinfo_img_first;
		buttons.RightSidebar.N_img = tinfo_img_first;
		buttons.RightSidebar.D_img = tinfo_img_first;

		topleft_btns = new JSButtonGroup("top-left", 0, 0, 'topleft_btns', true);
		topleft_btns.addButtons([buttons.Settings], [0,0,0,0]);
		topleft_btns.setPadding([0,7,0,2]);

		main_panel_btns = new JSButtonGroup("top-left", 8, btn.top_m, 'main_panel_btns', true);
		main_panel_btns.addButtons([buttons.Library,buttons.Playlists,buttons.Artist_Bio,buttons.Visualization,buttons.VisualEffects,buttons.Video], [0,btn.margin+2,0,0]);
		main_panel_btns.setPadding(btn.padding);

		window_btns = new JSButtonGroup("top-right", 0, 0, 'window_btns', false);
		window_btns.addButtons([buttons.Close,buttons.Max,buttons.Mini,buttons.Reduce], [0,0,0,0]);
		window_btns.addButton(buttons.Pin, [0,0,0,0]);
		buttons.Pin.containXY = function (x, y) {
			var gw = 0;
			try { gw = window_btns.getWidth(true); } catch(eTP3) { gw = 0; }
			if(!(gw > 0)) return false;
			var left = window.Width - gw;
			return x >= left && x <= left + this.w && y >= this.y && y <= this.y + this.h;
		};

		additional_btns = new JSButtonGroup("top-right", 11, btn.top_m, 'additional_btns', true);
		additional_btns.addButtons([buttons.NowPlaying,buttons.ConfigLayout,buttons.ThemeSettings,buttons.RightSidebar,buttons.Fullscreen,buttons.Lightswitch,buttons.ShowSearch], [0,5,0,0]);

		compact_btns = new JSButtonGroup("top-left", 0, -1, 'compact_btns', true);
		compact_btns.addButtons([buttons.Settings,buttons.NowPlaying,buttons.ConfigLayout,buttons.ThemeSettings,buttons.RightSidebar,buttons.Lightswitch,buttons.Fullscreen,buttons.ShowSearch], [0,0,0,0]);
		compact_btns.addButtons([buttons.Library], [0,0,0,btn.margin+5]);
		compact_btns.addButtons([buttons.Playlists,buttons.Artist_Bio,buttons.Visualization,buttons.VisualEffects,buttons.Video], [0,0,0,btn.margin]);

		rail_btns = new JSButtonGroup("top-left", 0, -1, 'rail_btns', true);
		rail_btns.addButtons([buttons.Settings,buttons.NowPlaying,buttons.ConfigLayout,buttons.ThemeSettings,buttons.RightSidebar,buttons.Lightswitch,buttons.Fullscreen,buttons.ShowSearch], [0,0,0,0]);
	}
	tb_apply_glyphs();
}
function toggleSearch(new_search_state){
	g_searchbox.toggleVisibility();
	if(!g_searchbox.hide) g_searchbox.inputbox.activate(0,0);
}

var g_dlgCodeBase = null;
function searchDlgCodeSync() {
	try {
		if (g_dlgCodeBase === null) g_dlgCodeBase = Number(window.DlgCode) || 0;
		var open = false;
		try { open = !!(g_searchbox && !g_searchbox.hide); } catch (eSD1) { open = false; }
		window.DlgCode = open ? (g_dlgCodeBase | 0x0080) : g_dlgCodeBase;
	} catch (eSD) {   }
}
var MINI_MODE_WIDTH = 300;
var maxsize_disabling = false;
var minsize_disabling = false;
var layout_transition = false;
var mini_restore_pending = false;
var mini_return_maximized = false;

var g_tbAppliedClientW = 0;
function tbOuterW(clientW) {
	var v = Number(clientW);
	if (!(v > 0)) return 0;
	var bw = 0;
	try {
		var b = Number(fb.Window.Width) - Number(window.Width);
		if (isFinite(b) && b > 0 && b < 64) bw = b;
	} catch (eTW) { bw = 0; }
	return Math.round(v + bw);
}
function setFoobarWindowWidth(newWidth) {
	newWidth = Math.round(newWidth);
	if (!(newWidth > 0)) return false;
	g_tbAppliedClientW = newWidth;
	var nbw = 0;
	try {
		var _bw = Number(fb.Window.Width) - Number(window.Width);
		if (isFinite(_bw) && _bw > 0 && _bw < 64) nbw = _bw;
	} catch (eBw) { nbw = 0; }
	if (nbw > 0) newWidth = Math.round(newWidth + nbw);
	try {
		if (!fb.Window) return false;
		fb.Window.Width = newWidth;
		var got = Number(fb.Window.Width);
		return (got > 0 && Math.abs(got - newWidth) <= 2);
	} catch (eFbW) { return false; }
}

function tbSetChromeMinLimits(isMini, minW, minH){
	minW = Math.round(Number(minW) || 0);
	minH = Math.round(Number(minH) || 0);
	try {
		if (typeof winCfgSync === 'function') {
			winCfgSync(function(s){
				s.mini = isMini ? 1 : 0;
				if (isMini) {
					if (minW > 0) s.mini_minw = minW;
					if (minH > 0) s.mini_minh = minH;
				} else {
					if (minW > 0) s.minw = minW;
					if (minH > 0) s.minh = minH;
				}
			});
			return;
		}
	} catch (eTbChromeMin) {   }
	if (minW > 0) g_uihacks.setMinWidth(minW);
	if (minH > 0) g_uihacks.setMinHeight(minH);
}
function tbSanitizeChromeMinLimits(){
	try {
		if (typeof winCfgSync !== 'function') return;
		var s = winCfgRead();
		var wantMini = layout_state.isEqual(1);
		var miniW = tbOuterW(globalProperties.miniMode_minwidth);
		var miniH = Math.round(Number(globalProperties.miniMode_minwidth) || 150);
		var fullW = 650, fullH = 300;
		var changed = false;
		if (!(s.mini_minw > 0) || s.mini_minw > 300) { s.mini_minw = miniW; changed = true; }
		if (!(s.mini_minh > 0) || s.mini_minh > 240) { s.mini_minh = miniH; changed = true; }
		if (!(s.minw >= 250)) { s.minw = fullW; changed = true; }
		if (!(s.minh >= 200)) { s.minh = fullH; changed = true; }
		if (!!s.mini !== wantMini) { s.mini = wantMini ? 1 : 0; changed = true; }
		if (changed) {
			winCfgSync(function(d){
				d.mini = s.mini;
				d.mini_minw = s.mini_minw;
				d.mini_minh = s.mini_minh;
				d.minw = s.minw;
				d.minh = s.minh;
			});
		}
	} catch (eTbChromeSan) {   }
}

function toggleLayoutMode(new_layout_state, main_window_state, resuming_from_max){
	layout_transition = true;
	new_layout_state = typeof new_layout_state !== 'undefined' ? new_layout_state : 1-layout_state.value;
	main_window_state = typeof main_window_state !== 'undefined' ? main_window_state : 0;
	var fullscreen = g_uihacks.getFullscreenState();
	var mainWindowState = g_uihacks.getMainWindowState();

	if(new_layout_state == 1) {
		if(mini_restore_pending) return;
		if(fullscreen || mainWindowState!=WindowState.Normal){
			if(!resuming_from_max){
				mini_return_maximized = (mainWindowState == WindowState.Maximized);
			}
			mini_restore_pending = true;
			if(fullscreen) g_uihacks.setFullscreenState(false);
			g_uihacks.setMainWindowState(WindowState.Normal);
			return;
		}
		mini_restore_pending = false;
		if(!resuming_from_max) mini_return_maximized = false;
		if(maxsize_disabling){ clearTimeout(maxsize_disabling); maxsize_disabling = false; }
		if(minsize_disabling){ clearTimeout(minsize_disabling); minsize_disabling = false; }
		var _cwIn = Number(window.Width) || 0, _swIn = Number(properties.fullMode_savedwidth) || 0;
		var _ownIn = (g_tbAppliedClientW > 0 && Math.abs(_cwIn - g_tbAppliedClientW) <= 2);
		if (_cwIn > 0 && !_ownIn && !(_swIn > 0 && _cwIn < _swIn && (_swIn - _cwIn) < 8)) {
			properties.fullMode_savedwidth = _cwIn;
			window.SetProperty("完整模式·保存宽度", _cwIn);
		}
		layout_state.setValue(1);
		if (g_railMode) {
			g_railMode = false;
			try { adapt_buttons_to_layout(); } catch (eRailMini) {   }
		}
		var miniWidth = properties.miniMode_savedwidth;
		if (!(miniWidth >= globalProperties.miniMode_minwidth) || miniWidth > 600) {
			miniWidth = MINI_MODE_WIDTH;
		}
		properties.miniMode_savedwidth = miniWidth;
		window.SetProperty("迷你模式·保存宽度", miniWidth);
		tbSetChromeMinLimits(true, tbOuterW(globalProperties.miniMode_minwidth), globalProperties.miniMode_minwidth);
		g_uihacks.setMaxWidth(tbOuterW(miniWidth));
		setFoobarWindowWidth(miniWidth);

		g_uihacks.enableMaxSize();
		maxsize_disabling = setTimeout(function(){
			clearTimeout(maxsize_disabling);
			maxsize_disabling = false;
			g_uihacks.disableMaxSize();
			layout_transition = false;
			if(layout_state.isEqual(1)) setFoobarWindowWidth(miniWidth);
		}, 100);
		adapt_buttons_to_layout();
		setMaxButton();
	} else {
		if(maxsize_disabling){ clearTimeout(maxsize_disabling); maxsize_disabling = false; }
		if(minsize_disabling){ clearTimeout(minsize_disabling); minsize_disabling = false; }
		var restoreWidth = properties.fullMode_savedwidth;
		if (!(restoreWidth >= globalProperties.fullMode_minwidth)) restoreWidth = properties.fullMode_defaultwidth;

		if(layout_state.isEqual(1) && !g_uihacks.getFullscreenState() && g_uihacks.getMainWindowState()==0){
			var _cwOut = Number(window.Width) || 0, _swOut = Number(properties.miniMode_savedwidth) || 0;
			var _ownOut = (g_tbAppliedClientW > 0 && Math.abs(_cwOut - g_tbAppliedClientW) <= 2);
			if (_cwOut > 0 && !_ownOut && !(_swOut > 0 && _cwOut < _swOut && (_swOut - _cwOut) < 8)) {
				properties.miniMode_savedwidth = _cwOut;
				window.SetProperty("迷你模式·保存宽度", _cwOut);
			}
		} else if(!g_uihacks.getFullscreenState() && g_uihacks.getMainWindowState()==0){
			properties.fullMode_savedwidth=window.Width;
			window.SetProperty("完整模式·保存宽度", properties.fullMode_savedwidth);
			restoreWidth = window.Width;
		} else {
			g_uihacks.setFullscreenState(false);
			g_uihacks.setMainWindowState(main_window_state);
		}
		layout_state.setValue(0);
		try { g_uihacks.setMaxWidth(0); g_uihacks.disableMaxSize(); } catch (eMxClr) {   }
		g_uihacks.enableMinSize();
		var fullMinW = tbOuterW(Math.max(properties.fullMode_savedwidth,globalProperties.fullMode_minwidth));
		var fullMinH;
		try{
			fullMinH = Math.max(properties.fullMode_pmanagerheight+properties.compactNoTrackcontrolsHeight+(compact_titlebar.isActive()?(tbWideTitleMode()?properties.compact_titlebar_big_height:properties.compact_titlebar_height):properties.full_titlebar_height),globalProperties.fullMode_minheight) + 1;
		} catch (e) {
			fullMinH = window.Height;
		}
		tbSetChromeMinLimits(false, fullMinW, fullMinH);
		minsize_disabling = setTimeout(function(){
			clearTimeout(minsize_disabling);
			minsize_disabling = false;
			tbSetChromeMinLimits(false, tbOuterW(650), 300);
			layout_transition = false;
			if(layout_state.isEqual(0) && g_uihacks.getMainWindowState()==WindowState.Normal) setFoobarWindowWidth(restoreWidth);
		}, 100);
		setFoobarWindowWidth(restoreWidth);
		adapt_buttons_to_layout();
		set_main_btns_visibility();
		var return_maximized = mini_return_maximized;
		mini_return_maximized = false;
		if(return_maximized){
			g_uihacks.setMainWindowState(WindowState.Maximized);
			setMaxButton();
		}
	}
}
function syncSearchBtn(){
	try { buttons.ShowSearch.setVisibility(!!properties.showSearchBtn && g_searchbox.hide); } catch (eSSB) {   }
}
function adapt_buttons_to_layout(){
	if (railTitleMode()) {
		btn.height = railWideNow() ? btn.height_big : btn.height_small;
	} else if(tbWideTitleMode() && layout_state.isEqual(0)){
		btn.height = btn.height_big;
	} else {
		btn.height = btn.height_small;			
	}	
	try { tb_set_group_gap(additional_btns, tb_ui_px(5)); } catch (eTBGap) {   }
	if(layout_state.isEqual(1)) {
		main_panel_btns.hide = true;
		buttons.Library.setVisibility(false);
		buttons.Playlists.setVisibility(false);
		buttons.Artist_Bio.setVisibility(false);
		buttons.Visualization.setVisibility(false);
		buttons.VisualEffects.setVisibility(false);
		buttons.Video.setVisibility(false);
		buttons.Fullscreen.setVisibility(false);
		buttons.Max.setVisibility(false);
		buttons.Mini.setVisibility(true);
		buttons.Mini.w = btn.width_window_restore_mini;
		buttons.Mini.N_img = images.minimode_off_img;
		buttons.Mini.H_img = buttons.Mini.N_img;
		buttons.Mini.D_img = buttons.Mini.H_img;
		buttons.Mini.tooltip_text = "恢复标准播放器";
		tb_set_mini_glyph(true);
		buttons.ConfigLayout.setVisibility(false);		
		buttons.NowPlaying.setVisibility(false);
		buttons.RightSidebar.setVisibility(false);
		buttons.ThemeSettings.setVisibility(false);    
		buttons.Settings.calculate_size = true;

		g_searchbox.toggleVisibility(true);
		syncSearchBtn();

		if(!properties.showLightswitchBtn)
			buttons.Lightswitch.setVisibility(false);
		else buttons.Lightswitch.setVisibility(true);

		additional_btns.x = 5;

		topleft_btns.setBtnsHeight(btn.height-4);
		topleft_btns.setPadding([0,7,0,2]);
		additional_btns.setBtnsHeight(btn.height-1);
		additional_btns.setBtnsWidth(tb_ui_px(btn.width_small_btns_compact));
		cSearchBoxMini.marginRight = ((properties.showLightswitchBtn)?32:0);

		buttons.Close.w = btn.width_window_close_mini;
		window_btns.setBtnsHeight(btn.height_window_btns_mini);
		buttons.Max.w = buttons.Reduce.w = btn.width_window_btns_mini;
		buttons.Pin.w = btn.width_window_btns_mini;
		buttons.Pin.setVisibility(tb_glyph_ready());

		buttons.Settings.w = tb_ui_px(41)+buttons.Settings.N_img.Width+tb_ui_px(btn.padding[1])/2;
		buttons.Settings.displayLabel(true);
	} else {
		main_panel_btns.hide = false;
		if((!(properties.alwaysShowSearch && !compact_titlebar.isActive())) && g_searchbox.inputbox.text.length == 0) {
			g_searchbox.toggleVisibility(false);
		} else g_searchbox.toggleVisibility(true);
		syncSearchBtn();

		buttons.Max.setVisibility(true);
		buttons.Mini.setVisibility(true);
		buttons.Mini.N_img = images.mini_icon;
		buttons.Mini.H_img = buttons.Mini.N_img;
		buttons.Mini.D_img = buttons.Mini.H_img;
		buttons.Mini.tooltip_text = "迷你模式";
		tb_set_mini_glyph(false);
		buttons.Pin.setVisibility(true);

		if(!properties.showFullscreenBtn)
			buttons.Fullscreen.setVisibility(false);
		else buttons.Fullscreen.setVisibility(true);

		buttons.Settings.calculate_size = true;

		if(!properties.showConfigLayoutBtn)
			buttons.ConfigLayout.setVisibility(false);
		else buttons.ConfigLayout.setVisibility(true);

		if(!properties.showRightSidebarBtn)
			buttons.RightSidebar.setVisibility(false);
		else buttons.RightSidebar.setVisibility(true);		

		if(!properties.showLightswitchBtn)
			buttons.Lightswitch.setVisibility(false);
		else buttons.Lightswitch.setVisibility(true);

		if(!properties.showNowPlayingBtn)
			buttons.NowPlaying.setVisibility(false);
		else buttons.NowPlaying.setVisibility(true);

		if(!properties.showThemeSettingsBtn)
			buttons.ThemeSettings.setVisibility(false);
		else buttons.ThemeSettings.setVisibility(true);

		additional_btns.x = 14;

		if(tbWideTitleMode())
			window_btns.setBtnsWidth(btn.width_window_btns_big);
		else
			window_btns.setBtnsWidth(btn.width_window_btns);			
		if(properties.mini_mainmenu_button) {
			buttons.Settings.w = buttons.Settings.N_img.Width+5+(tbWideTitleMode()?19:0);
			buttons.Settings.displayLabel(false);
		} else {
			buttons.Settings.w = tb_ui_px(43)+buttons.Settings.N_img.Width+tb_ui_px(btn.padding[1])/2;
			buttons.Settings.displayLabel(true);
		}
		if (railTitleMode()) {
			if (rail_btns) rail_btns.setBtnsHeight(btn.height+4);
			if (railWideNow()) {
				topleft_btns.setPadding([0,18,0,14]);
				if(properties.mini_mainmenu_button) {
					topleft_btns.setPadding([0,18,0,14]);
					topleft_btns.imgXAdjust(0);
				} else {
					topleft_btns.setPadding([0,18,0,18]);
					topleft_btns.imgXAdjust(-4);
				}
				window_btns.setBtnsHeight(btn.height_window_btns_big);
				additional_btns.setBtnsWidth(tb_ui_px(btn.width_small_btns_compact_big));
			} else {
				topleft_btns.setPadding([0,8,0,4]);
				window_btns.setBtnsHeight(btn.height_window_btns_compact);
				additional_btns.setBtnsWidth(tb_ui_px(btn.width_small_btns_compact));
			}
			try { rail_btns.x = 0; } catch (eRailX) {   }
			buttons.Library.setVisibility(false);
			buttons.Playlists.setVisibility(false);
			buttons.Artist_Bio.setVisibility(false);
			buttons.Visualization.setVisibility(false);
			buttons.VisualEffects.setVisibility(false);
			buttons.Video.setVisibility(false);
		} else if(compact_titlebar.isActive()) {
			compact_btns.setBtnsHeight(btn.height+4);
			topleft_btns.setPadding([0,8,0,4]);
			window_btns.setBtnsHeight(btn.height_window_btns_compact);
			additional_btns.setBtnsWidth(tb_ui_px(btn.width_small_btns_compact));
			compact_btns.x = 0;
		} else {
			compact_btns.x = 0;
			topleft_btns.setBtnsHeight(btn.height-3);
			topleft_btns.setPadding([0,7,0,2]);
			main_panel_btns.x = 8;
			main_panel_btns.setBtnsHeight(btn.height);
			additional_btns.setBtnsHeight(btn.height);
			window_btns.setBtnsHeight(btn.height_window_btns);
			additional_btns.setBtnsWidth(tb_ui_px(btn.width_small_btns));
		}
		var _showSearchW = 0;
		try { if (buttons.ShowSearch.isVisible()) _showSearchW = buttons.ShowSearch.w + 5; } catch (eSSW) {   }
		cSearchBoxMainDark.marginRight = cSearchBoxMainLight.marginRight = 18 + additional_btns.getWidth(true) - _showSearchW;

		if(!properties.showRightSidebarBtn && !properties.showLightswitchBtn && !properties.showFullscreenBtn && !properties.showNowPlayingBtn && !properties.showConfigLayoutBtn && !properties.showThemeSettingsBtn){
			cSearchBoxMainLight.marginRight -= 10;
			cSearchBoxMainDark.marginRight -= 10;
		}
		main_panel_btns.txtYAdjust(tbWideTitleMode()?0:1);
		if(properties.toUpperCase) main_panel_btns.toUpperCase(true);
		if(!properties.showPanelBtnText) main_panel_btns.displayLabel(false);
		if (!railTitleMode()) { try { set_main_btns_visibility(); } catch (eSMV) {   } }
	}
	g_searchbox.adapt_look_to_layout();
	g_panel.on_size_changed();
	try { SetPseudoCaption(); } catch (ePCadp) {   }
	try { syncSnapArea(); } catch (eSNAadp) {   }
	tb_apply_glyphs();
}
function SetCaptionTitleSize(){
	if(layout_state.isEqual(1)) {
		caption_title_x = topleft_btns.getWidth()+15;
		caption_title_w = window.Width-window_btns.getWidth()-topleft_btns.getWidth()-20;
	} else {
		caption_title_x = topleft_btns.getWidth()+13;
		caption_title_w = window.Width-window_btns.getWidth()-topleft_btns.getWidth()-20;
	}
}
function oPanel(name, firstPaintCallback){
	this.name = name;
	this.firstPaintCallback = firstPaintCallback;
	this.firstPaint = true;
	this.on_size_changed = function(){
		this.firstPaint = true;
	}
	this.draw = function(){
		if(this.firstPaint){
			this.firstPaintCallback && this.firstPaintCallback();
			this.firstPaint = false;
		}
	};
}
var g_snapAreaKey = null;
function syncSnapArea(){
	try {
		if (typeof fb === 'undefined' || !fb.Window || typeof fb.Window.SetMaximizeButtonArea !== 'function') return;
		var key = 'off', x = 0, y = 0, w = 0, h = 0;
		if (window_btns && !window_btns.hide && buttons && buttons.Max && buttons.Max.isVisible()) {
			x = Math.round(buttons.Max.x); y = Math.round(buttons.Max.y);
			w = Math.round(buttons.Max.w); h = Math.round(buttons.Max.h);
			if (x >= 0 && y >= 0 && w > 0 && h > 0) key = 'fb:' + x + ',' + y + ',' + w + ',' + h;
		}
		if (key === g_snapAreaKey) return;
		g_snapAreaKey = key;
		if (key === 'off') fb.Window.ClearMaximizeButtonArea();
		else fb.Window.SetMaximizeButtonArea(x, y, w, h);
	} catch (eSnap) {   }
}

function drawAllButtons(gr) {
	var groups = tbActiveBtnGroups();
	for (var i = 0; i < groups.length; i++) {
		if (railTitleMode()) {
			try { groups[i].draw(gr); } catch (eRailDraw) {   }
		} else {
			groups[i].draw(gr);
		}
	}
	syncSnapArea();
}

/* 只把事件路由给当前实际绘制的按钮组 */
function tbActiveBtnGroups(){
	var groups = [];
	function add(g){ if (g && !g.hide) groups.push(g); }
	if (railTitleMode()) {
		add(window_btns);
		add(rail_btns);
		return groups;
	}
	if (compact_titlebar.isActive() && layout_state.isEqual(0)) {
		add(window_btns);
		add(compact_btns);
		return groups;
	}
	add(topleft_btns);
	add(main_panel_btns);
	add(window_btns);
	add(additional_btns);
	return groups;
}
function tbAllBtnGroups(){
	return [topleft_btns, main_panel_btns, window_btns, compact_btns, rail_btns, additional_btns];
}

function set_main_btns_visibility(){
	var entries = [buttons.Library, buttons.Playlists, buttons.Artist_Bio, buttons.Visualization, buttons.VisualEffects, buttons.Video];
	var i;
	if (railTitleMode() || (compact_titlebar.isActive() && !g_searchbox.hide) || layout_state.isEqual(1)) {
		for (i = 0; i < entries.length; i++) entries[i].setVisibility(false);
		return;
	}
	for (i = 0; i < entries.length; i++) entries[i].setVisibility(true);

	var searchbox_width = !g_searchbox.hide ? cSearchBox.width : 0;
	var maxW, group, groupW;
	if (compact_titlebar.isActive()) {
		var winW = 0;
		try { winW = window_btns.getWidth(true); } catch (eSWin) { winW = 0; }
		group = compact_btns;
		maxW = ww - winW - 4;
	} else {
		group = main_panel_btns;
		maxW = ww - (cSearchBox.marginRight || 0) - searchbox_width - (main_panel_btns.x || 0) - 8;
	}
	groupW = group.getWidth(true);
	for (i = entries.length - 1; i >= 1 && groupW > maxW; i--) {
		entries[i].setVisibility(false);
		groupW = group.getWidth(true);
	}
}
function on_visibility_changed(is_visible) {
	var vis = (typeof is_visible !== 'undefined') ? is_visible : window.IsVisible;
	if (vis && !g_immersed_lyrics_active) {
		try { SetPseudoCaption(); } catch (eTBPCvis) {   }
	}
	if (vis) {
		try {
			if (window.Width !== ww || window.Height !== wh) on_size(window.Width, window.Height);
		} catch (eTBVisSz) {   }
		try { window.Repaint(); } catch (eTBVisRp) {   }
	}
}

function on_size(w, h) {
    fw_setResizeBg();
    ww = Math.max(w,globalProperties.miniMode_minwidth);
    wh = h;
	try {
		if (fb.Window.IsMinimized || w < 40 || h < 40) return;
	} catch (eDeg) {   }
	if (railTitleMode()) {
		try { rail_btns.x = 0; } catch (eRailShift) {   }
	}
	var fullscreen =  g_uihacks.getFullscreenState();
	var mainWindowState =  g_uihacks.getMainWindowState();
	if(mini_restore_pending){
		if(!fullscreen){
			if(mainWindowState!=WindowState.Normal){ g_uihacks.setMainWindowState(WindowState.Normal); return; }
			mini_restore_pending = false;
			if(layout_state.isEqual(0)) window.SetTimeout(function(){ toggleLayoutMode(1, 0, true); }, 0);
		}
		return;
	}
	if(layout_state.isEqual(0)){
		if(!fullscreen && mainWindowState==0) properties.fullMode_savedwidth=ww;
		set_main_btns_visibility();
	}
	setMaxButton();
	g_panel.on_size_changed();
}
var PSEUDO_CAPTION_TOP = 4;
var PSEUDO_CAPTION_ROW1_H = 27;
var PSEUDO_CAPTION_USE_GAP = true;
var PSEUDO_CAPTION_GAP_MIN_WIDTH = 80;
var PSEUDO_CAPTION_FOLLOW_CURSOR = true;

var PC_ZONE_NONE = 0, PC_ZONE_ROW1 = 1, PC_ZONE_GAP = 2;
var g_pc_zone = PC_ZONE_NONE;
var g_pc_key = "";

function pseudoCaptionGap(){
	var l, r;
	try {
		l = main_panel_btns.x + main_panel_btns.getWidth(true);
	} catch (e) { return null; }
	try {
		r = ww - window_btns.getWidth();
		if(additional_btns && additional_btns.getWidth(true) > 0)
			r = Math.min(r, ww - additional_btns.x - additional_btns.getWidth(true));
		if(g_searchbox && !g_searchbox.hide)
			r = Math.min(r, ww - g_searchbox.w - cSearchBox.marginRight);
	} catch (e) { return null; }
	if(!(r > l)) return null;
	return {x: l, w: r - l};
}

function pseudoCaptionRow1(){
	var x, r;
	try {
		x = topleft_btns.getWidth();
		r = ww - window_btns.getWidth();
	} catch (e) { return null; }
	if(!(r > x)) return null;
	return {x: x, y: tb_ui_px(PSEUDO_CAPTION_TOP), w: r - x, h: tb_ui_px(PSEUDO_CAPTION_ROW1_H)};
}

function pseudoCaptionGapRect(){
	if(!PSEUDO_CAPTION_USE_GAP) return null;
	var gap = pseudoCaptionGap();
	if(!gap || gap.w < PSEUDO_CAPTION_GAP_MIN_WIDTH) return null;
	return {x: gap.x, y: tb_ui_px(PSEUDO_CAPTION_TOP), w: gap.w,
		h: Math.max(tb_ui_px(PSEUDO_CAPTION_ROW1_H), wh - tb_ui_px(PSEUDO_CAPTION_TOP))};
}

function pcHit(r, x, y){
	return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function pcApply(zone, r){
	if(!r) r = {x: 0, y: 0, w: 0, h: 0};
	var key = zone + ":" + Math.round(r.x) + "," + Math.round(r.y) + "," +
		Math.round(r.w) + "," + Math.round(r.h);
	if(key === g_pc_key) return;
	g_pc_key = key;
	g_pc_zone = zone;
	try { g_uihacks.SetPseudoCaption(r.x, r.y, Math.max(0, r.w), r.h); } catch (e) {   }
}

function pseudoCaptionFollow(x, y){
	if(!PSEUDO_CAPTION_FOLLOW_CURSOR) return;
	if(!layout_state.isEqual(0) || compact_titlebar.isActive()) return;
	var row1 = pseudoCaptionRow1();
	if(pcHit(row1, x, y)) { pcApply(PC_ZONE_ROW1, row1); return; }
	var gap = pseudoCaptionGapRect();
	if(pcHit(gap, x, y)) { pcApply(PC_ZONE_GAP, gap); return; }
}

var g_immersed_lyrics_active = false;

function SetPseudoCaption(){
	g_pc_key = "";
	if (g_immersed_lyrics_active) {
		g_pc_zone = PC_ZONE_NONE;
		try { if (typeof fb !== 'undefined' && fb && fb.Window && typeof fb.Window.ClearPseudoCaption === 'function') fb.Window.ClearPseudoCaption(); } catch (ePCimm) {   }
		return;
	}
	if (railTitleMode()) {
		g_pc_zone = PC_ZONE_NONE;
		if (g_searchbox && g_searchbox.hide) {
			var railLeftW = 0, railRightW = 0;
			try { railLeftW = rail_btns.getWidth(); } catch (eRLW) { railLeftW = 0; }
			try { railRightW = window_btns.getWidth(); } catch (eRRW) { railRightW = 0; }
			try {
				g_uihacks.SetPseudoCaption(railLeftW, 8,
					Math.max(0, ww - railLeftW - railRightW), railBarH() - 8);
			} catch (ePCrail) {   }
		} else {
			try { g_uihacks.SetPseudoCaption(0, 8, 0, 28); } catch (ePCrail2) {   }
		}
		return;
	}
	if(layout_state.isEqual(0)) {
		if(!compact_titlebar.isActive()){
			var gap = pseudoCaptionGapRect();
			if(gap) pcApply(PC_ZONE_GAP, gap);
			else pcApply(PC_ZONE_ROW1, pseudoCaptionRow1());
		} else {
			if(g_searchbox.hide) {
				var compact_btns_w = compact_btns.getWidth();
				var window_btns_w = window_btns.getWidth();
				g_pc_zone = PC_ZONE_NONE;
				g_uihacks.SetPseudoCaption(compact_btns_w, 8, ww - compact_btns_w - window_btns_w,
					(tbWideTitleMode()?42:28));
			} else {
				g_pc_zone = PC_ZONE_NONE;
				g_uihacks.SetPseudoCaption(0, 8, 0, 28);
			}
		}
	} else {
		var window_btns_w = window_btns.getWidth();
		var topleft_btns_w = topleft_btns.getWidth();
		g_pc_zone = PC_ZONE_NONE;
		g_uihacks.SetPseudoCaption(topleft_btns_w, 8, ww - window_btns_w - topleft_btns_w, 28);
	}
}

var TB_WIN10_TOPBORDER = false;
try { TB_WIN10_TOPBORDER = utils.SystemInfo.Build < 22000; } catch (eTBW10) {   }
function tbShouldDrawTopBorder(){
	if (!TB_WIN10_TOPBORDER) return false;
	try {
		if (typeof chromeRead === 'function' && chromeRead().frame) return false;
	} catch (eTBKW) {   }
	try {
		if (fb.Window.IsMaximized) return false;
		if (fb.Window.Fullscreen) return false;
	} catch (eTBM) {   }
	return true;
}
function tbTopBorderColor(){
	var bg = 0xff1e1e1e;
	try {
		if (colors && colors.normal_bg !== undefined && colors.normal_bg !== null) bg = colors.normal_bg;
		else if (typeof fw_solidBgColour === 'function') bg = fw_solidBgColour();
	} catch (eTBC) {   }
	var lum = (0.299 * getRed(bg) + 0.587 * getGreen(bg) + 0.114 * getBlue(bg)) / 255;
	if (lum < 0.5) return blendColors(bg, 0xffffffff, 0.16);
	return blendColors(bg, 0xff000000, 0.45);
}
function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	gr.SetTextRenderingHint(globalProperties.TextRendering);

    drawAllButtons(gr);
	g_panel.draw();

	if(properties.tracktitle_ontop && !layout_state.isEqual(1) && !(compact_titlebar.isActive() && layout_state.isEqual(0))){
		gr.DrawText(caption_title, g_font.normal, colors.normal_txt, caption_title_x, 0, caption_title_w, 29, DT_LEFT| DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
	}

	if(layout_state.isEqual(0)){
		g_searchbox.draw(gr, ww - g_searchbox.w - cSearchBox.marginRight, cSearchBox.marginTop);
	} else {
		g_searchbox.draw(gr, cSearchBox.marginLeft, cSearchBox.marginTop);
	}

	if (railTitleMode()) { try { railPaintExtras(gr); } catch (eRPE) {   } }

	if (tbShouldDrawTopBorder()) {
		try { gr.FillSolidRect(0, 0, window.Width, 1, tbTopBorderColor()); } catch (eTBD) {   }
	}

}
var MPV_VIDEO_EXT = ['mp4','m4v','mov','webm','ogv'];
var mpvAutoPrev = -1;            
var mpvAutoTimer = 0;
var mdFullscreenHere = false;    

function mpvPluginOn() {
	try { return !!utils.CheckComponent('foo_ui_webview2', true); } catch(e) { return false; }
}
function mpvPanelPresent() {
	try { return !!window.GetPanel('video'); } catch(e) { return false; }
}
function exitThemeSettingsPanel() {
	var prev = 0;
	try {
		prev = parseInt(window.GetProperty("属性·主题设置返回模式", 0));
		if (!isFinite(prev) || prev < 0 || prev > 5) prev = 0;
	} catch(eEP) { prev = 0; }
	main_panel_state.setValue(prev);
	get_colors(); g_searchbox.adapt_look_to_layout();
}

function openThemeSettingsPanel() {
	try {
		var nowMode = parseInt(main_panel_state.value);
		if (isFinite(nowMode) && nowMode === 6) {
			exitThemeSettingsPanel();
			return;
		}
	} catch (eTM) {   }
	try {
		var curMode = parseInt(main_panel_state.value);
		if (isFinite(curMode) && curMode >= 0 && curMode <= 5) {
			window.SetProperty("属性·主题设置返回模式", curMode);
		}
	} catch (eRS) {   }
	if(layout_state.isEqual(1)) {
		toggleLayoutMode(0);
		window.SetTimeout(function(){
			try {
				main_panel_state.setValue(6);
				get_colors(); g_searchbox.adapt_look_to_layout();
			} catch (eOTS) {   }
		}, 200);
	} else {
		main_panel_state.setValue(6);
		get_colors(); g_searchbox.adapt_look_to_layout();
	}
}
function mpvTrackIsVideo() {
	var np = null;
	try { np = fb.GetNowPlaying(); } catch(e0) { np = null; }
	if(!np) return false;
	var path = '';
	try { path = String(np.Path || ''); } catch(e1) { path = ''; }
	if(!path) return false;
	var dot = path.lastIndexOf('.');
	if(dot < 0) return false;
	var ext = path.slice(dot + 1).toLowerCase();
	var q = ext.search(/[?#]/);
	if(q >= 0) ext = ext.slice(0, q);
	for(var i=0;i<MPV_VIDEO_EXT.length;++i) if(MPV_VIDEO_EXT[i]===ext) return true;
	return false;
}
function mpvAutoApply() {
	if(layout_state.isEqual(1)) return;           
	if(mdFullscreenHere) return;                  
	if(!mpvPluginOn() || !mpvPanelPresent() || !mpvTrackIsVideo()) { mpvAutoLeave(); return; }
	var mode = parseInt(main_panel_state.value);
	if(!isFinite(mode)) mode = 0;
	if(mode === 6) { mpvAutoLeave(); return; }
	if(mode === 5 || mpvAutoPrev >= 0) return;
	mpvAutoPrev = mode;
	main_panel_state.setValue(5);
	try { get_colors(); g_searchbox.adapt_look_to_layout(); } catch (e2) {   }
}
function mpvAutoLeave() {
	if(mpvAutoPrev < 0) return;
	var back = mpvAutoPrev;
	mpvAutoPrev = -1;
	main_panel_state.setValue(back);
	try { get_colors(); g_searchbox.adapt_look_to_layout(); } catch (e2) {   }
}
function mpvAutoSoon() {
	if(mpvAutoTimer) { clearTimeout(mpvAutoTimer); mpvAutoTimer = 0; }
	mpvAutoTimer = setTimeout(function(){
		mpvAutoTimer = 0;
		try { mpvAutoApply(); } catch (e) {   }
	}, 250);
}
function mpvAutoCancel() {
	mpvAutoPrev = -1;
	if(mpvAutoTimer) { clearTimeout(mpvAutoTimer); mpvAutoTimer = 0; }
}
function onPanelSettingChanged(name, value) {
	if(name !== "main_panel_state") return;
	if(Number(value) === 5) return;
	if(mpvAutoPrev >= 0) mpvAutoCancel();
}

function on_playback_new_track(metadb){
	eval_caption_title(metadb);
	try { mpvAutoSoon(); } catch (eMpv) {   }
	window.Repaint();
}
function eval_caption_title(metadb){
	if(metadb)
		caption_title = fb.TitleFormat(lxFillFormat(properties.tracktitle_format)).EvalWithMetadb(metadb).replace(/\r?\n/gm, ' ');
}
var lx_refresh_timer = 0;
function lxRefresh() {
	try { eval_caption_title(fb.GetNowPlaying()); } catch (e) { return; }
	if (lx_refresh_timer) return;
	lx_refresh_timer = setTimeout(function() {
		lx_refresh_timer = 0;
		window.Repaint();
	}, 100);
}
function on_playback_stop(reason) {
	switch(reason) {
	case 0:
	case 1:
		caption_title = caption_title_default;
		break;
	case 2:
		break;
	};
	if(reason !== 2) { try { mpvAutoLeave(); } catch (eMpv) {   } }
	window.Repaint();
}

function on_mouse_move(x,y,m){
	if(g_cursor.x==x && g_cursor.y==y) return;
	pseudoCaptionFollow(x, y);
	g_cursor.onMouse("move", x, y, m);
    g_searchbox.on_mouse("move", x, y);
	var groups = tbActiveBtnGroups();
	for (var i = 0; i < groups.length; i++) groups[i].on_mouse("move", x, y);
}

function on_mouse_leave() {
    g_searchbox.on_mouse("leave", 0, 0);
	var groups = tbAllBtnGroups();
	for (var i = 0; i < groups.length; i++) {
		if (groups[i]) groups[i].on_mouse("leave");
	}
	try { g_cursor.onMouse("leave"); } catch (eCursorLeave) {   }
}

var tbSkipNextUp = false;
function tbCancelButtonPress(){
	var groups = tbAllBtnGroups();
	for (var i = 0; i < groups.length; i++) {
		var g = groups[i];
		if (!g) continue;
		g.g_down = false;
		if (g.cur_btn) {
			if (g.cur_btn.state == ButtonStates.down || g.cur_btn.state == ButtonStates.hover)
				g.cur_btn.changeState(ButtonStates.normal);
			g.cur_btn = null;
		}
	}
	try { window.Repaint(); } catch (eCancelRepaint) {   }
}

function on_mouse_lbtn_down(x,y){
	tbSkipNextUp = false;
	g_searchbox.on_mouse("lbtn_down", x, y);
	var groups = tbActiveBtnGroups();
	for (var i = 0; i < groups.length; i++) groups[i].on_mouse("lbtn_down", x, y);
}

function on_mouse_lbtn_up(x,y){
	if (tbSkipNextUp) {
		tbSkipNextUp = false;
		tbCancelButtonPress();
		return;
	}
	g_searchbox.on_mouse("lbtn_up", x, y);
	var groups = tbActiveBtnGroups();
	for (var i = 0; i < groups.length; i++) groups[i].on_mouse("lbtn_up", x, y);
}
function on_mouse_lbtn_dblclk(x, y) {
	tbSkipNextUp = true;
}
function on_mouse_rbtn_down(x, y, mask) {
	g_searchbox.on_mouse("rbtn_down", x, y);
}
function on_mouse_wheel(step, stepstrait, delta){
	if(typeof(stepstrait) == "undefined" || typeof(delta) == "undefined") intern_step = step;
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
	}
}
function restartFoobar() {
    var launched = false;
    try {
        var root = String(fb.FoobarPath || '');
        if (root) {
            if (root.charAt(root.length - 1) !== '\\') root += '\\';
            var exe = root + 'foobar2000.exe';
            var cmd = 'cmd /c ping -n 3 127.0.0.1 >nul & start "" "' + exe + '"';
            new ActiveXObject('WScript.Shell').Run(cmd, 0, false);
            launched = true;
        }
    } catch (eRestart) {   }
    if (!launched) {
        try { fb.RunMainMenuCommand('File/Restart'); return; } catch (eRestart2) {   }
    }
    try { fb.Exit(); } catch (eExit) {   }
}
function on_mouse_rbtn_up(x, y){
        var _menu = window.CreatePopupMenu();
        var idx;

		_menu.AppendMenuItem(MF_STRING, 103, "设置...");

		if(layout_state.isEqual(0)) {
			_menu.AppendMenuItem(MF_STRING, 1, "本地音乐");
			_menu.AppendMenuItem(MF_STRING, 2, "播放列表");
			_menu.AppendMenuItem(MF_STRING, 3, "简介歌词");
			_menu.AppendMenuItem(MF_STRING, 4, "洛雪音源");
			_menu.AppendMenuItem(MF_STRING, 8, "可视效果");
			_menu.AppendMenuItem(MF_STRING, 9, "视频面板");
			_menu.AppendMenuItem(MF_STRING, 10, "主题设置");
			var _mpIdx = parseInt(main_panel_state.value);
			if(!isFinite(_mpIdx)) _mpIdx = 0;
			if(_mpIdx <= 3) _menu.CheckMenuRadioItem(1, 4, _mpIdx+1);
			else if(_mpIdx === 4) _menu.CheckMenuItem(8, true);
			else if(_mpIdx === 5) _menu.CheckMenuItem(9, true);
			else _menu.CheckMenuItem(10, true);
			_menu.AppendMenuItem(MF_STRING, 6, "迷你模式");
		} else {
			_menu.AppendMenuItem(MF_STRING, 7, "切换到标准播放器");
		}

		_menu.AppendMenuItem(MF_STRING, 104, "重启软件");
		if(utils.IsKeyPressed(VK_SHIFT)) {
			_menu.AppendMenuItem(MF_STRING, 100, "属性 ");
			_menu.AppendMenuItem(MF_STRING, 101, "配置...");
			_menu.AppendMenuItem(MF_STRING, 102, "重新加载");
		}
        idx = _menu.TrackPopupMenu(x,y);
        switch(true) {
            case (idx == 1):
				main_panel_state.setValue(0);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 2):
				main_panel_state.setValue(1);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 3):
				main_panel_state.setValue(2);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 4):
				main_panel_state.setValue(3);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 8):
				main_panel_state.setValue(4);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 9):
				main_panel_state.setValue(5);
				get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 10):
				openThemeSettingsPanel();
                break;
            case (idx == 5):
				g_uihacks.toggleFullscreen();
                break;
            case (idx == 6):
				toggleLayoutMode(1);get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 7):
				toggleLayoutMode(0);get_colors();g_searchbox.adapt_look_to_layout();
                break;
            case (idx == 100):
                window.ShowProperties();
                break;
            case (idx == 101):
                window.ShowConfigureV2();
                break;
            case (idx == 102):
                reloadPanelSafe();
                break;
			case (idx == 103):
				draw_settings_menu(x,y);
                break;
            case (idx == 104):
                restartFoobar();
                return true;
            default:
				return true;
        }
        try { fw_notify("ts_titlebar_refresh", 1); } catch (eTR1) {   }
        _menu = undefined;
        return true;
}
function draw_settings_menu(x,y){
        var _menu = window.CreatePopupMenu();
        var _menu_button = window.CreatePopupMenu();
        var idx;

		_menu.AppendMenuItem(MF_STRING, 1811, "标准两行标题栏");
		_menu.AppendMenuItem(MF_STRING, 1812, "常规紧凑标题栏");
		_menu.AppendMenuItem(MF_STRING, 1815, "折叠侧边栏模式");
		var tbMode = parseInt(compact_titlebar.getValue());
		if (isNaN(tbMode)) tbMode = 0;
		if (tbMode === 3) _menu.CheckMenuItem(1815, true);
		else _menu.CheckMenuRadioItem(1811, 1812, tbMode + 1811);

		var tbInfoGray = compact_titlebar.isActive() && layout_state.isEqual(0) && !railTitleMode();
		_menu.AppendMenuItem(tbInfoGray?MF_GRAYED:MF_STRING, 1800, "标题栏显示曲目信息");
		_menu.CheckMenuItem(1800, properties.tracktitle_ontop)
		_menu.AppendMenuItem(tbInfoGray?MF_GRAYED:MF_STRING, 1809, "标题栏曲目信息格式");
		_menu.AppendMenuItem(MF_STRING, 1805, "面板按钮文字大写");
		_menu.CheckMenuItem(1805, properties.toUpperCase)
		_menu.AppendMenuItem(MF_STRING, 1810, "迷你主菜单按钮");
		_menu.CheckMenuItem(1810, properties.mini_mainmenu_button)

		_menu.AppendMenuItem(compact_titlebar.isActive() ? MF_GRAYED : MF_STRING, 1801, "始终显示搜索框");
		_menu.CheckMenuItem(1801, properties.alwaysShowSearch)

		_menu.AppendMenuItem(MF_STRING, 1900, "启动时恢复面板状态");
		_menu.CheckMenuItem(1900, properties.Remember_previous_state)

		_menu_button.AppendMenuItem(MF_STRING, 1806, "右侧栏可见性");
		_menu_button.CheckMenuItem(1806, properties.showNowPlayingBtn);
		_menu_button.AppendMenuItem(MF_STRING, 1808, "面板布局");
		_menu_button.CheckMenuItem(1808, properties.showConfigLayoutBtn);		
		_menu_button.AppendMenuItem(MF_STRING, 1807, "右侧栏功能");
		_menu_button.CheckMenuItem(1807, properties.showRightSidebarBtn);
		_menu_button.AppendMenuItem(MF_STRING, 1803, "深浅色切换");
		_menu_button.CheckMenuItem(1803, properties.showLightswitchBtn);
		_menu_button.AppendMenuItem(MF_STRING, 1804, "全屏");
		_menu_button.CheckMenuItem(1804, properties.showFullscreenBtn);
		_menu_button.AppendMenuItem(MF_STRING, 1814, "主题设置");
		_menu_button.CheckMenuItem(1814, properties.showThemeSettingsBtn);
		_menu_button.AppendMenuItem(MF_STRING, 1816, "搜索按钮");
		_menu_button.CheckMenuItem(1816, properties.showSearchBtn);
		_menu_button.AppendTo(_menu,MF_STRING, "按钮...");

        idx = _menu.TrackPopupMenu(x,y);
        switch(true) {
			case (idx == 1800):
				properties.tracktitle_ontop = !properties.tracktitle_ontop;
				window.SetProperty("显示·曲目标题", properties.tracktitle_ontop);
				adapt_buttons_to_layout();
				window.Repaint();
				break;
			case (idx == 1801):
				properties.alwaysShowSearch = !properties.alwaysShowSearch;
				window.SetProperty("显示·始终显示搜索框", properties.alwaysShowSearch);
				g_searchbox.toggleVisibility(true);
				adapt_buttons_to_layout();
				window.Repaint();
				break;
			case (idx == 1803):
				if (properties.darklayout_follow_cui) break;
				properties.showLightswitchBtn = !properties.showLightswitchBtn;
				window.SetProperty("显示·显示深浅色切换按钮", properties.showLightswitchBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				 try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT) {   }
				break;
			case (idx == 1804):
				properties.showFullscreenBtn = !properties.showFullscreenBtn;
				window.SetProperty("显示·显示全屏按钮", properties.showFullscreenBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				 try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT) {   }
				break;
			case (idx == 1805):
				properties.toUpperCase = !properties.toUpperCase;
				window.SetProperty("显示·面板按钮文字大写", properties.toUpperCase);
				on_font_changed();
				main_panel_btns.toUpperCase(properties.toUpperCase);
				adapt_buttons_to_layout();
				window.Repaint();
				break;
			case (idx == 1806):
				properties.showNowPlayingBtn = !properties.showNowPlayingBtn;
				window.SetProperty("显示·显示正在播放按钮", properties.showNowPlayingBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				 try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT) {   }
				break;
			case (idx == 1814):
				properties.showThemeSettingsBtn = !properties.showThemeSettingsBtn;
				window.SetProperty("显示·显示主题设置按钮", properties.showThemeSettingsBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT2) {   }
				break;
			case (idx == 1816):
				properties.showSearchBtn = !properties.showSearchBtn;
				window.SetProperty("显示·搜索按钮", properties.showSearchBtn);
				adapt_buttons_to_layout();
				syncSearchBtn();
				g_searchbox.on_size();
				window.Repaint();
				try { fw_notify("ts_titlebar_refresh", 1); } catch (eHSB) {   }
				break;
			case (idx == 1807):
				properties.showRightSidebarBtn = !properties.showRightSidebarBtn;
				window.SetProperty("显示·显示右侧栏按钮", properties.showRightSidebarBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				 try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT) {   }
				break;
			case (idx == 1808):
				properties.showConfigLayoutBtn = !properties.showConfigLayoutBtn;
				window.SetProperty("显示·显示布局配置按钮", properties.showConfigLayoutBtn);
				adapt_buttons_to_layout();
				window.Repaint();
				 try { fw_notify("ts_titlebar_refresh", 1); } catch (eNRT) {   }
				break;				
			case (idx == 1809):
				try {
					new_caption_format = utils.InputBox(window.ID, "请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\n有关 foobar 标题格式化的信息，请参阅 http://tinyurl.com/lwhay6f", "自定义窗口标题", properties.tracktitle_format, true);
					if (!(new_caption_format == "" || typeof new_caption_format == 'undefined')) {
						properties.tracktitle_format = new_caption_format;
						window.SetProperty("显示·曲目标题格式", properties.tracktitle_format);
						eval_caption_title(fb.GetNowPlaying());
					}
				} catch (e) {
				}
				window.Repaint();
				break;
			case (idx == 1810):
				properties.mini_mainmenu_button = !properties.mini_mainmenu_button;
				window.SetProperty("显示·迷你主菜单按钮", properties.mini_mainmenu_button);
				adapt_buttons_to_layout();
				g_searchbox.on_size();
				window.Repaint();
				break;
			case (idx == 1811):
				btn_initialized = false;
				compact_titlebar.setValue(0);
				get_colors();
				adapt_buttons_to_layout();
				window.Repaint();
				window.SetTimeout(function () { try { SetPseudoCaption(); } catch (ePC) {   } }, 200);
				break;
			case (idx == 1812):
				btn_initialized = false;
				compact_titlebar.setValue(1);
				get_colors();
				adapt_buttons_to_layout();
				window.Repaint();
				window.SetTimeout(function () { try { SetPseudoCaption(); } catch (ePC) {   } }, 200);
				break;
			case (idx == 1815):
				if (railPanelQuery() === 0) {
					try {
						fb.ShowPopupMessage('这套布局里还没有 Sidebar 面板，暂时切不到「折叠侧边栏」形态。\n\n' +
							'做法：在 DUI 里加一个 JSplitter，Name 填 Sidebar，脚本照 profile\\Eole\\面板列表.txt ' +
							'里「左侧折叠侧边栏」那一段（theme_common.js → DefinePanel(\'Sidebar\') → pss_switch.js ' +
							'→ sidebar_rail.js），保存布局后再切这一档。', '折叠侧边栏');
					} catch (ePM) {   }
					break;
				}
				btn_initialized = false;
				compact_titlebar.setValue(3);
				get_colors();
				adapt_buttons_to_layout();
				window.Repaint();
				railAskState();
				window.SetTimeout(function () { try { SetPseudoCaption(); } catch (ePC) {   } }, 200);
				window.SetTimeout(function () { try { railAskState(); } catch (eRAS) {   } }, 600);
				break;
			case (idx == 1820):
				var _cs0 = chromeRead();
				_cs0.frame = !_cs0.frame;
				chromeApply(_cs0);
				window.Repaint();
				break;
			case (idx == 1821):
				var _cs1 = chromeRead();
				_cs1.menu = !_cs1.menu;
				chromeApply(_cs1);
				window.Repaint();
				break;
			case (idx == 1822):
				var _cs2 = chromeRead();
				_cs2.status = !_cs2.status;
				chromeApply(_cs2);
				window.Repaint();
				break;
			case (idx == 1823):
				var _cs23 = chromeRead();
				_cs23.frame = false;
				_cs23.menu = false;
				_cs23.status = false;
				chromeApply(_cs23);
				window.Repaint();
				break;
			case (idx == 1900):
				properties.Remember_previous_state = !properties.Remember_previous_state;
				window.SetProperty("启动时恢复面板状态(可视效果页除外)", properties.Remember_previous_state);
				window.Repaint();
				break;
            default:
				return true;
        }

        try { fw_notify("ts_titlebar_refresh", 1); } catch (eTR1) {   }
        _menu = undefined;
		_menu_button = undefined;
        return true;
}
function draw_layout_menu(x,y){
    var basemenu = window.CreatePopupMenu();
	library_menu = window.CreatePopupMenu();
	playlists_menu = window.CreatePopupMenu();
	bio_menu = window.CreatePopupMenu();
	visu_menu = window.CreatePopupMenu();
	minimode_menu = window.CreatePopupMenu();
	right_menu_trackdetails = window.CreatePopupMenu();

	nowplaying = window.CreatePopupMenu();
	var now_playing_state = getNowPlayingState();
	if(now_playing_state==1) nowplaying.AppendMenuItem(MF_STRING, 4027, "隐藏");
	else nowplaying.AppendMenuItem(MF_STRING, 4027, "显示、隐藏");

	right_menu_trackdetails.AppendMenuItem(MF_STRING, 202, "顶部");	
	right_menu_trackdetails.AppendMenuItem(MF_STRING, 203, "底部");			
	right_menu_trackdetails.AppendMenuItem(MF_STRING, 204, "隐藏");
	var track_infos_state = getTrackInfosState();
	if(track_infos_state==0) var checked = 204;
	else if(track_infos_state==1) var checked = 202;
	else if(track_infos_state==2) var checked = 203;
	right_menu_trackdetails.CheckMenuRadioItem(202, 204, checked);				
	right_menu_trackdetails.AppendTo(nowplaying,MF_STRING, "封面、属性");	
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4030, "增加宽度");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4031, "减小宽度");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4033, "自定义宽度...");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4032, "重置");

	if(main_panel_state.isEqual(0)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "媒体库布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧列表");
		left_menu = window.CreatePopupMenu();
		left_menu.AppendTo(basemenu,MF_STRING, "左侧菜单");
		if(libraryfilter_state.isActive()) left_menu.AppendMenuItem(MF_STRING, 4028, "隐藏");
		else left_menu.AppendMenuItem(MF_STRING, 4028, "显示");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4034, "增加宽度");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4035, "减小宽度");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4037, "自定义宽度...");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4036, "重置");
	} else if(main_panel_state.isEqual(1)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "播放列表布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");
		playlistpanel_menu = window.CreatePopupMenu();
		playlistpanel_menu.AppendTo(basemenu,MF_STRING, "左侧列表管理");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4038, "增加宽度");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4039, "减小宽度");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4041, "自定义宽度...");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4040, "重置");
		var FiltersMenu = window.CreatePopupMenu();
		if(filters_panel_state.value>0)
			FiltersMenu.AppendMenuItem(MF_STRING, 4990, "隐藏");
		else
			FiltersMenu.AppendMenuItem(MF_STRING, 4988, "显示");
		FiltersMenu.AppendMenuItem(MF_STRING, 4992, "增加高度");
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive()? MF_STRING : MF_GRAYED), 4991, "减小高度");
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4993, "启用第 1 个筛选器");
		FiltersMenu.CheckMenuItem(4993, (filter1_state.isActive()));
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4994, "启用第 2 个筛选器");
		FiltersMenu.CheckMenuItem(4994, (filter2_state.isActive()));
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4995, "启用第 3 个筛选器");
		FiltersMenu.CheckMenuItem(4995, (filter3_state.isActive()));
		FiltersMenu.AppendTo(basemenu, MF_STRING, "筛选器（分面）");
		if(!filters_panel_state.isMaximumValue()) basemenu.AppendMenuItem(MF_STRING, 4996, "隐藏底部播放列表");
		else basemenu.AppendMenuItem(MF_STRING, 4997, "显示底部播放列表");
	} else if(main_panel_state.isEqual(2)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "正在播放布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");

		if(!lyrics_state.isActive()){
			basemenu.AppendMenuItem(MF_STRING, 4999, "显示歌词");
		} else {
			var LyricsMenu = window.CreatePopupMenu();
			LyricsMenu.AppendMenuItem(MF_STRING, 5000, "隐藏");
			LyricsMenu.AppendMenuItem((!lyrics_state.isMaximumValue())?MF_STRING:MF_GRAYED, 4999, "增加宽度");
			LyricsMenu.AppendMenuItem(MF_STRING, 4998, "减小宽度");
			LyricsMenu.AppendTo(basemenu, MF_STRING, "歌词面板");
			LyricsMenu.AppendMenuItem(MF_STRING, 6000, "显示切换按钮");
			LyricsMenu.AppendMenuItem(MF_STRING, 6001, "隐藏切换按钮");			
		}
	} else if(main_panel_state.isEqual(3)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "洛雪音源布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(4)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "MilkDrop 布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(5)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "视频布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(6)){
		basemenu.AppendMenuItem(MF_GRAYED, 0, "主题设置布局");
		nowplaying.AppendTo(basemenu,MF_STRING, "右侧播放列表");
	}

    idx = basemenu.TrackPopupMenu(x, y, 0x0008);

    if (fw_handle_menu(idx)) return true;

    switch (true) {
	case (idx == 202):
		if(getNowPlayingState()==1) {
			toggleTrackInfosState(false,1,true);
		} else {
			toggleTrackInfosState(false,1,false);
			toggleNowPlayingState();
		}
		window.Repaint();
		break;
	case (idx == 203):
		if(getNowPlayingState()==1) {
			toggleTrackInfosState(false,2,true);
		} else {
			toggleTrackInfosState(false,2,false);
			toggleNowPlayingState();
		}			
		window.Repaint();
		break;	
	case (idx == 204):
		if(getNowPlayingState()==1) {
			toggleTrackInfosState(false,0,true);
		} else {
			toggleTrackInfosState(false,0,false);
		}				
		window.Repaint();
		break;			
   case (idx == 4000):
		properties.library_dark_theme=!properties.library_dark_theme;
		try { darkBroadcast('library', properties.library_dark_theme); } catch (eDB_library) {   }
		window.SetProperty("媒体库·深色主题", properties.library_dark_theme);
        window.Repaint();
        break;
   case (idx == 4001):
		properties.playlists_dark_theme=!properties.playlists_dark_theme;
		try { darkBroadcast('playlists', properties.playlists_dark_theme); } catch (eDB_playlists) {   }
		window.SetProperty("播放列表·深色主题", properties.playlists_dark_theme);
		runMainMenuCommand("View/ElPlaylist/Refresh");
        window.Repaint();
        break;
   case (idx == 4002):
		properties.bio_dark_theme=!properties.bio_dark_theme;
		try { darkBroadcast('bio', properties.bio_dark_theme); } catch (eDB_bio) {   }
		window.SetProperty("艺术家简介·深色主题", properties.bio_dark_theme);
        window.Repaint();
        break;
   case (idx == 4003):
		properties.visualization_dark_theme=!properties.visualization_dark_theme;
		try { darkBroadcast('visualization', properties.visualization_dark_theme); } catch (eDB_visualization) {   }
		window.SetProperty("可视效果·深色主题", properties.visualization_dark_theme);
        break;
	case (idx == 4012):
		tsFontStepGlobal(+1);
		on_font_changed();
		break;
	case (idx == 4013):
		tsFontStepGlobal(-1);
		on_font_changed();
		break;
	case (idx == 4014):
		tsFontStepGlobal(0);
		on_font_changed();
		break;
	case (idx == 4021):
		Lightswitch(true,true);
		break;
	case (idx == 4022):
		Lightswitch(true,false);
		break;
	case (idx == 4027):
		toggleNowPlayingState();
		break;
	case (idx == 4028):
		libraryfilter_state.toggleValue();
		build_buttons();
		window.Repaint();
		break;
	case (idx == 4030):
		rightplaylist_width.increment(10);
		break;
	case (idx == 4031):
		rightplaylist_width.decrement(10);
		break;
	case (idx == 4032):
		rightplaylist_width.setDefault();
		break;
	case (idx == 4033):
		rightplaylist_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 270 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义播放列表宽度");
		break;
	case (idx == 4034):
		libraryfilter_width.increment(10);
		break;
	case (idx == 4035):
		libraryfilter_width.decrement(10);
		break;
	case (idx == 4036):
		libraryfilter_width.setDefault();
		break;
	case (idx == 4037):
		libraryfilter_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 210 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
		break;
	case (idx == 4038):
		playlistpanel_width.increment(10);
		break;
	case (idx == 4039):
		playlistpanel_width.decrement(10);
		break;
	case (idx == 4040):
		playlistpanel_width.setDefault();
		break;
	case (idx == 4041):
		playlistpanel_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 180 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
		break;
    case (idx == 4988):
		if(properties.savedFilterState>=0 && !properties.displayToggleBtns) filters_panel_state.setValue(properties.savedFilterState);
		else filters_panel_state.setValue(1);
        break;
    case (idx == 4990):
		saveFilterState();
		filters_panel_state.setValue(0);
        break;
    case (idx == 4991):
		filters_panel_state.decrement(1);
        break;
    case (idx == 4992):
		filters_panel_state.increment(1);
        break;
    case (idx == 4993):
		if(!filter2_state.isActive() && !filter3_state.isActive()) filters_panel_state.setValue(0);
		else filter1_state.toggleValue();
        break;
    case (idx == 4994):
		if(!filter1_state.isActive() && !filter3_state.isActive()) filters_panel_state.setValue(0);
		else filter2_state.toggleValue();
        break;
    case (idx == 4995):
		if(!filter1_state.isActive() && !filter2_state.isActive()) filters_panel_state.setValue(0);
		else filter3_state.toggleValue();
        break;
    case (idx == 4996):
		saveFilterState();
		filters_panel_state.setValue(filters_panel_state.max_value);
        break;
    case (idx == 4997):
		if(properties.savedFilterState>=0) filters_panel_state.setValue(properties.savedFilterState);
		else filters_panel_state.setValue(1);
        break;
    case (idx == 4998):
		lyrics_state.decrement(1);
        break;
    case (idx == 4999):
		lyrics_state.increment(1);
        break;
    case (idx == 6000):
		fw_notify("show_lyrics_btns",true);
        break;		
    case (idx == 6001):
		fw_notify("show_lyrics_btns",false);
        break;			
    case (idx == 5000):
		lyrics_state.setValue(0);
        break;
    }

    try { fw_notify("ts_titlebar_refresh", 1); } catch (eTR2) {   }
    basemenu = undefined;
    contextman = undefined;
    menuman1 = undefined;
    menuman2 = undefined;
    menuman3 = undefined;
    menuman4 = undefined;
    menuman5 = undefined;
    menuman6 = undefined;
	minimode_menu = undefined;
	font_size = undefined;
	if(FiltersMenu) FiltersMenu = undefined;
	right_menu_trackdetails = undefined;
    library_menu = undefined;
    playlists_menu = undefined;
    bio_menu = undefined;
	return true;
}
function draw_main_menu(x,y){

    var basemenu = window.CreatePopupMenu();
    var contextman = fb.CreateContextMenuManager();

    contextman.InitNowPlaying();

    var child1 = window.CreatePopupMenu();
    var child2 = window.CreatePopupMenu();
    var child3 = window.CreatePopupMenu();
    var child4 = window.CreatePopupMenu();
    var child5 = window.CreatePopupMenu();
    var child6 = window.CreatePopupMenu();
    var child7 = window.CreatePopupMenu();

    var menuman1 = fb.CreateMainMenuManager();
    var menuman2 = fb.CreateMainMenuManager();
    var menuman3 = fb.CreateMainMenuManager();
    var menuman4 = fb.CreateMainMenuManager();
    var menuman5 = fb.CreateMainMenuManager();
    var menuman6 = fb.CreateMainMenuManager();

    child1.AppendTo(basemenu, MF_STRING, "文件");
    child2.AppendTo(basemenu, MF_STRING, "编辑");
    child3.AppendTo(basemenu, MF_STRING, "视图");
    child4.AppendTo(basemenu, MF_STRING, "播放");
    child5.AppendTo(basemenu, MF_STRING, "媒体库");
    child6.AppendTo(basemenu, MF_STRING, "帮助");
	if(fb.IsPlaying) child7.AppendTo(basemenu, MF_STRING, "正在播放");

	skin_settings_menu = window.CreatePopupMenu();
	fwGetMenu().AppendTo(skin_settings_menu, MF_STRING, "全屏壁纸");
	library_menu = window.CreatePopupMenu();
	playlists_menu = window.CreatePopupMenu();
	bio_menu = window.CreatePopupMenu();
	visu_menu = window.CreatePopupMenu();
	minimode_menu = window.CreatePopupMenu();

	nowplaying = window.CreatePopupMenu();
	var now_playing_state = getNowPlayingState();
	if(now_playing_state==1) nowplaying.AppendMenuItem(MF_STRING, 4027, "隐藏");
	else nowplaying.AppendMenuItem(MF_STRING, 4027, "显示");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4030, "增加宽度");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4031, "减小宽度");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4033, "自定义宽度...");
	nowplaying.AppendMenuItem((now_playing_state?MF_STRING:MF_GRAYED), 4032, "重置");

	if(layout_state.isEqual(1)){
		minimode_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
	} else if(main_panel_state.isEqual(0)){
		library_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(library_menu,MF_STRING, "右侧列表");
		left_menu = window.CreatePopupMenu();
		left_menu.AppendTo(library_menu,MF_STRING, "左侧菜单");
		if(libraryfilter_state.isActive()) left_menu.AppendMenuItem(MF_STRING, 4028, "隐藏");
		else left_menu.AppendMenuItem(MF_STRING, 4028, "显示");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4034, "增加宽度");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4035, "减小宽度");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4037, "自定义宽度...");
		left_menu.AppendMenuItem((libraryfilter_state.isActive()?MF_STRING:MF_GRAYED), 4036, "重置");
	} else if(main_panel_state.isEqual(1)){
		playlists_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(playlists_menu,MF_STRING, "右侧播放列表");
		playlistpanel_menu = window.CreatePopupMenu();
		playlistpanel_menu.AppendTo(playlists_menu,MF_STRING, "左侧列表管理");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4038, "增加宽度");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4039, "减小宽度");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4041, "自定义宽度...");
		playlistpanel_menu.AppendMenuItem(MF_STRING, 4040, "重置");
		var FiltersMenu = window.CreatePopupMenu();
		if(filters_panel_state.value>0)
			FiltersMenu.AppendMenuItem(MF_STRING, 4990, "隐藏");
		else
			FiltersMenu.AppendMenuItem(MF_STRING, 4988, "显示");
		FiltersMenu.AppendMenuItem(MF_STRING, 4992, "增加高度");
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive()? MF_STRING : MF_GRAYED), 4991, "减小高度");
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4993, "启用第 1 个筛选器");
		FiltersMenu.CheckMenuItem(4993, (filter1_state.isActive()));
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4994, "启用第 2 个筛选器");
		FiltersMenu.CheckMenuItem(4994, (filter2_state.isActive()));
		FiltersMenu.AppendMenuItem((filters_panel_state.isActive() ? MF_STRING : MF_GRAYED | MF_DISABLED), 4995, "启用第 3 个筛选器");
		FiltersMenu.CheckMenuItem(4995, (filter3_state.isActive()));
		FiltersMenu.AppendTo(playlists_menu, MF_STRING, "筛选器（分面）");
		if(!filters_panel_state.isMaximumValue()) playlists_menu.AppendMenuItem(MF_STRING, 4996, "隐藏底部播放列表");
		else playlists_menu.AppendMenuItem(MF_STRING, 4997, "显示底部播放列表");
	} else if(main_panel_state.isEqual(2)){
		bio_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");

		nowplaying.AppendTo(bio_menu,MF_STRING, "右侧播放列表");

		if(!lyrics_state.isActive()){
			bio_menu.AppendMenuItem(MF_STRING, 4999, "显示歌词");
		} else {
			var LyricsMenu = window.CreatePopupMenu();
			LyricsMenu.AppendMenuItem(MF_STRING, 5000, "隐藏");
			LyricsMenu.AppendMenuItem((!lyrics_state.isMaximumValue())?MF_STRING:MF_GRAYED, 4999, "增加宽度");
			LyricsMenu.AppendMenuItem(MF_STRING, 4998, "减小宽度");
			LyricsMenu.AppendTo(bio_menu, MF_STRING, "歌词面板");
		}

	} else if(main_panel_state.isEqual(3)){
		visu_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(visu_menu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(4)){
		visu_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(visu_menu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(5)){
		visu_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(visu_menu,MF_STRING, "右侧播放列表");
	} else if(main_panel_state.isEqual(6)){
		visu_menu.AppendTo(skin_settings_menu,MF_STRING, "面板布局");
		nowplaying.AppendTo(visu_menu,MF_STRING, "右侧播放列表");
	}

	font_size = window.CreatePopupMenu();
	font_size.AppendTo(skin_settings_menu,MF_STRING, "字体大小");

	var chrome_menu = window.CreatePopupMenu();
	var _cst = chromeRead();
	var _cok = chromeAvailable();
	chrome_menu.AppendMenuItem(_cok ? MF_STRING : (MF_STRING | MF_GRAYED), 4062, "隐藏边框标题栏");
	chrome_menu.CheckMenuItem(4062, !_cst.frame);
	chrome_menu.AppendMenuItem(_cok ? MF_STRING : (MF_STRING | MF_GRAYED), 4063, "隐藏原生菜单栏");
	chrome_menu.CheckMenuItem(4063, !_cst.menu);
	chrome_menu.AppendMenuItem(_cok ? MF_STRING : (MF_STRING | MF_GRAYED), 4064, "隐藏原生状态栏");
	chrome_menu.CheckMenuItem(4064, !_cst.status);
	chrome_menu.AppendMenuItem(_cok ? MF_STRING : (MF_STRING | MF_GRAYED), 4065, "隐藏以上全部栏");
	chrome_menu.AppendTo(skin_settings_menu, MF_STRING, "边框开关");
	font_size.AppendMenuItem(MF_STRING, 4012, "增大");
	font_size.AppendMenuItem(MF_STRING, 4013, "减小");
	font_size.AppendMenuItem(MF_STRING, 4014, "重置");
	font_size.AppendMenuItem(MF_DISABLED, 0, "提示1：按住CTRL+鼠标滚轮，调节全局所有面板字号规格。");
	font_size.AppendMenuItem(MF_DISABLED, 0, "提示2：按住SHIFT+鼠标滚轮，调节当前所在面板字体行间距。");

	skin_settings_menu.AppendMenuItem(MF_STRING, 4029, "封面内存占用");
	skin_settings_menu.AppendMenuItem(MF_STRING, 4026, "重置图像缓存");

	var ratingMenu = window.CreatePopupMenu();
	ratingMenu.AppendMenuItem(MF_STRING, 4047, "保存到文件标签");
	ratingMenu.AppendMenuItem(MF_STRING, 4048, "保存到统计信息");
		var checked_item = 0;
		if (globalProperties.use_ratings_file_tags)
			checked_item = 4047;
		else
			checked_item = 4048;
	ratingMenu.CheckMenuRadioItem(4047, 4048, checked_item);
	ratingMenu.AppendTo(skin_settings_menu, MF_STRING, "评级保存设置");

	var schedulerMenu = window.CreatePopupMenu();
	schedulerMenu.AppendMenuItem(MF_STRING, 3018, "不做任何操作");
	schedulerMenu.AppendMenuItem(MF_STRING, 3019, "播完当前后停止");
	schedulerMenu.AppendMenuItem(MF_STRING, 3020, "播完当前后休眠");
	schedulerMenu.AppendMenuItem(MF_STRING, 3021, "播完当前后关机");
	schedulerMenu.AppendMenuItem(MF_STRING, 3022, "播放列表结束后休眠");
	schedulerMenu.AppendMenuItem(MF_STRING, 3023, "播放列表结束后关机");
		checked_item=0;
		switch (true) {
			case (scheduler.hibernate_after_current):
				checked_item=3020
				break;
			case (scheduler.shutdown_after_current):
				checked_item=3021
				break;
			case (scheduler.hibernate_after_playlist):
				checked_item=3022
				break;
			case (scheduler.shutdown_after_playlist):
				checked_item=3023
				break;
			case (fb.StopAfterCurrent):
				checked_item=3019
				break;
			default:
				checked_item=3018
				break;
		}
	schedulerMenu.CheckMenuRadioItem(3018, 3023, checked_item);
	schedulerMenu.AppendTo(skin_settings_menu, MF_STRING, "电源计划设置");

	if(layout_state.isEqual(0)) {
		skin_settings_menu.AppendMenuItem(MF_STRING, 4010, "迷你模式");
		if(g_uihacks.getFullscreenState())
			skin_settings_menu.AppendMenuItem(MF_STRING, 4009, "退出全屏");
		else
			skin_settings_menu.AppendMenuItem(MF_STRING, 4009, "全屏");
	} else {
		skin_settings_menu.AppendMenuItem(MF_STRING, 4011, "标准播放器");
	}
	skin_settings_menu.AppendMenuItem(MF_GRAYED, 0, "Eole v"+globalProperties.theme_version);

	skin_settings_menu.AppendTo(basemenu, MF_STRING, "主题...");

    menuman1.Init("file");
    menuman2.Init("edit");
    menuman3.Init("View");
    menuman4.Init("playback");
    menuman5.Init("library");
    menuman6.Init("help");

    menuman1.BuildMenu(child1, 1001, 200);
    menuman2.BuildMenu(child2, 1201, 200);
    menuman3.BuildMenu(child3, 1401, 200);
    menuman4.BuildMenu(child4, 1601, 300);
    menuman5.BuildMenu(child5, 1901, 300);
    menuman6.BuildMenu(child6, 2201, 100);

    contextman.InitNowPlaying();
    contextman.BuildMenu(child7, 2301, -1);
    idx = 0;

    idx = basemenu.TrackPopupMenu(x, y);

    if (fw_handle_menu(idx)) return true;

    switch (true) {
    case(idx >= 1001 && idx < 1201):
        menuman1.ExecuteByID(idx - 1001);
        break;

    case (idx >= 1201 && idx < 1401):
        menuman2.ExecuteByID(idx - 1201);
        break;

    case (idx >= 1401 && idx < 1601):
        menuman3.ExecuteByID(idx - 1401);
        break;

    case (idx >= 1601 && idx < 1901):
        menuman4.ExecuteByID(idx - 1601);
        break;

    case (idx >= 1901 && idx < 2201):
        menuman5.ExecuteByID(idx - 1901);
        break;

    case (idx >= 2201 && idx < 2301):
        menuman6.ExecuteByID(idx - 2201);
        break;

    case (idx >= 2301 && idx < 3000):
        contextman.ExecuteByID(idx - 2301);
        break;
	case (idx == 3018):
		setScheduler(0);
		break;
	case (idx == 3019):
		setScheduler(1);
		break;
	case (idx == 3020):
		setScheduler(2);
		break;
	case (idx == 3021):
		setScheduler(3);
		break;
	case (idx == 3022):
		setScheduler(4);
		break;
	case (idx == 3023):
		setScheduler(5);
		break;
   case (idx == 4000):
		properties.library_dark_theme=!properties.library_dark_theme;
		try { darkBroadcast('library', properties.library_dark_theme); } catch (eDB_library) {   }
		window.SetProperty("媒体库·深色主题", properties.library_dark_theme);
        window.Repaint();
        break;
   case (idx == 4001):
		properties.playlists_dark_theme=!properties.playlists_dark_theme;
		try { darkBroadcast('playlists', properties.playlists_dark_theme); } catch (eDB_playlists) {   }
		window.SetProperty("播放列表·深色主题", properties.playlists_dark_theme);
		runMainMenuCommand("View/ElPlaylist/Refresh");
        window.Repaint();
        break;
   case (idx == 4002):
		properties.bio_dark_theme=!properties.bio_dark_theme;
		try { darkBroadcast('bio', properties.bio_dark_theme); } catch (eDB_bio) {   }
		window.SetProperty("艺术家简介·深色主题", properties.bio_dark_theme);
        window.Repaint();
        break;
   case (idx == 4003):
		properties.visualization_dark_theme=!properties.visualization_dark_theme;
		try { darkBroadcast('visualization', properties.visualization_dark_theme); } catch (eDB_visualization) {   }
		window.SetProperty("可视效果·深色主题", properties.visualization_dark_theme);
        break;
	case (idx == 4009):
		g_uihacks.toggleFullscreen();
		break;
	case (idx == 4010):
		toggleLayoutMode(1);get_colors();g_searchbox.adapt_look_to_layout();
		break;
	case (idx == 4011):
		toggleLayoutMode(0);get_colors();g_searchbox.adapt_look_to_layout();
		break;
	case (idx == 4012):
		tsFontStepGlobal(+1);
		on_font_changed();
		break;
	case (idx == 4013):
		tsFontStepGlobal(-1);
		on_font_changed();
		break;
	case (idx == 4014):
		tsFontStepGlobal(0);
		on_font_changed();
		break;
	case (idx == 4021):
		Lightswitch(true,true);
		break;
	case (idx == 4022):
		Lightswitch(true,false);
		break;
	case (idx == 4023):
		enableCoversAtStartupGlobally();
		break;
	case (idx == 4024):
		enableArtistImgAtStartupGlobally();
		break;
	case (idx == 4025):
		enableDiskCacheGlobally();
		break;
	case (idx == 4026):
		delete_full_cache();
		break;
	case (idx == 4062):
		var _cm2 = chromeRead();
		_cm2.frame = !_cm2.frame;
		chromeApply(_cm2);
		window.Repaint();
		break;
	case (idx == 4063):
		var _cm3 = chromeRead();
		_cm3.menu = !_cm3.menu;
		chromeApply(_cm3);
		window.Repaint();
		break;
	case (idx == 4064):
		var _cm4 = chromeRead();
		_cm4.status = !_cm4.status;
		chromeApply(_cm4);
		window.Repaint();
		break;
	case (idx == 4065):
		var _cm5 = chromeRead();
		_cm5.frame = false;
		_cm5.menu = false;
		_cm5.status = false;
		chromeApply(_cm5);
		window.Repaint();
		break;
	case (idx == 4029):
		chooseMemorySettings(" ", "<div class='titleBig'>封面与内存占用</div><div class='separator'></div><br/>为了根据您计算机的速度和音乐库的大小来调整内存占用，请在下方选择一个封面与内存设置。\n\n如果之后遇到性能问题或内存不足错误，可以降低设置。相反，如果一切运行正常，则可以调高设置。",'<br/>注意：Eole 使用封面缓存。封面缓存是一点一点建立的：当显示封面时，如果尚未存入缓存，就会加入缓存，因此首次显示任意封面时会稍慢，但第二次显示会快得多。<br/><br/>此缓存基于 %album artist% 与 %album% 标签。<br/><br/>更新已有封面后，必须在 foobar 中手动刷新：右键单击需要刷新的封面，会出现相应菜单项。<br/><br/>','MemoryDialog','您还可以在下方减小内存中封存的封面宽度。此数值越低，此皮肤的内存占用就越低。注意：如果降得太低，封面可能会显得模糊。<u>警告：更改此值将重置封面缓存。</u>');
		break;
	case (idx == 4027):
		toggleNowPlayingState();
		break;
	case (idx == 4028):
		libraryfilter_state.toggleValue();
		build_buttons();
		window.Repaint();
		break;
	case (idx == 4030):
		rightplaylist_width.increment(10);
		break;
	case (idx == 4031):
		rightplaylist_width.decrement(10);
		break;
	case (idx == 4032):
		rightplaylist_width.setDefault();
		break;
	case (idx == 4033):
		rightplaylist_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 270 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义播放列表宽度");
		break;
	case (idx == 4034):
		libraryfilter_width.increment(10);
		break;
	case (idx == 4035):
		libraryfilter_width.decrement(10);
		break;
	case (idx == 4036):
		libraryfilter_width.setDefault();
		break;
	case (idx == 4037):
		libraryfilter_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 210 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
		break;
	case (idx == 4038):
		playlistpanel_width.increment(10);
		break;
	case (idx == 4039):
		playlistpanel_width.decrement(10);
		break;
	case (idx == 4040):
		playlistpanel_width.setDefault();
		break;
	case (idx == 4041):
		playlistpanel_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 180 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
		break;
	case (idx == 4042):
		setMemoryUsageGlobally(0);
		break;
	case (idx == 4043):
		setMemoryUsageGlobally(1);
		break;
	case (idx == 4044):
		setMemoryUsageGlobally(2);
		break;
	case (idx == 4045):
		setMemoryUsageGlobally(3);
		break;
	case (idx == 4047):
		if (typeof ConfirmRatingFileMode === 'function' && !ConfirmRatingFileMode()) break;
		globalProperties.use_ratings_file_tags = true;
		WriteRatingMode(true);
		window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
		fw_notify("use_ratings_file_tags",globalProperties.use_ratings_file_tags);
		break;
	case (idx == 4048):
		globalProperties.use_ratings_file_tags = false;
		WriteRatingMode(false);
		window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
		fw_notify("use_ratings_file_tags",globalProperties.use_ratings_file_tags);
		break;
    case (idx == 4988):
		if(properties.savedFilterState>=0 && !properties.displayToggleBtns) filters_panel_state.setValue(properties.savedFilterState);
		else filters_panel_state.setValue(1);
        break;
    case (idx == 4990):
		saveFilterState();
		filters_panel_state.setValue(0);
        break;
    case (idx == 4991):
		filters_panel_state.decrement(1);
        break;
    case (idx == 4992):
		filters_panel_state.increment(1);
        break;
    case (idx == 4993):
		if(!filter2_state.isActive() && !filter3_state.isActive()) filters_panel_state.setValue(0);
		else filter1_state.toggleValue();
        break;
    case (idx == 4994):
		if(!filter1_state.isActive() && !filter3_state.isActive()) filters_panel_state.setValue(0);
		else filter2_state.toggleValue();
        break;
    case (idx == 4995):
		if(!filter1_state.isActive() && !filter2_state.isActive()) filters_panel_state.setValue(0);
		else filter3_state.toggleValue();
        break;
    case (idx == 4996):
		saveFilterState();
		filters_panel_state.setValue(filters_panel_state.max_value);
        break;
    case (idx == 4997):
		if(properties.savedFilterState>=0) filters_panel_state.setValue(properties.savedFilterState);
		else filters_panel_state.setValue(1);
        break;
    case (idx == 4998):
		lyrics_state.decrement(1);
        break;
    case (idx == 4999):
		lyrics_state.increment(1);
        break;
    case (idx == 5000):
		lyrics_state.setValue(0);
        break;
		case (idx == 5301):
		properties.darklayout_follow_cui = !properties.darklayout_follow_cui;
		window.SetProperty("显示·深色布局跟随CUI", properties.darklayout_follow_cui);
		try { if (typeof fw_setFollowDui === 'function') fw_setFollowDui(properties.darklayout_follow_cui); } catch (eFSet) {   }
		g_fwFollowSynced = false;
		g_fwFollowLast = -1;
		if (properties.darklayout_follow_cui) {
			fwFollowDuiSync(true);
		} else {
			try { if (typeof fw_clearThemeDark === 'function') fw_clearThemeDark(); } catch (eFC) {   }
			try { if (typeof fw_isDark === 'function') fw_isDark(true); } catch (eFD2) {   }
			get_colors();
			try { g_searchbox.adapt_look_to_layout(); } catch (eSG) {   }
			window.Repaint();
			try { fw_notify('fullscreenWallpaperRepaint', true); } catch (eFR) {   }
		}
		break;
    }

    try { fw_notify("ts_titlebar_refresh", 1); } catch (eTR2) {   }
    basemenu = undefined;
    contextman = undefined;
    menuman1 = undefined;
    menuman2 = undefined;
    menuman3 = undefined;
    menuman4 = undefined;
    menuman5 = undefined;
    menuman6 = undefined;
	minimode_menu = undefined;
	font_size = undefined;
	if(FiltersMenu) FiltersMenu = undefined;
    library_menu = undefined;
    playlists_menu = undefined;
    bio_menu = undefined;
	return true;
}
function on_font_changed() {
	get_font();
	themeRebuildImages();
	g_searchbox.onFontChanged();
	for (var k in buttons) { if (buttons[k]) buttons[k].calculate_size = true; }
	adapt_buttons_to_layout();
	window.Repaint();
};
function on_always_on_top_changed(state) {
	try {
		if(!buttons || !buttons.Pin) return;
		tb_set_pin_glyph();
		window.Repaint();
	} catch (eAOT) {   }
}
function on_metadb_changed(metadbs, fromhook) {
	if(fromhook) return;
	try{
		var nowplaying_rawpath = fb.GetNowPlaying().RawPath;
		for(var i=0; i < metadbs.Count; i++) {
			if(fb.IsPlaying && metadbs[i].RawPath==nowplaying_rawpath) {
				eval_caption_title(fb.GetNowPlaying());
				window.Repaint();
				return;
			}
		}
	} catch (e) {   }
}
function on_key_up(vkey) {
	g_searchbox.on_key("up", vkey);
}
function on_char(code) {
	g_searchbox.on_char(code);

}
function on_key_down(vkey) {
	g_searchbox.on_key("down", vkey);
	switch (vkey) {
	case VK_ESCAPE:
		if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
		break;
	};
}
function on_focus(is_focused) {
	if(!is_focused && g_searchbox.inputbox.text.length > 3){
		g_searchHistory.add(g_searchbox.inputbox.text);
		g_searchHistory.writeSearchHistoryIni();
	}
	g_searchbox.on_focus(is_focused)
}
function darkApply(area, val) {
	var v = val ? 1 : 0;
	var did = false;
	if (area === 'minimode' || area === 'all') {
		try { properties.minimode_dark_theme = val; window.SetProperty("迷你模式·深色主题", val); darkmini_state.setValue(v); } catch (eD1) {   }
		did = true;
	}
	if (area === 'library' || area === 'all') {
		try { properties.library_dark_theme = val; window.SetProperty("媒体库·深色主题", val); darklib_state.setValue(v); } catch (eD2) {   }
		did = true;
	}
	if (area === 'playlists' || area === 'all') {
		try { properties.playlists_dark_theme = val; window.SetProperty("播放列表·深色主题", val); darkplaylist_state.setValue(v); } catch (eD3) {   }
		did = true;
	}
	if (area === 'bio' || area === 'all') {
		try { properties.bio_dark_theme = val; window.SetProperty("艺术家简介·深色主题", val); darkbio_state.setValue(v); } catch (eD4) {   }
		did = true;
	}
	if (area === 'visualization' || area === 'all') {
		try { properties.visualization_dark_theme = val; window.SetProperty("可视效果·深色主题", val); darklxbox_state.setValue(v); } catch (eD5) {   }
		did = true;
	}
	if (!did) return;
	try { get_colors(); } catch (eD6) {   }
	try { g_searchbox.adapt_look_to_layout(); } catch (eD7) {   }
	try { window.Repaint(); } catch (eD8) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'immersed_lyrics_state') {
		g_immersed_lyrics_active = (info === true || String(info) === '1' || Number(info) === 1);
		try { SetPseudoCaption(); } catch (ePCims) {   }
		if (!g_immersed_lyrics_active) window.SetTimeout(function () { try { SetPseudoCaption(); } catch (ePCims2) {   } }, 120);
		return;
	}
	if (name === 'eole_mini_width') { try { var _ml = Math.round(Number(info && info[0]) || 0), _mp = Math.round(Number(info && info[1]) || 0); if (_ml > 0 && _mp > 0) { properties.miniMode_savedwidth = _mp; window.SetProperty('迷你模式·保存宽度', _mp); if (layout_state.isEqual(1)) { try { setFoobarWindowWidth(_mp); } catch (eMWa) {   } } } } catch (eMWb) {   } return; }
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		try {
			if (name === 'interface_scaling_mode') {
				try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScT0) {   }
				btn_initialized = false;
				get_colors();
				on_font_changed();
				window.SetTimeout(function () { try { SetPseudoCaption(); } catch (eSynPC) {   } }, 200);
				return;
			}
			if (name === 'compacttitlebar' || name === 'layout_state')
				btn_initialized = false;
			get_colors();
			adapt_buttons_to_layout();
			window.Repaint();
			window.SetTimeout(function () { try { SetPseudoCaption(); } catch (eSynPC) {   } }, 200);
		} catch (eSyncTB) {   }
	}
	if (lxNotify(name, info)) return;
	if (name === 'rail_panel_answer') {
		g_railPanelState = (info === true || String(info) === '1' || Number(info) === 1) ? 1 : 0;
		return;
	}
	if (name === 'rail_answer') {
		var railOn = (info === true || String(info) === '1' || Number(info) === 1);
		var railAnswerNow = railOn ? 1 : 0;
		var railAnswerChanged = (railAnswerNow !== g_railAnswer);
		g_railAnswer = railAnswerNow;
		if (railOn !== g_railMode || railAnswerChanged) {
			g_railMode = railOn;
			btn_initialized = false;
			if (railOn) { try { railFirstInit(); } catch (eRF) {   } }
			try { get_colors(); } catch (eRG) {   }
			try { adapt_buttons_to_layout(); } catch (eRAd) {   }
			try { SetPseudoCaption(); } catch (eRC) {   }
			window.Repaint();
		}
		return;
	}
	if (name === "ts_exit_theme_settings") {
		try { exitThemeSettingsPanel(); } catch (eXTS) {   }
		return;
	}
    switch(name) {
		case "fw_theme_request": {
			var dReq = false;
			try {
				if (properties.darklayout_follow_cui) {
					dReq = fwFollowDuiTarget();
				} else {
					var vReq = Number(window.GetProperty(fwWallPropName(), -1));
					dReq = (vReq === 0 || vReq === 1) ? (vReq === 1) : fwWallBgDark();
				}
			} catch (eReq) { dReq = !!properties.darklayout; }
			fw_notify("eole_theme_dark", "wall|" + (dReq ? "1" : "0"));
			break;
		}
		case "use_ratings_file_tags":
			globalProperties.use_ratings_file_tags = info;
			window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
			reloadPanelSafe();
		break;
		case "ts_info_get":
			try { fw_notify("ts_info_state", getTrackInfosState()); } catch (eTIG) {   }
		break;
		case "ts_titlebar_get":			 
			try {
				fw_notify("ts_titlebar_state", {
					titleinfo: properties.tracktitle_ontop ? 1 : 0,
					uppercase: properties.toUpperCase ? 1 : 0,
					minimenu: properties.mini_mainmenu_button ? 1 : 0,
					search: properties.alwaysShowSearch ? 1 : 0,
					remember: properties.Remember_previous_state ? 1 : 0,
					btn_nowplaying: properties.showNowPlayingBtn ? 1 : 0,
					btn_configlayout: properties.showConfigLayoutBtn ? 1 : 0,
					btn_rightsidebar: properties.showRightSidebarBtn ? 1 : 0,
					btn_lightswitch: properties.showLightswitchBtn ? 1 : 0,
					btn_fullscreen: properties.showFullscreenBtn ? 1 : 0,
					btn_themesettings: properties.showThemeSettingsBtn ? 1 : 0,
					btn_search: properties.showSearchBtn ? 1 : 0,
					duifollow: properties.darklayout_follow_cui ? 1 : 0
				});
			} catch (eTBG) {   }
		break;
		case "ts_titlebar":
			try {
				var tbKey = (info && info.key) ? String(info.key) : "";
				var tbVal = info ? info.value : 0;
				var tbFlush = function () {
					adapt_buttons_to_layout();
					window.Repaint();
				};
				if (tbKey === "titleinfo") {
					properties.tracktitle_ontop = !!tbVal;
					window.SetProperty("显示·曲目标题", properties.tracktitle_ontop);
					tbFlush();
				} else if (tbKey === "uppercase") {
					properties.toUpperCase = !!tbVal;
					window.SetProperty("显示·面板按钮文字大写", properties.toUpperCase);
					on_font_changed();
					main_panel_btns.toUpperCase(properties.toUpperCase);
					tbFlush();
				} else if (tbKey === "minimenu") {
					properties.mini_mainmenu_button = !!tbVal;
					window.SetProperty("显示·迷你主菜单按钮", properties.mini_mainmenu_button);
					adapt_buttons_to_layout();
					g_searchbox.on_size();
					window.Repaint();
				} else if (tbKey === "search") {
					properties.alwaysShowSearch = !!tbVal;
					window.SetProperty("显示·始终显示搜索框", properties.alwaysShowSearch);
					g_searchbox.toggleVisibility(true);
					tbFlush();
				} else if (tbKey === "remember") {
					properties.Remember_previous_state = !!tbVal;
					window.SetProperty("启动时恢复面板状态(可视效果页除外)", properties.Remember_previous_state);
					window.Repaint();
				} else if (tbKey === "btn_nowplaying") {
					properties.showNowPlayingBtn = !!tbVal;
					window.SetProperty("显示·显示正在播放按钮", properties.showNowPlayingBtn);
					tbFlush();
				} else if (tbKey === "btn_configlayout") {
					properties.showConfigLayoutBtn = !!tbVal;
					window.SetProperty("显示·显示布局配置按钮", properties.showConfigLayoutBtn);
					tbFlush();
				} else if (tbKey === "btn_rightsidebar") {
					properties.showRightSidebarBtn = !!tbVal;
					window.SetProperty("显示·显示右侧栏按钮", properties.showRightSidebarBtn);
					tbFlush();
				} else if (tbKey === "btn_lightswitch") {
					properties.showLightswitchBtn = !!tbVal;
					window.SetProperty("显示·显示深浅色切换按钮", properties.showLightswitchBtn);
					tbFlush();
				} else if (tbKey === "btn_fullscreen") {
					properties.showFullscreenBtn = !!tbVal;
					window.SetProperty("显示·显示全屏按钮", properties.showFullscreenBtn);
					tbFlush();
				} else if (tbKey === "btn_themesettings") {
					properties.showThemeSettingsBtn = !!tbVal;
					window.SetProperty("显示·显示主题设置按钮", properties.showThemeSettingsBtn);
					tbFlush();
				} else if (tbKey === "btn_search") {
					properties.showSearchBtn = !!tbVal;
					window.SetProperty("显示·搜索按钮", properties.showSearchBtn);
					syncSearchBtn();
					tbFlush();
				} else if (tbKey === "duifollow") {
					properties.darklayout_follow_cui = !!tbVal;
					window.SetProperty("显示·深色布局跟随CUI", properties.darklayout_follow_cui);
					on_colours_changed();
				} else if (tbKey === "mainmode") {
					var mm = parseInt(tbVal, 10);
					if (mm >= 0 && mm <= 6) {
						if (mm === 6 && layout_state.isEqual(1)) {
							toggleLayoutMode(0);
							window.SetTimeout(function () {
								try { main_panel_state.setValue(6); get_colors(); g_searchbox.adapt_look_to_layout(); } catch (eMM) {   }
							}, 200);
						} else {
							main_panel_state.setValue(mm);
							get_colors(); g_searchbox.adapt_look_to_layout();
						}
					}
				} else if (tbKey === "compacttitlebar") {
					var cm = parseInt(tbVal, 10);
					if (isNaN(cm) || cm < 0 || cm > 3) cm = 0;
					if (cm === 2) cm = 1;
					if (cm === 3 && railPanelQuery() === 0) {
						try {
							fb.ShowPopupMessage('这套布局里还没有 Sidebar 面板，切不到「折叠侧边栏」形态。\n\n' +
								'做法：在 DUI 里加一个 JSplitter，Name 填 Sidebar，脚本照 profile\\Eole\\面板列表.txt ' +
								'里「左侧折叠侧边栏」那一段，保存布局后再切这一档。', '折叠侧边栏');
						} catch (ePMc) {   }
						cm = parseInt(compact_titlebar.getValue(), 10);
						if (isNaN(cm) || cm < 0 || cm > 2) cm = 0;
						try { compact_titlebar.setValue(cm); } catch (eCMb) {   }
					}
					btn_initialized = false;
					try { compact_titlebar.value = cm; } catch (eCMv) {   }
					get_colors();
					adapt_buttons_to_layout();
					window.Repaint();
					if (cm === 3) railAskState();
					window.SetTimeout(function () { try { SetPseudoCaption(); } catch (ePCx) {   } }, 200);
				} else if (tbKey === "titleformat") {
					try {
						var newfmt = utils.InputBox(window.ID,
							"请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\n有关 foobar 标题格式化的信息，请参阅 http://tinyurl.com/lwhay6f",
							"自定义窗口标题", properties.tracktitle_format, true);
						if (!(newfmt === "" || typeof newfmt === 'undefined' || newfmt === null)) {
							properties.tracktitle_format = newfmt;
							window.SetProperty("显示·曲目标题格式", properties.tracktitle_format);
							eval_caption_title(fb.GetNowPlaying());
						}
					} catch (eTF) {   }
					window.Repaint();
				}
				try { fw_notify("ts_titlebar_refresh", 1); } catch (eTBR) {   }
			} catch (eTBS) {   }
		break;
		case "toggleLayoutMode":
			toggleLayoutMode();get_colors();g_searchbox.adapt_look_to_layout();
		break;
		case "MemSolicitation":
			applyMemoryParametersLocally(info);
		break;
		case "thumbnailWidthMax":
			globalProperties.thumbnailWidthMax = Number(info);
			window.SetProperty("全局·缩略图最大宽度", globalProperties.thumbnailWidthMax);
		break;
		case "coverCacheWidthMax":
			globalProperties.coverCacheWidthMax = Number(info);
			window.SetProperty("全局·封面缓存最大宽度", globalProperties.coverCacheWidthMax);
		break;
		case "history_previous":
			g_searchbox.clearInputbox(false);
			window.Repaint();
		break;
		case "libraryfilter_width":
			libraryfilter_width.value=info;
		break;
		case "rightplaylist_width":
			rightplaylist_width.value = info;
			break;
		case "playlistpanel_width":
			playlistpanel_width.value = info;
			break;
		case "nowplayinglib_state":
			nowplayinglib_state.value=info;
			build_buttons();
			window.Repaint();
		break;
		case "nowplayingplaylist_state":
			nowplayingplaylist_state.value=info;
			build_buttons();
			window.Repaint();
		break;
		case "nowplayingbio_state":
			nowplayingbio_state.value=info;
			build_buttons();
			window.Repaint();
		break;
		case "nowplayinglxbox_state":
			nowplayinglxbox_state.value=info;
			build_buttons();
			window.Repaint();
		break;
		case "lyrics_state":
			lyrics_state.value = info;
		break;
		case "fw_values": try { fw_adopt(info); } catch (eFV) {   } break;
		case "fullscreenWallpaper":
			fw_setOn(info);
			try { get_colors(); } catch (eGC) {   }
		break;
		case "fullscreenWallpaperRepaint":
			try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
		break;
		case "WSH_panels_reload":
			reloadPanelSafe();
		break;
		case "mini_controlbar":
			mini_controlbar.value = info;
		break;
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement),
			on_font_changed();
			window.Repaint();
		break;
		case "bio_stick_to_dark_theme":
			properties.bio_stick2darklayout=info;
			window.SetProperty("艺术家简介·跟随深色布局", properties.bio_stick2darklayout);
			darkbiostick_state.setValue((properties.bio_stick2darklayout)?1:0);
			window.Repaint();
		break;
		case "libraryfilter_state":
			libraryfilter_state.value=info;
		break;
		case "layout_state":
			layout_state.value = info;
			g_searchbox.adapt_look_to_layout();
			get_colors()
			window.Repaint();
		break;
		case "filters_panel_state":
			filters_panel_state.value=info;
			window.Repaint();
		break;
		case "save_filter_state":
			properties.savedFilterState = info;
			window.SetProperty("属性·已保存的筛选状态", properties.savedFilterState);
		break;
		case "filter1_state":
			filter1_state.value=info;
		break;
		case "filter2_state":
			filter2_state.value=info;
		break;
		case "filter3_state":
			filter3_state.value=info;
		break;
		case"DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
		break;
		case"DeleteCacheState":
			globalProperties.deleteDiskCache = !!info;
			window.SetProperty("封面·下次启动时删除缓存", globalProperties.deleteDiskCache);
		break;
		case"LoadAllCoversState":
			globalProperties.load_covers_at_startup = info;
			window.SetProperty("封面·启动时全部加载", globalProperties.load_covers_at_startup);
		break;
		case"LoadAllArtistImgState":
			globalProperties.load_artist_img_at_startup = info;
			window.SetProperty("艺术家图片·启动时全部加载", globalProperties.load_artist_img_at_startup);
		break;
		case "pmanager_height":
			if(!g_uihacks.getFullscreenState() && g_uihacks.getMainWindowState()==0){
				properties.fullMode_pmanagerheight=info;
				window.SetProperty("完整模式·播放列表管理器保存高度", properties.fullMode_pmanagerheight);
			}
		break;
		case "schedulerState":
			setScheduler(info,true);
		break;
		case "playlist_height":
			if(!g_uihacks.getFullscreenState() && g_uihacks.getMainWindowState()==0){
				properties.miniMode_playlistheight=info;
				window.SetProperty("迷你模式·播放列表保存高度", properties.miniMode_playlistheight);
			}
		break;
		case "main_panel_state":
			main_panel_state.value = info;
			if(mpvAutoPrev >= 0 && Number(info) !== 5) mpvAutoCancel();
			get_colors()
			window.Repaint();
		break;
		case "milkdrop_fullscreen":
			mdFullscreenHere = (info === true || Number(info) === 1);
			if(mdFullscreenHere) mpvAutoCancel(); else mpvAutoSoon();
		break;
		case "giveMeGenreList":
			if(!g_genre_cache.isEmpty()){
				fw_notify("hereIsGenreList",JSON_stringify(g_genre_cache));
			}
		break;
	}
}

oSearch = function() {
	this.w = 0;
	this.h = 0;
	this.x = 0;
	this.y = 0;
	this.isHover = false;
	this.hide = false;
	this.images = {
        magnify: null,
        resetIcon_off: null,
        resetIcon_ov: null
	};
	this.repaint = function() {window.Repaint()}
    this.getImages = function() {
		var gb;
        var button_size = 18;
		this.images.search_icon = { glyph: 0xE721, size: 14, Width: 27, Height: 25 };
		this.search_bt = new button(this.images.search_icon, this.images.search_icon, this.images.search_icon,"search_bt","搜索整个媒体库");

		this.images.search_history_icon = { glyph: 0xE70D, size: 12, Width: 24, Height: 20 };
		this.images.search_history_hover_icon = { glyph: 0xE70D, size: 12, Width: 24, Height: 20 };
		this.search_history_bt = new button(this.images.search_history_icon, this.images.search_history_hover_icon, this.images.search_history_hover_icon,"search_history_bt","搜索历史");

        this.images.resetIcon_off = gdi.CreateImage(button_size, button_size);
        gb = this.images.resetIcon_off.GetGraphics();
            gb.SetSmoothingMode(2);
			var resetIcon_off_size=5;
            gb.DrawLine(resetIcon_off_size, resetIcon_off_size, button_size-resetIcon_off_size, button_size-resetIcon_off_size, 1.0, colors.search_reset_icon);
            gb.DrawLine(resetIcon_off_size, button_size-resetIcon_off_size, button_size-resetIcon_off_size, resetIcon_off_size, 1.0, colors.search_reset_icon);
            gb.SetSmoothingMode(0);
        this.images.resetIcon_off.ReleaseGraphics(gb);

        this.images.resetIcon_ov = gdi.CreateImage(button_size, button_size);
        gb = this.images.resetIcon_ov.GetGraphics();
            gb.SetSmoothingMode(2);
			var resetIcon_ov_size=3;
            gb.DrawLine(resetIcon_ov_size, resetIcon_ov_size, button_size-resetIcon_ov_size, button_size-resetIcon_ov_size, 1.0, colors.search_reset_icon);
            gb.DrawLine(resetIcon_ov_size, button_size-resetIcon_ov_size, button_size-resetIcon_ov_size, resetIcon_ov_size, 1.0, colors.search_reset_icon);
            gb.SetSmoothingMode(0);
        this.images.resetIcon_ov.ReleaseGraphics(gb);

        this.images.resetIcon_dn = gdi.CreateImage(button_size, button_size);
        gb = this.images.resetIcon_dn.GetGraphics();
            gb.SetSmoothingMode(2);
			var resetIcon_dn_size=5;
            gb.DrawLine(resetIcon_dn_size, resetIcon_dn_size, button_size-resetIcon_dn_size, button_size-resetIcon_dn_size, 1.0, RGB(255,50,50));
            gb.DrawLine(resetIcon_dn_size, button_size-resetIcon_dn_size, button_size-resetIcon_dn_size, resetIcon_dn_size, 1.0, RGB(255,50,50));
            gb.SetSmoothingMode(0);
        this.images.resetIcon_dn.ReleaseGraphics(gb);

        this.reset_bt = new button(this.images.resetIcon_off, this.images.resetIcon_ov, this.images.resetIcon_dn,"reset_bt","重置搜索");
	};
	this.getImages();
    this.reset_colors = function() {
        this.inputbox.textcolor = colors.normal_txt;
        this.inputbox.backselectioncolor = colors.selected_bg;
		this.getImages();
    };

    this.setSize = function(w, h, font_size) {
		this.w = w;
		this.h = h;
        this.inputbox.setSize(w-this.images.search_history_icon.Width*4.5, h-cSearchBox.paddingTop-cSearchBox.paddingBottom, font_size);
    };
	this.on_size = function() {
		if(layout_state.isEqual(0) && compact_titlebar.isActive()){
			var btns_width = ((properties.showLightswitchBtn)?buttons.Lightswitch.w:0) + ((properties.showConfigLayoutBtn)?buttons.ConfigLayout.w:0) + ((properties.showThemeSettingsBtn)?buttons.ThemeSettings.w:0) + ((properties.showRightSidebarBtn)?buttons.RightSidebar.w:0) + ((properties.showFullscreenBtn)?buttons.Fullscreen.w:0) + ((properties.showNowPlayingBtn)?buttons.NowPlaying.w:0);
			this.setSize(ww - window_btns.getWidth() - buttons.Settings.w - 10 - btns_width, wh-cSearchBox.marginTop-cSearchBox.marginBottom, g_fsize);
		} else if(layout_state.isEqual(0)){
			this.setSize(cSearchBox.width, wh-cSearchBox.marginTop-cSearchBox.marginBottom, g_fsize);
		} else {
			this.setSize(ww-cSearchBox.marginRight-cSearchBox.marginLeft, wh-cSearchBox.marginTop-cSearchBox.marginBottom, g_fsize);
		}
	}
	this.onFontChanged = function() {
		this.inputbox.onFontChanged();
		this.on_size();
	}
	this.toggleVisibility = function(new_state) {
		if(typeof new_state !== 'undefined') this.hide = !new_state;
		else this.hide = !this.hide;
		if(this.hide) {
			if(!properties.alwaysShowSearch) g_cursor.setCursor(IDC_ARROW,1);
			this.clearInputbox(true);
		}
		syncSearchBtn();
		if(compact_titlebar.isActive())	g_panel.on_size_changed();
		set_main_btns_visibility();
		try { searchDlgCodeSync(); } catch (eSDT) {   }
		g_searchbox.repaint();
	}
    this.adapt_look_to_layout = function() {
		this.reset_colors();
		if(layout_state.isEqual(1)){
			for (var c in cSearchBoxMini)
				if(cSearchBoxMini.hasOwnProperty(c))
					cSearchBox[c] = cSearchBoxMini[c]
		} else {
			switch(true){
				case (compact_titlebar.isActive()):
					for (var c in cSearchBoxCompact)
						if(cSearchBoxCompact.hasOwnProperty(c))
							cSearchBox[c] = cSearchBoxCompact[c];
					if(tbWideTitleMode())
							cSearchBox.marginRight = cSearchBoxCompact.marginRightBig;
					else
							cSearchBox.marginRight = cSearchBoxCompact.marginRightSmall;
						try {
							var winW = window_btns.getWidth(true);
							if(winW > 0) cSearchBox.marginRight = winW + 10;
						} catch (eCBW) {   }						
				break;
				case (main_panel_state.isEqual(0) && properties.library_dark_theme):
				case (main_panel_state.isEqual(1) && properties.playlists_dark_theme):
				case (main_panel_state.isEqual(2) && properties.bio_dark_theme):
				case (main_panel_state.isEqual(3) && properties.visualization_dark_theme):
				case (main_panel_state.isEqual(4) && properties.visualization_dark_theme):
				case (main_panel_state.isEqual(5) && properties.visualization_dark_theme):
				case (main_panel_state.isEqual(6) && properties.visualization_dark_theme):
					for (var c in cSearchBoxMainDark)
						if(cSearchBoxMainDark.hasOwnProperty(c))
							cSearchBox[c] = cSearchBoxMainDark[c]
				break;
				default:
					for (var c in cSearchBoxMainLight)
						if(cSearchBoxMainLight.hasOwnProperty(c))
							cSearchBox[c] = cSearchBoxMainLight[c]
				break;
			}
		}
		this.on_size();
	}
    this.clearInputbox = function(reset_filters) {
        if(this.inputbox.text.length > 0) {
			this.inputbox.text = "";
			this.inputbox.offset = 0;
			this.reset_bt.state=ButtonStates.normal;
			if(reset_filters) fw_notify("reset_filters",0);
        };
    };

	this.draw = function(gr, x, y) {
		this.x = x;
		this.y = y;
		if(this.hide) return;

		this.search_history_bt.draw(gr, this.x+this.w-Math.round(cSearchBox.paddingRight/2 + this.images.search_history_icon.Width/2), this.y+Math.round(this.h/2 - this.images.search_history_icon.Height/2)-2, 255);

        if(this.inputbox.text.length > 0 || (!(properties.alwaysShowSearch && !compact_titlebar.isActive()) && layout_state.isEqual(0))) {
            this.reset_bt.draw(gr, this.x+cSearchBox.paddingLeft-this.images.search_icon.Width-4, this.y+Math.floor((this.h-cSearchBox.paddingBottom)/2-this.reset_bt.img[0].Height/2)+2 + (compact_titlebar.isActive()?1:0), 255);
        } else {
			this.search_bt.draw(gr, this.x+cSearchBox.paddingLeft-this.images.search_icon.Width-4, this.y+Math.floor((this.h-cSearchBox.paddingBottom)/2-this.images.search_icon.Height/2)+2, 255);
        };

		this.inputbox.draw(gr, this.x+cSearchBox.paddingLeft, this.y+cSearchBox.paddingTop, 0, 0);
		if(layout_state.isEqual(0)){
			var grad_width = 10;
			var grad_hadd = 2;
			gr.FillSolidRect(this.x+this.w-1, this.y+1+grad_width-grad_hadd, 1, this.h-2-grad_width+grad_hadd, colors.search_line);
			gr.FillGradRect(this.x+this.w-1, this.y+1-grad_hadd, 1, grad_width, 90, colors.normal_bg, colors.search_line, 1.0);
		}
    };
	this.resetSearch = function() {
		if(fb.IsPlaying && this.inputbox.text.length > 0) showNowPlaying();
		this.clearInputbox(true);
		if(!(properties.alwaysShowSearch && !compact_titlebar.isActive()) && layout_state.isEqual(0)) g_searchbox.toggleVisibility(false);
		g_searchbox.repaint();
	}
    this.on_mouse = function(event, x, y, delta) {
        switch(event) {
            case "lbtn_down":
				if(this.isHover){
					var reset_btn_state = this.reset_bt.checkstate("down", x, y);
					var search_btn_state = this.search_bt.checkstate("down", x, y);
					var search_history_btn_state = this.search_history_bt.checkstate("down", x, y);
					if(reset_btn_state!=ButtonStates.down && !search_history_btn_state) this.inputbox.check("down", x, y);
					if(search_history_btn_state) draw_searchHistory_menu(this.x+this.w,this.h+this.y-1);
				}
				else if(!(properties.alwaysShowSearch && !compact_titlebar.isActive()) && this.inputbox.text.length == 0 && layout_state.isEqual(0) && !this.hide){
					this.toggleVisibility(false);
				} else {
					this.on_focus(false);
				}
                break;
            case "lbtn_up":
                if((this.inputbox.text.length > 0 || (!(properties.alwaysShowSearch && !compact_titlebar.isActive()) && layout_state.isEqual(0))) &&  !this.hide) {
                    if(this.reset_bt.checkstate("up", x, y) == ButtonStates.hover && !this.inputbox.drag) {
						this.resetSearch();
                    };
                } else if((properties.alwaysShowSearch && !compact_titlebar.isActive())) {
					if(this.search_bt.checkstate("up", x, y) == ButtonStates.hover && !this.inputbox.drag) {
						this.inputbox.activate(x,y);
						this.inputbox.repaint();
					};
				}
				this.inputbox.check("up", x, y);
                break;
            case "lbtn_dblclk":
				if(!this.hide)
					this.inputbox.check("dblclk", x, y);
                break;
            case "rbtn_down":
				if(!this.hide)
					this.inputbox.check("right", x, y);
                break;
            case "move":
				this.isHoverHistoryOld = this.isHoverHistory;
				this.checkHover(x,y);
				if(!this.hide) this.inputbox.check("move", x, y);

				this.search_history_bt.checkstate("move", x, y);
                if((this.inputbox.text.length > 0 || (!(properties.alwaysShowSearch && !compact_titlebar.isActive()) && layout_state.isEqual(0))) && !this.hide) this.reset_bt.checkstate("move", x, y);
				else this.search_bt.checkstate("move", x, y);

                break;
            case "leave":
				this.search_history_bt.changeState(ButtonStates.normal);
                break;
        };
    };
    this.checkHover = function(x, y) {
		this.isHover = (x < this.x+this.w && x > this.x && y <  this.y+this.h &&  y > this.y && !this.hide);
	}
    this.on_key = function(event, vkey) {
        switch(event) {
            case "down":
				if(!this.hide) {
					switch (vkey) {
							case VK_ESCAPE:
								this.resetSearch();
								break;
							default:
								this.inputbox.on_key_down(vkey);
								break;
							}
				}
                break;
        };
    };

    this.on_char = function(code) {
		if(this.hide) return;
		if(!this.inputbox.isActive()) return;
		if(code==13) {
			if(this.inputbox.text.length < 3)
				return;
			g_launchSearch(properties.autosearch);
			g_searchHistory.add(this.inputbox.text);
			g_searchHistory.writeSearchHistoryIni();
		} else if(code!="")	{
			this.inputbox.on_char(code);
			if(this.inputbox.text.length==0) fw_notify("reset_filters",0);
		}
		if(properties.autosearch || code==13) this.showSearchResults();
    };
    this.showSearchResults = function() {
		if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1) && layout_state.isEqual(0)){
			main_panel_state.setValue(0);
			get_colors();g_searchbox.adapt_look_to_layout();
		}
	}
	this.on_focus = function(is_focused) {
		this.inputbox.on_focus(is_focused);
		if(!is_focused && (!properties.alwaysShowSearch || compact_titlebar.isActive()) && this.inputbox.text.length == 0 && layout_state.isEqual(0)){
			this.toggleVisibility(false);
		}
		if(is_focused && this.isHover && this.inputbox.edit && (!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) && layout_state.isEqual(0)){
			main_panel_state.setValue(0);
			get_colors();g_searchbox.adapt_look_to_layout();
		}
	};
	this.on_init = function() {
		this.inputbox = new oInputbox(this.w, this.h, "", "点击输入搜索词...", colors.search_txt , 0, 0, colors.selected_bg, g_launchSearch, "g_searchbox", undefined, "g_font.normal", "g_font.normal");
        this.inputbox.autovalidation = properties.autosearch;
		this.adapt_look_to_layout();
    };
	this.on_init();
};
function g_launchSearch(play_results) {
	var library_list = fb.GetLibraryItems();
	var play_results = typeof play_results !== 'undefined' ? play_results : false;
	if(g_searchbox.inputbox.text.length < 3)
		return;
	try {
		var search_results = fb.GetQueryItems(library_list, g_searchbox.inputbox.text);
	}
	catch {
		var search_results = fb.GetQueryItems(library_list, g_searchbox.inputbox.text.toLowerCase());
	}
	apply_playlist(search_results,play_results,true,false);
	search_results = undefined;
	fw_notify("refresh_filters",0);
	g_searchbox.repaint();
	if (library_list) library_list = undefined;

	return;
};

searchHistory = function () {
    this.historyList = Array();
    this.searchExist = function (search_item) {
		for (var i = 0; i < this.historyList.length; i++) {
			if(this.historyList[i][0]==search_item) return true;
		}
		return false;
    };
    this.add = function (search_item, datetime) {
		if(!this.searchExist(search_item)) {
			var currentdate = new Date();
			datetime = typeof datetime !== 'undefined' ? datetime : currentdate.getDate() + "/"	+ (currentdate.getMonth()+1)  + "/"	+ currentdate.getFullYear() + " @ "
							+ currentdate.getHours() + ":" + currentdate.getMinutes() + ":" + currentdate.getSeconds();
			this.historyList[this.historyList.length] = Array(search_item,datetime);
			if(this.historyList.length>properties.searchHistory_max_items) this.historyList.shift();
			return true;
		}
		return false;
    };
	this.onFinish = function (genre) {
		this.sort();
	}
	this.sort = function () {
	}
	this.reset = function () {
		this.historyList = Array();
		try {
			if(g_files.FileExists(SettingsPath + "SearchHistory.ini")) g_files.DeleteFile(SettingsPath + "SearchHistory.ini");
		} catch (e) {   }
	}
    this.trace = function (genre) {
		for (var i = 0; i < this.historyList.length; i++) {
		}
    };
    this.readSearchHistoryIni = function () {
		if(g_files.FileExists(SettingsPath + "SearchHistory.ini")) {
			historyFile = g_files.OpenTextFile(SettingsPath + "SearchHistory.ini", 1);
			while (!historyFile.AtEndOfStream){
				read_history = historyFile.ReadLine();
				var args = read_history.split(" ## ");
				this.add(args[0],args[1]);
			}
			this.onFinish();
			historyFile.Close();
		}
	}
    this.writeSearchHistoryIni = function () {
		if(this.historyList.length>0){
			try {
				var MyFile = g_files.CreateTextFile(SettingsPath+"SearchHistory.ini", true);
				for (var i = 0; i <this.historyList.length; i++) {
					MyFile.WriteLine(this.historyList[i][0]+" ## "+this.historyList[i][1]);
					if(i==properties.searchHistory_max_items) break;
				}
				MyFile.Close();
			} catch (e) {   }
		}
	}
}

function draw_searchHistory_menu(x, y) {
    var basemenu = window.CreatePopupMenu();
	if (typeof x == "undefined") x=ww;
	if (typeof y == "undefined") y=30;

    basemenu.AppendMenuItem(MF_GRAYED, 0, "搜索历史：");

	for (var i = g_searchHistory.historyList.length-1; i >=0; i--) {
		basemenu.AppendMenuItem(MF_STRING, i+1, g_searchHistory.historyList[i][0].replace("&","&&"));
	}
	if(g_searchHistory.historyList.length==0) {
		basemenu.AppendMenuItem(MF_GRAYED, 0, "搜索历史为空");
	} else {
		basemenu.AppendMenuItem(MF_STRING, properties.searchHistory_max_items+10, "清除历史");
	}
	basemenu.AppendMenuItem(MF_STRING, 1000, "输入时搜索");
	basemenu.CheckMenuItem(1000, properties.autosearch);

    idx = 0;
    idx = basemenu.TrackPopupMenu(x, y, 0x0008);

    switch (true) {
		case (idx==1000):
			properties.autosearch = !properties.autosearch;
			window.SetProperty("显示·自动搜索", properties.autosearch);
			g_searchbox.on_init();
		break;
		case (idx > 0 && idx <= properties.searchHistory_max_items+1):
			g_searchbox.inputbox.text = g_searchHistory.historyList[idx-1][0];
			g_searchbox.inputbox.Cpos = g_searchbox.inputbox.text.length;
			g_launchSearch(false);
			g_searchbox.showSearchResults();
			window.Repaint();
		break;
		case (idx == properties.searchHistory_max_items+10):
			g_searchHistory.reset();
		break;
    }
    try { fw_notify("ts_titlebar_refresh", 1); } catch (eTR2) {   }
    basemenu = undefined;
}

var fw_menu = null;

function fwGetMenu() {
    fw_menu = null;
    try { build_fw_menu(); } catch (e) { fw_menu = null; }
    if (!fw_menu) { try { fw_menu = window.CreatePopupMenu(); } catch (e2) {   } }
    return fw_menu;
}

function build_fw_menu() {
	fw_menu = window.CreatePopupMenu();

	var on = fw_enabled();
	fw_menu.AppendMenuItem(MF_STRING, FW_ID_ON, "启用/关闭");
	fw_menu.CheckMenuItem(FW_ID_ON, !!on);

	var st = 0, d2dOK = false;
	try { st = fw_styleRaw(); } catch (eSt) { st = 0; }
	try { d2dOK = (typeof d2d !== 'undefined'); } catch (eD2) { d2dOK = false; }
	var style_menu = window.CreatePopupMenu();
	style_menu.AppendMenuItem(MF_STRING, FW_ID_STYLE4, "封面取色");
	style_menu.AppendMenuItem(MF_STRING, FW_ID_STYLE0, "纯色遮罩");
	style_menu.AppendMenuItem(MF_STRING, FW_ID_STYLE1, "云母 Mica");
	style_menu.AppendMenuItem(MF_STRING, FW_ID_STYLE2, "亚克力 Acrylic");
	style_menu.AppendMenuItem(MF_STRING, FW_ID_STYLE3, "液态玻璃 Liquid Glass");
	style_menu.CheckMenuRadioItem(FW_ID_STYLE0, FW_ID_STYLE4, FW_ID_STYLE0 + st);
	if (!d2dOK) style_menu.AppendMenuItem(MF_GRAYED, 0, "（宿主无 Direct2D，云母 / 亚克力 / 液态玻璃会回落为纯色遮罩）");
	style_menu.AppendTo(fw_menu, MF_STRING, "背景样式");

	var sat_menu = window.CreatePopupMenu();
	var styleOn = (st >= 1 && st <= 3);
	var sv = 100;
	try { sv = fw_sat(st); } catch (eSv) { sv = 100; }
	sat_menu.AppendMenuItem(styleOn ? MF_STRING : MF_GRAYED, FW_ID_SAT_INC, "提高 +5");
	sat_menu.AppendMenuItem(styleOn ? MF_STRING : MF_GRAYED, FW_ID_SAT_DEC, "降低 -5");
	sat_menu.AppendMenuItem(MF_GRAYED, 0, styleOn ? ("当前 " + sv + " · " + fw_styleName(st)) : "当前样式不使用饱和度");
	sat_menu.AppendTo(fw_menu, MF_STRING, "饱和度");

	var grain_menu = window.CreatePopupMenu();
	var grainOn = (st === 2);
	var gv0 = 0;
	try { gv0 = fw_grain(); } catch (eGv) { gv0 = 0; }
	grain_menu.AppendMenuItem(grainOn ? MF_STRING : MF_GRAYED, FW_ID_GRAIN_INC, "增强 +5");
	grain_menu.AppendMenuItem(grainOn ? MF_STRING : MF_GRAYED, FW_ID_GRAIN_DEC, "减弱 -5");
	grain_menu.AppendMenuItem(MF_GRAYED, 0, grainOn ? ("当前 " + gv0) : "仅亚克力使用");
	grain_menu.AppendTo(fw_menu, MF_STRING, "颗粒强度");

	var fx_menu = window.CreatePopupMenu();
	var fxOn = (st === 3);
	var lv0 = 0, rv0 = 0;
	try { lv0 = fw_gloss(); } catch (eLv) { lv0 = 0; }
	try { rv0 = fw_refract(); } catch (eRv) { rv0 = 0; }
	fx_menu.AppendMenuItem(fxOn ? MF_STRING : MF_GRAYED, FW_ID_GLOSS_INC, "高光 +5");
	fx_menu.AppendMenuItem(fxOn ? MF_STRING : MF_GRAYED, FW_ID_GLOSS_DEC, "高光 -5");
	fx_menu.AppendMenuItem(fxOn ? MF_STRING : MF_GRAYED, FW_ID_REFR_INC, "边缘 +5");
	fx_menu.AppendMenuItem(fxOn ? MF_STRING : MF_GRAYED, FW_ID_REFR_DEC, "边缘 -5");
	fx_menu.AppendMenuItem(MF_GRAYED, 0, fxOn ? ("当前 高光 " + lv0 + " · 边缘 " + rv0) : "仅液态玻璃使用");
	fx_menu.AppendTo(fw_menu, MF_STRING, "高光与边缘");

	var src_menu = window.CreatePopupMenu();
	src_menu.AppendMenuItem(MF_STRING, FW_ID_SRC0, "跟随封面");
	src_menu.AppendMenuItem(MF_STRING, FW_ID_SRC1, "本地图片");
	src_menu.AppendMenuItem(MF_STRING, FW_ID_SRC2, "封面优先");
	var src = fw_source();
	src_menu.CheckMenuRadioItem(FW_ID_SRC0, FW_ID_SRC2,
		src === 1 ? FW_ID_SRC1 : (src === 2 ? FW_ID_SRC2 : FW_ID_SRC0));
	var p = fw_imagePath();
	src_menu.AppendMenuItem(MF_STRING, FW_ID_PICK, "选择图片");

	var presets = [];
	try { presets = fw_presetFiles(); } catch (ePR) { presets = []; }
	fw_presetCache = presets;
	var pre_menu = window.CreatePopupMenu();
	if (presets.length) {
		var curLow = String(fw_imagePath() || "").toLowerCase();
		var nPre = Math.min(presets.length, FW_PRESET_MAX);
		for (var pi = 0; pi < nPre; pi++) {
			var pid = FW_ID_PRESET_BASE + pi;
			pre_menu.AppendMenuItem(MF_STRING, pid, presets[pi].name);
			if (presets[pi].path.toLowerCase() === curLow) pre_menu.CheckMenuItem(pid, true);
		}
		if (presets.length > FW_PRESET_MAX) {
			pre_menu.AppendMenuItem(MF_GRAYED, 0, "（还有 " + (presets.length - FW_PRESET_MAX) + " 张未列出）");
		}
	} else {
		pre_menu.AppendMenuItem(MF_GRAYED, 0, "（先把图片放进 image）");
	}
	pre_menu.AppendTo(src_menu, MF_STRING, "预置背景");
	src_menu.AppendMenuItem(MF_STRING, FW_ID_CLEAR, "清除已选图片");
	src_menu.AppendMenuItem((p ? MF_STRING : MF_GRAYED), 0, p ? ("当前：" + p.split("\\").pop()) : "当前：未选择");
	src_menu.AppendTo(fw_menu, MF_STRING, "壁纸来源");

	var blur_menu = window.CreatePopupMenu();
	var b = Math.round(fw_blurValue());
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_INC, "增强 +5");
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_DEC, "减弱 -5");
	blur_menu.AppendMenuItem(MF_GRAYED, 0, "当前 " + b + " · " + (fw_isDark() ? "深色" : "浅色"));
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_0, "不模糊");
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_20, "轻微 20");
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_40, "中等 40");
	blur_menu.AppendMenuItem(MF_STRING, FW_ID_BLUR_70, "强烈 70");
	blur_menu.AppendTo(fw_menu, MF_STRING, "模糊强度");

	var mask_menu = window.CreatePopupMenu();
	var a = fw_maskRaw();
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_INC, "加深 +10");
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_DEC, "减淡 -10");
	mask_menu.AppendMenuItem(MF_GRAYED, 0, "当前 " + a + " · " + (fw_isDark() ? "深色" : "浅色"));
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_0, "无遮罩");
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_120, "轻 120");
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_180, "中 180");
	mask_menu.AppendMenuItem(MF_STRING, FW_ID_MASK_230, "重 230");
	mask_menu.AppendTo(fw_menu, MF_STRING, "遮罩强度");

	fw_menu.AppendMenuItem(MF_STRING, FW_ID_REFRESH, "刷新壁纸");
	fw_menu.AppendMenuItem(MF_STRING, 5301, "监视DUI深浅色");
	fw_menu.CheckMenuItem(5301, properties.darklayout_follow_cui);
	return fw_menu;
}

function fw_handle_menu(idx) {
	var dirty = false;

	switch (true) {
		case (idx == FW_ID_ON):
			fw_broadcast(!fw_enabled()); dirty = true;
			break;
		case (idx == FW_ID_OFF):
			fw_broadcast(false); dirty = true;
			break;

		case (idx == FW_ID_STYLE0): fw_setStyle(0); dirty = true; break;
		case (idx == FW_ID_STYLE1): fw_setStyle(1); dirty = true; break;
		case (idx == FW_ID_STYLE2): fw_setStyle(2); dirty = true; break;
		case (idx == FW_ID_STYLE3): fw_setStyle(3); dirty = true; break;
		case (idx == FW_ID_STYLE4): fw_setStyle(4); dirty = true; break;

		case (idx == FW_ID_SAT_INC): { var sa1 = 100; try { sa1 = fw_sat(); } catch (eSa) { sa1 = 100; } fw_setSat(sa1 + 5); dirty = true; break; }
		case (idx == FW_ID_SAT_DEC): { var sa2 = 100; try { sa2 = fw_sat(); } catch (eSb) { sa2 = 100; } fw_setSat(sa2 - 5); dirty = true; break; }
		case (idx == FW_ID_GRAIN_INC): { var gr1 = 0; try { gr1 = fw_grain(); } catch (eGa) { gr1 = 0; } fw_setGrain(gr1 + 5); dirty = true; break; }
		case (idx == FW_ID_GRAIN_DEC): { var gr2 = 0; try { gr2 = fw_grain(); } catch (eGb) { gr2 = 0; } fw_setGrain(gr2 - 5); dirty = true; break; }
		case (idx == FW_ID_GLOSS_INC): { var gl1 = 0; try { gl1 = fw_gloss(); } catch (eGc) { gl1 = 0; } fw_setGloss(gl1 + 5); dirty = true; break; }
		case (idx == FW_ID_GLOSS_DEC): { var gl2 = 0; try { gl2 = fw_gloss(); } catch (eGd) { gl2 = 0; } fw_setGloss(gl2 - 5); dirty = true; break; }
		case (idx == FW_ID_REFR_INC): { var rf1 = 0; try { rf1 = fw_refract(); } catch (eGe) { rf1 = 0; } fw_setRefract(rf1 + 5); dirty = true; break; }
		case (idx == FW_ID_REFR_DEC): { var rf2 = 0; try { rf2 = fw_refract(); } catch (eGf) { rf2 = 0; } fw_setRefract(rf2 - 5); dirty = true; break; }

		case (idx == FW_ID_SRC0): window.SetProperty(FW_PROP_SOURCE, 0); dirty = true; break;
		case (idx == FW_ID_SRC1): window.SetProperty(FW_PROP_SOURCE, 1); dirty = true; break;
		case (idx == FW_ID_SRC2): window.SetProperty(FW_PROP_SOURCE, 2); dirty = true; break;
		case (idx == FW_ID_PICK): {
			var cur0 = fw_imagePath();
			var inp = null;
			try {
				inp = utils.InputBox(window.ID,
					"粘贴图片完整路径（jpg / png / bmp / gif / webp 均可）。\n\n" +
					"支持三种写法：\n" +
					"  绝对路径      C:\\Pictures\\wall.jpg\n" +
					"  带变量        %profile%\\Eole\\image\\wall.jpg\n" +
					"  相对 profile  Eole\\image\\wall.jpg",
					"全屏壁纸图片", cur0 || "", true);
			} catch (eIB) { inp = null; }
			if (inp === null || inp === undefined) break;                   
			var pnew = String(inp).replace(/^\s+|\s+$/g, "").replace(/^"|"$/g, "");
			if (pnew === cur0) break;                                       
			if (!pnew) { fw_setImagePath(""); dirty = true; break; }         
			var pabs = fw_absImagePath(pnew);
			if (!pabs) {
				fb.ShowPopupMessage("找不到这个图片文件：\n" + pnew +
					"\n\n可以填绝对路径，或用 %profile%\\ 开头的路径。", "全屏壁纸");
				break;
			}
			fw_setImagePath(pabs);
			if (fw_source() === 0) window.SetProperty(FW_PROP_SOURCE, 1);
			dirty = true;
			break;
		}
		case (idx == FW_ID_CLEAR):
			fw_setImagePath("");
			dirty = true;
			break;

		case (idx == FW_ID_BLUR_INC): fw_setBlur(fw_blurValue() + 5); dirty = true; break;
		case (idx == FW_ID_BLUR_DEC): fw_setBlur(fw_blurValue() - 5); dirty = true; break;
		case (idx == FW_ID_BLUR_0):  fw_setBlur(0);  dirty = true; break;
		case (idx == FW_ID_BLUR_20): fw_setBlur(20); dirty = true; break;
		case (idx == FW_ID_BLUR_40): fw_setBlur(40); dirty = true; break;
		case (idx == FW_ID_BLUR_70): fw_setBlur(70); dirty = true; break;

		case (idx == FW_ID_MASK_INC): fw_setMask(fw_maskRaw() + 10); dirty = true; break;
		case (idx == FW_ID_MASK_DEC): fw_setMask(fw_maskRaw() - 10); dirty = true; break;
		case (idx == FW_ID_MASK_0):   fw_setMask(0);   dirty = true; break;
		case (idx == FW_ID_MASK_120): fw_setMask(120); dirty = true; break;
		case (idx == FW_ID_MASK_180): fw_setMask(180); dirty = true; break;
		case (idx == FW_ID_MASK_230): fw_setMask(230); dirty = true; break;

		case (idx == FW_ID_REFRESH):
			dirty = true;
			break;

		default: {
			if (idx >= FW_ID_PRESET_BASE && idx < FW_ID_PRESET_BASE + FW_PRESET_MAX) {
				var pit = fw_presetCache[idx - FW_ID_PRESET_BASE];
				if (pit && pit.path) {
					fw_setImagePath(pit.path);
					if (fw_source() === 0) window.SetProperty(FW_PROP_SOURCE, 1);
					dirty = true;
				}
			}
			break;
		}
	}
	if (!dirty) return false;

	if (dirty) { try { fw_cfgWrite(); } catch (eW) {   } }
	try { fw_publish(); } catch (eP) {   }       
	try { fw_notify("fullscreenWallpaperRefit", true); } catch (e) {   }
	fw_setOn(fw_enabled());
	window.Repaint();
	return true;
}
function on_init(){
	try {
		if (typeof fw_followDuiOn === 'function') {
			var cfgFollow = !!fw_followDuiOn(true);
			if (cfgFollow) {
				properties.darklayout_follow_cui = true;
				window.SetProperty("显示·深色布局跟随CUI", true);
			} else if (properties.darklayout_follow_cui && typeof fw_setFollowDui === 'function') fw_setFollowDui(true);
		}
	} catch (eFDInit) {   }
	if(properties.Remember_previous_state) {
		if(main_panel_state.isEqual(4) || main_panel_state.isEqual(5) || main_panel_state.isEqual(6)) {
			main_panel_state.setValue(0);
		}
	} else {
		main_panel_state.setValue(0);
	}

	get_font();
	get_colors();
	g_panel = new oPanel(properties.panelName,function(){
		SetPseudoCaption();
		SetCaptionTitleSize();
		g_searchbox.on_size();
	});
	g_cursor = new oCursor();
	g_tooltip = new oTooltip();
    g_searchbox = new oSearch();
	try { searchDlgCodeSync(); } catch (eSD0) {   }
	g_searchHistory = new searchHistory;
	g_searchHistory.readSearchHistoryIni();
	adapt_buttons_to_layout();
	g_genre_cache = new oGenreCache();
	g_genre_cache.build_from_library();
	tbSanitizeChromeMinLimits();
	chromeApply(chromeRead());
	setTimeout(function () { chromeApply(chromeRead()); }, 600);
	g_uihacks.setAeroEffect(2);
	g_uihacks.setAero(0,0,1,0);

	if(fb.IsPlaying) caption_title = fb.TitleFormat(lxFillFormat("[%artist%  -  ][%album%[  -  %tracknumber%] : ]%title%[  -  %date%]")).Eval();
	var eoleFirstRun = (typeof eoleIsFirstRun === 'function') ? eoleIsFirstRun() : settings_file_not_found;
	if(eoleFirstRun){
		try { if (typeof eoleMarkInstalled === 'function') eoleMarkInstalled(); } catch (eMarkInstall) {   }
		var welcome_msg_timer = setTimeout(function(){
			chooseMemorySettings(" ", "<div class='titleBig'>看起来您刚刚安装了此主题？</div><div class='separator'></div><br/>请完整阅读此弹窗，尤其是底部文字，以了解 Eole 图像缓存的工作方式。\n\n下方设置会影响性能、封面分辨率以及此皮肤的内存占用。\n\n如果之后遇到性能问题或内存不足错误，可以前往 Foobar > 皮肤设置 > 封面与内存占用 将其调低。相反，如果一切运行正常，则可以调高。如果您不完全理解这些内容，请保留默认设置。",'<br/>实用提示：大多数面板都可右键单击打开设置菜单。<br/><br/>注意：Eole 使用封面缓存。封面缓存是一点一点建立的：当显示封面时，如果尚未存入缓存，就会加入缓存，因此首次显示任意封面时会稍慢，但第二次显示会快得多。<br/><br/>此缓存基于 %album artist% 与 %album% 标签。<br/><br/>如果更新了已有封面，需要触发缓存刷新：右键单击需要刷新的封面，会出现相应菜单项。<br/><br/>','MemoryDialog','您可以在下方减小内存中封存的封面宽度。此数值越低，此皮肤的内存占用就越低。注意：如果降得太低，封面会显得模糊。');
			clearTimeout(welcome_msg_timer);
			welcome_msg_timer=false;
		}, 200);
		RefreshPSS();
	}
	setTimeout(on_colours_changed, 100);
	railAskState();
	setTimeout(function () { railAskState(); }, 400);
	setTimeout(function () { railAskState(); }, 1500);
	setTimeout(function () {
		try { darkBroadcast('library', properties.library_dark_theme); } catch (eDB_library) {   }
		try { darkBroadcast('playlists', properties.playlists_dark_theme); } catch (eDB_playlists) {   }
		try { darkBroadcast('bio', properties.bio_dark_theme); } catch (eDB_bio) {   }
		try { darkBroadcast('visualization', properties.visualization_dark_theme); } catch (eDB_visualization) {   }
		try { darklib_state.setValue(properties.library_dark_theme ? 1 : 0, false); } catch (eDL) {   }
		try { darkplaylist_state.setValue(properties.playlists_dark_theme ? 1 : 0, false); } catch (eDP) {   }
		try { darkbio_state.setValue(properties.bio_dark_theme ? 1 : 0, false); } catch (eDB) {   }
		try { darklxbox_state.setValue(properties.visualization_dark_theme ? 1 : 0, false); } catch (eDV) {   }
	}, 800);
	setTimeout(function () {
		try { mpvAutoApply(); } catch (eMpv) {   }
	}, 1200);
	setTimeout(function () {
		try { if (Number(compact_titlebar.value) === 2) compact_titlebar.setValue(1); } catch (eCTFix) {   }
	}, 0);
}
on_init();

function on_colours_changed() {
	try { if (typeof fw_themeStale === 'function' && fw_themeStale()) fw_clearThemeDark(); } catch (eS) {   }
	if (!properties.darklayout_follow_cui) return;
	fwFollowDuiSync(false);
}
