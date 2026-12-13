window.DrawMode = 1;

var md_titles = {};

function md_pad(v) {
    var n = parseInt(v);
    if (!isFinite(n) || n < 0) n = 0;
    var s = String(n);
    while (s.length < 4) s = '0' + s;
    return s;
}

function md_active() {
    if (typeof main_panel_state === 'undefined') return true;
    var m = 4;
    try { m = parseInt(main_panel_state.value); } catch (e) { m = 4; }
    return m === 4;
}

function md_ready() {
    return typeof selectPreset === 'function' &&
        typeof presets !== 'undefined' && presets.length > 0;
}

function md_title(id) {
    if (md_titles[id] !== undefined) return md_titles[id];
    var t = '';
    try {
        var txt = String(utils.ReadTextFile(presetDir + id + '.js') || '');
        var m = /MilkDrop\s*\d{4}\s*[\u2014\u2013-]\s*([^\r\n]+)/.exec(txt.slice(0, 400));
        if (m) t = m[1].replace(/[.。]\s*$/, '');
    } catch (e) { t = ''; }
    md_titles[id] = t;
    return t;
}

function md_indexOf(id) {
    try {
        for (var i = 0; i < presets.length; ++i) {
            if (presets[i].id === id) return i;
        }
    } catch (e) { /* 静默忽略 */ }
    return -1;
}

function md_selectedId() {
    try {
        return (presets && presets[currentIndex]) ? presets[currentIndex].id : '';
    } catch (e) { return ''; }
}

function md_applyVis(id) {
    if (!md_ready()) return;
    if (id === undefined || id === null || isNaN(id)) id = parseInt(milkdropvis_state.value);
    var idx = md_indexOf(md_pad(id));
    if (idx >= 0 && idx !== currentIndex) {
        selectPreset(idx);
    } else if (idx < 0) {
        var cur = md_indexOf(md_selectedId());
        if (cur >= 0) { try { milkdropvis_state.setValue(parseInt(md_selectedId())); } catch (e) { /* 静默忽略 */ } }
    }
}

function md_applyFps(i) {
    if (!md_ready()) return;
    if (i === undefined || i === null || isNaN(i)) i = parseInt(milkdropfps_state.value);
    if (!(i >= 0 && i < FPS_OPTIONS.length)) i = 1;
    if (FPS_OPTIONS[i] !== fps) selectFps(FPS_OPTIONS[i]);
}

function md_setRunning(on) {
    if (typeof startRepaintTimer !== 'function') return;
    if (on) {
        startRepaintTimer();
        restartAutoSwitchTimer();
    } else {
        if (repaintTimer !== null && repaintTimer !== undefined) {
            clearInterval(repaintTimer);
            repaintTimer = null;
        }
        if (autoSwitchTimer !== null && autoSwitchTimer !== undefined) {
            clearInterval(autoSwitchTimer);
            autoSwitchTimer = null;
        }
    }
}

var md_sidebarHidden = false;
var md_layoutOrig = null, md_drawSidebarOrig = null;
try { md_sidebarHidden = !!window.GetProperty('Eole.MilkDrop.HideSidebar', true); } catch (eP0) { /* 静默忽略 */ }

function md_layoutNoSidebar() {
    var r = md_layoutOrig();
    r.sidebar = -1;
    r.viewX = 0;
    r.viewWidth = Math.max(0, window.Width);
    r.listX = 0;
    r.listWidth = 0;
    r.listHeight = 0;
    r.trackX = 0;
    r.trackWidth = 0;
    return r;
}

function md_sidebarNone(gr, r) { }

function md_applySidebar() {
    if (typeof layout !== 'function' || typeof drawSidebar !== 'function') return;
    if (!md_layoutOrig) { md_layoutOrig = layout; md_drawSidebarOrig = drawSidebar; }
    try {
        layout = md_sidebarHidden ? md_layoutNoSidebar : md_layoutOrig;
        drawSidebar = md_sidebarHidden ? md_sidebarNone : md_drawSidebarOrig;
    } catch (eA) {
        try { eoleLog('[MilkDrop] 侧栏开关接管失败：' + eA); } catch (eL) { /* 静默忽略 */ }
    }
}

function md_toggleSidebar() {
    md_sidebarHidden = !md_sidebarHidden;
    try { window.SetProperty('Eole.MilkDrop.HideSidebar', md_sidebarHidden); } catch (eS) { /* 静默忽略 */ }
    md_applySidebar();
    try { window.Repaint(); } catch (eR) { /* 静默忽略 */ }
}

var md_fullscreen = false;

function md_setFullscreen(on) {
    md_fullscreen = !!on;
    try { window.NotifyOthers('milkdrop_fullscreen', md_fullscreen); } catch (eN) { /* 静默忽略 */ }
}

function md_playlistVisible() {
    try { return !!playlistVisible; } catch (eV) { return false; }
}

var md_listClosed = false;
var md_showPlaylistOrig = null;

function md_applyPlaylistLock() {
    if (typeof showActivePlaylist !== 'function') return;
    if (!md_showPlaylistOrig) md_showPlaylistOrig = showActivePlaylist;
    try {
        showActivePlaylist = function () {
            if (md_listClosed) return;
            return md_showPlaylistOrig();
        };
    } catch (eL) {
        try { eoleLog('[MilkDrop] 浮层列表开关接管失败：' + eL); } catch (eL2) { /* 静默忽略 */ }
    }
}

function md_togglePlaylistOverlay() {
    if (md_playlistVisible()) {
        md_listClosed = true;
        try { injectPlaylistOverlay(); } catch (eC) { /* 静默忽略 */ }
    } else {
        md_listClosed = false;
        try { showActivePlaylist(); } catch (eO) { /* 静默忽略 */ }
    }
}

function on_notify_data(name, info) {
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		try { window.Repaint(); } catch (eSyncRp) { /* 静默忽略 */ }
	}
    if (name === 'milkdropvis_state') { md_applyVis(parseInt(info)); return; }
    if (name === 'milkdropfps_state') { md_applyFps(parseInt(info)); return; }
    if (name === 'main_panel_state') {
        md_setRunning(parseInt(info) === 4);
        try { window.Repaint(); } catch (e) { /* 静默忽略 */ }
    }
    if (name === 'eole_layout') { md_fullscreen = false; }
}

function on_mouse_rbtn_up(x, y) {
    var m = window.CreatePopupMenu();
    var i, curIdx = -1, n = 0;

    if (md_ready()) {
        n = presets.length;
        var list = window.CreatePopupMenu();
        for (i = 0; i < n; ++i) {
            var t = md_title(presets[i].id);
            list.AppendMenuItem(MF_STRING, 1000 + i, presets[i].id + (t ? '   ' + t : ''));
            if (presets[i].id === md_selectedId()) curIdx = i;
        }
        if (curIdx >= 0) { try { list.CheckMenuRadioItem(1000, 1000 + n - 1, 1000 + curIdx); } catch (eC) { /* 静默忽略 */ } }

        var fpsM = window.CreatePopupMenu();
        for (i = 0; i < FPS_OPTIONS.length; ++i) fpsM.AppendMenuItem(MF_STRING, 2000 + i, FPS_OPTIONS[i] + ' 帧');
        try { fpsM.CheckMenuRadioItem(2000, 2000 + FPS_OPTIONS.length - 1, 2000 + FPS_OPTIONS.indexOf(fps)); } catch (eF) { /* 静默忽略 */ }

        m.AppendMenuItem(MF_STRING, 3001, autoSwitchEnabled ? '关闭自动切换' : '自动切换（16 秒）');
        m.AppendMenuItem(MF_STRING, 3002, randomPresetOrder ? '按顺序播放预设' : '随机顺序');
        m.AppendMenuItem(MF_STRING, 3003, '自动隐藏浮层列表');
        m.AppendMenuItem(MF_STRING, 3008, md_playlistVisible() ? '关闭浮层列表' : '打开浮层列表');
        m.AppendMenuItem(MF_STRING, 3006, md_sidebarHidden ? '显示左侧设置面板' : '隐藏左侧设置面板');
        m.AppendMenuItem(MF_STRING, 3007, md_fullscreen ? '退出全屏' : '全屏');
        m.AppendMenuItem(MF_STRING, 3004, '重新编译当前预设');
        m.AppendMenuItem(MF_STRING, 3005, '回到媒体库模式');
        fpsM.AppendTo(m, MF_STRING, '帧率');
        list.AppendTo(m, MF_STRING, '预设');
    } else {
        m.AppendMenuItem(MF_GRAYED, 0, 'MilkDrop样例未加载或目录为空');
        try { m.AppendMenuItem(MF_GRAYED, 0, typeof presetDir !== 'undefined' ? presetDir : ''); } catch (eP) { /* 静默忽略 */ }
        m.AppendMenuItem(MF_STRING, 3007, md_fullscreen ? '退出全屏' : '全屏');
    }

    var idx = m.TrackPopupMenu(x, y);
    if (!idx) return true;

    if (idx >= 1000 && idx < 1000 + n) {
        selectPreset(idx - 1000);
        try { milkdropvis_state.setValue(parseInt(presets[idx - 1000].id)); } catch (eV) { /* 静默忽略 */ }
        return true;
    }
    if (idx >= 2000 && idx < 2000 + FPS_OPTIONS.length) {
        selectFps(FPS_OPTIONS[idx - 2000]);
        try { milkdropfps_state.setValue(idx - 2000); } catch (eS) { /* 静默忽略 */ }
        return true;
    }
    if (idx === 3001) { toggleAutoSwitch(); return true; }
    if (idx === 3002) { togglePresetOrder(); return true; }
    if (idx === 3003) { toggleAutoHidePlaylist(); return true; }
    if (idx === 3006) { md_toggleSidebar(); return true; }
    if (idx === 3007) { md_setFullscreen(!md_fullscreen); return true; }
    if (idx === 3008) { md_togglePlaylistOverlay(); return true; }
    if (idx === 3004) { activate(); return true; }
    if (idx === 3005) { try { main_panel_state.setValue(0); } catch (eM) { /* 静默忽略 */ } return true; }
    return true;
}

function md_startup() {
    try { md_applyVis(); } catch (eSV) { /* 静默忽略 */ }
    try { md_applyFps(); } catch (eSF) { /* 静默忽略 */ }
    try { md_applySidebar(); } catch (eSS) { /* 静默忽略 */ }    
    try { md_applyPlaylistLock(); } catch (eSP) { /* 静默忽略 */ }    
    try { if (!md_active()) md_setRunning(false); } catch (eSR) { /* 静默忽略 */ }
}

function on_load() {
    md_startup();
}

(function md_boot() {
    try { window.SupportPseudoTransparency = false; } catch (eP) { /* 静默忽略 */ }
    window.SetTimeout(function () { try { md_startup(); } catch (e0) { /* 静默忽略 */ } }, 0);
    window.SetTimeout(function () { try { md_startup(); } catch (e1) { /* 静默忽略 */ } }, 250);
    window.SetTimeout(function () { try { md_startup(); } catch (e2) { /* 静默忽略 */ } }, 900);
})();
