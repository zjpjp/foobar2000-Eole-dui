﻿window.DrawMode = 0;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }
var colors = {};
var properties = {
	panelName: 'trackinfo',
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
	showVisualization: window.GetProperty("显示可视化", true),
	innerCircle: window.GetProperty("显示内圈", true),
	showTrackInfo: window.GetProperty("显示曲目信息", false),
    random_function: window.GetProperty("随机函数", "default"),
	darklayout: window.GetProperty("显示·主布局深色", true),
    minimode_dark_theme: window.GetProperty("迷你模式·深色主题", true),
    library_dark_theme: window.GetProperty("媒体库·深色主题", true),
    visualization_dark_theme: window.GetProperty("可视化·深色主题", true),
    playlists_dark_theme: window.GetProperty("播放列表·深色主题", false),
    bio_dark_theme: window.GetProperty("艺术家简介·深色主题", true),
    single_click_action: window.GetProperty("属性·单击动作", 0),
    dble_click_action: window.GetProperty("属性·双击动作", 0),
	deleteSpecificImageCache : window.GetProperty("封面·待删除缓存的键(下次启动)", ""),
	forcedarklayout: window.GetProperty("显示·强制深色布局", false),
	follow_cursor: window.GetProperty("显示·封面跟随光标", false),
	circleMode: window.GetProperty("显示·圆形模式", true),
	roundedMode: window.GetProperty("显示·圆角封面", false),
	roundedRadius: 50,
	doubleRowText: window.GetProperty("显示·双行文本", false),
	customInfos: window.GetProperty("显示·信息格式化", ""),	
	showRating: window.GetProperty("显示·显示评级", true),
	showSpectrum: window.GetProperty("显示·曲目信息频谱", true),
	tintOnHover : true,
	coverNoPadding : window.GetProperty("显示·封面无留白", true),
	disableCoverCache : window.GetProperty("显示·禁用封面缓存", false),
	rawBitmap: false,
	panelFontAdjustement: -1,      
	showInfos:true,
}
if(properties.single_click_action>1) properties.single_click_action=1;

var track_infos_height = eolePx(88);
var rating_height = eolePx(12);
var TI_SPEC_GAP = eolePx(5);
var track_infos_margin_top = 0;
var visu_margin_left = 0;
var g_genre_cache = null;
var cover_path="";
var Visualization_top_m=18;
var height_bar_1,height_bar_2,height_bar_3;
var coef_bar_1, coef_bar_2, coef_bar_3;
var direction_bar_1,direction_bar_2,direction_bar_3;
var bar_margin = 4;
var bar_width=2;
var height_bar_max=20;
var bar_height_min=1;
var b_img;
var images = {};
var buttons = {};
var animationTimer = false;
var randomBtnTimer = false;
var animationStartTime = 0;
var animationCounter = 0;
var Randomsetfocus=false;
var g_avoid_on_focus_change = false;
var g_avoid_metadb_updated = false;
var focus_on_now_playing = false;
var ww = 0,
    wh = 0;
var cur_btn = null;
var g_down = false;
var g_dble_click = false;

var Update_Required_function = "";
var rating_x, imgw = 19.5,
	imgh = imgw;
var is_hover_rating = false;
var rating_hover_id = false;
var rbutton = Array();
var rating_spacing = 0;

var g_dragndrop_x = 0;
var g_dragndrop_y = 0;
var g_dragndrop_timer = false;
var g_dragndrop_targetPlaylistId = -1;
timers = {
    waitForRandomization: false,
    SetRating: false,
    hideVolume: false,
};
function ti_rating_expr(){
	return globalProperties.use_ratings_file_tags ? "$meta(rating)" : "%rating%";
}
function ti_defaultinfos_tf(){
	return fb.TitleFormat(ti_rating_expr() + " ^^ $if2(%title%,) ^^ $if2(%artist%,)$if(%album%,  |  %album%,)$if(%date%,' ('%date%')') ^^ %codec%$if(%codec_profile%, | %codec_profile%)$if(%bitrate%, | %bitrate%K) ^^ $if2(%play_count%,0)");
}
g_tfo = {
	rating: fb.TitleFormat(ti_rating_expr()),
	title: fb.TitleFormat("$if2(%title%,)"),
	artist: fb.TitleFormat("$if2(%artist%,)"),
	album: fb.TitleFormat("$if(%album%,  |  %album%,)"),
	bitrate: fb.TitleFormat("$if(%codec_profile%, | %codec_profile% | %bitrate%,  | %bitrate%)"),
	defaultinfos: ti_defaultinfos_tf(),
}
function setCustominfos(){
	g_tfo.customInfos = fb.TitleFormat(ti_rating_expr() + " ^^ $if2(%title%,) ^^ "+properties.customInfos);
}
setCustominfos();
function trackInfoCoverIsNowPlaying(){
	try {
		if (g_cover && g_cover.isPlaying && g_cover.isPlaying()) return true;
	} catch (ePN0) {   }
	try {
		var np = fb.GetNowPlaying();
		if (isValidHandle(np) && g_cover && isValidHandle(g_cover.metadb) && g_cover.metadb.Compare(np)) return true;
	} catch (ePN1) {   }
	return false;
}
var g_ti_cover_glyph_rgb_src = null;
var g_ti_cover_glyph_rgb = null;
function trackInfoCoverGlyphIsDark(){
	try {
		if (g_cover && g_cover.isSetArtwork && g_cover.isSetArtwork()) {
			var img = g_cover.resized ? g_cover.artwork_resized : g_cover.artwork;
			if (img) {
				if (img !== g_ti_cover_glyph_rgb_src) {
					g_ti_cover_glyph_rgb_src = img;
					g_ti_cover_glyph_rgb = eoleCoverSampleRGB(img);
				}
				if (g_ti_cover_glyph_rgb) {
					var overlayActive = properties.tintOnHover && (g_cover.isHover || (typeof buttons !== 'undefined' && buttons && ((buttons.PlayPause && buttons.PlayPause.state != ButtonStates.hide) || (buttons.NowPlaying && buttons.NowPlaying.state != ButtonStates.hide) || (buttons.Random && buttons.Random.state != ButtonStates.hide))));
					var overlay = overlayActive ? colors.overlay_on_hover : null;
					var sampled = eoleCoverIsDarkFromRGB(g_ti_cover_glyph_rgb, overlay);
					if (sampled !== null && typeof sampled !== 'undefined') return sampled;
				}
			}
		}
	} catch (eTIG0) {   }
	return !!properties.darklayout;
}
function trackInfoCoverGlyphColor(){
	return trackInfoCoverGlyphIsDark() ? GetGrey(215) : GetGrey(45);
}
function trackInfoDrawNowPlayingBars(gr, x, y, color){
	var xpos = 25, ypos = 40, img_h_add = 4;
	var h1 = 8 + img_h_add, h2 = 18 + img_h_add, h3 = 12 + img_h_add, h4 = 7 + img_h_add;
	gr.FillSolidRect(x + xpos, y + ypos - h1, bar_width, h1, color);
	gr.FillSolidRect(x + xpos + bar_margin + bar_width, y + ypos - h2, bar_width, h2, color);
	gr.FillSolidRect(x + xpos + bar_margin * 2 + bar_width * 2, y + ypos - h3, bar_width, h3, color);
	gr.FillSolidRect(x + xpos + bar_margin * 3 + bar_width * 3, y + ypos - h4, bar_width, h4, color);
}
function setButtons(){
	buttons = {
		PlayPause: new SimpleButton(ww/2-images.pause_img.Width/2,wh/2-images.pause_img.Height/2, images.pause_img.Width, 74, "PlayPause", "", function () {
			if (trackInfoCoverIsNowPlaying()) {
				fb.PlayOrPause();
			} else if (g_cover.playlistIndex >= 0 && g_cover.metadb) {
				if(g_infos.tracklist){
					sendandplayPlaybackPlaylist(g_infos.tracklist);
				} else {
					plman.PlayingPlaylist = g_cover.playlistIndex;
					plman.SetPlaylistFocusItemByHandle(g_cover.playlistIndex, g_cover.metadb);
					plman.ActivePlaylist = g_cover.playlistIndex;
					if(fb.IsPaused) fb.Stop();
					plman.FlushPlaybackQueue();
					runContextCommand("Add to playback queue", g_cover.metadb);
					fb.Play();
				}
			}
		}, function () {
			if (trackInfoCoverIsNowPlaying() && !fb.IsPaused) fb.Pause();
		}, images.pause_img, images.pause_img),
		NowPlaying: new SimpleButton(ww/2-images.pause_img.Width/2,wh/2-images.pause_img.Height/2, images.pause_img.Width, 74, "NowPlaying", "显示正在播放", function () {
			fw_notify("FocusOnNowPlaying",fb.GetNowPlaying());
			fw_onBusMessage("FocusOnNowPlaying",fb.GetNowPlaying())
		},function () {
			showNowPlaying(true);
		},images.nowplaying_img,images.nowplaying_img),
		Random: new SimpleButton( ww/2-images.pause_img.Width/2, wh/2-images.pause_img.Height/2, 74, 74, "Random", "随机播放", function () {
			play_random(properties.random_function);
		},null,images.random_img_mini,images.random_img_mini)
	}
}

function adaptButtons(){
	if(layout_state.isEqual(0)) {
		buttons.Random.N_img = images.random_img;
		buttons.Random.H_img = images.random_img;
		buttons.Random.D_img = images.random_img;
	} else {
		buttons.Random.N_img = images.random_img_mini;
		buttons.Random.H_img = images.random_img_mini;
		buttons.Random.D_img = images.random_img_mini;
	}
	if(buttons.NowPlaying){
		buttons.NowPlaying.N_img = images.nowplaying_img;
		buttons.NowPlaying.H_img = images.nowplaying_img;
		buttons.NowPlaying.D_img = images.nowplaying_img;
	}
}
function positionButtons(){
    for (var i in buttons) {
		buttons[i].w = g_cover.w_resized;
		buttons[i].h = g_cover.h_resized;
		buttons[i].x = g_cover.x;
		buttons[i].y = g_cover.y;
    }
}
function SimpleButton(x, y, w, h, text, tooltip_text, fonClick, fonDbleClick, N_img, H_img, state) {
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
	this.tooltip_activated = false;
    this.tooltip_text = tooltip_text;

    this.containXY = function (x, y) {
        return (this.x <= x) && (x <= this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
    }
    this.changeState = function (state) {
        var old = this.state;
        this.state = state;
        return old;
    }
	this.setButtonState = function () {
        if(this.text=='Random'){
            if((!Randomsetfocus) || !fb.IsPlaying){
                this.state = ButtonStates.hide;return;
            } else this.state = ButtonStates.normal;
        } else if(this.text=='PlayPause'){
            var showing_now = trackInfoCoverIsNowPlaying();
            var can_show = g_cover.isHover || (showing_now && fb.IsPaused);
            if(properties.single_click_action == 1 || !can_show || Randomsetfocus || g_cover.playlistIndex<0 || !g_cover.metadb){
                this.state = ButtonStates.hide;return;
            }
            var use_pause_icon = showing_now && fb.IsPlaying && !fb.IsPaused;
            var img;
            if(use_pause_icon){
                img = layout_state.isEqual(0) ? images.pause_img : images.mini_pause_img;
            } else {
                img = images.play_img;
            }
            this.N_img = img;
            this.H_img = img;
            this.D_img = img;
            this.tooltip_text = showing_now ? (fb.IsPaused ? "继续播放" : "暂停播放") : "从这里播放";
            if(this.state != ButtonStates.hover && this.state != ButtonStates.down)
                this.state = ButtonStates.normal;
        } else if(this.text=='NowPlaying'){
            var can_show_np = properties.single_click_action == 1 && g_cover.isHover && !Randomsetfocus && g_cover.playlistIndex >= 0 && g_cover.metadb && fb.IsPlaying;
            if(!can_show_np){
                this.state = ButtonStates.hide;return;
            }
            this.N_img = images.nowplaying_img;
            this.H_img = images.nowplaying_img;
            this.D_img = images.nowplaying_img;
            if(this.state != ButtonStates.hover && this.state != ButtonStates.down)
                this.state = ButtonStates.normal;
        }
	}
    this.draw = function (gr) {
        b_img=this.N_img;
        var opacity=255;

		this.setButtonState();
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

        if (b_img && b_img.nowplaying) {
            if (opacity <= 0) return;
            trackInfoDrawNowPlayingBars(gr,
                this.x + Math.round((this.w - (b_img.Width || 68)) / 2),
                this.y + Math.round((this.h - (b_img.Height || 68)) / 2),
                trackInfoCoverGlyphColor());
            return;
        }

        if (b_img && b_img.glyph) {
            if (opacity <= 0) return;
            var gf = buttonGlyphFont(eoleGlyphPx(b_img.size || 26));
            if (!gf) return;
            var gw = eoleGlyphPx(b_img.Width || 68), gh = eoleGlyphPx(b_img.Height || 68);
            var glyph_color = trackInfoCoverGlyphColor();
            gr.DrawText(String.fromCharCode(b_img.glyph), gf, b_img.color == 'btns' ? glyph_color : colors.normal_txt,
                this.x + Math.round((this.w - gw) / 2), this.y + Math.round((this.h - gh) / 2),
                gw, gh, 0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
            return;
        }
        gr.DrawImage(b_img, this.x+Math.round((this.w-b_img.Width)/2), this.y+Math.round((this.h-b_img.Height)/2), b_img.Width, b_img.Height, 0, 0, b_img.Width, b_img.Height,0,opacity);
    }

    this.onClick = function () {
        this.fonClick && this.fonClick();
		if(this.tooltip_activated) g_tooltip.Deactivate();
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
function setButtonStates(gr) {
    for (var i in buttons) {
        buttons[i].setButtonState();
    }	
}
function drawAllButtons(gr) {
    for (var i in buttons) {
        buttons[i].draw(gr);
    }
}

function chooseButton(x, y) {
    for (var i in buttons) {
        if (buttons[i].containXY(x, y) && buttons[i].state != ButtonStates.hide) return buttons[i];
    }

    return null;
}
function calculate_visu_margin_left(){
		visu_margin_left = ww/2 - 2 - bar_margin;
}

function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	try { window.SupportPseudoTransparency = true; } catch (ePT) {   }
	try { window.EraseOnRepaint = false; } catch (eER) {   }

	if(Update_Required_function!="") {
		eval(Update_Required_function);
		Update_Required_function = "";
	}

	if(!g_cover.isSetArtwork()) {
		try{
			tracktype = TrackType(fb.GetNowPlaying());
			if(tracktype == 3) g_cover.setArtwork(globalProperties.stream_img,true,true)
			else g_cover.setArtwork(globalProperties.nocover_img,true,true);
		} catch (e){
			g_cover.setArtwork(globalProperties.nocover_img,true,true)
		}
	}
	setButtonStates();
	g_cover.draw(gr,0,0);

	drawAllButtons(gr);

	var tiSpecH = tiSpecAreaHeight();
	var tiSpecReserve = tiSpecH > 0 ? tiSpecH + TI_SPEC_GAP : 0;
	if(trackinfostext_state.isActive()) g_infos.draw(gr, 0, wh-track_infos_height-(properties.showRating?rating_height:0)-tiSpecReserve);
	if(tiSpecH > 0) tiSpecDraw(gr, 10, wh-tiSpecH, Math.max(20, ww-20), tiSpecH);
	if(g_resizing.showResizeBorder()) gr.FillSolidRect(0, 0, 1, wh, colors.dragdrop_marker_line);
}
function tiSpecReserveReport() {
	try { fw_notify("ti_spec_reserve", tiSpecReserveHeight()); } catch (eR) {   }
}
function on_size(w, h) {
    fw_setResizeBg();
    ww = w;
    wh = h;
	calculate_visu_margin_left();
	var tiSpecH = tiSpecAreaHeight();
	var tiSpecReserve = tiSpecH > 0 ? tiSpecH + TI_SPEC_GAP : 0;
	g_cover.setSize(ww,wh-(trackinfostext_state.isActive()?track_infos_height+(properties.showRating?rating_height:0):0)-tiSpecReserve);

	g_infos.setSize(w,track_infos_height+(properties.showRating?rating_height:0));

	imgw = ratingGlyphWidth(18);
	imgh = imgw;
	rating_spacing = Math.min(10, Math.max(2, (ww - imgw*5) / 5));
	var img_rating_w = imgw * 5 + rating_spacing * 4;
	rating_x = (ww - img_rating_w) / 2;
	for(var i = 0; i < rbutton.length; i++){
		var index = i - 1;
		rbutton[i].setx(rating_x + imgw * index + rating_spacing * index);
		rbutton[i].width = imgw;
		rbutton[i].height = imgh;
	}
	TextBtn_info.setSize(0, wh-track_infos_height-rating_height-tiSpecReserve, ww, track_infos_height+rating_height);
	tiSpecReserveReport();
}

function on_mouse_lbtn_up(x, y, m) {
    g_down = false;
	g_resizing.on_mouse("lbtn_up", x, y, m);
    if (cur_btn && cur_btn.state!=ButtonStates.hide && !g_dble_click && g_cover.isHover) {
        cur_btn.onClick();
        window.Repaint();
    }
	if(rbutton.length) rbutton[0].MouseUp(x, y, 0);
    g_dble_click=false;
}
function on_mouse_lbtn_down(x, y, m) {
	var isResizing = g_resizing.on_mouse("lbtn_down", x, y, m);
	if(!isResizing){
		g_down = true;
		click_on_btn = false;
		cur_btn = chooseButton(x, y);
		if (cur_btn && cur_btn.state!=ButtonStates.hide && g_cover.isHover) {
			cur_btn.changeState(ButtonStates.down);
			click_on_btn=true;
			window.Repaint();
		}
	}
}

function on_mouse_lbtn_dblclk(x, y) {
    g_dble_click=true;
	if(fb.IsPlaying) {
		switch(true){
			case (properties.dble_click_action==0):
				fb.Pause();
				fw_notify("stopFlashNowPlaying",true);
			break;
			case (properties.dble_click_action==1):
				showNowPlaying(true);
			break;
			case (properties.dble_click_action==2):
				if(!g_cover.isFiller()) openCoverFullscreen(g_cover.metadb, g_cover.artwork);
			break;
			case (properties.dble_click_action==3):
				runContextCommand("Open containing folder", fb.GetNowPlaying(), 8);
			break;
			case (properties.dble_click_action==4):
				fw_notify('toggleLayoutMode',true);
			break;
			case (properties.dble_click_action==5):
				if (g_infos.metadb && TextBtn_info.isXYInButton(x, y)) {
					runContextCommand("Properties", g_infos.metadb);
				}
			break;
		}
	}
}

function on_mouse_move(x, y, m) {
    if(g_cursor.x == x && g_cursor.y == y) return;
	g_cursor.onMouse("move", x, y, m);
	var isResizing = g_resizing.on_mouse("move", x, y, m, layout_state.isEqual(0));
	if(!isResizing){
		g_cover.onMouse("move", x, y, m);
		g_infos.onMouse("move", x, y, m);
		if(properties.showRating){
			old_rating_hover_id = rating_hover_id;
			is_hover_rating_old = is_hover_rating;
			is_hover_rating = false;
			if(rbutton.length && rbutton[0].MouseMove(x, y, 0)) is_hover_rating = true;
			if(!is_hover_rating) rating_hover_id = false;
			if(is_hover_rating_old!=is_hover_rating || old_rating_hover_id!=rating_hover_id) window.Repaint();
		}
	}
}

function on_mouse_leave() {
	g_resizing.on_mouse("leave", -1, -1);
	g_cursor.onMouse("leave", 0, 0);
	g_cover.onMouse("leave", 0, 0);
    g_down = false;
    if (cur_btn) {
        cur_btn.changeState(ButtonStates.normal);
        window.Repaint();
    }
	g_tooltip.Deactivate();
	g_infos.onMouse("leave", -1, -1);
	if(rating_hover_id){
		rating_hover_id = false;
		window.Repaint();
	}
}
function on_playback_new_track(metadb) {
	if (metadb)	{
		g_cover.getArtwork(metadb, true, plman.PlayingPlaylist);
		g_infos.on_item_focus_change(plman.PlayingPlaylist,-1,-1,metadb);
	}
	if(tiSpec) { tiSpecCover.key = null; tiSpecCoverRequest(true); }
	if(properties.showSpectrum && fb.IsPlaying && !fb.IsPaused) tiSpecStart();
	window.Repaint();
}
function on_playback_start() {
	if(properties.showSpectrum && fb.IsPlaying && !fb.IsPaused) tiSpecStart();
}

function lxRefresh() {
	try { if (g_infos && g_infos.getTrackInfos) g_infos.getTrackInfos(); } catch (e) {   }
}

function on_playback_stop(reason) {
	tiSpecStop();
	switch(reason) {
	case 0:
	case 1:
		g_cover.refreshCurrent(false);
		window.Repaint();
		break;
	case 2:
		break;
	};
}
function on_playback_pause(is_paused){
	var paused = (typeof is_paused === 'boolean') ? is_paused : fb.IsPaused;
	if(paused) tiSpecStop();
	else if(properties.showSpectrum && fb.IsPlaying) tiSpecStart();
	window.Repaint();
}
function on_visibility_changed(is_visible){
	var vis = (typeof is_visible !== 'undefined') ? is_visible : window.IsVisible;
	if(vis && fb.IsPlaying && !fb.IsPaused && properties.showSpectrum) tiSpecStart();
	else tiSpecStop();
	if (vis) {
		try {
			if (window.Width !== ww || window.Height !== wh) on_size(window.Width, window.Height);
		} catch (eTiVisSz) {   }
		try { window.Repaint(); } catch (eTiVisRp) {   }
	}
}
function on_drag_enter() {
};

function on_drag_leave() {
};

function on_drag_over(action, x, y, mask) {
    if(x == g_dragndrop_x && y == g_dragndrop_y) return true;

	try{
		if(fb.IsPlaying || fb.IsPaused) action.Text = "下一首播放";
		else action.Text = "播放";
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
oImageCache = function () {
    this.cachelist = Array();
    this.hit = function (metadb, is_playing) {
		var img;
		old_cachekey = g_cover.cachekey;
		g_cover.cachekey = process_cachekey(metadb);
		try{img = this.cachelist[g_cover.cachekey];}catch (e) {   }
		if (typeof(img) == "undefined" || img == null && globalProperties.enableDiskCache ) {
			cache_filename = check_cache(metadb, 0, g_cover.cachekey);
			if(cache_filename && !properties.disableCoverCache) {
				img = load_image_from_cache_direct(cache_filename);
				cover_path = cache_filename;
			} else
				get_albumArt_async(metadb,AlbumArtId.front, g_cover.cachekey, false, false, false, {isplaying:is_playing});
		} else if(typeof(nowPlaying_cachekey) !== "undefined" && nowPlaying_cachekey==old_cachekey) return "unchanged";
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

var TI_ROUND_SUPER_N = 5;
var TI_ROUND_CURVE_STEPS = 64;
function trackInfoRoundRadiusRatio(){
	var r = Number(properties.roundedRadius);
	if(isNaN(r)) r = 20;
	r = Math.max(0, Math.min(50, r));
	return r / 100;
}
function trackInfoRoundRadiusPx(size){
	return Math.max(1, Math.round(size * trackInfoRoundRadiusRatio()));
}
function tiFillContinuousRoundedRect(gb, x, y, w, h, rad, color){
	x = Math.round(x); y = Math.round(y);
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	rad = Math.max(0, Math.min(rad, w / 2, h / 2));
	if(rad <= 0.001){ gb.FillSolidRect(x, y, w, h, color); return; }
	var n = TI_ROUND_SUPER_N, invN = 1 / n, steps = TI_ROUND_CURVE_STEPS;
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
	try { gb.SetSmoothingMode(2); } catch(eTIR0){   }
	gb.FillPolygon(color, 1, pts);
	try { gb.SetSmoothingMode(0); } catch(eTIR1){   }
}
function tiCreateRoundedRectMask(w, h, radius){
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	radius = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
	var ss = 4, sw = w * ss, sh = h * ss;
	var img = gdi.CreateImage(sw, sh);
	var g = img.GetGraphics();
	g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
	try { g.SetSmoothingMode(0); } catch(eTIRM0){   }
	tiFillContinuousRoundedRect(g, 0, 0, sw, sh, radius * ss, GetGrey(0));
	img.ReleaseGraphics(g);
	return img.Resize(w, h, 7);
}
function tiCreateRoundedRectRingMask(w, h, radius, lineWidth){
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	radius = Math.max(0, Math.min(Math.round(radius), Math.floor(Math.min(w, h) / 2)));
	lineWidth = Math.max(1, Math.round(lineWidth || 1));
	var ss = 4, sw = w * ss, sh = h * ss;
	var img = gdi.CreateImage(sw, sh);
	var g = img.GetGraphics();
	g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
	try { g.SetSmoothingMode(0); } catch(eTIRM1){   }
	var sr = radius * ss;
	tiFillContinuousRoundedRect(g, 0, 0, sw, sh, sr, GetGrey(0));
	var d = lineWidth * ss;
	var iw = sw - d * 2, ih = sh - d * 2;
	if(iw > 0 && ih > 0){
		var ir = Math.max(0, sr - d);
		tiFillContinuousRoundedRect(g, d, d, iw, ih, ir, GetGrey(255));
	}
	img.ReleaseGraphics(g);
	return img.Resize(w, h, 7);
}

oCover = function() {
	this.w = 0;
	this.h = 0;
	this.x = 0;
	this.y = 0;
	this.w_resized = 0;
	this.h_resized = 0;
	this.resized = false;
	this.mask_applied = false;
	this.keep_proportion = true;
	this.artwork = null;
	this.tintDrawed = false;
	this.filler = false;
	this.buttons_positioned = false;
	this.padding_default = Array(20,20,0,20);
	this.padding_norating = Array(20,7,0,7);	
	this.padding_noinfos = Array(24,24,24,24);
	this.nopadding = Array(0,0,0,0);	
	this.padding = this.padding_default;
	this.repaint = function() {window.Repaint()}
	this.borders = true;
	this.is_playing = false;
	this.metadb = false;
	this.playlistIndex = -1;
	this.itemIndex = -1;
	this.playing_metadb = false;
	this.playing_cachekey = "";
	this.cachekey = "";
	this.coverMask = false;
	this.coverRoundMask = false;
	this.roundOverlayCache = null;
	this.roundOverlayCacheKey = "";
	this.roundBorderCache = null;
	this.roundBorderCacheKey = "";
	this.mask_mode = 0;
	this.coverMaskInnerCircle = false;
	this.circle_inner_padding = 0;
	this.visuY = Visualization_top_m;
	this.resize_ratio = 0;
	this.btn_shadow = false;
	this.btn_shadow_round = false;
	this.btn_shadow_round_key = "";
	this.isHoverBtn = false;
	this.isSetArtwork = function() {
		return isImage(this.artwork);
	}
	this.isPlaying = function() {
		return this.is_playing;
	}
	this.isFiller = function() {
		return this.filler;
	}
	this.isValid = function() {
		return (this.metadb!=null && this.metadb!==false);
	}
	this.setPlaying = function(state, metadb) {
		if(state===false){
			this.is_playing = false;
		} else {
			this.is_playing = true;
			this.playing_metadb = metadb;
			this.playing_cachekey = this.cachekey;
		}
		fw_notify("sidebar_isplaying",properties.showVisualization && this.is_playing);
	}
	this.on_item_focus_change = function(playlistIndex, from, to, metadb) {
		var itemIndex = to;
		if ((!properties.follow_cursor && (fb.IsPlaying || fb.IsPaused)) || (g_avoid_on_focus_change && !focus_on_now_playing) || to<0) {
			g_avoid_on_focus_change = false;
			return;
		} else if(!metadb){
			if (to>-1 && playlistIndex>-1){
				metadb = plman.GetPlaylistItems(playlistIndex)[to];
			} else {
				metadb = fb.GetFocusItem();
				itemIndex = plman.GetPlaylistFocusItemIndex(plman.ActivePlaylist);
				if(!playlistIndex) playlistIndex = plman.ActivePlaylist;
				if(!metadb){
					metadb = null;
					window.Repaint();
				}
			}
		}
		if (isValidHandle(metadb)) {
			this.getArtwork(metadb, undefined, playlistIndex, itemIndex);
			window.Repaint();
		}
	}
	this.setArtwork = function(image, resize, filler, is_playing, metadb, cachekey, playlistIndex) {
		this.filler = typeof filler !== 'undefined' ? filler : false;
		if(typeof cachekey !== 'undefined') {
			this.cachekey = cachekey;
			g_image_cache.cachelist[cachekey] = image;
			try { imageCacheLruTouch(g_image_cache, cachekey); } catch (eLruTI) {   }
		}
		if(typeof playlistIndex !== 'undefined') this.playlistIndex = playlistIndex;
		this.resized = false;
		this.artwork = image;
		this.setPlaying(is_playing===true, metadb);
		this.metadb = metadb;
		if(!isImage(image)) return;
		if(resize && this.w>0 && this.h>0) {
			this.resize();
		}
	}
	this.setVisualisationY = function(){
		this.visuY = this.h/2 + Visualization_top_m+Math.round((this.h_resized-this.h)/2)+12;
		positionButtons();
	}
	this.getArtwork = function(metadb, is_playing, playlistIndex, itemIndex) {
		var is_playing_old = this.is_playing;
		this.playlistIndex = playlistIndex;
		this.itemIndex = itemIndex;
		if(typeof is_playing == "undefined"){
			var is_playing_new = false;
			if(isValidHandle(this.playing_metadb) && isValidHandle(metadb) && metadb.Compare(this.playing_metadb) && fb.IsPlaying) {
				 var is_playing_new = true;
			}
			else if(this.playing_cachekey!=""){
			}
		} else var is_playing_new = is_playing;
		this.setPlaying(is_playing_new, metadb);
		if(this.is_playing!=is_playing_old) this.ResetMask();
		if(this.metadb && this.metadb.Compare(metadb)) {
			if(this.is_playing && properties.showVisualization) this.setVisualisationY();
			return;
		}
		this.metadb = metadb;
		var img = g_image_cache.hit(metadb,this.is_playing);
		if(img=="unchanged") {
			if(this.is_playing && properties.showVisualization) this.setVisualisationY();
			return;
		}

		if(isImage(img) && !globalProperties.loaded_covers2memory) g_image_cache.resetAll();
		this.setArtwork(img,true,false,this.is_playing, metadb);
	}
	this.reset = function(reset_artwork) {
		if(reset_artwork) {
			this.artwork = null;
			this.metadb = null;		
		}
		this.artwork_resized = null;
		this.resized = false;
		this.artwork_mask = null;
		this.mask_applied = false;
		this.mask_mode = 0;
	}
    this.refresh = function (metadb, call_delete_file_cache, cachekey, reset_artwork, is_playing) {
		cachekey = typeof cachekey !== 'undefined' ? cachekey : process_cachekey(metadb);
		reset_artwork = typeof reset_artwork !== 'undefined' ? reset_artwork : true;
		call_delete_file_cache = typeof call_delete_file_cache !== 'undefined' ? call_delete_file_cache : false;
		if(globalProperties.enableDiskCache && call_delete_file_cache) {
			delete_file_cache(metadb,0, cachekey);
			g_image_cache.resetMetadb(metadb);
		}
		this.reset(reset_artwork);
		this.cachekey = "";
		this.getArtwork(metadb, is_playing);
		if(isImage(this.artwork)) this.resize();
		window.Repaint();
	}
	this.refreshCurrent = function (is_playing, reset_artwork) {
		reset_artwork = typeof reset_artwork !== 'undefined' ? reset_artwork : false;		
		this.refresh(this.metadb, false, this.playing_cachekey, reset_artwork, is_playing);
	}
	this.resize = function(w,h) {
		var w = typeof w !== 'undefined' ? w : this.w;
		var h = typeof h !== 'undefined' ? h : this.h;

		if(globalProperties.keepProportion) {
			if(this.artwork.Height>=this.artwork.Width) {

				this.resize_ratio = this.artwork.Width / this.artwork.Height;
				this.w_resized = this.h * this.resize_ratio;
				this.h_resized = this.h;
			} else {
				this.resize_ratio = this.artwork.Height / this.artwork.Width;
				this.h_resized = h * this.resize_ratio;
				this.w_resized = h;
			}
		} else {
			this.w = h;
			this.h = h;
			this.w_resized = h;
			this.h_resized = h;
		}
		this.artwork_resized = FormatCover(this.artwork,this.w_resized+2,this.h_resized+2,properties.rawBitmap);
		this.resized = true;
		this.mask_applied = false;
		this.mask_mode = 0;
		this.btn_shadow = false;
		this.btn_shadow_round = false;
		if(this.is_playing && properties.showVisualization) this.setVisualisationY();
		this.buttons_positioned = false;
	}
    this.setSize = function(w, h) {
		if(properties.showRating && trackinfostext_state.isActive()){
			this.padding = this.padding_default;
		} else if(trackinfostext_state.isActive()){
			this.padding = this.padding_norating;
		} else {
			if(!properties.coverNoPadding) this.padding = this.padding_noinfos;
			else this.padding = this.nopadding;
		}
		this.w = w - this.padding[1] - this.padding[3];
		this.h = h - this.padding[0] - this.padding[2];		
		if(this.isSetArtwork()) {
			this.resize();
		}
		this.setVisualisationY();
    };
    this.ResetMask = function(){
		this.coverMask = false;
		this.coverRoundMask = false;
		this.roundOverlayCache = null;
		this.roundOverlayCacheKey = "";
		this.roundBorderCache = null;
		this.roundBorderCacheKey = "";
		this.btn_shadow_round = false;
		this.btn_shadow_round_key = "";
		this.coverMaskInnerCircle = false;
		this.mask_applied = false;
		this.mask_mode = 0;
	}
    this.DefineCircleMask = function(size, height){
		var Mimg = gdi.CreateImage(size, size);
		gb = Mimg.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.FillSolidRect(0, 0, size, size, GetGrey(255));
		gb.FillEllipse(1, 1, size-2, size-2, GetGrey(0));
		Mimg.ReleaseGraphics(gb);
		this.coverMask = Mimg;
	}
	this.DefineRoundMask = function(width, height, rad){
		if(!(rad > 0)) rad = trackInfoRoundRadiusPx(Math.min(width, height));
		this.coverRoundMask = tiCreateRoundedRectMask(width, height, rad);
	}
	this.GetRoundOverlay = function(color, width, height, rad){
		var key = width + 'x' + height + ':' + rad + ':' + color;
		if(this.roundOverlayCache && this.roundOverlayCacheKey === key) return this.roundOverlayCache;
		var mask = tiCreateRoundedRectMask(width, height, rad);
		var ov = gdi.CreateImage(width, height);
		var og = ov.GetGraphics();
		og.FillSolidRect(0, 0, width, height, color);
		ov.ReleaseGraphics(og);
		ov.ApplyMask(mask);
		this.roundOverlayCache = ov;
		this.roundOverlayCacheKey = key;
		return ov;
	}
	this.GetRoundBorder = function(color, width, height, rad){
		var key = width + 'x' + height + ':' + rad + ':' + color;
		if(this.roundBorderCache && this.roundBorderCacheKey === key) return this.roundBorderCache;
		var mask = tiCreateRoundedRectRingMask(width, height, rad, 1);
		var bimg = gdi.CreateImage(width, height);
		var bg = bimg.GetGraphics();
		bg.FillSolidRect(0, 0, width, height, color);
		bimg.ReleaseGraphics(bg);
		bimg.ApplyMask(mask);
		this.roundBorderCache = bimg;
		this.roundBorderCacheKey = key;
		return bimg;
	}
	this.draw = function(gr, x, y) {
		this.x = Math.round(ww/2-this.w_resized/2);
		if(trackinfostext_state.isActive())
			this.y = y + this.padding[0] -1;
		else {
			var tiSpecReserve = (typeof tiSpecReserveHeight === 'function') ? tiSpecReserveHeight() : 0;
			this.y = Math.round((wh-tiSpecReserve)/2-this.h_resized/2);
		}

		if(!this.buttons_positioned){
			positionButtons();
			this.buttons_positioned = true;
		}

		if(this.resized) {
			this.drawn_h = this.h_resized;
			this.drawn_w = this.w_resized;
		} else {
			this.drawn_h = this.h;
			this.drawn_w = this.w;
		}

		var coverMode = properties.circleMode ? 1 : (properties.roundedMode ? 2 : 0);
		if(coverMode === 2){
			if(!this.mask_applied || this.mask_mode !== 2){
				var srcCover = this.resized ? this.artwork_resized : this.artwork;
				var roundRad = trackInfoRoundRadiusPx(Math.min(this.drawn_w, this.drawn_h));
				var disp = gdi.CreateImage(this.drawn_w, this.drawn_h);
				var dg = disp.GetGraphics();
				if(this.resized) dg.DrawImage(srcCover, 0, 0, this.drawn_w, this.drawn_h, 1, 1, this.drawn_w, this.drawn_h);
				else dg.DrawImage(srcCover, 0, 0, this.drawn_w, this.drawn_h, 0, 0, srcCover.Width, srcCover.Height);
				disp.ReleaseGraphics(dg);
				this.DefineRoundMask(this.drawn_w, this.drawn_h, roundRad);
				disp.ApplyMask(this.coverRoundMask);
				this.artwork_mask = disp;
				this.mask_applied = true;
				this.mask_mode = 2;
			}
			gr.DrawImage(this.artwork_mask, this.x, this.y, this.drawn_w, this.drawn_h, 0, 0, this.drawn_w, this.drawn_h);
		} else {
			var cover_to_draw = this.resized ? this.artwork_resized : this.artwork;
			if(coverMode === 1){
				if(!this.mask_applied || this.mask_mode !== 1){
					width = cover_to_draw.Width;
					height = cover_to_draw.Height;
					if(!this.coverMask) this.DefineCircleMask(width,height);
					var mask_to_apply = this.coverMask;
					if(width!=mask_to_apply.Width || height!=mask_to_apply.Height) mask_to_apply = mask_to_apply.Resize(width, height, 7);
					this.artwork_mask = cover_to_draw.ApplyMaskNew(mask_to_apply);
					cover_to_draw = this.artwork_mask;
					this.mask_applied = true;
					this.mask_mode = 1;
				} else cover_to_draw = this.artwork_mask;
			} else if(this.mask_mode !== 0){
				this.mask_applied = false;
				this.mask_mode = 0;
			}
			if(this.resized) {
				gr.DrawImage(cover_to_draw, this.x, this.y,this.w_resized, this.h_resized, 1, 1, cover_to_draw.Width-2, cover_to_draw.Height-2);
			} else {
				gr.DrawImage(cover_to_draw, this.x, this.y, this.w, this.h, 0, 0, cover_to_draw.Width, cover_to_draw.Height);
			}
		}
		if(this.borders && !properties.coverNoPadding){
			if(properties.circleMode) gr.DrawEllipse(this.x, this.y, this.drawn_w, this.drawn_h, 1.0, colors.border_covers);
			else if(properties.roundedMode){
				var borderRad = trackInfoRoundRadiusPx(Math.min(this.drawn_w, this.drawn_h));
				var borderImg = this.GetRoundBorder(colors.border_covers, this.drawn_w, this.drawn_h, borderRad);
				gr.DrawImage(borderImg, this.x, this.y, this.drawn_w, this.drawn_h, 0, 0, this.drawn_w, this.drawn_h);
			}
			else gr.DrawRect(this.x, this.y, this.drawn_w-1, this.drawn_h-1, 1, colors.border_covers);
		}
		if(properties.tintOnHover && (this.isHover || buttons.PlayPause.state != ButtonStates.hide || buttons.Random.state != ButtonStates.hide)){
			if(properties.circleMode) {
				gr.SetSmoothingMode(2);
				gr.FillEllipse(this.x, this.y, this.drawn_w, this.drawn_h, colors.overlay_on_hover);
				gr.SetSmoothingMode(0);
			} else if(properties.roundedMode){
				var overlayRad = trackInfoRoundRadiusPx(Math.min(this.drawn_w, this.drawn_h));
				var hoverOv = this.GetRoundOverlay(colors.overlay_on_hover, this.drawn_w, this.drawn_h, overlayRad);
				gr.DrawImage(hoverOv, this.x, this.y, this.drawn_w, this.drawn_h, 0, 0, this.drawn_w, this.drawn_h);
			} else gr.FillSolidRect(this.x, this.y, this.drawn_w, this.drawn_h, colors.overlay_on_hover);
			this.tintDrawed = true;
		}
		if(((g_cover.isPlaying() || (Randomsetfocus && fb.IsPlaying)) && !(fb.IsPlaying && !fb.IsPaused && !Randomsetfocus && !properties.showVisualization)) || this.isHover) {
			if(!this.btn_shadow || this.btn_shadow.Width !== this.drawn_w) this.btn_shadow = this.createBtnShadow(this.drawn_w, this.inner_circle_size, colors.btn_shadow, 50);
			if(properties.roundedMode){
				var bsRad = trackInfoRoundRadiusPx(Math.min(this.drawn_w, this.drawn_h));
				var bsKey = this.drawn_w + 'x' + this.drawn_h + ':' + bsRad;
				if(!this.btn_shadow_round || this.btn_shadow_round_key !== bsKey){
					var bsMask = this.coverRoundMask || tiCreateRoundedRectMask(this.drawn_w, this.drawn_h, bsRad);
					var bsImg = gdi.CreateImage(this.drawn_w, this.drawn_h);
					var bsg = bsImg.GetGraphics();
					bsg.DrawImage(this.btn_shadow, 0, 0, this.drawn_w, this.drawn_h, 0, 0, this.btn_shadow.Width, this.btn_shadow.Height);
					bsImg.ReleaseGraphics(bsg);
					bsImg.ApplyMask(bsMask);
					this.btn_shadow_round = bsImg;
					this.btn_shadow_round_key = bsKey;
				}
				gr.DrawImage(this.btn_shadow_round, this.x, this.y, this.drawn_w, this.drawn_h, 0, 0, this.drawn_w, this.drawn_h);
			} else {
				gr.DrawImage(this.btn_shadow, this.x, this.y, this.drawn_w, this.drawn_w, 0, 0, this.btn_shadow.Width, this.btn_shadow.Height);
			}
		}
    };
	this.createBtnShadow = function (sizeCover, sizeInner, color, radius){
		var shadow = gdi.CreateImage(sizeCover, sizeCover);
		var gb = shadow.GetGraphics();
			gb.FillEllipse(Math.round(sizeCover/2-sizeInner/2), Math.round(sizeCover/2-sizeInner/2), sizeInner, sizeInner, color);
		shadow.ReleaseGraphics(gb);
		shadow.StackBlur(radius);
		return shadow;
	};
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
				if(x>this.x && x<this.x+this.w_resized && y>this.y && y<this.y+this.h_resized && g_cover.isValid()){
					g_cursor.setCursor(IDC_HAND,"coverpanel");
					var repaint = false;
					if(!this.isHover){
						this.isHover = true;
						repaint = true;
					}

					for (var i in buttons) {
						if (buttons[i].containXY(x, y) && buttons[i].state != ButtonStates.hide && !buttons[i].hide) {
							buttons[i].changeState(ButtonStates.hover);
							buttons[i].onMouse('move',x,y);
							if(!this.isHoverBtn) repaint = true;
							this.isHoverBtn = buttons[i];
						} else {
							buttons[i].changeState(ButtonStates.normal);
							buttons[i].onMouse('leave',-1,-1);
							if(this.isHoverBtn) repaint = true;
						}
					}
				} else if(g_cursor.getActiveZone()=="coverpanel") {
					g_cursor.setCursor(IDC_ARROW,17);
					this.isHover = false;
					this.tintDrawed = false;
					if(this.isHoverBtn) this.isHoverBtn.onMouse('leave',-1,-1);
					this.isHoverBtn = false;
					repaint = true;
				}
				if(repaint) window.Repaint();
			break;
			case 'leave':
				if(this.isHover){
					g_cursor.setCursor(IDC_ARROW,18);
					this.isHover = false;
					this.tintDrawed = false;
					if(this.isHoverBtn) this.isHoverBtn.onMouse('leave',-1,-1);
					this.isHoverBtn = false;
					window.Repaint();
				}
			break;
		}
    }
};
function on_get_album_art_done(metadb, art_id, image, image_path) {
    cover_path = image_path;
	if(image){
		cachekey = process_cachekey(metadb);
		save_image_to_cache(image, -1, cachekey, metadb);
		g_cover.setArtwork(image,true,false);
		g_image_cache.addToCache(image,cachekey,globalProperties.thumbnailWidthMax);
	}
	else if(!(TrackType(metadb) == 3 && g_cover.isSetArtwork())) g_cover.reset();
    window.Repaint();
}
function setDarkLayout(){
	if(properties.forcedarklayout) properties.darklayout = true;
	else if(layout_state.isEqual(0)) {
		switch(main_panel_state.value){
			case 0:
				properties.darklayout = properties.library_dark_theme;
			break;
			case 1:
				properties.darklayout = properties.playlists_dark_theme;
			break;
			case 2:
				properties.darklayout = properties.bio_dark_theme;
			break;
			case 3:
				properties.darklayout = properties.visualization_dark_theme;
			break;
			case 4:
				properties.darklayout = properties.visualization_dark_theme;
			break;
			case 5:
				properties.darklayout = properties.visualization_dark_theme;
			break;
			case 6:
				properties.darklayout = properties.visualization_dark_theme;
			break;
		}
	} else properties.darklayout = properties.minimode_dark_theme;
}
function initbutton() {
	for(var i = 0; i < 6; i++){
		rbutton[i] = new ButtonUI_R();
	}
}
function on_layout_change() {
	setDarkLayout();

    if(!fb.IsPlaying) {
    }
	get_colors();
	get_images();
	adaptButtons();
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
	try { on_layout_change(); } catch (eP3) {   }
	try { window.Repaint(); } catch (eP4) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		if (name === 'interface_scaling_mode') {
			try {
				try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScTi0) {   }
				get_font();
				themeRebuildImages();
				track_infos_height = eolePx(88);
				rating_height = eolePx(12);
				TI_SPEC_GAP = eolePx(5);
				try { g_infos.line1_width = g_infos.line2_width = g_infos.line3_width = -1; } catch (eScTi1) {   }
				on_size(window.Width, window.Height);
				window.Repaint();
			} catch (eScTi2) {   }
			return;
		}
		try { window.Repaint(); } catch (eSyncRp) {   }
	}
	if (lxNotify(name, info)) return;
    switch(name) {
		case "lx_cover_ready":
		case "lx_cover_path":
			try {
				if (info && typeof info === "object" && info.url) {
					var lxCurM = fb.GetNowPlaying();
					var lxCurP = lxCurM ? String(lxCurM.Path || "") : "";
					if (lxCurP && lxCurP.toLowerCase() !== String(info.url).toLowerCase()) break;
				}
				var lxPath = (typeof info === "string") ? info : ((info && info.path) || "");
				var lxImg = lxPath ? gdi.Image(String(lxPath)) : null;
				var lxMd = fb.GetNowPlaying();
				if (lxImg && lxMd) {
					g_cover.setArtwork(lxImg, true, false, fb.IsPlaying, lxMd,
						process_cachekey(lxMd), plman.PlayingPlaylist);
					try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (eCRp) {   }
				}
			} catch (eLxCover) {   }
		break;
		case "fw_values": try { fw_adopt(info); } catch (eFV) {   } break;
		case "fullscreenWallpaper":
			fw_setOn(info);
			try { fw_setPseudoTransparency(!!info); } catch (e) {   }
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
		case "g_avoid_on_focus_change":
			g_avoid_on_focus_change = info;
			timers.on_focus_change = setTimeout(function() {
				g_avoid_on_focus_change = false;
				timers.on_focus_change && clearTimeout(timers.on_focus_change);
				timers.on_focus_change = false;
			}, 150);
			break;
		case "resizingleft_rightsidebar":
			g_resizing.show_resize_border = info;
			window.Repaint();
			break;
		case "rigthsidebar_shownowplaying":
			focus_on_now_playing = true;
			if(fb.IsPlaying) on_playback_new_track(fb.GetNowPlaying());
			focus_on_now_playing = false;
			break;
		case "trigger_on_focus_change":
			try{
				metadb = new FbMetadbHandleList(info[2]);
				g_infos.on_item_focus_change(info[0], -1, info[1], metadb[0]);
				g_cover.on_item_focus_change(info[0], -1, info[1], metadb[0]);
			} catch(e){
				g_infos.on_item_focus_change(info[0], -1, info[1]);
				g_cover.on_item_focus_change(info[0], -1, info[1]);
			}
			g_avoid_on_focus_change = true;
			timers.on_focus_change = setTimeout(function() {
				g_avoid_on_focus_change = false;
				timers.on_focus_change && clearTimeout(timers.on_focus_change);
				timers.on_focus_change = false;
			}, 150);
			break;
		case "Right_panel_follow_cursor":
			properties.follow_cursor = info;
			window.SetProperty("显示·封面跟随光标", properties.follow_cursor);
			if(properties.follow_cursor) g_infos.on_item_focus_change(-1,-1,-1,fb.GetFocusItem());
			if(properties.follow_cursor) g_cover.on_item_focus_change(-1,-1,-1,fb.GetFocusItem());
			else if(fb.IsPlaying) on_playback_new_track(fb.GetNowPlaying());
			break;
	    case "FocusOnNowPlayingForce":
        case "FocusOnNowPlaying":
			focus_on_now_playing = true;
			var track = new FbMetadbHandleList(info);
			if(fb.IsPlaying && track.Count>0) on_playback_new_track(track[0]);
			else if(fb.IsPlaying) on_playback_new_track(fb.GetNowPlaying());
			focus_on_now_playing = false;
        break;
		case "colors":
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			on_layout_change();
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
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement);
			on_font_changed();
			window.Repaint();
		break;
		case "mouse_move":
			last_mouse_move_notified = info;
		break;
		case "mini_controlbar":
			mini_controlbar.value = info;
			on_layout_change()
		break;
		case "DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
			window.Repaint();
		break;
		case "RefreshImageCover":
			var metadb = new FbMetadbHandleList(info);
			var cachekey = process_cachekey(metadb);
			g_image_cache.reset(cachekey);
			if(cachekey==g_cover.cachekey)
				g_cover.refresh(metadb[0], true);
		break;
		case "cover_cache_finalized":
			window.Repaint();
		break;
		case "playRandom":
			properties.random_function = info;
			window.SetProperty("随机函数", properties.random_function);
			play_random(info);
		break;
		case "SetRandom":
			properties.random_function = info;
			window.SetProperty("随机函数", properties.random_function);
		break;
		case "main_panel_state_force":
		case "main_panel_state":
			if(main_panel_state.value!=info || name=="main_panel_state_force") {
				main_panel_state.value = info;
				on_layout_change();
				window.Repaint();
			}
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
		case "trackinfoslib_state":
			trackinfoslib_state.value=info;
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
		case "bio_stick_to_dark_theme":
			properties.bio_stick_to_dark_theme = info;
			window.SetProperty("艺术家简介·跟随深色主题", properties.bio_stick_to_dark_theme);
			on_layout_change();
			window.Repaint();
		break;
		case "Randomsetfocus":
			Randomsetfocus = info;
			if (!Randomsetfocus && properties.random_function >= 1000 && properties.random_function < 2001){
                properties.random_function = '1_genre';
                window.SetProperty("随机函数", properties.random_function);
			}
			window.Repaint();
		break;
		case "layout_state":
			layout_state.value = info;
			on_layout_change();
			window.Repaint();
		break;
		case "controls_force_dark_layout":
			properties.forcedarklayout = info;
			window.SetProperty("显示·强制深色布局", properties.forcedarklayout);
			on_layout_change();
			window.Repaint();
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
				fw_notify("hereIsGenreList",JSON_stringify(g_genre_cache));
			}
		break;
	}
}

TextBtn = function() {
	this.setSize = function (x, y , w, h){
		this.x = x;
		this.y = y;
		this.w = w;
		this.h = h;
	}
	this.isXYInButton = function(x, y) {
		return (x >= this.x && x <= (this.x + this.w) && y > this.y && y <= (this.y + this.h)) ? true : false;
	}
}
var TextBtn_info = new TextBtn();

function tiRatingResult(ret){
	if(ret === false || ret === null || typeof ret === 'undefined' || ret === '') return false;
	var n = Number(ret);
	if(isNaN(n)) return false;
	g_infos.rating = Math.max(0, Math.min(5, Math.round(n))) + 1;
	return true;
}
function tiRefreshRatingFromMetadb(){
	try {
		if(!g_infos || !g_infos.metadb || !g_tfo || !g_tfo.rating) return;
		var n = Number(g_tfo.rating.EvalWithMetadb(g_infos.metadb));
		if(isNaN(n)) return;
		g_infos.rating = Math.max(0, Math.min(5, Math.round(n))) + 1;
		window.Repaint();
	} catch (eTRR) {   }
}
function ButtonUI_R() {
	this.y = 10;
	this.x = 10;	
	this.width = imgw;
	this.height = imgh;

	this.setx = function(x){
		this.x = x;
	}

	this.Paint = function(gr, button_n, y) {
		this.y = y;
		if(button_n == 1) return;
		var rating_to_draw = (rating_hover_id!==false?rating_hover_id:g_infos.rating);
		var lit = (rating_to_draw - button_n) >= 0;
		var gf = ratingGlyphFont(Math.max(10, Math.round(this.height) - 2));
		if(!gf) return;
		gr.DrawText(lit ? RATING_GLYPH_FULL : RATING_GLYPH_EMPTY, gf,
			lit ? colors.normal_txt : colors.faded_txt,
			this.x, this.y, this.width, this.height,
			DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
	}

	this.MouseMove = function(x, y, i) {
		if (!g_infos.metadb) return false;
		if (y < this.y || y > this.y + this.height) return false;
		var star = ratingStarFromX(x, rating_x, imgw*5 + rating_spacing*4);
		if (star <= 0) return false;
		rating_hover_id = star + 1;
		if(g_cursor.getActiveZone()!="rating"+star) g_cursor.setCursor(IDC_HAND,"rating"+star);
		return true;
	}
	this.MouseUp = function(x, y, i) {
		if (!g_infos.metadb) return;
		if (y < this.y || y > this.y + this.height) return;
		var star = ratingStarFromX(x, rating_x, imgw*5 + rating_spacing*4);
		if (star <= 0) return;
		g_avoid_metadb_updated = true;
		var cur = Math.max(0, Math.min(5, Number(g_infos.rating) - 1));
		tiRatingResult(ratingApplyClick(star, cur, g_infos.metadb));
		setTimeout(tiRefreshRatingFromMetadb, 350);
	}
}
function oInfos() {
	this.w = 0;
	this.h = 0;
	this.x = 0;
	this.y = 0;
	this.txt_line1 = this.txt_line2 = this.txt_line3 = "";
	this.line1_width = this.line2_width = this.line3_width = -1;
	this.tooltip_line1 = this.tooltip_line2 = this.tooltip_line3 = false;
	this.filler = false;
	this.padding = Array(10,15,0,15);
	this.repaint = function() {window.Repaint()}
	this.is_playing = false;
	this.metadb = false;
	this.playlistIndex = -1;
	this.itemIndex = -1;
	this.playing_metadb = false;
	this.timer_cycle = false;
	this.time_circle = Number(window.GetProperty("信息·圆形倒计时(3000-60000毫秒)", 12000));
	if (this.time_circle < 3000) this.time_circle = 3000;
	if (this.time_circle > 60000) this.time_circle = 60000;
	this.tooltip_activated = false;
	this.isHover = false;
	this.first_populate_done = false;
	this.show_info = false;
	this.isPlaying = function() {
		return this.is_playing;
	}
	this.isFiller = function() {
		return this.filler;
	}
	this.setPlaying = function(state, metadb) {
		if(state==this.is_playing) return;
		if(state===false){
			this.is_playing = false;
		} else {
			this.is_playing = true;
			this.playing_metadb = metadb;
		}
	}
	this.on_item_focus_change = function(playlistIndex, from, to, metadb, tracklist) {
		if (g_avoid_on_focus_change || (to<0 && !metadb)) {
			g_avoid_on_focus_change = false;
			return;
		}
		g_metadb_old = this.metadb;
		if (!properties.follow_cursor && (fb.IsPlaying || fb.IsPaused)) this.metadb = fb.GetNowPlaying();
		else {
			if(metadb){
				this.metadb = metadb;
			} else if (to>-1 && playlistIndex>-1){
				this.metadb = plman.GetPlaylistItems(playlistIndex)[to];
			}
			if(!this.metadb){
				this.metadb = g_metadb_old;
				window.Repaint();
			}
		}
		this.tracklist = tracklist;
		if (this.metadb) {
			this.setTimerCycle();
			this.on_metadb_changed(new FbMetadbHandleList(this.metadb));
		}
	}
	this.on_metadb_changed = function(metadbs, fromhook) {
		if(window.IsVisible || !this.first_populate_done) {
			if(!properties.showInfos) return;
			if(!this.metadb || g_avoid_metadb_updated) {
				g_avoid_metadb_updated = false;
				return;
			}
			var current_track = false;
			try{
				for(var i=0; i < metadbs.Count; i++) {
					if(metadbs[i].Compare(this.metadb)) {
						current_track = true;
					}
				}
			} catch (e) {   }
			if(!current_track) return;
			this.getTrackInfos();

			this.first_populate_done = true;
		} else {
			set_update_function('g_infos.on_metadb_changed(new FbMetadbHandleList(g_infos.metadb),'+fromhook+')');
		}
	}
	this.getTrackInfos = function(){
		if(properties.customInfos!="") {
			this.getTrackInfosCustom();
		} else {
			var defaultinfos = g_tfo.defaultinfos.EvalWithMetadb(this.metadb);
			defaultinfos = defaultinfos.replace(/\r?\n/gm, ' ').split(" ^^ ");
			var _lxi = lxInfoOf(this.metadb);
			if (_lxi) {
				if (_lxi.title) defaultinfos[1] = _lxi.title;
				defaultinfos[2] = (_lxi.artist || '') + (_lxi.album ? '  |  ' + _lxi.album : '');
			}

			this.rating = defaultinfos[0];

			var row1 = defaultinfos[1];
			var row2 = defaultinfos[2];
			var _playcount = defaultinfos[4];
			if(foo_playcount) var row3 = defaultinfos[3] + " | " + _playcount + (_playcount > 1 ? " 次播放" : " 次播放");
			else var row3 = defaultinfos[3];
			this.show_info = true;
			this.updateInfos(row1, row2, row3, this.metadb, false, this.rating);
		}		
	}
	this.getTrackInfosCustom = function(metadb, rating, tracklist){
		var customInfos = g_tfo.customInfos.EvalWithMetadb(this.metadb);
		customInfos = customInfos.split(" ^^ ");
		var _lxi2 = lxInfoOf(this.metadb);
		if (_lxi2) {
			if (_lxi2.title) customInfos[1] = _lxi2.title;
			if (_lxi2.artist) customInfos[2] = _lxi2.artist;
		}
		this.rating = customInfos[0];
		var row1 = customInfos[1];
		var row2 = customInfos[2];
		var row3 = customInfos[3];
		this.show_info = true;
		if(typeof metadb != "undefined") this.metadb = metadb;
		if(typeof rating != "undefined") this.rating = rating;
		this.updateInfos(row1, row2, row3, this.metadb, this.rating);
	}
	this.updateInfos = function(row1, row2, row3, metadb, rating, tracklist){
		this.txt_line1 = row1;
		this.txt_line2 = row2;
		this.txt_line3 = row3;
		this.line1_width = this.line2_width = this.line3_width = -1;
		this.tooltip_line1 = this.tooltip_line2 = this.tooltip_line3 = false;
		this.metadb = metadb;
		if(typeof rating == "undefined")this.rating = g_tfo.rating.EvalWithMetadb(this.metadb);

		if(typeof rating != "undefined") this.rating = rating;

		if (this.rating == "?") {
			this.rating = 0;
		} else this.rating++;
		window.Repaint();
	};
	this.cycle_infos = function() {
		this.show_info = !this.show_info;
		window.RepaintRect(this.x, rbutton[0].height +10, ww-this.padding[1]-this.padding[3], this.h);
	};
    this.setTimerCycle = function() {
		if (this.timer_cycle) clearInterval(this.timer_cycle)
		this.timer_cycle = window.SetInterval(function() {
			if(window.IsVisible && !properties.doubleRowText) g_infos.cycle_infos();
		}, this.time_circle);
    };
	this.setTimerCycle();
    this.setSize = function(w, h) {
		this.w = w;
		this.h = h;
		this.x = this.padding[3];
		this.y = this.padding[0];
		this.txt_width = this.w-this.padding[1]-this.padding[3];
		this.tooltipVisibility();
    };
	this.tooltipVisibility = function(){
		this.tooltip_line1 = (this.line1_width>0 && this.line1_width<this.txt_width);
		this.tooltip_line2 = (this.line2_width>0 && this.line2_width<this.txt_width);
		this.tooltip_line3 = (this.line3_width>0 && properties.doubleRowText && this.txt_line3 !="" && this.line3_width<this.txt_width);
	}
	this.draw = function(gr, x, y) {
		if(!this.metadb) return
		this.y = y+track_infos_margin_top;
    var tiPx = function (v) { var f = 1; try { f = eoleFactor(); } catch (eTiF) { f = 1; } return Math.round(v * f); };

		if (properties.showRating) {
			for (var i = 1; i < rbutton.length + 1; i++) {
				rbutton[i - 1].Paint(gr, i, y+tiPx(9));
			}
			var text_y_adj = tiPx(18);
		} else var text_y_adj = tiPx(2);

		var double_row = (properties.doubleRowText && this.txt_line3 !="" && this.txt_line2 !="");

		if(this.line1_width<0) {
			this.line1_width = gr.CalcTextWidth(this.txt_line1, g_font.plus5);
			this.tooltip_line1 = (this.line1_width>this.txt_width);
		}
		gr.DrawText(this.txt_line1, g_font.plus5, colors.normal_txt, this.x, this.y + (properties.showRating ? rbutton[0].height-tiPx(10) : tiPx(5)) + text_y_adj + (double_row?0:tiPx(2)), this.txt_width, tiPx(34), DT_CENTER | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);

		var line2 = ((this.txt_line2 !="" && this.show_info) || double_row) ? this.txt_line2 : this.txt_line3;
		if(this.line2_width<0) {
			this.line2_width = gr.CalcTextWidth(line2, g_font.plus1);
			this.tooltip_line2 = (this.line2_width>this.txt_width);
		}
		gr.DrawText(line2, g_font.plus1, colors.faded_txt, this.x, this.y+(double_row?tiPx(29):tiPx(37))+text_y_adj, this.txt_width, tiPx(30), DT_CENTER | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);

		if(double_row) {
			if(this.line3_width<0) {
				this.line3_width = gr.CalcTextWidth(this.txt_line3, g_font.normal);
				this.tooltip_line3 = (this.line3_width>this.txt_width);
			}
			gr.DrawText(this.txt_line3, g_font.normal, colors.faded_txt, this.x, this.y+tiPx(46)+text_y_adj, this.txt_width, tiPx(30), DT_CENTER | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
		}
    };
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
				if(x>this.x && x<this.x+this.w && y>this.y + rbutton[0].height + (properties.doubleRowText?0:2) && y<this.y+this.h){
					this.isHover = true;
					if(this.tooltip_line1 || this.tooltip_line2 || this.tooltip_line3){
						this.tooltip_activated = true;
						g_tooltip.ActivateDelay(this.txt_line1+"\n"+this.txt_line2+"\n"+this.txt_line3, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, "trackinfos");
					} else if(this.tooltip_activated){
						this.tooltip_activated = false;
						g_tooltip.Deactivate();
					}
				} else if(this.tooltip_activated){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;
			case 'leave':
				if(this.isHover){
					this.isHover = false;
				}
				if(this.tooltip_activated){
					this.tooltip_activated = false;
					g_tooltip.Deactivate();
				}
			break;
		}
    }
}
function on_script_unload() {
	tiSpecStop();
	g_infos.time_circle && window.ClearInterval(g_infos.time_circle);
	g_infos.time_circle = false;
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
function on_metadb_changed(metadbs, fromhook) {
	g_infos.on_metadb_changed(metadbs, fromhook);
}
function set_update_function(string){
	if(string=="") Update_Required_function=string;
	else if( Update_Required_function.indexOf("g_infos.on_metadb_changed(g_infos.metadb,false")!=-1) return;
	else Update_Required_function=string;
}
function on_mouse_rbtn_up(x, y){
	var main_menu = window.CreatePopupMenu();
	var idx;

	main_menu.AppendMenuItem(MF_STRING, 35, "设置...");
	if(g_cover.isValid()){
		var now_playing_track = fb.GetNowPlaying();
		main_menu.AppendMenuItem(MF_STRING, 1, "以完整/原始尺寸打开封面");
		main_menu.AppendMenuItem(MF_STRING, 6, "打开所在文件夹");
		main_menu.AppendMenuItem(MF_STRING, 8, "刷新此图片");
		var quickSearchMenu = window.CreatePopupMenu();
		quickSearchMenu.AppendMenuItem(MF_STRING, 34,"相同标题");
		quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
		quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
		quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
		quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
		quickSearchMenu.AppendTo(main_menu, MF_STRING, "快速搜索...");
	}
	main_menu.AppendMenuItem(MF_STRING, 9, "显示正在播放");
	main_menu.AppendMenuItem(MF_STRING, 2, "属性");
	if(utils.IsKeyPressed(VK_SHIFT)) {
		main_menu.AppendMenuItem(MF_STRING, 100, "属性 ");
		main_menu.AppendMenuItem(MF_STRING, 101, "配置...");
		main_menu.AppendMenuItem(MF_STRING, 102, "重新加载");
	}
	idx = main_menu.TrackPopupMenu(x,y);
	switch(true) {
		case (idx == 2):
			runContextCommand("Properties", fb.GetNowPlaying());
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
		case (idx == 1):
			if(!g_cover.isFiller()) openCoverFullscreen(g_cover.metadb, g_cover.artwork);
			break;
		case (idx == 6):
			runContextCommand("Open containing folder", now_playing_track, 8);
			break;
		case (idx == 8):
			fw_notify("RefreshImageCover",g_cover.metadb);
			g_cover.refresh(g_cover.metadb, true);
			break;
		case (idx == 9):
			showNowPlaying(true);
			break;
		case (idx == 30):
			quickSearch(g_cover.metadb,"artist");
			break;
		case (idx == 31):
			quickSearch(g_cover.metadb,"album");
			break;
		case (idx == 32):
			quickSearch(g_cover.metadb,"genre");
			break;
		case (idx == 33):
			quickSearch(g_cover.metadb,"date");
			break;
		case (idx == 34):
			quickSearch(g_cover.metadb,"title");
			break;
		case (idx == 35):
			draw_settings_menu(x,y);
			break;
		default:
			return true;
	}
	main_menu = undefined;

	genrePopupMenu = undefined;
	return true;
}
function draw_settings_menu(x,y){
        var _menu = window.CreatePopupMenu();
        var idx;

		_menu.AppendMenuItem(MF_STRING, 10, "封面始终跟随光标");
		_menu.CheckMenuItem(10,properties.follow_cursor);
		_menu.AppendMenuItem(MF_STRING, 11, "圆形封面");
		_menu.CheckMenuItem(11,properties.circleMode);
		_menu.AppendMenuItem(MF_STRING, 22, "圆角封面");
		_menu.CheckMenuItem(22,properties.roundedMode);
		_menu.AppendMenuItem(MF_STRING, 12, "保持比例")
		_menu.CheckMenuItem(12,globalProperties.keepProportion);
		_menu.AppendMenuItem(MF_STRING, 13, "填满整个空间");
		_menu.AppendMenuItem(MF_STRING, 20, "对此封面禁用封面缓存");
		_menu.CheckMenuItem(20,properties.disableCoverCache);		
		_menu.CheckMenuItem(13,!trackinfostext_state.isActive() && properties.coverNoPadding);				
		_menu.AppendMenuItem(MF_STRING, 18, "显示曲目详情");
		_menu.CheckMenuItem(18, trackinfostext_state.isActive());		
		_menu.AppendMenuItem(trackinfostext_state.isActive()?MF_STRING:MF_GRAYED, 17, "分两行显示详情");
		_menu.CheckMenuItem(17, properties.doubleRowText);
		_menu.AppendMenuItem(trackinfostext_state.isActive()?MF_STRING:MF_GRAYED, 19, "编辑显示的信息");	
		_menu.CheckMenuItem(19, properties.customInfos!="");
		_menu.AppendMenuItem(trackinfostext_state.isActive()?MF_STRING:MF_GRAYED, 16, "显示评级");
		_menu.CheckMenuItem(16,properties.showRating);		
		_menu.AppendMenuItem(MF_STRING, 21, "显示频谱");
		_menu.CheckMenuItem(21, properties.showSpectrum);

		var _single_click_menu = window.CreatePopupMenu();
		_single_click_menu.AppendMenuItem(MF_STRING, 14, "播放 / 暂停");
		_single_click_menu.AppendMenuItem(MF_STRING, 15, "显示正在播放");
		_single_click_menu.CheckMenuRadioItem(14, 15, 14+properties.single_click_action);
		_single_click_menu.AppendTo(_menu, MF_STRING, "封面按钮");

		var _dble_click_menu = window.CreatePopupMenu();
		_dble_click_menu.AppendMenuItem(MF_STRING, 3, "暂停播放");
		_dble_click_menu.AppendMenuItem(MF_STRING, 4, "在所有面板显示正在播放");
		_dble_click_menu.AppendMenuItem(MF_STRING, 5, "以完整/原始尺寸打开封面");
		_dble_click_menu.AppendMenuItem(MF_STRING, 6, "打开所在文件夹");
		_dble_click_menu.AppendMenuItem(MF_STRING, 7, "激活/退出迷你模式");
		_dble_click_menu.AppendMenuItem(MF_STRING, 8, "编辑曲目属性");		
		_dble_click_menu.CheckMenuRadioItem(3, 8, 3+properties.dble_click_action);
		_dble_click_menu.AppendTo(_menu, MF_STRING, "双击动作");

        idx = _menu.TrackPopupMenu(x,y);
        switch(true) {
            case (idx == 2):
				coverpanel_state_big.toggleValue();
                break;
            case (idx == 3):
				properties.dble_click_action = 0;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;
            case (idx == 4):
				properties.dble_click_action = 1;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;
            case (idx == 5):
				properties.dble_click_action = 2;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;
            case (idx == 6):
				properties.dble_click_action = 3;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;
            case (idx == 7):
				properties.dble_click_action = 4;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;
            case (idx == 8):
				properties.dble_click_action = 5;
				window.SetProperty("属性·双击动作", properties.dble_click_action);
                break;				
			case (idx == 10):
				properties.follow_cursor = !properties.follow_cursor;
				window.SetProperty("显示·封面跟随光标", properties.follow_cursor);
				if(properties.follow_cursor) g_cover.on_item_focus_change(-1,-1,-1,fb.GetFocusItem());
				else if(fb.IsPlaying) on_playback_new_track(fb.GetNowPlaying());
				fw_notify("Right_panel_follow_cursor",properties.follow_cursor);
				window.Repaint();
				break;
			case (idx == 11):
				properties.circleMode = !properties.circleMode;
				if(properties.circleMode) properties.roundedMode = false;
				window.SetProperty("显示·圆形模式", properties.circleMode);
				window.SetProperty("显示·圆角封面", properties.roundedMode);
				g_image_cache.resetCache();				
				get_images();
				adaptButtons();
				g_cover.ResetMask();
				g_cover.refreshCurrent();
				window.Repaint();
				break;
			case (idx == 22):
				properties.roundedMode = !properties.roundedMode;
				if(properties.roundedMode) properties.circleMode = false;
				window.SetProperty("显示·圆角封面", properties.roundedMode);
				window.SetProperty("显示·圆形模式", properties.circleMode);
				g_image_cache.resetCache();
				get_images();
				adaptButtons();
				g_cover.ResetMask();
				g_cover.refreshCurrent();
				window.Repaint();
				break;
			case (idx == 12):
				setGlobalParameter("keepProportion",!globalProperties.keepProportion, true);
				g_image_cache.resetCache();
				get_images();
				adaptButtons();
				g_cover.refreshCurrent(undefined,true);
				window.Repaint();
				break;
			case (idx == 13):
				if(!trackinfostext_state.isActive() && properties.coverNoPadding) {
					properties.coverNoPadding = false;					
				} else {
					properties.coverNoPadding = true;
					trackinfostext_state.setValue(0);
				}
				get_images();
				adaptButtons();
				g_cover.refreshCurrent();
				on_size(window.Width,window.Height);
				window.SetProperty("显示·封面无留白", properties.coverNoPadding)
				window.Repaint();
				break;				
            case (idx >= 14 && idx<=15):
				properties.single_click_action = idx-14;
				window.SetProperty("属性·单击动作", properties.single_click_action);
                break;
			case (idx == 16):
				properties.showRating = !properties.showRating;
				window.SetProperty("显示·显示评级", properties.showRating);
				get_images();
				g_cover.refreshCurrent();
				on_size(window.Width,window.Height);			
				adaptButtons();
				window.Repaint();
				break;	
			case (idx == 17):
				properties.doubleRowText = !properties.doubleRowText;
				window.SetProperty("显示·双行文本", properties.doubleRowText);
				window.Repaint();
				break;				
			case (idx == 21):
				properties.showSpectrum = !properties.showSpectrum;
				window.SetProperty("显示·曲目信息频谱", properties.showSpectrum);
				if(properties.showSpectrum && fb.IsPlaying && !fb.IsPaused) tiSpecStart();
				else tiSpecStop();
				on_size(window.Width,window.Height);
				window.Repaint();
				break;
			case (idx == 18):
				trackinfostext_state.toggleValue();
				get_images();
				g_cover.refreshCurrent();
				on_size(window.Width,window.Height);			
				adaptButtons();				
				window.Repaint();
				break;					
			case (idx == 19): 
					var customInfos_splitted = properties.customInfos.split(" ^^ ");
					if(typeof customInfos_splitted[1] === "undefined") customInfos_splitted[1] = "";
					customNowPlayingInfos("编辑显示的信息"
										,"<div class='titleBig'>编辑显示的信息</div><div class='separator'></div><br/>为每一行显示的信息输入标题格式化脚本。将两行都留空以使用默认信息。默认信息为：\n\n     第 1 行：%artist%  |  %album% (%date%)\n     第 2 行：%codec% | %codec_profile% | %bitrate%K | %play_count%\n\n此处可使用完整的 foobar2000 标题格式化语法。<br/><a href=\"http://tinyurl.com/lwhay6f\" target=\"_blank\">点击此处</a>了解 foobar 标题格式化的信息。(http://tinyurl.com/lwhay6f)<br/>"
										,''
										,'第一行:##第二行:'
										,customInfos_splitted[0]+'##'+customInfos_splitted[1]);

				window.Repaint();
				break;				
			case (idx == 20): 
				properties.disableCoverCache = !properties.disableCoverCache;
				window.SetProperty("显示·禁用封面缓存", properties.disableCoverCache);
				get_images();
				adaptButtons();
				g_image_cache.resetCache();
				g_cover.refreshCurrent(undefined,true);
				window.Repaint();
				break;					
            default:
				return true;
        }
        _menu = undefined;
        return true;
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
	} else {
		fb.Volume=fb.Volume + Math.pow((120+fb.Volume)/100,1/1000)*intern_step*2;
		fw_notify("AdjustVolume", true);
		g_infos.cycle_infos();
	}
}
function get_colors(){
	get_colors_global();
	if(properties.darklayout) {
		colors.grad_bottom = GetGrey(0,125);
		colors.grad_top = GetGrey(0,30);
		colors.visu_grad_borders = GetGrey(0,0);
		colors.visu_grad_middle = GetGrey(0,50);
		colors.animation = GetGrey(255);
		colors.btn_grad_borders = GetGrey(0,50);
		colors.btn_grad_middle = GetGrey(0,180);
		colors.border_covers = GetGrey(255,50);
		colors.btn_bg_inverse = GetGrey(255,220);
		colors.btn_bg = GetGrey(0,220);
	} else {
		colors.grad_bottom = GetGrey(0,20);
		colors.grad_top = GetGrey(0,20);
		colors.visu_grad_borders = GetGrey(0,0);
		colors.visu_grad_middle = GetGrey(0,50);
		colors.animation = GetGrey(255);
		colors.btn_grad_borders = GetGrey(0,30);
		colors.btn_grad_middle = GetGrey(0,120);
		colors.border_covers = GetGrey(0,50);
		colors.btn_bg = GetGrey(255,220);
		colors.btn_bg_inverse = GetGrey(0,220);
	}
	colors.border_light = GetGrey(255,20);
	colors.border_dark = GetGrey(0,50);
	colors.line_bottom = GetGrey(40,200);
	colors.btn_shadow = GetGrey(0,100);
	colors.overlay_on_hover = GetGrey(0,130);
	colors.btns = GetGrey(255);
}
function on_font_changed(){
	get_font();
	themeRebuildImages();
}
function get_images(){
	images.mini_pause_img = { glyph: 0xE769, size: 21, Width: 68, Height: 68, color: 'btns' };
	images.mini_mini_pause_img = { glyph: 0xE769, size: 17, Width: 68, Height: 68, color: 'btns' };
	images.pause_img = { glyph: 0xE769, size: 30, Width: 70, Height: 70, color: 'btns' };
	images.random_img = { glyph: 0xE7AD, size: 30, Width: 68, Height: 68, color: 'btns' };
	images.random_img_mini = { glyph: 0xE7AD, size: 23, Width: 68, Height: 68, color: 'btns' };

	images.play_img = { glyph: 0xE768, size: 26, Width: 70, Height: 70, color: 'btns' };

	var gb;
	images.nowplaying_img = { nowplaying: true, Width: 68, Height: 68 };

	pointArr = {
		p1: Array(9, 1, 6.4, 6, 1, 6.6, 4.6, 10.6, 4, 16.2, 9, 13.4, 14, 16.2, 13.6, 10.6, 17, 6.6, 11.6, 6),
		p2: Array(2,1,2,16,8,12,14,16,14,1)
	}
}
function on_colours_changed(){
	if(tiSpec) tiSpecBuildPalette();
	window.Repaint();
}
function on_init(){
	g_image_cache = new oImageCache;
	g_genre_cache = new oGenreCache();
	g_cover = new oCover();
	g_resizing = new Resizing("rightsidebar",true,false);
	g_cursor = new oCursor();
	g_tooltip = new oTooltip();
	setDarkLayout();
	get_colors();
	get_images();
	setButtons();
	get_font();
	themeRebuildImages();
	g_infos = new oInfos();
	on_layout_change();
	initbutton();
	if(fb.IsPlaying) on_playback_new_track(fb.GetNowPlaying());
	else g_infos.on_item_focus_change(-1,-1,-1,fb.GetFocusItem());
	if(fb.IsPlaying) g_cover.getArtwork(fb.GetNowPlaying(), true, plman.PlayingPlaylist);
	else g_cover.getArtwork(fb.GetFocusItem(), false, plman.ActivePlaylist);
	if(fb.IsPlaying && !fb.IsPaused && properties.showSpectrum) tiSpecStart();
}

var TI_SPEC_N = 2048;
var TI_SPEC_FMIN = 30, TI_SPEC_FMAX = 16000;
var TI_SPEC_MAXBARS = 96;
var tiSpec = null;
var tiSpecCover = { key: null, scheme: null, retry: 0, poll: 0 };
var tiSpecHeightProp = window.GetProperty("频谱·曲目信息高度(px)", 0);

function tiSpecRGB2HSL(c) {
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
function tiSpecHSL2RGB(h, s, l) {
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
function tiSpecMixColour(c1, c2, t) {
	if (t < 0) t = 0; else if (t > 1) t = 1;
	var r = Math.round(((c1 >> 16) & 0xff) + (((c2 >> 16) & 0xff) - ((c1 >> 16) & 0xff)) * t);
	var g = Math.round(((c1 >> 8) & 0xff) + (((c2 >> 8) & 0xff) - ((c1 >> 8) & 0xff)) * t);
	var b = Math.round((c1 & 0xff) + ((c2 & 0xff) - (c1 & 0xff)) * t);
	return (0xff000000 | (r << 16) | (g << 8) | b) >>> 0;
}
function tiSpecCoverScheme(img) {
	var dark = true;
	try { if (typeof fw_isDark === 'function') dark = !!fw_isDark(); } catch (eD) {   }
	return coverSchemeExtract(img, dark);
}
function tiSpecCoverRequest(force) {
	if (!tiSpec) return;
	var img = null;
	try { if (g_cover && g_cover.isSetArtwork()) img = g_cover.artwork; } catch (eImg) { img = null; }
	if (!img) {
		if (tiSpecCover.scheme) { tiSpecCover.scheme = null; tiSpecBuildPalette(); }
		tiSpecCover.key = null;
		return;
	}
	var key = "";
	try { key = g_cover.cachekey || g_cover.playing_cachekey || ""; } catch (eKey) { key = ""; }
	try { if (!key) key = (fb.GetNowPlaying() && fb.GetNowPlaying().Path) || ""; } catch (eKey2) { key = ""; }
	if (!force && key && key === tiSpecCover.key && tiSpecCover.scheme) return;
	tiSpecCover.key = key;
	tiSpecCover.scheme = tiSpecCoverScheme(img);
	tiSpecBuildPalette();
}
function tiSpecBuildPalette() {
	if (!tiSpec) return;
	var dark = true;
	try { if (typeof fw_isDark === 'function') dark = !!fw_isDark(); } catch (eD) {   }
	var sc = tiSpecCover.scheme;
	var hh = 0, topS = 0, topL, botL;
	if (sc) {
		var th = tiSpecRGB2HSL(sc.hl), bh = tiSpecRGB2HSL(sc.bg);
		hh = th[0]; topS = th[1]; topL = th[2];
		botL = bh[2] * 0.55 + th[2] * 0.45;
		tiSpec.colourSrc = "封面";
	} else {
		topL = dark ? 0.76 : 0.16;
		botL = dark ? 0.36 : 0.58;
		tiSpec.colourSrc = "主题";
	}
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
	tiSpec.topColour = tiSpecHSL2RGB(hh, topS, topL);
	tiSpec.botColour = tiSpecHSL2RGB(hh, botS, botL);
	tiSpec.peakColour = dark
		? tiSpecMixColour(tiSpec.topColour, 0xfff7faff, 0.42)
		: tiSpecMixColour(tiSpec.topColour, 0xff000000, 0.35);
	tiSpec.ramp = null;
}
function tiSpecRamp(n) {
	if (!tiSpec) return null;
	if (n < 2) n = 2;
	if (tiSpec.ramp && tiSpec.rampKey === n) return tiSpec.ramp;
	var a = [];
	for (var i = 0; i < n; i++) {
		var t = i / (n - 1);
		a.push(tiSpecMixColour(tiSpec.botColour, tiSpec.topColour, Math.pow(t, 0.72)));
	}
	tiSpec.ramp = a;
	tiSpec.rampKey = n;
	return a;
}
function tiSpecInit() {
	if (tiSpec) return;
	tiSpec = {
		pcm: new Float32Array(131072),
		info: { SampleCount: 0, ChannelCount: 0, SampleRate: 0, ChannelConfig: 0 },
		re: new Float64Array(TI_SPEC_N),
		im: new Float64Array(TI_SPEC_N),
		mag: new Float64Array((TI_SPEC_N >> 1) + 1),
		win: new Float64Array(TI_SPEC_N),
		lo: new Int32Array(TI_SPEC_MAXBARS),
		hi: new Int32Array(TI_SPEC_MAXBARS),
		p0: new Float64Array(TI_SPEC_MAXBARS),
		p1: new Float64Array(TI_SPEC_MAXBARS),
		level: new Float64Array(TI_SPEC_MAXBARS),
		peak: new Float64Array(TI_SPEC_MAXBARS),
		pvel: new Float64Array(TI_SPEC_MAXBARS),
		hold: new Float64Array(TI_SPEC_MAXBARS),
		bands: 0, sr: 0, timer: null, lastTick: 0, quiet: true, ok: false,
		topColour: 0, botColour: 0, peakColour: 0, colourSrc: "",
		ramp: null, rampKey: 0
	};
	for (var i = 0; i < TI_SPEC_N; i++)
		tiSpec.win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (TI_SPEC_N - 1));
	tiSpecBuildPalette();
	tiSpecCover.key = null;
	tiSpecCover.retry = 0;
	tiSpecCover.poll = 0;
	tiSpecCoverRequest(true);
}
function tiSpecFFT(re, im, n) {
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
function tiSpecConfigBands(count, sr) {
	if (count > TI_SPEC_MAXBARS) count = TI_SPEC_MAXBARS;
	if (count !== tiSpec.bands) {
		for (var z = 0; z < TI_SPEC_MAXBARS; z++) {
			tiSpec.level[z] = 0; tiSpec.peak[z] = 0; tiSpec.pvel[z] = 0; tiSpec.hold[z] = 0;
		}
	}
	var half = TI_SPEC_N >> 1;
	var scale = TI_SPEC_N / (sr || 44100);
	var ratio = TI_SPEC_FMAX / TI_SPEC_FMIN;
	for (var i = 0; i < count; i++) {
		var f0 = TI_SPEC_FMIN * Math.pow(ratio, i / count);
		var f1 = TI_SPEC_FMIN * Math.pow(ratio, (i + 1) / count);
		var a = f0 * scale, b = f1 * scale;
		tiSpec.p0[i] = a; tiSpec.p1[i] = b;
		var b0 = Math.max(1, Math.floor(a));
		var b1 = Math.min(half, Math.max(b0 + 1, Math.ceil(b)));
		tiSpec.lo[i] = b0; tiSpec.hi[i] = b1;
	}
	tiSpec.bands = count;
	tiSpec.sr = sr || 44100;
}
function tiSpecGrab() {
	var info = tiSpec.info;
	info.SampleCount = 0;
	try {
		if (typeof fb.GetAudioChunkTo === 'function') {
			if (!fb.GetAudioChunkTo(tiSpec.pcm, 0.05, -0.02, info)) return false;
		} else if (typeof fb.GetAudioChunk === 'function') {
			var c = fb.GetAudioChunk(0.05, -0.02);
			if (!c) return false;
			info.SampleCount = c.SampleCount || 0;
			info.ChannelCount = c.ChannelCount || 0;
			info.SampleRate = c.SampleRate || 0;
			if (typeof c.CopyDataTo === 'function') {
				var need = info.SampleCount * info.ChannelCount;
				if (need > 0) {
					if (tiSpec.pcm.length < need) tiSpec.pcm = new Float32Array(need);
					if (!c.CopyDataTo(tiSpec.pcm)) return false;
				}
			} else if (c.Data) {
				tiSpec.pcm = c.Data;
			} else return false;
		} else return false;
	} catch (e) { return false; }
	return info.SampleCount > 0 && info.ChannelCount > 0 && info.SampleRate > 0;
}
function tiSpecAnalyse(dt) {
	var info = tiSpec.info, n = TI_SPEC_N, half = n >> 1;
	var ch = info.ChannelCount || 2;
	var used = 0, i, k;
	if (tiSpec.ok) {
		used = Math.min(info.SampleCount, n);
		if (used < 64) used = 0;
	}
	if (used > 0) {
		var first = info.SampleCount - used;
		for (i = 0; i < n; i++) { tiSpec.re[i] = 0; tiSpec.im[i] = 0; }
		for (i = 0; i < used; i++) {
			var sum = 0, off = (first + i) * ch;
			for (k = 0; k < ch; k++) sum += tiSpec.pcm[off + k] || 0;
			tiSpec.re[i] = (sum / ch) * tiSpec.win[i];
		}
		tiSpecFFT(tiSpec.re, tiSpec.im, n);
		var gain = 4 / used;
		for (i = 0; i <= half; i++)
			tiSpec.mag[i] = Math.sqrt(tiSpec.re[i] * tiSpec.re[i] + tiSpec.im[i] * tiSpec.im[i]) * gain;
	}
	var attack = 1 - Math.exp(-dt / 0.018);
	var release = 1 - Math.exp(-dt / 0.095);
	var gravity = 3.0;
	for (i = 0; i < tiSpec.bands; i++) {
		var target = 0;
		if (used > 0) {
			var a = tiSpec.p0[i], b = tiSpec.p1[i], mag;
			if (b - a < 1) {
				var cPos = Math.max(1, Math.min(half - 1, Math.sqrt(a * b)));
				var bIdx = Math.floor(cPos), frac = cPos - bIdx;
				var m0 = tiSpec.mag[bIdx], m1 = tiSpec.mag[Math.min(half, bIdx + 1)];
				mag = m0 + (m1 - m0) * frac;
			} else {
				var energy = 0, cnt = 0;
				for (k = tiSpec.lo[i]; k < tiSpec.hi[i] && k <= half; k++) { energy += tiSpec.mag[k] * tiSpec.mag[k]; cnt++; }
				mag = Math.sqrt(energy / Math.max(1, cnt));
			}
			var db = 20 * Math.log(Math.max(1e-12, mag)) / Math.LN10;
			target = (db + 72) / 72;
			if (target < 0) target = 0; else if (target > 0.98) target = 0.98;
		}
		var lv = tiSpec.level[i];
		lv += (target - lv) * (target >= lv ? attack : release);
		if (lv < 0) lv = 0; else if (lv > 0.98) lv = 0.98;
		tiSpec.level[i] = lv;
		var pk = tiSpec.peak[i];
		if (lv >= pk) { pk = lv; tiSpec.pvel[i] = 0; tiSpec.hold[i] = 0.10; }
		else {
			var hd = tiSpec.hold[i] - dt;
			if (hd < 0) hd = 0;
			tiSpec.hold[i] = hd;
			if (hd <= 0) {
				var vel = tiSpec.pvel[i] + gravity * dt;
				pk -= vel * dt;
				tiSpec.pvel[i] = vel;
				if (pk <= lv) { pk = lv; tiSpec.pvel[i] = 0; }
			}
		}
		if (pk < lv) pk = lv; else if (pk > 0.98) pk = 0.98;
		tiSpec.peak[i] = pk;
	}
}
function tiSpecBarCount() {
	var barW = 4, gap = 2;
	var w = Math.max(20, ww - 20);
	var c = Math.floor((w + gap) / (barW + gap));
	if (c < 4) c = 4;
	if (c > TI_SPEC_MAXBARS) c = TI_SPEC_MAXBARS;
	return c;
}
function tiSpecAreaHeight() {
	if (!properties.showSpectrum || !wh || wh < eolePx(120)) return 0;
	var infoH = trackinfostext_state.isActive() ? track_infos_height + (properties.showRating ? rating_height : 0) : 0;
	var room = wh - infoH - TI_SPEC_GAP;
	if (room < eolePx(90)) return 0;
	var h = tiSpecHeightProp > 0 ? eolePx(tiSpecHeightProp) : Math.round(wh * 0.18);
	h = Math.max(eolePx(28), Math.min(eolePx(56), h));
	if (h > room - eolePx(60)) h = room - eolePx(60);
	if (h < eolePx(24)) return 0;
	return h;
}
function tiSpecReserveHeight() {
	var h = tiSpecAreaHeight();
	return h > 0 ? h + TI_SPEC_GAP : 0;
}
function tiSpecFillBar(gr, px, barW, topY, baseY, bh, plotH, ramp, rampN) {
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
function tiSpecDraw(gr, x0, y0, w, h) {
	if (!tiSpec || w < 24 || h < 12) return;
	var barW = 4, gap = 2;
	var count = Math.floor((w + gap) / (barW + gap));
	if (count < 4) return;
	if (count > TI_SPEC_MAXBARS) count = TI_SPEC_MAXBARS;
	if (count !== tiSpec.bands) tiSpecConfigBands(count, tiSpec.info.SampleRate || tiSpec.sr || 44100);
	var totalW = count * barW + (count - 1) * gap;
	var left = x0 + Math.floor((w - totalW) / 2);
	if (left < x0) left = x0;
	var plotH = h - 4;
	if (plotH < 8) return;
	var baseY = y0 + h - 2;
	var ramp = tiSpecRamp(plotH);
	if (!ramp) return;
	var rampN = ramp.length;
	var peakCol = tiSpec.peakColour || ramp[rampN - 1];
	for (var i = 0; i < count; i++) {
		var lv = tiSpec.level[i];
		var px = left + i * (barW + gap);
		if (lv > 0.003) {
			var bh = Math.round(lv * plotH);
			if (bh < 1) bh = 1;
			tiSpecFillBar(gr, px, barW, baseY - bh, baseY, bh, plotH, ramp, rampN);
		}
		var pk = tiSpec.peak[i];
		if (pk > lv + 0.008 && pk > 0.01)
			gr.FillSolidRect(px, baseY - Math.round(pk * plotH), barW, 1, peakCol);
	}
}
function tiSpecTick() {
	if (!tiSpec || !properties.showSpectrum) return;
	try {
		if (window.IsVisible === false) return;
		var now = Date.now();
		var dt = tiSpec.lastTick ? (now - tiSpec.lastTick) / 1000 : 0.033;
		tiSpec.lastTick = now;
		if (dt < 0.002) dt = 0.002; else if (dt > 0.25) dt = 0.25;
		tiSpec.ok = tiSpecGrab();
		tiSpecCover.poll++;
		if (tiSpecCover.poll >= 30) { tiSpecCover.poll = 0; tiSpecCoverRequest(false); }
		var cnt = tiSpecBarCount();
		if (cnt !== tiSpec.bands || !tiSpec.sr) tiSpecConfigBands(cnt, tiSpec.info.SampleRate || 44100);
		tiSpecAnalyse(dt);
		var active = tiSpec.ok;
		if (!active) {
			for (var i = 0; i < tiSpec.bands; i++) {
				if (tiSpec.level[i] > 0.004 || tiSpec.peak[i] > 0.004) { active = true; break; }
			}
		}
		if (active) {
			tiSpec.quiet = false;
			var h = tiSpecAreaHeight();
			if (h > 0) window.RepaintRect(0, wh - h, ww, h);
		} else if (!tiSpec.quiet) {
			tiSpec.quiet = true;
			var h2 = tiSpecAreaHeight();
			if (h2 > 0) window.RepaintRect(0, wh - h2, ww, h2);
		}
	} catch (e) {   }
}
function tiSpecStart() {
	tiSpecStop();
	if (!properties.showSpectrum) return;
	tiSpecInit();
	tiSpec.lastTick = 0;
	tiSpec.quiet = true;
	tiSpec.timer = setInterval(tiSpecTick, 33);
}
function tiSpecStop() {
	if (tiSpec && tiSpec.timer) { clearInterval(tiSpec.timer); tiSpec.timer = null; }
}

on_init();
