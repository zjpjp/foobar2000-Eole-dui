window.DrawMode = 1;


if (typeof GetGrey === 'undefined') {
    try { include(fb.ProfilePath + 'Eole\\js\\theme_common.js'); } catch (e0) {   }
}
if (typeof panelSetting === 'undefined') {
    try { include(fb.ProfilePath + 'Eole\\js\\pss_switch.js'); } catch (e1) {   }
}

try {
    window.DefinePanel('Sidebar', {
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
    lxOk: 1,
    items: []
};

var g_cursor = new oCursor();
var g_tooltip = new oTooltip('rail');

function railVisibleItems() {
    var list = [];
    for (var i = 0; i < RAIL_ITEMS.length; ++i) {
        var it = RAIL_ITEMS[i];
        if (it.mode === 3 && g_rail.lxOk === 0) continue;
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
    colors.rail_accent = RGB(176, 91, 36);
    if (properties.darklayout || properties.stick2darklayout) {
        colors.rail_hover = GetGrey(255, 42);
        colors.rail_active = GetGrey(255, 26);
        colors.rail_scroll = GetGrey(255, 55);
        colors.rail_circle_hover = GetGrey(255, 50);
        colors.rail_circle_active = GetGrey(255, 80);
        colors.rail_fade_1 = GetGrey(0, 70);
        colors.rail_fade_2 = GetGrey(0, 0);
        colors.rail_fade_h = 65;
    } else {
        colors.rail_hover = GetGrey(0, 22);
        colors.rail_active = GetGrey(0, 12);
        colors.rail_scroll = GetGrey(0, 110);
        colors.rail_circle_hover = GetGrey(0, 27);
        colors.rail_circle_active = GetGrey(0, 45);
        colors.rail_fade_1 = GetGrey(0, 10);
        colors.rail_fade_2 = GetGrey(0, 0);
        colors.rail_fade_h = 30;
    }
    colors.rail_txt = colors.normal_txt;
    colors.rail_txt_dim = colors.faded_txt;
}

var RAIL_HOVER_CIRCLE_GLYPH = '\uE978';
var RAIL_HOVER_CIRCLE_SCALE = 1.06;

function railCircleFont(px) {
    if (!g_rail_glyphOk) return null;
    return buttonGlyphFont(px);
}

function railDrawHoverCircle(gr, r, col) {
    var px = Math.min(r.w, r.h) * RAIL_HOVER_CIRCLE_SCALE;
    var f = railCircleFont(px);
    if (!f) return false;
    var box = Math.ceil(Math.max(px * 1.6, r.w, r.h));
    var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    gr.DrawText(RAIL_HOVER_CIRCLE_GLYPH, f, col, cx - box / 2, cy - box / 2, box, box,
        DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
    return true;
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
    try { window.NotifyOthers('rail_expanded_w', want); } catch (eRW) {   }
}

function railItemGap(iconH, scale) {
    if (railExpanded() || ww <= 0) return 2;
    var base = eolePx(typeof RAIL_W_COLLAPSED === 'number' ? RAIL_W_COLLAPSED : 47);
    var byWidth = 2 * ww / Math.max(1, base);
    var byScale = 2 * (scale || 1);
    var byIcon = (iconH || railIconHeight()) * 0.08;
    return Math.max(2, Math.round(Math.max(byWidth, byScale, byIcon) * 10) / 10);
}

function railRecalc() {
    g_rail.items = railVisibleItems();
    var n = g_rail.items.length;
    var expanded = railExpanded();
    var scale = railScale();
    var iconH = railIconHeight();
    var iconBox = Math.max(eolePx(24), Math.round(iconH * 1.05));
    var gap = expanded ? 2 : railItemGap(iconH, scale);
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
    if (g_rail.hover >= n) g_rail.hover = -1;
    railSyncExpandedWidth(false);
}

function railCellSize() {
    var box = g_rail.iconBox || 24;
    var scale = g_rail.scale || railScale();
    var ideal = Math.max(eoleGlyphPx(32), 32, Math.round(32 * scale), box + 4); // 折叠态格子同样跟随字符图标缩放基准（100% 缩放下仍为 32）
    var maxW = Math.max(1, ww - 4);
    var maxH = Math.max(1, g_rail.rowH || 44);
    return Math.max(1, Math.min(ideal, maxW, maxH));
}

function railCollapsedRowX() {
    return Math.max(0, Math.round((ww - railCellSize()) / 2));
}

function railCellOffsetY() {
    return Math.max(0, Math.round((eoleGlyphPx(33) - railCellSize()) / 2)); // 折叠态网格顶部偏移：头部按钮对齐主面板标题栏内容中线（与标签栏同一缩放基准，100% 下仍为 33）
}

function railItemOffsetY(rowH) {
    // 展开态（行高 rowH）与折叠态（格子 railCellSize）的导航图标垂直中心对齐，切换侧栏时 7 个图标不会上下跳
    var c = railCellSize();
    return railCellOffsetY() + Math.round((c - (rowH || g_rail.rowH || 44)) / 2);
}

function railCellRadius(r) {
    return Math.max(6, Math.round((r.w || 24) * 0.22));
}

function railExpandedRadius() {
    var rad = Math.round(6 * railScale());
    var rowH = g_rail.rowH || 44;
    return Math.max(6, Math.min(rad, Math.floor(rowH / 2)));
}

function railMeasureLabels(gr, font) {
    if (!font) { g_rail.labelW = 0; g_rail.labelSig = ''; return; }
    var sig = '';
    try { sig = String(font.Size || 0) + '|' + String(font.Name || ''); } catch (eLS) { sig = ''; }
    sig += '|' + g_rail.items.length + '|' + g_rail.lxOk;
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
    return { x: 0, y: railCellOffsetY() - g_rail.scroll, w: Math.max(1, ww), h: railCellSize() }; // 展开态头部与折叠态共用同一顶部偏移与格高：切换时折叠按钮图标位置不跳动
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

function railHeaderHit(x, y) {
    var r = railHeaderRect();
    if (y < r.y || y >= r.y + r.h) return false;
    return (x >= r.x && x < r.x + r.w);
}

function railExpanded() { return ww >= 100; }

function railItemAt(x, y) {
    if (x < 0 || x >= ww || y < 0 || y >= wh) return -1;
    for (var i = 0; i < g_rail.items.length; ++i) {
        var r = railItemRect(i);
        if (y >= r.y && y < r.y + r.h &&
            (x >= r.x && x < r.x + r.w)) return i;
    }
    return -1;
}


function railDrawItem(gr, i, iconFont, labelFont) {
    var item = g_rail.items[i];
    if (!item) return;
    var r = railItemRect(i);
    if (r.y + r.h < 0 || r.y > wh) return;

    var mode = (typeof main_panel_state !== 'undefined') ? Number(main_panel_state.value) : -1;
    var active = (mode === item.mode);
    var hover = (g_rail.hover === i);
    var rad = railExpanded() ? railExpandedRadius() : railCellRadius(r);
    var iconBox = g_rail.iconBox || 24;
    var iconX = railIconX();

    if (railExpanded()) {
        var cs = railCellSize();
        var iconRect = {
            x: Math.round(iconX + (iconBox - cs) / 2),
            y: Math.round(r.y + (r.h - cs) / 2),
            w: cs, h: cs
        };
        if (active) railDrawHoverCircle(gr, iconRect, colors.rail_circle_active);
        else if (hover) railDrawHoverCircle(gr, iconRect, colors.rail_circle_hover);
    } else {
        if (active) {
            if (!railDrawHoverCircle(gr, r, colors.rail_circle_active))
                gr.FillRoundRect(r.x, r.y, r.w, r.h, rad, rad, colors.rail_active);
        } else if (hover) {
            if (!railDrawHoverCircle(gr, r, colors.rail_circle_hover))
                gr.FillRoundRect(r.x, r.y, r.w, r.h, rad, rad, colors.rail_hover);
        }
    }
    if (active) gr.FillSolidRect(0, r.y + 6, 3, Math.max(1, r.h - 12), colors.rail_accent);

    var txt = active ? colors.normal_txt : colors.rail_txt;
    var drawX = railExpanded() ? iconX : r.x;
    var drawW = railExpanded() ? iconBox : r.w;
    var drawY = railExpanded() ? r.y + Math.round((r.h - iconBox) / 2) : r.y;
    var drawH = railExpanded() ? iconBox : r.h;
    if (iconFont) {
        gr.DrawText(item.glyph, iconFont, txt, drawX, drawY, drawW, drawH,
            DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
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
    try { gr.FillRoundRect(x, thumbY, w, thumbH, 2, 2, colors.rail_scroll); } catch (eSB) {
        gr.FillSolidRect(x, thumbY, w, thumbH, colors.rail_scroll);
    }
}

function on_paint(gr) {
    try {
        if (window.SupportPseudoTransparency !== true) window.SupportPseudoTransparency = true;
    } catch (ePT) {   }
    if (!ww || !wh || ww < 8 || wh < 8) return;

    var railGlassNow = false;
    try { railGlassNow = (typeof fw_sharedOn === 'function') ? !!fw_sharedOn() : (window.SupportPseudoTransparency === true); } catch (eGW) { railGlassNow = false; }
    if (!railGlassNow) {
        if (window.SupportPseudoTransparency === true) { try { window.SupportPseudoTransparency = false; } catch (ePG) {   } }
        try { gr.FillSolidRect(0, 0, ww, wh, colors.normal_bg); } catch (eBG) {   }
    }
    gr.SetTextRenderingHint(globalProperties.TextRendering);

    var labelFont = (typeof g_font !== 'undefined' && g_font.normal) ? g_font.normal : null;
    var iconHNow = railIconHeight();
    var scaleNow = railScale();
    if (g_rail.iconH !== iconHNow || g_rail.scale !== scaleNow) railRecalc();
    railMeasureLabels(gr, labelFont);
    var iconFont = railEnsureIconFont();
    for (var i = 0; i < g_rail.items.length; ++i) railDrawItem(gr, i, iconFont, labelFont);
    railDrawHeader(gr, iconFont, labelFont);
    try {
        var fadeH = Math.min(colors.rail_fade_h, wh);
        if (fadeH > 0)
            gr.FillGradRect(0, wh - fadeH, ww, fadeH, 90, colors.rail_fade_2, colors.rail_fade_1, 1);
    } catch (eFade) {   }
    railDrawScrollbar(gr);
}


function railWarn(kind) {
    var msg = (kind === 'milkdrop')
        ? 'MilkDrop 入口不可用：这套布局里没有 caption 为 MilkDrop 的 JS 面板。'
        : '视频面板入口不可用：未安装 foo_ui_webview2 组件，或布局里没有 caption 为 video 的视频面板。';
    try { fb.ShowPopupMessage(msg, '折叠侧边栏'); } catch (eWarn) { eoleLog('[sidebar] ' + msg); }
}

function railDrawHeader(gr, iconFont, labelFont) {
    var r = railHeaderRect();
    var iconX = railIconX();
    var iconBox = g_rail.iconBox || 24;
    if (g_rail.hoverHeader) {
        if (railExpanded()) {
            var csH = railCellSize();
            var hIconRect = {
                x: Math.round(iconX + (iconBox - csH) / 2),
                y: Math.round(r.y + (r.h - csH) / 2),
                w: csH, h: csH
            };
            railDrawHoverCircle(gr, hIconRect, colors.rail_circle_hover);
        } else {
            var rad = railCellRadius(r);
            if (!railDrawHoverCircle(gr, r, colors.rail_circle_hover))
                gr.FillRoundRect(r.x, r.y, r.w, r.h, rad, rad, colors.rail_hover);
        }
    }
    var drawX = railExpanded() ? iconX : r.x;
    var drawW = railExpanded() ? iconBox : r.w;
    var drawY = railExpanded() ? r.y + Math.round((r.h - iconBox) / 2) : r.y;
    var drawH = railExpanded() ? iconBox : r.h;
    if (iconFont) {
        var headerGlyph = railExpanded() ? RAIL_HEADER_GLYPH_EXPANDED : RAIL_HEADER_GLYPH_COLLAPSED;
        gr.DrawText(headerGlyph, iconFont, colors.rail_txt, drawX, drawY, drawW, drawH,
            DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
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
    try { window.NotifyOthers('eole_layout', true); } catch (eEL) {   }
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
    window.Repaint();
}


function on_size(w, h) {
    ww = w;
    wh = h;
    railRecalc();
    window.Repaint();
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

function on_notify_data(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
    if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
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
    if (name === 'rail_lxbox_visible') {
        var lxOn = (info === true || String(info) === '1' || Number(info) === 1) ? 1 : 0;
        if (lxOn !== g_rail.lxOk) {
            g_rail.lxOk = lxOn;
            railRecalc();
            window.Repaint();
        }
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
            try { window.SupportPseudoTransparency = !!info; } catch (eFS) {   }
            try { get_colors(); } catch (eGC) {   }
            window.Repaint();
            break;
        case 'fullscreenWallpaperRepaint':
            window.Repaint();
            break;
        case 'fw_values':
            try { fw_adopt(info); } catch (eFV) {   }
            window.Repaint();
            break;
    }
}


function railEnsureMarker() {
    try {
        if (typeof railCollapsePref === 'function' && railCollapsePref() < 0) {
            if (typeof railCollapsePrefSet === 'function') railCollapsePrefSet(0);
            try { window.NotifyOthers('eole_layout', true); } catch (eEL) {   }
        }
    } catch (eMk) {   }
}

(function railInit() {
    try { get_font(); } catch (eF0) {   }
    try { if (typeof fw_isDark === 'function') properties.darklayout = !!fw_isDark(); } catch (eDk) {   }
    get_colors();
    railEnsureMarker();
    try { window.NotifyOthers('rail_query', true); } catch (eQ) {   }
    try { window.NotifyOthers('rail_lxbox_query', true); } catch (eQ3) {   }
    window.SetTimeout(function () { try { window.NotifyOthers('rail_query', true); } catch (eQ2) {   } }, 900);
    window.SetTimeout(function () { try { window.NotifyOthers('rail_lxbox_query', true); } catch (eQ4) {   } }, 900);
    railRecalc();
    window.Repaint();
})();
