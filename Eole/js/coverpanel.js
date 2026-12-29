window.DrawMode = 1;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }
var colors = {};
var properties = {
	panelName: 'coverpanel',
	panelFontAdjustement: 0,
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
	showVisualization: window.GetProperty("显示可视化", 1),
	showTrackInfo: window.GetProperty("显示曲目信息", false),
    random_function: window.GetProperty("随机函数", "default"),
    minimode_dark_theme: window.GetProperty("迷你模式·深色主题", true),
    library_dark_theme: window.GetProperty("媒体库·深色主题", true),
    playlists_dark_theme: window.GetProperty("播放列表·深色主题", true),
    bio_dark_theme: window.GetProperty("艺术家简介·深色主题", true),
    dble_click_action: window.GetProperty("属性·双击动作", 0),
    dble_click_enabled: window.GetProperty("属性·启用双击动作", true),
	deleteSpecificImageCache : window.GetProperty("封面·待删除缓存的键(下次启动)", ""),
	forcedarklayout: window.GetProperty("显示·强制深色布局", true),
	roundedCover: window.GetProperty("封面·圆角封面", true),
	tintOnHover : true,
	rawBitmap: false,
	refreshRate: 50,
}
var visu_margin_left = 0;
var g_genre_cache = null;
var cover_path="";
var text_height=wh-8;
var global_vertical_fix=0;
var Visualization_top_m=10;
var nowPlaying_cachekey = "";
var height_bar_1,height_bar_2,height_bar_3;
var coef_bar_1, coef_bar_2, coef_bar_3;
var direction_bar_1,direction_bar_2,direction_bar_3;
var bar_margin = 4;
var bar_width=2;
var height_bar_max=20;
var bar_height_min=1;
var b_img;
var g_text_artist="";
var g_text_title="";
var images = {};
var buttons = {};
var animationTimer = false;
var randomBtnTimer = false;
var Randomsetfocus=false;
var immersedLyricsActive=false;
var tooltipDoubleClicText = "";
var ww = 0,
    wh = 0;
var cur_btn = null;
var g_down = false;
var g_dble_click = false;
var g_cover_click = false;
var g_single_click_timer = false;
var animationStartTime = 0;
var animationCounter = 0;
var Pause_width = 34;
var current_played_track = null;
var g_rating = 0;
var g_dragndrop_x = 0;
var g_dragndrop_y = 0;
var g_dragndrop_timer = false;
var g_dragndrop_targetPlaylistId = -1;
timers = {
    waitForRandomization: false,
    SetRating: false,
    hideVolume: false,
};
function toggleImmersedLyrics(){
	try { fw_notify('immersed_lyrics_toggle', true); } catch (e) {   }
}
function applyImmersedLyricsVisual(){
	var glyph = immersedLyricsActive ? 0xE70D : 0xE70E;
	var keys = ['pause_img', 'mini_pause_img', 'mini_mini_pause_img'];
	for (var i = 0; i < keys.length; i++) {
		if (images[keys[i]]) images[keys[i]].glyph = glyph;
	}
}
function setButtons(){
	buttons = {
		Pause: new SimpleButton( ww/2-Pause_width/2,wh/2-images.pause_img.Height/2+global_vertical_fix, Pause_width, 74, "沉浸歌词", function () {
			toggleImmersedLyrics();
		},function () {
			toggleImmersedLyrics();
		},images.pause_img,images.pause_img,undefined,'immersed'),
		Random: new SimpleButton( ww/2-images.pause_img.Width/2, wh/2-images.pause_img.Height/2+global_vertical_fix, 74, 74, "随机", function () {
			play_random(properties.random_function);
		},null,images.random_img,images.random_img,undefined,'random')
	}
}
function setRatingBtn(metadb,new_rating){
	metadb = typeof metadb !== 'undefined' ? metadb : fb.GetNowPlaying();
	if (metadb) {
		if(typeof new_rating == 'undefined') g_rating = fb.TitleFormat("$if2(" + (globalProperties.use_ratings_file_tags ? "$meta(rating)" : "%rating%") + ",0)").EvalWithMetadb(metadb);
		else g_rating = new_rating;
	} else {
		g_rating = 0;
	}
}
function adaptButtons(){
	if(layout_state.isEqual(0) && !mini_controlbar.isActive()) {
		buttons.Random.N_img = images.random_img;
		buttons.Random.H_img = images.random_img;
		buttons.Random.D_img = images.random_img;
		buttons.Pause.N_img = images.pause_img;
		buttons.Pause.H_img = images.pause_img;
		buttons.Pause.D_img = images.pause_img;
	} else if(layout_state.isEqual(0)) {
		buttons.Random.N_img = images.random_img;
		buttons.Random.H_img = images.random_img;
		buttons.Random.D_img = images.random_img;
		buttons.Pause.N_img = images.mini_pause_img;
		buttons.Pause.H_img = images.mini_pause_img;
		buttons.Pause.D_img = images.mini_pause_img;
	} else {
		buttons.Random.N_img = images.random_img_mini;
		buttons.Random.H_img = images.random_img_mini;
		buttons.Random.D_img = images.random_img_mini;
		buttons.Pause.N_img = images.mini_mini_pause_img;
		buttons.Pause.H_img = images.mini_mini_pause_img;
		buttons.Pause.D_img = images.mini_mini_pause_img;
	}
}
function positionButtons(){
    for (var i in buttons) {
		buttons[i].x=Math.round(ww/2-buttons[i].w/2);
		buttons[i].y=Math.round(wh/2-buttons[i].N_img.Height/2+global_vertical_fix);
    }
}
function resetAnimation(){
	animationTimer && window.ClearInterval(animationTimer);
	animationTimer = false;
    height_bar_1=9;
    height_bar_2=15;
    height_bar_3=13;
    direction_bar_1=1;
    direction_bar_2=1;
    direction_bar_3=1;
	coef_bar_1=1.7;
	coef_bar_2=1.4;
	coef_bar_3=2.2;
}
function startAnimation(){
	resetAnimation();
	try{
		animationStartTime = Date.now();
	}catch (e) {   }
	animationCounter = 0;
	if(properties.showVisualization>0){
		animationTimer = setInterval(function() {
			animationCounter++;
			if(fb.IsPlaying && !fb.IsPaused && !Randomsetfocus && window.IsVisible) {
				try{
					if(Math.abs(animationStartTime+animationCounter*properties.refreshRate-Date.now())>500){
						resetAnimation();
						startAnimation();
					}
				}catch (e) {   }
				if(properties.showVisualization>0 && (!g_cover.sidebar_isplaying || layout_state.isEqual(1) || properties.showVisualization==2 || !getTrackInfosVisibility())) {
					if(height_bar_1>height_bar_max) {direction_bar_1=-1;} else if(height_bar_1<bar_height_min) direction_bar_1=1;
					height_bar_1=height_bar_1+(coef_bar_1*direction_bar_1);

					if(height_bar_2>height_bar_max) {direction_bar_2=-1;} else if(height_bar_2<bar_height_min) direction_bar_2=1;
					height_bar_2=height_bar_2+(coef_bar_2*direction_bar_2);

					if(height_bar_3>height_bar_max) {direction_bar_3=-1;} else if(height_bar_3<bar_height_min) direction_bar_3=1;
					height_bar_3=height_bar_3+(coef_bar_3*direction_bar_3);

					window.RepaintRect(visu_margin_left, wh/2-height_bar_max+global_vertical_fix+Visualization_top_m-3, bar_width * 3 + bar_margin * 2+1, height_bar_max+3);
				}
			}
		}, properties.refreshRate);
	}
}
function setTooltipDoubleClicText(){
	switch(true){
		case (properties.dble_click_action==0):
			tooltipDoubleClicText = "暂停播放";
		break;
		case (properties.dble_click_action==1):
			tooltipDoubleClicText = "在所有面板上显示";
		break;
		case (properties.dble_click_action==2):
			tooltipDoubleClicText = "以完整/原始尺寸打开封面";
		break;
		case (properties.dble_click_action==3):
			tooltipDoubleClicText = "打开所在文件夹";
		break;
		case (properties.dble_click_action==4):
			tooltipDoubleClicText = "激活/退出迷你模式";
		break;
	}
}
function SimpleButton(x, y, w, h, text, fonClick, fonDbleClick, N_img, H_img, state, id) {
    this.state = state ? state : ButtonStates.normal;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.text = text;

    this.id = id || text;
    this.fonClick = fonClick;
    this.fonDbleClick = fonDbleClick;
    this.N_img = N_img;
    this.H_img = H_img;

    this.containXY = function (x, y) {
        return (this.x <= x) && (x <= this.x + this.w) && (this.y <= y) && (y <= this.y + this.h);
    }
    this.changeState = function (state) {
        var old = this.state;
        this.state = state;
        return old;
    }
    this.draw = function (gr) {
        var id = this.id || this.text || '';
        b_img = this.N_img;
        var opacity = 255;

        if (id == 'random' || id == 'Random' || id == '随机') {
            if (!Randomsetfocus || !fb.IsPlaying) { this.state = ButtonStates.hide; return; }
            if (this.state != ButtonStates.hover && this.state != ButtonStates.down) this.state = ButtonStates.normal;
        } else if (id == 'immersed' || id == 'Immersed' || id == 'pause' || id == 'Pause' || id == '暂停') {
            if ((!fb.IsPaused && !(fb.IsPlaying && g_cover && g_cover.isHover)) || Randomsetfocus) { this.state = ButtonStates.hide; return; }
            if (this.state == ButtonStates.down) this.state = ButtonStates.hover;
            if (this.state != ButtonStates.hover) this.state = ButtonStates.normal;
        }
        if (this.state == ButtonStates.hide) return;

        switch (this.state)
        {
        case ButtonStates.normal:
            b_img=this.N_img;
            break;

        case ButtonStates.hover:
            b_img=this.H_img || this.N_img;
            break;

        case ButtonStates.down:
            b_img=this.N_img;
            break;
        case ButtonStates.hide:
            return;
        }

        if (!b_img || !b_img.Width || !b_img.Height) return;

		if (this.state == ButtonStates.normal && opacity!=0) gr.FillGradRect(0,0, ww, wh, 0, colors.btn_grad_borders, colors.btn_grad_middle, 0.5);
        if (b_img && b_img.glyph) {
            if (opacity <= 0) return;
            var gf = buttonGlyphFont(eoleGlyphPx(b_img.size || 26));
            if (!gf) return;
            var gw = eoleGlyphPx(b_img.Width || 68), gh = eoleGlyphPx(b_img.Height || 68);
            var is_dark = cover_glyph_is_dark();
            cover_draw_glyph_text(gr, String.fromCharCode(b_img.glyph), gf, is_dark ? GetGrey(215) : GetGrey(45),
                Math.round((ww - gw) / 2), Math.round((wh - gh) / 2), gw, gh);
            return;
        }

        gr.DrawImage(b_img, Math.round((ww-b_img.Width)/2), Math.round((wh-b_img.Height)/2),
            b_img.Width, b_img.Height, 0, 0, b_img.Width, b_img.Height, 0, opacity);
    }

    this.onClick = function () {
        this.fonClick && this.fonClick();
    }
    this.onDbleClick = function () {
        if(this.fonDbleClick) {this.fonDbleClick && this.fonDbleClick();}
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
	if(properties.showVisualization>0) {
		if(properties.showTrackInfo)
			visu_margin_left = 29 + bar_margin;
		else visu_margin_left = ww/2 - 3 - bar_margin;
	}
	else visu_margin_left = 0;
}

var g_cover_glyph_ok = false;
try { g_cover_glyph_ok = !!utils.CheckFont('Segoe Fluent Icons'); } catch(eGGO) { g_cover_glyph_ok = false; }
var g_cover_glyph_rgb_src = null;
var g_cover_glyph_rgb = null;
function cover_glyph_is_dark(){
	try {
		if (typeof g_cover !== 'undefined' && g_cover && g_cover.isSetArtwork && g_cover.isSetArtwork()) {
			var img = g_cover.resized ? g_cover.artwork_resized : g_cover.artwork;
			if (img) {
				if (img !== g_cover_glyph_rgb_src) {
					g_cover_glyph_rgb_src = img;
					g_cover_glyph_rgb = eoleCoverSampleRGB(img);
				}
				if (g_cover_glyph_rgb) {
					var overlay = (properties.tintOnHover && g_cover.isHover) ? colors.overlay_on_hover : null;
					var sampled = eoleCoverIsDarkFromRGB(g_cover_glyph_rgb, overlay);
					if (sampled !== null && typeof sampled !== 'undefined') return sampled;
				}
			}
		}
	} catch (eGD0) {   }
	try {
		if (typeof cover_dark_layout === 'function') return !!cover_dark_layout();
	} catch (eGD1) {   }
	return !!properties.darklayout;
}
function cover_draw_glyph_text(gr, ch, f, col, x, y, w, h){
	if(!gr || !f) return false;
	var isD2D = false;
	try { isD2D = (typeof window !== 'undefined' && window.DrawMode === 1); } catch(eDM) { isD2D = false; }
	if(isD2D && typeof gr.DrawString === 'function') {
		/* D2D DrawString avoids ClearType alpha loss on transparent offscreen surfaces (rounded cover). */
		gr.DrawString(String(ch), f, col, x, y, w, h, 0x11000000);
		return true;
	}
	var flags = DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX;
	if(typeof gr.DrawText === 'function') gr.DrawText(String(ch), f, col, x, y, w, h, flags);
	else if(typeof gr.GdiDrawText === 'function') gr.GdiDrawText(String(ch), f, col, x, y, w, h, flags);
	else return false;
	return true;
}
function draw_unplayed_glyph(gr, ch){
	var side = Math.round(Math.min(ww, wh) * 0.55);
	side = Math.max(12, Math.min(side, 96));
	var f = buttonGlyphFont(side);
	if(!f) return false;
	var is_dark = cover_glyph_is_dark();
	var col = is_dark ? GetGrey(215) : GetGrey(45);
	cover_draw_glyph_text(gr, ch, f, col, 0, 0, ww, wh);
	return true;
}
var g_cover_round_mask = null;
var g_cover_round_mask_key = "";
var COVER_WINDOW_CORNER_RADIUS_DIP = 8;
function cover_corner_radius_px() {
	// 固定跟随 Windows 11 窗口圆角：96 DPI 下 8px，随 DPI 线性缩放
	var scale = 1;
	try {
		var d = Number(window.DPI);
		if (d > 0) scale = d / 96;
	} catch (eCR0) { scale = 1; }
	if (!(scale > 0)) scale = 1;
	return Math.max(1, Math.round(COVER_WINDOW_CORNER_RADIUS_DIP * scale));
}
var COVER_ROUND_CURVE_STEPS = 64;
function cover_fill_round_shape(gb, x, y, w, h, rad, color) {
	x = Math.round(x); y = Math.round(y);
	w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
	rad = Math.max(0, Math.min(rad, w / 2, h / 2));
	if (rad <= 0.001) { gb.FillSolidRect(x, y, w, h, color); return; }
	var steps = COVER_ROUND_CURVE_STEPS;
	var pts = [];
	function addCorner(cx, cy, sx, sy, startPi2, endPi2) {
		for (var i = 0; i <= steps; ++i) {
			var t = i / steps;
			var phi = startPi2 + (endPi2 - startPi2) * t;
			pts.push(x + cx + sx * rad * Math.cos(phi), y + cy + sy * rad * Math.sin(phi));
		}
	}
	// 顺时针：右上(上→右) → 右下(右→下) → 左下(下→左) → 左上(左→上)
	addCorner(w - rad, rad, 1, -1, Math.PI / 2, 0);
	addCorner(w - rad, h - rad, 1, 1, 0, Math.PI / 2);
	addCorner(rad, h - rad, -1, 1, Math.PI / 2, 0);
	addCorner(rad, rad, -1, -1, 0, Math.PI / 2);
	try { gb.SetSmoothingMode(2); } catch (eCRS0) {   }
	gb.FillPolygon(color, 1, pts);
	try { gb.SetSmoothingMode(0); } catch (eCRS1) {   }
}
function cover_round_mask(w, h, rad) {
	var key = w + "x" + h + ":" + rad;
	if (g_cover_round_mask && g_cover_round_mask_key === key) return g_cover_round_mask;
	var ss = 4, sw = w * ss, sh = h * ss;
	var m = gdi.CreateImage(sw, sh);
	var g = m.GetGraphics();
	g.FillSolidRect(0, 0, sw, sh, GetGrey(255));
	cover_fill_round_shape(g, 0, 0, sw, sh, rad * ss, GetGrey(0));
	m.ReleaseGraphics(g);
	m = m.Resize(w, h, 7);
	g_cover_round_mask = m;
	g_cover_round_mask_key = key;
	return m;
}
function paint_cover_panel(gr) {
	var use_glyph_placeholder = false;
	var placeholder_glyph = layout_state.isEqual(1) ? '\uE72C' : '\uEDA4';
	if (!fb.IsPlaying) {
		g_cover.reset();
		if (g_cover_glyph_ok) use_glyph_placeholder = true;
    nowPlaying_cachekey = null;
	}

	if (!use_glyph_placeholder && !g_cover.isSetArtwork()) {
		try {
			tracktype = TrackType(fb.GetNowPlaying());
			tracktype === 3
        ? g_cover.setArtwork(globalProperties.stream_img, true, true)
        : g_cover.setArtwork(globalProperties.nocover_img, true, true);
		} catch (e) {
      g_cover.setArtwork(globalProperties.nocover_img, true, true);
    }
	}

	if (use_glyph_placeholder) draw_unplayed_glyph(gr, placeholder_glyph);
	else g_cover.draw(gr,0,0);

	if(fb.IsPlaying){
		gr.FillGradRect(0,-1, ww, wh+1, 270, colors.grad_bottom, colors.grad_top,1);
		if(properties.showVisualization>0 && !fb.IsPaused && !Randomsetfocus && (!g_cover.sidebar_isplaying || layout_state.isEqual(1) || properties.showVisualization==2 || !getTrackInfosVisibility())) {
			gr.FillGradRect(0,0, ww, wh, 0, colors.visu_grad_borders, colors.visu_grad_middle, 0.5);
			gr.FillSolidRect(visu_margin_left, wh/2-height_bar_1+global_vertical_fix+Visualization_top_m, bar_width, height_bar_1, colors.animation);
			gr.FillSolidRect(visu_margin_left + bar_margin + bar_width, wh/2-height_bar_3+global_vertical_fix+Visualization_top_m, bar_width, height_bar_3, colors.animation);
			gr.FillSolidRect(visu_margin_left + bar_margin*2 + bar_width*2, wh/2-height_bar_2+global_vertical_fix+Visualization_top_m, bar_width, height_bar_2, colors.animation);
		}
	}

	drawAllButtons(gr);

}
var g_cover_round_tmp = null;
var g_cover_round_tmp_key = '';
function on_paint(gr, x, y, width, height, rects) {
	dont_resize = false;

	try { window.SupportPseudoTransparency = true; } catch (ePT0) {   }
	try { window.EraseOnRepaint = false; } catch (eER0) {   }

	if (ww === 0 || wh === 0) {
    return;
  }
	if (rects && rects.length === 0) return;

	if (properties.roundedCover) {
		var tmp = null, tg = null;
		try {
			var tmpKey = ww + 'x' + wh;
			if (!g_cover_round_tmp || g_cover_round_tmp_key !== tmpKey) {
				g_cover_round_tmp = gdi.CreateImage(ww, wh);
				g_cover_round_tmp_key = tmpKey;
			}
			tmp = g_cover_round_tmp;
			tg = tmp.GetGraphics();
			tg.Clear(0);
			paint_cover_panel(tg);
			tmp.ReleaseGraphics(tg);
			tg = null;
			var rad = Math.min(cover_corner_radius_px(), Math.floor(Math.min(ww, wh) / 2));
			if (rad > 0) tmp.ApplyMask(cover_round_mask(ww, wh, rad));
			fw_runPaintRects(gr, rects, function () {
				gr.DrawImage(tmp, 0, 0, ww, wh, 0, 0, ww, wh);
			});
			return;
		} catch (eCR4) {
			if (tg) { try { tmp.ReleaseGraphics(tg); } catch (eCR5) {   } }
		}
	}
	fw_runPaintRects(gr, rects, function () {
		paint_cover_panel(gr);
	});
}

function on_size(w, h) {
  ww = w;
  wh = h;
  fw_setResizeBg();
	calculate_visu_margin_left();
	text_height=wh-8;
	properties.showVisualization > 0 && startAnimation();
  positionButtons();
	g_cover.setSize(ww, wh);
}

function cancelCoverSingleClick(){
  if (g_single_click_timer) {
    clearTimeout(g_single_click_timer);
    g_single_click_timer = false;
  }
}
function queueCoverSingleClick(action){
  cancelCoverSingleClick();
  g_single_click_timer = setTimeout(function(){
    g_single_click_timer = false;
    try { action(); } catch (eCoverClick) {   }
  }, 500);
}
function on_mouse_lbtn_up(x, y) {
  g_down = false;

  if (cur_btn && cur_btn.state!=ButtonStates.hide && !g_dble_click) {
    var clicked_btn = cur_btn;
    if (properties.dble_click_enabled) {
      queueCoverSingleClick(function(){
        clicked_btn.onClick();
        window.Repaint();
      });
    } else {
      clicked_btn.onClick();
      window.Repaint();
    }
  } else if (g_cover_click && !g_dble_click) {
    if (properties.dble_click_enabled) {
      queueCoverSingleClick(function(){
        toggleImmersedLyrics();
      });
    } else {
      toggleImmersedLyrics();
    }
  }
  g_cover_click = false;
  g_dble_click=false;
}

function on_mouse_lbtn_down(x, y) {
  cancelCoverSingleClick();
  g_down = true;
  click_on_btn = false;
  g_cover_click = false;
  cur_btn = chooseButton(x, y);

  if (cur_btn && cur_btn.state !== ButtonStates.hide) {
    cur_btn.changeState(ButtonStates.down);
    click_on_btn=true;
    window.Repaint();
  }

  if (!fb.IsPlaying) {
    play_random(properties.random_function);
  } else if (!click_on_btn) {
    g_cover_click = true;
  }

  g_tooltip.Deactivate();
}

function on_mouse_lbtn_dblclk(x, y) {
	cancelCoverSingleClick();
    g_dble_click=true;
	if (!properties.dble_click_enabled) return;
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
				if(!g_cover.isFiller()) openCoverFullscreen(fb.GetNowPlaying(), g_cover.isFiller() ? null : g_cover.artwork);
			break;
			case (properties.dble_click_action==3):
				runContextCommand("打开所在文件夹", fb.GetNowPlaying(), 8);
			break;
			case (properties.dble_click_action==4):
				fw_notify('toggleLayoutMode',true);
			break;
		}
	}
}

function on_mouse_move(x, y, m) {
    if(g_cursor.x == x && g_cursor.y == y) return;
	g_cursor.onMouse("move", x, y, m);
	g_cover.onMouse("move", x, y, m);
    if(!fb.IsPlaying) {
        tooltip_text = "随机播放"
    } else {
        tooltip_text = (immersedLyricsActive ? "退出沉浸歌词" : "沉浸歌词");
        if (properties.dble_click_enabled) tooltip_text += "\n双击："+tooltipDoubleClicText;
    }
	g_tooltip.ActivateDelay(tooltip_text, x+10, y+20, globalProperties.tooltip_delay, 1200, false, 'track_title');
}

function on_mouse_leave() {
	g_cursor.onMouse("leave", 0, 0);
	g_cover.onMouse("leave", 0, 0);
	g_tooltip.Deactivate();
    g_down = false;
    g_cover_click = false;
    if (cur_btn) {
        cur_btn.changeState(ButtonStates.normal);
        window.Repaint();
    }
}

function on_playback_stop() {
	resetAnimation();
	window.Repaint();
}

function on_playback_pause() {
	window.Repaint();
}

function on_drag_enter() {
};

function on_drag_leave() {
};

function on_drag_over(action, x, y, mask) {
    if(x == g_dragndrop_x && y == g_dragndrop_y) return true;

	try{
		if(fb.IsPlaying || fb.IsPaused) action.Text = "播放下一个";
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
}

oImageCache = function () {
    this.cachelist = Array();
    this.hit = function (metadb) {
		var img;
		old_cachekey = nowPlaying_cachekey;
		nowPlaying_cachekey = process_cachekey(metadb);		
		try{img = this.cachelist[nowPlaying_cachekey];}catch (e) {   }
		if (typeof(img) == "undefined" || img == null && globalProperties.enableDiskCache ) {
			cache_filename = check_cache(metadb, 0, nowPlaying_cachekey);
			if(cache_filename) {
				img = load_image_from_cache_direct(cache_filename);
				cover_path = cache_filename;
			} else {
				get_albumArt_async(metadb,AlbumArtId.front, nowPlaying_cachekey, {isplaying:true});
			}
		} else if(nowPlaying_cachekey==old_cachekey) return "unchanged";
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

oCover = function() {
	this.w = 0;
	this.h = 0;
	this.x = 0;
	this.y = 0;
	this.resized = false;
	this.sidebar_isplaying = false;
	this.artwork = null;
	this.artwork_resized = null;
	this.tintDrawed = false;
	this.filler = false;
	this.repaint = function() {window.Repaint()}
	this.reset = function() {
		this.artwork = null;
		this.artwork_resized = null;
		this.resized = false;
	}
	this.isSetArtwork = function() {
		return isImage(this.artwork);
	}
	this.isFiller = function() {
		return this.filler;
	}
	this.setArtwork = function(image, resize, filler) {
		this.filler = typeof filler !== 'undefined' ? filler : false;
		this.resized = false;
		this.artwork = image;
		if(!isImage(image)) return;
		if(resize && this.w>0 && this.h>0) {
			this.resize();
		}
	}
	this.getArtwork = function(metadb) {
		var img = g_image_cache.hit(metadb);
		if(img=="unchanged") return;
		if(isImage(img) && !globalProperties.loaded_covers2memory) g_image_cache.resetAll();
		this.setArtwork(img,true,false);
	}
	this.resize = function(w,h) {
		var w = typeof w !== 'undefined' ? w : this.w;
		var h = typeof h !== 'undefined' ? h : this.h;
		this.artwork_resized = FormatCover(this.artwork,this.w+1,this.h+1,properties.rawBitmap);
		this.resized = true;
	}
    this.setSize = function(w, h) {
		this.w = w;
		this.h = h;
		if(this.isSetArtwork()) this.resize();
    };
	this.draw = function(gr, x, y) {
		this.x = x;
		this.y = y;
		if(this.resized)
			gr.DrawImage(this.artwork_resized, this.x-1, this.y-1, this.w+1, this.h+1, 0, 0, this.artwork_resized.Width, this.artwork_resized.Height);
		else
			gr.DrawImage(this.artwork, this.x, this.y, this.w, this.h, 0, 0, this.artwork.Width, this.artwork.Height);
		if(properties.tintOnHover && this.isHover){
			gr.FillSolidRect(0, 0, ww, wh, colors.overlay_on_hover);
			this.tintDrawed = true;
		}
    };
    this.refresh = function (metadb, call_delete_file_cache, cachekey) {
		cachekey = typeof cachekey !== 'undefined' ? cachekey : process_cachekey(metadb);
		call_delete_file_cache = typeof call_delete_file_cache !== 'undefined' ? call_delete_file_cache : false;
		if(globalProperties.enableDiskCache && call_delete_file_cache) delete_file_cache(metadb,0, cachekey);
		this.reset();
		g_image_cache.resetMetadb(metadb);
		nowPlaying_cachekey = "";
		this.getArtwork(metadb);
		window.Repaint();
	}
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
				if(x>this.x && x<this.x+this.w && y>this.y && y<this.y+this.h){
					g_cursor.setCursor(IDC_HAND,"coverpanel");
					if(!this.isHover){
						this.isHover = true;
						window.Repaint();
					}
				} else {
					g_cursor.setCursor(IDC_ARROW,17);
					this.isHover = false;
					this.tintDrawed = false;
					window.Repaint();
				}
			break;
			case 'leave':
				this.x = -1;
				this.y = -1;
				if(this.isHover){
					g_cursor.setCursor(IDC_ARROW,18);
					this.isHover = false;
					this.tintDrawed = false;
					window.Repaint();
				}
			break;
		}
    }
}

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

function on_playback_new_track(metadb) {
	if (metadb)	{
		g_cover.getArtwork(metadb);
		if(!animationTimer && properties.showVisualization>0) startAnimation();
	}
	window.Repaint();
}

function on_playback_time() {
	if(!animationTimer && properties.showVisualization>0) {startAnimation();}
}

var g_cover_dark_cache_valid = false;
var g_cover_dark_cache_value = false;
function cover_dark_invalidate() {
	g_cover_dark_cache_valid = false;
}
function cover_dark_layout(){
	var follow_cui = false;
	try { follow_cui = !!window.GetProperty("显示·深色布局跟随CUI", false); } catch(eFD0) { follow_cui = false; }
	if (follow_cui) {
		g_cover_dark_cache_valid = false;
		return cover_dark_layout_calc(true);
	}
	if (g_cover_dark_cache_valid) return g_cover_dark_cache_value;
	var val = cover_dark_layout_calc(false);
	g_cover_dark_cache_value = val;
	g_cover_dark_cache_valid = true;
	return val;
}
function cover_dark_layout_calc(follow_cui){
	if (follow_cui) {
		try { if (typeof fw_isDark === 'function') return !!fw_isDark(true); } catch (eFD1) {   }
		try {
			var bgc = (window.InstanceType === 1) ? window.GetColourDUI(1) : window.GetColourCUI(3);
			bgc = Number(bgc) & 0xffffff;
			var rr = (bgc >> 16) & 0xff, gg = (bgc >> 8) & 0xff, bb = bgc & 0xff;
			return (0.299 * rr + 0.587 * gg + 0.114 * bb) < 0x80;
		} catch (eFD2) {   }
	}

	var v = null;
	try {
		if (layout_state.isEqual(1)) {
			v = window.GetProperty("迷你模式·深色主题", null);
		} else if (layout_state.isEqual(0)) {
			switch (main_panel_state.value) {
				case 0:  v = window.GetProperty("媒体库·深色主题", null); break;
				case 1:  v = window.GetProperty("播放列表·深色主题", null); break;
				case 2:  v = window.GetProperty("艺术家简介·深色主题", null); break;
				default: v = window.GetProperty("可视效果·深色主题", null); break;
			}
		}
	} catch(eFD3) { v = null; }
	if (v === true || v === 1) return true;
	if (v === false || v === 0) return false;
	return !!properties.darklayout;
}
function on_colours_changed() {
	cover_dark_invalidate();
	window.Repaint();
}
function on_layout_change() {
	cover_dark_invalidate();
	var base_dark = cover_dark_layout();
	properties.darklayout = (properties.forcedarklayout && base_dark) ? true : base_dark;
    if(!fb.IsPlaying) {
		g_cover.reset();
    }
	get_colors();
	get_images();
	adaptButtons();
}
function darkApply(area, val) {
	if (area === 'wall') {
		try { cover_dark_invalidate(); } catch (eW1) {   }
		try { window.Repaint(); } catch (eW2) {   }
		return;
	}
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
	if (name === 'immersed_lyrics_state') {
		immersedLyricsActive = (info === true || String(info) === '1');
		try { applyImmersedLyricsVisual(); } catch (eIV) {   }
		return;
	}
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		if (name === 'interface_scaling_mode') {
			try {
				try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScCv0) {   }
				get_font();
				themeRebuildImages();
				setButtons();
				adaptButtons();
				on_size(window.Width, window.Height);
				positionButtons();
				window.Repaint();
			} catch (eScCv1) {   }
			return;
		}
		try { window.Repaint(); } catch (eSyncRp) {   }
	}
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
				if (lxImg) {
					g_cover.setArtwork(lxImg, true, false);
					try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (eCRp) {   }
				}
			} catch (eLxCover) {   }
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
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			on_layout_change();
			window.Repaint();
		break;
		case "fullscreenWallpaper":

			try { fw_setOn(info); } catch (eFS1) {   }
			try { window.SupportPseudoTransparency = !!info; } catch (eFS2) {   }
			try { cover_dark_invalidate(); } catch (eFS3) {   }
			try { get_colors(); } catch (eFS4) {   }
		break;
		case "fullscreenWallpaperRepaint":
			try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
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
			get_font();
			themeRebuildImages();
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
	   case "coverpanel_state_big":
			coverpanel_state_big.value = info;
		break;
	   case "coverpanel_state_mini":
			coverpanel_state_mini.value = info;
		break;
		case "RefreshImageCover":
			var metadb = new FbMetadbHandleList(info);
			if(fb.IsPlaying && metadb[0].Compare(fb.GetNowPlaying()))
				g_cover.refresh(fb.GetNowPlaying(),true);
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
		case "main_panel_state":
			main_panel_state.value = info;
			on_layout_change();
			window.Repaint();
		break;
		case "nowplayinglib_state":
			nowplayinglib_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "nowplayingplaylist_state":
			nowplayingplaylist_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "nowplayingbio_state":
			nowplayingbio_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "nowplayinglxbox_state":
			nowplayinglxbox_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "trackinfoslib_state":
			trackinfoslib_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "trackinfosplaylist_state":
			trackinfosplaylist_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "trackinfosbio_state":
			trackinfosbio_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
		break;
		case "trackinfoslxbox_state":
			trackinfoslxbox_state.value=info;
			if(properties.showVisualization==1) window.Repaint();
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
		case "sidebar_isplaying":
			g_cover.sidebar_isplaying = info;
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

function on_key_down(vkey) {
    var mask = GetKeyboardMask();
	if (mask == KMask.none) {
		switch (vkey) {
			case VK_ESCAPE:
				if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
				break;
		};
	}
}

function on_mouse_rbtn_up(x, y) {
	const main_menu = window.CreatePopupMenu();
	const Context = fb.CreateContextMenuManager();
  let now_playing_track;

	main_menu.AppendMenuItem(MF_STRING, 35, "设置...");

	if(fb.IsPlaying){
		now_playing_track = fb.GetNowPlaying();
		main_menu.AppendMenuItem(MF_STRING, 1, "以完整/原始尺寸打开封面");
		main_menu.AppendMenuItem(MF_STRING, 9, "在所有面板上显示当前播放");
		main_menu.AppendMenuItem(MF_STRING, 6, "打开所在文件夹");
		main_menu.AppendMenuItem(MF_STRING, 8, "刷新此图像");

		const quickSearchMenu = window.CreatePopupMenu();
		quickSearchMenu.AppendMenuItem(MF_STRING, 34,"相同标题");
		quickSearchMenu.AppendMenuItem(MF_STRING, 30,"相同艺术家");
		quickSearchMenu.AppendMenuItem(MF_STRING, 31,"相同专辑");
		quickSearchMenu.AppendMenuItem(MF_STRING, 32,"相同流派");
		quickSearchMenu.AppendMenuItem(MF_STRING, 33,"相同日期");
		quickSearchMenu.AppendTo(main_menu, MF_STRING, "快速搜索...");
	} else {
		let checked_item_menu = 3;
		main_menu.AppendMenuItem(MF_DISABLED, 0, "随机播放：");
		main_menu.AppendMenuItem(MF_STRING, 3, "曲目");
		main_menu.AppendMenuItem(MF_STRING, 2, "专辑");
		main_menu.AppendMenuItem(MF_STRING, 5, "艺术家");
    main_menu.AppendMenuItem(MF_STRING, 4, "流派");

    properties.random_function === '200_tracks' && (checked_item_menu = 3);
    properties.random_function === '20_albums' && (checked_item_menu = 2);
    properties.random_function === '1_artist' && (checked_item_menu = 5);

		let genreValue = parseInt(properties.random_function);
		((genreValue >= 1000 && genreValue < 2001) || properties.random_function=='1_genre') && (checked_item_menu = 4);

		main_menu.CheckMenuRadioItem(2, 5, checked_item_menu);

		let genrePopupMenu = window.CreatePopupMenu();
		createGenrePopupMenu(false, -1, genrePopupMenu);
		genrePopupMenu.AppendTo(main_menu, MF_STRING, "指定流派");
	}

	fb.IsPlaying && main_menu.AppendMenuItem(MF_STRING, 200, "属性");

	if(utils.IsKeyPressed(VK_SHIFT)) {
		main_menu.AppendMenuItem(MF_STRING, 100, "属性 ");
		main_menu.AppendMenuItem(MF_STRING, 101, "配置...");
		main_menu.AppendMenuItem(MF_STRING, 102, "重新加载");
	}

	let idx = main_menu.TrackPopupMenu(x, y, 0x0020);

    switch (idx) {
      case 100:
        window.ShowProperties();
        break;
      case 101:
        window.ShowConfigure();
        break;
      case 102:
        reloadPanelSafe();
        break;
      case 1:
        openCoverFullscreen(fb.GetNowPlaying(), g_cover.isFiller() ? null : g_cover.artwork);
        break;
      case 2:
        properties.random_function = '20_albums';
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(properties.random_function);
        break;
      case 3:
        properties.random_function = '200_tracks';
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(properties.random_function);
        break;
      case 4:
        properties.random_function = '1_genre';
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(properties.random_function);
        break;
      case 5:
        properties.random_function = '1_artist';
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(properties.random_function);
        break;
      case (idx >= 1000 && idx < 2001):
        properties.random_function = idx;
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(idx);
        break;
      case 7:
        properties.random_function = 'default';
        window.SetProperty("随机函数", properties.random_function);
        fw_notify("SetRandom", properties.random_function);
        play_random(properties.random_function);
        break;
      case 6:
        runContextCommand("打开所在文件夹", now_playing_track, 8);
        break;
      case 8:
        g_cover.refresh(now_playing_track, true);
        fw_notify("RefreshImageCover",now_playing_track);
        break;
      case 9:
        showNowPlaying(true);
        break;
      case 30:
        if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
          main_panel_state.setValue(0)
        }
        quickSearch(fb.GetNowPlaying(),"artist");
        break;
      case 31:
        if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
          main_panel_state.setValue(0)
        }
        quickSearch(fb.GetNowPlaying(),"album");
        break;
      case 32:
        if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
          main_panel_state.setValue(0)
        }
        quickSearch(fb.GetNowPlaying(),"genre");
        break;
      case 33:
        if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
          main_panel_state.setValue(0)
        }
        quickSearch(fb.GetNowPlaying(),"date");
        break;
      case 34:
        if(!main_panel_state.isEqual(0) && !main_panel_state.isEqual(1)) {
          main_panel_state.setValue(0)
        }
        quickSearch(fb.GetNowPlaying(),"title");
        break;
      case 35:
        draw_settings_menu(x,y);
        break;
      case 200:
        runContextCommand("属性", fb.GetNowPlaying());
      break;
	  case (idx >= 100 && idx < 800):
		Context.ExecuteByID(idx - 100);
	  break;
      case 10000:
        g_genre_cache.build_from_library();
        break;
      default:
        return true;
    }

  return true;
}

function draw_settings_menu(x,y) {
  var _menu = window.CreatePopupMenu();
  var idx;

  var _dble_click_menu = window.CreatePopupMenu();
  _dble_click_menu.AppendMenuItem(MF_STRING, 10, "启用双击动作");
  _dble_click_menu.CheckMenuItem(10, !!properties.dble_click_enabled);
  _dble_click_menu.AppendMenuItem(MF_SEPARATOR, 0, "");
  _dble_click_menu.AppendMenuItem(MF_STRING, 3, "暂停播放");
  _dble_click_menu.AppendMenuItem(MF_STRING, 4, "在所有面板上显示当前播放");
  _dble_click_menu.AppendMenuItem(MF_STRING, 5, "以完整/原始尺寸打开封面");
  _dble_click_menu.AppendMenuItem(MF_STRING, 6, "打开所在文件夹");
  _dble_click_menu.AppendMenuItem(MF_STRING, 7, "激活/退出迷你模式");
  _dble_click_menu.CheckMenuRadioItem(3, 7, 3+properties.dble_click_action);
  _dble_click_menu.AppendTo(_menu, MF_STRING, "双击动作");

  var _visu_menu = window.CreatePopupMenu();
  _visu_menu.AppendMenuItem(MF_STRING, 8, "始终显示");
  _visu_menu.CheckMenuItem(8,properties.showVisualization==2);
  _visu_menu.AppendMenuItem(MF_STRING, 10, "从不");
  _visu_menu.CheckMenuItem(10,properties.showVisualization==0);

  _menu.AppendMenuItem(MF_STRING, 8, "播放时动画");
  _menu.CheckMenuItem(8,properties.showVisualization==2);

  _menu.AppendMenuItem(MF_STRING, 2, "显示当前播放封面");
  _menu.CheckMenuItem(2, (layout_state.isEqual(0)?coverpanel_state_big.isActive():coverpanel_state_mini.isActive()));
  _menu.AppendMenuItem(MF_STRING, 9, "圆角封面");
  _menu.CheckMenuItem(9, !!properties.roundedCover);

  idx = _menu.TrackPopupMenu(x,y,0x0020);

  switch(idx) {
    case 2:
      if(layout_state.isEqual(0)) coverpanel_state_big.toggleValue();
      else coverpanel_state_mini.toggleValue();
      break;
    case 3:
      properties.dble_click_action = 0;
      window.SetProperty("属性·双击动作", properties.dble_click_action);
      break;
    case 4:
      properties.dble_click_action = 1;
      window.SetProperty("属性·双击动作", properties.dble_click_action);
      break;
    case 5:
      properties.dble_click_action = 2;
      window.SetProperty("属性·双击动作", properties.dble_click_action);
      break;
    case 6:
      properties.dble_click_action = 3;
      window.SetProperty("属性·双击动作", properties.dble_click_action);
      break;
    case 7:
      properties.dble_click_action = 4;
      window.SetProperty("属性·双击动作", properties.dble_click_action);
      break;
    case 10:
      properties.dble_click_enabled = !properties.dble_click_enabled;
      window.SetProperty("属性·启用双击动作", properties.dble_click_enabled);
      if (!properties.dble_click_enabled) {
        cancelCoverSingleClick();
        g_cover_click = false;
        g_dble_click = false;
      }
      break;
  case 8:
    properties.showVisualization === 0 ? (properties.showVisualization = 2) : (properties.showVisualization = 0);
    window.SetProperty("显示可视化", properties.showVisualization);
    resetAnimation();
    calculate_visu_margin_left();
    window.Repaint();
    break;
  case 9:
    properties.roundedCover = !properties.roundedCover;
    window.SetProperty("封面·圆角封面", properties.roundedCover);
    window.Repaint();
    break;
  default:
    return true;
  }

  setTooltipDoubleClicText();
  _menu = undefined;
  return true;
}

function on_mouse_wheel(step, stepstrait, delta) {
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
	}
}

function get_colors(){
	if(properties.darklayout) {
		colors.grad_bottom = GetGrey(0,125);
		colors.grad_top = GetGrey(0,30);
		colors.visu_grad_borders = GetGrey(0,0);
		colors.visu_grad_middle = GetGrey(0,50);
		colors.animation = GetGrey(255);
		colors.btn_grad_borders = GetGrey(0,50);
		colors.btn_grad_middle = GetGrey(0,180);
	} else {
		colors.grad_bottom = GetGrey(0,20);
		colors.grad_top = GetGrey(0,20);
		colors.visu_grad_borders = GetGrey(0,0);
		colors.visu_grad_middle = GetGrey(0,50);
		colors.animation = GetGrey(255);
		colors.btn_grad_borders = GetGrey(0,30);
		colors.btn_grad_middle = GetGrey(0,120);
	}
	colors.border_light = GetGrey(255,20);
	colors.border_dark = GetGrey(0,50);
	colors.line_bottom = GetGrey(40,200);

	colors.overlay_on_hover = GetGrey(0,130);
}
function get_images(){
	images.mini_pause_img = { glyph: 0xE70E, size: 21, Width: 68, Height: 68 };
	images.mini_mini_pause_img = { glyph: 0xE70E, size: 17, Width: 68, Height: 68 };
	images.pause_img = { glyph: 0xE70E, size: 26, Width: 68, Height: 68 };
	images.random_img = { glyph: 0xE7AD, size: 30, Width: 68, Height: 68 };
	images.random_img_mini = { glyph: 0xE7AD, size: 23, Width: 68, Height: 68 };

}
function on_init(){
	g_image_cache = new oImageCache;
	g_genre_cache = new oGenreCache();
	g_cover = new oCover();
	g_cursor = new oCursor();
	g_tooltip = new oTooltip();
	setTooltipDoubleClicText();
	get_colors();
	get_font();
	get_images();
	setButtons();
	on_layout_change();
	if(fb.IsPlaying) g_cover.getArtwork(fb.GetNowPlaying());
}
on_init();
