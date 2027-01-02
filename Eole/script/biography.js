﻿// Biography - simplified artist bio & comments panel.
// Reads LXbox's background cache only (bio text, artist image, track comments).

window.DrawMode = 0;
try { window.EraseBackground = false; } catch (eBioEB0) {   }
try { window.EraseOnRepaint = false; } catch (eBioER0) {   }
try { window.ShowCaption = false; } catch (eBioSC0) {   }

if (typeof GetGrey === 'undefined') {
	try { include(fb.ProfilePath + 'Eole\\script\\theme_common.js'); } catch (eBioInc0) {   }
}
if (typeof layout_state === 'undefined') {
	try { include(fb.ProfilePath + 'Eole\\script\\pss_switch.js'); } catch (eBioInc1) {   }
}

var properties = {
	darklayout: false,
	stick2darklayout: false,
	panelFontAdjustement: 0,
	panelName: 'biography'
};
var colors = {};

var BIO_PAGE_BIO = 0;
var BIO_PAGE_COMMENTS = 1;
var BIO_MODE_TEXT = 0;
var BIO_MODE_IMAGE = 1;
var BIO_MODE_BOTH = 2;

var BIO_MF_STRING = (typeof MF_STRING !== 'undefined') ? MF_STRING : 0x00000000;
var BIO_MF_CHECKED = (typeof MF_CHECKED !== 'undefined') ? MF_CHECKED : 0x00000008;
var BIO_MF_SEPARATOR = (typeof MF_SEPARATOR !== 'undefined') ? MF_SEPARATOR : 0x00000800;
var BIO_MF_GRAYED = (typeof MF_GRAYED !== 'undefined') ? MF_GRAYED : 0x00000001;

var BIO_DT_LEFT = 0x00000000;
var BIO_DT_CENTER = 0x00000001;
var BIO_DT_RIGHT = 0x00000002;
var BIO_DT_VCENTER = 0x00000004;
var BIO_DT_SINGLELINE = 0x00000020;
var BIO_DT_NOPREFIX = 0x00000800;

function bioPx(n) {
	try { if (typeof eolePx === 'function') return eolePx(n); } catch (eBioPx) {   }
	return n;
}

function bioPxSigned(n) {
	var v = Number(n) || 0;
	if (v < 0) return -bioPx(-v);
	return bioPx(v);
}

function bioScale() {
	try { if (typeof eoleFactor === 'function') { var f = Number(eoleFactor()); if (f > 0) return f; } } catch (eBioSc) {   }
	return 1;
}

function bioIntProp(key, def, lo, hi) {
	var v = def;
	try { v = parseInt(window.GetProperty(key, def), 10); } catch (eBioProp) { v = def; }
	if (!isFinite(v)) v = def;
	if (typeof lo === 'number' && v < lo) v = lo;
	if (typeof hi === 'number' && v > hi) v = hi;
	return v;
}

function bioBoolProp(key, def) {
	var v = def;
	try { v = window.GetProperty(key, def); } catch (eBioBoolP) { v = def; }
	if (v === true || v === 1 || v === '1' || v === 'true') return true;
	if (v === false || v === 0 || v === '0' || v === 'false') return false;
	return !!def;
}

function bioGuessDark() {
	try {
		var sp = window.GetProperty("显示·深色布局", null);
		if (sp === true || sp === false) return sp;
		if (sp === 1 || sp === 0 || sp === '1' || sp === '0') return (sp === 1 || sp === '1');
	} catch (eBioD0) {   }
	try { if (typeof fw_isDark === 'function') return !!fw_isDark(); } catch (eBioD1) {   }
	return false;
}

function bioGetColors() {
	try { get_colors_global(); } catch (eBioC0) {   }
	var dark = !!properties.darklayout;
	if (!colors.normal_bg) colors.normal_bg = dark ? GetGrey(30) : GetGrey(255);
	if (!colors.normal_txt) colors.normal_txt = dark ? GetGrey(225) : GetGrey(35);
	if (!colors.faded_txt) colors.faded_txt = dark ? GetGrey(160) : GetGrey(105);
	if (!colors.full_txt) colors.full_txt = dark ? GetGrey(255) : GetGrey(0);
	colors.bio_bg = dark ? GetGrey(30) : GetGrey(255);
	colors.bio_line = GetGrey(dark ? 255 : 0, dark ? 32 : 28);
	colors.bio_hover = GetGrey(dark ? 255 : 0, dark ? 24 : 16);
	colors.bio_placeholder = dark ? GetGrey(25) : GetGrey(244);
	colors.bio_placeholder_line = GetGrey(dark ? 255 : 0, dark ? 36 : 28);
	colors.bio_accent = 0;
	try { if (typeof fw_accentColor === 'function') colors.bio_accent = fw_accentColor(dark) >>> 0; } catch (eBioC1) { colors.bio_accent = 0; }
	if (!colors.bio_accent) colors.bio_accent = RGB(0, 130, 210);
	colors.bio_accent_txt = colors.bio_accent;
	try { if (typeof fw_bottomFadeApplyColors === 'function') fw_bottomFadeApplyColors(colors, dark); } catch (eBioBF0) {   }
}

var bioState = {
	glass: true,
	W: 0,
	H: 0,
	page: 0,
	mode: 2,
	layoutPref: 0,
	keepImgWidth: false,
	hover: '',
	dragging: false,
	resizing: false,
	dragOffset: 0,
	mouseX: -1,
	mouseY: -1,
	imgWidthPct: 70,
	imgHeightPct: 45,
	lineGap: 0,
	showScrollbar: true,
	middlePrevMode: -1,
	fontTimer: 0,
	trackKey: null,
	artist: '',
	title: '',
	bioText: '',
	bioLoaded: false,
	img: null,
	imgArtist: '',
	imgChecked: '',
	imgScroll: null,
	imgMaxScroll: 0,
	imgDragging: false,
	comments: null,
	commentsLoaded: false,
	scroll: [0, 0],
	maxScroll: [0, 0],
	bioWrap: null,
	commentLayout: null,
	hit: null,
	timer: 0,
	lastTrackCheck: 0,
	playTime: 0
};

var bioCursor = null;
try { bioCursor = new oCursor(); } catch (eBioCur) { bioCursor = null; }

function bioSetCursor(hand) {
	if (!bioCursor) return;
	try {
		if (hand === 'we') {
			var cw = (typeof IDC_SIZEWE !== 'undefined') ? IDC_SIZEWE : IDC_HAND;
			bioCursor.setCursor(cw, 'biography');
		} else if (hand === 'ns') {
			var ch = (typeof IDC_SIZENS !== 'undefined') ? IDC_SIZENS : IDC_HAND;
			bioCursor.setCursor(ch, 'biography');
		} else if (hand) {
			bioCursor.setCursor(IDC_HAND, 'biography');
		} else {
			bioCursor.setCursor(IDC_ARROW, 'biography');
		}
	} catch (eBioCur0) {   }
}

function bioHoverInteractive(h) {
	return h === 'tab0' || h === 'tab1' || h === 'sb_bio' || h === 'sb_comments' || h === 'sb_image';
}

function bioCursorForHover(h) {
	if (h === 'split_x') return 'we';
	if (h === 'split_y') return 'ns';
	return bioHoverInteractive(h);
}

function bioAtName(name) {
	var s = String(name == null ? '' : name) || '匿名用户';
	return s.charAt(0) === '@' ? s : ('@' + s);
}

function bioApplyGlass(forced) {
	var on = false;
	if (typeof forced === 'boolean') on = forced;
	else { try { on = (typeof fw_sharedOn === 'function') ? !!fw_sharedOn(true) : false; } catch (eBioG0) { on = false; } }
	bioState.glass = on;
	try { fw_setPseudoTransparency(on); } catch (eBioG1) {   }
	try { window.EraseOnRepaint = false; } catch (eBioG2) {   }
	try { window.EraseBackground = false; } catch (eBioG3) {   }
}

function bioCleanName(s, max) {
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

function bioDocBase(artist, title) {
	var raw = String(artist == null ? '' : artist).trim();
	if (!raw) raw = '未知歌手';
	raw = raw.replace(/\s*[\/]\s*/g, '、').replace(/\s*、\s*/g, '、');
	var a = bioCleanName(raw, 40) || '未知歌手';
	var t = bioCleanName(String(title == null ? '' : title), 60) || '未知曲目';
	return a + ' - ' + t;
}

function bioCacheSubPath(sub, file) {
	try {
		if (typeof lxEoleCacheSubPath === 'function') return lxEoleCacheSubPath(sub, file);
	} catch (eBioCache0) {   }
	var base = '';
	try {
		var prof = String(fb.ProfilePath || '').replace(/[\\\/]+$/, '');
		if (prof) base = prof + '\\Lxbox\\cache';
	} catch (eBioCache1) { base = ''; }
	if (!base) return '';
	return base + '\\' + sub + (file ? ('\\' + file) : '');
}

function bioFileReady(path) {
	if (!path) return false;
	try {
		if (!utils.FileExists(path)) return false;
		var sz = 0;
		try { sz = utils.GetFileSize(path); } catch (eBioFS) { sz = 0; }
		return sz > 0;
	} catch (eBioFR) { return false; }
}

function bioReadTextFile(path) {
	try {
		if (!bioFileReady(path)) return '';
		var text = String(utils.ReadTextFile(path, 65001) || '');
		text = text.replace(/^\uFEFF/, '');
		text = text.replace(/^#lx-at:\d+\r?\n/, '');
		return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
	} catch (eBioRead) { return ''; }
}

function bioReadJsonFile(path) {
	try {
		if (!bioFileReady(path)) return null;
		var text = String(utils.ReadTextFile(path, 65001) || '');
		text = text.replace(/^\uFEFF/, '').trim();
		if (!text) return null;
		return JSON.parse(text);
	} catch (eBioJson) { return null; }
}

function bioCurrentTrack() {
	var artist = '', title = '';
	var np = null;
	try { np = fb.GetNowPlaying(); } catch (eBioNP0) { np = null; }
	if (np) {
		try {
			var fa = '%artist%', ft = '%title%';
			try {
				if (typeof lxFillFormat === 'function') { fa = lxFillFormat(fa); ft = lxFillFormat(ft); }
			} catch (eBioFmt0) {   }
			artist = String(fb.TitleFormat(fa).EvalWithMetadb(np) || '').trim();
			title = String(fb.TitleFormat(ft).EvalWithMetadb(np) || '').trim();
		} catch (eBioNP1) {   }
	}
	if ((!artist || !title) && typeof g_lx_now !== 'undefined' && g_lx_now) {
		try {
			if (!artist) artist = String(g_lx_now.artist || '').trim();
			if (!title) title = String(g_lx_now.title || '').trim();
		} catch (eBioNP2) {   }
	}
	return { artist: artist, title: title };
}

function bioResetBioData() {
	bioState.bioText = '';
	bioState.bioLoaded = false;
	bioState.bioWrap = null;
	bioState.scroll[BIO_PAGE_BIO] = 0;
}

function bioResetImage() {
	bioState.img = null;
	bioState.imgArtist = '';
	bioState.imgChecked = '';
	bioState.imgScroll = null;
	bioState.imgMaxScroll = 0;
	bioState.imgDragging = false;
}

function bioResetComments() {
	bioState.comments = null;
	bioState.commentsLoaded = false;
	bioState.commentLayout = null;
	bioState.scroll[BIO_PAGE_COMMENTS] = 0;
}

function bioSyncTrack(force) {
	var meta = bioCurrentTrack();
	var artist = meta.artist || '';
	var title = meta.title || '';
	var key = artist + '|' + title;
	var changed = false;
	var artistChanged = (artist !== bioState.artist);

	if (force || key !== bioState.trackKey || artistChanged) {
		if (bioState.middlePrevMode >= 0) bioClearMiddlePreview(true);
		if (artistChanged || force) {
			bioResetBioData();
			if (bioState.imgArtist !== artist) bioResetImage();
		}
		if (key !== bioState.trackKey || force) bioResetComments();
		bioState.artist = artist;
		bioState.title = title;
		bioState.trackKey = key;
		changed = true;
	}
	if (bioRefreshCacheFiles()) changed = true;
	if (changed) window.Repaint();
}

function bioRefreshCacheFiles() {
	if (!bioState.artist) return false;
	var changed = false;
	var safe = bioCleanName(bioState.artist, 40) || '未知歌手';

	if (!bioState.bioLoaded) {
		var bioPath = bioCacheSubPath('bio', safe + '.txt');
		var text = bioReadTextFile(bioPath);
		if (text) {
			bioState.bioText = text;
			bioState.bioLoaded = true;
			bioState.bioWrap = null;
			changed = true;
		}
	}

	if (!bioState.img && bioState.imgArtist !== bioState.artist) {
		var imgPath = bioCacheSubPath('artist', safe + '.jpg');
		var imgKey = bioState.artist + '|' + imgPath;
		if (bioState.imgChecked !== imgKey || bioFileReady(imgPath)) {
			if (bioFileReady(imgPath)) {
				var im = null;
				try { im = gdi.Image(imgPath); } catch (eBioImg0) { im = null; }
				if (im && im.Width > 0 && im.Height > 0) {
					bioState.img = im;
					bioState.imgArtist = bioState.artist;
					bioState.imgChecked = imgKey;
					bioState.imgScroll = null;
					bioState.bioWrap = null;
					changed = true;
				} else {
					bioState.imgChecked = imgKey;
				}
			}
		}
	}

	if (!bioState.commentsLoaded && bioState.title) {
		var docBase = bioDocBase(bioState.artist, bioState.title);
		var reviewPath = bioCacheSubPath('review', docBase + '.json');
		var data = bioReadJsonFile(reviewPath);
		if (data && data.items && data.items.length) {
			var items = [];
			for (var i = 0; i < data.items.length; ++i) {
				var it = data.items[i];
				if (!it) continue;
				var txt = String(it.text == null ? '' : it.text);
				if (!txt) continue;
				items.push({
					user: String(it.user == null ? '' : it.user) || '匿名用户',
					text: txt,
					likes: Number(it.likes) || 0,
					time: Number(it.time) || 0
				});
			}
			bioState.comments = items;
			bioState.commentsLoaded = true;
			bioState.commentLayout = null;
			changed = true;
		} else if (data && data.items && data.items.length === 0) {
			bioState.comments = [];
			bioState.commentsLoaded = true;
			bioState.commentLayout = null;
			changed = true;
		}
	}
	return changed;
}

function bioForceRefresh() {
	bioState.trackKey = null;
	bioResetBioData();
	bioResetImage();
	bioResetComments();
	bioSyncTrack(true);
	window.Repaint();
}

function bioInvalidateLayout() {
	bioState.bioWrap = null;
	bioState.commentLayout = null;
	bioState.hit = null;
}

function bioTextWidth(gr, text, font) {
	try {
		var w = Number(gr.CalcTextWidth(String(text == null ? '' : text), font)) || 0;
		if (w > 0) return w;
	} catch (eBioTW) {   }
	return String(text == null ? '' : text).length * Math.max(1, bioPx(7));
}

function bioLineHeight(gr, font) {
	try {
		var h = Number(gr.CalcTextHeight('国Ag', font)) || 0;
		if (h > 0) return Math.ceil(h);
	} catch (eBioLH0) {   }
	try { if (font && font.Height) return Math.ceil(font.Height); } catch (eBioLH1) {   }
	return Math.max(1, bioPx(16));
}

function bioDrawText(gr, text, font, color, x, y, w, h, flags) {
	if (!font || w <= 0 || h <= 0) return;
	if (!(flags & BIO_DT_SINGLELINE) && !(flags & 0x00000010)) flags |= BIO_DT_SINGLELINE;
	try {
		gr.DrawText(String(text == null ? '' : text), font, color, Math.round(x), Math.round(y),
			Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), flags);
	} catch (eBioDT0) {
		try {
			gr.GdiDrawText(String(text == null ? '' : text), font, color, Math.round(x), Math.round(y),
				Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), flags);
		} catch (eBioDT1) {   }
	}
}

function bioFillRoundRect(gr, x, y, w, h, r, color) {
	try {
		if (typeof gr.FillRoundRect === 'function') { gr.FillRoundRect(x, y, w, h, r, r, color); return; }
	} catch (eBioRR) {   }
	try { gr.FillSolidRect(x, y, w, h, color); } catch (eBioRR0) {   }
}

function bioEllipsis(gr, text, font, maxW) {
	var t = String(text == null ? '' : text);
	if (maxW <= 0) return '';
	if (bioTextWidth(gr, t, font) <= maxW) return t;
	while (t.length > 1 && bioTextWidth(gr, t + '…', font) > maxW) t = t.slice(0, -1);
	return t + '…';
}

function bioTokenize(line) {
	var out = [];
	var re = /[A-Za-z0-9_]+(?:['’\-][A-Za-z0-9_]+)*|[^\x00-\x7F]|\s+|./g;
	var m;
	while ((m = re.exec(line)) !== null) out.push(m[0]);
	return out;
}

function bioWrapLines(gr, text, font, maxW, lineH) {
	var lines = [];
	var src = String(text == null ? '' : text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
	var paras = src.split('\n');
	maxW = Math.max(bioPx(16), maxW);
	lineH = Math.max(bioPx(8), lineH || bioLineHeight(gr, font));
	var blankH = Math.max(bioPx(4), Math.round(lineH * 0.55));

	function pushLine(t, blank) {
		if (blank) { lines.push({ text: '', h: blankH, blank: true }); return; }
		lines.push({ text: t, h: lineH, blank: false });
	}

	for (var pi = 0; pi < paras.length; ++pi) {
		var raw = paras[pi].replace(/\t/g, '    ');
		if (!raw.trim()) {
			if (lines.length && !(lines.length && lines[lines.length - 1].blank)) pushLine('', true);
			continue;
		}
		var toks = bioTokenize(raw);
		var cur = '', curW = 0;
		for (var ti = 0; ti < toks.length; ++ti) {
			var tok = toks[ti];
			if (/^\s+$/.test(tok) && !cur) continue;
			var tokW = bioTextWidth(gr, tok, font);
			if (cur && curW + tokW > maxW) {
				pushLine(cur.replace(/\s+$/, ''), false);
				cur = '';
				curW = 0;
				if (/^\s+$/.test(tok)) continue;
			}
			if (tokW > maxW) {
				var seq = tok;
				for (var ci = 0; ci < seq.length; ++ci) {
					var ch = seq.charAt(ci);
					var chW = bioTextWidth(gr, ch, font);
					if (cur && curW + chW > maxW) {
						pushLine(cur.replace(/\s+$/, ''), false);
						cur = '';
						curW = 0;
					}
					cur += ch;
					curW += chW;
				}
				continue;
			}
			cur += tok;
			curW += tokW;
		}
		if (cur || curW === 0) pushLine(cur.replace(/\s+$/, ''), false);
	}
	if (!lines.length) pushLine('', false);
	var total = 0;
	for (var li = 0; li < lines.length; ++li) total += lines[li].h;
	return { lines: lines, height: total };
}

function bioGetWrapped(gr, text, font, maxW) {
	var fontTag = String(g_fdsize || 0) + '|' + String(bioPxSigned(bioState.lineGap)) + '|' + (properties.darklayout ? 1 : 0);
	var key = fontTag + '|' + maxW + '|' + text.length + '|' + text;
	if (bioState.bioWrap && bioState.bioWrap.key === key) return bioState.bioWrap;
	var lineH = Math.max(bioPx(8), bioLineHeight(gr, font) + bioPxSigned(bioState.lineGap));
	var wrapped = bioWrapLines(gr, text, font, maxW, lineH);
	var out = { key: key, lines: wrapped.lines, height: wrapped.height, lineH: lineH };
	bioState.bioWrap = out;
	return out;
}

function bioFormatTime(ms) {
	var v = Number(ms) || 0;
	if (v <= 0) return '';
	var d = null;
	try { d = new Date(v); } catch (eBioTime0) { return ''; }
	if (!d || !isFinite(d.getTime()) || d.getTime() <= 0) return '';
	function p2(n) { return (n < 10 ? '0' : '') + n; }
	return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
}

function bioBuildCommentLayout(gr, width) {
	var fontTag = String(g_fdsize || 0) + '|' + String(bioPxSigned(bioState.lineGap)) + '|' + (properties.darklayout ? 1 : 0);
	var count = bioState.comments ? bioState.comments.length : 0;
	var key = fontTag + '|' + Math.round(width) + '|' + count + '|' + (bioState.trackKey || '');
	if (bioState.commentLayout && bioState.commentLayout.key === key) return bioState.commentLayout;
	var blocks = [];
	var total = 0;
	var userFont = g_font.normal;
	var bodyFont = g_font.normal;
	var userLH = bioLineHeight(gr, userFont);
	var bodyLH = Math.max(bioPx(8), bioLineHeight(gr, bodyFont) + bioPxSigned(bioState.lineGap));
	var gap = bioPx(12);
	var padBottom = bioPx(12);
	var items = bioState.comments || [];
	for (var i = 0; i < items.length; ++i) {
		var c = items[i];
		var body = bioWrapLines(gr, c.text, bodyFont, width, bodyLH);
		var metaParts = [];
		var tm = bioFormatTime(c.time);
		if (tm) metaParts.push(tm);
		if (c.likes > 0) metaParts.push('赞 ' + c.likes);
		var h = userLH + Math.round(gap * 0.35) + body.height + padBottom;
		blocks.push({
			user: bioAtName(c.user || '匿名用户'),
			meta: metaParts.join('  ·  '),
			lines: body.lines,
			lineH: bodyLH,
			y: total,
			h: h,
			userLH: userLH
		});
		total += h;
	}
	var out = { key: key, blocks: blocks, totalHeight: total, width: width };
	bioState.commentLayout = out;
	return out;
}

var g_bioLabelFont = null;
var g_bioIconFont = null;
var BIO_TAB_GLYPHS = ['\uE77B', '\uE8BD'];

function bioLabelFont() {
	var base = (typeof g_fsize === 'number' && g_fsize > 0) ? g_fsize : 12;
	var px = base + 1;
	try { if (typeof eoleFontPx === 'function') px = eoleFontPx(base + 1); } catch (eBioLF0) { px = base + 1; }
	px = Math.max(8, Math.round(px));
	var fam = (typeof g_fname === 'string' && g_fname) ? g_fname : 'Microsoft YaHei UI';
	var key = fam + '|' + px;
	if (g_bioLabelFont && g_bioLabelFont.key === key) return g_bioLabelFont.f;
	var f = null;
	try { f = gdi.Font(fam, px, 0); } catch (eBioLF1) { f = g_font.normal; }
	g_bioLabelFont = { key: key, f: f };
	return f;
}

function bioIconFont() {
	var base = (typeof g_fsize === 'number' && g_fsize > 0) ? g_fsize : 12;
	var px = Math.round(base * 1.25);
	try { if (typeof eoleFontPx === 'function') px = eoleFontPx(base * 1.25); } catch (eBioIF0) { px = Math.round(base * 1.25); }
	px = Math.max(10, Math.round(px));
	var key = 'Segoe Fluent Icons|' + px;
	if (g_bioIconFont && g_bioIconFont.key === key) return g_bioIconFont.f;
	var f = null;
	try { f = gdi.Font('Segoe Fluent Icons', px, 0); } catch (eBioIF1) { f = g_font.normal; }
	g_bioIconFont = { key: key, f: f };
	return f;
}

function bioGlyphWidth(gr, glyph, font) {
	var w = 0;
	try { if (gr) w = Number(gr.CalcTextWidth(String(glyph || ''), font)) || 0; } catch (eBioGW) { w = 0; }
	if (!(w > 0)) w = bioPx(18);
	return Math.max(1, Math.ceil(w));
}

function bioLayout(gr) {
	var W = bioState.W, H = bioState.H;
	var padX = bioPx(18);
	var headerH = bioPx(42);
	var gap = bioPx(6);
	var btnH = bioPx(28);
	var btnY = Math.max(0, Math.round((headerH - btnH) / 2));
	var tabFont = bioLabelFont();
	var tabIconFont = bioIconFont();
	var tabPad = bioPx(16);
	var tabIconGap = bioPx(6);
	var tabEdge = Math.max(bioPx(4), padX - bioPx(10));
	var tabs = [];
	var totalTabW = gap;
	for (var p = 0; p < 2; ++p) {
		var label = p === 0 ? '简介' : '评论';
		var glyph = BIO_TAB_GLYPHS[p];
		var iconW = bioGlyphWidth(gr, glyph, tabIconFont);
		var labelW = Math.ceil(bioTextWidth(gr, label, tabFont));
		var tw = Math.max(bioPx(54), iconW + tabIconGap + labelW + tabPad * 2);
		tabs.push({ page: p, x: 0, y: btnY, w: tw, h: btnH, label: label, glyph: glyph,
			textFont: tabFont, iconFont: tabIconFont, iconW: iconW, iconGap: tabIconGap, textW: labelW });
		totalTabW += tw;
	}
	var x = Math.max(tabEdge, W - tabEdge - totalTabW);
	for (var ti = 0; ti < tabs.length; ++ti) {
		tabs[ti].x = x;
		x += tabs[ti].w + gap;
	}
	var headerTitle = {
		x: tabEdge, y: 0,
		w: Math.max(0, (tabs.length ? tabs[0].x - gap : W - tabEdge) - tabEdge),
		h: headerH
	};
	var contentX = bioPx(8);
	var contentTopGap = (bioState.page === BIO_PAGE_BIO) ? bioPx(10) : bioPx(2);
	var contentY = headerH + contentTopGap;
	var contentW = Math.max(0, W - contentX * 2 - bioScrollbarReserve());
	var contentH = Math.max(0, H - contentY - bioPx(12));
	var headH = (bioState.page === BIO_PAGE_BIO) ? 0 : bioPx(28);
	return {
		W: W, H: H,
		padX: padX,
		headerH: headerH,
		tabs: tabs,
		headerTitle: headerTitle,
		content: { x: contentX, y: contentY, w: contentW, h: contentH },
		head: { x: contentX, y: contentY, w: contentW, h: headH },
		body: { x: contentX, y: contentY + headH, w: contentW, h: Math.max(0, contentH - headH) }
	};
}

function bioLayoutIsHorizontal(body) {
	if (bioState.layoutPref === 1) return true;
	if (bioState.layoutPref === 2) return false;
	return !!(body && body.w >= bioPx(430) && body.h >= bioPx(210) &&
		body.w >= bioPx(220) + bioPx(120) + bioPx(20));
}

function bioDrawPlaceholder(gr, rect, text, allowImage) {
	if (!rect || rect.w <= bioPx(4) || rect.h <= bioPx(4)) return;
	var f = allowImage ? (g_font.min1 || g_font.normal) : g_font.normal;
	var maxW = Math.max(bioPx(20), rect.w - bioPx(24));
	var t = bioEllipsis(gr, text, f, maxW);
	var th = bioLineHeight(gr, f);
	var ty = Math.round(rect.y + (rect.h - th) / 2);
	bioDrawText(gr, t, f, colors.faded_txt, rect.x + bioPx(12), ty, maxW, th, BIO_DT_CENTER | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
}

function bioDrawImageContain(gr, img, rect) {
	if (!img || !rect || rect.w <= bioPx(2) || rect.h <= bioPx(2)) return;
	var iw = 0, ih = 0;
	try { iw = Number(img.Width) || 0; ih = Number(img.Height) || 0; } catch (eBioImgW) { iw = 0; ih = 0; }
	if (iw <= 0 || ih <= 0) return;
	var scale = Math.min(rect.w / iw, rect.h / ih);
	var dw = Math.max(1, Math.round(iw * scale));
	var dh = Math.max(1, Math.round(ih * scale));
	var dx = Math.round(rect.x + (rect.w - dw) / 2);
	var dy = Math.round(rect.y + (rect.h - dh) / 2);
	try { gr.DrawImage(img, dx, dy, dw, dh, 0, 0, iw, ih, 0, 255); } catch (eBioImgD0) {   }
}

function bioFitWidthMetrics(img, rect) {
	if (!img || !rect || rect.w <= bioPx(2) || rect.h <= bioPx(2)) return null;
	var iw = 0, ih = 0;
	try { iw = Number(img.Width) || 0; ih = Number(img.Height) || 0; } catch (eBioImgMW) { iw = 0; ih = 0; }
	if (iw <= 0 || ih <= 0) return null;
	var scale = rect.w / iw;
	var dw = Math.max(1, Math.round(iw * scale));
	var dh = Math.max(1, Math.round(ih * scale));
	return { dw: dw, dh: dh, maxScroll: Math.max(0, dh - rect.h) };
}

function bioDrawImageFitWidthCrop(gr, img, rect, scroll) {
	if (!img || !rect || rect.w <= bioPx(2) || rect.h <= bioPx(2)) return;
	var iw = 0, ih = 0;
	try { iw = Number(img.Width) || 0; ih = Number(img.Height) || 0; } catch (eBioImgFW) { iw = 0; ih = 0; }
	if (iw <= 0 || ih <= 0) return;
	var m = bioFitWidthMetrics(img, rect);
	if (!m) return;
	var maxScroll = m.maxScroll;
	if (typeof scroll !== 'number' || !isFinite(scroll)) scroll = maxScroll / 2;
	scroll = Math.max(0, Math.min(maxScroll, scroll));
	var scale = rect.w / iw;
	var dw = Math.max(1, Math.round(iw * scale));
	var dh = Math.max(1, Math.round(ih * scale));
	var dx = Math.round(rect.x + (rect.w - dw) / 2);
	var dy = Math.round(rect.y - scroll);
	try { gr.PushClip(rect.x, rect.y, rect.w, rect.h); } catch (eBioImgFC0) {   }
	try { gr.DrawImage(img, dx, dy, dw, dh, 0, 0, iw, ih, 0, 255); } catch (eBioImgFC1) {   }
	try { gr.PopClip(); } catch (eBioImgFC2) {   }
}

function bioDrawSplitter(gr, sp, hovered, dragging) {
	if (!sp || !gr) return;
	var col = (hovered || dragging) ? colors.bio_accent : colors.bio_line;
	var lw = Math.max(1, bioPx(1));
	if (sp.axis === 'x') {
		try { gr.FillSolidRect(Math.round(sp.lineX - lw / 2), sp.lineY, lw, sp.lineLen, col); } catch (eBioSpX0) {   }
		if (hovered || dragging) {
			var pw = Math.max(2, bioPx(3));
			var ph = Math.max(bioPx(24), Math.min(sp.lineLen - bioPx(12), bioPx(38)));
			bioFillRoundRect(gr, Math.round(sp.lineX - pw / 2), Math.round(sp.lineY + (sp.lineLen - ph) / 2), pw, ph, pw / 2, col);
		}
	} else {
		try { gr.FillSolidRect(sp.lineX, Math.round(sp.lineY - lw / 2), sp.lineLen, lw, col); } catch (eBioSpY0) {   }
		if (hovered || dragging) {
			var ph2 = Math.max(2, bioPx(3));
			var pw2 = Math.max(bioPx(24), Math.min(sp.lineLen - bioPx(12), bioPx(38)));
			bioFillRoundRect(gr, Math.round(sp.lineX + (sp.lineLen - pw2) / 2), Math.round(sp.lineY - ph2 / 2), pw2, ph2, ph2 / 2, col);
		}
	}
}

function bioScrollbarReserve() {
	var k = bioScale();
	var hoverW = 0;
	try { if (typeof fw_scrollbarHoverWidth === 'function') hoverW = Number(fw_scrollbarHoverWidth(k)) || 0; } catch (eBioSBR0) {   }
	return Math.max(bioPx(12), hoverW + bioPx(4));
}

function bioScrollbarDraw(gr, rect, scroll, maxScroll, hovered, dragging) {
	if (bioState.showScrollbar === false) return null;
	if (!rect || maxScroll <= 0) return null;
	var csb = null;
	try { if (typeof cScrollBar !== 'undefined' && cScrollBar) csb = cScrollBar; } catch (eBioSBEn0) { csb = null; }
	if (csb && csb.enabled === false) return null;
	if (typeof fw_scrollbarDrawThumb !== 'function') return null;
	var k = bioScale();
	var wN = Math.max(1, Math.round(Number(fw_scrollbarNormalWidth(k)) || 1));
	var wH = Math.max(wN, Math.round(Number(fw_scrollbarHoverWidth(k)) || wN));
	var wD = Math.max(wN, Math.round(Number(fw_scrollbarDownWidth(k)) || wH));
	var curW = dragging ? wD : (hovered ? wH : wN);
	var marginTop = Math.round((Number(csb && csb.marginTop) || 0) * k);
	var marginBottom = Math.round((Number(csb && csb.marginBottom) || 0) * k);
	var trackTop = rect.y + marginTop;
	var trackH = Math.max(1, rect.h - marginTop - marginBottom);
	var minH = Math.round((Number(csb && csb.defaultMinCursorHeight) || 40) * k);
	var thumbH = Math.max(minH, Math.round(rect.h * rect.h / (rect.h + maxScroll)));
	if (thumbH > trackH) thumbH = trackH;
	var maxThumbTravel = Math.max(0, trackH - thumbH);
	var ratio = maxScroll > 0 ? Math.max(0, Math.min(1, scroll / maxScroll)) : 0;
	var thumbY = trackTop + Math.round(maxThumbTravel * ratio);
	var x = Math.round(rect.x + rect.w - curW);
	var color = colors.scrollbar_normal_cursor;
	if (dragging) color = colors.scrollbar_down_cursor || colors.scrollbar_hover_cursor || color;
	else if (hovered) color = colors.scrollbar_hover_cursor || color;
	try { fw_scrollbarDrawThumb(gr, x, thumbY, curW, thumbH, color); } catch (eBioSBD) {   }
	var hitW = Math.max(wD, wH) + bioPx(4);
	return {
		thumb: { x: rect.x + rect.w - hitW, y: thumbY, w: hitW, h: thumbH },
		track: { x: rect.x + rect.w - hitW, y: trackTop, w: hitW, h: trackH },
		trackTop: trackTop,
		trackHeight: trackH,
		thumbHeight: thumbH,
		maxScroll: maxScroll
	};
}

function bioClampScroll(page, val) {
	var max = bioState.maxScroll[page] || 0;
	if (!isFinite(val)) val = 0;
	if (val < 0) val = 0;
	if (val > max) val = max;
	bioState.scroll[page] = val;
}

function bioDrawWrappedLines(gr, lines, font, color, x, y, w, h, scroll) {
	if (!lines || !lines.length || w <= 0 || h <= 0) return;
	try { gr.PushClip(x, y, w, h); } catch (eBioClip0) {   }
	try {
		var cy = y - scroll;
		for (var i = 0; i < lines.length; ++i) {
			var ln = lines[i];
			if (cy + ln.h >= y && cy < y + h && !ln.blank) {
				bioDrawText(gr, ln.text, font, color, x, cy, w, ln.h, BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
			}
			cy += ln.h;
		}
	} finally {
		try { gr.PopClip(); } catch (eBioClip1) {   }
	}
}

function bioSpeakerFont() {
	var f = null;
	try { if (typeof eoleGlyphFont === 'function') f = eoleGlyphFont(15); } catch (eBioSpkF0) { f = null; }
	if (!f) {
		try { f = gdi.Font('Segoe Fluent Icons', Math.max(10, bioPx(15)), 0); } catch (eBioSpkF1) { f = g_font.normal; }
	}
	return f || g_font.normal;
}

function bioSpeakerPlaying() {
	try { return !!fb.IsPlaying; } catch (eBioSpkP) { return false; }
}

function bioSpeakerFrame(t) {
	var sec = Math.floor(Number(t) || 0);
	if (sec < 0) sec = 0;
	return (sec % 2) === 0 ? 0 : 1;
}

function bioSpeakerGlyph() {
	return bioSpeakerFrame(bioState.playTime) === 0 ? '\uE993' : '\uE995';
}

function bioDrawContentHeader(gr, L) {
	if (bioState.page === BIO_PAGE_BIO) return;
	var ctx = '';
	var right = '';
	if (bioState.title) ctx = bioState.title;
	else ctx = '评论';
	if (bioState.comments && bioState.comments.length) right = bioState.comments.length + ' 条评论';
	else right = '评论';
	var fTitle = g_font.normal;
	var fRight = g_font.min1 || g_font.normal;
	var rw = Math.min(L.head.w * 0.45, Math.ceil(bioTextWidth(gr, right, fRight)) + bioPx(4));
	var titleX = L.head.x;
	var showSpeaker = !!bioState.title && bioSpeakerPlaying();
	if (showSpeaker) {
		var iconW = bioPx(24);
		var iconGap = bioPx(2);
		var iconFont = bioSpeakerFont();
		bioDrawText(gr, bioSpeakerGlyph(), iconFont, colors.bio_accent, titleX, L.head.y, iconW, L.head.h,
			BIO_DT_CENTER | BIO_DT_VCENTER | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
		titleX += iconW + iconGap;
	}
	var tw = Math.max(0, L.head.w - rw - bioPx(12) - (titleX - L.head.x));
	var title = bioEllipsis(gr, ctx, fTitle, tw);
	var th = bioLineHeight(gr, fTitle);
	var headLift = bioPx(2);
	var ty = L.head.y + Math.max(0, Math.round((L.head.h - th) / 2) - headLift);
	bioDrawText(gr, title, fTitle, colors.bio_accent, titleX, ty, tw, th, BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
	var rt = bioEllipsis(gr, right, fRight, rw);
	var rh = bioLineHeight(gr, fRight);
	var ry = L.head.y + Math.max(0, Math.round((L.head.h - rh) / 2) - headLift);
	bioDrawText(gr, rt, fRight, colors.faded_txt, L.head.x + L.head.w - rw, ry, rw, rh, BIO_DT_RIGHT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
}

function bioPaintBioPage(gr, L) {
	var body = L.body;
	var hit = { textRect: null, imageRect: null, splitter: null, scrollbar: null, imageScrollbar: null };
	var mode = bioState.mode;
	var textRect = null, imageRect = null, splitter = null;
	var gap = bioPx(20);
	var keepImgWidth = false;

	if (mode === BIO_MODE_IMAGE) {
		imageRect = { x: body.x, y: body.y, w: body.w, h: body.h };
	} else if (mode === BIO_MODE_BOTH) {
		var minTextW = bioPx(220);
		var minImgW = bioPx(120);
		var horizontal = bioLayoutIsHorizontal(body);
		if (horizontal) {
			if (body.w < minImgW + gap + minTextW) {
				minImgW = Math.max(bioPx(30), Math.round(body.w * 0.35));
				minTextW = Math.max(bioPx(30), body.w - gap - minImgW);
			}
			var maxImgW = Math.max(minImgW, body.w - gap - minTextW);
			var wantImgW = Math.round(body.w * (bioState.imgWidthPct / 100));
			var imgW = Math.max(minImgW, Math.min(maxImgW, wantImgW));
			imageRect = { x: body.x, y: body.y, w: imgW, h: body.h };
			var tx = body.x + imgW + gap;
			textRect = { x: tx, y: body.y, w: Math.max(0, body.x + body.w - tx), h: body.h };
			var lineX = body.x + imgW + gap / 2;
			var padX = Math.max(bioPx(7), Math.ceil(gap / 2));
			splitter = {
				axis: 'x',
				x: Math.round(lineX - padX), y: body.y, w: padX * 2, h: body.h,
				lineX: lineX, lineY: body.y, lineLen: body.h,
				bodyX: body.x, bodyY: body.y, bodyW: body.w, bodyH: body.h, gap: gap,
				minImgW: minImgW, maxImgW: maxImgW
			};
		} else {
			var minImgH = Math.max(bioPx(60), 1);
			keepImgWidth = !!bioState.keepImgWidth;
			var maxImgH = Math.max(minImgH, body.h - gap - bioPx(60));
			var imgH = Math.round(body.h * (bioState.imgHeightPct / 100));
			imgH = Math.max(minImgH, Math.min(maxImgH, imgH));
			imageRect = { x: body.x, y: body.y, w: body.w, h: imgH };
			var ty = body.y + imgH + gap;
			textRect = { x: body.x, y: ty, w: body.w, h: Math.max(0, body.y + body.h - ty) };
			var lineY = body.y + imgH + gap / 2;
			var padY = Math.max(bioPx(7), Math.ceil(gap / 2));
			splitter = {
				axis: 'y',
				x: body.x, y: Math.round(lineY - padY), w: body.w, h: padY * 2,
				lineX: body.x, lineY: lineY, lineLen: body.w,
				bodyX: body.x, bodyY: body.y, bodyW: body.w, bodyH: body.h, gap: gap
			};
		}
	} else {
		textRect = { x: body.x, y: body.y, w: body.w, h: body.h };
	}

	if (imageRect) {
		if (bioState.img) {
			if (mode === BIO_MODE_BOTH && keepImgWidth) {
				var imgMetrics = bioFitWidthMetrics(bioState.img, imageRect);
				var imgMax = imgMetrics ? imgMetrics.maxScroll : 0;
				bioState.imgMaxScroll = imgMax;
				if (imgMax > 0) {
					if (typeof bioState.imgScroll !== 'number' || !isFinite(bioState.imgScroll))
						bioState.imgScroll = imgMax / 2;
					bioState.imgScroll = Math.max(0, Math.min(imgMax, bioState.imgScroll));
				} else {
					bioState.imgScroll = null;
				}
				bioDrawImageFitWidthCrop(gr, bioState.img, imageRect, bioState.imgScroll);
				if (imgMax > 0) {
					var imgSbReserve = bioScrollbarReserve();
					var imgSbRect = { x: imageRect.x, y: imageRect.y, w: imageRect.w + imgSbReserve, h: imageRect.h };
					hit.imageScrollbar = bioScrollbarDraw(gr, imgSbRect, bioState.imgScroll, imgMax,
						bioState.hover === 'sb_image', !!bioState.imgDragging);
				}
			} else {
				bioState.imgMaxScroll = 0;
				bioState.imgScroll = null;
				bioDrawImageContain(gr, bioState.img, imageRect);
			}
		} else {
			bioState.imgMaxScroll = 0;
			bioState.imgScroll = null;
			var imgMsg = !bioState.artist ? '暂无歌曲信息' : (bioState.imgArtist === bioState.artist ? '暂无艺人图片' : '正在获取艺人图片…');
			bioDrawPlaceholder(gr, imageRect, imgMsg, true);
		}
	}

	if (textRect && textRect.w > bioPx(2) && textRect.h > bioPx(2)) {
		var sbReserve = bioScrollbarReserve();
		var textW = Math.max(bioPx(20), textRect.w);
		if (!bioState.artist) {
			bioDrawPlaceholder(gr, textRect, '暂无正在播放的歌曲', false);
		} else if (!bioState.bioText) {
			bioDrawPlaceholder(gr, textRect, '简介暂未就绪，LXbox 后台获取中…', false);
		} else {
			var font = g_font.normal;
			var wrapped = bioGetWrapped(gr, bioState.bioText, font, textW);
			bioState.maxScroll[BIO_PAGE_BIO] = Math.max(0, wrapped.height - textRect.h);
			bioClampScroll(BIO_PAGE_BIO, bioState.scroll[BIO_PAGE_BIO]);
			var sbHover = bioState.hover === 'sb_bio';
			var sbDrag = bioState.dragging && bioState.page === BIO_PAGE_BIO;
			var sbRect = { x: textRect.x, y: textRect.y, w: textRect.w + sbReserve, h: textRect.h };
			var sb = bioScrollbarDraw(gr, sbRect, bioState.scroll[BIO_PAGE_BIO], bioState.maxScroll[BIO_PAGE_BIO], sbHover, sbDrag);
			hit.scrollbar = sb;
			bioDrawWrappedLines(gr, wrapped.lines, font, colors.normal_txt, textRect.x, textRect.y, textW, textRect.h, bioState.scroll[BIO_PAGE_BIO]);
		}
		hit.textRect = textRect;
	}
	if (splitter) {
		var spHover = bioState.hover === 'split_x' || bioState.hover === 'split_y';
		bioDrawSplitter(gr, splitter, spHover, !!bioState.resizing);
	}
	hit.imageRect = imageRect;
	hit.splitter = splitter;
	bioState.hit = Object.assign({}, bioState.hit, { textRect: hit.textRect, imageRect: hit.imageRect, splitter: splitter, scrollbar: hit.scrollbar, imageScrollbar: hit.imageScrollbar });
}

function bioPaintCommentsPage(gr, L) {
	var body = L.body;
	var hit = { textRect: body, scrollbar: null };
	var sbReserve = bioScrollbarReserve();
	var textW = Math.max(bioPx(20), body.w);
	if (!bioState.artist && !bioState.title) {
		bioDrawPlaceholder(gr, body, '暂无正在播放的歌曲', false);
		bioState.maxScroll[BIO_PAGE_COMMENTS] = 0;
		bioState.hit = Object.assign({}, bioState.hit, { textRect: body, scrollbar: null });
		return;
	}
	if (!bioState.commentsLoaded) {
		bioDrawPlaceholder(gr, body, '评论暂未就绪，LXbox 后台获取中…', false);
		bioState.maxScroll[BIO_PAGE_COMMENTS] = 0;
		bioState.hit = Object.assign({}, bioState.hit, { textRect: body, scrollbar: null });
		return;
	}
	if (!bioState.comments || !bioState.comments.length) {
		bioDrawPlaceholder(gr, body, '暂无评论', false);
		bioState.maxScroll[BIO_PAGE_COMMENTS] = 0;
		bioState.hit = Object.assign({}, bioState.hit, { textRect: body, scrollbar: null });
		return;
	}

	var layout = bioBuildCommentLayout(gr, textW);
	var total = layout.totalHeight;
	bioState.maxScroll[BIO_PAGE_COMMENTS] = Math.max(0, total - body.h);
	bioClampScroll(BIO_PAGE_COMMENTS, bioState.scroll[BIO_PAGE_COMMENTS]);
	var sbHover = bioState.hover === 'sb_comments';
	var sbDrag = bioState.dragging && bioState.page === BIO_PAGE_COMMENTS;
	var sbRect = { x: body.x, y: body.y, w: body.w + sbReserve, h: body.h };
	var sb = bioScrollbarDraw(gr, sbRect, bioState.scroll[BIO_PAGE_COMMENTS], bioState.maxScroll[BIO_PAGE_COMMENTS], sbHover, sbDrag);
	hit.scrollbar = sb;

	var userFont = g_font.normal;
	var bodyFont = g_font.normal;
	var metaFont = g_font.min1 || g_font.normal;
	var userLH = bioLineHeight(gr, userFont);
	var metaLH = bioLineHeight(gr, metaFont);
	var scroll = bioState.scroll[BIO_PAGE_COMMENTS];

	try { gr.PushClip(body.x, body.y, body.w, body.h); } catch (eBioCC0) {   }
	try {
		for (var i = 0; i < layout.blocks.length; ++i) {
			var b = layout.blocks[i];
			var by = body.y + b.y - scroll;
			if (by + b.h < body.y || by > body.y + body.h) continue;
			if (i > 0) {
				var lineY = Math.round(by - bioPx(6));
				try { gr.FillSolidRect(body.x, lineY, textW, Math.max(1, bioPx(1)), colors.bio_line); } catch (eBioCL0) {   }
			}
			var userMax = Math.max(bioPx(30), textW - bioPx(120));
			var userText = bioEllipsis(gr, b.user, userFont, userMax);
			bioDrawText(gr, userText, userFont, colors.faded_txt, body.x, by, userMax, userLH, BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
			if (b.meta) {
				var mw = Math.min(textW * 0.55, Math.ceil(bioTextWidth(gr, b.meta, metaFont)) + bioPx(4));
				var metaText = bioEllipsis(gr, b.meta, metaFont, mw);
				bioDrawText(gr, metaText, metaFont, colors.faded_txt, body.x + textW - mw, by + Math.max(0, (userLH - metaLH) / 2), mw, metaLH, BIO_DT_RIGHT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
			}
			var bodyY = by + b.userLH + Math.round(bioPx(3));
			var cy = bodyY;
			for (var li = 0; li < b.lines.length; ++li) {
				var ln = b.lines[li];
				if (cy + ln.h >= body.y && cy < body.y + body.h && !ln.blank) {
					bioDrawText(gr, ln.text, bodyFont, colors.normal_txt, body.x, cy, textW, ln.h, BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
				}
				cy += ln.h;
			}
		}
	} finally {
		try { gr.PopClip(); } catch (eBioCC1) {   }
	}
	bioState.hit = Object.assign({}, bioState.hit, { textRect: body, scrollbar: sb });
}

function bioPaintHeader(gr, L) {
	var tabHovered = bioState.hover === 'tab0' || bioState.hover === 'tab1';
	for (var i = 0; i < L.tabs.length; ++i) {
		var t = L.tabs[i];
		var active = (bioState.page === t.page);
		var hover = (bioState.hover === 'tab' + t.page);
		var f = t.textFont || bioLabelFont();
		var iconFont = t.iconFont || bioIconFont();
		var iconW = t.iconW || bioGlyphWidth(gr, t.glyph, iconFont);
		var iconGap = (typeof t.iconGap === 'number') ? t.iconGap : bioPx(6);
		var textW = t.textW || Math.ceil(bioTextWidth(gr, t.label, f));
		var groupW = iconW + iconGap + textW;
		var gx = Math.round(t.x + (t.w - groupW) / 2);
		var th = bioLineHeight(gr, f);
		var ih = bioLineHeight(gr, iconFont);
		var ty = t.y + Math.max(0, Math.round((t.h - th) / 2));
		var iy = t.y + Math.max(0, Math.round((t.h - ih) / 2));
		bioDrawText(gr, t.glyph, iconFont, colors.normal_txt, gx, iy, iconW, ih,
			BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
		bioDrawText(gr, t.label, f, colors.normal_txt, gx + iconW + iconGap, ty, textW + 2, th,
			BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
		if (tabHovered ? hover : active) {
			var uw = Math.max(bioPx(18), Math.min(t.w - bioPx(18), Math.ceil(groupW)));
			var ux = Math.round(t.x + (t.w - uw) / 2);
			try { gr.FillSolidRect(ux, t.y + t.h - bioPx(1), uw, Math.max(2, bioPx(2)), colors.bio_accent_txt); } catch (eBioTabU) {   }
		}
	}
	if (L.headerTitle && L.headerTitle.w > bioPx(8)) {
		var titleFont = g_font.normal;
		var titleText = bioEllipsis(gr, bioState.artist || '暂无歌曲信息', titleFont, L.headerTitle.w);
		var titleH = bioLineHeight(gr, titleFont);
		var titleY = L.headerTitle.y + Math.max(0, Math.round((L.headerTitle.h - titleH) / 2));
		bioDrawText(gr, titleText, titleFont, colors.normal_txt, L.headerTitle.x, titleY, L.headerTitle.w, titleH,
			BIO_DT_LEFT | BIO_DT_SINGLELINE | BIO_DT_NOPREFIX);
	}
	try { gr.FillSolidRect(0, L.headerH - Math.max(1, bioPx(1)), L.W, Math.max(1, bioPx(1)), colors.bio_line); } catch (eBioHeadLine) {   }
}

function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	try {
		var bioPW = window.Width || 0, bioPH = window.Height || 0;
		if (bioPW > 0 && bioPH > 0 && (bioState.W !== bioPW || bioState.H !== bioPH)) {
			bioState.W = bioPW; bioState.H = bioPH;
			bioInvalidateLayout();
		}
		if (bioState.W <= 0 || bioState.H <= 0) { bioState.W = bioPW; bioState.H = bioPH; }
	} catch (eBioPaint0) {   }
	if (!bioState.W || !bioState.H) return;
	try { fw_runPaintRects(gr, rects, function () { bioPaintAll(gr); }); }
	catch (eBioPaint1) { try { bioPaintAll(gr); } catch (eBioPaint2) {   } }
}

function bioPaintAll(gr) {
	var glass = !!bioState.glass;
	if (!glass) {
		try { gr.FillSolidRect(0, 0, bioState.W, bioState.H, colors.bio_bg); } catch (eBioBg0) { gr.FillSolidRect(0, 0, bioState.W, bioState.H, colors.normal_bg); }
	}
	try { gr.SetTextRenderingHint(globalProperties.TextRendering); } catch (eBioTR) {   }
	var L = bioLayout(gr);
	var hit = { tabs: L.tabs, scrollbar: null, textRect: null, imageRect: null, splitter: null };
	bioState.hit = hit;
	bioPaintHeader(gr, L);
	bioDrawContentHeader(gr, L);
	if (bioState.page === BIO_PAGE_BIO) bioPaintBioPage(gr, L);
	else bioPaintCommentsPage(gr, L);
	try { if (typeof fw_bottomFadeDraw === 'function') fw_bottomFadeDraw(gr, bioState.W, bioState.H, colors, 0); } catch (eBioBF1) {   }
}

function bioHitRect(r, x, y) {
	return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function bioFindHover(x, y) {
	var hit = bioState.hit;
	if (!hit) return '';
	for (var i = 0; i < hit.tabs.length; ++i) {
		if (bioHitRect(hit.tabs[i], x, y)) return 'tab' + hit.tabs[i].page;
	}
	if (bioState.page === BIO_PAGE_BIO && hit.splitter && bioHitRect(hit.splitter, x, y))
		return hit.splitter.axis === 'x' ? 'split_x' : 'split_y';
	if (bioState.page === BIO_PAGE_BIO && hit.imageScrollbar) {
		var isb = hit.imageScrollbar;
		if (bioHitRect(isb.thumb, x, y) || bioHitRect(isb.track, x, y)) return 'sb_image';
	}
	if (bioState.page === BIO_PAGE_BIO && bioHitRect(hit.imageRect, x, y)) return 'image';
	if (hit.scrollbar) {
		var sb = hit.scrollbar;
		if (bioHitRect(sb.thumb, x, y) || bioHitRect(sb.track, x, y))
			return bioState.page === BIO_PAGE_BIO ? 'sb_bio' : 'sb_comments';
	}
	return '';
}

function bioClearMiddlePreview(restore) {
	if (bioState.middlePrevMode < 0) return false;
	if (restore) bioState.mode = bioState.middlePrevMode;
	bioState.middlePrevMode = -1;
	bioState.bioWrap = null;
	return true;
}

function bioSetPage(p) {
	p = (p === BIO_PAGE_COMMENTS) ? BIO_PAGE_COMMENTS : BIO_PAGE_BIO;
	if (bioState.page === p) return;
	bioClearMiddlePreview(true);
	bioState.page = p;
	try { window.SetProperty("简介·页面", p); } catch (eBioSp0) {   }
	bioState.hover = '';
	window.Repaint();
}

function bioSetMode(m) {
	m = Math.max(BIO_MODE_TEXT, Math.min(BIO_MODE_BOTH, parseInt(m, 10) || 0));
	bioClearMiddlePreview(false);
	if (bioState.mode === m) return;
	bioState.mode = m;
	try { window.SetProperty("简介·显示方式", m); } catch (eBioSm0) {   }
	bioState.bioWrap = null;
	bioState.scroll[BIO_PAGE_BIO] = 0;
	bioState.imgScroll = null;
	window.Repaint();
}

function bioSetLayoutPref(v) {
	v = (v === 1 || v === 2) ? v : 0;
	if (bioState.layoutPref === v) return;
	bioState.layoutPref = v;
	try { window.SetProperty("简介·图文布局", v); } catch (eBioLay0) {   }
	bioState.bioWrap = null;
	bioState.imgScroll = null;
	window.Repaint();
}

function bioSetKeepImgWidth(v) {
	v = !!v;
	if (bioState.keepImgWidth === v) return;
	bioState.keepImgWidth = v;
	try { window.SetProperty("简介·保持图片宽度", v); } catch (eBioLayW0) {   }
	bioState.bioWrap = null;
	bioState.imgScroll = null;
	window.Repaint();
}

function bioSetShowScrollbar(v) {
	v = !!v;
	if (bioState.showScrollbar === v) return;
	bioState.showScrollbar = v;
	try { window.SetProperty("简介·显示滚动条", v); } catch (eBioSsb0) {   }
	if (!v) bioState.hover = '';
	window.Repaint();
}

function bioShowMenu(x, y) {
	var menu = window.CreatePopupMenu();
	if (!menu) return;
	var mode = bioState.mode;
	var layoutBody = null;
	try { layoutBody = bioLayout(null).body; } catch (eBioMenu0) { layoutBody = null; }
	var horiz = bioLayoutIsHorizontal(layoutBody);
	menu.AppendMenuItem(BIO_MF_GRAYED, 0, '简介显示方式');
	menu.AppendMenuItem(BIO_MF_STRING | (mode === BIO_MODE_TEXT ? BIO_MF_CHECKED : 0), 1, '只显示文字');
	menu.AppendMenuItem(BIO_MF_STRING | (mode === BIO_MODE_IMAGE ? BIO_MF_CHECKED : 0), 2, '只显示图片');
	menu.AppendMenuItem(BIO_MF_STRING | (mode === BIO_MODE_BOTH ? BIO_MF_CHECKED : 0), 3, '图片+文字');
	menu.AppendMenuItem(BIO_MF_SEPARATOR, 0, '');
	menu.AppendMenuItem(BIO_MF_STRING | (horiz ? BIO_MF_CHECKED : 0), 5, '左右布局');
	menu.AppendMenuItem(BIO_MF_STRING | (!horiz ? BIO_MF_CHECKED : 0), 6, '上下布局');
	menu.AppendMenuItem(BIO_MF_STRING | (bioState.keepImgWidth ? BIO_MF_CHECKED : 0), 8, '保持图片宽度');
	menu.AppendMenuItem(BIO_MF_STRING | (bioState.showScrollbar ? BIO_MF_CHECKED : 0), 9, '显隐滚动条');
	menu.AppendMenuItem(BIO_MF_SEPARATOR, 0, '');
	menu.AppendMenuItem(BIO_MF_STRING, 7, '刷新简介与评论');
	var idx = menu.TrackPopupMenu(x, y);
	if (idx >= 1 && idx <= 3) bioSetMode(idx - 1);
	else if (idx === 5) bioSetLayoutPref(1);
	else if (idx === 6) bioSetLayoutPref(2);
	else if (idx === 7) bioForceRefresh();
	else if (idx === 8) bioSetKeepImgWidth(!bioState.keepImgWidth);
	else if (idx === 9) bioSetShowScrollbar(!bioState.showScrollbar);
}

function on_mouse_lbtn_down(x, y, m) {
	var hit = bioState.hit;
	if (!hit) return;
	for (var i = 0; i < hit.tabs.length; ++i) {
		if (bioHitRect(hit.tabs[i], x, y)) { bioSetPage(hit.tabs[i].page); return; }
	}
	if (bioState.page === BIO_PAGE_BIO && hit.splitter && bioHitRect(hit.splitter, x, y)) {
		bioState.resizing = true;
		bioState.hover = hit.splitter.axis === 'x' ? 'split_x' : 'split_y';
		bioSetCursor(bioCursorForHover(bioState.hover));
		return;
	}
	if (bioState.page === BIO_PAGE_BIO && hit.imageScrollbar) {
		var isb = hit.imageScrollbar;
		if (bioHitRect(isb.thumb, x, y)) {
			bioState.imgDragging = true;
			bioState.dragOffset = y - isb.thumb.y;
			bioSetCursor(true);
			return;
		}
		if (bioHitRect(isb.track, x, y)) {
			var imgMax = bioState.imgMaxScroll || 0;
			if (imgMax > 0 && isb.track.h > 0) {
				var imgRatio = Math.max(0, Math.min(1, (y - isb.track.y - isb.thumb.h / 2) / Math.max(1, isb.track.h - isb.thumb.h)));
				bioState.imgScroll = imgRatio * imgMax;
				window.Repaint();
			}
			return;
		}
	}
	var sb = hit.scrollbar;
	if (sb) {
		if (bioHitRect(sb.thumb, x, y)) {
			bioState.dragging = true;
			bioState.dragOffset = y - sb.thumb.y;
			bioSetCursor(true);
			return;
		}
		if (bioHitRect(sb.track, x, y)) {
			var max = bioState.maxScroll[bioState.page] || 0;
			if (max > 0 && sb.track.h > 0) {
				var ratio = Math.max(0, Math.min(1, (y - sb.track.y - sb.thumb.h / 2) / Math.max(1, sb.track.h - sb.thumb.h)));
				bioState.scroll[bioState.page] = ratio * max;
				window.Repaint();
			}
			return;
		}
	}
}

function on_mouse_lbtn_up(x, y, m) {
	if (bioState.imgDragging) {
		bioState.imgDragging = false;
		bioState.hover = bioFindHover(x, y);
		bioSetCursor(bioCursorForHover(bioState.hover));
		window.Repaint();
		return;
	}
	if (bioState.resizing) {
		bioState.resizing = false;
		bioState.hover = bioFindHover(x, y);
		bioSetCursor(bioCursorForHover(bioState.hover));
		window.Repaint();
		return;
	}
	if (bioState.dragging) {
		bioState.dragging = false;
		bioState.hover = bioFindHover(x, y);
		bioSetCursor(bioCursorForHover(bioState.hover));
		window.Repaint();
		return;
	}
}

function on_mouse_mbtn_down(x, y, mask) {
	return true;
}

function on_mouse_mbtn_up(x, y, mask) {
	if (bioState.page !== BIO_PAGE_BIO) return true;
	var hit = bioState.hit;
	if (!hit || !hit.imageRect || !bioState.img) return true;
	if (!bioHitRect(hit.imageRect, x, y)) return true;
	if (bioState.middlePrevMode >= 0) {
		bioState.mode = bioState.middlePrevMode;
		bioState.middlePrevMode = -1;
	} else if (bioState.mode !== BIO_MODE_IMAGE) {
		bioState.middlePrevMode = bioState.mode;
		bioState.mode = BIO_MODE_IMAGE;
	} else {
		bioState.mode = BIO_MODE_TEXT;
	}
	bioState.bioWrap = null;
	bioState.scroll[BIO_PAGE_BIO] = 0;
	bioState.hover = '';
	bioSetCursor(false);
	window.Repaint();
	return true;
}

function on_mouse_move(x, y, m) {
	bioState.mouseX = x;
	bioState.mouseY = y;
	if (bioState.resizing) {
		var sp = bioState.hit && bioState.hit.splitter;
		if (sp) {
			var gap = sp.gap || bioPx(20);
			if (sp.axis === 'x') {
				var minImgW = (typeof sp.minImgW === 'number') ? sp.minImgW : bioPx(120);
				var maxImgW = (typeof sp.maxImgW === 'number') ? sp.maxImgW : Math.max(minImgW, sp.bodyW - gap - bioPx(220));
				var imgW = Math.max(minImgW, Math.min(maxImgW, x - sp.bodyX - gap / 2));
				var pct = Math.round(imgW / Math.max(1, sp.bodyW) * 100);
				pct = Math.max(20, Math.min(85, pct));
				if (pct !== bioState.imgWidthPct) {
					bioState.imgWidthPct = pct;
					try { window.SetProperty("简介·图片宽度", pct); } catch (eBioSpW0) {   }
					bioState.bioWrap = null;
					window.Repaint();
				}
			} else {
				var minImgH = bioPx(60);
				var maxImgH = Math.max(minImgH, sp.bodyH - gap - bioPx(60));
				var imgH = Math.max(minImgH, Math.min(maxImgH, y - sp.bodyY - gap / 2));
				var pctH = Math.round(imgH / Math.max(1, sp.bodyH) * 100);
				pctH = Math.max(15, Math.min(75, pctH));
				if (pctH !== bioState.imgHeightPct) {
					bioState.imgHeightPct = pctH;
					try { window.SetProperty("简介·图片高度", pctH); } catch (eBioSpH0) {   }
					window.Repaint();
				}
			}
		}
		return;
	}
	if (bioState.imgDragging) {
		var isb = bioState.hit && bioState.hit.imageScrollbar;
		var imgMax = bioState.imgMaxScroll || 0;
		if (isb && imgMax > 0) {
			var imgTrackH = Math.max(1, isb.track.h - isb.thumb.h);
			var imgRatio = (y - bioState.dragOffset - isb.track.y) / imgTrackH;
			imgRatio = Math.max(0, Math.min(1, imgRatio));
			bioState.imgScroll = imgRatio * imgMax;
			window.Repaint();
		}
		return;
	}
	if (bioState.dragging) {
		var sb = bioState.hit && bioState.hit.scrollbar;
		if (sb && bioState.maxScroll[bioState.page] > 0) {
			var trackH = Math.max(1, sb.track.h - sb.thumb.h);
			var ratio = (y - bioState.dragOffset - sb.track.y) / trackH;
			ratio = Math.max(0, Math.min(1, ratio));
			bioState.scroll[bioState.page] = ratio * bioState.maxScroll[bioState.page];
			window.Repaint();
		}
		return;
	}
	var hover = bioFindHover(x, y);
	if (hover !== bioState.hover) {
		bioState.hover = hover;
		bioSetCursor(bioCursorForHover(hover));
		window.Repaint();
	} else {
		bioSetCursor(bioCursorForHover(hover));
	}
}

function on_mouse_leave() {
	if (bioState.dragging) bioState.dragging = false;
	if (bioState.imgDragging) bioState.imgDragging = false;
	if (bioState.resizing) bioState.resizing = false;
	bioState.mouseX = -1;
	bioState.mouseY = -1;
	if (bioState.hover) { bioState.hover = ''; window.Repaint(); }
	bioSetCursor(false);
}

function bioStepFont(dir) {
	if (bioState.fontTimer) return;
	try { if (!globalProperties) return; } catch (eBioSF0) { return; }
	var cur = Number(globalProperties.fontAdjustement) || 0;
	var lo = (typeof globalProperties.fontAdjustement_min === 'number') ? globalProperties.fontAdjustement_min : -5;
	var hi = (typeof globalProperties.fontAdjustement_max === 'number') ? globalProperties.fontAdjustement_max : 20;
	var next = Math.max(lo, Math.min(hi, cur + (dir > 0 ? 1 : -1)));
	if (next === cur) return;
	globalProperties.fontAdjustement = next;
	bioState.fontTimer = setTimeout(function () {
		bioState.fontTimer = 0;
		try { fw_onBusMessage('set_font', globalProperties.fontAdjustement); } catch (eBioSF1) {   }
		try { fw_notify('set_font', globalProperties.fontAdjustement); } catch (eBioSF2) {   }
	}, 100);
}

function bioStepLineGap(dir) {
	var cur = bioState.lineGap;
	var next = Math.max(-4, Math.min(20, cur + (dir > 0 ? 1 : -1)));
	if (next === cur) return;
	bioState.lineGap = next;
	try { window.SetProperty("简介·行距", next); } catch (eBioSL0) {   }
	bioInvalidateLayout();
	window.Repaint();
}

function on_mouse_wheel(step, stepstrait, delta) {
	var intern = step;
	if (typeof stepstrait !== 'undefined' && typeof delta !== 'undefined' && delta) intern = stepstrait / delta;
	var dir = (intern > 0) ? 1 : ((intern < 0) ? -1 : 0);
	if (!dir && step) dir = step > 0 ? 1 : (step < 0 ? -1 : 0);
	if (!dir) return true;

	var ctrlKey = (typeof VK_CONTROL !== 'undefined') ? VK_CONTROL : 0x11;
	var shiftKey = (typeof VK_SHIFT !== 'undefined') ? VK_SHIFT : 0x10;
	var ctrl = false, shift = false;
	try { ctrl = !!utils.IsKeyPressed(ctrlKey); } catch (eBioW0) { ctrl = false; }
	try { shift = !!utils.IsKeyPressed(shiftKey); } catch (eBioW1) { shift = false; }

	if (ctrl && shift) return true;
	if (ctrl) {
		bioStepFont(dir);
		return true;
	}
	if (shift) {
		bioStepLineGap(dir);
		return true;
	}

	var page = bioState.page;
	var hit = bioState.hit;
	var wx = bioState.mouseX, wy = bioState.mouseY;
	if (page === BIO_PAGE_BIO && (bioState.imgMaxScroll || 0) > 0 && hit &&
		(bioHitRect(hit.imageRect, wx, wy) || (hit.imageScrollbar && bioHitRect(hit.imageScrollbar.track, wx, wy)))) {
		var imgMax = bioState.imgMaxScroll || 0;
		var imgAmount = bioPx(56) * (dir > 0 ? -1 : 1);
		var imgCur = (typeof bioState.imgScroll === 'number' && isFinite(bioState.imgScroll)) ? bioState.imgScroll : (imgMax / 2);
		bioState.imgScroll = Math.max(0, Math.min(imgMax, imgCur + imgAmount));
		window.Repaint();
		return true;
	}
	var max = bioState.maxScroll[page] || 0;
	if (max <= 0) return true;
	var amount = bioPx(56) * (dir > 0 ? -1 : 1);
	bioClampScroll(page, bioState.scroll[page] + amount);
	window.Repaint();
	return true;
}

function on_mouse_rbtn_up(x, y) {
	bioShowMenu(x, y);
	return true;
}

function on_size(w, h) {
	try { fw_setResizeBg(); } catch (eBioSz0) {   }
	bioState.W = w;
	bioState.H = h;
	bioInvalidateLayout();
}

function on_visibility_changed(is_visible) {
	if (!is_visible) return;
	try {
		var w = window.Width || 0, h = window.Height || 0;
		if (w > 0 && h > 0 && (bioState.W !== w || bioState.H !== h)) {
			bioState.W = w;
			bioState.H = h;
			bioInvalidateLayout();
		}
		window.Repaint();
	} catch (eBioVis) {   }
}

function on_font_changed() {
	try { get_font(); } catch (eBioFont0) {   }
	bioState.bioWrap = null;
	bioState.commentLayout = null;
	bioState.hit = null;
	window.Repaint();
}

function on_colours_changed() {
	try { properties.darklayout = bioGuessDark(); } catch (eBioCh0) {   }
	try { bioGetColors(); } catch (eBioCh1) {   }
	try { bioApplyGlass(); } catch (eBioCh2) {   }
	bioState.bioWrap = null;
	bioState.commentLayout = null;
	window.Repaint();
}

function on_playback_new_track(metadb) {
	bioState.playTime = 0;
	bioSyncTrack(false);
	window.Repaint();
}

function on_playback_start() {
	try { bioState.playTime = Number(fb.PlaybackTime) || 0; } catch (eBioPBStart0) { bioState.playTime = 0; }
	if (bioState.page === BIO_PAGE_COMMENTS) window.Repaint();
}

function on_playback_pause() {
	if (bioState.page === BIO_PAGE_COMMENTS) window.Repaint();
}

function on_playback_seek(time) {
	bioState.playTime = Number(time) || 0;
	if (bioState.page === BIO_PAGE_COMMENTS) window.Repaint();
}

function on_playback_time(time) {
	var prevFrame = bioSpeakerFrame(bioState.playTime);
	bioState.playTime = Number(time) || 0;
	if (bioState.page === BIO_PAGE_COMMENTS && prevFrame !== bioSpeakerFrame(bioState.playTime))
		window.Repaint();
}

function on_playback_stop() {
	bioState.playTime = 0;
	bioSyncTrack(false);
	window.Repaint();
}

function on_script_unload() {
	if (bioState.timer) {
		try { clearInterval(bioState.timer); } catch (eBioUnload0) {   }
		bioState.timer = 0;
	}
	if (bioState.fontTimer) {
		try { clearTimeout(bioState.fontTimer); } catch (eBioUnload1) {   }
		bioState.fontTimer = 0;
	}
}

function bioDarkApply(area, val) {
	if (!(area === 'bio' || area === 'wall' || area === 'all')) return;
	properties.darklayout = !!val;
	try { window.SetProperty("显示·深色布局", properties.darklayout); } catch (eBioDarkP) {   }
	bioGetColors();
	bioState.bioWrap = null;
	bioState.commentLayout = null;
	window.Repaint();
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') {
		var s = String(info === undefined ? '' : info);
		var i = s.indexOf('|');
		var area = (i >= 0) ? s.substring(0, i) : s;
		var val = (i >= 0) ? (s.substring(i + 1) === '1') : false;
		bioDarkApply(area, val);
		return true;
	}
	if (typeof lxNotify === 'function' && lxNotify(name, info)) {
		if (name === 'lx_cache_dir') {
			bioForceRefresh();
		} else if (name === 'lx_now_info' || name === 'lx_now_json' || name === 'lx_now_text' || name === 'lx_now_clear') {
			bioSyncTrack(false);
			window.Repaint();
		}
		return true;
	}
	if (name === 'setGlobalParameter') {
		try {
			if (info && info.length >= 2 && typeof setGlobalParameter === 'function') setGlobalParameter(info[0], info[1]);
		} catch (eBioSGP) {   }
		window.Repaint();
		return true;
	}
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		if (name === 'interface_scaling_mode') {
			try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eBioSc0) {   }
			on_font_changed();
			try { on_size(window.Width, window.Height); } catch (eBioSc1) {   }
		} else {
			window.Repaint();
		}
	}
	switch (name) {
		case 'fullscreenWallpaper':
			try { if (typeof fw_setOn === 'function') fw_setOn(info); } catch (eBioFW0) {   }
			 bioApplyGlass(info === true || Number(info) === 1);
			bioGetColors();
			window.Repaint();
			break;
		case 'fullscreenWallpaperCfg':
			bioApplyGlass();
			bioGetColors();
			window.Repaint();
			break;
		case 'fullscreenWallpaperRepaint':
			var ok = true;
			try { if (typeof fw_wallSwitchAccept === 'function') ok = fw_wallSwitchAccept(info); } catch (eBioFWAcc) { ok = true; }
			if (!ok) break;
			bioApplyGlass();
			try {
				if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow();
				else window.Repaint();
			} catch (eBioFWR) { window.Repaint(); }
			break;
		case 'fw_values':
			try { if (typeof fw_adopt === 'function') fw_adopt(info); } catch (eBioFWAd) {   }
			bioGetColors();
			window.Repaint();
			break;
		case 'set_font':
			globalProperties.fontAdjustement = Number(info) || 0;
			try { window.SetProperty("全局·字体调整", globalProperties.fontAdjustement); } catch (eBioFS0) {   }
			on_font_changed();
			break;
		case 'colors':
			globalProperties.colorsMainPanel = Number(info) || 0;
			try { window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel); } catch (eBioFS1) {   }
			bioGetColors();
			bioState.bioWrap = null;
			bioState.commentLayout = null;
			window.Repaint();
			break;
	}
	return true;
}

(function bioInit() {
	try {
		if (typeof fw_busInit === 'undefined' && typeof include === 'function')
			include(fb.ProfilePath + 'Eole\\script\\fw_bus.js');
		if (typeof fw_busInit === 'function') fw_busInit();
	} catch (eBioBus0) {   }
	try { if (typeof get_font === 'function') get_font(); } catch (eBioInit0) {   }
	properties.darklayout = bioGuessDark();
	bioState.page = bioIntProp("简介·页面", 0, 0, 1);
	bioState.mode = bioIntProp("简介·显示方式", BIO_MODE_BOTH, BIO_MODE_TEXT, BIO_MODE_BOTH);
	bioState.layoutPref = bioIntProp("简介·图文布局", 0, 0, 2);
	bioState.keepImgWidth = bioBoolProp("简介·保持图片宽度", false);
	bioState.showScrollbar = bioBoolProp("简介·显示滚动条", true);
	bioState.imgWidthPct = bioIntProp("简介·图片宽度", 70, 20, 85);
	bioState.imgHeightPct = bioIntProp("简介·图片高度", 45, 15, 75);
	bioState.lineGap = bioIntProp("简介·行距", 0, -4, 20);
	bioGetColors();
	bioApplyGlass();
	try { bioState.W = window.Width || 0; bioState.H = window.Height || 0; } catch (eBioInitSz) {   }
	try { if (fb.IsPlaying) bioState.playTime = Number(fb.PlaybackTime) || 0; } catch (eBioInitPt) {   }
	bioSyncTrack(true);
	try { fw_notify('lx_cache_dir_request', true); } catch (eBioReq0) {   }
	window.SetTimeout(function () {
		try { fw_notify('lx_cache_dir_request', true); } catch (eBioReq1) {   }
		bioSyncTrack(false);
	}, 400);
	window.SetTimeout(function () {
		try { fw_notify('lx_cache_dir_request', true); } catch (eBioReq2) {   }
		bioSyncTrack(false);
	}, 1800);
	bioState.timer = setInterval(function () {
		try { bioSyncTrack(false); } catch (eBioPoll) {   }
	}, 1400);
	window.Repaint();
})();