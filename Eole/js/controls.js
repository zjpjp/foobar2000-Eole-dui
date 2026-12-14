window.DrawMode = 1;

var colors = {};
var properties = {
	panelName: 'controls',
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
    random_function: window.GetProperty("随机函数", "default"),
	remaining_time: window.GetProperty("显示剩余时间",false),
	maindarklayout: window.GetProperty("显示·主布局深色", true),
	minidarklayout: window.GetProperty("显示·迷你布局深色", true),
    library_dark_theme: window.GetProperty("媒体库·深色主题", false),
    playlists_dark_theme: window.GetProperty("播放列表·深色主题", false),
    displayDevice: window.GetProperty("显示·输出设备", false),	
    displayEqualizer: window.GetProperty("显示·均衡器", false),
    displayScheduler: window.GetProperty("显示·定时关机", false),
    displayRating: window.GetProperty("显示·评级", true),
    displayPlayRandom: window.GetProperty("显示·随机播放按钮", true),
    displayShuffle: window.GetProperty("显示·随机切换按钮", true),
    displayRepeat: window.GetProperty("显示·循环按钮", true),
    displayOpen: window.GetProperty("显示·打开按钮", true),
    displayDesktopLyric: window.GetProperty("显示·桌面歌词按钮", true),
    desktopLyricOn: window.GetProperty("状态·桌面歌词显示", false),
    displayStop: window.GetProperty("显示·停止按钮", false),
    showTrackPrefix: window.GetProperty("显示·曲目标题前缀", false),
	custom_firstRow: window.GetProperty("显示·自定义第一行", ""),
	custom_secondRow: window.GetProperty("显示·自定义第二行", ""),
	default_firstRow: fb.TitleFormat("$if2(%discnumber%.,)$num(%tracknumber%,1) ^^ %title% ^^ $if3($meta(artist,0),$meta(album artist,0),$meta(composer,0),$meta(performer,0))"),
	default_secondRow: fb.TitleFormat("%album%[' ('%date%')']"),
    minimode_dark_theme: window.GetProperty("迷你模式·深色主题", false),
    bio_dark_theme: window.GetProperty("艺术家简介·深色主题", false),
    bio_stick_to_dark_theme: window.GetProperty("艺术家简介·跟随深色主题", false),
    visualization_dark_theme: window.GetProperty("可视化·深色主题", false),
	playandrandom: window.GetProperty("全局·播放与随机",false),
    cursor_style: window.GetProperty("显示·滑块样式", 0),	//0 circle, 1 full disk, 2 full disk on hover
	panelFontAdjustement: -1,      
	volumeA1waysVisible: window.GetProperty("显示·始终显示音量条", false),
	twoLinesDetails: window.GetProperty("显示·信息显示两行", false),
	sliderSchemeFromCover: window.GetProperty("滑块·使用封面取色", false),
	repeatRandom: true,
}
properties.tf_custom_firstRow = fb.TitleFormat(properties.custom_firstRow);
properties.tf_custom_secondRow = fb.TitleFormat(properties.custom_secondRow);

scheduler = {
    shutdown_after_current: false,
    shutdown_after_playlist: false,
    hibernate_after_current: false,
    hibernate_after_playlist: false
}
timers = {
    waitForRandomization: false,
    SetRating: false,
    hideVolume: false,
};
oImageCache = function () {
    this.cachelist = Array();
    this.hit = function (metadb) {
		var img;
		cachekey = process_cachekey(metadb);
		try{img = this.cachelist[cachekey];}catch (e) {   }
		if (typeof(img) == "undefined" || img == null && globalProperties.enableDiskCache ) {
			cache_filename = check_cache(metadb, 0, cachekey);
			// load img from cache
			if(cache_filename) {
				img = load_image_from_cache_direct(cache_filename);
				cover_path = cache_filename;
			} else get_albumArt_async(metadb,AlbumArtId.front, cachekey);
		}
		return img;
    };
    this.reset = function(key) {
        this.cachelist[key] = null;
    };
	this.resetAll = function(){
		this.cachelist = Array();
	};
    this.resetCache = function () {
		this.cachelist = Array();
	}	
    this.resetMetadb = function(metadb) {
        this.cachelist[process_cachekey(metadb)] = null;
    };
};

if(layout_state.isEqual(0)) properties.showTrackInfo = showtrackinfo_big.isActive();
else properties.showTrackInfo = showtrackinfo_small.isActive();

function clamp(x, l, h) { return (x < l) ? l : ((x > h) ? h : x); }

var playAndRandom_triggered = false;
var drag_timer = false;
var ww = 0, wh = 0, ellipse_radius = 0;
var m_pos_progress = 0;
var global_top_m=15;
var button_top_m=global_top_m;
var buttons_right_top_m=global_top_m+4;
var button_left_m=28;
var button_right_m=60;
var button_width = 32;
var button_padding = 14;
var items_removed=items_added=false;
var Randomsetfocus=false;
var timeInfo_length = 0;
var is_over_panel = false;
var g_genre_cache = null;
var scheduler_timer = false;
var g_text_artist="";
var g_text_title="";
var g_text_second_line="";
var g_text_title_prefix="";
var time_e = fb.TitleFormat("%playback_time%");
var time_t = fb.TitleFormat("$if(%length_seconds%,%length_seconds%,'直播中')");
var time_r = fb.TitleFormat("$if(%length%,-%playback_time_remaining%,%playback_time%)");
function make_tf_rating(){
	return fb.TitleFormat("$if2(" + (globalProperties.use_ratings_file_tags ? "$meta(rating)" : "%rating%") + ",0)");
}
var tf_rating = make_tf_rating();
var TimeElapsed=".";var TimeRemaining=".";var TimeTotal=".";var text_length="";
var TimeTotalSeconds = 0;
var repaint_volume,repaint_progress = false;
var Randomize=true;
var hideProgressWhenVolumeChange = false;
var nb_of_buttons_right = 5;
var g_dragndrop_x = 0;
var g_dragndrop_y = 0;
var g_dragndrop_timer = false;
var g_dragndrop_targetPlaylistId = -1;
// --- Volume and progress bars
progress_vars = {
	ellipse_border_size:1,
	ellipse_diameter_hover:15,
	ellipse_diameter:10,
	ellipse_line_width: 1.55,
	height_start:2,
	height_hover:2,
	height:2,
	hover_slider: false,
	drag: false,
}
progress_vars.ellipse_diameter_start = progress_vars.ellipse_diameter;
progress_vars.ellipse_margin_top=-Math.ceil(progress_vars.ellipse_diameter/2);
mini_btns = {
	button_width:20,
	button_left_m:20,
	button_top_m:8
}

volume_vars = {
	ellipse_border_size:1,
	ellipse_diameter_hover:15,
	ellipse_line_width: 1.55,
	height_start:2,
	height_hover:2,
	height:2,
	margin_top:global_top_m+20,
	margin_right:40,
	margin_left:0,
	width:154,
	width_min:0,
	hover_slider: false,
	drag: false,
	gradvolume: 0,
	volumesize:	0,
}
volume_vars.ellipse_diameter_start = volume_vars.ellipse_diameter = progress_vars.ellipse_diameter;
volume_vars.ellipse_margin_top=-Math.ceil(volume_vars.ellipse_diameter/2);

var VolumeSliderActive=properties.volumeA1waysVisible && layout_state.isEqual(0);

var hoovervolume=false;
var g_pos_progress = 0;
var g_length_progress = fb.PlaybackLength;
var hooverprogress=false;
var g_progress_band_bottom = 0;

var time_font = null;

var cur_btn, down_btn = null;
var btn_down = false;
var wait_for_randomization = false;
var old_playback_order = 0;
var current_played_track = null;
var showTitleTooltip = false
function calculate_volume_ellipse_vars(hover_state){
	if(hover_state && properties.cursor_style!=2) volume_vars.ellipse_diameter=volume_vars.ellipse_diameter_hover;
	else volume_vars.ellipse_diameter=volume_vars.ellipse_diameter_start;
	volume_vars.ellipse_margin_top=-Math.ceil(volume_vars.ellipse_diameter/2);
}
function calculate_progress_ellipse_vars(hover_state){
	if(hover_state && properties.cursor_style!=2) progress_vars.ellipse_diameter=progress_vars.ellipse_diameter_hover;
	else progress_vars.ellipse_diameter=progress_vars.ellipse_diameter_start;
	progress_vars.ellipse_margin_top=-Math.ceil(progress_vars.ellipse_diameter/2);
}
var g_ctl_scale = 1;
var g_transport_glyph_ok = false;
try { g_transport_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eTG) { g_transport_glyph_ok = false; }
var TRANSPORT_GLYPHS = {
	prev: '\uE892',
	next: '\uE893',
	play: '\uE768',
	pause: '\uE769',
	stop: '\uF12A'
};
function transport_glyph_font(px){
	if(!g_transport_glyph_ok) return null;
	var s = (typeof px === 'number' && px > 0) ? px : ctl_px(20);
	return buttonGlyphFont(s);
}
var g_volume_glyph_ok = false;
try { g_volume_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eVG) { g_volume_glyph_ok = false; }
var VOLUME_GLYPHS = {
	mute: '\uE74F',  /* Mute */
	zero: '\uE993',  /* Volume0 */
	one: '\uE994',   /* Volume1 */
	two: '\uE995'    /* Volume2 */
};
function volume_glyph_font(){
	if(!g_volume_glyph_ok) return null;
	return buttonGlyphFont(ctl_px(20));
}
function volume_glyph_for_level(v){
	if(v <= 0.1) return VOLUME_GLYPHS.mute;
	if(v <= 0.3) return VOLUME_GLYPHS.zero;
	if(v <= 0.65) return VOLUME_GLYPHS.one;
	return VOLUME_GLYPHS.two;
}
var g_right_glyph_ok = false;
try { g_right_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eRG) { g_right_glyph_ok = false; }
var RIGHT_GLYPHS = {
	equalizer: '\uE9D2',
	device: '\uE17C',
	open: '\uE838',
	desktopLyric: '\uE775',
	playRandom: '\uEA69',
	shuffleOff: '\uF1CB',
	shuffleOn: '\uE8B1',
	power: '\uE823',
	repeatOff: '\uF5E7',
	repeatAll: '\uE8EE',
	repeatOne: '\uE8ED'
};
function right_glyph_font(){
	if(!g_right_glyph_ok) return null;
	return buttonGlyphFont(ctl_px(20));
}
var g_rating_glyph_ok = false;
try { g_rating_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eRGK) { g_rating_glyph_ok = false; }
var g_rating_num_fonts = {};
function rating_glyph_font(px){
	if(!g_rating_glyph_ok) return null;
	return buttonGlyphFont(px);
}
function rating_num_font(px){
	px = Math.max(7, Math.round(px));
	if(!g_rating_num_fonts[px]){
		try { g_rating_num_fonts[px] = gdi.Font('Segoe UI', px, 1); }
		catch(eRNF) { g_rating_num_fonts[px] = null; }
	}
	return g_rating_num_fonts[px];
}
var RATING_GLYPHS = { empty: '\uE734', full: '\uE735' };
var g_rating = 0;
function rating_value(){
	var n = Number(g_rating);
	if(isNaN(n) || n < 0) n = 0;
	if(n > 5) n = 5;
	return Math.round(n);
}
function rating_target_track(){
	return current_played_track || fb.GetNowPlaying();
}
function rating_button(){
	try { return buttons_right ? buttons_right.Rating : null; } catch(e) { return null; }
}
function openRatingPopup(){
	if(!properties.displayRating) return false;
	var track = rating_target_track();
	var btn = rating_button();
	if(!btn || btn.state == ButtonStates.hide) return false;
	var cur = track ? rating_value() : 0;
	var flag = track ? MF_STRING : (MF_STRING | MF_GRAYED);
	var menu = window.CreatePopupMenu();
	menu.AppendMenuItem(flag, 2001, "0  未评级");
	menu.AppendMenuItem(flag, 2002, "1");
	menu.AppendMenuItem(flag, 2003, "2");
	menu.AppendMenuItem(flag, 2004, "3");
	menu.AppendMenuItem(flag, 2005, "4");
	menu.AppendMenuItem(flag, 2006, "5");
	menu.CheckMenuRadioItem(2001, 2006, 2000 + cur + 1);
	var vw = window.Width;
	var bx = (btn.x < 0) ? vw + btn.x : btn.x;
	var pt = { x : bx + Math.floor(btn.w / 2), y : btn.y };
	if (typeof window.MapPointToScreen === 'function') {
		try { window.MapPointToScreen(pt); } catch (eMPS) {   }
	}
	try { g_tooltip.Deactivate(); } catch (eT) {   }
	var idx = menu.TrackPopupMenu(pt.x, pt.y);
	var handled = false;
	switch(idx){
		case 2001: applyRatingValue(0); handled = true; break;
		case 2002: applyRatingValue(1); handled = true; break;
		case 2003: applyRatingValue(2); handled = true; break;
		case 2004: applyRatingValue(3); handled = true; break;
		case 2005: applyRatingValue(4); handled = true; break;
		case 2006: applyRatingValue(5); handled = true; break;
	}
	menu = undefined;
	return handled;
}
function applyRatingValue(n){
	var track = rating_target_track();
	if(!track) return;
	var old = rating_value();
	if(old === n) return;
	var ret = rateSong(n, old, track);
	if(ret === false || ret === null || typeof ret === 'undefined' || ret === '') g_rating = old;
	else g_rating = Number(ret);
	if(isNaN(g_rating)) g_rating = old;
	try { setRatingBtn(track, g_rating); } catch (eRC) {   }
	try { window.NotifyOthers('rating_updated', track); } catch (eRV) {   }
	window.Repaint();
	setTimeout(function(){
		try { if(track) { setRatingBtn(track); window.Repaint(); } } catch (eRW) {   }
	}, 350);
}

function ctl_ui_scale(){
	var s = 1;
	try {
		var baseF = 0;
		try { baseF = g_fsize - globalProperties.fontAdjustement - properties.panelFontAdjustement; } catch(eFB) { baseF = 0; }
		var curF = (typeof g_fdsize === 'number' && g_fdsize > 0) ? g_fdsize : g_fsize;
		if(baseF > 8 && curF > baseF) s = curF / baseF;
	} catch(eS) { s = 1; }
	try {
		var dpiF = (typeof eoleFactor === 'function') ? eoleFactor() : 1;
		if(dpiF > s) s = dpiF;
	} catch (eDF) {   }
	if(!(s > 1)) s = 1;
	var h = 72;
	try { h = Number(window.Height) || 72; } catch (eH) {   }
	var limit = (h - 6) / 41;
	if(limit < 1) limit = 1;
	if(s > limit) s = limit;
	var w = 1000;
	try { w = Number(window.Width) || 1000; } catch (eW) {   }
	var rightConst = 60 + (32 + 14) * 7 + (properties.volumeA1waysVisible ? (80 + 14 + 10) : 0);    
	var leftConst  = 28 + 53 * 2 + 41 + 10 + 60 + 15;        
	var wLimit = (w - 140) / (rightConst + leftConst);
	if(wLimit < 1) wLimit = 1;
	if(s > wLimit) s = wLimit;
	return Math.max(1, Math.round(s * 20) / 20);
}
function ctl_px(n){ return Math.round(n * g_ctl_scale); }

function ctl_bar_top_m(baseBias){
	var h = 72;
	try { h = Number((wh > 0) ? wh : window.Height) || 72; } catch (eBH) { h = 72; }
	var sc = 1;
	try { sc = ctl_ui_scale(); } catch (eBS) { sc = g_ctl_scale; }
	var over = h - Math.round(41 * sc);
	var bias = (sc > 1.001) ? Math.round(4.4 * sc) : (typeof baseBias === 'number' ? baseBias : 2);
	return Math.max(0, Math.round(over / 2) - bias);
}

var HOVER_CIRCLE_GLYPH = '\uEA3B';           
var HOVER_CIRCLE_SCALE = 0.88;               
var HOVER_CIRCLE_REF = 41;                   
var HOVER_CIRCLE_REF_MIN = 0.75;             
function hover_circle_font(px){
	if(!g_transport_glyph_ok) return null;
	return buttonGlyphFont(px);
}
function hover_circle_px(rc_w, rc_h){
	var ref = ctl_px(HOVER_CIRCLE_REF);
	var own = Math.min(rc_w, rc_h);
	return (own < ref * HOVER_CIRCLE_REF_MIN ? own : ref) * HOVER_CIRCLE_SCALE;
}
function draw_hover_circle(gr, btn, rc_x, rc_y, rc_w, rc_h){
	var px = hover_circle_px(rc_w, rc_h);
	var f = hover_circle_font(px);
	if(!f) return;
	var col;
	if(btn.state == ButtonStates.down)
		col = properties.darklayout ? GetGrey(255, 80) : GetGrey(0, 45);
	else
		col = properties.darklayout ? GetGrey(255, 50) : GetGrey(0, 27);
	var box = Math.ceil(Math.max(px * 1.6, rc_w, rc_h));
	var cx = rc_x + rc_w / 2, cy = rc_y + rc_h / 2;
	gr.DrawText(HOVER_CIRCLE_GLYPH, f, col, cx - box / 2, cy - box / 2, box, box,
		DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
}
function title_line_height(gr, txt, font){
	var th = 0;
	try { th = Number(gr.CalcTextHeight(txt, font)) || 0; } catch (eTLH) {   }
	if (!(th > 0)) { try { th = Number(font.Height) || 0; } catch (eTLH2) {   } }
	if (!(th > 0)) th = 16;
	return Math.ceil(th) + 2;
}
function build_images(){
	g_ctl_scale = ctl_ui_scale();
	progress_vars.ellipse_diameter_start = progress_vars.ellipse_diameter = ctl_px(10);
	progress_vars.ellipse_diameter_hover = ctl_px(15);
	progress_vars.height = progress_vars.height_start = Math.max(2, ctl_px(2));
	volume_vars.ellipse_diameter_start = volume_vars.ellipse_diameter = ctl_px(10);
	volume_vars.ellipse_diameter_hover = ctl_px(15);
	volume_vars.height = volume_vars.height_start = Math.max(2, ctl_px(2));
	progress_vars.ellipse_line_width = volume_vars.ellipse_line_width = Math.max(1, 1.55 * g_ctl_scale);
	progress_vars.ellipse_margin_top = -Math.ceil(progress_vars.ellipse_diameter / 2);
	volume_vars.ellipse_margin_top = -Math.ceil(volume_vars.ellipse_diameter / 2);
	play_img_hover = play_img = pause_img_hover = pause_img = null;
	prev_img_hover = prev_img = next_img_hover = next_img = null;
	stop_img_hover = stop_img = null;
	mini_play_img_hover = mini_play_img = mini_pause_img_hover = mini_pause_img = null;
	mini_prev_img_hover = mini_prev_img = mini_next_img_hover = mini_next_img = null;
	mini_volume_img_hover = mini_volume_img = null;
	volume1_img = volume1_img_hover = volume2_img = volume2_img_hover = null;
	volume3_img = volume3_img_hover = volume4_img = volume4_img_hover = null;
	mute_img_hover = mute_img = volume_img_mini = volume_img_hover_mini = null;
	mute_img_hover_mini = mute_img_mini = null;

	repeat_img_hover = repeat_img = repeat_img_active = null;
	repeat_all_hover = repeat_all = repeat_random_hover = repeat_random = null;
	repeat_track_hover = repeat_track = null;
	menu_img_hover = menu_img = null;
	equalizer_img_hover = equalizer_img = null;
	device_img_hover = device_img = null;
	shuffle_img_hover = shuffle_img_active = shuffle_img = null;
	shuffle_off = shuffle_off_hover = null;
	random_img_hover = random_img = null;
	shutdown_img_hover = shutdown_img = null;
	hibernate_img_hover = hibernate_img = null;
	scheduler_stop_img_hover = scheduler_stop_img = null;
	scheduler_donothing_img_hover = scheduler_donothing_img = null;
	open_img_hover = open_img = null;
	// “更多...”按钮：复刻 GraphicBrowser「设置...」的竖排三个方块点（GDI 位图），不使用 E8FD 字形；无 hover 底色，悬停仅提亮
	var more_dots_w = ctl_px(28), more_dots_h = ctl_px(32);
	var more_dots_dot = Math.max(2, ctl_px(2));
	var more_dots_gap = Math.max(1, ctl_px(3));
	var more_dots_total_h = more_dots_dot*3 + more_dots_gap*2;
	var more_dots_x = Math.round((more_dots_w - more_dots_dot)/2);
	var more_dots_y0 = Math.round((more_dots_h - more_dots_total_h)/2);
	more_img = gdi.CreateImage(more_dots_w, more_dots_h);
	var more_dots_g = more_img.GetGraphics();
		more_dots_g.SetSmoothingMode(0);
		for(var more_dots_i=0; more_dots_i<3; more_dots_i++){
			more_dots_g.FillSolidRect(more_dots_x, more_dots_y0 + more_dots_i*(more_dots_dot+more_dots_gap), more_dots_dot, more_dots_dot, colors.faded_txt);
		}
	more_img.ReleaseGraphics(more_dots_g);
	more_img_hover = gdi.CreateImage(more_dots_w, more_dots_h);
	more_dots_g = more_img_hover.GetGraphics();
		more_dots_g.SetSmoothingMode(0);
		for(var more_dots_j=0; more_dots_j<3; more_dots_j++){
			more_dots_g.FillSolidRect(more_dots_x, more_dots_y0 + more_dots_j*(more_dots_dot+more_dots_gap), more_dots_dot, more_dots_dot, colors.normal_txt);
		}
	more_img_hover.ReleaseGraphics(more_dots_g);


	slider_cursor = gdi.CreateImage(volume_vars.ellipse_diameter_start+3, volume_vars.ellipse_diameter_start+3);
	gb = slider_cursor.GetGraphics();
		var sliderShadow = properties.darklayout ? GetGrey(255,35) : GetGrey(0,45);
		gb.SetSmoothingMode(2);
		gb.FillEllipse(0,0,volume_vars.ellipse_diameter_start+3,volume_vars.ellipse_diameter_start+3,sliderShadow);
		if(properties.cursor_style==1 || properties.cursor_style==2) {
			gb.FillEllipse(1,1,volume_vars.ellipse_diameter_start+1,volume_vars.ellipse_diameter_start+1,volumeOncolor);
		} else if(properties.cursor_style==0) {
			gb.DrawEllipse(1,1,volume_vars.ellipse_diameter_start,volume_vars.ellipse_diameter_start,volume_vars.ellipse_line_width, volumeOncolor);
			gb.FillEllipse(1+volume_vars.ellipse_border_size,1+volume_vars.ellipse_border_size,volume_vars.ellipse_diameter_start-volume_vars.ellipse_border_size*2,volume_vars.ellipse_diameter_start-volume_vars.ellipse_border_size*2,colors.ellipse_inner);
		}
		gb.SetSmoothingMode(0);
	slider_cursor.ReleaseGraphics(gb);

	if(properties.cursor_style==0 || properties.cursor_style==1) var diameter_hover = volume_vars.ellipse_diameter_hover;
	else if(properties.cursor_style==2) var diameter_hover = volume_vars.ellipse_diameter;
	slider_cursor_hover = gdi.CreateImage(diameter_hover+3, diameter_hover+3);
	gb = slider_cursor_hover.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.FillEllipse(0,0,diameter_hover+3,diameter_hover+3,sliderShadow);
		if(properties.cursor_style==1 || properties.cursor_style==2) {
			gb.FillEllipse(1,1,diameter_hover+1,diameter_hover+1,volumeOncolor);
		} else if(properties.cursor_style==0) {
			gb.DrawEllipse(1,1,diameter_hover,diameter_hover,volume_vars.ellipse_line_width, volumeOncolor);
			gb.FillEllipse(1+volume_vars.ellipse_border_size,1+volume_vars.ellipse_border_size,diameter_hover-volume_vars.ellipse_border_size*2,diameter_hover-volume_vars.ellipse_border_size*2,colors.ellipse_inner);
		}
		gb.SetSmoothingMode(0);
	slider_cursor_hover.ReleaseGraphics(gb);

	build_buttons();
	setSchedulerText();
}

var g_sliderScheme = { key: "", color: 0, loaded: false };
function ctlCoverSchemeTop(img, dark) {
	return coverSchemeTop(img, dark);
}
function ctlSliderSchemeColor() {
	if (!properties.sliderSchemeFromCover) return 0;
	var metadb = null;
	try { metadb = fb.GetNowPlaying() || current_played_track; } catch (eM) {   }
	if (!metadb) return 0;
	var key = "";
	try { key = process_cachekey(metadb); } catch (eK) {   }
	if (!key) { try { key = String(metadb.Path || ""); } catch (eP) {   } }
	if (g_sliderScheme.key === key && g_sliderScheme.loaded) return g_sliderScheme.color;
	var img = null;
	try { img = utils.GetAlbumArtV2(metadb, AlbumArtId.front); } catch (eA) {   }
	if (!isImage(img)) { try { img = get_albumArt(metadb); } catch (eB) {   } }
	var col = isImage(img) ? ctlCoverSchemeTop(img, properties.darklayout) : 0;
	g_sliderScheme.key = key;
	g_sliderScheme.color = col;
	g_sliderScheme.loaded = true;
	return col;
}
function get_colors(){
	if(globalProperties.colorsControls==0 || globalProperties.colorsControls==1) properties.darklayout = false;
	else if(globalProperties.colorsControls==2 || globalProperties.colorsControls==3) properties.darklayout = true;
	else if(layout_state.isEqual(0)) {
		switch(main_panel_state.value){
			case 0:
				properties.darklayout = properties.library_dark_theme || (globalProperties.colorsMainPanel!=0 && globalProperties.colorsMainPanel!=1 && globalProperties.colorsMainPanel!=2);
			break;
			case 1:
				properties.darklayout = properties.playlists_dark_theme || (globalProperties.colorsMainPanel!=0 && globalProperties.colorsMainPanel!=1 && globalProperties.colorsMainPanel!=2);
			break;
			case 2:
				properties.darklayout = properties.bio_dark_theme || (globalProperties.colorsMainPanel!=0 && globalProperties.colorsMainPanel!=1 && globalProperties.colorsMainPanel!=2);
			break;
			case 3:
			case 4:
			case 5:
			case 6:
				properties.darklayout = properties.visualization_dark_theme || (globalProperties.colorsMainPanel!=0 && globalProperties.colorsMainPanel!=1 && globalProperties.colorsMainPanel!=2);
			break;
		}
	} else properties.darklayout = properties.minimode_dark_theme || (globalProperties.colorsMainPanel!=0 && globalProperties.colorsMainPanel!=1 && globalProperties.colorsMainPanel!=2);
	get_colors_global();
	if(properties.darklayout) {
		colors.slidersOn=GetGrey(255);
		colors.slidersOff=GetGrey(255,102);  
		colors.ellipse_inner=GetGrey(0,20);
		colors.line_top_light = GetGrey(255,20);
		colors.line_top_dark = GetGrey(200);
		colors.line_bottom = GetGrey(40,200);
		colors.dotted_progress = GetGrey(255,220);
		colors.normal_txt = darkcolors.normal_txt;
        colors.normal_txt_secondary = GetGrey(192);
	} else {
		colors.slidersOn=GetGrey(30);
		colors.slidersOff=GetGrey(30,82);  
		colors.ellipse_inner=GetGrey(255);
		colors.line_top_light = GetGrey(255,20)
		colors.line_top_dark = GetGrey(215);
		colors.line_bottom = GetGrey(40,200);
		colors.dotted_progress = GetGrey(0);
        colors.normal_txt_secondary = GetGrey(52);		
	}

	volumeOncolor=colors.slidersOn;
	progressOncolor=colors.slidersOn;
	volumeOffcolor=colors.slidersOff;
	progressOffcolor=colors.slidersOff;
	var schemeOn = ctlSliderSchemeColor();
	if (schemeOn) {
		volumeOncolor=schemeOn;
		progressOncolor=schemeOn;
	}

	build_images();
	adapt_display_to_layout();
}
function adapt_display_to_layout(new_track){

	if(layout_state.isEqual(1)){
		hideProgressWhenVolumeChange = true;
		for (var i in buttons_right) {
			buttons_right[i].changeState(ButtonStates.hide)
		}
		buttons.Prev.changeState(ButtonStates.hide);
		buttons.Next.changeState(ButtonStates.hide);
		buttons.Stop.changeState(ButtonStates.hide);
		font_adjusted = g_font.normal;
		font_adjusted_italic = g_font.normal;
		time_font = g_font.plus1;
		var pause_zone = Math.max(0, button_right_m - ctl_px(7));
		if(properties.showTrackInfo) {
			global_top_m=2;
			buttons.Pause.y = global_top_m+ctl_px(2);
			title_margin_top = -20;
			artist_margin_top = title_margin_top;
			time_margin_top = title_margin_top;
			progress_margin_top = global_top_m+ctl_px(32);
			progress_margin_left = ctl_px(22);
			progress_margin_right = Math.max(button_right_m, pause_zone + ctl_px(4));
			volume_vars.margin_top = global_top_m+ctl_px(22);
			volume_vars.margin_right = progress_margin_right+ctl_px(10);
			volume_vars.margin_left = progress_margin_left+ctl_px(20);
			volume_vars.width = window.Width-volume_vars.margin_right-volume_vars.margin_left;
			buttons_mini.Prev.y = mini_btns.button_top_m;
			buttons_mini.Next.y = mini_btns.button_top_m;
		} else {
			global_top_m=0;
			buttons.Pause.y = global_top_m;
			time_margin_top = 2;
			progress_margin_top = global_top_m+ctl_px(20);
			progress_margin_left = Math.max(ctl_px(60), get_time_elapsed_width() + ctl_px(15) + ctl_px(4));
			progress_margin_right = Math.max(button_right_m + ctl_px(38), ctl_px(15) + get_time_total_width() + ctl_px(4) + pause_zone);
			volume_vars.margin_top = global_top_m+ctl_px(20);
			volume_vars.margin_right = button_right_m + ctl_px(10);
			volume_vars.margin_left = ctl_px(36)+ctl_px(20);
			volume_vars.width = window.Width-volume_vars.margin_right-volume_vars.margin_left;
			buttons_mini.Prev.y = global_top_m+ctl_px(11);
			buttons_mini.Next.y = global_top_m+ctl_px(11);
			buttons_mini.Prev.x = ctl_px(27);
			buttons_mini.Next.x = -ctl_px(77);
		}
		var roomLimit = Math.max(ctl_px(120), window.Width - ctl_px(80));
		if(progress_margin_left + progress_margin_right > roomLimit){
			var k = roomLimit / (progress_margin_left + progress_margin_right);
			progress_margin_left = Math.max(ctl_px(8), Math.round(progress_margin_left * k));
			progress_margin_right = Math.max(ctl_px(8), Math.round(progress_margin_right * k));
		}
		buttons.Pause.x = -button_right_m+ctl_px(7);
	} else {
		if(!properties.displayStop || !fb.IsPlaying){
			buttons.Stop.changeState(ButtonStates.hide);
			buttons.Stop.hide = true;
		} else {
			buttons.Stop.changeState(ButtonStates.normal);
			buttons.Stop.hide = false;
		}

		hideProgressWhenVolumeChange = false;
		layout_right_buttons();
		if(mini_controlbar.isActive()) {
			font_adjusted = g_font.plus1;
			font_adjusted_italic = g_font.plus1;
			time_font = g_font.plus2;
		} else {
			font_adjusted = g_font.plus1;
			font_adjusted_italic = g_font.plus1;
			time_font = g_font.plus3;
		}

		for (var i in buttons_mini) {
			buttons_mini[i].changeState(ButtonStates.hide)
		}

		if(properties.showTrackInfo) {
			if(mini_controlbar.isActive()) {
				title_margin_top = -19;
				global_top_m=5;
				progress_margin_top = global_top_m+ctl_px(31);

			} else {
				title_margin_top = -24;
				global_top_m = ctl_bar_top_m(2);
				progress_margin_top = global_top_m+ctl_px(32);
			}
			time_margin_top = title_margin_top;
			artist_margin_top = title_margin_top;
			button_top_m=global_top_m;
			buttons_right_top_m=global_top_m+ctl_px(4);
			for (var i in buttons) {
				buttons[i].y = button_top_m;
			}
			for (var i in buttons_right) {
				buttons_right[i].y = buttons_right_top_m;
			}

			volume_vars.margin_top = global_top_m+ctl_px(20);
			if(!properties.volumeA1waysVisible){
				volume_vars.margin_right = ctl_px(40);
				volume_vars.width = -1*buttons_right.Volume.x-button_width*3+ctl_px(5);
				volume_vars.margin_left = window.Width-volume_vars.width-volume_vars.margin_right;
			} else {
				volume_vars.width = ctl_px(80);
				volume_vars.margin_left = window.Width+buttons_right.Volume.x+button_width+button_padding-ctl_px(5);
			}
			progress_margin_left = button_left_m + ctl_px(180) + ((properties.displayStop && fb.IsPlaying)?buttons.Stop.w+ctl_px(4):0);
			progress_margin_right = -1*buttons_right.Volume.x + ctl_px(6);
		} else {
			if(mini_controlbar.isActive()) {
				title_margin_top = -19;
				global_top_m = ctl_bar_top_m(1);
				progress_margin_top = global_top_m+ctl_px(20);
				time_margin_top = 1;
			} else {
				title_margin_top = -24;
				global_top_m = ctl_bar_top_m(1);
				progress_margin_top = global_top_m+ctl_px(20);
				time_margin_top = 0;
			}
			artist_margin_top = title_margin_top;
			button_top_m=global_top_m;
			buttons_right_top_m=global_top_m+ctl_px(4);
			for (var i in buttons) {
				buttons[i].y = button_top_m;
			}
			for (var i in buttons_right) {
				buttons_right[i].y = buttons_right_top_m;
			}

			progress_margin_left = button_left_m + ctl_px(201) + ((properties.displayStop && fb.IsPlaying)?buttons.Stop.w+ctl_px(4):0)+(!mini_controlbar.isActive()?ctl_px(12):0);
			var left_btns_right = button_left_m + button_sep_value*((properties.displayStop && fb.IsPlaying)?3:2) + buttons.Next.w;
			var need_left = left_btns_right + ctl_px(4) + get_time_elapsed_width() + ctl_px(15);
			if(progress_margin_left < need_left) progress_margin_left = need_left;

			volume_vars.margin_top = global_top_m+ctl_px(20);
			volume_vars.margin_right = ctl_px(40);
			if(!properties.volumeA1waysVisible){
				volume_vars.width = -1*buttons_right.Volume.x-button_width*3+ctl_px(5);
				volume_vars.margin_left = window.Width-volume_vars.width-volume_vars.margin_right;
			} else {
				volume_vars.width = ctl_px(80);
				volume_vars.margin_left = window.Width+buttons_right.Volume.x+button_width+button_padding;
			}
			progress_margin_right = -1*buttons_right.Volume.x + ctl_px(19) + get_time_total_width();

		}
	}
}
function on_font_changed() {
	g_panel.on_font_changed()
}
function toggleDesktopLyric(){
	var paths = [
		"视图/ESLyric/显示桌面歌词",
		"查看/ESLyric/显示桌面歌词",
		"View/ESLyric/Show desktop lyrics",
		"View/ESLyric/显示桌面歌词"
	];
	var ok = false;
	for(var i = 0; i < paths.length; i++){
		try {
			if(runMainMenuCommand(paths[i])) { ok = true; break; }
		} catch (eDL) {   }
	}
	if(!ok) return;
	properties.desktopLyricOn = !properties.desktopLyricOn;
	window.SetProperty("状态·桌面歌词显示", properties.desktopLyricOn);
	window.Repaint();
}
function build_buttons(){
	mini_btns.button_width = ctl_px(20);
	mini_btns.button_left_m = ctl_px(20);
	mini_btns.button_top_m = ctl_px(8);
	button_width = ctl_px(32);
	button_padding = ctl_px(14);
	if(mini_controlbar.isActive() && !properties.showTrackInfo) {
		button_right_m=ctl_px(55);
		button_left_m=ctl_px(22);
		button_sep_value=ctl_px(49);
	} else if(mini_controlbar.isActive()) {
		button_right_m=ctl_px(55);
		button_left_m=ctl_px(28);
		button_sep_value=ctl_px(53);
	} else {
		button_right_m=ctl_px(60);
		button_left_m=ctl_px(28);
		button_sep_value=ctl_px(53);
	}
	nb_of_buttons_right = 1;
	properties.displayMore = (!properties.displayScheduler || !properties.displayDevice || !properties.displayEqualizer || !properties.displayRating || !properties.displayPlayRandom || !properties.displayShuffle || !properties.displayRepeat || !properties.displayOpen || !properties.displayDesktopLyric);

	nb_of_buttons_right+= (properties.displayMore)?1:0;
	nb_of_buttons_right+= (properties.displayScheduler)?1:0;
	nb_of_buttons_right+= (properties.displayDevice)?1:0;	
	nb_of_buttons_right+= (properties.displayEqualizer)?1:0;
	nb_of_buttons_right+= (properties.displayRating)?1:0;
	nb_of_buttons_right+= (properties.displayPlayRandom)?1:0;
	nb_of_buttons_right+= (properties.displayShuffle)?1:0;
	nb_of_buttons_right+= (properties.displayRepeat)?1:0;
	nb_of_buttons_right+= (properties.displayOpen)?1:0;
	nb_of_buttons_right+= (properties.displayDesktopLyric)?1:0;

	buttons = {
		Prev: new SimpleButton(button_left_m, button_top_m, ctl_px(41), ctl_px(41), "Prev", "上一首" ,false, function () {
			fb_play_from_playing(-1) //fb.Prev();
			g_tooltip.Deactivate();
		},false,prev_img,prev_img_hover),
		Pause: new SimpleButton(button_sep_value+button_left_m, button_top_m, ctl_px(41), ctl_px(41), "播放", "播放/暂停",false, function () {
			if(!fb.IsPlaying) fb.Play();
			else fb.Pause();
			g_tooltip.Deactivate();
		},false,play_img,play_img_hover),
		Next: new SimpleButton(button_sep_value*2+button_left_m, button_top_m, ctl_px(41), ctl_px(41), "下一首", "下一首",false, function () {
			fb_play_from_playing(1) //fb.Next();
			g_tooltip.Deactivate();
		},false,next_img,next_img_hover),
		Stop: new SimpleButton(button_sep_value*3+button_left_m, button_top_m, ctl_px(41), ctl_px(41), "停止", "停止播放",false, function () {
			fb.Stop();
			g_tooltip.Deactivate();
		},false,stop_img,stop_img_hover)
	}
	buttons.Prev.transportGlyph = TRANSPORT_GLYPHS.prev;
	buttons.Pause.transportGlyph = TRANSPORT_GLYPHS.play;
	buttons.Pause.transportGlyphPause = TRANSPORT_GLYPHS.pause;
	buttons.Next.transportGlyph = TRANSPORT_GLYPHS.next;
	buttons.Stop.transportGlyph = TRANSPORT_GLYPHS.stop;
	buttons_mini = {
		Prev: new SimpleButton(-ctl_px(75)-mini_btns.button_width-2, mini_btns.button_top_m, ctl_px(21), ctl_px(21), "Prev", "上一首",false, function () {
			fb_play_from_playing(-1) //fb.Prev();
			g_tooltip.Deactivate();
		},false,mini_prev_img,mini_prev_img_hover),
		Next: new SimpleButton(-ctl_px(75), mini_btns.button_top_m, ctl_px(21), ctl_px(21), "下一首", "下一首",false, function () {
			fb_play_from_playing(1) //fb.Next();
			g_tooltip.Deactivate();
		},false,mini_next_img,mini_next_img_hover)

	}
	buttons_mini.Prev.transportGlyph = '\uE76B';
	buttons_mini.Next.transportGlyph = '\uE76C';
	buttons_mini.Prev.transportGlyphSize = ctl_px(21);
	buttons_mini.Next.transportGlyphSize = ctl_px(21);
	if(properties.displayScheduler) schedulerPosition = 5 + (properties.displayEqualizer ? 1 : 0) + (properties.displayRating ? 1 : 0);
	else schedulerPosition = 2;
	displayed_button = 0;
	buttons_right = {
		More: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "更多", "更多...", function () {
				moreMenu(window.Width, 15);
				g_tooltip.Deactivate();
		},false,false,more_img,more_img_hover),
		Scheduler: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "电源计划", "停止/关机电源计划...", function () {
				schedulerMenu(window.Width + buttons_right.Scheduler.x - 152, 15);
				g_tooltip.Deactivate();
		},false,false,shutdown_img,shutdown_img_hover),
		Rating: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "评级", "为当前歌曲评级", false, function () {
			openRatingPopup();
		}, false, false, false),
		Equalizer: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "均衡器", "显示均衡器",false, function () {
			g_tooltip.Deactivate();
			runMainMenuCommand("视图/DSP/均衡器");
		},false,equalizer_img,equalizer_img_hover),
		Device: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "设备", "输出设备和 DSP 预设", function () {
			g_tooltip.Deactivate();
			menuOutputAndDSP(window.Width + buttons_right.Device.x - 130, 15);
		},false,false,device_img,device_img_hover),		
		Open: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "打开", "打开文件...",false, function () {
			g_tooltip.Deactivate();
			fb.AddFiles()
		},false,open_img,open_img_hover),
		DesktopLyric: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "桌面歌词", "显隐桌面歌词", function () {
			g_tooltip.Deactivate();
			toggleDesktopLyric();
		}, false, false, false),
		playRandom: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "playRandom", "随机播放曲目...", function () {
			g_tooltip.Deactivate();
			randomPlayMenu(window.Width + buttons_right.playRandom.x - 130, 15);
		},false,false,random_img,random_img_hover),
		Shuffle: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "乱序", "乱序开/关"+"\n"+"（双击随机化当前播放列表）",false, function () {
			g_tooltip.Deactivate();
			old_playback_order = plman.PlaybackOrder;
			if(plman.PlaybackOrder!=4 && plman.PlaybackOrder!=3 && plman.PlaybackOrder!=5 && plman.PlaybackOrder!=6) plman.PlaybackOrder=4;
			else plman.PlaybackOrder=0;
		}, function () {
			plman.PlaybackOrder = old_playback_order;
			wait_for_randomization=true;
			if(!timers.waitForRandomization) {
				timers.waitForRandomization = setTimeout(function() {
					wait_for_randomization=false;
					clearTimeout(timers.waitForRandomization);
					timers.waitForRandomization = false;
				}, 150);
			}
			if(Randomize) plman.SortByFormat(plman.PlayingPlaylist,"");
			else plman.SortByFormat(plman.PlayingPlaylist,sort_by_album_artist);
			Randomize=!Randomize
		},shuffle_img_active,shuffle_img_hover),
		Repeat: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "循环", "循环模式",false, function () {
			g_tooltip.Deactivate();
			if(plman.PlaybackOrder==0 && !properties.playandrandom && properties.repeatRandom) {
				properties.playandrandom = true;
				window.SetProperty("全局·播放与随机",properties.playandrandom);
			} else if(plman.PlaybackOrder==0) {
				plman.PlaybackOrder=1;
				properties.playandrandom = false;
				window.SetProperty("全局·播放与随机",properties.playandrandom);
			} else if(plman.PlaybackOrder==1) {
				plman.PlaybackOrder=2;
			} else if(plman.PlaybackOrder==2 || plman.PlaybackOrder==4) {
				plman.PlaybackOrder=0;
			} else {
				plman.PlaybackOrder=1;
			}
			g_tooltip.ActivateDelay(get_repeat_tooltip(), g_cursor.x+10, g_cursor.y+20, globalProperties.tooltip_button_delay, 1200, false, 'Repeat');
		},false,repeat_img,repeat_img_hover),
		Volume: new SimpleButton(-button_right_m-(button_width+button_padding)*(displayed_button++), buttons_right_top_m, button_width, ctl_px(32), "音量", "",false, function () {
			g_tooltip.Deactivate();
			fb.VolumeMute();
		},false,volume1_img,volume1_img_hover),
	}
	// More 使用 build_images() 生成的三点位图（more_img/more_img_hover），不走字形分支
	buttons_right.Equalizer.buttonGlyph = RIGHT_GLYPHS.equalizer;
	buttons_right.Device.buttonGlyph = RIGHT_GLYPHS.device;
	buttons_right.Open.buttonGlyph = RIGHT_GLYPHS.open;
	buttons_right.DesktopLyric.buttonGlyph = RIGHT_GLYPHS.desktopLyric;
	buttons_right.playRandom.buttonGlyph = RIGHT_GLYPHS.playRandom;
	buttons_right.Shuffle.buttonGlyph = RIGHT_GLYPHS.shuffleOff;
	buttons_right.Scheduler.buttonGlyph = RIGHT_GLYPHS.power;
	buttons_right.Repeat.buttonGlyph = RIGHT_GLYPHS.repeatOff;
	buttons_right.Rating.ratingGlyph = true;
	if(!properties.displayRating){
		buttons_right.Rating.changeState(ButtonStates.hide);
	}
	if(!properties.displayEqualizer){
		buttons_right.Equalizer.changeState(ButtonStates.hide);
	}
	if(!properties.displayDevice){
		buttons_right.Device.changeState(ButtonStates.hide);
	}	
	if(!properties.displayScheduler){
		buttons_right.Scheduler.changeState(ButtonStates.hide);
	}
	if(!properties.displayPlayRandom){
		buttons_right.playRandom.changeState(ButtonStates.hide);
	}
	if(!properties.displayShuffle){
		buttons_right.Shuffle.changeState(ButtonStates.hide);
	}
	if(!properties.displayRepeat){
		buttons_right.Repeat.changeState(ButtonStates.hide);
	}
	if(!properties.displayOpen){
		buttons_right.Open.changeState(ButtonStates.hide);
	}
	if(!properties.displayDesktopLyric){
		buttons_right.DesktopLyric.changeState(ButtonStates.hide);
	}
	if(!properties.displayMore){
		buttons_right.More.changeState(ButtonStates.hide);
	}
	layout_right_buttons();
	setSchedulerText();
	if(typeof g_rating !== 'undefined') setRatingBtn();
}

function layout_right_buttons(){
	var step = button_width + button_padding;
	var order = ["More", "Scheduler", "Equalizer", "Device", "Open", "DesktopLyric", "playRandom", "Shuffle", "Repeat", "Rating", "Volume"];
	var compact = layout_state.isEqual(1);
	var more_w = ctl_px(28);
	var more_right_m = ctl_px(6);
	var more_left_m = ctl_px(8);
	var moreVisible = (!compact && buttons_right.More && buttons_right.More.state != ButtonStates.hide);
	// More 与左侧按钮组的间距单独收紧（小于常规 button_padding），整排按钮向右靠近 More
	var cursor = moreVisible ? (more_right_m + more_w + more_left_m) : (button_right_m - button_width);
	for (var oi = 0; oi < order.length; oi++) {
		var btn = buttons_right[order[oi]];
		if (!btn || btn.state == ButtonStates.hide) continue;
		if (order[oi] === "More" && moreVisible) {
			btn.w = more_w;
			btn.x = -(more_right_m + more_w);
		} else {
			btn.x = -(cursor + button_width);
			cursor += step;
		}
	}
	if(properties.volumeA1waysVisible && !compact){
		buttons_right.Volume.x -= (ctl_px(80) + button_padding + ctl_px(properties.showTrackInfo ? 5 : 10));
	}
}

var g_time_w_cache = {}, g_time_w_key = "";
function measure_time_width(sample){
	var f = time_font ? time_font : g_font.plus2;
	var key = g_fsize + "|" + g_fname;
	if(key !== g_time_w_key){ g_time_w_cache = {}; g_time_w_key = key; }
	if(g_time_w_cache[sample]) return g_time_w_cache[sample];
	var w = 40;
	try {
		var img = gdi.CreateImage(1,1);
		var g = img.GetGraphics();
		w = Math.ceil(g.CalcTextWidth(sample, f));
		img.ReleaseGraphics(g);
	} catch(e) { w = 40; }
	g_time_w_cache[sample] = Math.max(40, w);
	return g_time_w_cache[sample];
}
function get_time_total_width(){ return measure_time_width("00:00:00"); }
function get_time_elapsed_width(){ return measure_time_width(properties.remaining_time ? "00:00:00" : "-00:00:00"); }

var g_cur_metadb_for_text = null;
function lxRefresh() {
	try { get_text(g_cur_metadb_for_text || fb.GetNowPlaying()); window.Repaint(); } catch (e) {   }
}

function get_text(metadb) {
	metadb = typeof metadb !== 'undefined' ? metadb : fb.GetNowPlaying();
    g_text_title_prefix = "";	
    g_text_title = "";
    g_text_artist = "";	
    g_text_second_line = "";

    if (metadb) {
		current_played_track = metadb;
	
		if(properties.custom_firstRow=="") {
			var infos = properties.default_firstRow.Eval();
			infos = infos.replace(/\r?\n/gm, ' ').split(" ^^ ");
			var _lxi = lxInfoOf(metadb);
			if (_lxi) {
				if (_lxi.title) infos[1] = _lxi.title;
				infos[2] = _lxi.artist || '';
			}
			g_text_title = infos[1];		
			if(infos[2]) g_text_artist = " -  "+infos[2];
			if (properties.showTrackPrefix) g_text_title_prefix = infos[0]+".  ";
			if(!mini_controlbar.isActive() && properties.twoLinesDetails){
				if(properties.custom_secondRow==""){
					g_text_second_line = properties.default_secondRow.Eval();
				} else {
					g_text_second_line = properties.tf_custom_secondRow.Eval();
				}
			}
		} else {
			var first_row = properties.tf_custom_firstRow.Eval();
			g_text_title_prefix = "";	
			g_text_title = first_row;		
			g_text_artist =  "";
			if(!mini_controlbar.isActive() && properties.twoLinesDetails) g_text_second_line = properties.tf_custom_secondRow.Eval();
		}
		if(TimeTotal=="直播中") {
			var _lxi2 = lxInfoOf(metadb);
			if(!mini_controlbar.isActive() && properties.twoLinesDetails)
				g_text_second_line = _lxi2 ? (_lxi2.album || '') : metadb.RawPath;
			else if(g_text_artist == "" && !_lxi2) g_text_artist = " -  "+metadb.RawPath;
			g_text_title_prefix = "";
		}		
    } else {
		current_played_track = null;
        g_text_artist=" -  未播放";
        g_text_title="无声音";
        g_text_second_line="";
        g_text_title_prefix="";
    }
	if(g_text_second_line=="?") g_text_second_line = "";
	setRatingBtn(metadb);
	g_panel.set_title_text(g_text_title);
	g_panel.set_artist_text(g_text_artist);
    g_panel.set_title_prefix_text(g_text_title_prefix);
    g_panel.set_title_secondary_text(g_text_second_line);
}
function setRatingBtn(metadb,new_rating){
	metadb = typeof metadb !== 'undefined' ? metadb : fb.GetNowPlaying();
	if (metadb) {
		var rv = (typeof new_rating == 'undefined') ? tf_rating.EvalWithMetadb(metadb) : new_rating;
		rv = Number(rv);
		if(isNaN(rv)) rv = 0;
		rv = Math.max(0, Math.min(5, Math.round(rv)));
		g_rating = rv;
	} else {
		g_rating = 0;
	}
}
function showVolumeSlider(new_state){
	var toggle = typeof new_state !== 'undefined' ? false : true;
	if(properties.volumeA1waysVisible && layout_state.isEqual(0)) {
		VolumeSliderActive=true;	
		return;
	}
	if(toggle){
		for (var i in buttons_right) {
			if(buttons_right[i].text!="音量") buttons_right[i].Togglehide();
		}
		for (var i in buttons_mini) {
			if(buttons_mini[i].text!="音量") buttons_mini[i].Togglehide();
		}
		VolumeSliderActive=!VolumeSliderActive;
	} else {
		for (var i in buttons_right) {
			if(buttons_right[i].text!="音量") buttons_right[i].hide = new_state;
		}
		for (var i in buttons_mini) {
			if(buttons_mini[i].text!="音量") buttons_mini[i].hide = new_state;
		}
		VolumeSliderActive=new_state;
	}
}

function showVolumeSliderTemp(){
	showVolumeSlider(true);
	clearTimeout(timers.hideVolume);
	timers.hideVolume = setTimeout(function(){
		showVolumeSlider(false);
		clearTimeout(timers.hideVolume);
		timers.hideVolume=false;
		window.Repaint();
	}, 1000);
}

function on_size(w, h) {
    ww = Math.max(w,globalProperties.miniMode_minwidth-50);
    wh = h;

	var sNow = ctl_ui_scale();
	if(Math.abs(sNow - g_ctl_scale) > 0.001) {
		build_images();
	}
	adapt_display_to_layout();
	calculate_onsize_vars(w, h);

	if (fb.IsPlaying) {on_playback_time(fb.PlaybackTime);}

}
function calculate_onsize_vars(w, h){
	if(!properties.volumeA1waysVisible || layout_state.isEqual(1)){
		if(layout_state.isEqual(0)) volume_vars.margin_left = w-volume_vars.width-volume_vars.margin_right;
		else volume_vars.width = w-volume_vars.margin_right-volume_vars.margin_left;
	} else {
		volume_vars.margin_left = w+buttons_right.Volume.x+button_width+button_padding-(properties.showTrackInfo?5:0);
	}
	calculateVolumeSize();

	//Progress
    ww_progress = w-progress_margin_left-progress_margin_right;
}


function on_paint(gr) {
	try {
		if (typeof fw_sharedOn === 'function' && fw_sharedOn() &&
			window.SupportPseudoTransparency !== true) window.SupportPseudoTransparency = true;
	} catch (ePT) {   }
	try {
		if (typeof fw_sharedOn === 'function' && !fw_sharedOn() &&
			window.Width >= 8 && window.Height >= 8) {
			var bgOwn = (colors && colors.normal_bg !== undefined && colors.normal_bg !== null)
				? colors.normal_bg : ((typeof fw_solidBgColour === 'function') ? fw_solidBgColour() : 0xff1e1e1e);
			gr.FillSolidRect(0, 0, window.Width, window.Height, bgOwn);
		}
	} catch (eBGOwn) {   }
	gr.SetTextRenderingHint(globalProperties.TextRendering);


	//Progress
    //Dynamic place the progress bar
    var offset_progress_top = 0;
    if (!mini_controlbar.isActive() && g_panel.get_title_secondary_length(gr) > 0 && properties.showTrackInfo){
        offset_progress_top = ctl_px(10);
		var margin_top_adapted = progress_margin_top-ctl_px(4);
	} else {
		var margin_top_adapted = progress_margin_top;
	}
	g_progress_band_bottom = margin_top_adapted + 46;
    
	if(ww_progress > 0 && !(hideProgressWhenVolumeChange && VolumeSliderActive)) {
		if(properties.cursor_style==2 && !(progress_vars.hover_slider || progress_vars.drag)) ellipse_radius = 0;
		else ellipse_radius = Math.ceil(progress_vars.ellipse_diameter/2);

		if(properties.cursor_style==2) {
			gr.FillSolidRect(progress_margin_left, offset_progress_top+margin_top_adapted-Math.round(progress_vars.height/2)+1, ww_progress, progress_vars.height,progressOffcolor);
		} else {
			var dot_x = progress_margin_left + ww_progress;
			while (dot_x >= progress_margin_left + g_pos_progress + (fb.IsPlaying && g_length_progress > 0?ellipse_radius:0)) {
				gr.FillSolidRect(dot_x, offset_progress_top+margin_top_adapted+1, 1, 1, colors.dotted_progress);
				dot_x = dot_x-3;
			}
		}

		if (fb.IsPlaying && g_length_progress > 0) {
			var progressShadow = properties.darklayout ? GetGrey(255,35) : GetGrey(0,45);
			gr.FillSolidRect(progress_margin_left, offset_progress_top+margin_top_adapted-Math.round(progress_vars.height/2), g_pos_progress-ellipse_radius, progress_vars.height+2, progressShadow);
			gr.FillSolidRect(progress_margin_left, offset_progress_top+margin_top_adapted-Math.round(progress_vars.height/2)+1, g_pos_progress-ellipse_radius, progress_vars.height,progressOncolor);
			if(!(properties.cursor_style==2 && !(progress_vars.hover_slider || progress_vars.drag))){
				var slider2draw = (progress_vars.hover_slider || progress_vars.drag)?slider_cursor_hover:slider_cursor;
				gr.DrawImage(slider2draw,progress_margin_left+g_pos_progress-Math.round(slider2draw.Width/2)-1,offset_progress_top+margin_top_adapted-Math.round(slider2draw.Height/2)+1,slider2draw.Width,slider2draw.Height,0,0,slider2draw.Width,slider2draw.Height,0,255);
			}
		}
    }

	//Track Info
	if(!(hideProgressWhenVolumeChange && VolumeSliderActive)) {
		if(properties.showTrackInfo){
			timeInfo_length = g_panel.get_time_length(gr);
            var title_prefix_length = 0;
            if (properties.showTrackPrefix)
                title_prefix_length = g_panel.get_title_prefix_length(gr);
            //prefix text (discnum.tracknum)
            var th_title = title_line_height(gr, scheduler_string+g_text_title, font_adjusted);
            if (properties.showTrackPrefix)
                gr.DrawText(g_text_title_prefix, font_adjusted , colors.normal_txt, progress_margin_left, margin_top_adapted + title_margin_top, ww_progress - timeInfo_length, th_title,  DT_LEFT | DT_BOTTOM | DT_END_ELLIPSIS | DT_NOPREFIX);
			gr.DrawText(scheduler_string+g_text_title, font_adjusted , colors.normal_txt, progress_margin_left+title_prefix_length, margin_top_adapted + title_margin_top, ww_progress - timeInfo_length, th_title,  DT_LEFT | DT_BOTTOM | DT_END_ELLIPSIS | DT_NOPREFIX);
            if (!mini_controlbar.isActive() && properties.twoLinesDetails)
                gr.DrawText(g_text_second_line, g_font.normal, colors.normal_txt_secondary, progress_margin_left, margin_top_adapted + title_margin_top + (mini_controlbar.isActive()||layout_state.isEqual(1)?14:16), ww_progress - timeInfo_length, title_line_height(gr, g_text_second_line, g_font.normal),  DT_LEFT | DT_BOTTOM | DT_END_ELLIPSIS | DT_NOPREFIX);

            var title_length = g_panel.get_title_length(gr)+title_prefix_length;
			gr.DrawText(g_text_artist, font_adjusted_italic , colors.normal_txt, progress_margin_left+title_length +((layout_state.isEqual(0))?4:2), margin_top_adapted + artist_margin_top, ww_progress - title_length - timeInfo_length, title_line_height(gr, g_text_artist, font_adjusted_italic), DT_LEFT | DT_BOTTOM | DT_END_ELLIPSIS | DT_NOPREFIX);
			var artist_length = g_panel.get_artist_length(gr);
			showTitleTooltip = (title_length+artist_length > ww_progress - timeInfo_length);

			g_panel.set_fullTitle_length(gr);

			if(!is_over_panel || layout_state.isEqual(0)) gr.DrawText(text_length+" ", font_adjusted_italic , colors.normal_txt, progress_margin_left, margin_top_adapted + time_margin_top, ww_progress+3, title_line_height(gr, text_length+" ", font_adjusted_italic), DT_RIGHT | DT_BOTTOM | DT_END_ELLIPSIS | DT_NOPREFIX);

		} else if(!is_over_panel || layout_state.isEqual(0)) {
			var elapsed_w = get_time_elapsed_width();
			var time_box_top = margin_top_adapted + 1 + time_margin_top - 20;
			if(properties.remaining_time)  {
				gr.DrawText(TimeElapsed, time_font, colors.normal_txt, progress_margin_left-ctl_px(15)-elapsed_w, time_box_top, elapsed_w, 40, DT_RIGHT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
			} else {
				gr.DrawText(TimeRemaining, time_font, colors.normal_txt, progress_margin_left-ctl_px(15)-elapsed_w, time_box_top, elapsed_w, 40, DT_RIGHT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
			}
			gr.DrawText(TimeTotal, time_font, colors.normal_txt, progress_margin_left+ww_progress+15, time_box_top, get_time_total_width(), 40, DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
		}
	}
	//Volume
	if(VolumeSliderActive) {
		if(layout_state.isEqual(1)) {
			var vgf = volume_glyph_font();
			if(vgf) gr.DrawText(volume_glyph_for_level(volume_vars.gradvolume), vgf, colors.normal_txt,
				volume_vars.margin_left-ctl_px(20)-ctl_px(10), volume_vars.margin_top-ctl_px(10), ctl_px(20), ctl_px(20),
				DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
		}
		if(properties.cursor_style==2 && !(volume_vars.hover_slider || volume_vars.drag)) var ellipse_radius = 0;
		else var ellipse_radius = Math.ceil(volume_vars.ellipse_diameter/2);

		if(properties.cursor_style==2) {
			gr.FillSolidRect(volume_vars.margin_left,volume_vars.margin_top-Math.round(volume_vars.height/2)+1, volume_vars.width, volume_vars.height,volumeOffcolor);
		} else {
			var dot_x = volume_vars.margin_left + volume_vars.width;
			while (dot_x > volume_vars.margin_left + volume_vars.volumesize + ellipse_radius) {
				gr.FillSolidRect(dot_x, volume_vars.margin_top+1, 1, 1, colors.dotted_progress);
				dot_x = dot_x-3;
			}
		}
		var volumeShadow = properties.darklayout ? GetGrey(255,35) : GetGrey(0,45);
		gr.FillSolidRect(volume_vars.margin_left,volume_vars.margin_top-Math.round(volume_vars.height/2), volume_vars.volumesize-ellipse_radius, volume_vars.height+2, volumeShadow);
		gr.FillSolidRect(volume_vars.margin_left,volume_vars.margin_top-Math.round(volume_vars.height/2)+1, volume_vars.volumesize-ellipse_radius, volume_vars.height,volumeOncolor);
		if(!(properties.cursor_style==2 && !(volume_vars.hover_slider || volume_vars.drag))){
			var slider2draw = (volume_vars.hover_slider || volume_vars.drag)?slider_cursor_hover:slider_cursor;
			gr.DrawImage(slider2draw,volume_vars.margin_left+volume_vars.volumesize-Math.round(slider2draw.Width/2)-1,volume_vars.margin_top-Math.round(slider2draw.Height/2)+1,slider2draw.Width,slider2draw.Height,0,0,slider2draw.Width,slider2draw.Height,0,255);
		}
	}
    drawAllButtons(gr);
}

function is_hover_volume(x,y){
    if(x>volume_vars.margin_left-ctl_px(20)-ctl_px(10) && x<=volume_vars.margin_left+volume_vars.width+ctl_px(30) && y>0 && y<=wh && VolumeSliderActive) return true;
    return false;
}
function is_hover_volume_btn(x,y){
    if(x>window.Width+buttons_right.Volume.x && x<=window.Width+buttons_right.Volume.x+button_width && y>buttons_right_top_m-ctl_px(4) && y<=buttons_right_top_m+button_width && layout_state.isEqual(0)) {
		return true;
	}
    return false;
}
function is_hover_volume_slider(x,y){
    volume_vars.hover_slider = (x>volume_vars.margin_left && x<=volume_vars.margin_left+volume_vars.width && y>volume_vars.margin_top-20 && y<=volume_vars.height+volume_vars.margin_top+20 && VolumeSliderActive);
    return  volume_vars.hover_slider;
}
function is_hover_progress(x,y){
	if(!fb.IsPlaying) return false;
    progress_vars.hover_slider = (y>=progress_margin_top-10 && y<=progress_margin_top+progress_vars.height+10 && x>progress_margin_left && x<window.Width-progress_margin_right && !hoovervolume && !(layout_state.isEqual(1) && VolumeSliderActive));
    return progress_vars.hover_slider;
}
function is_hover_title(x,y){
	if(!fb.IsPlaying) return false;
    if(properties.showTrackInfo && y>=progress_margin_top - 30 && y<=progress_margin_top-30+17 && x>progress_margin_left && x<progress_margin_left+Math.min(ww_progress-timeInfo_length,g_panel.get_fullTitle_length()) && !hoovervolume && !(layout_state.isEqual(1) && VolumeSliderActive)) 	return true;
    else {
		if(g_tooltip.getActiveZone()=='track_title') g_tooltip.Deactivate();
		return false;
	}
}
function is_hover_time_elapsed(x,y){
	if(properties.showTrackInfo){
		if(y>=progress_margin_top - 30 && y<=progress_margin_top-30+17 && x>progress_margin_left+ww_progress-timeInfo_length && x<progress_margin_left+ww_progress) return true;
	} else {
		if(y>=progress_margin_top - 15 && y<=progress_margin_top+15 && x>progress_margin_left-60 && x<progress_margin_left) return true;
	}
    return false;
}
function is_hover_track_info(x,y){
    if(y>=progress_margin_top - 30 && y<=progress_margin_top-30+17 && x>progress_margin_left && x<progress_margin_left+ww_progress-timeInfo_length) return true;
    return false;
}
function setVolume(val){
	// fb.volume goes from -100 to 0
	var volume = (val-volume_vars.margin_left) / volume_vars.width;
	volume = (volume<0) ? 0 : (volume<1) ? volume : 1;
	
	volume_log = (volume==0)?0:1/2*Math.log10(volume)+1;
	
	fb.Volume = 100 * (Math.pow(volume_log,1/2) - 1);
}
function fbVolumeFromX(x){
	var volume = (x-volume_vars.margin_left) / volume_vars.width;
	volume = (volume<0) ? 0 : (volume<1) ? volume : 1;
	
	volume_log = (volume==0)?0:1/2*Math.log10(volume)+1;
	volum_return = 100 * (Math.pow(volume_log,1/2) - 1)
	if(isNaN(volum_return)) volum_return = -100;	
	return volum_return;	
}
function getVolume(){
	volume_log = Math.pow(fb.Volume/100 + 1,2);
	volume_linear = (volume_log==0)?0:Math.pow(10,2*(volume_log-1));
	return volume_linear;
}
function on_mouse_lbtn_down(x,y,m){
	if(g_cursor.x!=x || g_cursor.y!=y) on_mouse_move(x,y);
	//Volume
    if(is_hover_volume_slider(x,y) && !is_hover_volume_btn(x,y)) {
		volume_vars.drag = true;
		setVolume(x);
	}

	g_resizing.on_mouse("lbtn_down", x, y, m);

	//Time Display
    if (is_hover_time_elapsed(x,y) && TimeTotalSeconds!="直播中") {
		properties.remaining_time=!properties.remaining_time;
        window.SetProperty("显示剩余时间", properties.remaining_time);
        window.NotifyOthers("remainingToggle", properties.remaining_time);
		evalTimeDisplayed('',true);
        window.Repaint();
    }

	if(is_hover_track_info(x,y)) {
		showNowPlaying();
	}

	//Progress
    if (g_length_progress > 0 && is_hover_progress(x,y) && !(layout_state.isEqual(1) && VolumeSliderActive)) {
        progress_vars.drag = true;
		g_cursor.x=-1;
        on_mouse_move(x, y);
    }
    btn_down = true;
    if (cur_btn) {
        cur_btn.changeState(ButtonStates.down);
		cur_btn.onMouse('lbtn_down',x,y);
		down_btn = cur_btn;
        window.Repaint();
    }
}

function on_mouse_lbtn_up(x,y,m){
	//Volume
	g_cursor.x=-1;

	volume_vars.drag = false;

	g_resizing.on_mouse("lbtn_up", x, y, m);

	//Progress
    if (g_length_progress > 0 && progress_vars.drag) {
        fb.PlaybackTime = g_length_progress * g_pos_progress / ww_progress;
		if(!is_hover_progress(x,y)) g_tooltip.Deactivate();
    }
    progress_vars.drag = false;
	on_mouse_move(x,y);

    btn_down = false;
    if (cur_btn !== null && typeof cur_btn === 'object') {
        if(down_btn && down_btn.text == cur_btn.text) cur_btn.onMouse('lbtn_up',x,y);
        window.Repaint();
    }
    down_btn = false;
	mouse_dble_clic = false;
}
function on_mouse_lbtn_dblclk(x, y) {
	if(is_hover_track_info(x,y)) {
		showNowPlaying(true);
	}
    if (cur_btn) {
        cur_btn.onDbleClick();
        window.Repaint();
    }
}
function on_mouse_rbtn_up(x, y){
	draw_controls_menu(x,y);
	return true;
}

function addButtonRepaintRect(list, btn) {
	if (!btn) return;
	var x = btn.x;
	if (x < 0) x = window.Width + x;
	if (!(btn.w > 0) || !(btn.h > 0) || x < 0 || btn.y < 0) { list.bad = true; return; }
	list.push([x, btn.y, btn.w, btn.h]);
}
var seekTooltipMetrics = null;
function showSeekTooltip(text, x, y) {
    if (!is_over_panel) return;
    if (!seekTooltipMetrics) {
        var h = 16;
        try {
            var img = gdi.CreateImage(1, 1);
            var ig = img.GetGraphics();
            try { h = Math.ceil(ig.CalcTextHeight("00:00:00", gdi.Font("Segoe UI", 12, 0))); } catch (e0) {   }
            try { img.ReleaseGraphics(ig); } catch (e1) {   }
        } catch (e2) { h = 16; }
        seekTooltipMetrics = { height: h + 12 };
    }
    var top = Math.min(y, progress_margin_top - 10) - seekTooltipMetrics.height - 6;
    var left = Math.min(Math.max(x - 17, progress_margin_left), progress_margin_left + ww_progress);
    g_tooltip.Activate(text, left, top, 0, false, 'progress');
}
function on_mouse_move(x,y,m){
	if(g_cursor.x==x && g_cursor.y==y) return;
	g_cursor.onMouse("move", x, y, m);
	var full_repaint = false;
	var button_rects = [];

	g_resizing.on_mouse("move", x, y, m);

	//Volume
	if(!is_over_panel){
		is_over_panel = true;
		if(layout_state.isEqual(1)) full_repaint = true;
	}
	if(!progress_vars.drag){
		if((is_hover_volume(x,y))){
			if(timers.hideVolume!==false) {clearTimeout(timers.hideVolume);timers.hideVolume=false;}
			hoovervolume=true;
			if(is_hover_volume_slider(x,y)) {
				g_cursor.setCursor(IDC_HAND,"volume");
				if(!repaint_volume) {
					repaint_volume = true;
					calculate_volume_ellipse_vars(true);
					volume_vars.height=volume_vars.height_hover;
					full_repaint = true;
				}
				var volume = fbVolumeFromX(x);			
				new_tooltip_text=volume.toFixed(2) + ' dB';
				g_tooltip.Activate(new_tooltip_text, Math.min(Math.max(x-17,volume_vars.margin_left),volume_vars.margin_left+volume_vars.volumesize), volume_vars.margin_top-35, 0, false, 'volume_level');
			} else if (g_tooltip.activeZone == 'volume_level') g_tooltip.Deactivate();
			else if(!volume_vars.drag){ResetVolume();}
		} else if(hoovervolume && !volume_vars.drag){
			ResetVolume();
			g_cursor.setCursor(IDC_ARROW,12);
			if(!timers.hideVolume) showVolumeSlider(false);
		} else if(!timers.hideVolume && !volume_vars.drag && VolumeSliderActive) {
			showVolumeSlider(false);
		}

		if(is_hover_volume_btn(x,y) && layout_state.isEqual(0) && !VolumeSliderActive) {
			showVolumeSlider(true); full_repaint = true;		
		}

		if(volume_vars.drag){
			setVolume(x);	
		}
	}
	if(is_hover_time_elapsed(x,y) && TimeTotalSeconds!="直播中"){
		if(g_cursor.getCursor!=IDC_HAND){
			g_cursor.setCursor(IDC_HAND,"time");
		}
	} else if(g_cursor.getActiveZone()=='time'){
		g_cursor.setCursor(IDC_ARROW,13);
	}

	if(is_hover_title(x,y)){
		if(g_cursor.getCursor!=IDC_HAND){
			g_cursor.setCursor(IDC_HAND,"title");
		}
		if(showTitleTooltip && g_tooltip.activeZone != 'track_title' && !progress_vars.drag){
			new_tooltip_text=scheduler_string+g_text_title+g_text_artist;
			g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_delay, 0, false, 'track_title');
		}
	} else if(g_cursor.getActiveZone()=='title'){
		g_cursor.setCursor(IDC_ARROW,14);
	}
	//Progress
	m_pos_progress = clamp(x-progress_margin_left, 0, ww_progress);
	if(is_hover_progress(x,y) && TimeTotalSeconds!="直播中"){
		g_cursor.setCursor(IDC_HAND,"progress");
		hooverprogress=true;
		if(!repaint_progress) {
			repaint_progress = true;
			progress_vars.height=progress_vars.height_hover;calculate_progress_ellipse_vars(true);full_repaint = true;
		}
		if(g_tooltip.getActiveZone()=="track_title") g_tooltip.Deactivate();
		if ((x != g_tooltip.x || y != g_tooltip.y) && !progress_vars.drag ){//&& g_tooltip.getActiveZone()!="progress") {
			t = g_length_progress * m_pos_progress / ww_progress;
			h = Math.floor(t / 3600);
			m = Math.floor((t -= h * 3600) / 60);
			s = Math.floor(t -= m * 60);
			new_text = (h > 0 ? h + ":" + (m < 10 ? "0" + m : m) : m) + ":" + (s < 10 ? "0" + s : s);
			showSeekTooltip(new_text, x, y);
		}
	} else if(hooverprogress && !progress_vars.drag){
		if(g_tooltip.getActiveZone()=="progress") g_tooltip.Deactivate();
		g_cursor.setCursor(IDC_ARROW,15);
		ResetProgress();
	}

	if (progress_vars.drag) {
		g_pos_progress = m_pos_progress;
		full_repaint = true;
		if(!drag_timer){
			drag_timer = setTimeout(function() {
				seek_time= g_length_progress * g_pos_progress / ww_progress;
				if(seek_time<(g_length_progress-2) && (fb.PlaybackTime>seek_time+2 || fb.PlaybackTime<seek_time)) fb.PlaybackTime =seek_time;
				else if(seek_time>(g_length_progress-2)) fb.PlaybackTime=seek_time-1;

				if (x != g_tooltip.x || y != g_tooltip.y) {
					t = g_length_progress * m_pos_progress / ww_progress;
					h = Math.floor(t / 3600);
					m = Math.floor((t -= h * 3600) / 60);
					s = Math.floor(t -= m * 60);
					new_text = (h > 0 ? h + ":" + (m < 10 ? "0" + m : m) : m) + ":" + (s < 10 ? "0" + s : s);
					showSeekTooltip(new_text, x, y);
				}

				full_repaint = true;
				drag_timer && clearTimeout(drag_timer);
				drag_timer = false;
			},50)
		}
	}

	g_tooltip.onMouse("move", x, y, m);

	//Buttons
	if(!progress_vars.drag && !volume_vars.drag){
		var old = cur_btn;
		cur_btn = chooseButton(x, y);

		if (old == cur_btn) {
		   cur_btn && cur_btn.onMouse('move',x,y);
		} else if (btn_down && cur_btn && cur_btn.state != ButtonStates.down) {
			cur_btn.changeState(ButtonStates.down);
			cur_btn.onMouse('move',x,y);
			addButtonRepaintRect(button_rects, old);
			addButtonRepaintRect(button_rects, cur_btn);
		} else {
			if(old){
				old.changeState(ButtonStates.normal);
				old.onMouse('move',x,y);
			}
			if(cur_btn){
				cur_btn.changeState(ButtonStates.hover);
				cur_btn.onMouse('move',x,y);
			}
			addButtonRepaintRect(button_rects, old);
			addButtonRepaintRect(button_rects, cur_btn);
		}
	}
	if (full_repaint || button_rects.bad) {
		window.Repaint();
	} else {
		for (var br = 0; br < button_rects.length; br++) {
			window.RepaintRect(button_rects[br][0], button_rects[br][1], button_rects[br][2], button_rects[br][3]);
		}
	}
}

function on_mouse_leave() {
	g_cursor.onMouse("leave", -1, -1);
	is_over_panel = false;
	ResetVolume();
	if(!timers.hideVolume) showVolumeSlider(false);
    ResetProgress();
	g_tooltip.onMouse("leave");
    btn_down = false;
    if (cur_btn) {
        cur_btn.changeState(ButtonStates.normal);
		cur_btn.onMouse('leave', -1, -1);
        cur_btn=null;
    }
	window.Repaint();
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
	} else {
		if(!hooverprogress){
			fb.Volume=fb.Volume + Math.pow((120+fb.Volume)/100,1/1000)*intern_step*2;
			showVolumeSliderTemp();
		}
		if(hooverprogress){
			fb.PlaybackTime = fb.PlaybackTime + (stepstrait/delta) * 2;
		}
	}
}
function on_volume_change(val) {
    if(!volume_vars.drag) showVolumeSliderTemp();
	calculateVolumeSize();
	window.Repaint();
}
function calculateVolumeSize(){
	volume_vars.gradvolume = getVolume();
	volume_vars.volumesize = Math.round((volume_vars.width*volume_vars.gradvolume>volume_vars.width_min) ? volume_vars.width*volume_vars.gradvolume :volume_vars.width_min);
	return volume_vars.volumesize;
}
function on_playlist_switch() {
	if(!wait_for_randomization)
		Randomize=true;
}
function on_playlist_items_reordered(playlist) {
	if(!wait_for_randomization)
		Randomize=true;
}
function on_playlists_changed() {
	if(!wait_for_randomization)
		Randomize=true;
}
function on_playlist_items_added(playlist) {
	items_added=true;
	if(!items_removed){
		if(playlist==plman.ActivePlaylist) {
			setSchedulerText();
		}
	}
	items_added=false;
}

function on_playlist_items_removed(playlist) {
	items_removed=true;
	if(!items_added){
		if(playlist==plman.ActivePlaylist) {
			setSchedulerText();
		}
	}
	items_removed=false;
}
function on_playback_seek(time) {
	evalTimeDisplayed(time,false);
	g_length_progress = fb.PlaybackLength;
    if (!progress_vars.drag) {
        if (g_length_progress > 0) g_pos_progress = Math.round(ww_progress * time / g_length_progress);
    }
    window.Repaint();
}
function on_playback_time(time) {
	evalTimeDisplayed(time,false);
    if (!progress_vars.drag) {
        if (g_length_progress > 0) g_pos_progress = Math.round(ww_progress * time / g_length_progress);
        if (g_progress_band_bottom > 0 && ww > 0) window.RepaintRect(0, 0, ww, g_progress_band_bottom);
        else window.Repaint();
    }
}
function on_playback_pause(){
    window.Repaint();
}
function on_playback_edited() {
	old_artist=g_text_artist;
	old_title=g_text_title;
	get_text();
	if(old_artist!=g_text_artist || old_title!=g_text_title) window.Repaint();
}
function on_playback_dynamic_info_track() {
	old_artist=g_text_artist;
	old_title=g_text_title;
	get_text();
	if(old_artist!=g_text_artist || old_title!=g_text_title) window.Repaint();
}
function on_playback_new_track(metadb) {
	g_cur_metadb_for_text = metadb;
	if(properties.displayStop) {
		adapt_display_to_layout(true);
		calculate_onsize_vars(ww, wh);
	}
	setSchedulerText();
	evalTimeDisplayed();
	g_length_progress = fb.PlaybackLength;
	g_pos_progress = 0;
	progress_vars.drag = false;
	current_played_track = metadb;
	g_sliderScheme.key = "";
	g_sliderScheme.loaded = false;
	get_colors();
	get_text();
	window.Repaint();
}
function on_playback_stop(reason) {
	// reason: 0 user, 1 eof, 2 starting_another.
	if((scheduler.shutdown_after_current || scheduler.hibernate_after_current || scheduler.shutdown_after_playlist || scheduler.hibernate_after_playlist) && reason!=0 && reason!=2){
		if(!scheduler_timer) {
			setSchedulerText();window.Repaint();
			scheduler_timer = setTimeout(function() {
				if(scheduler.hibernate_after_current && !fb.IsPlaying) {
					setScheduler(0);
					window.Repaint();
					hibernate_computer();
				} else if(scheduler.shutdown_after_current && !fb.IsPlaying) {
					setScheduler(0);
					window.Repaint();
					shutdown_computer();
				} else if(scheduler.shutdown_after_playlist && !fb.IsPlaying) {
					setScheduler(0);
					window.Repaint();
					shutdown_computer();
				} else if(scheduler.hibernate_after_playlist && !fb.IsPlaying) {
					setScheduler(0);
					window.Repaint();
					hibernate_computer();
				}
				scheduler_timer && clearTimeout(scheduler_timer);
				scheduler_timer = false;
			}, 2000);
		}
	} else {
		setSchedulerText();
	}

    g_length_progress = 0;
    g_pos_progress = 0;
    progress_vars.drag = false;
	switch(reason) {
	case 0: // user stop
	case 1: // eof (e.g. end of playlist)
		if(properties.playandrandom && reason==1){
			scheduler_timer = setTimeout(function() {
				playAndRandom_triggered = false;
			}, 2000);
			if(!playAndRandom_triggered) play_random("same_genre", true, current_played_track);
			playAndRandom_triggered = true;
		} else {
			evalTimeDisplayed();
			get_text();
		}
		if(properties.displayStop){
			adapt_display_to_layout(true);
			calculate_onsize_vars(ww, wh);
		}
		break;
	case 2: // starting_another (only called on user action, i.e. click on next button)
		break;
	};

    window.Repaint();
}
function oPanel(){
	this.title_length = -1;
	this.title_prefix_length = -1;
	this.title_secondary_length = -1;
	this.artist_length = -1;
	this.time_length = -1;
	this.fullTitle_length = -1;
	this.title_txt = '';
	this.title_prefix_txt = '';
	this.title_secondary_txt = '';
	this.artist_txt = '';
	this.time_txt = '';
	this.on_font_changed = () => {
		this.title_length = -1;
		this.artist_length = -1;
		this.time_length = -1;
		this.fullTitle_length = -1;
	}
	this.set_title_text = function(title_txt){
		this.title_txt = title_txt;
		this.title_length = -1;
	}
  
	this.get_title_length = function(gr){
		if(this.title_length<0){
			this.title_length = gr.CalcTextWidth(this.scheduler_txt+this.title_txt, font_adjusted);
		}
		return this.title_length;
	}
    
	this.set_title_prefix_text = function(title_prefix_txt){
		this.title_prefix_txt = title_prefix_txt;
		this.title_prefix_length = -1;
	}    
	this.get_title_prefix_length = function(gr){
		if(this.title_prefix_length<0){
			this.title_prefix_length = gr.CalcTextWidth(this.scheduler_txt+this.title_prefix_txt, font_adjusted);
		}
		return this.title_prefix_length;
	}  

	this.set_title_secondary_text = function(title_secondary_txt){
		this.title_secondary_txt = title_secondary_txt;
		this.title_secondary_length = -1;
	}    
	this.get_title_secondary_length = function(gr){
		if(this.title_secondary_length<0){
			this.title_secondary_length = gr.CalcTextWidth(this.scheduler_txt+this.title_secondary_txt, font_adjusted);
		}
		return this.title_secondary_length;
	}    
    
	this.set_fullTitle_length = function(gr){
		this.fullTitle_length =  this.get_title_length(gr)+this.get_artist_length(gr);
	}
	this.get_fullTitle_length = function(){
		return this.fullTitle_length;
	}
	this.set_artist_text = function(artist_txt){
		this.artist_txt = artist_txt;
		this.artist_length = -1;
	}
	this.get_artist_length = function(gr){
		if(this.artist_length<0){
			this.artist_length = gr.CalcTextWidth(" -  "+this.artist_txt, font_adjusted_italic);
		}
		return this.artist_length;
	}
	this.set_time_text = function(time_txt){
		this.time_txt = time_txt;
		this.time_length = -1;
	}
	this.get_time_length = function(gr){
		if (this.time_length < 0) {
			this.time_length = gr.CalcTextWidth(this.time_txt, g_font.plus1) + 10;
		}
		return this.time_length;
	}
	this.set_scheduler_text = function(scheduler_txt){
		this.scheduler_txt = scheduler_txt;
		this.title_length = -1;
	}
}
//=================================================// Drag'n'Drop Callbacks
function on_drag_enter() {
};

function on_drag_leave() {
	g_resizing.on_drag("leave", 0, 0, null);
}

function on_drag_over(action, x, y, mask) {
	if(x == g_dragndrop_x && y == g_dragndrop_y) {
		return true;
	}

	try {
		action.Text = fb.IsPlaying || fb.IsPaused
			? 'Play next'
			: 'Play';
	} catch (e) {   }

	g_dragndrop_x = x;
	g_dragndrop_y = y;
};

function on_drag_drop(action, x, y, mask) {
	action.Effect = 1;
	if(fb.IsPlaying || fb.IsPaused) {
		g_dragndrop_targetPlaylistId = plman.PlayingPlaylist;
		let playing_item_location = plman.GetPlayingItemLocation();
		if (playing_item_location.IsValid) {
			var target_index = playing_item_location.PlaylistItemIndex+1;
		} else var target_index = plman.PlaylistItemCount(g_dragndrop_targetPlaylistId);
		action.Playlist = g_dragndrop_targetPlaylistId;
		action.Base = target_index;
		action.ToSelect = false;
	} else {
		g_dragndrop_targetPlaylistId = getPlaybackPlaylist();
		plman.PlayingPlaylist = g_dragndrop_targetPlaylistId;
		plman.ClearPlaylist(g_dragndrop_targetPlaylistId);
		plman.PlayingPlaylist=g_dragndrop_targetPlaylistId;
		var target_index = plman.PlaylistItemCount(g_dragndrop_targetPlaylistId);
		action.Playlist = g_dragndrop_targetPlaylistId;
		action.Base = target_index;
		action.ToSelect = false;
		g_dragndrop_timer = setTimeout(function(){
			plman.ExecutePlaylistDefaultAction(g_dragndrop_targetPlaylistId, 0);
			fb.Stop();fb.Play();
			clearTimeout(g_dragndrop_timer);
			g_dragndrop_timer = false;
        },50);
	}
};

function evalTimeDisplayed(time,first_eval){
	first_eval = typeof first_eval !== 'undefined' ? first_eval : true;
    if(first_eval) {
		TimeTotalSeconds = time_t.Eval();
		if(TimeTotalSeconds!="") TimeTotal = TimeTotalSeconds.toHHMMSS();
		else TimeTotal = "";
	}
	if(typeof time !== 'undefined' && time!=''){
		TimeElapsed = time.toHHMMSS();
		if(TimeTotalSeconds=="直播中") {
			TimeRemaining = TimeElapsed;
		} else {
			TimeRemaining = TimeTotalSeconds - time;
			TimeRemaining = "-"+TimeRemaining.toHHMMSS();
		}
	} else {
		TimeElapsed = time_e.Eval();
		TimeRemaining = time_r.Eval();
	}

	if(TimeRemaining == "") TimeRemaining="-0.00";
	if(TimeElapsed== "") TimeElapsed="0.00";
	if(TimeTotal=="") TimeTotal = TimeElapsed

    if(properties.remaining_time)  {
		if(TimeTotal!="") text_length = TimeElapsed+" / "+TimeTotal;
		else text_length = TimeElapsed;
		if(first_eval) g_panel.set_time_text(TimeTotal+" / "+TimeTotal);
    } else {
		if(TimeTotal!="") text_length = TimeRemaining+" / "+TimeTotal;
		else text_length = TimeElapsed;
		if(first_eval) g_panel.set_time_text("-"+TimeTotal+" / "+TimeTotal);
	}

}
function ResetProgress(){
	repaint_progress=false;
    hooverprogress=false;
    progress_vars.height=progress_vars.height_start;
	progress_vars.hover_slider = false;
    calculate_progress_ellipse_vars(false);
	window.Repaint();
}
function ResetVolume(){
	repaint_volume = false;
    hoovervolume=false;
    volume_vars.height=volume_vars.height_start;
	volume_vars.hover_slider = false;
	calculate_volume_ellipse_vars(false);
}
function on_key_down(vkey) {
	switch (vkey) {
	case VK_ESCAPE:
		if(g_uihacks.getFullscreenState()) g_uihacks.setFullscreenState(false);
		break;
	};
}
function pushControlStateNow() {
	try {
		window.NotifyOthers("ts_control_state", {
			rows: properties.twoLinesDetails ? 1 : 0,
			trackinfo: properties.showTrackInfo ? 1 : 0,
			prefix: properties.showTrackPrefix ? 1 : 0,
			volume: properties.volumeA1waysVisible ? 1 : 0,
			cursor: properties.cursor_style,
			btn_stop: properties.displayStop ? 1 : 0,
			btn_repeat: properties.displayRepeat ? 1 : 0,
			btn_shuffle: properties.displayShuffle ? 1 : 0,
			btn_random: properties.displayPlayRandom ? 1 : 0,
			btn_open: properties.displayOpen ? 1 : 0,
			btn_desktoplyric: properties.displayDesktopLyric ? 1 : 0,
			btn_device: properties.displayDevice ? 1 : 0,
			btn_equalizer: properties.displayEqualizer ? 1 : 0,
			btn_rating: properties.displayRating ? 1 : 0,
			btn_scheduler: properties.displayScheduler ? 1 : 0
		});
	} catch (ePCS) {   }
}

function darkApply(area, val) {
	var map = { minimode: '迷你模式·深色主题', library: '媒体库·深色主题', playlists: '播放列表·深色主题', bio: '艺术家简介·深色主题', visualization: '可视化·深色主题' };
	var areas = (area === 'all') ? ['minimode', 'library', 'playlists', 'bio', 'visualization'] : (map[area] ? [area] : []);
	for (var i = 0; i < areas.length; i++) {
		var a = areas[i];
		try { properties[a + '_dark_theme'] = val; } catch (eP1) {   }
		try { window.SetProperty(map[a], val); } catch (eP2) {   }
	}
	if (!areas.length) return;
	try { get_colors(); } catch (eP3) {   }
	try { window.Repaint(); } catch (eP4) {   }
}

function on_notify_data(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		try {
			build_buttons();
			adapt_display_to_layout();
			on_size(window.Width, window.Height);
			window.Repaint();
		} catch (eSyncCT) {   }
	}
	if (lxNotify(name, info)) return;
    switch(name) {
		case "fw_values": try { fw_adopt(info); } catch (eFV) {   } window.Repaint(); break;
		case "fullscreenWallpaper":
			fw_setOn(info);
			try { window.SupportPseudoTransparency = !!info; } catch (e) {   }
			try { get_colors(); } catch (eGC) {   }
			window.Repaint();
		break;
		case "fullscreenWallpaperRepaint":
			window.Repaint();
		break;
		case "showtrackinfo_big":
		case "showtrackinfo_small":
			try {
				if (name === "showtrackinfo_big") showtrackinfo_big.value = info ? 1 : 0;
				else showtrackinfo_small.value = info ? 1 : 0;
				properties.showTrackInfo = !!info;
			} catch (eST) {   }
			build_buttons();
			get_colors();
			on_size(window.Width, window.Height);
			window.Repaint();
			break;
		case "mini_controlbar":
			try { mini_controlbar.value = info ? 1 : 0; } catch (eMC) {   }
			build_buttons();
			get_colors();
			adapt_display_to_layout();
			on_size(window.Width, window.Height);
			window.Repaint();
			break;
		case "ts_control_get":			 

			try {
				window.NotifyOthers("ts_control_state", {
					rows: properties.twoLinesDetails ? 1 : 0,
					trackinfo: properties.showTrackInfo ? 1 : 0,
					prefix: properties.showTrackPrefix ? 1 : 0,
					volume: properties.volumeA1waysVisible ? 1 : 0,
					cursor: properties.cursor_style,
					btn_stop: properties.displayStop ? 1 : 0,
					btn_repeat: properties.displayRepeat ? 1 : 0,
					btn_shuffle: properties.displayShuffle ? 1 : 0,
					btn_random: properties.displayPlayRandom ? 1 : 0,
					btn_open: properties.displayOpen ? 1 : 0,
			btn_desktoplyric: properties.displayDesktopLyric ? 1 : 0,
					btn_device: properties.displayDevice ? 1 : 0,
					btn_equalizer: properties.displayEqualizer ? 1 : 0,
					btn_rating: properties.displayRating ? 1 : 0,
					btn_scheduler: properties.displayScheduler ? 1 : 0
				});
			} catch (eTG) {   }
		break;
		case "use_ratings_file_tags":
			globalProperties.use_ratings_file_tags = info;
			window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
			tf_rating = make_tf_rating();
			var rt = rating_target_track();
			if(rt) setRatingBtn(rt);
			reloadPanelSafe();
			break;
		case "colors":
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			if(globalProperties.colorsControls==4){
				get_colors();
			}
		break;
		case "colorsControls":
			globalProperties.colorsControls = info;
			window.SetProperty("全局·控制栏配色", globalProperties.colorsControls);
			if(layout_state.isEqual(0)) {
				if(info!=4) {
					properties.maindarklayout=(globalProperties.colorsControls!=0);
					window.SetProperty("显示·主布局深色", properties.maindarklayout);
					window.NotifyOthers("controls_main_dark_layout", properties.maindarklayout);
				}
			} else {
				properties.minidarklayout=(globalProperties.colorsControls!=0);
				window.SetProperty("显示·迷你布局深色", properties.minidarklayout);
				window.NotifyOthers("controls_mini_dark_layout", properties.minidarklayout);
			}
			get_colors();
			window.Repaint();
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
		case "DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
			window.Repaint();
		break;
		case "RefreshImageCover":
			var metadb = new FbMetadbHandleList(info);
			g_image_cache.resetMetadb(metadb[0]);
			g_sliderScheme.key = "";
			g_sliderScheme.loaded = false;
			get_colors();
			window.Repaint();
		break;
		case "rating_updated":
			if(current_played_track && info.Compare(current_played_track)){
				setRatingBtn(info);
				window.Repaint();
			}
		break;
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement),
			get_font();on_font_changed();
			if(Math.abs(ctl_ui_scale() - g_ctl_scale) > 0.001) build_images();
			adapt_display_to_layout(true);
			calculate_onsize_vars(window.Width, window.Height);
			window.Repaint();
		break;
		case "cover_cache_finalized":
			window.Repaint();
		break;
		case "SetRandom":
			properties.random_function = info;
			window.SetProperty("随机函数", properties.random_function);
		break;
	   case "Randomsetfocus":
			Randomsetfocus = info;
			if (!Randomsetfocus && properties.random_function >= 1000 && properties.random_function < 2001){
                properties.random_function = '1_genre';
                window.SetProperty("随机函数", properties.random_function);
			}
			if(Randomsetfocus) showNowPlaying();
		break;
	   case "layout_state":
			layout_state.value = info;
			if(layout_state.isEqual(1)){
				properties.showTrackInfo = showtrackinfo_small.isActive();
				VolumeSliderActive = false;
			} else {
				properties.showTrackInfo = showtrackinfo_big.isActive();
				VolumeSliderActive = properties.volumeA1waysVisible;
			}
			get_colors();
			on_size(window.Width, window.Height);
			window.Repaint();
		break;
		case "nowplayinglib_state":
			nowplayinglib_state.value=info;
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
	   case "coverpanel_state_big":
			coverpanel_state_big.value = info;
			window.Repaint();
		break;
	   case "coverpanel_state_mini":
			coverpanel_state_mini.value = info;
			window.Repaint();
		break;
		case "bio_stick_to_dark_theme":
			properties.bio_stick_to_dark_theme = info;
			window.SetProperty("艺术家简介·跟随深色主题", properties.bio_stick_to_dark_theme);
			get_colors();
			window.Repaint();
		break;
	   case "main_panel_state":
			main_panel_state.value = info;
			get_colors();
			window.Repaint();
		break;
	   case "schedulerState":
			setScheduler(info,true);
			window.Repaint();
		break;

	   case "AdjustVolume":
			showVolumeSliderTemp();
		break;
	   case "WSH_panels_reload":
			reloadPanelSafe();
		break;
	   case "hereIsGenreList":
			var genreParsed = JSON_parse(info);
			if (genreParsed) g_genre_cache = genreParsed;
		break;
	   case "giveMeGenreList":
			if(!g_genre_cache.isEmpty()){
				window.NotifyOthers("hereIsGenreList",JSON_stringify(g_genre_cache));
			}
		break;
	}
}
function setScheduler(schedulerState,dontNotify){
	dontNotify = typeof dontNotify !== 'undefined' ? dontNotify : false;
	if(!dontNotify) window.NotifyOthers("schedulerState",schedulerState);
	switch (true) {
		case (schedulerState == 0):
			scheduler.hibernate_after_current = false;
			scheduler.shutdown_after_current = false;
			scheduler.hibernate_after_playlist = false;
			scheduler.shutdown_after_playlist = false;
			fb.StopAfterCurrent=false;
			break;
		case (schedulerState == 1):
			scheduler.hibernate_after_current = false;
			scheduler.shutdown_after_current = false;
			scheduler.hibernate_after_playlist = false;
			scheduler.shutdown_after_playlist = false;
			fb.StopAfterCurrent=true;
			break;
		case (schedulerState == 2):
			scheduler.hibernate_after_current = true;
			scheduler.shutdown_after_current = false;
			scheduler.hibernate_after_playlist = false;
			scheduler.shutdown_after_playlist = false;
			fb.StopAfterCurrent=true;
			break;
		case (schedulerState == 3):
			scheduler.hibernate_after_current = false;
			scheduler.shutdown_after_current = true;
			scheduler.hibernate_after_playlist = false;
			scheduler.shutdown_after_playlist = false;
			fb.StopAfterCurrent=true;
			break;
		case (schedulerState == 4):
			scheduler.hibernate_after_current = false;
			scheduler.shutdown_after_current = false;
			scheduler.hibernate_after_playlist = true;
			scheduler.shutdown_after_playlist = false;
			fb.StopAfterCurrent=false;
			break;
		case (schedulerState == 5):
			scheduler.hibernate_after_current = false;
			scheduler.shutdown_after_current = false;
			scheduler.hibernate_after_playlist = false;
			scheduler.shutdown_after_playlist = true;
			fb.StopAfterCurrent=false;
			break;
	}
	setSchedulerText();
}
function setSchedulerText(){
	switch (true) {
		case (scheduler.hibernate_after_current):
			scheduler_string="休眠于：";
			if(properties.displayRepeat && !properties.displayScheduler) {
				buttons_right.Scheduler.state = ButtonStates.normal;
				buttons_right.Repeat.state = ButtonStates.hide;
				buttons_right.Scheduler.x = buttons_right.Repeat.x;
			}
			buttons_right.Scheduler.N_img = hibernate_img;
			buttons_right.Scheduler.H_img = hibernate_img_hover;
			buttons_right.Scheduler.D_img = hibernate_img_hover;
			break;
		case (scheduler.shutdown_after_current):
			scheduler_string="关机于：";
			if(properties.displayRepeat && !properties.displayScheduler) {
				buttons_right.Scheduler.state = ButtonStates.normal;
				buttons_right.Repeat.state = ButtonStates.hide;
				buttons_right.Scheduler.x = buttons_right.Repeat.x;
			}
			buttons_right.Scheduler.N_img = shutdown_img;
			buttons_right.Scheduler.H_img = shutdown_img_hover;
			buttons_right.Scheduler.D_img = shutdown_img_hover;
			break;
		case (scheduler.hibernate_after_playlist):
			var playing_item_location = plman.GetPlayingItemLocation();
			if (playing_item_location.IsValid && (scheduler.shutdown_after_playlist || scheduler.hibernate_after_playlist)) {
				remaining_playlist_tracks_count = plman.PlaylistItemCount(plman.PlayingPlaylist)-playing_item_location.PlaylistItemIndex;
				remaining_playlist_tracks_txt = remaining_playlist_tracks_count + "剩余曲目 - ";
			} else {
				remaining_playlist_tracks_count = 0
				remaining_playlist_tracks_txt = remaining_playlist_tracks_count + "剩余曲目 - ";
			}
			scheduler_string="休眠 - "+remaining_playlist_tracks_txt
			if(properties.displayRepeat && !properties.displayScheduler) {
				buttons_right.Scheduler.state = ButtonStates.normal;
				buttons_right.Repeat.state = ButtonStates.hide;
				buttons_right.Scheduler.x = buttons_right.Repeat.x;
			}
			buttons_right.Scheduler.N_img = hibernate_img;
			buttons_right.Scheduler.H_img = hibernate_img_hover;
			buttons_right.Scheduler.D_img = hibernate_img_hover;

			if(plman.PlaybackOrder>2 ) plman.PlaybackOrder = 0;
			if(remaining_playlist_tracks_count == 1) fb.StopAfterCurrent = true;
			else fb.StopAfterCurrent = false;
			break;
		case (scheduler.shutdown_after_playlist):
			var playing_item_location = plman.GetPlayingItemLocation();
			if (playing_item_location.IsValid && (scheduler.shutdown_after_playlist || scheduler.hibernate_after_playlist)) {
				remaining_playlist_tracks_count = plman.PlaylistItemCount(plman.PlayingPlaylist)-playing_item_location.PlaylistItemIndex;
				remaining_playlist_tracks_txt = remaining_playlist_tracks_count + "剩余曲目 - ";
			} else {
				remaining_playlist_tracks_count = 0
				remaining_playlist_tracks_txt = remaining_playlist_tracks_count + "剩余曲目 - ";
			}
			scheduler_string="关机 - "+remaining_playlist_tracks_txt
			if(properties.displayRepeat && !properties.displayScheduler) {
				buttons_right.Scheduler.state = ButtonStates.normal;
				buttons_right.Repeat.state = ButtonStates.hide;
				buttons_right.Scheduler.x = buttons_right.Repeat.x;
			}
			buttons_right.Scheduler.N_img = shutdown_img;
			buttons_right.Scheduler.H_img = shutdown_img_hover;
			buttons_right.Scheduler.D_img = shutdown_img_hover;
			if(plman.PlaybackOrder>2 ) plman.PlaybackOrder = 0;
			if(remaining_playlist_tracks_count == 1) fb.StopAfterCurrent = true;
			else fb.StopAfterCurrent = false;
			break;
		case (fb.StopAfterCurrent):
			scheduler_string="停止于："
			if(properties.displayRepeat && !properties.displayScheduler) {
				buttons_right.Scheduler.state = ButtonStates.normal;
				buttons_right.Repeat.state = ButtonStates.hide;
				buttons_right.Scheduler.x = buttons_right.Repeat.x;
			}
			buttons_right.Scheduler.N_img = scheduler_stop_img;
			buttons_right.Scheduler.H_img = scheduler_stop_img_hover;
			buttons_right.Scheduler.D_img = scheduler_stop_img_hover;
			break;
		default:
			if(!properties.displayScheduler) buttons_right.Scheduler.state = ButtonStates.hide;
			else buttons_right.Scheduler.state = ButtonStates.normal;
			if(properties.displayRepeat) buttons_right.Repeat.state = ButtonStates.normal;
			buttons_right.Scheduler.N_img = scheduler_donothing_img;
			buttons_right.Scheduler.H_img = scheduler_donothing_img_hover;
			buttons_right.Scheduler.D_img = scheduler_donothing_img_hover;
			scheduler_string=""
			break;
	}
	if(layout_state.isEqual(1)){
			buttons_right.Scheduler.state = ButtonStates.hide;
			buttons_right.Repeat.state = ButtonStates.hide;
	}
	g_panel.set_scheduler_text(scheduler_string);
}

function randomPlayMenu(x, y){

        var _menu = window.CreatePopupMenu();
        var idx;

		var checked_item_menu=3;
		_menu.AppendMenuItem(MF_DISABLED, 0, "随机播放：");
        _menu.AppendMenuItem(MF_STRING, 3, "曲目");
			if(properties.random_function=='200_tracks') checked_item_menu=3;
        _menu.AppendMenuItem(MF_STRING, 2, "专辑");
			if(properties.random_function=='20_albums') checked_item_menu=2;
        _menu.AppendMenuItem(MF_STRING, 5, "艺术家");
			if(properties.random_function=='1_artist') checked_item_menu=5;
		var genreValue=parseInt(properties.random_function);
			_menu.AppendMenuItem(MF_STRING, 4, "流派");
			if((genreValue >= 1000 && genreValue < 2001) || properties.random_function=='1_genre')	checked_item_menu=4;

		_menu.CheckMenuRadioItem(2, 5, checked_item_menu);

		var genrePopupMenu = window.CreatePopupMenu();

		createGenrePopupMenu(false, -1, genrePopupMenu);

		genrePopupMenu.AppendTo(_menu, MF_STRING, "指定流派");

        idx = _menu.TrackPopupMenu(x-(properties.displayDevice?100:0),y,0x0020);
        switch(true) {
            case (idx == 2):
                properties.random_function = '20_albums';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("playRandom", properties.random_function);
                break;
            case (idx == 3):
                properties.random_function = '200_tracks';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("playRandom", properties.random_function);
                break;
            case (idx == 4):
                properties.random_function = '1_genre';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("playRandom", properties.random_function);
                break;
            case (idx == 5):
                properties.random_function = '1_artist';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("playRandom", properties.random_function);
                break;
			case (idx >= 1000 && idx < 2001):
                properties.random_function = '1_genre';
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("playRandom", idx);
				break;
            case (idx == 6):
                properties.random_function = 'default';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("playRandom", properties.random_function);
                break;
            default:
				return true;
                break;
        }

        genrePopupMenu = undefined;
        _menu = undefined;
        return true;
}
function menuOutputAndDSP(x, y){
	var menu = window.CreatePopupMenu();

	var outputs = JSON.parse(fb.GetOutputDevices());
	menu.AppendMenuItem(MF_GRAYED, 0, "输出设备：");
	var active = -1;
	for (var i = 0; i < outputs.length; i++) {
		menu.AppendMenuItem(MF_STRING, i + 1, outputs[i].name);
		if (outputs[i].active) active = i;
	}
	if (active > -1) menu.CheckMenuRadioItem(1, outputs.length + 1, active + 1);

	var dsps = JSON.parse(fb.GetDSPPresets());
	menu.AppendMenuItem(MF_GRAYED, 0, "DSP 预设：");
	if(dsps.length>0){
		var active = -1;
		for (var i = 0; i < dsps.length; i++) {
			menu.AppendMenuItem(MF_STRING, i + 1000, dsps[i].name);
			if (dsps[i].active) active = i;
		}
		if (active > -1) menu.CheckMenuRadioItem(1000, dsps.length + 1000, active + 1000);
	} else {
		menu.AppendMenuItem(MF_GRAYED, 0, "您尚未定义任何 DSP 预设。");
		menu.AppendMenuItem(MF_GRAYED, 0, "Foobar > 文件 > 偏好设置 > 播放 > DSP 管理器");
	}
	var idx = menu.TrackPopupMenu(x, y, 0x0020);
	if (idx > 0 && idx < 999) runMainMenuCommand(outputs[idx - 1].name); 
	else if (idx > 999) fb.SetDSPPreset(idx-1000); 
}
function moreMenu(x, y){

        var idx;

		var _moreMenu = window.CreatePopupMenu();
		if(fb.IsPlaying) {
			_moreMenu.AppendMenuItem(MF_STRING, 1, "显示当前播放");
			if(!properties.displayRating) {
				var _ratingMenu = window.CreatePopupMenu();
				_ratingMenu.AppendMenuItem(MF_STRING, 2001, "0 / 未设置");
				_ratingMenu.AppendMenuItem(MF_STRING, 2002, "1");
				_ratingMenu.AppendMenuItem(MF_STRING, 2003, "2");
				_ratingMenu.AppendMenuItem(MF_STRING, 2004, "3");
				_ratingMenu.AppendMenuItem(MF_STRING, 2005, "4");
				_ratingMenu.AppendMenuItem(MF_STRING, 2006, "5");
				if(g_rating!=0)
					_ratingMenu.CheckMenuRadioItem(2001, 2006, 2000+Number(g_rating)+1);
				else
					_ratingMenu.CheckMenuRadioItem(2001, 2006, 2000+1);
				_ratingMenu.AppendTo(_moreMenu, MF_STRING, "评级");
			}
			var quickSearchMenu = window.CreatePopupMenu();
			quickSearchMenu.AppendMenuItem(MF_STRING, 34,"相同标题");
			quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
			quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
			quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
			quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
			quickSearchMenu.AppendTo(_moreMenu, MF_STRING, "快速搜索...");
		}

		var _controlsMenu = window.CreatePopupMenu();
		_controlsMenu.AppendMenuItem(MF_STRING, 3000, "停止");
		if (!fb.IsPlaying) _controlsMenu.CheckMenuItem(3000, true);
		if (fb.IsPlaying && !fb.IsPaused) _controlsMenu.AppendMenuItem(MF_STRING, 3001, "暂停");
		else _controlsMenu.AppendMenuItem(MF_STRING, 3001, "播放");
		_controlsMenu.AppendMenuItem(MF_STRING, 3003, "上一首");
		_controlsMenu.AppendMenuItem(MF_STRING, 3004, "下一首");
		_controlsMenu.AppendMenuItem(MF_STRING, 3005, "随机");
			var _playbackOrder = window.CreatePopupMenu();
			_playbackOrder.AppendMenuItem(MF_STRING, 3007, "默认");
			_playbackOrder.AppendMenuItem(MF_STRING, 3008, "循环（列表）");
			_playbackOrder.AppendMenuItem(MF_STRING, 3009, "循环（单曲）");
			_playbackOrder.AppendMenuItem(MF_STRING, 3010, "随机");
			_playbackOrder.AppendMenuItem(MF_STRING, 3011, "乱序（曲目）");
			_playbackOrder.AppendMenuItem(MF_STRING, 3012, "乱序（专辑）");
			_playbackOrder.AppendMenuItem(MF_STRING, 3013, "乱序（文件夹）");
			if(plman.PlaybackOrder==0) _playbackOrder.CheckMenuItem(3007, true);
			else if(plman.PlaybackOrder==1) _playbackOrder.CheckMenuItem(3008, true);
			else if(plman.PlaybackOrder==2) _playbackOrder.CheckMenuItem(3009, true);
			else if(plman.PlaybackOrder==3) _playbackOrder.CheckMenuItem(3010, true);
			else if(plman.PlaybackOrder==4) _playbackOrder.CheckMenuItem(3011, true);
			else if(plman.PlaybackOrder==5) _playbackOrder.CheckMenuItem(3012, true);
			else if(plman.PlaybackOrder==6) _playbackOrder.CheckMenuItem(3013, true);
			_playbackOrder.AppendMenuItem(MF_STRING, 3024, "随机化当前播放列表");
			_playbackOrder.AppendTo(_controlsMenu, MF_STRING, "顺序");
		_controlsMenu.AppendMenuItem(MF_STRING, 3006, "清空播放队列");
		_controlsMenu.AppendTo(_moreMenu, MF_STRING, "播放");

		if(!properties.displayOpen) {
			var _openMenu = window.CreatePopupMenu();
			_openMenu.AppendMenuItem(MF_STRING, 3025, "打开文件...");
			_openMenu.AppendMenuItem(MF_STRING, 3026, "打开音频 CD...");
			_openMenu.AppendMenuItem(MF_STRING, 3027, "添加文件...");
			_openMenu.AppendMenuItem(MF_STRING, 3028, "添加文件夹...");
			_openMenu.AppendMenuItem(MF_STRING, 3029, "添加位置...");
			_openMenu.AppendTo(_moreMenu, MF_STRING, "打开");
		}

		if(!properties.displayPlayRandom) {
			var _playRandom = window.CreatePopupMenu();
			var checked_item_menu=503;
			_playRandom.AppendMenuItem(MF_STRING, 503, "曲目");
				if(properties.random_function=='200_tracks') checked_item_menu=503;
			_playRandom.AppendMenuItem(MF_STRING, 502, "专辑");
				if(properties.random_function=='20_albums') checked_item_menu=502;
			_playRandom.AppendMenuItem(MF_STRING, 505, "艺术家");
				if(properties.random_function=='1_artist') checked_item_menu=505;

			var genreValue=parseInt(properties.random_function);
				_playRandom.AppendMenuItem(MF_STRING, 504, "流派");
			if((genreValue >= 1000 && genreValue < 2001) || properties.random_function=='1_genre')	checked_item_menu=504;

			var genrePopupMenu = window.CreatePopupMenu();
			createGenrePopupMenu(false, -1, genrePopupMenu);
			genrePopupMenu.AppendTo(_playRandom, MF_STRING, "指定流派");

			_playRandom.CheckMenuRadioItem(502, 505, checked_item_menu);
			_playRandom.AppendTo(_moreMenu, MF_STRING, "随机播放");
		}

		if(!properties.displayScheduler) {
			var _schedulerMenu = window.CreatePopupMenu();
			_schedulerMenu.AppendMenuItem(MF_STRING, 3018, "无操作");
			_schedulerMenu.AppendMenuItem(MF_STRING, 3019, "当前曲目后停止");
			_schedulerMenu.AppendMenuItem(MF_STRING, 3020, "当前曲目后休眠");
			_schedulerMenu.AppendMenuItem(MF_STRING, 3021, "当前曲目后关机");
			_schedulerMenu.AppendMenuItem(MF_STRING, 3022, "播放列表后休眠");
			_schedulerMenu.AppendMenuItem(MF_STRING, 3023, "播放列表后关机");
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
			_schedulerMenu.CheckMenuRadioItem(3018, 3023, checked_item);
			_schedulerMenu.AppendTo(_moreMenu, MF_STRING, "电源计划");
		}

		if(!properties.displayEqualizer)
			_moreMenu.AppendMenuItem(MF_STRING, 3017, "均衡器");

		var _menu_button = window.CreatePopupMenu();
		_menu_button.AppendMenuItem(MF_STRING, 4016, "停止");
		_menu_button.CheckMenuItem(4016, properties.displayStop);
		_menu_button.AppendMenuItem(MF_STRING, 4022, "循环");
		_menu_button.CheckMenuItem(4022, properties.displayRepeat);
		_menu_button.AppendMenuItem(MF_STRING, 4021, "乱序");
		_menu_button.CheckMenuItem(4021, properties.displayShuffle);
		_menu_button.AppendMenuItem(MF_STRING, 4023, "打开");
		_menu_button.CheckMenuItem(4023, properties.displayOpen);
		_menu_button.AppendMenuItem(MF_STRING, 4025, "桌面歌词");
		_menu_button.CheckMenuItem(4025, properties.displayDesktopLyric);
		_menu_button.AppendMenuItem(MF_STRING, 4020, "随机");
		_menu_button.CheckMenuItem(4020, properties.displayPlayRandom);
		_menu_button.AppendMenuItem(MF_STRING, 4017, "均衡器");
		_menu_button.CheckMenuItem(4017, properties.displayEqualizer);
		_menu_button.AppendMenuItem(MF_STRING, 4024, "输出设备和DSP预设");
		_menu_button.CheckMenuItem(4024, properties.displayDevice);		
		_menu_button.AppendMenuItem(MF_STRING, 4018, "评级");
		_menu_button.CheckMenuItem(4018, properties.displayRating);
		_menu_button.AppendMenuItem(MF_STRING, 4019, "电源计划");
		_menu_button.CheckMenuItem(4019, properties.displayScheduler);

		_menu_button.AppendTo(_moreMenu,MF_STRING, "显示按钮");

        idx = _moreMenu.TrackPopupMenu(x,y,0x0008 | 0x0020);

        switch(true) {
			case (idx == 1):
				showNowPlaying();
				break;
            case (idx == 30):
				if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
					main_panel_state.setValue(0)
				}
				quickSearch(fb.GetNowPlaying(),"artist");
                break;
            case (idx == 31):
				if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
					main_panel_state.setValue(0)
				}
				quickSearch(fb.GetNowPlaying(),"album");
                break;
            case (idx == 32):
				if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
					main_panel_state.setValue(0)
				}
				quickSearch(fb.GetNowPlaying(),"genre");
                break;
            case (idx == 33):
				if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
					main_panel_state.setValue(0)
				}
				quickSearch(fb.GetNowPlaying(),"date");
                break;
            case (idx == 34):
				if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
					main_panel_state.setValue(0)
				}
				quickSearch(fb.GetNowPlaying(),"title");
                break;
            case (idx == 502):
                properties.random_function = '20_albums';
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("SetRandom", properties.random_function);
				play_random(properties.random_function);
                break;
            case (idx == 503):
                properties.random_function = '200_tracks';
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("SetRandom", properties.random_function);
				play_random(properties.random_function);
                break;
            case (idx == 504):
                properties.random_function = '1_genre';
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("SetRandom", properties.random_function);
				play_random(properties.random_function);
                break;
            case (idx == 505):
                properties.random_function = '1_artist';
                window.SetProperty("随机函数", properties.random_function);
				window.NotifyOthers("SetRandom", properties.random_function);
				play_random(properties.random_function);
                break;
			case (idx >= 1000 && idx < 2001):
                properties.random_function = idx;
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("SetRandom", properties.random_function);
				play_random(idx);
				break;
            case (idx == 507):
                properties.random_function = 'default';
                window.SetProperty("随机函数", properties.random_function);
                window.NotifyOthers("SetRandom", properties.random_function);
				play_random(properties.random_function);
                break;
            case (idx == 2001):
                applyRatingValue(0);
                break;
            case (idx == 2002):
                applyRatingValue(1);
                break;
            case (idx == 2003):
                applyRatingValue(2);
                break;
            case (idx == 2004):
                applyRatingValue(3);
                break;
            case (idx == 2005):
                applyRatingValue(4);
                break;
            case (idx == 2006):
                applyRatingValue(5);
                break;
            case (idx == 3000):
                fb.Stop();
                break;
            case (idx == 3001):
                fb.PlayOrPause();
                break;
            case (idx == 3003):
                fb.Prev();
                break;
            case (idx == 3004):
                fb.Next();
                break;
            case (idx == 3005):
                fb.Random();
                break;
            case (idx == 3006):
                plman.FlushPlaybackQueue();
                break;
            case (idx >= 3007 && idx <= 3013):
                plman.PlaybackOrder=idx-3007;
                break;

			case (idx == 3017):
				runMainMenuCommand("视图/DSP/均衡器");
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
            case (idx == 3024):
				plman.SortByFormat(plman.ActivePlaylist,"");
                break;
            case (idx == 3025):
				runMainMenuCommand("文件/打开...");
                break;
            case (idx == 3026):
				runMainMenuCommand("文件/打开音频CD...");
                break;
            case (idx == 3027):
				runMainMenuCommand("文件/添加文件...");
                break;
            case (idx == 3028):
				runMainMenuCommand("文件/添加文件夹...");
                break;
            case (idx == 3029):
				runMainMenuCommand("文件/添加位置...");
                break;
            case (idx == 4017):
				properties.displayEqualizer = !properties.displayEqualizer;
				window.SetProperty("显示·均衡器", properties.displayEqualizer);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4018):
				properties.displayRating = !properties.displayRating;
				window.SetProperty("显示·评级", properties.displayRating);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4019):
				properties.displayScheduler = !properties.displayScheduler;
				window.SetProperty("显示·定时关机", properties.displayScheduler);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4020):
				properties.displayPlayRandom = !properties.displayPlayRandom;
				window.SetProperty("显示·随机播放按钮", properties.displayPlayRandom);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4021):
				properties.displayShuffle = !properties.displayShuffle;
				window.SetProperty("显示·随机切换按钮", properties.displayShuffle);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4022):
				properties.displayRepeat = !properties.displayRepeat;
				window.SetProperty("显示·循环按钮", properties.displayRepeat);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4023):
				properties.displayOpen = !properties.displayOpen;
				window.SetProperty("显示·打开按钮", properties.displayOpen);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4025):
				properties.displayDesktopLyric = !properties.displayDesktopLyric;
				window.SetProperty("显示·桌面歌词按钮", properties.displayDesktopLyric);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 4024):
				properties.displayDevice = !properties.displayDevice;
				window.SetProperty("显示·输出设备", properties.displayDevice);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;		
            case (idx == 4016):
				properties.displayStop = !properties.displayStop;
				window.SetProperty("显示·停止按钮", properties.displayStop);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 100):
                window.ShowProperties();
                break;
            case (idx == 101):
                window.ShowConfigure();
                break;
            case (idx == 102):
                reloadPanelSafe();
                break;
			case (idx == 10000):
				g_genre_cache.build_from_library();
				break;
            default:
				return true;
                break;
        }

        _moreMenu = undefined;
		_ratingMenu = undefined;
		_playRandom = undefined;
		_playbackOrder = undefined;
		_controlsMenu = undefined;
		_openMenu = undefined;
        _schedulerMenu = undefined;
		_menu_button = undefined;
        return true;
}
function schedulerMenu(x, y){

        var idx;

		var _schedulerMenu = window.CreatePopupMenu();
		_schedulerMenu.AppendMenuItem(MF_DISABLED, 0, "电源计划：");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3018, "无操作");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3019, "当前曲目后停止");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3020, "当前曲目后休眠");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3021, "当前曲目后关机");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3022, "播放列表后休眠");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3023, "播放列表后关机");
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
		_schedulerMenu.CheckMenuRadioItem(3018, 3023, checked_item);

        idx = _schedulerMenu.TrackPopupMenu(x,y,0x0020);

        switch(true) {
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
            default:
				return true;
                break;
        }

        _schedulerMenu = undefined;
        return true;
}
function draw_controls_menu(x,y){
        var _menu = window.CreatePopupMenu();
        var idx;

		_menu.AppendMenuItem(MF_STRING, 1, "设置...");

		_menu.AppendMenuItem(MF_STRING, 3000, "停止");
		if (fb.IsPlaying && !fb.IsPaused) _menu.AppendMenuItem(MF_STRING, 3001, "暂停");
		else _menu.AppendMenuItem(MF_STRING, 3001, "播放");
		_menu.AppendMenuItem(MF_STRING, 3003, "上一首");
		_menu.AppendMenuItem(MF_STRING, 3004, "下一首");
		_menu.AppendMenuItem(MF_STRING, 3005, "随机");

		_menu.AppendMenuItem(MF_STRING, 3024, "随机化当前播放列表");

		var _playbackOrder = window.CreatePopupMenu();
		_playbackOrder.AppendMenuItem(MF_STRING, 3007, "默认");
		_playbackOrder.AppendMenuItem(MF_STRING, 3008, "循环（列表）");
		_playbackOrder.AppendMenuItem(MF_STRING, 3009, "循环（单曲）");
		_playbackOrder.AppendMenuItem(MF_STRING, 3010, "随机");
		_playbackOrder.AppendMenuItem(MF_STRING, 3011, "乱序（曲目）");
		_playbackOrder.AppendMenuItem(MF_STRING, 3012, "乱序（专辑）");
		_playbackOrder.AppendMenuItem(MF_STRING, 3013, "乱序（文件夹）");
		if(plman.PlaybackOrder==0) _playbackOrder.CheckMenuItem(3007, true);
		else if(plman.PlaybackOrder==1) _playbackOrder.CheckMenuItem(3008, true);
		else if(plman.PlaybackOrder==2) _playbackOrder.CheckMenuItem(3009, true);
		else if(plman.PlaybackOrder==3) _playbackOrder.CheckMenuItem(3010, true);
		else if(plman.PlaybackOrder==4) _playbackOrder.CheckMenuItem(3011, true);
		else if(plman.PlaybackOrder==5) _playbackOrder.CheckMenuItem(3012, true);
		else if(plman.PlaybackOrder==6) _playbackOrder.CheckMenuItem(3013, true);
		_playbackOrder.AppendTo(_menu, MF_STRING, "播放顺序");

		var _schedulerMenu = window.CreatePopupMenu();
		_schedulerMenu.AppendMenuItem(MF_STRING, 3018, "无操作");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3019, "当前曲目后停止");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3020, "当前曲目后休眠");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3021, "当前曲目后关机");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3022, "播放列表后休眠");
		_schedulerMenu.AppendMenuItem(MF_STRING, 3023, "播放列表后关机");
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
		_schedulerMenu.CheckMenuRadioItem(3018, 3023, checked_item);
		_schedulerMenu.AppendTo(_menu, MF_STRING, "电源计划");

		if(fb.IsPlaying){
			var _quickSearchMenu = window.CreatePopupMenu();
			_quickSearchMenu.AppendMenuItem(MF_STRING, 34,"相同标题");
			_quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
			_quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
			_quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
			_quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
			_quickSearchMenu.AppendTo(_menu, MF_STRING, "快速搜索...");			
			_menu.AppendMenuItem(MF_STRING, 2, "属性");
		}
		
		if(utils.IsKeyPressed(VK_SHIFT)) {
			_menu.AppendMenuItem(MF_STRING, 100, "属性 ");
			_menu.AppendMenuItem(MF_STRING, 101, "配置...");
			_menu.AppendMenuItem(MF_STRING, 102, "重新加载");
		}
        idx = _menu.TrackPopupMenu(x,y,0x0020);
        switch(true) {
			case (idx == 1):
				draw_settings_menu(x,y);
                break;
			case (idx == 2):
				runContextCommand("属性", fb.GetNowPlaying());
			break;		
		case (idx == 30):
			if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
				main_panel_state.setValue(0)
			}
			quickSearch(fb.GetNowPlaying(),"artist");
			break;
		case (idx == 31):
			if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
				main_panel_state.setValue(0)
			}
			quickSearch(fb.GetNowPlaying(),"album");
			break;
		case (idx == 32):
			if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
				main_panel_state.setValue(0)
			}
			quickSearch(fb.GetNowPlaying(),"genre");
			break;
		case (idx == 33):
			if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
				main_panel_state.setValue(0)
			}
			quickSearch(fb.GetNowPlaying(),"date");
			break;
		case (idx == 34):
			if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
				main_panel_state.setValue(0)
			}
			quickSearch(fb.GetNowPlaying(),"title");
			break;		
            case (idx == 3000):
                fb.Stop();
                break;
            case (idx == 3001):
                fb.PlayOrPause();
                break;
            case (idx == 3003):
                fb.Prev();
                break;
            case (idx == 3004):
                fb.Next();
                break;
            case (idx == 3005):
                fb.Random();
                break;
            case (idx >= 3007 && idx <= 3013):
                plman.PlaybackOrder=idx-3007;
                break;
            case (idx == 3024):
				plman.SortByFormat(plman.PlayingPlaylist,"");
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
            case (idx == 100):
                window.ShowProperties();
                break;
            case (idx == 101):
                window.ShowConfigure();
                break;
            case (idx == 102):
                reloadPanelSafe();
                break;
            default:
				return true;
                break;
        }
        _menu = undefined;
		_quickSearchMenu = undefined;
		_playbackOrder = undefined;
        _schedulerMenu = undefined;
        return true;
}
function draw_settings_menu(x,y){
        var _menu = window.CreatePopupMenu();
        var _menu_button = window.CreatePopupMenu();
		var _menu_slider = window.CreatePopupMenu();
		var _menu_track_infos = window.CreatePopupMenu();		
        var idx;

		_menu.AppendMenuItem(MF_STRING, 3027, "加宽控制栏");
		_menu.CheckMenuItem(3027,!mini_controlbar.isActive());		
		var custom_rows = properties.custom_firstRow!=""||properties.custom_secondRow!="";
		_menu_track_infos.AppendMenuItem(MF_STRING, 3015, properties.showTrackInfo?"隐藏":"显示");
		_menu_track_infos.AppendMenuItem(properties.showTrackInfo?MF_STRING:MF_GRAYED, 3040, "曲目详情双行显示");
		_menu_track_infos.CheckMenuItem(3040,!mini_controlbar.isActive() && properties.twoLinesDetails);		
        _menu_track_infos.AppendMenuItem(properties.showTrackInfo&&!custom_rows?MF_STRING:MF_GRAYED, 9001, "显示曲目标题前缀（碟号.音轨号）");
		_menu_track_infos.CheckMenuItem(9001, properties.showTrackPrefix);
        _menu_track_infos.AppendMenuItem(properties.showTrackInfo?MF_STRING:MF_GRAYED, 3031, "自定义...");
		_menu_track_infos.CheckMenuItem(3031, custom_rows);
        if(custom_rows) _menu_track_infos.AppendMenuItem(properties.showTrackInfo?MF_STRING:MF_GRAYED, 3032, "重置");		
		_menu_track_infos.AppendTo(_menu,MF_STRING, "曲目详情");
		
		_menu.AppendMenuItem(MF_STRING, 3030, "始终显示音量条");
		_menu.CheckMenuItem(3030, properties.volumeA1waysVisible);		
		_menu.AppendMenuItem(MF_STRING, 3016, "显示当前播放封面");
		_menu.CheckMenuItem(3016, (layout_state.isEqual(0)?coverpanel_state_big.isActive():coverpanel_state_mini.isActive()));
		_menu.AppendMenuItem(MF_STRING, 3041, "滑条使用封面取色");
		_menu.CheckMenuItem(3041, properties.sliderSchemeFromCover);
		_menu_slider.AppendMenuItem(MF_STRING, 3024, "圆形");
		_menu_slider.CheckMenuItem(3024, properties.cursor_style==0);
		_menu_slider.AppendMenuItem(MF_STRING, 3025, "实心圆盘");
		_menu_slider.CheckMenuItem(3025, properties.cursor_style==1);
		_menu_slider.AppendMenuItem(MF_STRING, 3026, "悬停时显示实心圆盘");
		_menu_slider.CheckMenuItem(3026, properties.cursor_style==2);
		_menu_slider.AppendTo(_menu,MF_STRING, "滑块光标");
		_menu_button.AppendMenuItem(MF_STRING, 3028, "停止");
		_menu_button.CheckMenuItem(3028, properties.displayStop);
		_menu_button.AppendMenuItem(MF_STRING, 3022, "循环");
		_menu_button.CheckMenuItem(3022, properties.displayRepeat);
		_menu_button.AppendMenuItem(MF_STRING, 3021, "乱序");
		_menu_button.CheckMenuItem(3021, properties.displayShuffle);
		_menu_button.AppendMenuItem(MF_STRING, 3020, "随机");
		_menu_button.CheckMenuItem(3020, properties.displayPlayRandom);		
		_menu_button.AppendMenuItem(MF_STRING, 3023, "打开");
		_menu_button.CheckMenuItem(3023, properties.displayOpen);
		_menu_button.AppendMenuItem(MF_STRING, 3033, "桌面歌词");
		_menu_button.CheckMenuItem(3033, properties.displayDesktopLyric);
		_menu_button.AppendMenuItem(MF_STRING, 3029, "输出设备和DSP预设");
		_menu_button.CheckMenuItem(3029, properties.displayDevice);				
		_menu_button.AppendMenuItem(MF_STRING, 3017, "均衡器");
		_menu_button.CheckMenuItem(3017, properties.displayEqualizer);	
		_menu_button.AppendMenuItem(MF_STRING, 3018, "评级");
		_menu_button.CheckMenuItem(3018, properties.displayRating);
		_menu_button.AppendMenuItem(MF_STRING, 3019, "电源计划");
		_menu_button.CheckMenuItem(3019, properties.displayScheduler);

		_menu_button.AppendTo(_menu,MF_STRING, "显示按钮");

		idx = _menu.TrackPopupMenu(x,y,0x0020);
        switch(true) {
			case (idx == 3015):
				if(layout_state.isEqual(0)){
					showtrackinfo_big.toggleValue();
					properties.showTrackInfo = showtrackinfo_big.isActive();
				} else {
					showtrackinfo_small.toggleValue();
					properties.showTrackInfo = showtrackinfo_small.isActive();
				}
				build_buttons();
				get_colors();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;
            case (idx == 3016):
				if(layout_state.isEqual(0)) coverpanel_state_big.toggleValue();
				else coverpanel_state_mini.toggleValue();
                break;
            case (idx == 3017):
				properties.displayEqualizer = !properties.displayEqualizer;
				window.SetProperty("显示·均衡器", properties.displayEqualizer);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3029):
				properties.displayDevice = !properties.displayDevice;
				window.SetProperty("显示·输出设备", properties.displayDevice);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;					
            case (idx == 3018):
				properties.displayRating = !properties.displayRating;
				window.SetProperty("显示·评级", properties.displayRating);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3019):
				properties.displayScheduler = !properties.displayScheduler;
				window.SetProperty("显示·定时关机", properties.displayScheduler);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3020):
				properties.displayPlayRandom = !properties.displayPlayRandom;
				window.SetProperty("显示·随机播放按钮", properties.displayPlayRandom);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3021):
				properties.displayShuffle = !properties.displayShuffle;
				window.SetProperty("显示·随机切换按钮", properties.displayShuffle);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3022):
				properties.displayRepeat = !properties.displayRepeat;
				window.SetProperty("显示·循环按钮", properties.displayRepeat);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3023):
				properties.displayOpen = !properties.displayOpen;
				window.SetProperty("显示·打开按钮", properties.displayOpen);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3033):
				properties.displayDesktopLyric = !properties.displayDesktopLyric;
				window.SetProperty("显示·桌面歌词按钮", properties.displayDesktopLyric);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3024):
				properties.cursor_style = 0;
				window.SetProperty("显示·滑块样式", properties.cursor_style);
				build_images();
				adapt_display_to_layout();
				window.Repaint();
                break;
            case (idx == 3025):
				properties.cursor_style = 1;
				window.SetProperty("显示·滑块样式", properties.cursor_style);
				build_images();
				adapt_display_to_layout();
				window.Repaint();
                break;
            case (idx == 3026):
				properties.cursor_style = 2;
				window.SetProperty("显示·滑块样式", properties.cursor_style);
				build_images();
				adapt_display_to_layout();
				window.Repaint();
                break;
            case (idx == 3027):
				mini_controlbar.toggleValue(1);
				build_buttons();
				get_text();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;
            case (idx == 3040):
				if(mini_controlbar.isActive()) {
					mini_controlbar.toggleValue(1);
					properties.twoLinesDetails = true;
				} else {
					properties.twoLinesDetails = !properties.twoLinesDetails;
				}
				window.SetProperty("显示·信息显示两行", properties.twoLinesDetails);
				build_buttons();
				get_text();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;				
            case (idx == 3028):
				properties.displayStop = !properties.displayStop;
				window.SetProperty("显示·停止按钮", properties.displayStop);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
				 pushControlStateNow();
                break;
            case (idx == 3041):
				properties.sliderSchemeFromCover = !properties.sliderSchemeFromCover;
				window.SetProperty("滑块·使用封面取色", properties.sliderSchemeFromCover);
				g_sliderScheme.key = "";
				g_sliderScheme.loaded = false;
				get_colors();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;
            case (idx == 3030):
				properties.volumeA1waysVisible = !properties.volumeA1waysVisible;
				VolumeSliderActive = properties.volumeA1waysVisible;
				window.SetProperty("显示·始终显示音量条", properties.volumeA1waysVisible);
				build_buttons();
				adapt_display_to_layout();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;			
			case (idx == 3031):
				try {
					customControlDetails("自定义显示字段"
										,"<div class='titleBig'>自定义显示字段</div><div class='separator'></div><br/>为每一行显示内容输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。<br/><a href=\"http://tinyurl.com/lwhay6f\" target=\"_blank\">点击此处</a> 了解 foobar 标题格式化。 (http://tinyurl.com/lwhay6f)<br/>"
										,''
										,'第一行（默认 %title% - %artist%）：##第二行，启用该选项时显示（默认 %album% (%date%)）：'
										,properties.custom_firstRow+'##'+properties.custom_secondRow);
					properties.tf_custom_firstRow = fb.TitleFormat(properties.custom_firstRow);
					properties.tf_custom_secondRow = fb.TitleFormat(properties.custom_secondRow);
					get_text();
					window.Repaint();
				} catch (e) {
				}
				break;				
            case (idx == 3032):
				properties.custom_firstRow = "";
				properties.custom_secondRow = "";				
				window.SetProperty("显示·自定义第一行", "");
				window.SetProperty("显示·自定义第二行", "");			
				properties.tf_custom_firstRow = fb.TitleFormat(properties.custom_firstRow);
				properties.tf_custom_secondRow = fb.TitleFormat(properties.custom_secondRow);
				get_text();
				window.Repaint();
                break;						
            case (idx == 9001):
                properties.showTrackPrefix = !properties.showTrackPrefix;
                window.SetProperty("显示·曲目标题前缀", properties.showTrackPrefix);
                build_buttons();
				adapt_display_to_layout();
				get_text();
				on_size(window.Width, window.Height);
				window.Repaint();
                break;                
            default:		
				return true;
        }

        try { window.NotifyOthers("ts_control_refresh", 1); } catch (eTRC) {   }
        _menu = undefined;
		_menu_track_infos = undefined;
		_menu_button = undefined;
        return true;
}
// ===================================================== // Buttons standard function

function SimpleButton(x, y, w, h, text, tooltip_text, fonDown, fonUp, fonDbleClick, N_img, H_img, state) {
    this.state = state ? state : ButtonStates.normal;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.hide = false;
    this.text = text;
    this.tooltip_text = tooltip_text;
    this.fonDown = fonDown;
    this.fonUp = fonUp;
    this.fonDbleClick = fonDbleClick;
    this.N_img = N_img;
    this.H_img = H_img;
    this.D_img = H_img;
	this.cursor = IDC_ARROW;
	this.tooltip_activated = false;
    this.containXY = function (x, y) {
		if(this.x<0) return (window.Width+this.x <= x) && (x <= window.Width + this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
        else return (this.x <= x) && (x <= this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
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
    this.Togglehide = function () {
		this.hide = !this.hide;
    }
    this.draw = function (gr) {

		if(this.x<0) var real_x_position = window.Width+this.x;
		else var real_x_position = +this.x;

        if (this.state == ButtonStates.hide || this.hide) return;
        if(this.ratingGlyph){
            var rgf = rating_glyph_font(ctl_px(21));
            if(!rgf) return;
            if(this.state == ButtonStates.hover || this.state == ButtonStates.down) draw_hover_circle(gr, this, real_x_position, this.y, this.w, this.h);
            var rcol = colors.normal_txt;
            gr.DrawText(RATING_GLYPHS.empty, rgf, rcol,
                real_x_position, this.y, this.w, this.h,
                DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
            var rnf = rating_num_font(ctl_px(8));
            if(rnf) gr.DrawText(String(rating_value()), rnf, rcol,
                real_x_position, this.y, this.w, this.h,
                DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
            return;
        }
        b_img=this.N_img;
        if(this.text=="循环"){
            if(plman.PlaybackOrder==1 || plman.PlaybackOrder==4){
				this.N_img=repeat_all;
				this.H_img=repeat_all_hover;
			} else if(plman.PlaybackOrder==2) {
				this.N_img=repeat_track;
				this.H_img=repeat_track_hover;
			} else if(plman.PlaybackOrder==0 && properties.playandrandom) {
				this.N_img=repeat_random;
				this.H_img=repeat_random_hover;
			} else {
				this.N_img=repeat_img;
				this.H_img=repeat_img_hover;
			}
            this.D_img=this.H_img;
        }
        else if(this.text=="乱序"){
            if(plman.PlaybackOrder==3 || plman.PlaybackOrder==4 || plman.PlaybackOrder==5 || plman.PlaybackOrder==6) {
				this.N_img=shuffle_img;
				this.H_img=shuffle_img_hover;
			}
            else {
				this.N_img=shuffle_off;
				this.H_img=shuffle_off_hover;
			}
            this.D_img=this.H_img;
        }
        else if(this.text=="播放" && (layout_state.isEqual(0) || showtrackinfo_small.isActive())){
            if(!fb.IsPaused && fb.IsPlaying){
                this.N_img=pause_img;
                this.H_img=pause_img_hover;
                this.D_img=pause_img_hover;
            } else {
                this.N_img=play_img;
                this.H_img=play_img_hover;
                this.D_img=play_img_hover;
            }
        }
        else if(this.text=="播放"){
            if(!fb.IsPaused && fb.IsPlaying){
                this.N_img=mini_pause_img;
                this.H_img=mini_pause_img_hover;
                this.D_img=mini_pause_img_hover;
            }else{
                this.N_img=mini_play_img;
                this.H_img=mini_play_img_hover;
                this.D_img=mini_play_img_hover;
            }
        }
        else if(this.text=="Playmini"){
            if(!fb.IsPaused && fb.IsPlaying){
                this.N_img=mini_pause_img;
                this.H_img=mini_pause_img_hover;
                this.D_img=mini_pause_img_hover;
            }else{
                this.N_img=mini_play_img;
                this.H_img=mini_play_img_hover;
                this.D_img=mini_play_img_hover;
            }
        } else if(this.text=="音量" && !properties.volumeA1waysVisible){
			if (volume_vars.gradvolume<=0.1) {
				this.N_img=mute_img;
				this.H_img=mute_img_hover;
				this.D_img=mute_img_hover;
			} else if (volume_vars.gradvolume<=0.3) {
				this.N_img=volume1_img;
				this.H_img=volume1_img_hover;
				this.D_img=volume1_img_hover;
			} else if (volume_vars.gradvolume<=0.5) {
				this.N_img=volume2_img;
				this.H_img=volume2_img_hover;
				this.D_img=volume2_img_hover;
			} else if (volume_vars.gradvolume<=0.8) {
				this.N_img=volume3_img;
				this.H_img=volume3_img_hover;
				this.D_img=volume3_img_hover;
			} else {
				this.N_img=volume4_img;
				this.H_img=volume4_img_hover;
				this.D_img=volume4_img_hover;
			}
        } else if(this.text=="音量"){
			if (volume_vars.gradvolume<=0.1) {
				this.N_img=mute_img_mini;
				this.H_img=mute_img_hover_mini;
				this.D_img=mute_img_hover_mini;
			} else {
				this.N_img=volume_img_mini;
				this.H_img=volume_img_hover_mini;
				this.D_img=volume_img_hover_mini;
			}
        }
		
        switch (this.state) {
			case ButtonStates.normal:
				b_img=this.N_img;
				break;
			case ButtonStates.hover:
				b_img=this.H_img;
				break;
			case ButtonStates.down:
				b_img=this.D_img;
				break;
			case ButtonStates.hide:
				return;
        }
        if(this.text == "音量"){
			var vgf = volume_glyph_font();
			if(!vgf) return;
			if(vgf){
				if(this.state == ButtonStates.hover || this.state == ButtonStates.down) draw_hover_circle(gr, this, real_x_position, this.y, this.w, this.h);
				var vcol = colors.normal_txt;
				gr.DrawText(volume_glyph_for_level(volume_vars.gradvolume), vgf, vcol,
					real_x_position, this.y, this.w, this.h,
					DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
				return;
			}
        }
        if(this.transportGlyph){
			var tgf = transport_glyph_font(this.transportGlyphSize);
			if(!tgf) return;
			if(tgf){
				var tg = this.transportGlyph;
				if(this.text == "播放"){
					tg = (!fb.IsPaused && fb.IsPlaying) ? this.transportGlyphPause : this.transportGlyph;
				}
				if(this.state == ButtonStates.hover || this.state == ButtonStates.down) draw_hover_circle(gr, this, real_x_position, this.y, this.w, this.h);
				var tcol = colors.normal_txt;
				gr.DrawText(tg, tgf, tcol, real_x_position, this.y, this.w, this.h,
					DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
				return;
			}
        }
        if(this.buttonGlyph){
			var rgf = right_glyph_font();
			if(!rgf) return;
			if(rgf){
				if(!this.noHoverBg && (this.state == ButtonStates.hover || this.state == ButtonStates.down)) draw_hover_circle(gr, this, real_x_position, this.y, this.w, this.h);
				var rcol = colors.normal_txt;
				if(this.noHoverBg && (this.state == ButtonStates.hover || this.state == ButtonStates.down)) rcol = colors.full_txt;
				if(this.text == "乱序"){
					var shuffle_on = (plman.PlaybackOrder==3 || plman.PlaybackOrder==4 || plman.PlaybackOrder==5 || plman.PlaybackOrder==6);
					this.buttonGlyph = shuffle_on ? RIGHT_GLYPHS.shuffleOn : RIGHT_GLYPHS.shuffleOff;
					rcol = shuffle_on ? colors.normal_txt : colors.normal_txt_secondary;
				}
				if(this.text == "循环"){
					var po = plman.PlaybackOrder;
					if(po == 2) this.buttonGlyph = RIGHT_GLYPHS.repeatOne;
					else if(po == 1 || po == 4 || (po == 0 && properties.playandrandom)) this.buttonGlyph = RIGHT_GLYPHS.repeatAll;
					else this.buttonGlyph = RIGHT_GLYPHS.repeatOff;
					var repeat_on = (po==1 || po==2 || po==4) || (po==0 && properties.playandrandom);
					rcol = repeat_on ? colors.normal_txt : colors.normal_txt_secondary;
				}
				if(this.text == "桌面歌词"){
					rcol = properties.desktopLyricOn ? colors.normal_txt : colors.normal_txt_secondary;
				}
				gr.DrawText(this.buttonGlyph, rgf, rcol, real_x_position, this.y, this.w, this.h,
					DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
				return;
			}
        }
        if(!b_img) return;
        switch (this.state) {
			case ButtonStates.normal:
				gr.DrawImage(b_img, real_x_position, this.y, this.w, this.h, 0, 0, b_img.Width, b_img.Height,0,255);
				break;
			default:
				gr.DrawImage(b_img, real_x_position, this.y, this.w, this.h, 0, 0, b_img.Width, b_img.Height,0,255);
				break;
        }
    }

    this.onClick = function () {
        this.fonDown && this.fonDown();
    }
    this.onDbleClick = function () {
		if(this.fonDbleClick) {this.fonDbleClick();}
		else {
			this.onMouse('lbtn_up',x,y);
		}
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
					if(this.text=='Repeat'){
						var tooltip_text = get_repeat_tooltip();
					} else var tooltip_text = this.tooltip_text;
					g_tooltip.ActivateDelay(tooltip_text, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, this.text);
					this.tooltip_activated = true;
				} else if(this.tooltip_activated && this.state!=ButtonStates.hover && g_tooltip.activeZone == this.text){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;
		}
    }
}
function get_repeat_tooltip(){
	if(plman.PlaybackOrder==0 && properties.playandrandom) {
		var tooltip_text = 'Play tracks of the same genre at the end of playlist';
	} else if(plman.PlaybackOrder==0){
		var tooltip_text = 'Default order';
	} else if(plman.PlaybackOrder==1) {
		var tooltip_text = 'Repeat all';
	} else if(plman.PlaybackOrder==2) {
		var tooltip_text = 'Repeat current';
	} else if(plman.PlaybackOrder==3) {
		var tooltip_text = 'Random';
	} else if(plman.PlaybackOrder==4) {
		var tooltip_text = 'Random';
	} else if(plman.PlaybackOrder==5) {
		var tooltip_text = 'Random';
	} else if(plman.PlaybackOrder==6) {
		var tooltip_text = 'Random';
	} else {
		var tooltip_text = this.tooltip_text;
	}
	return tooltip_text;
}
function drawAllButtons(gr) {
    for (var i in buttons) {
        buttons[i].draw(gr);
    }
    for (var i in buttons_right) {
        buttons_right[i].draw(gr);
    }
	if(is_over_panel && layout_state.isEqual(1)){
		for (var i in buttons_mini) {
			buttons_mini[i].draw(gr);
		}
	}
}

function chooseButton(x, y) {
    for (var i in buttons) {
        if (buttons[i].containXY(x, y) && buttons[i].state != ButtonStates.hide && !buttons[i].hide) return buttons[i];
    }
    for (var i in buttons_right) {
        if (buttons_right[i].containXY(x, y) && buttons_right[i].state != ButtonStates.hide && !buttons_right[i].hide) return buttons_right[i];
    }
    for (var i in buttons_mini) {
        if (buttons_mini[i].containXY(x, y) && buttons_mini[i].state != ButtonStates.hide && !buttons_mini[i].hide) return buttons_mini[i];
    }
    return null;
}

//=================================================// Cover Tools

function on_init(){
	g_cursor = new oCursor();
	g_panel = new oPanel();
	get_font();
	get_colors();	
	g_tooltip = new oTooltip('g_tooltip');
	g_genre_cache = new oGenreCache();
	g_image_cache = new oImageCache();
	g_resizing = new Resizing();
	evalTimeDisplayed();
	get_text();
	fb.StopAfterCurrent = false;
	setSchedulerText();
}
on_init();

