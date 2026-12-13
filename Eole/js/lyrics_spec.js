//LyricsSpec

if (typeof get_colors_global !== 'function') {
	try { include(fb.ProfilePath + 'Eole\\js\\theme_common.js'); } catch (eInc) { /* 静默忽略 */ }
}


if (typeof properties === 'undefined' || properties === null) {
	var properties = { darklayout: false, stick2darklayout: false };
	try { properties.darklayout = !!window.GetProperty("显示·深色布局", false); } catch (eP) { /* 静默忽略 */ }
}

function lsRefreshColors() {
	try {
		properties.stick2darklayout = false;
		get_colors_global();
		colors.fading_bottom_height = 39;
		if (properties.darklayout) {
			colors.grad_bottom_1 = GetGrey(0, 70);
			colors.grad_bottom_2 = GetGrey(0, 0);
		} else {
			colors.grad_bottom_1 = GetGrey(0, 10);
			colors.grad_bottom_2 = GetGrey(0, 0);
		}
	} catch (eC) { /* 静默忽略 */ }
}


var COLOR = {
	background: 0xff101317,
	header:     0xff151a20,
	tile:       0xff12171c,
	tileHover:  0xff1a222b,
	border:     0xff2a333d,
	text:       0xffe7edf3,
	muted:      0xff91a0ae,
	accent:     0xff5aa9ff,
	button:     0xff232b34,
	buttonHover:0xff303b47,
	white:      0xffedf2f7,
	blue:       0xff63a4ff,
	cyan:       0xff55d6d9,
	green:      0xff63d471,
	yellow:     0xffffd166,
	orange:     0xffff9f43,
	red:        0xffff5d73,
	purple:     0xffc792ea,
	black:      0xff000000
};

var SPEC_RANGES_A = [
	{to:-36, color:COLOR.blue},
	{to:-18, color:COLOR.green},
	{to:-6, color:COLOR.yellow},
	{to:0, color:COLOR.red}
];
var SPEC_RANGES_B = [
	{to:-48, color:COLOR.purple},
	{to:-24, color:COLOR.cyan},
	{to:-12, color:COLOR.green},
	{to:0, color:COLOR.orange}
];
var METER_RANGES_A = [
	{to:-18, color:COLOR.green},
	{to:-6, color:COLOR.yellow},
	{to:0, color:COLOR.red}
];
var METER_RANGES_B = [
	{to:-24, color:COLOR.blue},
	{to:-9, color:COLOR.green},
	{to:-3, color:COLOR.yellow},
	{to:0, color:COLOR.red}
];
var VU_RANGES_A = [
	{to:-10, color:COLOR.green},
	{to:0, color:COLOR.yellow},
	{to:3, color:COLOR.red}
];
var VU_RANGES_B = [
	{to:-12, color:COLOR.cyan},
	{to:-3, color:COLOR.green},
	{to:0, color:COLOR.yellow},
	{to:6, color:COLOR.red}
];

function preset(name, values) {
	return {name: name, values: values};
}

function spectrum(overrides) {
	return Object.assign({
		Channel:'mix', FftSize:4096,
		FftWindow:'nuttall4b',
		FftWindowDurationMs:0,
		FftRateDivisor:2,
		Bands:96, BarWidth:0, Gap:1,
		SegmentSize:6, SegmentGap:0, ColorMode:'gradient',
		MinFrequency:40, MaxFrequency:20000, MinDb:-78, MaxDb:0,
		AttackMs:18, ReleaseMs:120, PeakHoldMs:180, PeakGravity:3,
		Gain:1, Ranges:SPEC_RANGES_A, ShowPeak:true,
		PeakColor:COLOR.white, PeakSize:1
	}, overrides || {});
}

function waveform(overrides) {
	return Object.assign({
		Channel:'mix', Points:'auto', DurationMs:300, Gain:1,
		LineWidth:1.25, GlowStrength:0.2, GlowRadius:3, Smoothing:0.1,
		Style:'line', Color:COLOR.cyan
	}, overrides || {});
}

function peak(overrides) {
	return Object.assign({
		Channel:'mix', MinDb:-60, MaxDb:0, AttackMs:0, ReleaseMs:150,
		PeakHoldMs:500, PeakGravity:3, Ranges:METER_RANGES_A,
		SegmentSize:6, SegmentGap:0, ColorMode:'gradient',
		PeakColor:COLOR.white, PeakSize:1, ShowPeak:true,
		ClipWidth:4, ShowClip:false, ClipHoldMs:1000, ClipColor:COLOR.red
	}, overrides || {});
}

function vu(overrides) {
	return Object.assign({
		Channel:'mix', ReferenceDbfs:-18, MinVu:-20, MaxVu:3,
		AttackMs:300, ReleaseMs:300, PeakHoldMs:150, PeakGravity:3,
		Ranges:VU_RANGES_A, SegmentSize:6, SegmentGap:0,
		ColorMode:'gradient', PeakColor:COLOR.white,
		PeakSize:1, ShowPeak:false
	}, overrides || {});
}

function spectrogram(overrides) {
	return Object.assign({
		Channel:'mix', Style:'scrolling', FftSize:4096,
		FftWindow:'nuttall4b',
		FftWindowDurationMs:0,
		ColumnIntervalMs:16, MinFrequency:40, MaxFrequency:20000,
		MinDb:-84, MaxDb:0, Gain:1, Scale:'log', Palette:'inferno',
		Color:COLOR.white, BackgroundColor:COLOR.black
	}, overrides || {});
}

function vectorscope(overrides) {
	return Object.assign({
		DurationMs:40, Points:1024, LeftChannel:0, RightChannel:1,
		Color:COLOR.cyan, Mode:'points', Scale:1, AspectScale:true,
		PointSize:1.5, LineWidth:1, GlowStrength:0.25, GlowRadius:3,
		PersistenceMs:300
	}, overrides || {});
}

var SPECTRUM_PRESETS = [
	preset('平滑', spectrum()),
	preset('细节', spectrum({
		FftSize:16384, Bands:192, Gap:0, SegmentSize:5, SegmentGap:2,
		ColorMode:'discrete', MinFrequency:25, MaxFrequency:22000,
		MinDb:-96, ReleaseMs:170, PeakHoldMs:320, PeakGravity:2,
		Ranges:SPEC_RANGES_B, PeakSize:2
	})),
	preset('柱条', spectrum({
		FftSize:2048, Bands:80, BarWidth:5, Gap:2,
		SegmentSize:7, SegmentGap:3, ColorMode:'discrete',
		MinDb:-72, AttackMs:8, ReleaseMs:80, Gain:1.15,
		Ranges:SPEC_RANGES_A, ShowPeak:false
	})),
	preset('渐变', spectrum({
		FftSize:4096, Bands:112, BarWidth:0, Gap:1,
		SegmentSize:5, SegmentGap:2, ColorMode:'gradient',
		MinFrequency:35, MaxFrequency:20000, MinDb:-84,
		AttackMs:12, ReleaseMs:130, PeakHoldMs:220, PeakGravity:3,
		Ranges:SPEC_RANGES_B, PeakSize:2
	}))
];

var WAVEFORM_PRESETS = [
	preset('轨迹', waveform()),
	preset('包络', waveform({
		Points:512, DurationMs:500, Gain:1.25, LineWidth:2,
		GlowStrength:0.5, GlowRadius:7, Smoothing:0.4,
		Style:'envelope', Color:COLOR.purple
	})),
	preset('快速', waveform({
		Points:192, DurationMs:80, Gain:1.4, LineWidth:1.5,
		GlowStrength:0.15, GlowRadius:2, Smoothing:0.05,
		Style:'line', Color:COLOR.green
	})),
	preset('辉光', waveform({
		Points:384, DurationMs:220, Gain:1.35, LineWidth:1,
		GlowStrength:0.5, GlowRadius:4, Smoothing:0.25,
		Style:'line', Color:COLOR.blue
	}))
];

var PEAK_PRESETS = [
	preset('平滑', peak()),
	preset('渐变', peak({
		MinDb:-66, ReleaseMs:180, PeakHoldMs:600, PeakGravity:2.5,
		Ranges:METER_RANGES_B, SegmentSize:6, SegmentGap:2,
		ColorMode:'gradient', PeakSize:2, ShowClip:true,
		ClipWidth:4, ClipHoldMs:1200
	})),
	preset('离散', peak({
		MinDb:-72, ReleaseMs:220, PeakHoldMs:750, PeakGravity:2,
		Ranges:METER_RANGES_B, SegmentSize:5, SegmentGap:2,
		ColorMode:'discrete', PeakSize:3, ShowClip:true,
		ClipWidth:5, ClipHoldMs:1500
	})),
	preset('快速', peak({
		MinDb:-48, ReleaseMs:70, PeakHoldMs:100, PeakGravity:6,
		SegmentSize:3, SegmentGap:1, ColorMode:'discrete',
		PeakSize:1, ShowClip:true, ClipWidth:3, ClipHoldMs:400
	}))
];

var VU_PRESETS = [
	preset('经典', vu()),
	preset('渐变', vu({
		ReferenceDbfs:-18, MinVu:-24, MaxVu:3,
		AttackMs:260, ReleaseMs:320, PeakHoldMs:250, PeakGravity:3,
		Ranges:VU_RANGES_B, SegmentSize:6, SegmentGap:2,
		ColorMode:'gradient', PeakSize:2, ShowPeak:true
	})),
	preset('宽幅', vu({
		ReferenceDbfs:-20, MinVu:-40, MaxVu:6,
		AttackMs:500, ReleaseMs:550, PeakHoldMs:500, PeakGravity:1.5,
		Ranges:VU_RANGES_B,
		SegmentSize:8, SegmentGap:0, ColorMode:'gradient',
		PeakSize:3, ShowPeak:true
	})),
	preset('离散', vu({
		ReferenceDbfs:-18, MinVu:-24, MaxVu:3,
		AttackMs:180, ReleaseMs:220, PeakHoldMs:100, PeakGravity:5,
		SegmentSize:5, SegmentGap:2, ColorMode:'discrete',
		PeakSize:2, ShowPeak:true
	}))
];

var SPECTROGRAM_PRESETS = [
	preset('滚动', spectrogram()),
	preset('静止', spectrogram({
		Style:'stationary', FftSize:8192, ColumnIntervalMs:32,
		MinFrequency:30, MaxFrequency:18000, MinDb:-96,
		Gain:1.15, Scale:'linear', Palette:'grayscale', Color:COLOR.cyan
	})),
	preset('快速', spectrogram({
		Style:'scrolling', FftSize:2048, ColumnIntervalMs:8,
		MinFrequency:60, MaxFrequency:16000, MinDb:-72,
		Gain:1.2, Scale:'log', Palette:'inferno'
	}))
];

var VECTORSCOPE_PRESETS = [
	preset('点', vectorscope()),
	preset('线', vectorscope({
		DurationMs:80, Points:2048, Mode:'lines', Scale:1.15, LineWidth:1.5,
		GlowStrength:0.55, GlowRadius:7, PersistenceMs:700,
		Color:COLOR.purple
	})),
	preset('宽幅', vectorscope({
		DurationMs:160, Points:4096, Mode:'points', Scale:1.4,
		AspectScale:false, PointSize:2.25, GlowStrength:0.5,
		GlowRadius:7, PersistenceMs:1100, Color:COLOR.orange
	}))
];

var STYLE_GROUPS = [
	{label:'频谱',   source:1, kind:'single', presets:SPECTRUM_PRESETS},
	{label:'波形',   source:0, kind:'single', presets:WAVEFORM_PRESETS},
	{label:'峰值表', source:2, kind:'stereo', presets:PEAK_PRESETS},
	{label:'VU表',   source:3, kind:'stereo', presets:VU_PRESETS},
	{label:'频谱图', source:4, kind:'single', presets:SPECTROGRAM_PRESETS},
	{label:'矢量示波器', source:5, kind:'single', presets:VECTORSCOPE_PRESETS}
];

var STYLES = [];
(function flattenStyles() {
	for (var gi = 0; gi < STYLE_GROUPS.length; gi++) {
		var g = STYLE_GROUPS[gi];
		for (var pi = 0; pi < g.presets.length; pi++) {
			STYLES.push({
				group: g.label,
				name: g.presets[pi].name,
				source: g.source,
				kind: g.kind,
				values: g.presets[pi].values
			});
		}
	}
})();


var SPEC_H_PATH = fb.ProfilePath + 'Eole\\eole-settings\\lyrics_spec_h.cfg';
var SPEC_H_DEFAULT = 76;
var SPEC_H_MIN = 40;
var SPEC_H_MAX = 240;
var SPEC_H_STEP = 8;

function readSpecH() {
	try {
		var t = String(utils.ReadTextFile(SPEC_H_PATH) || '').replace(/^\uFEFF/, '').replace(/\s+/g, '');
		var v = parseInt(t, 10);
		if (isFinite(v) && v >= SPEC_H_MIN && v <= SPEC_H_MAX) return v;
	} catch (e) { /* 静默忽略 */ }
	return SPEC_H_DEFAULT;
}

function writeSpecH(h) {
	try { utils.WriteTextFile(SPEC_H_PATH, String(h), true); } catch (e) { /* 静默忽略 */ }
}

function bumpSpecH(delta) {
	var h = readSpecH();
	h = Math.max(SPEC_H_MIN, Math.min(SPEC_H_MAX, h + delta));
	writeSpecH(h);
	try { window.NotifyOthers('lyrics_spec_h', h); } catch (e) { /* 静默忽略 */ }
	try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
	return h;
}


var g_vis = {source: -1, single: null, stereo: [null, null]};

function applyVisProps(obj, values) {
	for (var k in values) {
		try { obj[k] = values[k]; } catch (e) { /* 静默忽略 */ }
	}
}

function releaseVis() {
	g_vis.single = null;
	g_vis.stereo = [null, null];
	g_vis.source = -1;
}

function applyStyle(idx) {
	var st = STYLES[idx];
	if (!st) return;
	try {
		if (g_vis.source !== st.source) {
			releaseVis();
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
				applyVisProps(v, st.values);
				try { v.Channel = ch; } catch (eCh) { /* 静默忽略 */ }
			}
		} else if (g_vis.single) {
			applyVisProps(g_vis.single, st.values);
		}
	} catch (eCreate) {
		eoleLog('[LyricsSpec] applyStyle failed: ' + eCreate);
	}
}

var g_styleIdx = 0;
try { g_styleIdx = Number(window.GetProperty('可视化样式', 0)); } catch (eP) { g_styleIdx = 0; }
if (!(g_styleIdx >= 0 && g_styleIdx < STYLES.length)) g_styleIdx = 0;


var ENG_VALS = [8, 16, 32];
var FPS_VALS = [30, 60, 120];
var BE_VALS = [{ v: 0, t: 'GDI' }, { v: 1, t: 'D2D' }];

var g_engineInterval = 16;
try {
	var ev = Number(window.GetProperty('可视化·引擎间隔', 0));
	if (ev === 8 || ev === 16 || ev === 32) g_engineInterval = ev;
} catch (eE) { /* 静默忽略 */ }

var g_paintFps = 30;
try {
	var fv = Number(window.GetProperty('可视化·绘制帧率', 0));
	if (fv === 30 || fv === 60 || fv === 120) g_paintFps = fv;
} catch (eF) { /* 静默忽略 */ }

var g_drawMode = 1;
try {
	var dv = Number(window.GetProperty('可视化·渲染后端', -1));
	if (dv === 0 || dv === 1) g_drawMode = dv;
} catch (eD) { /* 静默忽略 */ }

var paintTimer = null;
var g_backendSwitching = false;

function applyEngineInterval(v) {
	if (v !== 8 && v !== 16 && v !== 32) return;
	g_engineInterval = v;
	try { vis.UpdateIntervalMs = v; } catch (e) { /* 静默忽略 */ }
	try { window.SetProperty('可视化·引擎间隔', v); } catch (eP) { /* 静默忽略 */ }
}

function applyPaintRate(fps) {
	if (fps !== 30 && fps !== 60 && fps !== 120) return;
	g_paintFps = fps;
	if (paintTimer) { clearInterval(paintTimer); paintTimer = null; }
	paintTimer = setInterval(function () {
		try { window.Repaint(); } catch (e) { /* 静默忽略 */ }
	}, Math.round(1000 / fps));
	try { window.SetProperty('可视化·绘制帧率', fps); } catch (eP) { /* 静默忽略 */ }
}

function applyDrawMode(mode) {
	mode = (mode === 1) ? 1 : 0;
	if (mode === g_drawMode && window.DrawMode === mode) return;
	g_backendSwitching = true;
	try {
		releaseVis();
		window.DrawMode = mode;
		g_drawMode = (window.DrawMode === 1) ? 1 : 0;
		g_vis.source = -1;
		applyStyle(g_styleIdx);
	} catch (e) {
		eoleLog('[LyricsSpec] drawmode switch failed: ' + e);
	} finally {
		g_backendSwitching = false;
	}
	try { window.SetProperty('可视化·渲染后端', g_drawMode); } catch (eP) { /* 静默忽略 */ }
	try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
}


function lsDrawBottomFade(gr, w, h) {
	try {
		var fadeH = (colors && colors.fading_bottom_height) ? colors.fading_bottom_height : 39;
		if (fadeH > h) fadeH = h;
		var fadeTop = (colors && colors.grad_bottom_2 !== undefined) ? colors.grad_bottom_2 : 0x00000000;
		var fadeBottom = (colors && colors.grad_bottom_1 !== undefined) ? colors.grad_bottom_1
			: (properties.darklayout ? 0x46000000 : 0x0A000000);
		gr.FillGradRect(0, h - fadeH, w, fadeH, 90, fadeTop, fadeBottom, 1);
	} catch (eBand) { /* 静默忽略 */ }
}

function on_paint(gr) {
	var w = window.Width, h = window.Height;

	var fwOnSpec = false;
	try {
		fwOnSpec = (typeof fw_sharedOn === 'function') ? !!fw_sharedOn(true) : false;
		if (window.SupportPseudoTransparency !== fwOnSpec) window.SupportPseudoTransparency = fwOnSpec;
	} catch (ePT) { /* 静默忽略 */ }

	try {
		if (!fwOnSpec && w >= 8 && h >= 8) {
			var bgOwn = (colors && colors.normal_bg !== undefined && colors.normal_bg !== null)
				? colors.normal_bg : 0xff1e1e1e;
			gr.FillSolidRect(0, 0, w, h, bgOwn);
		}
	} catch (eBG) { /* 静默忽略 */ }

	if (w <= 0 || h <= 0) return;

	if (g_backendSwitching) {
		lsDrawBottomFade(gr, w, h);
		return;
	}

	try {
		if (g_vis.source === 2 || g_vis.source === 3) {
			if (g_vis.stereo[0] && g_vis.stereo[1]) {
				var gap = 4;
				var firstH = Math.max(0, Math.floor((h - gap) * 0.5));
				var secondH = Math.max(0, h - gap - firstH);
				g_vis.stereo[0].Draw(gr, 0, 0, w, firstH);
				g_vis.stereo[1].Draw(gr, 0, firstH + gap, w, secondH);
			}
		} else if (g_vis.single) {
			g_vis.single.Draw(gr, 0, 0, w, h);
		}
	} catch (eDraw) { /* 静默忽略 */ }

	lsDrawBottomFade(gr, w, h);
}

function on_size() {
	try { window.Repaint(); } catch (e) { /* 静默忽略 */ }
}

function on_colours_changed() {
	lsRefreshColors();
	try { window.Repaint(); } catch (e) { /* 静默忽略 */ }
}

function darkApply(area, val) {
	if (area === 'wall') {
		properties.darklayout = val;
		properties.stick2darklayout = false;
		try { window.SetProperty("显示·深色布局", val); } catch (eW1) { /* 静默忽略 */ }
		try { lsRefreshColors(); } catch (eW2) { /* 静默忽略 */ }
		try { window.Repaint(); } catch (eW3) { /* 静默忽略 */ }
		return;
	}
	if (!(area === 'bio' || area === 'visualization' || area === 'all')) return;
	properties.darklayout = val;
	properties.stick2darklayout = false;
	try { window.SetProperty("显示·深色布局", val); } catch (eD1) { /* 静默忽略 */ }
	try { lsRefreshColors(); } catch (eD2) { /* 静默忽略 */ }
	try { window.Repaint(); } catch (eD3) { /* 静默忽略 */ }
}

function on_notify_data(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	try {
		if (name === 'fullscreenWallpaper') {
			var fwV = (info === true || Number(info) === 1) ? true : false;
			try { fw_setOn(fwV); } catch (eF1) { /* 静默忽略 */ }
			try { window.SupportPseudoTransparency = fwV; } catch (eF2) { /* 静默忽略 */ }
			try { lsRefreshColors(); } catch (eF3) { /* 静默忽略 */ }
			try { window.Repaint(); } catch (eF4) { /* 静默忽略 */ }
			return;
		}
		if (name === 'fullscreenWallpaperRepaint') {
			try { window.Repaint(); } catch (eF5) { /* 静默忽略 */ }
			return;
		}
	} catch (eN) { /* 静默忽略 */ }
}


var MF_STRING_V = (typeof MF_STRING !== 'undefined') ? MF_STRING : 0x00000000;
var MF_GRAYED_V = (typeof MF_GRAYED !== 'undefined') ? MF_GRAYED : 0x00000001;

function on_mouse_rbtn_up(x, y) {
	var shiftHeld = false;
	try { shiftHeld = !!utils.IsKeyPressed(0x10); } catch (eK) { /* 静默忽略 */ }

	var m = window.CreatePopupMenu();

	if (shiftHeld) {
		m.AppendMenuItem(MF_GRAYED_V, 9000, '可视化样式（点击切换）');
		var sFlat = 0;
		for (var sGi = 0; sGi < STYLE_GROUPS.length; sGi++) {
			var sGrp = STYLE_GROUPS[sGi];
			if (sGi > 0) m.AppendMenuSeparator();
			m.AppendMenuItem(MF_GRAYED_V, 9001 + sGi, sGrp.label);
			for (var sPi = 0; sPi < sGrp.presets.length; sPi++) {
				var sId = 1001 + sFlat;
				m.AppendMenuItem(MF_STRING_V, sId, sGrp.presets[sPi].name);
				if (g_styleIdx === sFlat) m.CheckMenuItem(sId, true);
				sFlat++;
			}
		}
	} else {
		var styleMenu = window.CreatePopupMenu();
		var flatIdx = 0;
		for (var gi = 0; gi < STYLE_GROUPS.length; gi++) {
			var grp = STYLE_GROUPS[gi];
			var groupMenu = window.CreatePopupMenu();
			for (var pi = 0; pi < grp.presets.length; pi++) {
				var gid = 1001 + flatIdx;
				groupMenu.AppendMenuItem(MF_STRING_V, gid, grp.presets[pi].name);
				if (g_styleIdx === flatIdx) groupMenu.CheckMenuItem(gid, true);
				flatIdx++;
			}
			groupMenu.AppendTo(styleMenu, MF_STRING_V, grp.label);
		}
		styleMenu.AppendTo(m, MF_STRING_V, '可视化样式');

		m.AppendMenuSeparator();

		var engMenu = window.CreatePopupMenu();
		for (var e = 0; e < ENG_VALS.length; e++) {
			var eid = 3001 + e;
			engMenu.AppendMenuItem(MF_STRING_V, eid, String(ENG_VALS[e]) + ' ms');
			if (g_engineInterval === ENG_VALS[e]) engMenu.CheckMenuItem(eid, true);
		}
		engMenu.AppendTo(m, MF_STRING_V, '引擎间隔');

		var fpsMenu = window.CreatePopupMenu();
		for (var f = 0; f < FPS_VALS.length; f++) {
			var fid = 3101 + f;
			fpsMenu.AppendMenuItem(MF_STRING_V, fid, String(FPS_VALS[f]) + ' fps');
			if (g_paintFps === FPS_VALS[f]) fpsMenu.CheckMenuItem(fid, true);
		}
		fpsMenu.AppendTo(m, MF_STRING_V, '绘制帧率');

		var beMenu = window.CreatePopupMenu();
		for (var b = 0; b < BE_VALS.length; b++) {
			var bid = 3201 + b;
			beMenu.AppendMenuItem(MF_STRING_V, bid, BE_VALS[b].t);
			if (g_drawMode === BE_VALS[b].v) beMenu.CheckMenuItem(bid, true);
		}
		beMenu.AppendTo(m, MF_STRING_V, '渲染后端');

		m.AppendMenuSeparator();
		var curH = readSpecH();
		m.AppendMenuItem(MF_STRING_V, 2001, '加高面板（当前 ' + curH + ' px）');
		m.AppendMenuItem(MF_STRING_V, 2002, '降低面板（当前 ' + curH + ' px）');
	}

	var cmd = m.TrackPopupMenu(x, y);

	if (cmd >= 1001 && cmd <= 1001 + STYLES.length - 1) {
		g_styleIdx = cmd - 1001;
		try { window.SetProperty('可视化样式', g_styleIdx); } catch (eP) { /* 静默忽略 */ }
		applyStyle(g_styleIdx);
		try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
	} else if (cmd >= 3001 && cmd <= 3003) {
		applyEngineInterval(ENG_VALS[cmd - 3001]);
	} else if (cmd >= 3101 && cmd <= 3103) {
		applyPaintRate(FPS_VALS[cmd - 3101]);
	} else if (cmd >= 3201 && cmd <= 3202) {
		applyDrawMode(BE_VALS[cmd - 3201].v);
	} else if (cmd === 2001) {
		bumpSpecH(SPEC_H_STEP);
	} else if (cmd === 2002) {
		bumpSpecH(-SPEC_H_STEP);
	}
	return true;
}


var g_prevEngineInterval = 16;
try { g_prevEngineInterval = vis.UpdateIntervalMs; } catch (eInt) { /* 静默忽略 */ }

lsRefreshColors();

try {
	if (g_drawMode !== (window.DrawMode === 1 ? 1 : 0)) window.DrawMode = g_drawMode;
} catch (eDM) { /* 静默忽略 */ }
try { vis.UpdateIntervalMs = g_engineInterval; } catch (eSetInt) { /* 静默忽略 */ }
applyStyle(g_styleIdx);
applyPaintRate(g_paintFps);

function on_script_unload() {
	if (paintTimer) { clearInterval(paintTimer); paintTimer = null; }
	try { vis.UpdateIntervalMs = g_prevEngineInterval; } catch (e) { /* 静默忽略 */ }
	releaseVis();
}
