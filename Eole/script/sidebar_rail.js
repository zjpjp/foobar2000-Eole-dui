﻿window.DrawMode = 0;

if (typeof GetGrey === 'undefined') {
    try { include(fb.ProfilePath + 'Eole\\script\\theme_common.js'); } catch (e0) {   }
}
if (typeof panelSetting === 'undefined') {
    try { include(fb.ProfilePath + 'Eole\\script\\pss_switch.js'); } catch (e1) {   }
}

try {
    window.DefineScript('Sidebar', {
        author: 'Eole contributors / local adaptation',
        version: (typeof globalProperties !== 'undefined' && globalProperties.theme_version) ? globalProperties.theme_version : '',
        features: { drag_n_drop: false }
    });
} catch (eDefine) {   }

var properties = {
    darklayout: window.GetProperty("显示·深色布局", false),
    stick2darklayout: false,
    panelFontAdjustement: 0
};

var ww = 0, wh = 0;

var RAIL_HEADER_GLYPH_EXPANDED = '\uE8A0';
var RAIL_HEADER_GLYPH_COLLAPSED = '\uE89F';

var RAIL_ITEMS = [
    { mode: 0, label: '本地音乐', glyph: '\uE8F1' },
    { mode: 1, label: '播放列表', glyph: '\uE90B' },
    { mode: 2, label: '简介歌词', glyph: '\uE779' },
    { mode: 3, label: '洛雪音源', glyph: '\uE8D6' },
    { mode: 4, label: '可视效果',   glyph: '\uE9D9' },
    { mode: 5, label: '视频面板',     glyph: '\uE786' },
    { mode: 6, label: '主题设置', glyph: '\uE713' }
];

var g_rail = {
    hover: -1,
    hoverHeader: false,
    scroll: 0,
    scrollMax: 0,
    rowH: 44,
    gap: 2,
    iconH: 23,
    iconBox: 24,
    scale: 1,
    labelW: 0,
    labelSig: '',
    expandedW: 110,
    mdOk: -1,
    mpvOk: -1,
    items: []
};

var RAIL_INDICATOR_MS = 180;
var g_rail_indicator = {
    mode: undefined,
    idx: -1,
    curY: 0,
    fromY: 0,
    toY: 0,
    start: 0,
    side: 0,
    animating: false,
    timer: 0
};

function railStopIndicatorTimer() {
    var ind = g_rail_indicator;
    if (ind.timer) {
        try { window.ClearInterval(ind.timer); } catch (eIT) {   }
        ind.timer = 0;
    }
    ind.animating = false;
}

function railIndicatorReset() {
    railStopIndicatorTimer();
    var ind = g_rail_indicator;
    ind.mode = undefined;
    ind.idx = -1;
    ind.curY = 0;
    ind.fromY = 0;
    ind.toY = 0;
    ind.side = 0;
}

function railIndicatorStart(fromY, toY) {
    railStopIndicatorTimer();
    var ind = g_rail_indicator;
    ind.fromY = fromY;
    ind.toY = toY;
    ind.curY = fromY;
    ind.start = (new Date()).getTime();
    ind.animating = true;
    ind.timer = setInterval(function () {
        var elapsed = (new Date()).getTime() - ind.start;
        var t = elapsed / RAIL_INDICATOR_MS;
        if (t >= 1) {
            ind.curY = ind.toY;
            railStopIndicatorTimer();
        } else {
            var p = 1 - Math.pow(1 - t, 3);
            ind.curY = ind.fromY + (ind.toY - ind.fromY) * p;
        }
        try { window.Repaint(); } catch (eIR) {   }
    }, 16);
}

var g_cursor = new oCursor();
var g_tooltip = new oTooltip('rail');

function railVisibleItems() {
    var list = [];
    for (var i = 0; i < RAIL_ITEMS.length; ++i) {
        var it = RAIL_ITEMS[i];
        list.push(it);
    }
    return list;
}

var g_rail_glyphOk = true;
try { g_rail_glyphOk = !!utils.CheckFont('Segoe Fluent Icons'); } catch (eGlyph) { g_rail_glyphOk = true; }

function railIconFontSize() {
    try {
        if (typeof g_font !== 'undefined' && g_font.plus1 && g_font.plus1.Size > 0)
            return g_font.plus1.Size + eolePx(5);
    } catch (eSize) {   }
    return eoleGlyphPx(20);
}

function railEnsureIconFont() {
    if (!g_rail_glyphOk) return null;
    return buttonGlyphFont(railIconFontSize());
}

function railIconHeight() {
    var f = railEnsureIconFont(), h = 0;
    try { h = f ? Number(f.Height) : 0; } catch (eIH) { h = 0; }
    if (!(h > 0)) h = Math.round(railIconFontSize() * 1.2);
    return h;
}

function get_colors() {
    get_colors_global();
    colors.rail_accent = RGB(0, 130, 210);
    if (properties.darklayout || properties.stick2darklayout) {
        colors.rail_hover = GetGrey(255, 42);
        colors.rail_active = GetGrey(255, 26);
        colors.rail_scroll = GetGrey(255, 55);
        colors.rail_circle_hover = GetGrey(255, 50);
        colors.rail_circle_active = GetGrey(255, 80);
        fw_bottomFadeApplyColors(colors, true);
    } else {
        colors.rail_hover = GetGrey(0, 22);
        colors.rail_active = GetGrey(0, 12);
        colors.rail_scroll = GetGrey(0, 110);
        colors.rail_circle_hover = GetGrey(0, 27);
        colors.rail_circle_active = GetGrey(0, 45);
        fw_bottomFadeApplyColors(colors, false);
    }
    colors.rail_txt = colors.normal_txt;
    colors.rail_txt_dim = colors.faded_txt;
}

function railDrawGlyphCentered(gr, text, font, col, x, y, w, h) {
    var th = 0;
    try { th = Number(gr.CalcTextHeight(text, font)) || 0; } catch (eRGC0) { th = 0; }
    if (!(th > 0)) {
        gr.DrawText(text, font, col, x, y, w, h, DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
        return;
    }
    var dy = 2;
    try { dy = Math.max(1, Math.round(Number(font.Size) * 0.1)); } catch (eRGC1) { dy = 2; }
    gr.DrawText(text, font, col, x, y + (h - th) / 2 + dy, w, th, DT_CENTER | DT_TOP | DT_SINGLELINE | DT_NOPREFIX);
}

function railDrawTextUnderline(gr, tx, text, font, r) {
    if (!font) return;
    var tw = 0;
    try { tw = Number(gr.CalcTextWidth(text, font)) || 0; } catch (eUW) { tw = 0; }
    if (!(tw > 0)) return;
    var maxW = Math.max(1, r.x + r.w - tx - 8);
    if (tw > maxW) tw = maxW;
    var th = 0;
    try { th = Number(gr.CalcTextHeight(text, font)) || 0; } catch (eUH) { th = 0; }
    if (!(th > 0)) { try { th = Number(font.Height) || 0; } catch (eUH2) { th = 0; } }
    if (!(th > 0)) th = Math.round((g_rail.iconH || 20) * 0.8);
    var lh = Math.max(2, Math.round(2 * (g_rail.scale || 1)));
    var ly = r.y + Math.round((r.h + th) / 2) + 2;
    if (ly + lh > r.y + r.h) ly = r.y + r.h - lh;
    gr.FillSolidRect(tx, ly, tw, lh, colors.rail_accent);
}

function railScale() {
    try {
        if (typeof g_fsize === 'number' && g_fsize > 0) return g_fsize / 12;
    } catch (eRS) {   }
    var s = railIconFontSize() / 18;
    return s > 0 ? s : 1;
}

function railExpandedWidth() {
    var base = eolePx((typeof RAIL_W_EXPANDED === 'number') ? RAIL_W_EXPANDED : 110);
    var scale = railScale();
    return Math.max(base, Math.round(base + (scale - 1) * 80));
}
function railSyncExpandedWidth(force) {
    var want = railExpandedWidth();
    if (!force && want === g_rail.expandedW) return;
    g_rail.expandedW = want;
    try { fw_notify('rail_expanded_w', want); } catch (eRW) {   }
}

function railRecalc() {
    g_rail.items = railVisibleItems();
    var n = g_rail.items.length;
    var scale = railScale();
    var iconH = railIconHeight();
    var iconBox = Math.max(eolePx(24), Math.round(iconH * 1.05));
    var gap = 0;
    var rowH = Math.max(eolePx(44), Math.round(44 * scale), iconH + 8);
    var fitRowH = Math.floor((wh - n * gap) / (n + 1));
    if (fitRowH >= iconH + 8) rowH = Math.min(rowH, fitRowH);
    g_rail.iconH = iconH;
    g_rail.iconBox = iconBox;
    g_rail.scale = scale;
    g_rail.gap = gap;
    g_rail.rowH = rowH;
    var total = (n + 1) * rowH + n * gap;
    g_rail.scrollMax = Math.max(0, total - wh);
    if (g_rail.scroll > g_rail.scrollMax) g_rail.scroll = g_rail.scrollMax;
    if (g_rail.scroll < 0) g_rail.scroll = 0;
    if (g_rail.scroll >= n) g_rail.hover = -1;
    railSyncExpandedWidth(false);
    railIndicatorReset();
}

function railCellSize() {
    var box = g_rail.iconBox || 24;
    var scale = g_rail.scale || railScale();
    var ideal = Math.max(eoleGlyphPx(32), 32, Math.round(32 * scale), box + 4);
    var maxW = Math.max(1, ww - 4);
    var maxH = Math.max(1, g_rail.rowH || 44);
    return Math.max(1, Math.min(ideal, maxW, maxH));
}

function railCollapsedRowX() {
    return Math.max(0, Math.round((ww - railCellSize()) / 2));
}

function railIconCellX() {
    if (!railExpanded()) return railCollapsedRowX();
    var c = railCellSize();
    return Math.max(0, Math.round((railIconColumnW() - c) / 2));
}

function railIconCellRect(i) {
    var c = railCellSize();
    return {
        x: railIconCellX(),
        y: (i + 1) * (g_rail.rowH + g_rail.gap) - g_rail.scroll + railCellOffsetY(),
        w: c, h: c
    };
}

function railHeaderIconCellRect() {
    var c = railCellSize();
    return { x: railIconCellX(), y: railCellOffsetY() - g_rail.scroll, w: c, h: c };
}

function railCellOffsetY() {
    return Math.max(0, Math.round((eoleGlyphPx(33) - railCellSize()) / 2));
}

function railItemOffsetY(rowH) {
    var c = railCellSize();
    return railCellOffsetY() + Math.round((c - (rowH || g_rail.rowH || 44)) / 2);
}

function railMeasureLabels(gr, font) {
    if (!font) { g_rail.labelW = 0; g_rail.labelSig = ''; return; }
    var sig = '';
    try { sig = String(font.Size || 0) + '|' + String(font.Name || ''); } catch (eLS) { sig = ''; }
    sig += '|' + g_rail.items.length;
    if (sig === g_rail.labelSig) return;
    var maxW = 0;
    try {
        for (var i = 0; i < g_rail.items.length; ++i) {
            maxW = Math.max(maxW, gr.CalcTextWidth(g_rail.items[i].label, font));
        }
        maxW = Math.max(maxW, gr.CalcTextWidth('折叠边栏', font));
    } catch (eLC) {   }
    g_rail.labelW = Math.max(0, Math.round(maxW));
    g_rail.labelSig = sig;
}

function railIconColumnW() {
    return eolePx(typeof RAIL_W_COLLAPSED === 'number' ? RAIL_W_COLLAPSED : 47);
}
function railContentX() {
    var iconBox = g_rail.iconBox || 24;
    return Math.max(0, Math.round((railIconColumnW() - iconBox) / 2));
}

function railIconX() {
    if (railExpanded()) return railContentX();
    var box = g_rail.iconBox || 24;
    var cell = railCellSize();
    return Math.max(0, Math.round((ww - cell) / 2 + (cell - box) / 2));
}

function railHeaderRect() {
    if (!railExpanded()) {
        var c = railCellSize();
        return { x: railCollapsedRowX(), y: railCellOffsetY() - g_rail.scroll, w: c, h: c };
    }
    return { x: 0, y: railCellOffsetY() - g_rail.scroll, w: Math.max(1, ww), h: railCellSize() };
}

function railItemRect(i) {
    if (!railExpanded()) {
        var c = railCellSize();
        return {
            x: railCollapsedRowX(),
            y: (i + 1) * (g_rail.rowH + g_rail.gap) - g_rail.scroll + railCellOffsetY(),
            w: c, h: c
        };
    }
    return {
        x: 0,
        y: (i + 1) * (g_rail.rowH + g_rail.gap) - g_rail.scroll + railItemOffsetY(g_rail.rowH),
        w: Math.max(1, ww), h: g_rail.rowH
    };
}

function railHeaderSlotRect() {
    var rowH = g_rail.rowH || 44;
    var slotH = rowH + (g_rail.gap || 0);
    var centerY = railCellOffsetY() - g_rail.scroll + railCellSize() / 2;
    return {
        x: 0,
        y: centerY - slotH / 2,
        w: Math.max(1, ww),
        h: slotH
    };
}

function railItemSlotRect(i) {
    var rowH = g_rail.rowH || 44;
    var slotH = rowH + (g_rail.gap || 0);
    var centerY = (i + 1) * (rowH + (g_rail.gap || 0)) - g_rail.scroll + railCellOffsetY() + railCellSize() / 2;
    return {
        x: 0,
        y: centerY - slotH / 2,
        w: Math.max(1, ww),
        h: slotH
    };
}

function railHeaderHit(x, y) {
    if (x < 0 || x >= ww || y < 0 || y >= wh) return false;
    var r = railHeaderSlotRect();
    if (y < r.y || y >= r.y + r.h) return false;
    return (x >= r.x && x < r.x + r.w);
}

function railExpanded() { return ww >= 100; }

function railItemAt(x, y) {
    if (x < 0 || x >= ww || y < 0 || y >= wh) return -1;
    for (var i = 0; i < g_rail.items.length; ++i) {
        var r = railItemSlotRect(i);
        if (y >= r.y && y < r.y + r.h &&
            (x >= r.x && x < r.x + r.w)) return i;
    }
    return -1;
}

function railSyncIndicator(activeIdx) {
    var ind = g_rail_indicator;
    if (activeIdx < 0) {
        railStopIndicatorTimer();
        ind.mode = undefined;
        ind.idx = -1;
        return;
    }
    var cell = railIconCellRect(activeIdx);
    var lineH = Math.max(2, Math.round(cell.h * 0.75));
    var targetY = cell.y + (cell.h - lineH) / 2;
    var side = lineH;
    var mode = g_rail.items[activeIdx] ? g_rail.items[activeIdx].mode : activeIdx;
    if (ind.mode === undefined || ind.idx < 0) {
        ind.mode = mode;
        ind.idx = activeIdx;
        ind.curY = targetY;
        ind.toY = targetY;
        ind.side = side;
        return;
    }
    if (mode !== ind.mode || activeIdx !== ind.idx) {
        var fromY = ind.curY;
        ind.mode = mode;
        ind.idx = activeIdx;
        ind.side = side;
        if (Math.abs(targetY - fromY) < 0.5) {
            railStopIndicatorTimer();
            ind.curY = targetY;
            ind.toY = targetY;
            return;
        }
        railIndicatorStart(fromY, targetY);
        return;
    }
    if (ind.animating) {
        if (Math.abs(ind.toY - targetY) > 0.01 || ind.side !== side) {
            railStopIndicatorTimer();
            ind.curY = targetY;
            ind.toY = targetY;
            ind.side = side;
        }
    } else {
        ind.curY = targetY;
        ind.toY = targetY;
        ind.side = side;
    }
}

function railDrawIndicator(gr) {
    var ind = g_rail_indicator;
    if (ind.idx < 0 || ind.side <= 0) return;
    var y = Math.round(ind.curY);
    var h = Math.max(1, Math.round(ind.side));
    if (y + h < 0 || y > wh) return;
    var w = 3;
    try {
        gr.SetSmoothingMode(2);
        gr.FillRoundRect(0, y, w, h, 1.5, 1.5, colors.rail_accent);
        gr.SetSmoothingMode(0);
    } catch (eRI) {
        try { gr.SetSmoothingMode(0); } catch (eRI0) {   }
        gr.FillSolidRect(0, y, w, h, colors.rail_accent);
    }
}

function railDrawItem(gr, i, iconFont, labelFont) {
    var item = g_rail.items[i];
    if (!item) return;
    var r = railItemRect(i);
    if (r.y + r.h < 0 || r.y > wh) return;

    var mode = (typeof main_panel_state !== 'undefined') ? Number(main_panel_state.value) : -1;
    var active = (mode === item.mode);
    var hover = (g_rail.hover === i);
    var iconBox = g_rail.iconBox || 24;
    var iconX = railIconX();
    var cellRect = railIconCellRect(i);

    var txt = active ? colors.rail_accent : colors.rail_txt;
    var drawX = cellRect.x;
    var drawW = cellRect.w;
    var drawY = cellRect.y;
    var drawH = cellRect.h;
    if (iconFont) {
        railDrawGlyphCentered(gr, item.glyph, iconFont, txt, drawX, drawY, drawW, drawH);
    }
    if (railExpanded() && labelFont) {
        var tx = iconX + iconBox + eolePx(10);
        var tw = Math.max(10, r.x + r.w - tx - 8);
        if (active || hover) railDrawTextUnderline(gr, tx, item.label, labelFont, r);
        gr.DrawText(item.label, labelFont, txt, tx, r.y, tw, r.h,
            DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS);
    }
}

function railDrawScrollbar(gr) {
    if (g_rail.scrollMax <= 0) return;
    var w = 4, x = ww - 6;
    var total = wh + g_rail.scrollMax;
    var thumbH = Math.max(24, Math.round(wh * wh / total));
    var thumbY = Math.round((wh - thumbH) * (g_rail.scroll / g_rail.scrollMax));
    gr.FillSolidRect(x, thumbY, w, thumbH, colors.rail_scroll);
}

function on_paint(gr, x, y, width, height, rects) {
    if (rects && rects.length === 0) return;
    try { window.SupportPseudoTransparency = true; } catch (ePT) {   }
    try { window.EraseOnRepaint = false; } catch (eER) {   }
    if (!ww || !wh || ww < 8 || wh < 8) return;

    gr.SetTextRenderingHint(globalProperties.TextRendering);

    var labelFont = (typeof g_font !== 'undefined' && g_font.normal) ? g_font.normal : null;
    var iconHNow = railIconHeight();
    var scaleNow = railScale();
    if (g_rail.iconH !== iconHNow || g_rail.scale !== scaleNow) railRecalc();
    railMeasureLabels(gr, labelFont);
    var iconFont = railEnsureIconFont();
    var activeIdx = -1;
    var activeMode = (typeof main_panel_state !== 'undefined') ? Number(main_panel_state.value) : -1;
    for (var ai = 0; ai < g_rail.items.length; ++ai) {
        if (g_rail.items[ai].mode === activeMode) { activeIdx = ai; break; }
    }
    var indicatorIdx = (g_rail.hover >= 0 && g_rail.hover < g_rail.items.length) ? g_rail.hover : activeIdx;
    railSyncIndicator(indicatorIdx);
    for (var i = 0; i < g_rail.items.length; ++i) railDrawItem(gr, i, iconFont, labelFont);
    railDrawHeader(gr, iconFont, labelFont);
    railDrawIndicator(gr);
    fw_bottomFadeDraw(gr, ww, wh, colors, 0);
    railDrawScrollbar(gr);
}

function railWarn(kind) {
    var msg = (kind === 'milkdrop')
        ? 'MilkDrop 入口不可用：这套布局里没有 caption 为 MilkDrop 的 JS 面板。'
        : '视频面板入口不可用：未安装 foo_ui_webview2 组件，或布局里没有 caption 为 video 的视频面板。';
    try { fb.ShowPopupMessage(msg, '折叠侧边栏'); } catch (eWarn) {   }
}

function railDrawHeader(gr, iconFont, labelFont) {
    var r = railHeaderRect();
    var iconX = railIconX();
    var iconBox = g_rail.iconBox || 24;
    var cellRect = railHeaderIconCellRect();
    var drawX = cellRect.x;
    var drawW = cellRect.w;
    var drawY = cellRect.y;
    var drawH = cellRect.h;
    if (iconFont) {
        var headerGlyph = railExpanded() ? RAIL_HEADER_GLYPH_EXPANDED : RAIL_HEADER_GLYPH_COLLAPSED;
        railDrawGlyphCentered(gr, headerGlyph, iconFont, colors.rail_txt, drawX, drawY, drawW, drawH);
    }
    if (railExpanded() && labelFont) {
        var tx = iconX + iconBox + eolePx(10);
        if (g_rail.hoverHeader) railDrawTextUnderline(gr, tx, '折叠边栏', labelFont, r);
        gr.DrawText('折叠边栏', labelFont, colors.rail_txt, tx, r.y, Math.max(10, ww - tx - 8), r.h,
            DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX | DT_END_ELLIPSIS);
    }
}

function railToggleCollapse() {
    var pref = 0;
    try { pref = (typeof railCollapsePref === 'function') ? railCollapsePref() : 0; } catch (eP0) { pref = 0; }
    if (pref < 0) pref = 0;
    var next = (pref === 1) ? 0 : 1;
    if (next === 0) {
        var winW = 0;
        try { winW = Number(fb.Window.Width) || 0; } catch (eWW) { winW = 0; }
        var want = railExpandedWidth();
        var baseW = (typeof RAIL_W_EXPANDED === 'number') ? RAIL_W_EXPANDED : 110;
        var brk = (typeof RAIL_BREAK_W === 'number' ? RAIL_BREAK_W : 800) +
            Math.max(0, want - baseW);
        if (winW > 0 && winW < brk) {
            try {
                fb.ShowPopupMessage('窗口太窄：展开 ' + want + 'px 侧栏会让主区过窄。\n请把窗口拉宽到 ' +
                    brk + 'px 以上再展开。', '折叠侧边栏');
            } catch (ePM) {   }
            return;
        }
    }
    try { if (typeof railCollapsePrefSet === 'function') railCollapsePrefSet(next); } catch (ePS) {   }
    try { fw_notify('eole_layout', true); } catch (eEL) {   }
    window.Repaint();
}

function railSelect(i) {
    var item = g_rail.items[i];
    if (!item) return;
    if (item.mode === 4 && g_rail.mdOk === 0) { railWarn('milkdrop'); return; }
    if (item.mode === 5 && g_rail.mpvOk === 0) { railWarn('mpv'); return; }
    if (typeof main_panel_state === 'undefined') return;
    if (Number(main_panel_state.value) === item.mode) return;
    try { main_panel_state.setValue(item.mode); } catch (eSet) {   }
    window.Repaint();
}

function railTooltipRefresh(hdr, idx) {
    try {
        if (!g_tooltip) return;
        if (railExpanded()) { g_tooltip.Deactivate(); return; }
        var delay = 500;
        try { if (globalProperties && globalProperties.tooltip_button_delay > 0) delay = globalProperties.tooltip_button_delay; } catch (eDelay) {   }
        if (hdr) {
            g_tooltip.ActivateDelay('展开侧边栏',
                g_cursor.x + 10, g_cursor.y + 20, delay, 0, false, 'rail_header');
            return;
        }
        if (idx >= 0 && idx < g_rail.items.length) {
            var it = g_rail.items[idx];
            var txt = it.label;
            if (it.mode === 4 && g_rail.mdOk === 0) txt += '（未安装）';
            else if (it.mode === 5 && g_rail.mpvOk === 0) txt += '（未安装）';
            g_tooltip.ActivateDelay(txt, g_cursor.x + 10, g_cursor.y + 20, delay, 0, false, 'rail_item_' + it.mode);
            return;
        }
        g_tooltip.Deactivate();
    } catch (eTip) {   }
}

function on_mouse_move(x, y) {
    try { g_cursor.onMouse('move', x, y); } catch (eCur0) {   }
    var hdr = railHeaderHit(x, y);
    var h = hdr ? -1 : railItemAt(x, y);
    if (hdr !== g_rail.hoverHeader || h !== g_rail.hover) {
        g_rail.hoverHeader = hdr;
        g_rail.hover = h;
        railTooltipRefresh(hdr, h);
        window.Repaint();
    }
    try { window.SetCursor((hdr || h >= 0) ? IDC_HAND : IDC_ARROW); } catch (eCur) {   }
}

function on_mouse_leave() {
    try { g_cursor.onMouse('leave', 0, 0); } catch (eCur1) {   }
    try { if (g_tooltip) g_tooltip.Deactivate(); } catch (eTip0) {   }
    if (g_rail.hover !== -1 || g_rail.hoverHeader) {
        g_rail.hover = -1;
        g_rail.hoverHeader = false;
        window.Repaint();
    }
}

function on_mouse_lbtn_up(x, y) {
    try { if (g_tooltip) g_tooltip.Deactivate(); } catch (eTip1) {   }
    if (railHeaderHit(x, y)) { railToggleCollapse(); return; }
    var i = railItemAt(x, y);
    if (i >= 0) railSelect(i);
}

function on_mouse_wheel(step) {
    if (g_rail.scrollMax <= 0) return;
    var delta = (typeof step === 'number') ? step : 0;
    if (!delta) return;
    g_rail.scroll -= delta * 40;
    if (g_rail.scroll < 0) g_rail.scroll = 0;
    if (g_rail.scroll > g_rail.scrollMax) g_rail.scroll = g_rail.scrollMax;
    railStopIndicatorTimer();
    window.Repaint();
}

function on_size(w, h) {
    fw_setResizeBg();
    ww = w;
    wh = h;
    railRecalc();
}

function on_visibility_changed(is_visible) {
    var vis = (typeof is_visible !== 'undefined') ? is_visible : window.IsVisible;
    if (!vis) return;
    try {
        if (window.Width !== ww || window.Height !== wh) on_size(window.Width, window.Height);
    } catch (eRailVisSz) {   }
    try { window.Repaint(); } catch (eRailVisRp) {   }
}

function on_font_changed() {
    try { get_font(); } catch (eF) {   }
    railRecalc();
    window.Repaint();
}

function darkApply(area, val) {
	var ok = { minimode: 1, library: 1, playlists: 1, bio: 1, visualization: 1, all: 1 };
	if (!ok[area]) return;
	properties.darklayout = val;
	try { window.SetProperty("显示·深色布局", val); } catch (eD1) {   }
	try { get_colors(); } catch (eD2) {   }
	try { window.Repaint(); } catch (eD3) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
    if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
        if (name === 'interface_scaling_mode') {
            try {
                if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info);
                on_font_changed();
            } catch (eScSb) {   }
            return;
        }
        window.Repaint();
    }
    if (name === 'rail_width_query') {
        railSyncExpandedWidth(true);
        return;
    }
    if (name === 'rail_panels') {
        var s = String(info === undefined ? '' : info);
        var parts = s.split('|');
        g_rail.mdOk = (parts[0] === '1') ? 1 : (parts[0] === '0' ? 0 : -1);
        g_rail.mpvOk = (parts.length > 1) ? ((parts[1] === '1') ? 1 : (parts[1] === '0' ? 0 : -1)) : -1;
        window.Repaint();
        return;
    }
    switch (name) {
        case 'eole_layout':
            window.Repaint();
            break;
        case 'set_font':
            globalProperties.fontAdjustement = info;
            window.SetProperty("全局·字体调整", globalProperties.fontAdjustement);
            try { get_font(); } catch (eSF) {   }
            railRecalc();
            window.Repaint();
            break;
        case 'colors':
            globalProperties.colorsMainPanel = info;
            window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
            get_colors();
            window.Repaint();
            break;
        case 'fullscreenWallpaper':
            try { fw_setOn(info); } catch (eFS0) {   }
            try { fw_setPseudoTransparency(!!info); } catch (eFS) {   }
            try { get_colors(); } catch (eGC) {   }
            break;
        case 'fullscreenWallpaperRepaint':
            try { if (typeof fw_wallSwitchAccept !== 'function' || fw_wallSwitchAccept(info)) { if (typeof fw_wallRepaintNow === 'function') fw_wallRepaintNow(); else window.Repaint(); } } catch (eWRp) {   }
            break;
        case 'fw_values':
            try { fw_adopt(info); } catch (eFV) {   }
            break;
        case 'setGlobalParameter':
            try { setGlobalParameter(info[0], info[1]); } catch (eSGP) {   }
            break;
    }
}

function railEnsureMarker() {
    try {
        if (typeof railCollapsePref === 'function' && railCollapsePref() < 0) {
            if (typeof railCollapsePrefSet === 'function') railCollapsePrefSet(0);
            try { fw_notify('eole_layout', true); } catch (eEL) {   }
        }
    } catch (eMk) {   }
}

(function railInit() {
    try { get_font(); } catch (eF0) {   }
    try { if (typeof fw_isDark === 'function') properties.darklayout = !!fw_isDark(); } catch (eDk) {   }
    get_colors();
    railEnsureMarker();
    try { fw_notify('rail_query', true); } catch (eQ) {   }
    window.SetTimeout(function () { try { fw_notify('rail_query', true); } catch (eQ2) {   } }, 900);
    railRecalc();
    window.Repaint();
})();
