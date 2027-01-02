/* ============================================================================
 * Eole_main.js —— Eole 主区单面板宿主（LibraryFilter / EoleMain 槽位）
 *
 * 在同一个 JSplitter 面板内承载主区逻辑视图：
 *   媒体库   = LibraryTree 或 LibraryFilter + GraphicBrowser
 *   播放列表 = SmoothPlaylistManager + PlaylistHeader + BottomPlaylist
 *   简介歌词 = Biography + LyricsPanel
 *   主题设置 = ThemeSettings
 *
 * 各视图仍使用原核心脚本（*.js），在独立函数作用域中运行；
 * 每个视图拥有自己的虚拟 window 对象和离屏位图，由本宿主统一布局、
 * 绘制、转发输入与播放/媒体库事件。主区属性统一存放在本面板属性中。
 * ========================================================================== */

var EM_HOST_WIN = window;
try { EM_HOST_WIN.DrawMode = 0; } catch (eEMDM) {   }
try { EM_HOST_WIN.DlgCode = 0x0004 | 0x0080; } catch (eEMDlg) {   }
var EM_JS_DIR = fb.ProfilePath + 'Eole\\script\\';
var EM_PROP_LYRICS_RATIO = 'LYRICS: width ratio';
var EM_PROP_LYRICS_PRESET = 'LYRICS: width preset';

var EM_VIEW_DEFS = {
    LibraryTree: {
        common: ['theme_common.js', 'pss_switch.js'],
        src: 'library_tree.js'
    },
    LibraryFilter: {
        common: ['theme_common.js', 'inputbox.js', 'pss_switch.js'],
        src: 'refacets.js'
    },
    GraphicBrowser: {
        common: ['theme_common.js', 'inputbox.js', 'pss_switch.js'],
        src: 'graphicbrowser.js'
    },
    SmoothPlaylistManager: {
        common: ['theme_common.js', 'inputbox.js', 'pss_switch.js'],
        src: 'smoothplaylistmanager.js'
    },
    PlaylistHeader: {
        common: ['theme_common.js', 'pss_switch.js'],
        src: 'playlistheader.js'
    },
    BottomPlaylist: {
        common: ['theme_common.js', 'inputbox.js', 'pss_switch.js'],
        src: 'smoothplaylist.js'
    },
    Biography: {
        common: ['theme_common.js', 'pss_switch.js', 'button.js'],
        src: 'biography.js'
    },
    LyricsPanel: {
        common: ['theme_common.js', 'pss_switch.js'],
        src: 'lyrics_panel.js'
    },
    ThemeSettings: {
        common: ['theme_common.js', 'pss_switch.js'],
        src: 'theme_settings.js'
    },
    Lxbox: {
        files: [
            'Lxbox\\JavaScript\\crypto.js',
            'Lxbox\\JavaScript\\tagwriter.js',
            'Lxbox\\JavaScript\\lx.js',
            'Lxbox\\JavaScript\\lyric-codec.js',
            'Lxbox\\JavaScript\\providers.js',
            'Lxbox\\main.js'
        ],
        src: 'Lxbox\\main.js'
    }
};

var EM_VIEWS = {};
var EM_VIEW_LIST = [];
var EM_ACTIVE_LAYOUT = [];
var EM_SPLITTERS = [];
var EM_SRC_CACHE = {};
var EM_FILES_BUILT = {};

var EM_READY = false;
var EM_IN_LAYOUT = false;
var EM_REPAINT_AFTER_LAYOUT = false;
var EM_LAYOUT_TIMER = 0;
var EM_LAYOUT_SIG = '';
var EM_EFFECTIVE_MODE = -1;

var EM_FOCUS_VIEW = null;
var EM_HOVER_VIEW = null;
var EM_CAPTURE_VIEW = null;
var EM_DRAG_VIEW = null;
var EM_SPLIT_DRAG = null;
var EM_BOUNDARY_HOVER = false;
var EM_HOVER_SPLITTER = null;
var EM_LAST_MX = -1;
var EM_LAST_MY = -1;
var EM_LAST_VIS = true;
var EM_WAS_MINIMIZED = false;
var EM_FULL_W = 0;
var EM_FONT_SYNCED = false;
var EM_LIB_TAG_PENDING = -1;
var EM_FONT_WAIT_TIMER = 0;

function emLog(msg) {
    try {
        if (typeof console !== 'undefined' && console && typeof console.log === 'function') {
            console.log('[EoleMain] ' + msg);
        }
    } catch (e0) {   }
}

function emLogError(v, where, err) {
    var msg = (err && err.message) ? err.message : String(err);
    var sig = where + '|' + msg;
    var vn = v ? v.name : 'host';
    if (!emLogError._seen) emLogError._seen = {};
    var key = vn + ':' + sig;
    if (emLogError._seen[key]) return;
    emLogError._seen[key] = 1;
    emLog(vn + ' ' + where + ': ' + msg);
}

function emReadText(name) {
    if (Object.prototype.hasOwnProperty.call(EM_SRC_CACHE, name)) return EM_SRC_CACHE[name];
    var txt = '';
    var fname = String(name || '');
    var path = EM_JS_DIR + fname;
    if (/^[A-Za-z]:[\\\/]/.test(fname)) {
        path = fname;
    } else if (fname.indexOf('\\') >= 0 || fname.indexOf('/') >= 0) {
        var prof = String(fb.ProfilePath || '');
        if (prof && prof.charAt(prof.length - 1) !== '\\' && prof.charAt(prof.length - 1) !== '/') prof += '\\';
        path = prof + fname;
    }
    try {
        var raw = utils.ReadTextFile(path);
        txt = (raw === null || typeof raw === 'undefined') ? '' : String(raw);
    } catch (e0) {
        txt = '';
    }
    txt = txt.replace(/^\uFEFF+/, '');
    EM_SRC_CACHE[name] = txt;
    return txt;
}

function emNoopInclude() {   }

function emHostVisible() {
    try { return EM_HOST_WIN.IsVisible !== false; } catch (e0) { return true; }
}

function emHostMinimized() {
    try { return !!fb.Window.IsMinimized; } catch (e0) { return false; }
}

function emHostW() {
    var w = 0;
    try { w = Number(EM_HOST_WIN.Width); } catch (e0) { w = 0; }
    return (w > 0 && isFinite(w)) ? Math.floor(w) : 0;
}

function emHostH() {
    var h = 0;
    try { h = Number(EM_HOST_WIN.Height); } catch (e0) { h = 0; }
    return (h > 0 && isFinite(h)) ? Math.floor(h) : 0;
}

function emFullWidth() {
    if (EM_FULL_W > 0) return EM_FULL_W;
    var w = 0, hw = emHostW();
    try { w = Number(fb.Window.Width); } catch (e0) { w = 0; }
    if (!(w > 0) || (hw > 0 && w < hw)) w = hw;
    if (!(w > 0)) w = 1;
    return w;
}

function emMode() {
    try {
        if (typeof main_panel_state !== 'undefined' && main_panel_state) {
            var m = Number(main_panel_state.value);
            if (isFinite(m)) return m;
        }
    } catch (e0) {   }
    return 0;
}

function emMini() {
    try {
        if (typeof layout_state !== 'undefined' && layout_state) {
            return Number(layout_state.value) ? 1 : 0;
        }
    } catch (e0) {   }
    return 0;
}

function emPSetting(key, fallback) {
    try {
        if (typeof panelSetting === 'function') {
            var ps = panelSetting(key);
            if (ps) {
                var v = Number(ps.value);
                if (isFinite(v)) return v;
            }
        }
    } catch (e0) {   }
    return fallback;
}

function emIntegratedMode(mode) {
    return mode === 0 || mode === 1 || mode === 2 || mode === 3 || mode === 6;
}

/* ---------------------------- view window ---------------------------- */

function emViewSetTimeoutArgs(v, argsLike) {
    try {
        var fn = argsLike[0];
        var ms = argsLike[1];
        var extra = [];
        for (var i = 2; i < argsLike.length; ++i) extra.push(argsLike[i]);
        return EM_HOST_WIN.SetTimeout(function () {
            try {
                if (typeof fn === 'function') fn.apply(null, extra);
            } catch (e0) {
                emLogError(v, 'timeout', e0);
            }
        }, ms);
    } catch (e1) {
        return 0;
    }
}

function emViewSetIntervalArgs(v, argsLike) {
    try {
        var fn = argsLike[0];
        var ms = argsLike[1];
        var extra = [];
        for (var i = 2; i < argsLike.length; ++i) extra.push(argsLike[i]);
        var id = EM_HOST_WIN.SetInterval(function () {
            try {
                if (typeof fn === 'function') fn.apply(null, extra);
            } catch (e0) {
                emLogError(v, 'interval', e0);
            }
        }, ms);
        if (v && id) {
            if (!v._intervals) v._intervals = [];
            v._intervals.push(id);
        }
        return id;
    } catch (e1) {
        return 0;
    }
}

function emViewClearTimeoutArgs(v, argsLike) {
    try {
        if (argsLike.length) EM_HOST_WIN.ClearTimeout(argsLike[0]);
    } catch (e0) {   }
}

function emViewClearIntervalArgs(v, argsLike) {
    try {
        if (argsLike.length) {
            EM_HOST_WIN.ClearInterval(argsLike[0]);
            if (v && v._intervals) {
                var id = argsLike[0];
                for (var i = v._intervals.length - 1; i >= 0; --i) {
                    if (v._intervals[i] === id) v._intervals.splice(i, 1);
                }
            }
        }
    } catch (e0) {   }
}

function emViewTooltip(v) {
    if (v._tt) return v._tt;
    var raw = null;
    try { raw = EM_HOST_WIN.Tooltip; } catch (e0) { raw = null; }
    var o = {};
    try {
        Object.defineProperty(o, 'Text', {
            get: function () {
                try { return raw ? raw.Text : ''; } catch (e1) { return ''; }
            },
            set: function (val) {
                try { if (raw) raw.Text = String(val); } catch (e2) {   }
            }
        });
        Object.defineProperty(o, 'TrackActivate', {
            get: function () {
                try { return raw ? raw.TrackActivate : false; } catch (e3) { return false; }
            },
            set: function (val) {
                try { if (raw) raw.TrackActivate = val; } catch (e4) {   }
            }
        });
    } catch (eDef) {
        o.Text = '';
        o.TrackActivate = false;
    }
    o.TrackPosition = function (x, y) {
        try {
            if (raw) {
                var px = Math.round((Number(x) || 0) + (v.x || 0));
                var py = Math.round((Number(y) || 0) + (v.y || 0));
                raw.TrackPosition(px, py);
            }
        } catch (e5) {   }
    };
    o.Activate = function () {
        if (!v.active) return;
        try { if (raw) raw.Activate(); } catch (e6) {   }
    };
    o.Deactivate = function () {
        try { if (raw) raw.Deactivate(); } catch (e7) {   }
    };
    o.SetMaxWidth = function (w) {
        try { if (raw && raw.SetMaxWidth) raw.SetMaxWidth(w); } catch (e8) {   }
    };
    o.SetFont = function () {
        try { if (raw && raw.SetFont) raw.SetFont.apply(raw, arguments); } catch (e9) {   }
    };
    v._tt = o;
    return o;
}

function emWrapMenu(raw, v) {
    if (!raw) return raw;
    try {
        var orig = raw.TrackPopupMenu;
        if (typeof orig !== 'function') return raw;
        var patched = function (x, y, flags) {
            var px = Math.round((Number(x) || 0) + (v.x || 0));
            var py = Math.round((Number(y) || 0) + (v.y || 0));
            return orig.call(raw, px, py, flags);
        };
        try { raw.TrackPopupMenu = patched; } catch (e0) {   }
        if (raw.TrackPopupMenu !== patched) {
            try {
                Object.defineProperty(raw, 'TrackPopupMenu', {
                    value: patched,
                    writable: true,
                    configurable: true
                });
            } catch (e1) {   }
        }
    } catch (e2) {   }
    return raw;
}

function emMakeVirtualWindow(v) {
    var fnCache = {};
    var local = {};
    local.Name = v.name;
    local.Text = v.name;
    local.__eoleMainHosted = true;
    local.ScriptInfo = { Name: v.name, Author: 'Eole', Version: '' };
    local.DefinePanel = function () {   };
    local.DefineScript = function () {   };
    local.GetProperty = function (key, def) {
        try {
            /* LibraryFilter 视图属于主区媒体库：固定父面板为 Library 并显示媒体库树切换入口。
               旧 PlaylistFilter 槽位属性为 Playlists 时会禁用切换，这里按视图语义覆盖读取值。 */
            if (v.name === 'LibraryFilter') {
                if (key === '属性·父面板') return 'Library';
                if (key === '属性·显示媒体库树切换') return true;
            }
            return EM_HOST_WIN.GetProperty(key, def);
        } catch (e0) { return def; }
    };
    local.SetProperty = function (key, val) {
        try { return EM_HOST_WIN.SetProperty(key, val); } catch (e1) {   }
    };
    local.GetProperties = function () {
        try { return EM_HOST_WIN.GetProperties(); } catch (e2) { return null; }
    };
    local.SetProperties = function (props) {
        try { return EM_HOST_WIN.SetProperties(props); } catch (e3) {   }
    };
    local.Repaint = function (immediate) {
        emViewInvalidate(v, immediate === true);
    };
    local.RepaintRect = function () {
        emViewInvalidate(v);
    };
    local.SetCursor = function (id) {
        if (v.active) {
            try { EM_HOST_WIN.SetCursor(id); } catch (e4) {   }
        }
    };
    local.SetImePosition = function (x, y) {
        if (!v.active) return;
        try {
            EM_HOST_WIN.SetImePosition(
                Math.round((Number(x) || 0) + (v.x || 0)),
                Math.round((Number(y) || 0) + (v.y || 0))
            );
        } catch (eImePos) {   }
    };
    local.SetTimeout = function () {
        return emViewSetTimeoutArgs(v, arguments);
    };
    local.SetInterval = function () {
        return emViewSetIntervalArgs(v, arguments);
    };
    local.ClearTimeout = function () {
        return emViewClearTimeoutArgs(v, arguments);
    };
    local.ClearInterval = function () {
        return emViewClearIntervalArgs(v, arguments);
    };
    local.CreatePopupMenu = function () {
        try { return emWrapMenu(EM_HOST_WIN.CreatePopupMenu(), v); } catch (e5) { return null; }
    };
    var proxy = new Proxy(local, {
        get: function (t, p) {
            if (p === 'Width') return v.w > 0 ? Math.floor(v.w) : 1;
            if (p === 'Height') return v.h > 0 ? Math.floor(v.h) : 1;
            if (p === 'IsVisible') return !!(v.active && emHostVisible());
            if (p === 'IsFocused') {
                try { return !!(v.active && EM_HOST_WIN.IsFocused); } catch (e6) { return false; }
            }
            if (p === 'Name' || p === 'Text') return v.name;
            if (p === 'Tooltip') return emViewTooltip(v);
            if (p in t) return t[p];
            var val;
            try { val = EM_HOST_WIN[p]; } catch (e7) { return undefined; }
            if (typeof val === 'function') {
                if (!fnCache[p]) {
                    fnCache[p] = function () {
                        return val.apply(EM_HOST_WIN, arguments);
                    };
                }
                return fnCache[p];
            }
            return val;
        },
        set: function (t, p, val) {
            if (p === 'Width' || p === 'Height' || p === 'IsVisible' || p === 'IsFocused' || p === 'Name' || p === 'Text') {
                return true;
            }
            t[p] = val;
            return true;
        },
        has: function (t, p) {
            if (p in t) return true;
            try { return p in EM_HOST_WIN; } catch (e9) { return false; }
        }
    });
    return proxy;
}

/* ---------------------------- view lifecycle ---------------------------- */

function emBuildViewSource(name) {
    if (EM_FILES_BUILT[name]) return EM_FILES_BUILT[name];
    var def = EM_VIEW_DEFS[name];
    if (!def) return null;
    var files = ['fw_bus.js'];
    if (def.files && def.files.length) {
        for (var fi = 0; fi < def.files.length; ++fi) files.push(def.files[fi]);
        if (def.src && files.indexOf(def.src) < 0) files.push(def.src);
    } else {
        files = files.concat(def.common || []);
        files.push(def.src);
    }
    var parts = [];
    var core = '';
    for (var i = 0; i < files.length; ++i) {
        var txt = emReadText(files[i]);
        parts.push(txt);
        if (files[i] === def.src) core = txt;
    }
    var built = { src: parts.join('\n;\n'), core: core };
    EM_FILES_BUILT[name] = built;
    return built;
}

function emCreateView(v) {
    var def = EM_VIEW_DEFS[v.name];
    if (!def) {
        v.failed = true;
        emLog('undefined view def: ' + v.name);
        return;
    }
    try {
        var built = emBuildViewSource(v.name);
        if (!built || !built.core) {
            v.failed = true;
            emLog('missing core source: ' + v.name);
            return;
        }
        var cbs = [];
        var seen = {};
        var re = /function\s+(on_[A-Za-z0-9_]+)\s*\(/g;
        var m;
        while ((m = re.exec(built.src)) !== null) {
            var nm = m[1];
            if (!seen[nm]) {
                seen[nm] = 1;
                cbs.push(nm);
            }
        }
        var keep = {
            window: 1, include: 1, setTimeout: 1, setInterval: 1,
            clearTimeout: 1, clearInterval: 1, arguments: 1,
            __emRoot: 1, __emG: 1, __emScope: 1, __emKeep: 1,
            Math: 1, JSON: 1, Date: 1, Array: 1, Object: 1, String: 1, Number: 1, Boolean: 1,
            RegExp: 1, Error: 1, parseInt: 1, parseFloat: 1, isFinite: 1, isNaN: 1,
            encodeURIComponent: 1, decodeURIComponent: 1, escape: 1, unescape: 1,
            gdi: 1, fb: 1, utils: 1, plman: 1, console: 1, ActiveXObject: 1, d2d: 1
        };
        var reV = /(?:^|\n)var[ \t]+([A-Za-z_$][A-Za-z0-9_$]*)/g;
        while ((m = reV.exec(built.src)) !== null) {
            if (m[1] && m[1] !== '__proto__') keep[m[1]] = 1;
        }
        var reF = /function\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
        while ((m = reF.exec(built.src)) !== null) {
            if (m[1] && m[1] !== '__proto__') keep[m[1]] = 1;
        }
        var ret = [];
        for (var i = 0; i < cbs.length; ++i) {
            var cn = cbs[i];
            ret.push(JSON.stringify(cn) + ':(typeof ' + cn + ' === "function" ? ' + cn + ' : null)');
        }
        var body = 'var __emRoot = this;\n' +
            'var __emG = (typeof Object.create === "function") ? Object.create(null) : {};\n' +
            'var __emKeep = ' + JSON.stringify(keep) + ';\n' +
            'var __emScope = new Proxy(__emG, {\n' +
            '  has: function (t, p) {\n' +
            '    if (typeof p !== "string") return false;\n' +
            '    return !Object.prototype.hasOwnProperty.call(__emKeep, p);\n' +
            '  },\n' +
            '  get: function (t, p) {\n' +
            '    if (Object.prototype.hasOwnProperty.call(t, p)) return t[p];\n' +
            '    try { return __emRoot[p]; } catch (e) { return undefined; }\n' +
            '  },\n' +
            '  set: function (t, p, val) { t[p] = val; return true; },\n' +
            '  deleteProperty: function (t, p) { delete t[p]; return true; }\n' +
            '});\n' +
            'with (__emScope) {\n' +
            built.src + '\n;\n' +
            'return {' + ret.join(',') + '};\n' +
            '}\n';
        var factory = new Function('window', 'include', 'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', body);
        var vwin = emMakeVirtualWindow(v);
        var cb = factory.call(null, vwin, emNoopInclude,
            function () { return emViewSetTimeoutArgs(v, arguments); },
            function () { return emViewSetIntervalArgs(v, arguments); },
            function () { return emViewClearTimeoutArgs(v, arguments); },
            function () { return emViewClearIntervalArgs(v, arguments); });
        v.cb = cb || {};
        v.created = true;
        v.failed = false;
    } catch (eCreate) {
        v.failed = true;
        v.created = false;
        v.cb = null;
        emLogError(v, 'init', eCreate);
    }
}

function emViewCall(v, name, args) {
    if (!v || !v.cb) return undefined;
    var fn = v.cb[name];
    if (typeof fn !== 'function') return undefined;
    try {
        return fn.apply(null, args || []);
    } catch (e0) {
        emLogError(v, name, e0);
        return undefined;
    }
}

function emBroadcast(name, args) {
    for (var i = 0; i < EM_VIEW_LIST.length; ++i) {
        var v = EM_VIEW_LIST[i];
        if (!v || !v.cb || v.failed) continue;
        emViewCall(v, name, args);
    }
}

function emBroadcastActive(name, args) {
    for (var i = 0; i < EM_VIEW_LIST.length; ++i) {
        var v = EM_VIEW_LIST[i];
        if (!v || !v.cb || v.failed || !v.active) continue;
        emViewCall(v, name, args);
    }
}

function emBroadcastArgs(name, argsLike) {
    var args = [];
    for (var i = 0; i < argsLike.length; ++i) args.push(argsLike[i]);
    emBroadcast(name, args);
}

function emViewInvalidate(v, immediate) {
    if (!v) return;
    v.needsPaint = true;
    if (!v.active) return;
    if (EM_IN_LAYOUT) {
        EM_REPAINT_AFTER_LAYOUT = true;
    } else {
        try {
            if (immediate === true) EM_HOST_WIN.Repaint(true);
            else EM_HOST_WIN.Repaint();
        } catch (e0) {
            try { EM_HOST_WIN.Repaint(); } catch (e1) {   }
        }
    }
}

function emDeactivateView(v) {
    if (!v || !v.active) return;
    v.active = false;
    try { if (v._tt) v._tt.Deactivate(); } catch (e0) {   }
    emViewCall(v, 'on_mouse_leave', []);
    emViewCall(v, 'on_visibility_changed', [false]);
    if (EM_HOVER_VIEW === v) EM_HOVER_VIEW = null;
    if (EM_CAPTURE_VIEW === v) EM_CAPTURE_VIEW = null;
    if (EM_FOCUS_VIEW === v) EM_FOCUS_VIEW = null;
    if (EM_DRAG_VIEW === v) EM_DRAG_VIEW = null;
}

/* 视图不能画到透明离屏位图上：GdiDrawText/DrawText 在非 on_paint 的透明 GDI 位图上
   会触发 ClearType hinting 重影。这里把视图的 on_paint 直接画到宿主 on_paint 的
   GdiGraphics 上，并用坐标平移代理 + 视口裁剪保持各视图的局部坐标不变。 */
function emGetOffsetGraphics(v) {
    if (v._og) return v._og;
    var st = { gr: null, ox: 0, oy: 0 };
    v._ogState = st;
    function argShift(a, i, val) {
        var out = [];
        for (var j = 0; j < a.length; ++j) out.push(a[j]);
        if (i < out.length && typeof out[i] === 'number' && isFinite(out[i])) out[i] += val;
        return out;
    }
    var g = {
        FillSolidRect: function (x, y, w, h, c) {
            return st.gr.FillSolidRect(x + st.ox, y + st.oy, w, h, c);
        },
        FillGradRect: function (x, y, w, h, angle, c1, c2, focus) {
            return st.gr.FillGradRect(x + st.ox, y + st.oy, w, h, angle, c1, c2, focus);
        },
        FillRoundRect: function (x, y, w, h, aw, ah, c) {
            return st.gr.FillRoundRect(x + st.ox, y + st.oy, w, h, aw, ah, c);
        },
        FillEllipse: function (x, y, w, h, c) {
            return st.gr.FillEllipse(x + st.ox, y + st.oy, w, h, c);
        },
        FillPolygon: function (c, mode, pts) {
            var np = [];
            if (pts) {
                for (var i = 0; i < pts.length; ++i) {
                    np.push(typeof pts[i] === 'number' ? pts[i] + ((i & 1) ? st.oy : st.ox) : pts[i]);
                }
            }
            return st.gr.FillPolygon(c, mode, np);
        },
        DrawRect: function (x, y, w, h, lw, c) {
            return st.gr.DrawRect(x + st.ox, y + st.oy, w, h, lw, c);
        },
        DrawRoundRect: function (x, y, w, h, aw, ah, lw, c) {
            return st.gr.DrawRoundRect(x + st.ox, y + st.oy, w, h, aw, ah, lw, c);
        },
        DrawLine: function (x1, y1, x2, y2, lw, c) {
            return st.gr.DrawLine(x1 + st.ox, y1 + st.oy, x2 + st.ox, y2 + st.oy, lw, c);
        },
        DrawEllipse: function (x, y, w, h, lw, c) {
            return st.gr.DrawEllipse(x + st.ox, y + st.oy, w, h, lw, c);
        },
        DrawImage: function (img, x, y, w, h, sx, sy, sw, sh, angle, alpha) {
            var n = arguments.length;
            var nx = (typeof x === 'number' && isFinite(x)) ? x + st.ox : x;
            var ny = (typeof y === 'number' && isFinite(y)) ? y + st.oy : y;
            if (n === 3) return st.gr.DrawImage(img, nx, ny);
            if (n === 5) return st.gr.DrawImage(img, nx, ny, w, h);
            if (n === 9) return st.gr.DrawImage(img, nx, ny, w, h, sx, sy, sw, sh);
            if (n === 11) return st.gr.DrawImage(img, nx, ny, w, h, sx, sy, sw, sh, angle, alpha);
            var a = argShift(arguments, 1, st.ox);
            if (a.length > 2 && typeof a[2] === 'number') a[2] += st.oy;
            return st.gr.DrawImage.apply(st.gr, a);
        },
        GdiDrawText: function (text, font, color, x, y, w, h, flags) {
            if (arguments.length === 8) {
                var gx = (typeof x === 'number' && isFinite(x)) ? x + st.ox : x;
                var gy = (typeof y === 'number' && isFinite(y)) ? y + st.oy : y;
                return st.gr.GdiDrawText(text, font, color, gx, gy, w, h, flags);
            }
            var a = argShift(arguments, 3, st.ox);
            if (a.length > 4 && typeof a[4] === 'number') a[4] += st.oy;
            return st.gr.GdiDrawText.apply(st.gr, a);
        },
        DrawText: function (text, font, color, x, y, w, h, flags) {
            if (arguments.length === 8) {
                var tx = (typeof x === 'number' && isFinite(x)) ? x + st.ox : x;
                var ty = (typeof y === 'number' && isFinite(y)) ? y + st.oy : y;
                return st.gr.DrawText(text, font, color, tx, ty, w, h, flags);
            }
            var a = argShift(arguments, 3, st.ox);
            if (a.length > 4 && typeof a[4] === 'number') a[4] += st.oy;
            return st.gr.DrawText.apply(st.gr, a);
        },
        DrawString: function (text, font, color, x, y, w, h, flags) {
            if (arguments.length === 8) {
                var sx2 = (typeof x === 'number' && isFinite(x)) ? x + st.ox : x;
                var sy2 = (typeof y === 'number' && isFinite(y)) ? y + st.oy : y;
                return st.gr.DrawString(text, font, color, sx2, sy2, w, h, flags);
            }
            var a = argShift(arguments, 3, st.ox);
            if (a.length > 4 && typeof a[4] === 'number') a[4] += st.oy;
            return st.gr.DrawString.apply(st.gr, a);
        },
        GdiAlphaBlend: function () {
            var a = argShift(arguments, 1, st.ox);
            if (a.length > 2 && typeof a[2] === 'number') a[2] += st.oy;
            return st.gr.GdiAlphaBlend.apply(st.gr, a);
        },
        GdiDrawBitmap: function () {
            var a = argShift(arguments, 1, st.ox);
            if (a.length > 2 && typeof a[2] === 'number') a[2] += st.oy;
            return st.gr.GdiDrawBitmap.apply(st.gr, a);
        },
        PushClip: function (x, y, w, h) {
            return st.gr.PushClip(x + st.ox, y + st.oy, w, h);
        },
        PopClip: function () {
            return st.gr.PopClip();
        },
        CalcTextWidth: function () {
            return st.gr.CalcTextWidth.apply(st.gr, arguments);
        },
        CalcTextHeight: function () {
            return st.gr.CalcTextHeight.apply(st.gr, arguments);
        },
        EstimateLineWrap: function () {
            return st.gr.EstimateLineWrap.apply(st.gr, arguments);
        },
        SetSmoothingMode: function () {
            return st.gr.SetSmoothingMode.apply(st.gr, arguments);
        },
        SetTextRenderingHint: function () {
            return st.gr.SetTextRenderingHint.apply(st.gr, arguments);
        },
        SetInterpolationMode: function () {
            return st.gr.SetInterpolationMode.apply(st.gr, arguments);
        },
        _emGetNativeGraphics: function () {
            return st.gr ? { gr: st.gr, ox: st.ox, oy: st.oy } : null;
        }
    };
    var proxy = new Proxy(g, {
        get: function (t, p) {
            if (p in t) return t[p];
            var val;
            try { val = st.gr ? st.gr[p] : undefined; } catch (e0) { return undefined; }
            if (typeof val === 'function') {
                return function () { return val.apply(st.gr, arguments); };
            }
            return val;
        }
    });
    v._og = proxy;
    return proxy;
}

/* ---------------------------- layout ---------------------------- */

function emPushEntry(entries, name, x, y, w, h) {
    x = Math.round(x);
    y = Math.round(y);
    w = Math.round(w);
    h = Math.round(h);
    if (w < 1 || h < 1) return;
    entries.push({ name: name, x: x, y: y, w: w, h: h });
}

function emFindEntry(entries, name) {
    for (var i = 0; i < entries.length; ++i) {
        if (entries[i].name === name) return entries[i];
    }
    return null;
}

function emEnsureViewForEntry(e) {
    var v = EM_VIEWS[e.name];
    if (v) return { v: v, created: false };
    v = {
        name: e.name,
        active: true,
        x: e.x, y: e.y, w: e.w, h: e.h,
        cb: null,
        created: false,
        failed: false,
        needsPaint: true,
        img: null,
        _tt: null
    };
    EM_VIEWS[e.name] = v;
    EM_VIEW_LIST.push(v);
    emCreateView(v);
    return { v: v, created: true };
}

function emLayoutEntries(hw, hh, mode, effectiveMode) {
    var entries = [];
    var fullW = emFullWidth();
    if (effectiveMode === 0) {
        var left = 0;
        if (emPSetting('libraryfilter_state', 1)) {
            try { left = eolePanelWidthPx('l', fullW); } catch (e0) { left = 0; }
            left = Math.min(left, hw * 0.6);
        }
        left = Math.max(0, Math.min(hw, Math.round(left)));
        var leftName = emPSetting('librarytree', 1) ? 'LibraryTree' : 'LibraryFilter';
        if (left > 0 && hw - left > 0) {
            emPushEntry(entries, leftName, 0, 0, left, hh);
            emPushEntry(entries, 'GraphicBrowser', left, 0, hw - left, hh);
        } else {
            emPushEntry(entries, 'GraphicBrowser', 0, 0, hw, hh);
        }
    } else if (effectiveMode === 1) {
        var manager = 0;
        try { manager = eolePanelWidthPx('m', fullW); } catch (e1) { manager = 0; }
        manager = Math.min(manager, hw * 0.6);
        manager = Math.max(0, Math.min(hw, Math.round(manager)));
        if (manager < 8 && hw > 200) manager = Math.round(hw * 0.2);
        if (manager > 0 && hw - manager > 0) {
            emPushEntry(entries, 'SmoothPlaylistManager', 0, 0, manager, hh);
        }
        var areaX = manager;
        var areaW = hw - manager;
        if (areaW > 0) {
            var filterMode = emPSetting('filters_panel_state', 3);
            var headerH = filterMode === 5 ? 0 : 32;
            if (headerH > hh - 1) headerH = 0;
            if (headerH > 0 && hh - headerH > 0) {
                emPushEntry(entries, 'PlaylistHeader', areaX, 0, areaW, headerH);
            }
            var bottomH = hh - headerH;
            if (bottomH > 0) {
                emPushEntry(entries, 'BottomPlaylist', areaX, headerH, areaW, bottomH);
            }
        }
    } else if (effectiveMode === 2) {
        var lyricsSetting = emPSetting('lyrics_state', 5);
        var lyricsWidth = lyricsSetting === 11 ? hw : hw * lyricsSetting / 10;
        var ratio = -1, preset = -1;
        try { ratio = Number(EM_HOST_WIN.GetProperty(EM_PROP_LYRICS_RATIO, -1)); } catch (e2) { ratio = -1; }
        try { preset = Number(EM_HOST_WIN.GetProperty(EM_PROP_LYRICS_PRESET, -1)); } catch (e3) { preset = -1; }
        if (lyricsSetting > 0 && preset === lyricsSetting && ratio > 0 && ratio <= 1) {
            lyricsWidth = hw * Math.max(0.1, Math.min(1, ratio));
        }
        if (!(lyricsSetting > 0)) lyricsWidth = 0;
        lyricsWidth = Math.max(0, Math.min(hw, Math.round(lyricsWidth)));
        var bioW = hw - lyricsWidth;
        if (bioW > 0) emPushEntry(entries, 'Biography', 0, 0, bioW, hh);
        if (lyricsWidth > 0) emPushEntry(entries, 'LyricsPanel', bioW, 0, lyricsWidth, hh);
    } else if (effectiveMode === 3) {
        emPushEntry(entries, 'Lxbox', 0, 0, hw, hh);
    } else if (effectiveMode === 6) {
        emPushEntry(entries, 'ThemeSettings', 0, 0, hw, hh);
    }
    return entries;
}

function emComputeSplitters(entries, effectiveMode, hw, hh) {
    var splits = [];
    if (effectiveMode === 0) {
        var leftEntry = emFindEntry(entries, 'LibraryTree') || emFindEntry(entries, 'LibraryFilter');
        if (leftEntry && leftEntry.x === 0 && leftEntry.w < hw) {
            splits.push({ kind: 'l', x: leftEntry.w, y0: 0, y1: hh });
        }
    } else if (effectiveMode === 1) {
        var managerEntry = emFindEntry(entries, 'SmoothPlaylistManager');
        if (managerEntry && managerEntry.x === 0 && managerEntry.w < hw) {
            splits.push({ kind: 'm', x: managerEntry.w, y0: 0, y1: hh });
        }
    } else if (effectiveMode === 2) {
        var bioEntry = emFindEntry(entries, 'Biography');
        var lyrEntry = emFindEntry(entries, 'LyricsPanel');
        if (bioEntry && lyrEntry) {
            splits.push({ kind: 'lyrics', x: lyrEntry.x, y0: 0, y1: hh });
        }
    }
    return splits;
}

function emRelayout(force) {
    if (!EM_READY && !force) return;
    if (emHostMinimized()) return;
    if (EM_IN_LAYOUT) {
        EM_REPAINT_AFTER_LAYOUT = true;
        return;
    }
    var hw = emHostW();
    var hh = emHostH();
    if (hw < 1 || hh < 1) return;
    var mode = emMode();
    var mini = emMini() !== 0;
    var visible = emHostVisible();
    var effectiveMode = -1;
    var entries = [];
    if (!mini) {
        if (emIntegratedMode(mode)) {
            effectiveMode = mode;
            entries = emLayoutEntries(hw, hh, mode, effectiveMode);
        } else if (visible) {
            /* Lxbox / MilkDrop / video 回退：宿主仍按媒体库视图显示 */
            effectiveMode = 0;
            entries = emLayoutEntries(hw, hh, 0, effectiveMode);
        }
    }
    var sig = effectiveMode + '|' + hw + 'x' + hh + '|';
    for (var si = 0; si < entries.length; ++si) {
        sig += entries[si].name + ':' + entries[si].x + ',' + entries[si].y + ',' + entries[si].w + ',' + entries[si].h + ';';
    }
    if (!force && sig === EM_LAYOUT_SIG) return;

    EM_IN_LAYOUT = true;
    var layoutChanged = (sig !== EM_LAYOUT_SIG);
    var replayLibTag = false;
    try {
        var newByName = {};
        for (var ei = 0; ei < entries.length; ++ei) newByName[entries[ei].name] = entries[ei];

        for (var vi = 0; vi < EM_VIEW_LIST.length; ++vi) {
            var oldV = EM_VIEW_LIST[vi];
            if (oldV && oldV.active && !newByName[oldV.name]) {
                emDeactivateView(oldV);
            }
        }

        for (var i = 0; i < entries.length; ++i) {
            var e = entries[i];
            var ensured = emEnsureViewForEntry(e);
            var v = ensured.v;
            if (!v) continue;
            if (v.failed) continue;
            var wasActive = v.active;
            var oldW = v.w, oldH = v.h;
            var oldX = v.x, oldY = v.y;
            v.x = e.x; v.y = e.y; v.w = e.w; v.h = e.h;
            if (!wasActive) v.active = true;

            if (ensured.created) {
                if (e.name === 'LibraryFilter' && EM_LIB_TAG_PENDING > 0) replayLibTag = true;
                emViewCall(v, 'on_size', [e.w, e.h]);
                emViewCall(v, 'on_visibility_changed', [true]);
                v.needsPaint = true;
            } else if (!wasActive) {
                emViewCall(v, 'on_size', [e.w, e.h]);
                emViewCall(v, 'on_visibility_changed', [true]);
                v.needsPaint = true;
            } else if (oldW !== e.w || oldH !== e.h) {
                emViewCall(v, 'on_size', [e.w, e.h]);
                v.needsPaint = true;
            } else if (oldX !== e.x || oldY !== e.y) {
                v.needsPaint = true;
            }
        }

        if (!EM_FOCUS_VIEW || !newByName[EM_FOCUS_VIEW.name] || !EM_FOCUS_VIEW.active) {
            EM_FOCUS_VIEW = null;
            for (var fi = 0; fi < entries.length; ++fi) {
                var fv = EM_VIEWS[entries[fi].name];
                if (fv && fv.active && !fv.failed) {
                    EM_FOCUS_VIEW = fv;
                    break;
                }
            }
        }
        if (EM_HOVER_VIEW && !EM_HOVER_VIEW.active) EM_HOVER_VIEW = null;
        if (EM_CAPTURE_VIEW && !EM_CAPTURE_VIEW.active) EM_CAPTURE_VIEW = null;

        EM_ACTIVE_LAYOUT = entries;
        EM_SPLITTERS = emComputeSplitters(entries, effectiveMode, hw, hh);
        EM_LAYOUT_SIG = sig;
        EM_EFFECTIVE_MODE = effectiveMode;
    } catch (eLay) {
        emLog('layout: ' + ((eLay && eLay.message) ? eLay.message : eLay));
    } finally {
        EM_IN_LAYOUT = false;
    }
    if (replayLibTag && EM_LIB_TAG_PENDING > 0) {
        try { if (typeof fw_notify === 'function') fw_notify('libraryFilter_tagMode', EM_LIB_TAG_PENDING); } catch (eLT) {   }
    }
    if (layoutChanged || force || EM_REPAINT_AFTER_LAYOUT) {
        EM_REPAINT_AFTER_LAYOUT = false;
        try { EM_HOST_WIN.Repaint(); } catch (eRP) {   }
    }
}

function emScheduleRelayout(delay) {
    if (!EM_READY) return;
    try {
        if (EM_LAYOUT_TIMER) {
            try { EM_HOST_WIN.ClearTimeout(EM_LAYOUT_TIMER); } catch (e0) {   }
            EM_LAYOUT_TIMER = 0;
        }
        EM_LAYOUT_TIMER = EM_HOST_WIN.SetTimeout(function () {
            EM_LAYOUT_TIMER = 0;
            try { emRelayout(false); } catch (e1) {
                emLog('relayout: ' + ((e1 && e1.message) ? e1.message : e1));
            }
        }, delay || 0);
    } catch (e2) {   }
}

/* ---------------------------- input routing ---------------------------- */

function emHitView(x, y) {
    for (var i = 0; i < EM_ACTIVE_LAYOUT.length; ++i) {
        var e = EM_ACTIVE_LAYOUT[i];
        if (x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h) {
            var v = EM_VIEWS[e.name];
            if (v && v.active && !v.failed) return v;
        }
    }
    return null;
}

function emBorderResizeOn() {
    try { if (typeof eoleBorderResizeEnabled === 'function') return !!eoleBorderResizeEnabled(); } catch (eBR0) {   }
    return true;
}

function emSplitterLineColor() {
    try {
        if (typeof get_colors_global === 'function') {
            get_colors_global(typeof fw_isDark === 'function' ? !!fw_isDark() : false);
        }
        if (typeof colors !== 'undefined' && colors && colors.dragdrop_marker_line !== undefined && colors.dragdrop_marker_line !== null) {
            return colors.dragdrop_marker_line;
        }
    } catch (eSLC) {   }
    return 0x88ffffff;
}

function emInvalidateSplitter(sp) {
    if (!sp) return;
    try {
        if (EM_HOST_WIN && EM_HOST_WIN.RepaintRect) {
            EM_HOST_WIN.RepaintRect(Math.max(0, Math.round(sp.x) - 1), Math.max(0, Math.round(sp.y0)), 3, Math.max(1, Math.round(sp.y1 - sp.y0)));
            return;
        }
    } catch (eIS0) {   }
    try { if (EM_HOST_WIN && EM_HOST_WIN.Repaint) EM_HOST_WIN.Repaint(); } catch (eIS1) {   }
}

function emBoundaryAt(x, y) {
    if (!emBorderResizeOn()) return null;
    for (var i = 0; i < EM_SPLITTERS.length; ++i) {
        var s = EM_SPLITTERS[i];
        if (y >= s.y0 && y <= s.y1 && Math.abs(x - s.x) <= 10) return s;
    }
    return null;
}

function emSetCursor(id) {
    try { EM_HOST_WIN.SetCursor(id); } catch (e0) {   }
}

function emArrowCursor() {
    return (typeof IDC_ARROW !== 'undefined') ? IDC_ARROW : 32512;
}

function emSizeWeCursor() {
    return (typeof IDC_SIZEWE !== 'undefined') ? IDC_SIZEWE : 32644;
}

function emLeaveHover() {
    if (EM_HOVER_VIEW) {
        var v = EM_HOVER_VIEW;
        EM_HOVER_VIEW = null;
        try { if (v._tt) v._tt.Deactivate(); } catch (e0) {   }
        emViewCall(v, 'on_mouse_leave', []);
    }
}

function emWritePctLive(side, pct) {
    try {
        var d = eolePctRead();
        pct = eolePctClamp(pct, 40);
        var old = eolePctSide(d, side);
        if (Math.abs(pct - old) < 0.05) return false;
        eolePctSetSide(d, side, pct);
        try { g_eolePct = d; } catch (eG) {   }
        try { utils.WriteTextFile(EOL_PCT_PATH, JSON.stringify({ l: d.l, r: d.r, m: d.m })); } catch (eW) {   }
        try {
            var sigM = Math.round(d.l) + ',' + Math.round(d.m) + ',' + Math.round(d.r);
            if (emWritePctLive._sig !== sigM) {
                emWritePctLive._sig = sigM;
                fw_notify('eole_panel_pct', [d.l, d.r, d.m]);
            }
        } catch (ePctM) {   }
        return true;
    } catch (e0) {
        return false;
    }
}

function emStartSplitDrag(sp, x, y) {
    if (!sp || !emBorderResizeOn()) return false;
    emLeaveHover();
    EM_HOVER_SPLITTER = sp;
    EM_BOUNDARY_HOVER = true;
    emInvalidateSplitter(sp);
    emSetCursor(emSizeWeCursor());
    if (sp.kind === 'l' || sp.kind === 'm') {
        EM_SPLIT_DRAG = { kind: sp.kind, offset: x - sp.x };
    } else if (sp.kind === 'lyrics') {
        var preset = emPSetting('lyrics_state', 5);
        EM_SPLIT_DRAG = { kind: 'lyrics', offset: x - sp.x, preset: preset, lastRatio: -1 };
    }
    return true;
}

function emSplitMove(x, m) {
    var d = EM_SPLIT_DRAG;
    if (!d) return;
    if (typeof m === 'number' && !(m & 1)) {
        emEndSplitDrag();
        return;
    }
    var hw = emHostW();
    if (hw < 1) return;
    if (d.kind === 'l' || d.kind === 'm') {
        var fullW = emFullWidth();
        var px = x - d.offset;
        var pct = px / Math.max(1, fullW) * 100;
        var changed = emWritePctLive(d.kind === 'l' ? 'l' : 'm', pct);
        if (changed) emRelayout(false);
    } else if (d.kind === 'lyrics') {
        var newWidth = hw - x + d.offset;
        var ratio = newWidth / Math.max(1, hw);
        ratio = Math.max(0.1, Math.min(1, ratio));
        if (d.lastRatio > 0 && Math.abs(ratio - d.lastRatio) < 0.001) return;
        d.lastRatio = ratio;
        try {
            EM_HOST_WIN.SetProperty(EM_PROP_LYRICS_RATIO, ratio);
            EM_HOST_WIN.SetProperty(EM_PROP_LYRICS_PRESET, d.preset);
        } catch (eP) {   }
        emRelayout(false);
    }
}

function emEndSplitDrag() {
    var d = EM_SPLIT_DRAG;
    var oldSp = EM_HOVER_SPLITTER;
    EM_SPLIT_DRAG = null;
    EM_BOUNDARY_HOVER = false;
    EM_HOVER_SPLITTER = null;
    emInvalidateSplitter(oldSp);
    if (!d) return;
    if (d.kind === 'l' || d.kind === 'm') {
        try {
            var dd = eolePctRead();
            if (typeof fw_notify === 'function') fw_notify('eole_panel_pct', [dd.l, dd.r, dd.m]);
        } catch (e0) {   }
    }
    try { emSetCursor(emArrowCursor()); } catch (e1) {   }
}

function emRouteMouse(name, x, y, m) {
    var v = emHitView(x, y);
    if (!v) return undefined;
    return emViewCall(v, name, [x - v.x, y - v.y, m]);
}

function on_mouse_move(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) {
        emSplitMove(x, m);
        return true;
    }
    if (EM_CAPTURE_VIEW) {
        var cv = EM_CAPTURE_VIEW;
        if (cv.active && !(typeof m === 'number' && !(m & 1))) {
            return emViewCall(cv, 'on_mouse_move', [x - cv.x, y - cv.y, m]);
        }
        EM_CAPTURE_VIEW = null;
    }
    var sp = emBoundaryAt(x, y);
    if (sp) {
        if (EM_HOVER_VIEW) emLeaveHover();
        if (EM_HOVER_SPLITTER !== sp) {
            emInvalidateSplitter(EM_HOVER_SPLITTER);
            EM_HOVER_SPLITTER = sp;
            emInvalidateSplitter(sp);
        }
        EM_BOUNDARY_HOVER = true;
        emSetCursor(emSizeWeCursor());
        return true;
    }
    if (EM_BOUNDARY_HOVER || EM_HOVER_SPLITTER) {
        emInvalidateSplitter(EM_HOVER_SPLITTER);
        EM_HOVER_SPLITTER = null;
        EM_BOUNDARY_HOVER = false;
        emSetCursor(emArrowCursor());
    }
    var v = emHitView(x, y);
    if (v !== EM_HOVER_VIEW) {
        if (EM_HOVER_VIEW) emLeaveHover();
        EM_HOVER_VIEW = v;
    }
    if (v) return emViewCall(v, 'on_mouse_move', [x - v.x, y - v.y, m]);
    return undefined;
}

function on_mouse_lbtn_down(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) emEndSplitDrag();
    var sp = emBoundaryAt(x, y);
    if (sp) return emStartSplitDrag(sp, x, y);
    var v = emHitView(x, y);
    if (!v) return false;
    EM_FOCUS_VIEW = v;
    EM_HOVER_VIEW = v;
    EM_CAPTURE_VIEW = v;
    /* 同步一次悬停状态，避免布局切换后点击坐标未被视图的 cursor/hover 状态记录 */
    try { emViewCall(v, 'on_mouse_move', [x - v.x, y - v.y, m]); } catch (ePM0) {   }
    return emViewCall(v, 'on_mouse_lbtn_down', [x - v.x, y - v.y, m]);
}

function on_mouse_lbtn_up(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) {
        emEndSplitDrag();
        return true;
    }
    var v = EM_CAPTURE_VIEW || emHitView(x, y);
    EM_CAPTURE_VIEW = null;
    if (!v) return false;
    return emViewCall(v, 'on_mouse_lbtn_up', [x - v.x, y - v.y, m]);
}

function on_mouse_lbtn_dblclk(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) emEndSplitDrag();
    var v = emHitView(x, y);
    if (!v) return false;
    EM_FOCUS_VIEW = v;
    EM_HOVER_VIEW = v;
    try { emViewCall(v, 'on_mouse_move', [x - v.x, y - v.y, m]); } catch (ePM1) {   }
    return emViewCall(v, 'on_mouse_lbtn_dblclk', [x - v.x, y - v.y, m]);
}

function on_mouse_rbtn_down(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) return true;
    var v = emHitView(x, y);
    if (!v) return false;
    EM_FOCUS_VIEW = v;
    EM_HOVER_VIEW = v;
    return emViewCall(v, 'on_mouse_rbtn_down', [x - v.x, y - v.y, m]);
}

function on_mouse_rbtn_up(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) return true;
    return emRouteMouse('on_mouse_rbtn_up', x, y, m);
}

function on_mouse_rbtn_dblclk(x, y, m) {
    if (EM_SPLIT_DRAG) return true;
    return emRouteMouse('on_mouse_rbtn_dblclk', x, y, m);
}

function on_mouse_mbtn_down(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) return true;
    var v = emHitView(x, y);
    if (!v) return false;
    EM_FOCUS_VIEW = v;
    EM_HOVER_VIEW = v;
    return emViewCall(v, 'on_mouse_mbtn_down', [x - v.x, y - v.y, m]);
}

function on_mouse_mbtn_up(x, y, m) {
    EM_LAST_MX = x; EM_LAST_MY = y;
    if (EM_SPLIT_DRAG) return true;
    return emRouteMouse('on_mouse_mbtn_up', x, y, m);
}

function on_mouse_mbtn_dblclk(x, y, m) {
    if (EM_SPLIT_DRAG) return true;
    return emRouteMouse('on_mouse_mbtn_dblclk', x, y, m);
}

function on_mouse_leave() {
    if (EM_SPLIT_DRAG) {
        /* keep drag state; JSplitter will still send up/move while captured */
    }
    emLeaveHover();
    if (EM_HOVER_SPLITTER) {
        emInvalidateSplitter(EM_HOVER_SPLITTER);
        EM_HOVER_SPLITTER = null;
    }
    EM_BOUNDARY_HOVER = false;
    if (!EM_SPLIT_DRAG) emSetCursor(emArrowCursor());
}

function on_mouse_wheel(step) {
    var v = EM_CAPTURE_VIEW || EM_HOVER_VIEW;
    if (!v && EM_LAST_MX >= 0) v = emHitView(EM_LAST_MX, EM_LAST_MY);
    if (!v || !v.active) return false;
    return emViewCall(v, 'on_mouse_wheel', [step]);
}

function on_mouse_wheel_h(step) {
    var v = EM_CAPTURE_VIEW || EM_HOVER_VIEW;
    if (!v && EM_LAST_MX >= 0) v = emHitView(EM_LAST_MX, EM_LAST_MY);
    if (!v || !v.active) return false;
    return emViewCall(v, 'on_mouse_wheel_h', [step]);
}

function emFocusTarget() {
    if (EM_FOCUS_VIEW && EM_FOCUS_VIEW.active && !EM_FOCUS_VIEW.failed) return EM_FOCUS_VIEW;
    for (var i = 0; i < EM_VIEW_LIST.length; ++i) {
        var v = EM_VIEW_LIST[i];
        if (v && v.active && !v.failed) {
            EM_FOCUS_VIEW = v;
            return v;
        }
    }
    return null;
}

function on_key_down(vkey) {
    var v = emFocusTarget();
    if (!v) return false;
    return emViewCall(v, 'on_key_down', [vkey]);
}

function on_key_up(vkey) {
    var v = emFocusTarget();
    if (!v) return false;
    return emViewCall(v, 'on_key_up', [vkey]);
}

function on_char(code) {
    var v = emFocusTarget();
    if (!v) return false;
    return emViewCall(v, 'on_char', [code]);
}

function on_ime_start() {
    var v = emFocusTarget();
    if (!v) return;
    emViewCall(v, 'on_ime_start', []);
}

function on_ime_update(text, cursor) {
    var v = emFocusTarget();
    if (!v) return;
    emViewCall(v, 'on_ime_update', [text, cursor]);
}

function on_ime_end() {
    var v = emFocusTarget();
    if (!v) return;
    emViewCall(v, 'on_ime_end', []);
}

function on_focus(is_focused) {
    if (!is_focused) {
        if (EM_SPLIT_DRAG) { try { emEndSplitDrag(); } catch (eFoc0) {   } }
        EM_CAPTURE_VIEW = null;
    }
    var v = emFocusTarget();
    if (!v) return;
    emViewCall(v, 'on_focus', [is_focused]);
}

function on_drag_enter(action, x, y, mask) {
    var v = emHitView(x, y);
    EM_DRAG_VIEW = v;
    if (!v) return 0;
    return emViewCall(v, 'on_drag_enter', [action, x - v.x, y - v.y, mask]);
}

function on_drag_over(action, x, y, mask) {
    var v = emHitView(x, y);
    if (v) EM_DRAG_VIEW = v;
    else v = EM_DRAG_VIEW;
    if (!v) return 0;
    return emViewCall(v, 'on_drag_over', [action, x - v.x, y - v.y, mask]);
}

function on_drag_drop(action, x, y, mask) {
    var v = emHitView(x, y) || EM_DRAG_VIEW;
    EM_DRAG_VIEW = null;
    if (!v) return 0;
    return emViewCall(v, 'on_drag_drop', [action, x - v.x, y - v.y, mask]);
}

function on_drag_leave() {
    var v = EM_DRAG_VIEW;
    EM_DRAG_VIEW = null;
    if (v) emViewCall(v, 'on_drag_leave', []);
}

/* ---------------------------- host events ---------------------------- */

function on_paint(gr, x, y, width, height, rects) {
    var emMainOpaque = false;
    try { if (typeof fw_syncMainSurface === 'function') emMainOpaque = fw_syncMainSurface(); } catch (eEMSM) { emMainOpaque = false; }
    if (emMainOpaque) {
        var emBaseW = emHostW() || width || 0;
        var emBaseH = emHostH() || height || 0;
        try { if (typeof fw_paintMainBase === 'function') fw_paintMainBase(gr, emBaseW, emBaseH); } catch (eEMBase) {   }
    }
    if (!EM_ACTIVE_LAYOUT.length) return;
    for (var i = 0; i < EM_ACTIVE_LAYOUT.length; ++i) {
        var e = EM_ACTIVE_LAYOUT[i];
        var v = EM_VIEWS[e.name];
        if (!v || !v.active || v.failed || !v.cb || typeof v.cb.on_paint !== 'function') continue;
        var vw = Math.max(1, Math.floor(v.w));
        var vh = Math.max(1, Math.floor(v.h));
        var vx = Math.round(e.x), vy = Math.round(e.y);
        var clipped = false;
        try { gr.PushClip(vx, vy, Math.round(e.w), Math.round(e.h)); clipped = true; } catch (eClip) {   }
        try {
            var og = emGetOffsetGraphics(v);
            v._ogState.gr = gr;
            v._ogState.ox = vx;
            v._ogState.oy = vy;
            v.cb.on_paint(og, 0, 0, vw, vh, null);
        } catch (ePaint) {
            emLogError(v, 'on_paint', ePaint);
        } finally {
            v._ogState.gr = null;
            if (clipped) { try { gr.PopClip(); } catch (ePop) {   } }
        }
    }
    try {
        if (emBorderResizeOn()) {
            var lineSp = null;
            if (EM_SPLIT_DRAG) {
                for (var si = 0; si < EM_SPLITTERS.length; ++si) {
                    if (EM_SPLITTERS[si].kind === EM_SPLIT_DRAG.kind) { lineSp = EM_SPLITTERS[si]; break; }
                }
            }
            if (lineSp) {
                var lx = Math.round(lineSp.x);
                var ly = Math.max(0, Math.round(lineSp.y0));
                var lh = Math.max(1, Math.round(lineSp.y1 - lineSp.y0));
                gr.FillSolidRect(lx, ly, 1, lh, emSplitterLineColor());
            }
        }
    } catch (eSLine) {   }
}

function on_size(width, height) {
    if (!EM_READY) return;
    if (emHostMinimized()) {
        EM_WAS_MINIMIZED = true;
        return;
    }
    if (EM_WAS_MINIMIZED) {
        EM_WAS_MINIMIZED = false;
        emScheduleRelayout(30);
        return;
    }
    try { emRelayout(false); } catch (e0) { emLog('on_size: ' + ((e0 && e0.message) ? e0.message : e0)); }
}

function on_visibility_changed(is_visible) {
    if (!EM_READY) return;
    var vis = (is_visible !== false);
    if (vis === EM_LAST_VIS) return;
    EM_LAST_VIS = vis;
    if (!vis) {
        if (emHostMinimized()) EM_WAS_MINIMIZED = true;
    } else if (EM_WAS_MINIMIZED) {
        EM_WAS_MINIMIZED = false;
        emScheduleRelayout(30);
    } else {
        try { emRelayout(false); } catch (e0) {   }
    }
    for (var i = 0; i < EM_VIEW_LIST.length; ++i) {
        var v = EM_VIEW_LIST[i];
        if (v && v.active && !v.failed && v.cb) {
            emViewCall(v, 'on_visibility_changed', [vis]);
        }
    }
}

function on_script_unload() {
    for (var i = 0; i < EM_VIEW_LIST.length; ++i) {
        var v = EM_VIEW_LIST[i];
        try { if (v._tt) v._tt.Deactivate(); } catch (e0) {   }
        emViewCall(v, 'on_script_unload', []);
        if (v && v._intervals) {
            for (var ii = 0; ii < v._intervals.length; ++ii) {
                try { EM_HOST_WIN.ClearInterval(v._intervals[ii]); } catch (eIv) {   }
            }
            v._intervals = [];
        }
        v.active = false;
    }
    EM_ACTIVE_LAYOUT = [];
    EM_SPLITTERS = [];
}

function on_colours_changed() { emBroadcast('on_colours_changed', []); }
function on_font_changed() { emBroadcast('on_font_changed', []); }
function on_metadb_changed(handle_list, fromhook) { emBroadcast('on_metadb_changed', [handle_list, fromhook]); }
function on_library_items_added(handle_list) { emBroadcast('on_library_items_added', [handle_list]); }
function on_library_items_removed(handle_list) { emBroadcast('on_library_items_removed', [handle_list]); }
function on_playback_new_track(handle) { emBroadcast('on_playback_new_track', [handle]); }
function on_playback_starting(cmd, is_paused) { emBroadcast('on_playback_starting', [cmd, is_paused]); }
function on_playback_start() { emBroadcast('on_playback_start', []); }
function on_playback_stop(reason) { emBroadcast('on_playback_stop', [reason]); }
function on_playback_pause(state) { emBroadcast('on_playback_pause', [state]); }
function on_playback_seek(time) { emBroadcast('on_playback_seek', [time]); }
function on_playback_time(time) { emBroadcastActive('on_playback_time', [time]); }
function on_playback_dynamic_info_track() { emBroadcast('on_playback_dynamic_info_track', []); }
function on_playlist_switch() { emBroadcast('on_playlist_switch', []); }
function on_playlists_changed() { emBroadcast('on_playlists_changed', []); }
function on_playlist_items_added(playlistIndex) { emBroadcast('on_playlist_items_added', [playlistIndex]); }
function on_playlist_items_removed(playlistIndex, newCount) { emBroadcast('on_playlist_items_removed', [playlistIndex, newCount]); }
function on_playlist_items_replaced(playlistIndex) { emBroadcast('on_playlist_items_replaced', [playlistIndex]); }
function on_playlist_items_reordered(playlistIndex) { emBroadcast('on_playlist_items_reordered', [playlistIndex]); }
function on_playlist_items_selection_change() { emBroadcastArgs('on_playlist_items_selection_change', arguments); }
function on_playlist_item_ensure_visible() { emBroadcastArgs('on_playlist_item_ensure_visible', arguments); }
function on_item_focus_change(playlistIndex, from, to) { emBroadcast('on_item_focus_change', [playlistIndex, from, to]); }
function on_item_selection_change() { emBroadcastArgs('on_item_selection_change', arguments); }
function on_get_album_art_done(handle, art_id, image, image_path) { emBroadcast('on_get_album_art_done', [handle, art_id, image, image_path]); }
function on_load_image_done(cookie, image, image_path) { emBroadcast('on_load_image_done', [cookie, image, image_path]); }

/* ---------------------------- host bus / init ---------------------------- */

function emApplySyncedFont(val) {
    var fa = Number(val);
    if (!isFinite(fa)) return false;
    var cur = 0;
    try { cur = Number(EM_HOST_WIN.GetProperty('全局·字体调整', 0)); } catch (e0) { cur = 0; }
    var changed = (fa !== cur);
    if (changed) {
        try { EM_HOST_WIN.SetProperty('全局·字体调整', fa); } catch (e1) {   }
    }
    EM_FONT_SYNCED = true;
    if (EM_FONT_WAIT_TIMER) {
        try { EM_HOST_WIN.ClearTimeout(EM_FONT_WAIT_TIMER); } catch (e2) {   }
        EM_FONT_WAIT_TIMER = 0;
    }
    if (EM_READY && !EM_IN_LAYOUT) {
        if (EM_ACTIVE_LAYOUT.length && EM_VIEW_LIST.length) {
            if (changed) {
                try { if (typeof fw_notify === 'function') fw_notify('set_font', fa); } catch (e3) {   }
            }
            try { emRelayout(true); } catch (e4) {   }
        } else {
            try { emRelayout(true); } catch (e5) {   }
        }
    }
    return changed;
}

function fw_onBusMessage(name, info) {
    var needLayout = false;
    if (name === 'eole_main_font_value') {
        emApplySyncedFont(info);
        return;
    }
    if (name === 'eole_main_metrics') {
        var mw = 0, mf = null;
        try {
            if (info && info.length) {
                mw = Number(info[0]);
                if (info.length > 2) mf = Number(info[2]);
            }
        } catch (eMet0) { mw = 0; mf = null; }
        if (mf !== null && isFinite(mf) && !EM_FONT_SYNCED) emApplySyncedFont(mf);
        if (mw > 0 && Math.abs(mw - EM_FULL_W) > 0.5) {
            EM_FULL_W = mw;
            emScheduleRelayout(0);
        }
        return;
    }
    try {
        if (name === 'libraryFilter_tagMode') {
            var emTm = Number(info);
            if (isFinite(emTm) && emTm > 0) EM_LIB_TAG_PENDING = emTm;
            return;
        }
        if (name === 'eole_panel_pct') {
            try {
                var npL = Number(info[0]), npR = Number(info[1]), npM = Number(info[2]);
                if (isFinite(npL) && isFinite(npR) && isFinite(npM)) {
                    var oldM = 20;
                    try { oldM = Number(g_eolePct ? g_eolePct.m : eolePctRead().m); } catch (ePctO) { oldM = 20; }
                    g_eolePct = { l: npL, r: npR, m: npM };
                    if (Math.abs(oldM - npM) > 0.05) needLayout = true;
                }
            } catch (ePctU) {   }
            if (needLayout) emScheduleRelayout(0);
            return;
        }
        if (name === 'main_panel_state' || name === 'layout_state' || name === 'interface_scaling_mode' ||
            name === 'libraryfilter_state' || name === 'librarytree' || name === 'lyrics_state' ||
            name === 'filters_panel_state' || name === 'eole_layout') {
            needLayout = true;
        }
        if (typeof syncStateFromNotify === 'function') syncStateFromNotify(name, info);
        if (typeof fw_onNotify === 'function') fw_onNotify(name, info);
    } catch (e0) {
        emLog('bus ' + name + ': ' + ((e0 && e0.message) ? e0.message : e0));
    }
    if (needLayout) emScheduleRelayout(0);
}

function emHostInit() {
    if (EM_READY) return;
    EM_READY = true;
    try {
        /* 合并属性存储后避免歌词面板旧版一次性迁移改动全局字体调整 */
        if (!EM_HOST_WIN.GetProperty('歌词·字体调整已对齐', false)) {
            EM_HOST_WIN.SetProperty('歌词·字体调整已对齐', true);
        }
    } catch (eInitProp) {   }
    try {
        if (typeof fw_notify === 'function') fw_notify('eole_main_font_query', true);
    } catch (eFontQ) {   }
    if (EM_FONT_SYNCED) {
        try { emRelayout(true); } catch (e0) {
            emLog('init: ' + ((e0 && e0.message) ? e0.message : e0));
        }
        return;
    }
    try {
        EM_FONT_WAIT_TIMER = EM_HOST_WIN.SetTimeout(function () {
            EM_FONT_WAIT_TIMER = 0;
            if (!EM_FONT_SYNCED) {
                EM_FONT_SYNCED = true;
                try { emRelayout(true); } catch (e1) {
                    emLog('init: ' + ((e1 && e1.message) ? e1.message : e1));
                }
            }
        }, 160);
    } catch (e2) {
        emRelayout(true);
    }
}

emHostInit();
