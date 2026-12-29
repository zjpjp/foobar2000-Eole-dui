
var SHOW_LYRICS_BTNS_CFG = fb.ProfilePath + 'Eole\\eole-settings\\show_lyrics_btns.cfg';
function readShowLyricsBtns() {
	try {
		var raw = String(utils.ReadTextFile(SHOW_LYRICS_BTNS_CFG) || '').replace(/[^01]/g, '');
		if (raw) return raw.charAt(0) === '1';
	} catch (eRSLB) {}
	return true;
}
function writeShowLyricsBtns(v) {
	try { utils.WriteTextFile(SHOW_LYRICS_BTNS_CFG, v ? '1' : '0'); } catch (eWSLB) {}
}
var show_lyrics_btns = readShowLyricsBtns();
var ww = 0,
	wh = 0;

var eoleDarkState = null;
setTimeout(function () {
	if (typeof ui === 'undefined' || !ui || typeof on_colours_changed !== 'function') return;
	try { fw_notify('fw_theme_request', true); } catch (e) {}
	try {
		const v = bioGetGlobalFontAdjust();
		window.SetProperty('全局·字体调整', v);
		if (typeof ui !== 'undefined' && ui && ui.applyGlobalFontAdjust) ui.applyGlobalFontAdjust(v);
	} catch (eInitFont) {}
}, 700);

function on_colours_changed() {
	ui.getColours();
	alb_scrollbar.setCol();
	art_scrollbar.setCol();
	img.createImages();
	filmStrip.logScrollPos();
	filmStrip.clearCache();
	filmStrip.createBorder();
	but.createImages('all');
	but.refresh(true);
	alb_scrollbar.resetAuto();
	art_scrollbar.resetAuto();
	if (ui.font.heading && ui.font.heading.Size) but.createStars();
	img.clearCache();
	img.getImages();
	if (panel.id.lyricsSource) {
		lyrics.transBot = {}
		lyrics.transTop = {}
	}
	txt.rev.cur = '';
	txt.bio.cur = '';
	txt.albCalc();
	txt.artCalc();
	txt.paint();
}

function on_font_changed() {
	ui.getFont();
	alb_scrollbar.reset();
	art_scrollbar.reset();
	alb_scrollbar.resetAuto();
	art_scrollbar.resetAuto();
	txt.on_size();
	img.on_size();
	window.Repaint();
}

function on_focus(is_focused) {
	resize.focus = is_focused;
}

function on_get_album_art_done(handle, art_id, image, image_path) {
	img.on_get_album_art_done(handle, art_id, image, image_path);
}

function on_item_focus_change() {
	if (!ppt.panelActive) return;
	if (fb.IsPlaying && !panel.id.focus) return;
	txt.notifyTags();
	if (panel.id.lookUp) panel.getList(true, true);
	else if (!panel.updateNeeded()) return;
	if (panel.block() && !$.server) {
		img.get = true;
		txt.get = panel.id.focus ? 2 : 1;
		img.artistReset();
		txt.albumReset();
		txt.artistReset();
	} else {
		if (panel.block() && $.server) {
			img.get = true;
			txt.get = 1;
			img.artistReset();
			txt.albumReset();
			txt.artistReset();
		} else {
			img.get = false;
			txt.get = 0;
		}
		panel.focusLoad();
		panel.focusServer();
	}
}

function on_key_down(vkey) {
	switch (vkey) {
		case 0x10:
		case 0x11:
		case 0x12:
			window.Repaint();
			break;
		case 0x21:
			if (panel.trace.text) {
				if (!txt.lyricsDisplayed()) txt.scrollbar_type().pageThrottle(1);
			} else if (panel.trace.film) filmStrip.scrollerType().pageThrottle(1);
			break;
		case 0x22:
			if (panel.trace.text) {
				if (!txt.lyricsDisplayed()) txt.scrollbar_type().pageThrottle(-1);
			} else if (panel.trace.film) filmStrip.scrollerType().pageThrottle(-1);
			break;
		case 35:
			if (panel.trace.text) {
				if (!txt.lyricsDisplayed()) txt.scrollbar_type().scrollToEnd();
			} else if (panel.trace.film) filmStrip.scrollerType().scrollToEnd();
			break;
		case 36:
			if (panel.trace.text) {
				if (!txt.lyricsDisplayed()) txt.scrollbar_type().checkScroll(0, 'full');
			} else if (panel.trace.film) filmStrip.scrollerType().checkScroll(0, 'full');
			break;
		case 37:
		case 38:
			if (panel.imgBoxTrace(panel.m.x, panel.m.y)) img.wheel(1);
			else if (panel.trace.film) filmStrip.scrollerType().wheel(1);
			break;
		case 39:
		case 40:
			if (panel.imgBoxTrace(panel.m.x, panel.m.y)) img.wheel(-1);
			else if (panel.trace.film) filmStrip.scrollerType().wheel(-1);
			break;
		case VK_ESCAPE: if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen(); break; 
	}
}

function on_key_up(vkey) {
	if (vkey == 0x10 || vkey == 0x11 || vkey == 0x12) window.Repaint();
}

function on_library_items_added() {
	if (!ppt.panelActive) return;
	if (!lib) return;
	lib.update = true;
}

function on_library_items_removed() {
	if (!ppt.panelActive) return;
	if (!lib) return;
	lib.update = true;
}

function on_library_items_changed() {
	if (!ppt.panelActive) return;
	if (!lib) return;
	lib.update = true;
}

function on_load_image_done(task_id, image, image_path) {
	img.on_load_image_done(image, image_path);
	filmStrip.on_load_image_done(image, image_path);
}

function on_metadb_changed() {
	if (!ppt.panelActive) return;
	if (panel.isRadio(panel.id.focus) || panel.block() && !$.server || !panel.updateNeeded() || txt.lyricsDisplayed()) return;
	panel.getList(true, true);
	panel.focusLoad();
	panel.focusServer();
}

function on_mouse_lbtn_dblclk(x, y) {
	if (!ppt.panelActive) return;
	but.lbtn_dn(x, y);
	if (!txt.lyricsDisplayed()) txt.scrollbar_type().lbtn_dblclk(x, y);
	if (!ppt.dblClickToggle) return;
	if (ppt.touchControl) panel.id.last_pressed_coord = {
		x: x,
		y: y
	};
	if (!panel.trace.film) panel.click(x, y);
	else filmStrip.lbtn_dblclk(x, y);
}

function on_mouse_lbtn_down(x, y) {
	if (g_bio_resizing.on_mouse("lbtn_down", x, y, 1, bioBorderResizeAllowed())) {
		g_cursor.x = x;
		g_cursor.y = y;
		return;
	}
	if(g_cursor.x!=x || g_cursor.y!=y) on_mouse_move(x,y);		
	var hover_btn = btns_manager.on_mouse("lbtn_down",x, y);
	if(!hover_btn){	
		if (!ppt.panelActive) return;
		if (ppt.touchControl) panel.id.last_pressed_coord = {
			x: x,
			y: y
		};
		if (panel.trace.image && vk.k('alt')) {
			const imgPth = img.pth().imgPth;
			if (imgPth) $.browser('explorer /select,' + '"' + imgPth + '"', false)
		} else {
			resize.lbtn_dn(x, y);
			but.lbtn_dn(x, y);
			if (!txt.lyricsDisplayed()) txt.scrollbar_type().lbtn_dn(x, y);
			filmStrip.scrollerType().lbtn_dn(x, y);
			seeker.lbtn_dn(x, y);
			img.lbtn_dn(x);
		}
	}
}

function on_mouse_lbtn_up(x, y) {
	if (g_bio_resizing.on_mouse("lbtn_up", x, y, 0)) return;
	var down_btn = btns_manager.on_mouse("lbtn_up",x, y);
	if(!down_btn){		
		if (!ppt.panelActive) {panel.inactivate(); return;}
		alb_scrollbar.lbtn_drag_up();
		art_scrollbar.lbtn_drag_up();
		art_scroller.lbtn_drag_up();
		cov_scroller.lbtn_drag_up();
		if (!ppt.dblClickToggle && !but.Dn && !seeker.dn && !panel.trace.film) panel.click(x, y);
		if (!txt.lyricsDisplayed()) txt.scrollbar_type().lbtn_up();
		panel.clicked = false;
		resize.lbtn_up();
		but.lbtn_up(x, y);
		filmStrip.lbtn_up(x, y);
		img.lbtn_up();
		seeker.lbtn_up();
	}
}

function on_mouse_leave() {
	g_bio_resizing.on_mouse("leave", -1, -1);
	if (!ppt.panelActive) return;
	panel.leave();
	but.leave();
	alb_scrollbar.leave();
	art_scrollbar.leave();
	art_scroller.leave();
	cov_scroller.leave();
	txt.leave();
	img.leave();
	filmStrip.leave();
	panel.m.y = -1;
	btns_manager.on_mouse("leave");
	g_cursor.x = 0;
    g_cursor.y = 0;		
}

function on_mouse_mbtn_up(x, y, mask) {
	switch (true) {
		case mask == 0x0004:
			panel.inactivate();
			break;
		case utils.IsKeyPressed(0x12):
			filmStrip.mbtn_up('onOff');
			break;
		case panel.trace.film && !but.trace('lookUp', x, y):
			filmStrip.mbtn_up('showCurrent');
			break;
		case ppt.panelActive:
			panel.mbtn_up(x, y);
			break;
	}
}

function on_mouse_move(x, y, m) {
    if(x == g_cursor.x && y == g_cursor.y) return;
	g_cursor.onMouse("move", x, y, m);
	if (g_bio_resizing.on_mouse("move", x, y, m, bioBorderResizeAllowed())) return;
	if (!ppt.panelActive) return;
	if (panel.m.x == x && panel.m.y == y) return;
	panel.move(x, y);
	but.move(x, y);
	if (!txt.lyricsDisplayed()) txt.scrollbar_type().move(x, y);
	filmStrip.scrollerType().move(x, y);
	resize.imgMove(x, y);
	resize.move(x, y);
	resize.filmMove(x, y);
	seeker.move(x, y);
	txt.move(x, y);
	img.move(x, y);
	filmStrip.move(x, y);
	panel.m.x = x;
	panel.m.y = y;
	btns_manager.on_mouse("move",x, y);		
}

function on_mouse_rbtn_up(x, y) {
	men.rbtn_up(x, y);
	return true;
}

function bioTextPadWheel(step) {
	const dir = step > 0 ? 1 : (step < 0 ? -1 : 0);
	if (!dir) return;
	const cur = Math.round(Number(ppt.textPad) || 0);
	let min = -6;
	try { min = -Math.round(ui.font.main.Size / 2); } catch (ePad0) { min = -6; }
	let v = cur + dir;
	if (v < min) v = min;
	if (v > 60) v = 60;
	if (v === cur) return;
	ppt.textPad = v;
	try { ui.getParams(); } catch (ePad1) {}
	try { txt.on_size(); } catch (ePad2) {}
	window.Repaint();
}

function on_mouse_wheel(step) {
	if (!ppt.panelActive) return;
	txt.deactivateTooltip();
	if (vk.k('shift') && !vk.k('ctrl') && panel.trace && panel.trace.text) { bioTextPadWheel(step); return; }
	switch (panel.zoom()) {
		case false:
			switch (true) {
				case but.trace('lookUp', panel.m.x, panel.m.y):
					men.wheel(step, true);
					break;
				case panel.trace.film:
					filmStrip.scrollerType().wheel(step, false);
					break;
				case panel.trace.text:
					if (!txt.lyricsDisplayed()) txt.scrollbar_type().wheel(step, false);
					else if (panel.id.lyricsSource) lyrics.on_mouse_wheel(step);
					break;
				default:
					img.wheel(step);
					break;
			}
			break;
		case true:
			ui.wheel(step);
			if (vk.k('ctrl')) but.wheel(step);
			if (vk.k('shift')) {
				img.wheel(step);
				if (but.trace('lookUp', panel.m.x, panel.m.y)) men.wheel(step, true);
			}
			break;
	}
}

function lxRefresh() {
	try {
		if (typeof panel !== 'undefined' && panel && panel.getList) panel.getList(true, true);
		if (typeof on_playback_new_track === 'function') on_playback_new_track();
		else {
			if (typeof txt !== 'undefined' && txt && txt.on_playback_new_track) txt.on_playback_new_track();
			if (typeof img !== 'undefined' && img && img.on_playback_new_track) img.on_playback_new_track();
		}
	} catch (e) { }
}

function fw_onBusMessage(name, info) {

	if (name === 'lx_cover_ready' || name === 'lx_cover_path') {
		try {
			if (info && typeof info === 'object' && info.url) {
				const curH = fb.GetNowPlaying();
				const curP = curH ? String(curH.Path || '') : '';
				if (curP && curP.toLowerCase() !== String(info.url).toLowerCase()) return;
			}
			if (typeof img !== 'undefined' && img && img.lxCoverNotify) img.lxCoverNotify(name, info);
		} catch (eLxCover) {   }
		return;
	}
	if (name === 'lx_cover_map_file') {
		try {
			if (typeof img !== 'undefined' && img && img.lxCoverNotify) img.lxCoverNotify(name, info);
		} catch (eLxCover2) {   }
		return;
	}

	if (typeof lxNotify === 'function' && lxNotify(name, info)) return;

	if (name === 'eole_theme_dark') {
		const _s = String(info === undefined ? '' : info);
		const _i = _s.indexOf('|');
		const _a = (_i >= 0) ? _s.substring(0, _i) : _s;
		const _v = ((_i >= 0) ? _s.substring(_i + 1) : '') === '1';
		if (_a === 'bio' || _a === 'all' || _a === 'wall') {
			if (eoleDarkState !== _v) {
				eoleDarkState = _v;
				on_colours_changed();
				window.Repaint();
			}
		}
		return;
	}
	if (name === 'set_font') {
		const v = $.clamp(Math.round(Number(info) || 0), -5, 20);
		try { window.SetProperty('全局·字体调整', v); } catch (eSF0) {}
		try { if (typeof ui !== 'undefined' && ui && ui.applyGlobalFontAdjust) ui.applyGlobalFontAdjust(v); } catch (eSF1) {}
		return;
	}

	let clone;
	if (ui.id.local && name.startsWith('opt_')) {
		clone = typeof info === 'string' ? String(info) : info;
		on_cui_notify(name, clone);
	}
	switch (name) {
		case 'fullscreenWallpaper': {

			let fwOn = (info === true || Number(info) === 1);
			try { if (typeof fw_setOn === 'function') fw_setOn(fwOn); } catch (eFW0) { }
			try { window.SupportPseudoTransparency = fwOn; } catch (eFW1) { }
			try { on_colours_changed(); } catch (eFW2) { }
			break;
		}
		case 'fullscreenWallpaperCfg': {
			let fwOn = false;
			try { fwOn = (typeof fw_sharedOn === 'function') ? fw_sharedOn(true) : false; } catch (eFW3) { fwOn = false; }
			try { window.SupportPseudoTransparency = fwOn; } catch (eFW4) { }
			window.Repaint();
			break;
		}
		case 'fullscreenWallpaperRepaint': {
			let fwWallOk = true;
			try { if (typeof fw_wallSwitchAccept === 'function') fwWallOk = fw_wallSwitchAccept(info); } catch (eFWAcc) { fwWallOk = true; }
			if (!fwWallOk) break;
			let fwOn = false;
			try { fwOn = (typeof fw_sharedOn === 'function') ? fw_sharedOn(true) : false; } catch (eFW3) { fwOn = false; }
			try { window.SupportPseudoTransparency = fwOn; } catch (eFW4) { }
			try { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } catch (eFW5) {   }
			break;
		}
		case 'show_lyrics_btns':
			show_lyrics_btns = !!info;
			writeShowLyricsBtns(show_lyrics_btns);
			btns_manager.enabled = show_lyrics_btns;
			positionButtons();
			window.Repaint();
			break;	
		case "lyrics_state": lyrics_state.value = info; positionButtons(); break;		
		case 'bio_heading_geom_req': publishHeadingGeom(true); break;
		case 'bio_chkTrackRev':
			if (!$.server && ppt.showTrackRevOptions) {
				clone = JSON.parse(JSON.stringify(info));
				clone.inclTrackRev = true;
				fw_notify('bio_isTrackRev', clone);
			}
			break;
		case 'bio_isTrackRev':
			if ($.server && info.inclTrackRev == true) {
				clone = JSON.parse(JSON.stringify(info));
				server.getTrack(clone);
			}
			break;
		case 'bio_imgChange':
			img.fresh();
			men.fresh();
			break;
		case 'bio_checkImgArr':
			clone = JSON.parse(JSON.stringify(info));
			img.checkArr(clone);
			break;
		case 'bio_checkNumServers':
			fw_notify('bio_serverName', ppt.serverName);
			break;
		case 'bio_serverName':
			if (info != ppt.serverName) ppt.multiServer = true;
			break;
		case 'bio_customStyle':
			clone = String(info);
			panel.on_notify(clone);
			break;
		case 'bio_forceUpdate':
			if ($.server) {
				clone = JSON.parse(JSON.stringify(info));
				server.download(1, clone[0], clone[1]);
			}
			break;
		case 'bio_getLookUpList':
			panel.getList('', true);
			break;
		case 'bio_getRevImg':
			if ($.server) {
				clone = JSON.parse(JSON.stringify(info));
				server.getRevImg(clone[0], clone[1], clone[2], clone[3], false);
			}
			break;
		case 'bio_getImg':
			img.grab(info ? true : false);
			break;
		case 'bio_getText':
			txt.grab();
			break;
		case 'bio_lookUpItem':
			if ($.server) {
				clone = JSON.parse(JSON.stringify(info));
				server.download(false, clone[0], clone[1], name);
			}
			break;
		case `bio_newCfg${ppt.serverName}`:
			cfg.updateCfg($.jsonParse(info, {}));
			break;
		case `bio_notServer${ppt.serverName}`: {
			const recTimestamp = info;
			if (recTimestamp >= panel.notifyTimestamp) {
				$.server = false;
				timer.clear(timer.img);
				timer.clear(timer.zSearch);
			}
			break;
		}
		case 'bio_blacklist':
			img.blackList.artist = '';
			img.check();
			break;
		case `bio_scriptUnload${ppt.serverName}`:
			$.server = true;
			panel.notifyTimestamp = Date.now();
			fw_notify(`bio_notServer${ppt.serverName}`, panel.notifyTimestamp);
			break;
		case 'bio_refresh':
			window.Reload();
			break;
		case 'bio_reload':
			if (panel.stndItem()) window.Reload();
			else {
				txt.artistFlush();
				txt.albumFlush();
				txt.grab();
				if (ppt.text_only) txt.paint();
			}
			break;
		case 'bio_followSelectedTrack':
			if (!panel.id.lyricsSource && !panel.id.nowplayingSource) {
				if (panel.id.focus !== info) {
					panel.id.focus = ppt.focus = info;
					panel.changed();
					txt.on_playback_new_track();
					img.on_playback_new_track();
				}
			}
			break;
		case 'bio_status':
			ppt.panelActive = info;
			window.Reload();
			break;
		case 'bio_syncTags':
			if ($.server) {
				tag.force = true;
				const focus = info;
				server.call(focus);
			}
			break;
		case 'bio_webRequest':
			clone = String(info);
			server.urlRequested[clone] = Date.now();
			break;
		case 'newThemeColours':
			if (!ppt.themed) break;
			ppt.theme = info.theme;
			ppt.themeBgImage = info.themeBgImage;
			ppt.themeColour = info.themeColour;
			on_colours_changed();
			break;	
		case 'Sync col': {
			if (!ppt.themed) break;
			const themeLight = ppt.themeLight;
			if (themeLight != info.themeLight) {
				ppt.themeLight = info.themeLight;
				on_colours_changed();
			}
			break;
		}
		case 'Sync image':
			if (!ppt.themed) break;
			sync.img = {image: new GdiBitmap(info.image), id: info.id};
			if (!panel.block()) {
				sync.image(sync.img.image, sync.img.id);
				sync.get = false;
			} else sync.get = true;
			break;
	}
}

function bioDrawBottomFade(gr) {
	try {
		var dark = null;
		if (typeof eoleDarkState === 'boolean') {
			dark = eoleDarkState;
		} else {
			try {
				var bg = (ui && ui.col && ui.col.bg != null) ? ui.col.bg : 0xff000000;
				if (bg === 0) bg = 0xff000000;
				dark = !ui.isLightCol(bg);
			} catch (eBg) { dark = true; }
		}
		var w = window.Width, h = window.Height;
		var fadeH = 39;
		if (fadeH > h) fadeH = h;
		var bottom = dark ? 0x46000000 : 0x0A000000;
		gr.FillGradRect(0, h - fadeH, w, fadeH, 90, 0x00000000, bottom, 1);
	} catch (eFade) {}
}

function on_paint(gr, x, y, width, height, rects) {
	if (ui.pss.checkOnSize) on_size();
	publishHeadingGeom(false);
	if (rects && rects.length === 0) return;
	var drawBiography = function () {
		ui.draw(gr);
		if (!ppt.panelActive) {
			panel.draw(gr);
			drawLyricsBtns(gr);
			bioDrawBottomFade(gr);
			return;
		}
		img.draw(gr);
		seeker.draw(gr);
		txt.draw(gr);
		if (panel.id.lyricsSource) lyrics.draw(gr);
		filmStrip.draw(gr);
		but.draw(gr);
		resize.drawEd(gr);
		ui.lines(gr);
		drawLyricsBtns(gr);
		bioDrawBottomFade(gr);
	};
	if (typeof fw_runPaintRects === 'function') fw_runPaintRects(gr, rects, drawBiography);
	else drawBiography();
}

function drawLyricsBtns(gr) {
	if (!show_lyrics_btns || !btns_manager || !btns_manager.buttons) return;
	try {
		var col = null;
		try {
			if (ui && ui.col) {
				if (typeof ui.col.headingText === 'number') col = ui.col.headingText;
				else if (typeof ui.col.txt === 'number') col = ui.col.txt;
			}
		} catch (eCol) { col = null; }
		if (col !== null) {
			for (var k in btns_manager.buttons) {
				btns_manager.buttons[k].glyph_col = col;
				btns_manager.buttons[k].glyph_col_hover = col;
			}
		}
		btns_manager.draw(gr);
	} catch (eDLB) {}
}

var g_headingGeo = '';
function publishHeadingGeom(force) {
	try {
		if (!ppt || !ppt.heading || !panel || !ui || !ui.heading) return;
		var fh = Math.round(ui.font.heading_h || 0);
		if (fh < 1) return;
		var top = Math.round(panel.text.t - ui.heading.h);
		var lineY = Math.round(top + (ui.heading.line_y || 0));
		var geo = lineY + '|' + top + '|' + fh;
		if (!force && geo === g_headingGeo) return;
		g_headingGeo = geo;
		fw_notify('bio_heading_geom', geo);
	} catch (eGeoP) { }
}

function on_playback_dynamic_info_track() {
	if (!ppt.panelActive) return;
	txt.rev.amFallback = true;
	txt.rev.wikiFallback = true;
	if ($.server) server.downloadDynamic();
	txt.reader.lyrics3Saved = false;
	txt.reader.ESLyricSaved = false;
	txt.reader.trackStartTime = fb.PlaybackTime;
	txt.on_playback_new_track();
	img.on_playback_new_track();
}

function on_playback_new_track() {
	if (!ppt.panelActive) return;
	if ($.server) server.call();
	if (panel.id.focus) return;
	txt.rev.amFallback = true;
	txt.rev.wikiFallback = true;
	txt.reader.lyrics3Saved = false;
	txt.reader.ESLyricSaved = false;
	txt.reader.trackStartTime = 0;
	txt.on_playback_new_track();
	img.on_playback_new_track();
}

function on_playback_pause(state) {
	if (panel.id.lyricsSource) lyrics.on_playback_pause(state);
}

function on_playback_seek() {
	if (panel.id.lyricsSource) lyrics.seek();
	if (panel.block()) return;
	const n = ppt.artistView ? 'bio' : 'rev';
	if ((txt[n].loaded.txt && txt.reader[n].nowplaying || ppt.sourceAll) && txt.reader[n].perSec) {
		txt.logScrollPos();
		txt.getText();
		txt.paint();
	}
}

function on_playback_time() {
	if (panel.block()) return;
	const n = ppt.artistView ? 'bio' : 'rev';
	if ((txt[n].loaded.txt && txt.reader[n].nowplaying || ppt.sourceAll) && txt.reader[n].perSec) {
		txt.logScrollPos();
		txt.getText('', '', 'playbackTime');
		txt.paint();
	}
}

function on_playback_stop(reason) {
	if (!ppt.panelActive) return;
	const n = ppt.artistView ? 'bio' : 'rev';
    if (reason != 2 && txt[n].loaded.txt && txt.reader[n].lyrics) txt.getText();
	if (panel.id.lyricsSource) lyrics.clear();
	if (reason == 2) return;
	on_item_focus_change();
}

function on_playlist_items_added() {
	if (!ppt.panelActive) return;
	on_item_focus_change();
}

function on_playlist_items_removed() {
	if (!ppt.panelActive) return;
	on_item_focus_change();
}

function on_playlist_switch() {
	if (!ppt.panelActive) return;
	on_item_focus_change();
}

function on_playlists_changed() {
	if (!ppt.panelActive) return;
	men.playlists_changed();
}

function on_script_unload() {
	try { if (typeof img !== 'undefined' && img && img.lxboxArtRetryStop) img.lxboxArtRetryStop(); } catch (eLxArt) {}
	if ($.server) {
		fw_notify(`bio_scriptUnload${ppt.serverName}`, 0);
		timer.clear(timer.img);
	}
	but.on_script_unload();
	txt.deactivateTooltip();
}

const windowMetricsPath = `${fb.ProfilePath}settings\\themed\\windowMetrics.json`;
function on_size() {
	ww = window.Width;
	wh = window.Height;
	try { if (typeof fw_setResizeBg === 'function') fw_setResizeBg(); } catch (eBioBg) {   }	
	txt.repaint = false;
	panel.w = window.Width;
	panel.h = window.Height;
	if (!window.IsVisible && ui.pss.installed && !ppt.themed) {
		ui.pss.checkOnSize = true;
		return;
	}
	ui.pss.checkOnSize = false;
	if (!panel.w || !panel.h) return;
	txt.logScrollPos('bio');
	txt.logScrollPos('rev');
	ui.getParams();

	if (!ppt.panelActive) return;
	txt.deactivateTooltip();
	panel.calcText = true;
	txt.on_size();

	if (ppt.themed && (ppt.theme || ppt.themeBgImage)) {
		const themed_image = `${fb.ProfilePath}settings\\themed\\themed_image.bmp`;	
		if ($.file(themed_image) && !panel.block()) sync.image(gdi.Image(themed_image));
	}
	img.on_size();
	filmStrip.on_size();
	txt.repaint = true;
	img.art.displayedOtherPanel = null;

	if (!ppt.themed) return;
	const windowMetrics = $.jsonParse(windowMetricsPath, {}, 'file');
	windowMetrics[window.Name] = {
		w: panel.w,
		h: panel.h
	}
	$.save(windowMetricsPath, JSON.stringify(windowMetrics, null, 3), true);
}

try {
	if (typeof fw_busInit === 'undefined' && typeof include === 'function') {
		include(fb.ProfilePath + 'Eole\\js\\fw_bus.js');
	}
	if (typeof fw_busInit === 'function') fw_busInit();
} catch (eFwBusInit) { }