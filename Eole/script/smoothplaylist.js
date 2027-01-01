﻿window.DrawMode = 0;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }
var spNowPlayingGlyph0 = "\uE993";
var spNowPlayingGlyph1 = "\uE995";
var spNowPlayingFont = null;
function spNpNumDigits(gr, ax, numText, fieldX, extra) {
	try {
		var f = g_font_light;
		var s = (numText == null) ? "" : String(numText);
		var digits = s.replace(/\s+$/, "");
		var fieldW = gr.CalcTextWidth("000", f) + (extra || 14);
		var spaceW = gr.CalcTextWidth(s.substring(digits.length) || "    ", f);
		var digitsW = gr.CalcTextWidth(digits || "0", f);
		return ax + (fieldX || 8) + fieldW - spaceW - digitsW / 2;
	} catch (eNP) { return ax + 20; }
}
function spNpIconW() { try { return eoleFontPx(24); } catch (eNPW) { return 24; } }
function spNpIconH() { try { return eoleFontPx(16); } catch (eNPH) { return 16; } }
function spNowPlayingRefresh() {
	try { spNowPlayingFont = (typeof eoleGlyphFont === 'function') ? eoleGlyphFont(15) : gdi.Font("Segoe Fluent Icons", 15, 0); } catch (eSPR) {   }
	if(!spNowPlayingFont) { try { spNowPlayingFont = gdi.Font("Segoe Fluent Icons", 15, 0); } catch (eSPR2) {   } }
	if(!spNowPlayingFont) { try { spNowPlayingFont = (g_font && g_font.normal) ? g_font.normal : null; } catch (eSPR3) {   } }
}
var properties_big = {
    ParentName:  window.GetProperty("大面板·父面板名称", "MainPanel"),
    lockOnNowPlaying: window.GetProperty("大面板·锁定正在播放", true),
    lockOnPlaylistNamed: window.GetProperty("大面板·锁定指定播放列表", ""),
    FollowNowPlaying: window.GetProperty("大面板·跟随正在播放", true),
    defaultRowHeight: window.GetProperty("大面板·默认行高", 30),
    drawAlternateBG: window.GetProperty("大面板·交替行背景", false),
    extraRowsNumber: window.GetProperty("大面板·额外行数", 1),
    minimumRowsNumberPerGroup: window.GetProperty("大面板·每组最少行数", 0),
    groupHeaderRowsNumber: window.GetProperty("大面板·分组标题行数", 2),
    groupHeaderRowsNumberDouble: window.GetProperty("大面板·分组标题行数(双行)", 1),
    showHeaderBar: window.GetProperty("大面板·显示标题栏", true),
    showHeaderBarTrackInfosOn: window.GetProperty("大面板·显示标题栏(曲目信息开)", true),
    showHeaderBarTrackInfosOff: window.GetProperty("大面板·显示标题栏(曲目信息关)", true),
	showToolTip: window.GetProperty("大面板·显示工具提示", true),
	darklayout: window.GetProperty("大面板·深色布局", false),
    expandBySingleClick: window.GetProperty("大面板·单击展开", true),
    minimode_dark_theme: window.GetProperty("大面板·迷你模式深色主题", true),
    library_dark_theme: window.GetProperty("大面板·媒体库深色主题", false),
    playlists_dark_theme: window.GetProperty("大面板·播放列表深色主题", false),
    bio_dark_theme: window.GetProperty("大面板·艺术家简介深色主题", false),
	bio_stick2darklayout: window.GetProperty("大面板·艺术家简介跟随深色布局",true),
    visualization_dark_theme: window.GetProperty("大面板·可视化深色主题", false),
    defaultPlaylistItemAction: window.GetProperty("大面板·播放列表默认点击动作", "Play"),
    showFilterBox: window.GetProperty("大面板·显示搜索框", true),
    doubleRowText: window.GetProperty("大面板·双行文本", true),
    doubleRowShowCover: window.GetProperty("大面板·双行显示封面", true),
    autoRowStyle: window.GetProperty("大面板·自动行样式", false),
    showArtistAlways: window.GetProperty("大面板·始终显示艺术家", true),
    showPlaycount: window.GetProperty("大面板·显示播放次数", false),
    showBitrate: window.GetProperty("大面板·显示比特率", false),
    showCodec: window.GetProperty("大面板·显示编码", false),
    showRating: window.GetProperty("大面板·显示评级", true),
    showRatingSelected: window.GetProperty("大面板·显示评级(选中行)", true),
    showRatingRated: window.GetProperty("大面板·显示评级(已评级行)", true),
    drawUpAndDownScrollbar: window.GetProperty("大面板·显示上下滚动按钮", false),
    showMood: window.GetProperty("大面板·显示情绪", false),
    drawProgressBar: window.GetProperty("大面板·绘制进度条", true),
    AlbumArtProgressbar: window.GetProperty("大面板·专辑封面进度条", true),
    enableTouchControl: window.GetProperty("大面板·启用触摸控制", false),
    DropInplaylist: window.GetProperty("大面板·可拖入播放列表", false),
    thumbnailWidthMin: window.GetProperty("大面板·缩略图最小宽度", 50),
    thumbnailWidth: window.GetProperty("大面板·缩略图宽度", 75),
	circleMode: window.GetProperty("大面板·圆形模式", false),
	showSettingsMenu: window.GetProperty("大面板·显示设置菜单", true),
	enableAutoSwitchPlaylistMode: window.GetProperty("大面板·自动切换播放列表模式", true),
	displayActiveOnPlaybackStopped: window.GetProperty("大面板·停止播放时仍显示活动项", false),
    showGroupHeaders: window.GetProperty("大面板·显示分组标题", true),
    groupTemplate: window.GetProperty("大面板·分组方式", 0),
    autocollapse: window.GetProperty("大面板·自动折叠", false),
    addedRows_end_default: window.GetProperty("大面板·末尾空行数", 1),
};

var properties_mini = {
    ParentName:  window.GetProperty("迷你·父面板名称", "MiniPanel"),
    lockOnNowPlaying: window.GetProperty("迷你·锁定正在播放", false),
    lockOnPlaylistNamed: window.GetProperty("迷你·锁定指定播放列表", ""),
    FollowNowPlaying: window.GetProperty("迷你·跟随正在播放", true),
    defaultRowHeight: window.GetProperty("迷你·默认行高", 26),
    drawAlternateBG: window.GetProperty("迷你·交替行背景", false),
    extraRowsNumber: window.GetProperty("迷你·额外行数", 1),
    minimumRowsNumberPerGroup: window.GetProperty("迷你·每组最少行数", 0),
    groupHeaderRowsNumber: window.GetProperty("迷你·分组标题行数", 2),
    groupHeaderRowsNumberDouble: window.GetProperty("迷你·分组标题行数(双行)", 1),
    showHeaderBar: window.GetProperty("迷你·显示标题栏", false),
    showHeaderBarTrackInfosOn: window.GetProperty("迷你·显示标题栏(曲目信息开)", true),
    showHeaderBarTrackInfosOff: window.GetProperty("迷你·显示标题栏(曲目信息关)", true),
	showToolTip: window.GetProperty("迷你·显示工具提示", true),
    expandBySingleClick: window.GetProperty("迷你·单击展开", true),
	darklayout: window.GetProperty("迷你·深色布局", true),
    minimode_dark_theme: window.GetProperty("迷你·迷你模式深色主题", true),
    library_dark_theme: window.GetProperty("迷你·媒体库深色主题", false),
    playlists_dark_theme: window.GetProperty("迷你·播放列表深色主题", false),
    bio_dark_theme: window.GetProperty("迷你·艺术家简介深色主题", false),
	bio_stick2darklayout: window.GetProperty("迷你·艺术家简介跟随深色布局",false),
    visualization_dark_theme: window.GetProperty("迷你·可视化深色主题", false),
    defaultPlaylistItemAction: window.GetProperty("迷你·播放列表默认点击动作", "Play"),
    showFilterBox: window.GetProperty("迷你·显示搜索框", true),
    doubleRowText: window.GetProperty("迷你·双行文本", true),
    doubleRowShowCover: window.GetProperty("迷你·双行显示封面", true),
    autoRowStyle: window.GetProperty("迷你·自动行样式", false),
    showArtistAlways: window.GetProperty("迷你·始终显示艺术家", true),
    showPlaycount: window.GetProperty("大面板·显示播放次数", false),
    showBitrate: window.GetProperty("大面板·显示比特率", false),
    showCodec: window.GetProperty("大面板·显示编码", false),
    showRating: window.GetProperty("迷你·显示评级", true),
    showRatingSelected: window.GetProperty("迷你·显示评级(选中行)", true),
    showRatingRated: window.GetProperty("迷你·显示评级(已评级行)", true),
    drawUpAndDownScrollbar: window.GetProperty("迷你·显示上下滚动按钮", false),
    showMood: window.GetProperty("迷你·显示情绪", false),
    drawProgressBar: window.GetProperty("迷你·绘制进度条", true),
    AlbumArtProgressbar: window.GetProperty("迷你·专辑封面进度条", true),
    enableTouchControl: window.GetProperty("迷你·启用触摸控制", false),
    DropInplaylist: window.GetProperty("迷你·可拖入播放列表", true),
    thumbnailWidthMin: window.GetProperty("迷你·缩略图最小宽度", 50),
    thumbnailWidth: window.GetProperty("迷你·缩略图宽度", 75),
	circleMode: window.GetProperty("迷你·圆形模式", false),
	showSettingsMenu: window.GetProperty("迷你·显示设置菜单", true),
	enableAutoSwitchPlaylistMode: window.GetProperty("迷你·自动切换播放列表模式", false),
	displayActiveOnPlaybackStopped: window.GetProperty("迷你·停止播放时仍显示活动项", true),
    showGroupHeaders: window.GetProperty("迷你·显示分组标题", false),
    groupTemplate: window.GetProperty("迷你·分组方式", 0),
    autocollapse: window.GetProperty("迷你·自动折叠", false),
    addedRows_end_default: window.GetProperty("迷你·末尾空行数", 2),
};
var properties_common = {
	panelName: 'smoothplaylist',
    tf_artist: fb.TitleFormat("%artist%"),
    tf_albumartist: fb.TitleFormat("%album artist%"),
    tf_groupkey: fb.TitleFormat("$if2(%album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],),$if(%length%,'?',%path%)) ^^ $if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%)) ^^ %discnumber% ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"),
    tf_track: fb.TitleFormat("%tracknumber% ^^ $if(%length%,%length%," + EOLE_LIVE_TEXT + ") ^^ $if2(" + (globalProperties.use_ratings_file_tags ? "$meta(rating)" : "%rating%") + ",0) ^^ %mood% ^^ %play_count% ^^ %bitrate% ^^ %codec%"),
    tf_path: fb.TitleFormat("$directory_path(%path%)\\"),
    tf_time_remaining: fb.TitleFormat("$if(%length%,-%playback_time_remaining%,'" + EOLE_LIVE_TEXT + "')"),
    tf_elapsed_seconds: fb.TitleFormat("$if(%length%,%playback_time_seconds%,'" + EOLE_LIVE_TEXT + "')"),
    tf_total_seconds: fb.TitleFormat("$if2(%length_seconds%,'" + EOLE_LIVE_TEXT + "')"),
    doubleRowPixelAdds: 13,
    rowScrollStep: 3,
    scrollSmoothness: 2.5,
	track_gradient_margin: 13,
	track_gradient_size: 13,
	drag_scroll_speed_ms: 100,
    albumArtId: 0,
    defaultHeaderBarHeight: 34,
    libraryHeaderBarHeight: 34,
    headerBarHeight: 40,
    headerBarPaddingTop: 2,
    enableFullScrollEffectOnFocusChange: false,
	margin_bottom:0,
	panelFontAdjustement: 0,       
	extraBottomRows: 1,
	load_image_from_cache_direct:true,
	TFsorting: window.GetProperty("主面板·播放列表排序格式",""),

};
var GROUP_TEMPLATES = [
    {
        label: "按专辑（默认）",
        tf: "$if2(%album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],),$if(%length%,'?',%path%)) ^^ $if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%)) ^^ %discnumber% ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"
    },
    {
        label: "按作品（古典）",
        tf: "$if2(%work%,$if2(%album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],),$if(%length%,'?',%path%))) ^^ $if2(%composer%,$if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%))) ^^ $if2(%date%,) ^^ ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"
    },
    {
        label: "按作曲家+作品",
        tf: "$if2(%composer%,'未知作曲家') - $if2(%work%,$if2(%album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],),$if(%length%,'?',%path%))) ^^ $if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%)) ^^ $if2(%date%,) ^^ ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"
    },
    {
        label: "按目录结构",
        tf: "$directory_path(%path%) ^^ $if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%)) ^^ $if2(%date%,) ^^ ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"
    },
    {
        label: "按专辑（古典）",
        classical: true,
        tf: "$if2(%album%$ifgreater(%totaldiscs%,1,[' - Disc '%discnumber%],),$if(%length%,'?',%path%)) ^^ $if2(%album artist%,$if(%length%,'Unknown artist(s)',%title%)) ^^ $if2(%date%,) ## $if2(%artist%,$if(%length%,'Unknown artist',%path%)) ^^ %title% ^^ [%genre%] ^^ [%date%]"
    }
];
var SG_CLASSICAL_GENRES = ["classical", "classique", "古典", "古典乐", "交响乐", "baroque", "romantic", "opera", "chamber", "concerto", "sonata", "symphony"];
var sgTF_cls = null;
var sg_cls_cache = {};
function sgIsClassicalGenre(genre) {
    var g = String(genre || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (g == "") return false;
    for (var i = 0; i < SG_CLASSICAL_GENRES.length; i++) {
        if (g.indexOf(SG_CLASSICAL_GENRES[i]) >= 0) return true;
    }
    return false;
}
function sgSplitMovement(base) {
    var pats = [
        /(?:^|[\s\-_.,:(])(?:第\s*[0-9一二三四五六七八九十]+\s*乐章)/,
        /\s*[-_.,:(]?\s*(?:movement|mov|mvt|satz)\.?\s*\d{1,2}\b/i,
        /\s*[-_.,:]?\s*\d{1,2}(?:st|nd|rd|th)?\s*(?:movement|mov|mvt|satz)\b/i,
        /\s*[-_.,:(]\s*[IVX]{1,5}\s*[.):,\-]/,
        /\s*[-_.:]\s*\d{1,2}\s*[.\-)]\s/
    ];
    for (var i = 0; i < pats.length; i++) {
        var m = base.match(pats[i]);
        if (m && m.index > 0) {
            var w = base.substring(0, m.index).replace(/[\s\-_.,:(]+$/, "");
            if (w.length >= 3) return { work: w, mark: String(m[0]).trim() };
        }
    }
    return null;
}
function sgNormWork(s) {
    return String(s).toLowerCase()
        .replace(/[\u3000\s]+/g, " ")
        .replace(/[\(\)\[\]【】]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}
var sg_cls_handle_cache = {};
var sg_gk_cache = {};
var sg_gk_cache_n = 0;
function sgClassicalKeys(handle) {
    var ck = "";
    try { ck = String(handle.RawPath || ""); } catch (eCKP) { ck = ""; }
    if (ck.indexOf("://") !== -1) ck = "";
    if (ck != "" && sg_cls_handle_cache[ck]) {
        var hit = sg_cls_handle_cache[ck];
        return { albumKey: hit.albumKey, subKey: hit.subKey, subTitle: hit.subTitle };
    }
    if (!sgTF_cls) {
        sgTF_cls = fb.TitleFormat("$if2(%work%,) | $if2(%album%,) | $if2(%genre%,) | $if2(%title%,)");
    }
    var out = "";
    try { out = sgTF_cls.EvalWithMetadb(handle); } catch (eSCK) { out = ""; }
    var parts = String(out).split(" | ");
    var work = (parts[0] || "").trim();
    var album = (parts[1] || "").trim();
    var genre = (parts[2] || "").trim();
    var trk_title = (parts[3] || "").trim();
    var albumKey = (album != "") ? album : "?";
    var subKey = "", subTitle = "";
    if (work != "") {
        subKey = sgNormWork(work);
        subTitle = work;
    } else if (sgIsClassicalGenre(genre) && trk_title != "") {
        var cached = sg_cls_cache[trk_title];
        if (cached === undefined) {
            var gs = sgSplitMovement(trk_title);
            cached = (gs && gs.work) ? gs.work : "";
            sg_cls_cache[trk_title] = cached;
        }
        if (cached != "") {
            subKey = sgNormWork(cached);
            subTitle = cached;
        }
    }
    if (subKey != "" && subKey == sgNormWork(albumKey)) { subKey = ""; subTitle = ""; }
    if (ck != "") sg_cls_handle_cache[ck] = { albumKey: albumKey, subKey: subKey, subTitle: subTitle };
    return { albumKey: albumKey, subKey: subKey, subTitle: subTitle };
}
function applyGroupTemplate(){
    var idx = 0;
    try { idx = parseInt(properties.groupTemplate, 10); } catch(eGT) { idx = 0; }
    if (!isFinite(idx) || idx < 0 || idx >= GROUP_TEMPLATES.length) idx = 0;
    if (parseInt(properties.groupTemplate, 10) !== idx) {
        try { setOneProperty("groupTemplate", 0); } catch (eGR) {   }
    }
    properties.groupTemplateIndex = idx;
    properties.isClassicalTemplate = !!(GROUP_TEMPLATES[idx] && GROUP_TEMPLATES[idx].classical);
    try { properties.tf_groupkey = fb.TitleFormat(GROUP_TEMPLATES[idx].tf); } catch (eGTF) {   }
}
var properties = {}
function sgClassicalTemplateIndex(){
    for (var ti = 0; ti < GROUP_TEMPLATES.length; ti++) {
        if (GROUP_TEMPLATES[ti] && GROUP_TEMPLATES[ti].classical) return ti;
    }
    return -1;
}
function sgNotifyGroupTemplateState(){
    if (typeof sgIsBottomPlaylistInstance === 'function' && !sgIsBottomPlaylistInstance()) return;
    try {
        fw_notify("groupTemplate_state", {
            index: properties.groupTemplateIndex || 0,
            classical: !!properties.isClassicalTemplate
        });
    } catch (eGTS) {   }
}
function sgSetGroupTemplate(gmIdx, call_id, force, fromAuto){
    if (!fromAuto) sgAutoManualOverride();
    if (!(gmIdx >= 0 && gmIdx < GROUP_TEMPLATES.length)) return false;
    if (!force && parseInt(properties.groupTemplate, 10) === gmIdx) {
        sgNotifyGroupTemplateState();
        return false;
    }
    setOneProperty("groupTemplate", gmIdx);
    applyGroupTemplate();
    if (!properties.showGroupHeaders) setOneProperty("showGroupHeaders", true);
    if (GROUP_TEMPLATES[gmIdx] && GROUP_TEMPLATES[gmIdx].classical) {
        try { plman.SortByFormat(g_active_playlist, "%album% ^^ %discnumber% ^^ %tracknumber%"); } catch (eSrtCls) {   }
    }
    get_metrics();
    on_colours_changed();
    brw.populate(is_first_populate = false, call_id || 5, false);
    brw.repaint();
    sgNotifyGroupTemplateState();
    if (typeof sgIsBottomPlaylistInstance === 'function' && sgIsBottomPlaylistInstance()) {
        try { fw_notify("showGroupHeaders_state_bottom", properties.showGroupHeaders); } catch (eGMS2) {   }
    }
    return true;
}

var sgAutoGroupEnabled = false;
var sgAutoApplying = false;
var sgAutoMode = "off";
var sgAutoSaved = null;
var sgAutoTF = null;
var sgAutoCache = {};

function sgIsStreamHandle(handle) {
    try {
        var raw = String(handle.RawPath || handle.Path || "");
        if (typeof eoleLxCoverIsBridgeUrl === 'function' && eoleLxCoverIsBridgeUrl(raw)) return true;
        var tt = TrackType(handle);
        return (tt === 2 || tt === 3);
    } catch (eSS) { return false; }
}

function sgAutoTrackInfo(handle) {
    var rawPath = "";
    try { rawPath = String(handle.RawPath || handle.Path || ""); } catch(eAP) { rawPath = ""; }
    var isStream = sgIsStreamHandle(handle);
    var ck = isStream ? "" : rawPath;
    if (ck.indexOf("://") !== -1) ck = "";
    if (ck != "" && sgAutoCache[ck]) return sgAutoCache[ck];
    if (!sgAutoTF) {
        sgAutoTF = fb.TitleFormat("$if2(%genre%,) ^^ $if2(%work%,) ^^ $if2(%composer%,) ^^ $if2(%album%,) ^^ $if2(%album artist%,) ^^ $if2(%title%,)");
    }
    var out = "";
    try { out = String(sgAutoTF.EvalWithMetadb(handle)); } catch(eAE) { out = ""; }
    var parts = out.split(" ^^ ");
    var genre = (parts[0] || "").trim();
    var work = (parts[1] || "").trim();
    var composer = (parts[2] || "").trim();
    var album = (parts[3] || "").trim();
    var albumArtist = (parts[4] || "").trim();
    var title = (parts[5] || "").trim();
    var score = 0;
    if (sgIsClassicalGenre(genre)) score += 3;
    if (work != "") score += 3;
    if (composer != "") score += 1;
    if (sgSplitMovement(title)) score += 1;
    var info = {
        classical: score >= 4,
        albumKey: (album != "") ? (album + "\x01" + albumArtist) : ("PATH\x01" + ck + "\x01" + title)
    };
    if (isStream) {
        var lxInfo = null;
        try { lxInfo = lxInfoOf(handle); } catch (eLxAI) { lxInfo = null; }
        var lxAlbum = lxInfo ? String(lxInfo.album || "").trim() : "";
        var useAlbum = (lxAlbum != "") ? lxAlbum : album;
        var lxArtist = lxInfo ? String(lxInfo.artist || "").trim() : "";
        var useArtist = (lxArtist != "") ? lxArtist : albumArtist;
        if (useAlbum != "") {
            info.albumKey = useAlbum + "\x01" + useArtist;
        } else {
            info.albumKey = "STREAM\x01" + rawPath + "\x01" + title;
        }
    }
    if (ck != "") sgAutoCache[ck] = info;
    return info;
}

function sgAutoComputeStats() {
    var items = plman.GetPlaylistItems(g_active_playlist);
    var total = items.Count;
    var stats = { total: total, classical: 0, multiAlbumTracks: 0, multiAlbums: 0, stream: 0 };
    if (total <= 0) return stats;
    var albums = {};
    for (var i = 0; i < total; i++) {
        if (sgIsStreamHandle(items[i])) stats.stream++;
        var info = sgAutoTrackInfo(items[i]);
        if (info.classical) stats.classical++;
        if (!albums[info.albumKey]) albums[info.albumKey] = 0;
        albums[info.albumKey]++;
    }
    for (var k in albums) {
        if (!albums.hasOwnProperty(k)) continue;
        if (albums[k] >= 3) {
            stats.multiAlbums++;
            stats.multiAlbumTracks += albums[k];
        }
    }
    return stats;
}

function sgAutoDecide(stats) {
    var total = stats.total;
    if (total < 8) return "off";
    var mRatio = total > 0 ? (stats.multiAlbumTracks / total) : 0;
    if (stats.stream > 0) return "off";
    var cRatio = stats.classical / total;
    if (stats.classical >= 5 && cRatio >= 0.55) return "classical";
    if (sgAutoMode === "classical" && stats.classical >= 5 && cRatio >= 0.40) return "classical";
    if (sgAutoMode === "album" && mRatio >= 0.30) return "album";
    if (stats.multiAlbumTracks >= 4 && mRatio >= 0.40) return "album";
    return "off";
}

function sgAutoNotifyState() {
    if (!sgIsBottomPlaylistInstance()) return;
    try { fw_notify("autoGroup_state_bottom", !!sgAutoGroupEnabled); } catch (eANS) {   }
}

function sgAutoNotifyHeaders() {
    if (!sgIsBottomPlaylistInstance()) return;
    try { fw_notify("showGroupHeaders_state_bottom", !!properties.showGroupHeaders); } catch (eANH) {   }
}

function sgAutoApplyMode(mode, force) {
    if (!force && mode === sgAutoMode) return;
    sgAutoApplying = true;
    try {
        if (mode === "classical") {
            var idx = sgClassicalTemplateIndex();
            if (idx < 0) idx = 0;
            properties.groupTemplate = idx;
            properties.showGroupHeaders = true;
        } else if (mode === "album") {
            properties.groupTemplate = 0;
            properties.showGroupHeaders = true;
        } else {
            properties.showGroupHeaders = false;
        }
        applyGroupTemplate();
        get_metrics();
        brw.populate(is_first_populate = false, 83, false);
        brw.repaint();
        sgAutoMode = mode;
        sgAutoNotifyHeaders();
        sgNotifyGroupTemplateState();
    } catch (eAM) {
        eoleLog("ERROR:sgAutoApplyMode: " + (eAM && eAM.message));
    } finally {
        sgAutoApplying = false;
    }
}

function sgAutoMaybeApply(force) {
    if (!sgAutoGroupEnabled || sgAutoApplying || !sgIsBottomPlaylistInstance()) return;
    try { if (typeof lxLoadItems === 'function') lxLoadItems(true); } catch (eLxAG0) {   }
    var stats = sgAutoComputeStats();
    var mode = sgAutoDecide(stats);
    if (force || mode !== sgAutoMode) sgAutoApplyMode(mode, force);
}

var sgAutoRowApplying = false;
function sgAutoRowIsAlbumList(stats) {
    if (!stats || stats.total <= 0) return false;
    if (stats.stream > 0) return false;
    var mRatio = stats.total > 0 ? (stats.multiAlbumTracks / stats.total) : 0;
    return (stats.multiAlbumTracks >= 4 && mRatio >= 0.40) || (sgAutoMode === "album" && mRatio >= 0.30);
}
function sgAutoRowWantsCover(stats) {
    if (!stats || stats.total <= 0) return false;
    var isAlbum = sgAutoRowIsAlbumList(stats);
    if (stats.stream > 0) {
        if (isAlbum && properties.showGroupHeaders) return false;
        return true;
    }
    return !isAlbum;
}
function sgAutoRowApplyProps(doubleText, doubleCover) {
    doubleText = !!doubleText;
    doubleCover = !!doubleCover;
    if (!!properties.doubleRowText === doubleText && !!properties.doubleRowShowCover === doubleCover) return false;
    var wasCover = !!properties.doubleRowShowCover;
    setOneProperty("doubleRowText", doubleText);
    setOneProperty("doubleRowShowCover", doubleCover);
    try { get_metrics(); } catch (eAM1) {   }
    if (doubleCover && !wasCover) { try { on_colours_changed(); } catch (eAM2) {   } }
    try { get_images(); } catch (eAM3) {   }
    try { brw.repaint(); } catch (eAM4) {   }
    return true;
}
function sgAutoRowMaybeApply() {
    if (!properties.autoRowStyle || sgAutoRowApplying) return false;
    sgAutoRowApplying = true;
    try {
        try { if (typeof lxLoadItems === 'function') lxLoadItems(true); } catch (eLxAR0) {   }
        var stats = sgAutoComputeStats();
        var cover = sgAutoRowWantsCover(stats);
        return sgAutoRowApplyProps(cover, cover);
    } catch (eAR) { return false; }
    finally { sgAutoRowApplying = false; }
}

function sgSetAutoGroup(enabled) {
    if (!sgIsBottomPlaylistInstance()) return;
    enabled = !!enabled;
    if (enabled === sgAutoGroupEnabled) {
        sgAutoNotifyState();
        return;
    }
    if (enabled) {
        sgAutoSaved = {
            groupTemplate: parseInt(properties.groupTemplate, 10) || 0,
            showGroupHeaders: !!properties.showGroupHeaders
        };
        sgAutoGroupEnabled = true;
        sgAutoMode = null;
        sgAutoNotifyState();
        try {
            if (typeof brw !== "undefined" && brw && brw.list && brw.list.Count > 0) sgAutoMaybeApply(true);
        } catch (eAGA0) {   }
    } else {
        sgAutoGroupEnabled = false;
        var saved = sgAutoSaved;
        sgAutoSaved = null;
        sgAutoMode = "off";
        if (saved) {
            properties.groupTemplate = saved.groupTemplate;
            properties.showGroupHeaders = saved.showGroupHeaders;
            applyGroupTemplate();
            get_metrics();
            brw.populate(is_first_populate = false, 84, false);
            brw.repaint();
            sgAutoNotifyHeaders();
            sgNotifyGroupTemplateState();
        }
        sgAutoNotifyState();
    }
}

function sgAutoManualOverride() {
    if (!sgAutoGroupEnabled) return;
    sgAutoGroupEnabled = false;
    sgAutoSaved = null;
    sgAutoMode = "off";
    sgAutoNotifyState();
}

function setShowHeaderBar(){
	if(getTrackInfosState() && window.Name!="BottomPlaylist" && layout_state.isEqual(0)) properties.showHeaderBar = properties.showHeaderBarTrackInfosOn;
	else properties.showHeaderBar = properties.showHeaderBarTrackInfosOff;
}
function setAllProperties(){
	if(layout_state.isEqual(1)) properties = Object.assign({}, properties_common, properties_mini);
	else properties = Object.assign({}, properties_common, properties_big);
	properties.rowHeight = properties.defaultRowHeight;
	properties.groupHeaderRowsNumberSimple = properties.groupHeaderRowsNumber;
	if(!(properties.groupHeaderRowsNumberSimple >= 2)) properties.groupHeaderRowsNumberSimple = 2;
	properties_big.groupHeaderRowsNumberDouble = 1;
	properties_mini.groupHeaderRowsNumberDouble = 1;
	properties.groupHeaderRowsNumberDouble = 1;
	window.SetProperty("大面板·分组标题行数(双行)", 1);
	window.SetProperty("迷你·分组标题行数(双行)", 1);
	setShowHeaderBar();
	applyGroupTemplate();
}
if(window.Name=="BottomPlaylist") layout_state.value = 0;
setAllProperties();

var PROP_KEY_BIG = {
		"ParentName": "大面板·父面板名称", 	"lockOnNowPlaying": "大面板·锁定正在播放", 	"lockOnPlaylistNamed": "大面板·锁定指定播放列表",
		"FollowNowPlaying": "大面板·跟随正在播放", 	"defaultRowHeight": "大面板·默认行高", 	"drawAlternateBG": "大面板·交替行背景",
		"extraRowsNumber": "大面板·额外行数", 	"minimumRowsNumberPerGroup": "大面板·每组最少行数", 	"groupHeaderRowsNumber": "大面板·分组标题行数",
		"groupHeaderRowsNumberDouble": "大面板·分组标题行数(双行)", 	"showHeaderBar": "大面板·显示标题栏", 	"showHeaderBarTrackInfosOn": "大面板·显示标题栏(曲目信息开)",
		"showHeaderBarTrackInfosOff": "大面板·显示标题栏(曲目信息关)", 	"showToolTip": "大面板·显示工具提示", 	"darklayout": "大面板·深色布局",
		"expandBySingleClick": "大面板·单击展开", 	"minimode_dark_theme": "大面板·迷你模式深色主题", 	"library_dark_theme": "大面板·媒体库深色主题",
		"playlists_dark_theme": "大面板·播放列表深色主题", 	"bio_dark_theme": "大面板·艺术家简介深色主题", 	"bio_stick2darklayout": "大面板·艺术家简介跟随深色布局",
		"visualization_dark_theme": "大面板·可视化深色主题",
		"defaultPlaylistItemAction": "大面板·播放列表默认点击动作", 	"showFilterBox": "大面板·显示搜索框", 	"doubleRowText": "大面板·双行文本",
		"doubleRowShowCover": "大面板·双行显示封面", 	"autoRowStyle": "大面板·自动行样式", 	"showArtistAlways": "大面板·始终显示艺术家", 	"showPlaycount": "大面板·显示播放次数",
		"showBitrate": "大面板·显示比特率", 	"showCodec": "大面板·显示编码", 	"showRating": "大面板·显示评级",
		"showRatingSelected": "大面板·显示评级(选中行)", 	"showRatingRated": "大面板·显示评级(已评级行)", 	"drawUpAndDownScrollbar": "大面板·显示上下滚动按钮",
		"showMood": "大面板·显示情绪", 	"drawProgressBar": "大面板·绘制进度条", 	"AlbumArtProgressbar": "大面板·专辑封面进度条",
		"enableTouchControl": "大面板·启用触摸控制", 	"DropInplaylist": "大面板·可拖入播放列表", 	"thumbnailWidthMin": "大面板·缩略图最小宽度",
		"thumbnailWidth": "大面板·缩略图宽度", 	"circleMode": "大面板·圆形模式", 	"showSettingsMenu": "大面板·显示设置菜单",
		"enableAutoSwitchPlaylistMode": "大面板·自动切换播放列表模式", 	"displayActiveOnPlaybackStopped": "大面板·停止播放时仍显示活动项", 	"showGroupHeaders": "大面板·显示分组标题",
		"autocollapse": "大面板·自动折叠", 	"addedRows_end_default": "大面板·末尾空行数", 	"groupTemplate": "大面板·分组方式"
};

var PROP_KEY_MINI = {
		"ParentName": "迷你·父面板名称", 	"lockOnNowPlaying": "迷你·锁定正在播放", 	"lockOnPlaylistNamed": "迷你·锁定指定播放列表",
		"FollowNowPlaying": "迷你·跟随正在播放", 	"defaultRowHeight": "迷你·默认行高", 	"drawAlternateBG": "迷你·交替行背景",
		"extraRowsNumber": "迷你·额外行数", 	"minimumRowsNumberPerGroup": "迷你·每组最少行数", 	"groupHeaderRowsNumber": "迷你·分组标题行数",
		"groupHeaderRowsNumberDouble": "迷你·分组标题行数(双行)", 	"showHeaderBar": "迷你·显示标题栏", 	"showHeaderBarTrackInfosOn": "迷你·显示标题栏(曲目信息开)",
		"showHeaderBarTrackInfosOff": "迷你·显示标题栏(曲目信息关)", 	"showToolTip": "迷你·显示工具提示", 	"darklayout": "迷你·深色布局",
		"expandBySingleClick": "迷你·单击展开", 	"minimode_dark_theme": "迷你·迷你模式深色主题", 	"library_dark_theme": "迷你·媒体库深色主题",
		"playlists_dark_theme": "迷你·播放列表深色主题", 	"bio_dark_theme": "迷你·艺术家简介深色主题", 	"bio_stick2darklayout": "迷你·艺术家简介跟随深色布局",
		"visualization_dark_theme": "迷你·可视化深色主题",
		"defaultPlaylistItemAction": "迷你·播放列表默认点击动作", 	"showFilterBox": "迷你·显示搜索框", 	"doubleRowText": "迷你·双行文本",
		"doubleRowShowCover": "迷你·双行显示封面", 	"autoRowStyle": "迷你·自动行样式", 	"showArtistAlways": "迷你·始终显示艺术家", 	"showPlaycount": "大面板·显示播放次数",
		"showBitrate": "大面板·显示比特率", 	"showCodec": "大面板·显示编码", 	"showRating": "迷你·显示评级",
		"showRatingSelected": "迷你·显示评级(选中行)", 	"showRatingRated": "迷你·显示评级(已评级行)", 	"drawUpAndDownScrollbar": "迷你·显示上下滚动按钮",
		"showMood": "迷你·显示情绪", 	"drawProgressBar": "迷你·绘制进度条", 	"AlbumArtProgressbar": "迷你·专辑封面进度条",
		"enableTouchControl": "迷你·启用触摸控制", 	"DropInplaylist": "迷你·可拖入播放列表", 	"thumbnailWidthMin": "迷你·缩略图最小宽度",
		"thumbnailWidth": "迷你·缩略图宽度", 	"circleMode": "迷你·圆形模式", 	"showSettingsMenu": "迷你·显示设置菜单",
		"enableAutoSwitchPlaylistMode": "迷你·自动切换播放列表模式", 	"displayActiveOnPlaybackStopped": "迷你·停止播放时仍显示活动项", 	"showGroupHeaders": "迷你·显示分组标题",
		"autocollapse": "迷你·自动折叠", 	"addedRows_end_default": "迷你·末尾空行数", 	"groupTemplate": "迷你·分组方式"
};

function propKey(scope, name) {
	var tbl = (scope == 'mini') ? PROP_KEY_MINI : PROP_KEY_BIG;
	return tbl[name] || ((scope == 'mini' ? '迷你·通用' : '大面板·通用') + name);
}

function setOneProperty(properties_name,value,update_both,layout_state_2_update) {
	var update_both = typeof update_both !== 'undefined' ? update_both : false;
	if(typeof layout_state_2_update !== 'undefined'){
		var update_current_layout_state = (layout_state.value==layout_state_2_update);
	} else {
		var update_current_layout_state = true;
		var layout_state_2_update = layout_state.value;
	}
	var layout_state_2_update = typeof layout_state_2_update !== 'undefined' ? layout_state_2_update : layout_state.value;

	if(update_both || layout_state_2_update==1){
        if(update_current_layout_state) properties[properties_name] = value;
        properties_mini[properties_name] = value;
		window.SetProperty(propKey('mini', properties_name), value);
	}
	if(update_both || layout_state_2_update==0){
        properties[properties_name] = value;
        properties_big[properties_name] = value;
		window.SetProperty(propKey('big', properties_name), value);
	}
}
function getProperty(properties_name, value) {
	if(layout_state.isEqual(1)){
		return window.GetProperty(propKey('mini', properties_name), value);
	} else {
		return window.GetProperty(propKey('big', properties_name), value);
	}
}
var TF = {
	genre: fb.TitleFormat('%genre%'),
	albumartist: fb.TitleFormat("%album artist%"),
	album: fb.TitleFormat("%album%"),
	date: fb.TitleFormat("%date%"),
	play_count: fb.TitleFormat("%play_count%"),
	playback_time_seconds: fb.TitleFormat("%playback_time_seconds%"),
	title: fb.TitleFormat("%title%"),
	radio_artist:fb.TitleFormat("$if2(%artist%,$if(%bitrate%,%bitrate%K',''))"),
	artist:fb.TitleFormat("$if3($meta(artist,0),$meta(album artist,0),$meta(composer,0),$meta(performer,0))"),
}
var focus_changes = {
	scroll: false,
	collapse: false
}
var recalculate_time = false;
var gradient_w = 31;
var gradient_m = 15;
var draw_right_line = false;
var g_active_playlist = null;
var g_playlist_user_override = -1;
var g_playlist_override_playing = -1;
var Update_Required_function = "";
var playing_track_playcount = 0;
var update_size = true;
var first_on_size = true;
var toPlaylistIdx = -1;
var g_avoid_playlist_displayed_switch = false;
var g_avoid_on_metadb_changed = false;
var avoidShowNowPlaying = false;
if(!properties.showGroupHeaders) properties.extraRowsNumber=0;
var gTime_covers = null;

cTouch = {
    down: false,
    y_start: 0,
    y_end: 0,
    y_current: 0,
    y_prev: 0,
    y_move: 0,
    scroll_delta: 0,
    t1: null,
    timer: false,
    multiplier: 0,
    delta: 0
};

cSettings = {
    visible: false
};

cFilterBox = {
    default_w: 120,
    default_h: 18,
    x: 5,
    y: 2,
    w: 120,
    h: 20
};

cColumns = {
    dateWidth: 0,
    albumArtistWidth: 0,
    titleWidth: 0,
    genreWidth: 0,
	artistWidth: 0,
};

cPlaylistManager = {
    default_width: 230,
    width: 0,
    default_topbarHeight: 44,
    topbarHeight: 44,
    default_botbarHeight: 11,
    botbarHeight: 11,
    default_scrollbarWidth: 10,
    scrollbarWidth: 10,
    default_rowHeight : 33,
    rowHeight: 33,
    blink_timer: false,
    blink_counter: -1,
    blink_id: null,
    blink_row: null,
    blink_totaltracks: 0,
    showTotalItems: true
};
cNowPlaying = {
    flashEnable: false,
    flashescounter: 0,
    flash: false,
	flashescountermax:40
}

cover = {
    default_margin: 4,
    margin: 4,
    padding: 12,
	trackMargin:7,
    w: properties.groupHeaderRowsNumber * sgHdrPx(),
	max_w: properties.groupHeaderRowsNumber * sgHdrPx(),
    h: properties.groupHeaderRowsNumber * sgHdrPx(),
	max_h: properties.groupHeaderRowsNumber * sgHdrPx(),
};

images = {
    noart: null,
    stream: null,
	now_playing_1: { glyph: spNowPlayingGlyph1, font: spNowPlayingFont, Width: 24, Height: 16 },
	now_playing_0: { glyph: spNowPlayingGlyph0, font: spNowPlayingFont, Width: 24, Height: 16 }
};

cList = {
	search_string: "",
    inc_search_noresult: false,
	clear_incsearch_timer: false,
	incsearch_timer: false
};

timers = {
    coverLoad: false,
    coverDone: false,
    mouseWheel: false,
    saveCover: false,
    mouseDown: false,
    showPlaylistManager: false,
    resize: false,
    hidePlaylistManager: false,
	showToolTip: false,
	reactive_playlist: false,
	callback_avoid_populate: false,
	ratingUpdate: false,
	avoidShowNowPlaying : false,
	avoidPlaylistSwitch : false,
};

dragndrop = {
    enabled: true,
    contigus_sel: null,
    x: 0,
    y: 0,
    drag_id: -1,
    drop_id: -1,
    timerID: false,
    drag_in: false,
    drag_out: false,
    clicked: false,
    moved: false
};

function reset_cover_timers() {
    if(timers.coverDone) {
        timers.coverDone && clearTimeout(timers.coverDone);
        timers.coverDone = false;
    };
};

function on_load_image_done(tid, image){
    var tot = brw.groups.length;

    for(var k = 0; k < tot; k++) {
        if(brw.groups[k].metadb) {
            if(brw.groups[k].tid == tid && brw.groups[k].load_requested == 1) {
                brw.groups[k].load_requested = 2;
                brw.groups[k].cover_img = g_image_cache.getit(brw.groups[k].metadb, k, image);
                    if(k < brw.groups.length && brw.groups[k].rowId >= g_start_ && brw.groups[k].rowId <= g_end_) {
                                g_1x1 = false;
                                brw.cover_repaint();
                    } else {
                        g_1x1 = true;
                        window.RepaintRect(0, 0, 1, 1);
                        g_1x1 = false;
                    };
                break;
            };
        };
    };
};

function on_get_album_art_done(metadb, art_id, image, image_path) {
    var tot = brw.groups.length;
    if(properties.albumArtId != 0) {
        for(var i = 0; i < tot; i++) {
            if(brw.groups[i].metadb) {
                if(brw.groups[i].metadb.Compare(metadb)) {
					brw.groups[i].load_requested = 2;
                    brw.groups[i].cover_img = g_image_cache.getit(metadb, i, image);
                        if(i < brw.groups.length && brw.groups[i].rowId >= g_start_ && brw.groups[i].rowId <= g_end_) {
                            if(!timers.coverDone) {
                                timers.coverDone = setTimeout(function() {
                                    g_1x1 = false;
                                    brw.cover_repaint();
                                    timers.coverDone && clearTimeout(timers.coverDone);
                                    timers.coverDone = false;
                                }, 5);
                            };
                        } else {
                            g_1x1 = true;
                            window.RepaintRect(0, 0, 1, 1);
                            g_1x1 = false;
                        };
                    break;
                };
            };
        };
    } else {
        var i = art_id - 5;
        g_last = i;
        if(i < tot) {
            if(brw.groups[i].metadb) {
                brw.groups[i].cover_img = g_image_cache.getit(metadb, i, image);
                    if(i < brw.groups.length && brw.groups[i].rowId >= g_start_ && brw.groups[i].rowId <= g_end_) {
						brw.groups[i].load_requested = 2;
                        if(!timers.coverDone) {
                            timers.coverDone = setTimeout(function() {
                                g_1x1 = false;
                                brw.cover_repaint();
                                timers.coverDone && clearTimeout(timers.coverDone);
                                timers.coverDone = false;
                            }, 5);
                        };
                    } else {
                        g_1x1 = true;
                        window.RepaintRect(0, 0, 1, 1);
                        g_1x1 = false;
                    };
            };
        };
    };
};

oPlaylist = function(idx, rowId) {
    this.idx = idx;
    this.rowId = rowId;
    this.name = plman.GetPlaylistName(idx);
    this.y = -1;
};

oPlaylistManager = function(name) {
    this.name = name;
    this.playlists = [];
    this.state = 0;
    this.scroll = 0;
    this.offset = 0;
    this.w = 250;
    this.h = brw.h - 100;
    this.x = ww;
    this.y = brw.y + 50;
    this.total_playlists = null;
    this.rowTotal = -1;
    this.drop_done = false;
    this.firstPopulateDone = false;
	this.refresh_required = false;
    this.adjustPanelHeight = function() {
        var target_total_rows = Math.floor((this.default_h - cPlaylistManager.topbarHeight) / cPlaylistManager.rowHeight);
        if(this.rowTotal != -1 && this.rowTotal < target_total_rows) target_total_rows = this.rowTotal;
        this.h = cPlaylistManager.topbarHeight + (target_total_rows * cPlaylistManager.rowHeight);
        this.y = this.default_y + Math.floor((this.default_h - this.h) / 2);

        this.totalRows = Math.floor((this.h - cPlaylistManager.topbarHeight) / cPlaylistManager.rowHeight);
        this.max = (this.rowTotal > this.totalRows ? this.totalRows : this.rowTotal);
    };

    this.setSize = function(x, y, w, h) {
        this.default_x = x;
        this.default_y = y;
        this.default_w = w;
        this.default_h = h;
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.totalRows = Math.floor((this.h - cPlaylistManager.topbarHeight) / cPlaylistManager.rowHeight);

        this.adjustPanelHeight();
    };

    this.showPanel = function() {
		if(brw.drag_clicked){
			if(pman.offset < pman.w) {
				var delta = Math.ceil((pman.w - pman.offset) / 2);
				pman.offset += delta;
				brw.repaint();
			};
			if(pman.offset >= pman.w) {
				pman.offset = pman.w;
				window.ClearInterval(timers.showPlaylistManager);
				timers.showPlaylistManager = false;
				brw.repaint();
			};
		}
    };

    this.hidePanel = function() {
        if(pman.offset > 0) {
            var delta = Math.ceil((pman.w - (pman.w - pman.offset)) / 2);
            pman.offset -= delta;
            brw.repaint();
        };
        if(pman.offset < 1) {
            pman.offset = 0;
            pman.state = 0;
			pman.scroll	= 0;
            window.ClearInterval(timers.hidePlaylistManager);
            timers.hidePlaylistManager = false;
            brw.repaint();
        };
    };

    this.populate = function(exclude_active, reset_scroll) {
        this.playlists.splice(0, this.playlists.length);
        this.total_playlists = plman.PlaylistCount;
        var rowId = 0;
        var isAutoPl = false;
        var isReserved = false;
        var plname = null;
		this.firstPopulateDone = true;
        for(var idx = 0; idx < this.total_playlists; idx++) {
            plname = plman.GetPlaylistName(idx);
            isAutoPl = plman.IsAutoPlaylist(idx);
            isReserved = (plname == "Queue Content" || plname == "Historic");

            if(!isAutoPl && !isReserved) {
                if(idx == plman.ActivePlaylist && properties.selectionPlaylist!=plname) {
                    if(!exclude_active) {
                        this.playlists.push(new oPlaylist(idx, rowId));
                        rowId++;
                    };
                } else if(properties.selectionPlaylist!=plname){
                    this.playlists.push(new oPlaylist(idx, rowId));
                    rowId++;
                };
            };
        };
        this.rowTotal = rowId;

        this.adjustPanelHeight();

        if(reset_scroll || this.rowTotal <= this.totalRows) {
            this.scroll = 0;
        } else {
            if(this.scroll > this.rowTotal - this.totalRows) {
                  this.scroll = this.rowTotal - this.totalRows;
            };
        };
    };

    this.draw = function(gr) {
		if(!this.firstPopulateDone){
			this.populate(exclude_active = false, reset_scroll = true);
		}
        if(this.offset > 0) {
			if(this.refresh_required) this.populate(exclude_active = false, reset_scroll = false);
            var cx = this.x - this.offset;
            var ch = cPlaylistManager.rowHeight;
            var cw = this.w;
            var bg_margin_top = 2;
            var bg_margin_left = 10;
            var txt_margin = 10;
            var bg_color = colors.pm_bg;
            var txt_color = colors.pm_txt;
			var gradient_size = 30;
            if(this.rowTotal > this.totalRows) {
                this.scr_y = this.y + cPlaylistManager.topbarHeight;
                this.scr_w = cPlaylistManager.scrollbarWidth;
                this.scr_h = this.h - cPlaylistManager.topbarHeight;
            } else {
                this.scr_y = 0;
                this.scr_w = 0;
                this.scr_h = 0;
            };

			height_top_fix = (properties.showHeaderBar ? properties.headerBarHeight : 0)
            gr.FillSolidRect(0, height_top_fix+1, ww, wh-height_top_fix-1, colors.pm_overlay);

			gr.FillGradRect(cx,this.y-gradient_size,ww-(draw_right_line?1:0),gradient_size,90,colors.pm_shadow_on,colors.pm_shadow_off,0)
			gr.FillGradRect(cx,this.y + this.h + cPlaylistManager.botbarHeight,ww-(draw_right_line?1:0),gradient_size,90,colors.pm_shadow_on,colors.pm_shadow_off,1.0)
			gr.FillSolidRect(cx, this.y, this.w, this.h + cPlaylistManager.botbarHeight + 1, colors.pm_bg);

            var rowIdx = 0;
            var totalp = this.playlists.length;
            var start_ = this.scroll;
            var end_ = this.scroll + this.totalRows;
			var tw = 0;
            if(end_ > totalp) end_ = totalp;
            for(var i = start_; i < end_; i++) {
                cy = this.y + cPlaylistManager.topbarHeight + rowIdx*ch;
                this.playlists[i].y = cy;

                gr.FillSolidRect(cx + bg_margin_left+5, cy + bg_margin_top-3, cw - bg_margin_left*2-10 - this.scr_w, 1, colors.pm_item_separator_line);

                if(cPlaylistManager.showTotalItems) {
                    t = plman.PlaylistItemCount(this.playlists[i].idx);
                    tw = gr.CalcTextWidth(t+"  ", g_font.min1);
                    gr.DrawText(t, g_font.min1, blendColors(txt_color, bg_color, 0.2), cx + bg_margin_left + txt_margin, cy, cw - bg_margin_left*2 - txt_margin*2 - this.scr_w, ch, DT_RIGHT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                } else {
                    tw = 0;
                };

				if(fb.IsPlaying && this.playlists[i].idx == plman.PlayingPlaylist){
					var pp = images.playing_playlist;
					gr.DrawText(pp.glyph, pp.font, txt_color,
						cx + bg_margin_left + txt_margin - 9, cy + 6, pp.Width, pp.Height,
						DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
					playlistname_padding_left = pp.Width - 6;
				} else playlistname_padding_left = 0;

                if((this.activeIndex == i + 1 && cPlaylistManager.blink_counter < 0) || (cPlaylistManager.blink_id == i + 1 && cPlaylistManager.blink_row != 0)) {
                    gr.DrawText("+ " + this.playlists[i].name , g_font.boldplus1, txt_color, cx + playlistname_padding_left + bg_margin_left + txt_margin, cy-1, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                } else {
                    gr.DrawText(this.playlists[i].name , g_font.normal, blendColors(txt_color, bg_color, 0.2), cx + playlistname_padding_left + bg_margin_left + txt_margin, cy-1, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                };

                if(cPlaylistManager.blink_counter > -1) {
                    if(cPlaylistManager.blink_row != 0) {
                        if(i == cPlaylistManager.blink_id - 1) {
                            if(cPlaylistManager.blink_counter <= 6 && Math.floor(cPlaylistManager.blink_counter / 2) == Math.ceil(cPlaylistManager.blink_counter / 2)) {
                                gr.FillSolidRect(cx + bg_margin_left, cy +(cPlaylistManager.topbarHeight-40), cw - bg_margin_left*2 - this.scr_w, ch, colors.pm_blink);
                            };
                        };
                    };
                };

                rowIdx++;
            };

            if(cPlaylistManager.blink_counter > -1) {
                if(cPlaylistManager.blink_row == 0) {
					gr.DrawText("+ 已发送到新播放列表" , g_font.boldplus1, txt_color, cx + bg_margin_left + txt_margin, this.y + cPlaylistManager.topbarHeight - 34, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                    if(cPlaylistManager.blink_counter <= 6 && Math.floor(cPlaylistManager.blink_counter / 2) == Math.ceil(cPlaylistManager.blink_counter / 2)) {
						cy_ = this.y + cPlaylistManager.topbarHeight + (this.activeRow-1)*ch;
						gr.FillSolidRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w, ch+1, colors.pm_blink);
						gr.DrawRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w - 1, ch, 1.0, colors.pm_blink_rectline);
                    };
                } else {
                    gr.DrawText("发送到..." , g_font.plus1, txt_color, cx + bg_margin_left + txt_margin, this.y + cPlaylistManager.topbarHeight - 34, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                };
            } else {
                if(this.activeRow == 0) {
                    gr.DrawText("+ 发送到新播放列表" , g_font.boldplus1, txt_color, cx + bg_margin_left + txt_margin, this.y + cPlaylistManager.topbarHeight - 34, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);

					cy_ = this.y + cPlaylistManager.topbarHeight + (this.activeRow-1)*ch;
					gr.FillSolidRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w, ch+1, colors.pm_blink);
					gr.DrawRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w - 1, ch, 1.0, colors.pm_blink_rectline);

                } else {
                    gr.DrawText("发送到..." , g_font.plus1, txt_color, cx + bg_margin_left + txt_margin, this.y + cPlaylistManager.topbarHeight - 34, cw - bg_margin_left*2 - txt_margin*2 - tw - this.scr_w, ch, DT_LEFT | DT_CALCRECT | DT_VCENTER | DT_END_ELLIPSIS | DT_NOPREFIX);
                };
            };

            if(cPlaylistManager.blink_counter > -1 && cPlaylistManager.blink_row > 0) {
                cy_ = this.y + cPlaylistManager.blink_row * ch;
                gr.DrawRect(cx + bg_margin_left, cy_ + bg_margin_top +(cPlaylistManager.topbarHeight-36), cw - bg_margin_left*2 - this.scr_w - 1, ch, 1.0, colors.pm_blink_rectline);
            } else {
                if(this.activeRow > 0 && this.activeIndex > 0) {
                    if(cPlaylistManager.blink_counter < 0){
                        cy_ = this.y + cPlaylistManager.topbarHeight + (this.activeRow-1)*ch;
						gr.FillSolidRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w, ch+1, colors.pm_blink);
                        gr.DrawRect(cx + bg_margin_left, cy_ + bg_margin_top-3, cw - bg_margin_left*2 - this.scr_w - 1, ch, 1.0, colors.pm_blink_rectline);
                    };
                };
            };

            if(this.scr_w > 0) {
                this.scr_cursor_h = (this.scr_h / (ch * this.rowTotal)) * this.scr_h;
                if(this.scr_cursor_h < 20) this.scr_cursor_h = 20;
                var ratio = (this.scroll * ch) / (this.rowTotal * ch - this.scr_h);
                this.scr_cursor_y = this.scr_y + Math.round((this.scr_h - this.scr_cursor_h) * ratio);

                gr.FillSolidRect(cx + cw - this.scr_w , this.scr_cursor_y, this.scr_w - 8, this.scr_cursor_h, colors.pm_scrollbar);
            };
        };
    };

    this._isHover = function(x, y) {
        return (x >= this.x - this.offset && x <= this.x - this.offset + this.w && y >= this.y && y <= this.y + this.h - 1);
    };

    this.on_mouse = function(event, x, y, delta) {
        this.ishover = this._isHover(x, y);

        switch(event) {
            case "move":
                this.activeIndex = -1;
                if(this.ishover) {
                    this.activeRow = Math.ceil((y - this.y - 10) / cPlaylistManager.rowHeight) - 1;
                    this.activeIndex = Math.ceil((y - this.y - 10) / cPlaylistManager.rowHeight) + this.scroll - 1;
					if(this.activeIndex>this.playlists.length) {
						this.activeIndex = this.activeRow = -1
					}//this.playlists[i].y
                } else this.activeRow = -1
                if(this.activeIndex != this.activeIndexSaved) {
                    this.activeIndexSaved = this.activeIndex;
                    brw.repaint();
                };
                if(this.scr_w > 0 && x > this.x - this.offset && x <= this.x - this.offset + this.w) {
                    if(y < this.y && pman.scroll > 0) {
                        if(!timers.scrollPman && cPlaylistManager.blink_counter < 0) {
                            timers.scrollPman = setInterval(function() {
                                pman.scroll--;
                                if(pman.scroll < 0) {
                                    pman.scroll = 0;
                                    window.ClearInterval(timers.scrollPman);
                                    timers.scrollPman = false;
                                } else {
                                    brw.repaint();
                                };
                            }, 100);
                        };
                    } else if(y > this.scr_y + this.scr_h && pman.scroll < this.rowTotal - this.totalRows) {
                        if(!timers.scrollPman && cPlaylistManager.blink_counter < 0) {
                            timers.scrollPman = setInterval(function() {
                                pman.scroll++;
                                if(pman.scroll > pman.rowTotal - pman.totalRows) {
                                    pman.scroll = pman.rowTotal - pman.totalRows;
                                    window.ClearInterval(timers.scrollPman);
                                    timers.scrollPman = false;
                                } else {
                                    brw.repaint();
                                };
                            }, 100);
                        };
                    } else {
                        if(timers.scrollPman) {
                            window.ClearInterval(timers.scrollPman);
                            timers.scrollPman = false;
                        };
                    };
                };
                break;
            case "up":
                brw.drag_clicked = false;
                if(brw.drag_moving) {
                    g_cursor.setCursor(IDC_ARROW,5);
                    this.drop_done = false;
                    if(this.activeIndex > -1) {
                        brw.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                        if(this.activeRow == 0) {
                            this.drop_done = true;
                            runMainMenuCommand("File/New playlist");
                            plman.InsertPlaylistItems(plman.PlaylistCount-1, 0, brw.metadblist_selection, false);
                        } else {
                            this.drop_done = true;
                            var row_idx = this.activeIndex - 1;
                            var playlist_idx = this.playlists[row_idx].idx;
                            var insert_index = plman.PlaylistItemCount(playlist_idx);
                            plman.InsertPlaylistItems(playlist_idx, insert_index, brw.metadblist_selection, false);
                        };
                        if(this.drop_done) {
                            if(!cPlaylistManager.blink_timer) {
                                cPlaylistManager.blink_x = x;
                                cPlaylistManager.blink_y = y;
                                cPlaylistManager.blink_totaltracks = brw.metadblist_selection.Count;
                                cPlaylistManager.blink_id = this.activeIndex;
                                cPlaylistManager.blink_row = this.activeRow;
                                cPlaylistManager.blink_counter = 0;
                                cPlaylistManager.blink_timer = setInterval(function() {
                                    cPlaylistManager.blink_counter++;
                                    if(cPlaylistManager.blink_counter > 6) {
                                        window.ClearInterval(cPlaylistManager.blink_timer);
                                        cPlaylistManager.blink_timer = false;
                                        cPlaylistManager.blink_counter = -1;
                                        cPlaylistManager.blink_id = null;
                                        pman.drop_done = false;
                                        if(!timers.hidePlaylistManager) {
                                            timers.hidePlaylistManager = setInterval(pman.hidePanel, 25);
                                        };
                                        brw.drag_moving = false;
                                    };
                                    brw.repaint();
                                }, 150);
                            };
                        };
                    } else {
                        if(timers.showPlaylistManager) {
                            window.ClearInterval(timers.showPlaylistManager);
                            timers.showPlaylistManager = false;
                        };
                        if(!timers.hidePlaylistManager) {
                            timers.hidePlaylistManager = setInterval(this.hidePanel, 25);
                        };
                        brw.drag_moving = false;
                    };
                    brw.drag_moving = false;
                };
                break;
            case "right":
                brw.drag_clicked = false;
                if(brw.drag_moving) {
                    if(timers.showPlaylistManager) {
                        window.ClearInterval(timers.showPlaylistManager);
                        timers.showPlaylistManager = false;
                    };
                    if(!timers.hidePlaylistManager) {
                        timers.hidePlaylistManager = setInterval(this.hidePanel, 25);
                    };
                    brw.drag_moving = false;
                };
                break;
            case "wheel":
                var scroll_prev = this.scroll;
                this.scroll -= delta;
                if(this.scroll < 0) this.scroll = 0;
                if(this.scroll > (this.rowTotal - this.totalRows)) this.scroll = (this.rowTotal - this.totalRows);
                if(this.scroll != scroll_prev) {
                    this.on_mouse("move", g_cursor.x, g_cursor.y);
                };
                break;
            case "leave":
                brw.drag_clicked = false;
                if(brw.drag_moving) {
                    if(timers.showPlaylistManager) {
                        window.ClearInterval(timers.showPlaylistManager);
                        timers.showPlaylistManager = false;
                    };
                    if(!timers.hidePlaylistManager) {
                        timers.hidePlaylistManager = setInterval(this.hidePanel, 25);
                    };
                    brw.drag_moving = false;
                };
                break;
        };
    };
};

oFilterBox = function() {
	this.images = {
        resetIcon_off: null,
        resetIcon_ov: null
	};

    this.getImages = function() {
		var gb;
        var w = Math.round(18 * g_zoom_percent / 100);

		this.images.search_icon = { glyph: 0xE721, size: 14, Width: 27, Height: 25 };
		this.search_bt = new button(this.images.search_icon, this.images.search_icon, this.images.search_icon,"search_bt","筛选曲目");

        this.images.resetIcon_off = gdi.CreateImage(w, w);
        gb = this.images.resetIcon_off.GetGraphics();
            gb.SetSmoothingMode(2);
            gb.DrawLine(5, 5, w-5, w-5, 1.0, colors.normal_txt);
            gb.DrawLine(5, w-5, w-5, 5, 1.0, colors.normal_txt);
            gb.SetSmoothingMode(0);
        this.images.resetIcon_off.ReleaseGraphics(gb);

        this.images.resetIcon_ov = gdi.CreateImage(w, w);
        gb = this.images.resetIcon_ov.GetGraphics();
            gb.SetSmoothingMode(2);
            gb.DrawLine(4, 4, w-4, w-4, 1.0, colors.normal_txt);
            gb.DrawLine(4, w-4, w-4, 4, 1.0, colors.normal_txt);
            gb.SetSmoothingMode(0);
        this.images.resetIcon_ov.ReleaseGraphics(gb);

        this.images.resetIcon_dn = gdi.CreateImage(w, w);
        gb = this.images.resetIcon_dn.GetGraphics();
            gb.SetSmoothingMode(2);
            gb.DrawLine(4, 4, w-4, w-4, 1.0, colors.reseticon_down);
            gb.DrawLine(4, w-4, w-4, 4, 1.0, colors.reseticon_down);
            gb.SetSmoothingMode(0);
        this.images.resetIcon_dn.ReleaseGraphics(gb);

        this.reset_bt = new button(this.images.resetIcon_off, this.images.resetIcon_ov, this.images.resetIcon_dn,"reset-bt","重置筛选");
	};
	this.getImages();

	this.on_init = function() {
		this.inputbox = new oInputbox(cFilterBox.w, cFilterBox.h, "", "搜索...", colors.normal_txt, 0, 0, colors.selected_bg, g_sendResponse, "brw", undefined, "g_font.normal");
        this.inputbox.autovalidation = true;
    };
	this.on_init();
    this.onFontChanged = function() {
		this.inputbox.onFontChanged();
	}
	this.set_default_text = function() {
		if(properties.lockOnNowPlaying) this.inputbox.empty_text = "正在播放的曲目...";
		else this.inputbox.empty_text = "当前播放列表...";
	}

    this.reset_colors = function() {
        this.inputbox.textcolor = colors.normal_txt;
        this.inputbox.backselectioncolor = colors.selected_bg;
    };

    this.setSize = function(w, h) {
        this.inputbox.setSize(w, h-properties.headerBarPaddingTop);
        this.getImages();
    };

    this.clearInputbox = function() {
        if(this.inputbox.text.length > 0) {
            this.inputbox.text = "";
            this.inputbox.offset = 0;
            filter_text = "";
			brw.populate(true,29, false);
        };
    };

	this.draw = function(gr, x, y) {
        var bx = x;
		var by = y + properties.headerBarPaddingTop;
        var bw = this.inputbox.w + Math.round(44 * g_zoom_percent / 100);

        if(this.inputbox.text.length > 0) {
            this.reset_bt.draw(gr, bx+3, by, 255);
        } else {
			this.search_bt.draw(gr, bx, by-2, 255);
        };
		this.inputbox.draw(gr, bx+30, by, 0, 0);
    };

    this.on_mouse = function(event, x, y, delta) {
        switch(event) {
            case "lbtn_down":
				this.inputbox.check("down", x, y);
                if(this.inputbox.text.length > 0) this.reset_bt.checkstate("down", x, y);
				else this.search_bt.checkstate("down", x, y);
                break;
            case "lbtn_up":
                if(this.inputbox.text.length > 0) {
                    if(this.reset_bt.checkstate("up", x, y) == ButtonStates.hover && !this.inputbox.drag) {
                        this.clearInputbox();
                    };
                } else {
					if(this.search_bt.checkstate("up", x, y) == ButtonStates.hover && !this.inputbox.drag) {
						this.inputbox.activate(x,y);
						this.inputbox.repaint();
					};
				}
				this.inputbox.check("up", x, y);
                break;
            case "lbtn_dblclk":
				this.inputbox.check("dblclk", x, y);
                break;
            case "rbtn_down":
				this.inputbox.check("right", x, y);
                break;
            case "move":
				this.inputbox.check("move", x, y);
                if(this.inputbox.text.length > 0) this.reset_bt.checkstate("move", x, y);
				else this.search_bt.checkstate("move", x, y);
                break;
        };
    };

    this.on_key = function(event, vkey) {
        switch(event) {
            case "down":
				this.inputbox.on_key_down(vkey);
                break;
        };
    };

    this.on_char = function(code) {
        this.inputbox.on_char(code);
    };

	this.on_focus = function(is_focused) {
		this.inputbox.on_focus(is_focused);
	};
};

oScrollbar = function(themed) {
    this.themed = themed;
    this.showButtons = true;
    this.buttons = Array(null, null, null);
    this.buttonType = {cursor: 0, up: 1, down: 2};
    this.buttonClick = false;
    this.cursorHover = false;
    this.cursorDrag = false;
    this.color_bg = colors.normal_bg;
    this.color_txt = colors.normal_txt;

    if(this.themed) {
        this.theme = window.CreateThemeManager("scrollbar");
    } else {
        this.theme = false;
    };

    this.setNewColors = function() {
        this.color_bg = colors.normal_bg;
        this.color_txt = colors.normal_txt;
        this.setButtons();
        this.setCursorButton();
    };

    this.setButtons = function() {
        if(this.themed) {
            this.upImage_normal = gdi.CreateImage(this.w, this.w);
            var gb = this.upImage_normal.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 1);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.5), 0, 255);
            };
        } else {
            this.upImage_normal = gdi.CreateImage(70, 70);
            var gb = this.upImage_normal.GetGraphics();
            DrawPolyStar(gb, 11, 16, 44, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.5), 0, 255);
        };
        this.upImage_normal.ReleaseGraphics(gb);

        if(this.themed) {
            this.upImage_hover = gdi.CreateImage(this.w, this.w);
            gb = this.upImage_hover.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 2);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 0, blendColors(this.color_txt, this.color_bg, 0.3), blendColors(this.color_txt, this.color_bg, 0.3), 0, 255);
            };
        } else {
            this.upImage_hover = gdi.CreateImage(70, 70);
            var gb = this.upImage_hover.GetGraphics();
            DrawPolyStar(gb, 11, 16, 44, 1, 3, 0, blendColors(this.color_txt, this.color_bg, 0.3), blendColors(this.color_txt, this.color_bg, 0.3), 0, 255);
        };
        this.upImage_hover.ReleaseGraphics(gb);

        if(this.themed) {
            this.upImage_down = gdi.CreateImage(this.w, this.w);
            gb = this.upImage_down.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 3);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.05), 0, 255);
            };
        } else {
            this.upImage_down = gdi.CreateImage(70, 70);
            gb = this.upImage_down.GetGraphics();
            DrawPolyStar(gb, 11, 13, 44, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.05), 0, 255);
        };
        this.upImage_down.ReleaseGraphics(gb);

        if(this.themed) {
            this.downImage_normal = gdi.CreateImage(this.w, this.w);
            gb = this.downImage_normal.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 5);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.5), 180, 255);
            };
        } else {
            this.downImage_normal = gdi.CreateImage(70, 70);
            gb = this.downImage_normal.GetGraphics();
            DrawPolyStar(gb, 11, 10, 44, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.5), 180, 255);
        };
        this.downImage_normal.ReleaseGraphics(gb);

        if(this.themed) {
            this.downImage_hover = gdi.CreateImage(this.w, this.w);
            gb = this.downImage_hover.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 6);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 1, blendColors(this.color_txt, this.color_bg, 0.3), blendColors(this.color_txt, this.color_bg, 0.3), 180, 255);
            };
        } else {
            this.downImage_hover = gdi.CreateImage(70, 70);
            gb = this.downImage_hover.GetGraphics();
            DrawPolyStar(gb, 11, 10, 44, 1, 3, 1, blendColors(this.color_txt, this.color_bg, 0.3), blendColors(this.color_txt, this.color_bg, 0.3), 180, 255);
        };
        this.downImage_hover.ReleaseGraphics(gb);

        if(this.themed) {
            this.downImage_down = gdi.CreateImage(this.w, this.w);
            gb = this.downImage_down.GetGraphics();
            try {
                this.theme.SetPartAndStateId(1, 7);
                this.theme.DrawThemeBackground(gb, 0, 0, this.w, this.w);
            } catch(e) {
                DrawPolyStar(gb, 4, 4, this.w-8, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.05), 180, 255);
            };
        } else {
            this.downImage_down = gdi.CreateImage(70, 70);
            gb = this.downImage_down.GetGraphics();
            DrawPolyStar(gb, 11, 13, 44, 1, 3, 0, colors.normal_txt, blendColors(this.color_txt, this.color_bg, 0.05), 180, 255);
        };
        this.downImage_down.ReleaseGraphics(gb);

        for(i = 1; i < this.buttons.length; i++) {
            switch(i) {
            case this.buttonType.cursor:
                this.buttons[this.buttonType.cursor] = new button(this.cursorImage_normal, this.cursorImage_hover, this.cursorImage_down,"scrollbarcursor");
                break;
            case this.buttonType.up:
                this.buttons[this.buttonType.up] = new button(this.upImage_normal.Resize(this.w,this.w,2), this.upImage_hover.Resize(this.w,this.w,2), this.upImage_down.Resize(this.w,this.w,2),"scrollbarup");
                break;
            case this.buttonType.down:
                this.buttons[this.buttonType.down] = new button(this.downImage_normal.Resize(this.w,this.w,2), this.downImage_hover.Resize(this.w,this.w,2), this.downImage_down.Resize(this.w,this.w,2),"scrollbardown");
                break;
            };
        };
    };

    this.setCursorButton = function() {
        var nW = fw_scrollbarNormalWidth(1);
        var hW = fw_scrollbarHoverWidth(1);
        var dW = fw_scrollbarDownWidth(1);
        var thumbTop = fw_scrollbarThumbTop(1);
        var thumbH = fw_scrollbarThumbHeight(this.cursorh, 1);
        this.cursorImage_normal = gdi.CreateImage(this.cursorw, this.cursorh);
        var gb = this.cursorImage_normal.GetGraphics();
		fw_scrollbarDrawThumb(gb, this.cursorw-cScrollBar.normalWidth, thumbTop, nW, thumbH, colors.scrollbar_normal_cursor);
        this.cursorImage_normal.ReleaseGraphics(gb);

        this.cursorImage_hover = gdi.CreateImage(this.cursorw, this.cursorh);
        gb = this.cursorImage_hover.GetGraphics();
        if(this.themed) {
            try {
                this.theme.SetPartAndStateId(3, 2);
                this.theme.DrawThemeBackground(gb, 0, 0, this.cursorw, this.cursorh);
                if(this.cursorh >= 30) {
                    this.theme.SetPartAndStateId(9, 2);
                    this.theme.DrawThemeBackground(gb, 0, 0, this.cursorw, this.cursorh);
                };
            } catch(e) {
                gb.FillSolidRect(1, 0, this.cursorw-2, this.cursorh, blendColors(this.color_txt, this.color_bg, 0.3));
            };
        } else {
			fw_scrollbarDrawThumb(gb, this.cursorw-hW, thumbTop, hW, thumbH, colors.scrollbar_hover_cursor);
        };
        this.cursorImage_hover.ReleaseGraphics(gb);

        this.cursorImage_down = gdi.CreateImage(this.cursorw, this.cursorh);
        gb = this.cursorImage_down.GetGraphics();
        if(this.themed) {
            try {
                this.theme.SetPartAndStateId(3, 3);
                this.theme.DrawThemeBackground(gb, 0, 0, this.cursorw, this.cursorh);
                if(this.cursorh >= 30) {
                    this.theme.SetPartAndStateId(9, 3);
                    this.theme.DrawThemeBackground(gb, 0, 0, this.cursorw, this.cursorh);
                };
            } catch(e) {
                gb.FillSolidRect(1, 0, this.cursorw-2, this.cursorh, blendColors(this.color_txt, this.color_bg, 0.05));
            };
        } else {
			fw_scrollbarDrawThumb(gb, this.cursorw-dW, thumbTop, dW, thumbH, colors.scrollbar_down_cursor);
        };
        this.cursorImage_down.ReleaseGraphics(gb);

        this.buttons[this.buttonType.cursor] = new button(this.cursorImage_normal, this.cursorImage_hover, this.cursorImage_down,"scrollbarcursor");
        this.buttons[this.buttonType.cursor].x = this.x;
        this.buttons[this.buttonType.cursor].y = this.cursory;
    };

    this.draw = function(gr) {
        if(cScrollBar.visible) this.buttons[this.buttonType.cursor].draw(gr, this.x, this.cursory, 255);
        if(this.showButtons && properties.drawUpAndDownScrollbar) {
            this.buttons[this.buttonType.up].draw(gr, this.x, this.y, 255);
            this.buttons[this.buttonType.down].draw(gr, this.x, this.areay + this.areah, 255);
        };
    };

    this.updateScrollbar = function() {
        var prev_cursorh = this.cursorh;
        this.total = brw.rowsCount+properties.addedRows_end;
        this.rowh = properties.rowHeight;
        try { brw.buildRowTops(); } catch (eBT2) {   }
        var sg_ch = (typeof brw.contentH == 'number' && brw.contentH > 0) ? brw.contentH : (brw.rowsCount * this.rowh);
        this.totalh = sg_ch + properties.addedRows_end * this.rowh + brw.PaddingTop*2 + properties.margin_bottom;

        cScrollBar.visible = (this.totalh > brw.h +5 );

        this.cursorw = cScrollBar.activeWidth;

        if(this.total > 0) {
            this.cursorh = Math.round((brw.h / this.totalh) * this.areah);
            if(this.cursorh < cScrollBar.minCursorHeight) this.cursorh = cScrollBar.minCursorHeight;
        } else {
            this.cursorh = cScrollBar.minCursorHeight;
        };
        this.setCursorY();
        if(this.cursorh != prev_cursorh) this.setCursorButton();
    };

    this.setCursorY = function() {
        var ratio = scroll / (this.totalh - brw.h);
        this.cursory = this.areay + Math.round((this.areah - this.cursorh) * ratio);
    };

    this.setSize = function() {
        if(properties.drawUpAndDownScrollbar) this.buttonh = cScrollBar.width;
		else this.buttonh = 0;
        this.x = brw.x + brw.w-cScrollBar.activeWidth;
        this.y = brw.y - properties.headerBarHeight*0-brw.PaddingTop;
        this.w = cScrollBar.activeWidth;
        this.h = brw.h + properties.headerBarHeight*0;
        if(this.showButtons) {
            this.areay = this.y + this.buttonh;
            this.areah = this.h - (this.buttonh * 2);
        } else {
            this.areay = this.y;
            this.areah = this.h;
        };
        this.setButtons();
    };

    this.setScrollFromCursorPos = function() {
        var ratio = (this.cursory - this.areay) / (this.areah - this.cursorh);
        scroll = Math.round((this.totalh - brw.h) * ratio);
    };

    this.cursorCheck = function(event, x, y) {
		if(!this.buttons[this.buttonType.cursor]) return;
        switch(event) {
        case "down":
            var tmp = this.buttons[this.buttonType.cursor].checkstate(event, x, y);
			if(tmp == ButtonStates.down) {
                this.cursorClickX = x;
                this.cursorClickY = y;
                this.cursorDrag = true;
                this.cursorDragDelta = y - this.cursory;
            };
            break;
        case "up":
			this.buttons[this.buttonType.cursor].checkstate(event, x, y);
            if(this.cursorDrag) {
                this.setScrollFromCursorPos();
                brw.repaint();
            };
            this.cursorClickX = 0;
            this.cursorClickY = 0;
            this.cursorDrag = false;
            break;
        case "move":
			var state = this.buttons[this.buttonType.cursor].checkstate(event, x, y);
			if(state == ButtonStates.hover && !this.cursorHover) {
				this.cursorHover = true;
				brw.repaint();
			} else if(this.cursorHover && state != ButtonStates.hover){
				this.cursorHover = false;
				brw.repaint();
			}
            if(this.cursorDrag) {
                this.cursory = y - this.cursorDragDelta;
                if(this.cursory + this.cursorh > this.areay + this.areah) {
                    this.cursory = (this.areay + this.areah) - this.cursorh;
                };
                if(this.cursory < this.areay) {
                    this.cursory = this.areay;
                };
                this.setScrollFromCursorPos();
                brw.repaint();
            };
            break;
		case "leave":
			this.buttons[this.buttonType.cursor].checkstate(event, 0, 0);
			break;
        };
    };

    this._isHover = function(x, y) {
        return (x >= this.x && x <= this.x + this.w && y >= this.y && y <= this.y + this.h);
    };

    this._isHoverArea = function(x, y) {
        return (x >= this.x && x <= this.x + this.w && y >= this.areay && y <= this.areay + this.areah);
    };

    this._isHoverCursor = function(x, y) {
        return (x >= this.x && x <= this.x + this.w && y >= this.cursory && y <= this.cursory + this.cursorh);
    };

    this.on_mouse = function(event, x, y, delta) {
        this.isHover = this._isHover(x, y);
        this.isHoverArea = this._isHoverArea(x, y);
        this.isHoverCursor = this._isHoverCursor(x, y);
        this.isHoverButtons = this.isHover && !this.isHoverCursor && !this.isHoverArea;
        this.isHoverEmptyArea = this.isHoverArea && !this.isHoverCursor;

        var scroll_step = properties.rowHeight;
        var scroll_step_page = brw.h;

        switch(event) {
            case "down":
            case "dblclk":
                if((this.isHoverCursor || this.cursorDrag) && !this.buttonClick && !this.isHoverEmptyArea) {
                    this.cursorCheck(event, x, y);
                } else {
                    var bt_state = ButtonStates.normal;
                    for(var i = 1; i < 3; i++) {
                        switch(i) {
                            case 1:
                                bt_state = this.buttons[i].checkstate(event, x, y);
                                if((event == "down" && bt_state == ButtonStates.down) || (event == "dblclk" && bt_state == ButtonStates.hover)) {
                                    this.buttonClick = true;
                                    scroll = scroll - scroll_step;
                                    scroll = check_scroll(scroll);
                                    if(!cScrollBar.timerID) {
                                        cScrollBar.timerID = setInterval(function() {
                                            if(cScrollBar.timerCounter > 6) {
                                                scroll = scroll - scroll_step;
                                                scroll = check_scroll(scroll);
                                            } else {
                                                cScrollBar.timerCounter++;
                                            };
                                        }, 80);
                                    };
                                };
                                break;
                            case 2:
                                bt_state = this.buttons[i].checkstate(event, x, y);
                                if((event == "down" && bt_state == ButtonStates.down) || (event == "dblclk" && bt_state == ButtonStates.hover)) {
                                    this.buttonClick = true;
                                    scroll = scroll + scroll_step;
                                    scroll = check_scroll(scroll);
                                    if(!cScrollBar.timerID) {
                                        cScrollBar.timerID = setInterval(function() {
                                            if(cScrollBar.timerCounter > 6) {
                                                scroll = scroll + scroll_step;
                                                scroll = check_scroll(scroll);
                                            } else {
                                                cScrollBar.timerCounter++;
                                            };
                                        }, 80);
                                    };
                                };
                                break;
                        };
                    };
                    if(!this.buttonClick && this.isHoverEmptyArea) {
                        if(y < this.cursory) {
                            this.buttonClick = true;
                            scroll = scroll - scroll_step_page;
                            scroll = check_scroll(scroll);
                            if(!cScrollBar.timerID) {
                                cScrollBar.timerID = setInterval(function() {
                                    if(cScrollBar.timerCounter > 6 && g_cursor.y < brw.scrollbar.cursory) {
                                        scroll = scroll - scroll_step_page;
                                        scroll = check_scroll(scroll);
                                    } else {
                                        cScrollBar.timerCounter++;
                                    };
                                }, 80);
                            };
                        } else {
                            this.buttonClick = true;
                            scroll = scroll + scroll_step_page;
                            scroll = check_scroll(scroll);
                            if(!cScrollBar.timerID) {
                                cScrollBar.timerID = setInterval(function() {
                                    if(cScrollBar.timerCounter > 6 && g_cursor.y > brw.scrollbar.cursory + brw.scrollbar.cursorh) {
                                        scroll = scroll + scroll_step_page;
                                        scroll = check_scroll(scroll);
                                    } else {
                                        cScrollBar.timerCounter++;
                                    };
                                }, 80);
                            };
                        };
                    };
                };
                break;
            case "right":
            case "up":
                if(cScrollBar.timerID) {
                    window.ClearInterval(cScrollBar.timerID);
                    cScrollBar.timerID = false;
                };
                cScrollBar.timerCounter = -1;

                this.cursorCheck(event, x, y);
                for(var i = 1; i < 3; i++) {
                    this.buttons[i].checkstate(event, x, y);
                };
                this.buttonClick = false;
                break;
            case "move":
                this.cursorCheck(event, x, y);
                for(var i = 1; i < 3; i++) {
                    this.buttons[i].checkstate(event, x, y);
                };
                break;
            case "wheel":
                if(!this.buttonClick) {
                    this.updateScrollbar();
                };
                break;
            case "leave":
                this.cursorCheck(event, 0, 0);
                for(var i = 1; i < 3; i++) {
                    this.buttons[i].checkstate(event, 0, 0);
                };
                break;
        };
    };
};

function sgHeaderRowsOf(groupId) {
    var gp = null;
    try { gp = brw.groups[groupId]; } catch (eSH) { gp = null; }
    if (gp && gp.headerTotalRows) return gp.headerTotalRows;
    return properties.groupHeaderRowsNumber;
}
function sgHdrPx() {
    var h = Math.round((properties.defaultRowHeight || 30) * (g_zoom_percent || 100) / 100);
    return h > 0 ? h : 30;
}
function sgListVisibleScroll() {
    if (!isFinite(scroll_)) return 0;
    return sgSnapScrollBoundary(scroll_);
}
function sgSnapScrollBoundary(pixel) {
    if (!(pixel > 0)) return 0;
    try {
        if (typeof brw === "undefined" || !brw || !brw.buildRowTops) return pixel;
        brw.buildRowTops();
        var tops = (brw.rowDisplayTops && brw.rowDisplayTops.length == brw.rows.length) ? brw.rowDisplayTops : brw.rowTops;
        var hs = brw.rowHeights || [];
        if (!tops || tops.length == 0) return pixel;
        var lo = 0, hi = tops.length - 1, best = 0;
        while (lo <= hi) {
            var mid = (lo + hi) >> 1;
            if (tops[mid] <= pixel) { best = mid; lo = mid + 1; }
            else hi = mid - 1;
        }
        var downEdge = tops[best];
        if (!isFinite(downEdge)) downEdge = 0;
        var k = best + 1;
        while (k < tops.length && tops[k] <= downEdge) k++;
        var upEdge = (k < tops.length) ? tops[k] : (downEdge + (hs[best] || properties.rowHeight));
        if (!isFinite(upEdge) || upEdge < downEdge) upEdge = downEdge;
        return ((pixel - downEdge) <= (upEdge - pixel)) ? downEdge : upEdge;
    } catch (eSnap) { return pixel; }
}
function sgHeaderRowsForGroup(gr) {
    if (!gr) return properties.groupHeaderRowsNumber;
    var base = properties.groupHeaderRowsNumberSimple;
    var n = gr.isSub ? 1 : base;
    if (!gr.isSub && properties.isClassicalTemplate && gr.subTitle) n += 1;
    return n;
}
function sgCnNumeral(n) {
    var d = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    if (!(n > 0)) return "";
    if (n < 10) return d[n];
    if (n < 20) return "十" + (n % 10 ? d[n % 10] : "");
    var tens = Math.floor(n / 10), ones = n % 10;
    if (tens < 10) return d[tens] + "十" + (ones ? d[ones] : "");
    return String(n);
}
function sgClassicalWorkIndent(gr) {
    try {
        if (gr && gr.CalcTextWidth) {
            var w3 = gr.CalcTextWidth("000", g_font.normal) + 11;
            var w1 = gr.CalcTextWidth("1    ", g_font_light);
            var x = 10 + w3 - w1;
            if (x > 0) return x;
        }
    } catch (eWI) {   }
    return 10;
}
oGroup = function(index, start, handle, groupkey) {
	this.index = index;
	this.start = start;
	this.count = 1;
    this.metadb = handle;
    this.marginTop = 10;
    this.marginBottom = 10;
    this.groupkey = groupkey;
	this.groupkeysplit = groupkey.split(" ^^ ");
    this.cachekey = process_cachekey(handle);
    this.is_fallback = false;
    this.cover_img = null;
	this.isPlaying = false;
    this.cover_type = null;
    this.tracktype = TrackType(handle);
    this.tracks = [];
    this.load_requested = 0;
	this.cover_formated = false;
	this.mask_applied = false;
    this.save_requested = false;
    this.collapsed = properties.autocollapse;
    this.TimeString = "";
    this.TotalTime = 0;
	this.track_rating = false;

	this.FormatTime = function(time) {
		time_txt = "";
		if (time > 0) {
			totalS = Math.round(time);
			totalS -= (totalW = Math.floor(totalS / 604800)) * 604800;
			totalS -= (totalD = Math.floor(totalS / 86400)) * 86400;
			totalS -= (totalH = Math.floor(totalS / 3600)) * 3600;
			totalS -= (totalM = Math.floor(totalS / 60)) * 60;

			txt_week = (totalW > 0) ? `${totalW}周` : '';
			txt_day = (totalD > 0) ? `${totalD}天` : '';	
			txt_hour = (totalH > 0) ? `${totalH}小时` : '';
            txt_mins = (totalM > 0) ? `${totalM}分钟` : '';

			time_txt = `${txt_week}${txt_day}${txt_hour}${txt_mins}${totalS}秒`;
		}
		return time_txt;
	}
    this.finalize = function(count, tracks) {
        this.tracks = tracks.slice(0);
        this.tooltip = Array();
        this.count = count;
        if(count < properties.minimumRowsNumberPerGroup) {
            this.rowsToAdd = properties.minimumRowsNumberPerGroup - count;
        } else {
            this.rowsToAdd = 0;
        };
        this.rowsToAdd += properties.showGroupHeaders ? 0 : properties.extraRowsNumber;
        if(this.isSub) this.rowsToAdd = 0;
		this.TimeString = this.FormatTime(this.TotalTime);
        if(this.collapsed) {
            if(brw.expanded_group<0 && brw.focusedTrackId >= this.start && brw.focusedTrackId < this.start + count) {
				brw.expand_group(index);
            }
        };
    };
};

oBrowser = function(name) {
    this.name = name;
    this.groups = [];
    this.rows = [];
	this.hoverRatingRow = -1;
	this.source_idx = -1;
    this.SHIFT_start_id = null;
    this.SHIFT_count = 0;
    this.scrollbar = new oScrollbar(themed = cScrollBar.themed);
    this.keypressed = false;
    this.showNowPlaying_trigger = false;
    this.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
	this.FirstInitialisationDone = false;
	this.dontFlashNowPlaying = false;
	this.totaltracks = 0;
	this.drag_tracks = false;
	this.dragSource_track = -1;
	this.cursorHand = false;
	this.coverMask = false;
    this.cover_img_mask = null;
	this.drawLeftLine = false;
	this.followNowPlaying = false;
	this.playlist_on_next_populate = -1;
	this.rating_rowId = -1;
	this.dont_scroll_to_focus = false;
	this.expanded_group = -1;
	this.playlistId2row = Array();
    this.launch_populate = function() {
        var launch_timer = setTimeout(function(){
            brw.populate(is_first_populate = true,0);
            if(properties.DropInplaylist) pman.populate(exclude_active = false, reset_scroll = true);
            launch_timer && clearTimeout(launch_timer);
            launch_timer = false;
        }, 5);
    };

    this.repaint = function() {
        if (!window.IsVisible) {
            return;
        }
        repaint_main1 = repaint_main2;
    };

    this.cover_repaint = function() {
        if (!window.IsVisible) {
            return;
        }
        repaint_cover1 = repaint_cover2;
    };

    this.repaintNowPlayingRow = function() {
        if (!window.IsVisible) return;
        var np_y = this.nowplaying_y;
        if (typeof np_y != "number" || isNaN(np_y)) return;
        var rh = properties.rowHeight;
        var top = Math.max(this.y, np_y);
        var bot = Math.min(this.y + this.h, np_y + rh);
        if (bot > top) window.RepaintRect(this.x, top, this.w, bot - top);
    };

    this.getTrackRowCover = function(g, w, h) {
        var grp = this.groups[g];
        if (!grp) return null;
        var src = grp.cover_img;
        if (!src || typeof src == "string") return null;
        if (grp.trc_src === src && grp.trc_w === w && grp.trc_h === h) return grp.trc_img;
        var out = src;
        try {
            if (src.Width > w || src.Height > h) out = FormatCover(src, w, h, false);
        } catch (eTRC) { out = src; }
        grp.trc_src = src;
        grp.trc_w = w;
        grp.trc_h = h;
        grp.trc_img = out;
        return out;
    };

    this.getTrackRowCoverFor = function(row, g, w, h) {
        var metadb = row ? row.metadb : null;
        if (metadb) {
            var isLx = false;
            try { isLx = (typeof eoleLxCoverIsBridgeUrl === 'function') && eoleLxCoverIsBridgeUrl(metadb.RawPath); } catch (eLx0) { isLx = false; }
            var vfile = '';
            if (!isLx) {
                try { if (typeof eoleVideoFrameCoverLookup === 'function') vfile = eoleVideoFrameCoverLookup(metadb) || ''; } catch (eVf0) { vfile = ''; }
            }
            var rfile = '';
            if (!isLx && !vfile) {
                try {
                    var rtt = TrackType(metadb);
                    if (rtt === 3 && typeof eoleRadioLogoFile === 'function') rfile = eoleRadioLogoFile(metadb) || '';
                } catch (eRf0) { rfile = ''; }
            }
            if (isLx || vfile || rfile) {
                var file = vfile || rfile;
                if (isLx) {
                    try { file = eoleLxCoverLookup(metadb); } catch (eLx1) { file = ''; }
                }
                if (!file) return null;
                if (row.lx_cover_img && row.lx_cover_file === file) {
                    var src = row.lx_cover_img;
                    if (row.lx_fmt_src === src && row.lx_fmt_w === w && row.lx_fmt_h === h) return row.lx_fmt_img;
                    var out = src;
                    try { if (src.Width > w || src.Height > h) out = FormatCover(src, w, h, false); } catch (eLxF) { out = src; }
                    row.lx_fmt_src = src;
                    row.lx_fmt_w = w;
                    row.lx_fmt_h = h;
                    row.lx_fmt_img = out;
                    return out;
                }
                if (row.lx_cover_failed === file) return null;
                if (!row.lx_cover_loading || row.lx_cover_file !== file) {
                    row.lx_cover_loading = true;
                    row.lx_cover_file = file;
                    row.lx_cover_img = null;
                    row.lx_cover_failed = '';
                    var _row = row;
                    (async function() {
                        var img = null;
                        try { img = await gdi.LoadImageAsyncV2(window.ID, file); } catch (eLxA) { img = null; }
                        if (!isImage(img)) { try { img = load_image_from_cache_direct(file); } catch (eLxB) { img = null; } }
                        if (_row.lx_cover_file !== file) return;
                        _row.lx_cover_loading = false;
                        if (!isImage(img)) {
                            _row.lx_cover_file = '';
                            _row.lx_cover_failed = file;
                            return;
                        }
                        var fmt = img;
                        try { if (img.Width > w || img.Height > h) fmt = FormatCover(img, w, h, false); } catch (eLxC) { fmt = img; }
                        if (!isImage(fmt)) fmt = img;
                        _row.lx_cover_img = fmt;
                        _row.lx_fmt_src = fmt;
                        _row.lx_fmt_w = w;
                        _row.lx_fmt_h = h;
                        _row.lx_fmt_img = fmt;
                        try { brw.repaint(); } catch (eLxR) {   }
                    })();
                }
                return null;
            }
        }
        return this.getTrackRowCover(g, w, h);
    };

    this.setSize = function(x, y, w, h) {
        this.x = x;

		if(properties.showGroupHeaders)
			this.PaddingTop = 10;
		else this.PaddingTop = 7;

        this.y = y + this.PaddingTop;
        this.w = w;
        this.h = h;
        this.marginLR = 0;
        this.paddingLeft = 1;
        this.paddingRight = 11;

        this.groupHeaderRowHeight = properties.groupHeaderRowsNumberSimple;
        this.totalRows = Math.ceil(this.h / properties.rowHeight);
        this.totalRowsVis = Math.floor(this.h / properties.rowHeight);

        g_filterbox.setSize(this.w, cFilterBox.h+2, g_fsize);

        this.scrollbar.setSize();

        if(!isFinite(scroll)) scroll = 0;
        scroll = check_scroll(scroll);
        scroll_ = scroll;

        this.scrollbar.updateScrollbar();

        g_first_populate_done && this.gettags();

        properties.DropInplaylist && pman.setSize(ww, y + 45, ww, h - 90);
    };

    this.collapseAll = function(bool) {
        var end = this.groups.length;
        for(i = 0; i < end; i++) {
			if(this.groups[i].isPlaying) {
				this.groups[i].collapsed = false;
				this.expanded_group = i;
			} else this.groups[i].collapsed = bool;
        };
        this.setList();
        g_focus_row = this.getOffsetFocusItem(g_focus_id);
        if(brw.rowTop(g_focus_row) < scroll || brw.rowTop(g_focus_row) + brw.rowHeightAt(g_focus_row) > scroll + brw.h) {
            scroll = brw.rowTop(g_focus_row) - Math.floor(brw.totalRowsVis / 2) * properties.rowHeight;
            scroll = check_scroll(scroll);
            scroll_ = scroll;
        };
        if(this.rowsCount > 0) brw.gettags(true);
        this.scrollbar.updateScrollbar();
        this.repaint();
    };
	this.expand_group = function(new_id) {
		(this.expanded_group > -1 && this.expanded_group < this.groups.length) && (this.groups[this.expanded_group].collapsed = true);
        this.expanded_group = new_id;
		this.groups[new_id].collapsed = false;
    };
    this.set_selected_items = function() {
		var tot = this.rows.length;
		for(r = 0; r < tot; r++) {
			if(this.rows[r].type !== 99)
				this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
				if(this.rows[r].selected)
					this.groups[this.rows[r].albumId].selected = true;
		}
	};

    this.showNowPlaying = function(flash_nowplaying, force) {
		var flash_nowplaying = typeof flash_nowplaying !== 'undefined' ? flash_nowplaying : true;

        if(fb.IsPlaying) {
			g_filterbox.clearInputbox();
            try {
                this.nowplaying = plman.GetPlayingItemLocation();
                if(this.nowplaying.IsValid) {
                    if(plman.PlayingPlaylist != g_active_playlist) {
						if(properties.lockOnPlaylistNamed != "") {
							if(properties.enableAutoSwitchPlaylistMode) {
								brw.setDisplayedPlaylistProperties(false);
							}
							return;
						}
						if(!force && g_playlist_user_override > -1 && g_playlist_user_override == g_active_playlist
							&& g_playlist_override_playing == plman.PlayingPlaylist) return;
                        g_active_playlist = plman.ActivePlaylist = plman.PlayingPlaylist;
						g_playlist_user_override = -1;
						this.showNowPlaying_trigger = true;
						this.populate(is_first_populate = true,21);
                    } else {
						g_focus_id_prev = g_focus_id;
						g_focus_id = this.nowplaying.PlaylistItemIndex;
						g_focus_row = this.getOffsetFocusItem(g_focus_id);

						g = this.rows[g_focus_row].albumId;
						if(this.groups[g].collapsed && properties.showGroupHeaders) {
							this.expand_group(g);
							this.setList();
							this.scrollbar.updateScrollbar();
						} else {
						};
						plman.SetPlaylistFocusItem(g_active_playlist, g_focus_id);
						this.showFocusedItem();
						if(this.rowsCount > 0) this.gettags(true);
						if(!cNowPlaying.flashEnable && !this.dontFlashNowPlaying && flash_nowplaying) {
							cNowPlaying.flashEnable = true;
							cNowPlaying.flashescounter = -2;
							cNowPlaying.flash = false;
						} else this.dontFlashNowPlaying=false;
					}
                };
            } catch (e) {   };
        };
    };

    this.showFocusedItem = function(g_focus_row) {
		g_focus_row = typeof g_focus_row !== 'undefined' ? g_focus_row : this.getOffsetFocusItem(g_focus_id);
		if(g_focus_row < 0 || !this.rows[g_focus_row]) g_focus_row = 0;
		var sg_row_top = this.rowTop(g_focus_row);
		var sg_row_h = this.rowHeightAt(g_focus_row);
		   if(properties.showGroupHeaders) {
				scroll_to_track = sg_row_top - Math.floor(this.totalRowsVis/4) * properties.rowHeight;
				var sg_album_id = (this.rows[g_focus_row] ? this.rows[g_focus_row].albumId : -1);
				var sg_grp = (sg_album_id >= 0 && this.groups[sg_album_id]) ? this.groups[sg_album_id] : null;
				scroll_to_header = sg_grp ? this.rowTop(sg_grp.rowId) : sg_row_top;
				if(sg_row_top - scroll_to_header + sg_row_h > wh - properties.rowHeight*5) scroll=scroll_to_track
				else scroll=scroll_to_header
		   } else
				scroll = sg_row_top - Math.floor(this.totalRowsVis / 4) * properties.rowHeight;

			scroll = check_scroll(scroll);
			if(scroll < 0) scroll = 0;

            this.scrollbar.updateScrollbar();
    };

    this.selectAtoB = function(start_id, end_id) {
        var affectedItems = Array();

        if(this.SHIFT_start_id == null) {
            this.SHIFT_start_id = start_id;
        };

        var previous_focus_id = g_focus_id;

        if(start_id < end_id) {
            var deb = start_id;
            var fin = end_id;
        } else {
            var deb = end_id;
            var fin = start_id;
        };

        for(var i = deb; i <= fin ;i++) {
            affectedItems.push(i);
        };
        plman.SetPlaylistSelection(g_active_playlist, affectedItems, true);

        plman.SetPlaylistFocusItem(g_active_playlist, end_id);
		focus_changes.collapse = true;
        if(affectedItems.length > 1) {
            if(end_id > previous_focus_id) {
                var delta = end_id - previous_focus_id;
                this.SHIFT_count += delta;
            } else {
                var delta = previous_focus_id - end_id;
                this.SHIFT_count -= delta;
            };
        };
    };

    this.getAlbumIdfromTrackId = function(valeur) {
        if(valeur < 0) {
            return -1;
        } else {
            var mediane = 0; var deb = 0; var fin = this.groups.length - 1;
            while(deb <= fin){
                mediane = Math.floor((fin + deb)/2);
                if(valeur >= this.groups[mediane].start && valeur < this.groups[mediane].start + this.groups[mediane].count) {
                    return mediane;
                } else if(valeur < this.groups[mediane].start) {
                    fin = mediane - 1;
                } else {
                    deb = mediane + 1;
                };
            };
            return -1;
        };
    };
    this.getRowIdfromPlaylistTrackId = function(valeur) {
        if(valeur < 0) {
            return -1;
        } else {
            var diff = 0;
			var albumId = this.getAlbumIdfromTrackId(valeur);
			var return_row = this.groups[albumId].rowId;
			var fin = this.rows.length-1;//rowId + this.groups[albumId].count - 1;
            while(return_row <= fin){
				while(this.rows[return_row].type != 0) {
					return_row = return_row+1;
				};				
				if(valeur == this.rows[return_row].playlistTrackId_original) {
					return return_row;
				} else return_row = return_row+1;
            };
            return -1;
        };
    };
    this.getOffsetFocusItem = function(fid) {
        var row_idx = 0;

        if(fid > -1) {
			if(!(properties.autocollapse && properties.showGroupHeaders)) return this.playlistId2row[fid];

            if(properties.showGroupHeaders) {
                g_focus_album_id = this.getAlbumIdfromTrackId(fid);
				var tot = this.rows.length;
                for(i = 0; i < tot; i++) {
                    if(this.rows[i].type != 0 && this.rows[i].type != 99 && this.rows[i].albumId == g_focus_album_id) {
                        if(this.groups[g_focus_album_id].collapsed) {
                            row_idx = i;
                        } else {
                            var albumTrackId = g_focus_id - this.groups[g_focus_album_id].start;
                            row_idx = i + sgHeaderRowsOf(g_focus_album_id) + albumTrackId;
                        };
                        break;
                    };
                };
            } else {
                g_focus_album_id = this.getAlbumIdfromTrackId(fid);
				var tot = this.rows.length;
                for(i = 0; i < tot; i++) {
                    if(this.rows[i].type == 0 && this.rows[i].albumId == g_focus_album_id) {
                        var albumTrackId = g_focus_id - this.groups[g_focus_album_id].start;
                        row_idx = i + albumTrackId;
                        break;
                    };
                };
            };
        };
        return row_idx;
    };
	this.setActivePlaylist = function(call){
		var g_active_playlist_new=-1;
		if(g_active_playlist<0 || g_active_playlist==null) g_active_playlist = 0;

		if(g_playlist_user_override > -1) {
			if(g_playlist_user_override > plman.PlaylistCount - 1
				|| g_playlist_user_override != plman.ActivePlaylist
				|| g_playlist_override_playing != plman.PlayingPlaylist
				|| !properties.lockOnNowPlaying
				|| properties.lockOnPlaylistNamed != "") g_playlist_user_override = -1;
		}

		if(this.playlist_on_next_populate>-1){
			g_active_playlist_new = this.playlist_on_next_populate;
		} else if(g_playlist_user_override > -1) {
			g_active_playlist_new = g_playlist_user_override;
		} else if(properties.lockOnPlaylistNamed!="") {
			g_active_playlist_new = check_playlist(properties.lockOnPlaylistNamed);
			if(g_active_playlist_new==-1) {
				setOneProperty("lockOnPlaylistNamed",'');
				g_active_playlist_new = plman.ActivePlaylist;
			}
		}
		else if(fb.IsPlaying && properties.lockOnNowPlaying) g_active_playlist_new = plman.PlayingPlaylist;
		else if(properties.lockOnNowPlaying && !properties.displayActiveOnPlaybackStopped) g_active_playlist_new = g_active_playlist;
		else g_active_playlist_new = plman.ActivePlaylist;

		if(g_active_playlist_new < 0 || g_active_playlist_new > plman.PlaylistCount - 1) g_active_playlist_new = (plman.ActivePlaylist >= 0) ? plman.ActivePlaylist : 0;

		if(g_active_playlist!=g_active_playlist_new) changed = true;
		else changed = false;

		g_active_playlist = g_active_playlist_new;
		return changed;
	};
	this.setDisplayedPlaylistProperties = function(call_setAllProperties){
		if(properties.enableAutoSwitchPlaylistMode){
			var old_properties_lockOnNowPlaying = new_properties_lockOnNowPlaying = properties.lockOnNowPlaying;
			var old_properties_lockOnPlaylistNamed = new_properties_lockOnPlaylistNamed = properties.lockOnPlaylistNamed;
			if(layout_state.isEqual(1)){
				new_properties_lockOnNowPlaying=false;
				new_properties_lockOnPlaylistNamed="";
			} else if(main_panel_state.isEqual(1)){
				if(filters_panel_state.isMaximumValue()) new_properties_lockOnNowPlaying=false;
				else new_properties_lockOnNowPlaying=true;
				new_properties_lockOnPlaylistNamed="";
			} else if(properties.lockOnNowPlaying!=true){
				new_properties_lockOnNowPlaying=true;
				new_properties_lockOnPlaylistNamed="";
			}
			if(call_setAllProperties) setAllProperties();
			if(old_properties_lockOnNowPlaying != properties.lockOnNowPlaying || old_properties_lockOnPlaylistNamed != properties.lockOnPlaylistNamed || new_properties_lockOnNowPlaying != properties.lockOnNowPlaying || new_properties_lockOnPlaylistNamed != properties.lockOnPlaylistNamed){
				setOneProperty("lockOnPlaylistNamed","");
				setOneProperty("lockOnNowPlaying",new_properties_lockOnNowPlaying);
				if(!(this.source_idx == plman.PlayingPlaylist && properties.lockOnNowPlaying) && !(this.source_idx == plman.ActivePlaylist && !properties.lockOnNowPlaying)) brw.populate(true,17);
			}
		} else {
			if(call_setAllProperties) setAllProperties();
			changed = brw.setActivePlaylist(2);
			if(changed) brw.populate(true,71, false);
		}
	};
    this.init_groups = function() {
		var handle = null;
		var current = "";
		var previous = "";
        var g = 0, t = 0, r = 0, j = 0;
        var arr = [];
        var tr = [];

        var total = this.list.Count;
        this.totaltracks = 0;
		if(plman.PlaylistItemCount(g_active_playlist) > 0) {
			this.focusedTrackId = plman.GetPlaylistFocusItemIndex(g_active_playlist);
		} else {
			this.focusedTrackId = -1;
		};

		this.groups.splice(0, this.groups.length);
		this.rows.splice(0, this.rows.length);
		try { lxLoadItems(true); } catch (eLx0) {   }
        var tf = properties.tf_groupkey;
        var str_filter = process_string(filter_text);
        var isCls = !!properties.isClassicalTemplate;
        var prevAlbumKey = "";
        var prevBoundary = "";
        var prevSubKey_ = "";
        var prevSubTitle_ = "";
        var workSeqInAlbum = 0;
		for(var i = 0; i < total; i++) {
			handle = this.list[i];
            var gkc = "";
            try { gkc = String(handle.RawPath || ""); } catch (eGKC) { gkc = ""; }
            var gk_key = (gkc != "" && gkc.indexOf("://") === -1) ? (properties.groupTemplateIndex + "|" + gkc) : "";
            var tf_out;
            if (gk_key != "" && sg_gk_cache[gk_key] !== undefined) {
                tf_out = sg_gk_cache[gk_key];
            } else {
                tf_out = tf.EvalWithMetadb(handle).replace(/\r?\n/gm, ' ');
                if (gk_key != "") {
                    if (sg_gk_cache_n > 30000) { sg_gk_cache = {}; sg_gk_cache_n = 0; }
                    sg_gk_cache[gk_key] = tf_out;
                    sg_gk_cache_n++;
                }
            }
            arr = tf_out.split(/\s*##\s*/);
            if(arr.length < 2) arr.push("");
			try {
				var lxInfo0 = lxRowInfo(handle);
				if (lxInfo0) {
					if (arr.length > 1) {
						var lxParts = String(arr[1] || '').split(" ^^ ");
						if (lxInfo0.artist) lxParts[0] = String(lxInfo0.artist).replace(/\s*\^\^\s*/g, ' ');
						if (lxInfo0.title) lxParts[1] = String(lxInfo0.title).replace(/\s*\^\^\s*/g, ' ');
						arr[1] = lxParts.join(" ^^ ");
					}
					if (arr.length > 0 && lxInfo0.album) {
						var lxIsBridgeRow = false;
						try { lxIsBridgeRow = (typeof eoleLxCoverIsBridgeUrl === 'function') && eoleLxCoverIsBridgeUrl(gkc); } catch (eLxB1) { lxIsBridgeRow = false; }
						if (lxIsBridgeRow) {
							var lxAlbumName = String(lxInfo0.album).replace(/\s*##\s*/g, ' ').replace(/\s*\^\^\s*/g, ' ').replace(/\r?\n/g, ' ').trim();
							var lxAlbumArtist = String(lxInfo0.artist || '').replace(/\s*##\s*/g, ' ').replace(/\s*\^\^\s*/g, ' ').replace(/\r?\n/g, ' ').trim();
							if (lxAlbumName) {
								var lxGs0 = String(arr[0] || '').split(" ^^ ");
								while (lxGs0.length < 3) lxGs0.push('');
								lxGs0[0] = lxAlbumName;
								if (lxAlbumArtist) lxGs0[1] = lxAlbumArtist;
								arr[0] = lxGs0.join(" ^^ ");
							}
						}
					}
				}
			} catch (eLx4) {   }
            var clsInfo = null;
            if (isCls) {
                clsInfo = sgClassicalKeys(handle);
                current = clsInfo.albumKey.toLowerCase();
                if (clsInfo.subKey == "" && !(current != prevAlbumKey) && prevSubKey_ != "") {
                    clsInfo.subKey = prevSubKey_;
                    clsInfo.subTitle = prevSubTitle_;
                }
                var curBoundary = current + "\u0001" + (clsInfo.subKey || "");
            } else {
                current = arr[0].toLowerCase();
                var curBoundary = current;
            }
            if(str_filter.length > 0) {
                var toAdd = match(arr[0]+" "+arr[1], str_filter);
            } else {
                var toAdd = true;
            };
            if(toAdd) {
				this.totaltracks++;
                var isFirstOfAlbum = (current != prevAlbumKey);
                if(curBoundary != prevBoundary) {
                    if(g > 0) {
                        this.groups[g-1].finalize(t, tr);
                        if (properties.isClassicalTemplate && this.groups[g-1].groupkey == arr[0]) this.groups[g-1].rowsToAdd = 0;
                        p = this.groups[g-1].rowsToAdd;

						if(!properties.autocollapse){
							for(n = 0; n < p; n++) {
								this.rows[r] = new Object();
								this.rows[r].selected = false;
								this.rows[r].type = 99;
								this.rows[r].albumId = g;
								r++;
							};
						}
                        tr.splice(0, t);
                        t = 0;
                    };
                    if(i < total) {
                        tr.push(arr[1].split(" ^^ "));
                        t++;
                        this.groups.push(new oGroup(g, i, handle, arr[0]));
                        this.groups[g].isSub = isCls && clsInfo && clsInfo.subKey != "" && !isFirstOfAlbum;
                        this.groups[g].subTitle = (clsInfo && clsInfo.subTitle) ? clsInfo.subTitle : "";
                        if(isFirstOfAlbum) workSeqInAlbum = 0;
                        this.groups[g].workIndex = 0;
                        if(clsInfo && clsInfo.subKey != "") {
                            workSeqInAlbum += 1;
                            this.groups[g].workIndex = workSeqInAlbum;
                        }
                        var hRows = sgHeaderRowsForGroup(this.groups[g]);
						var lxHasAlbumGroup = false;
						try { lxHasAlbumGroup = !!(lxInfo0 && lxInfo0.album && typeof eoleLxCoverIsBridgeUrl === 'function' && eoleLxCoverIsBridgeUrl(gkc)); } catch (eLxHA) { lxHasAlbumGroup = false; }
						if (lxInfo0 && !lxHasAlbumGroup) {
							var lxGs = this.groups[g].groupkeysplit;
							if (lxGs) {
								if (lxInfo0.artist) lxGs[0] = String(lxInfo0.artist);
								if (lxInfo0.title) lxGs[1] = String(lxInfo0.title);
							}
						}
						this.groups[g].TotalTime+=handle.Length;
						this.groups[g].load_requested = 0;
						this.groups[g].cover_formated = false;
						this.groups[g].mask_applied = false;
						this.groups[g].rowId = r;
						if(properties.showGroupHeaders && !properties.autocollapse) {
							for(k=0; k < hRows; k++) {
								this.rows[r] = new Object();
								this.rows[r].type = k + 1;
								this.rows[r].metadb = this.groups[g].metadb;
								this.rows[r].albumId = g;
								this.rows[r].albumTrackId = 0;
								this.rows[r].playlistTrackId = this.groups[g].start;
								this.rows[r].playlistTrackId_original = i;								
								this.rows[r].groupkey = this.groups[g].groupkey;;
								this.rows[r].groupkeysplit = this.groups[g].groupkeysplit;
								this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
								r++;
							};
							this.groups[g].headerTotalRows = hRows;
						} else this.groups[g].headerTotalRows = hRows;
						if(!(properties.autocollapse && properties.showGroupHeaders)) {
							this.rows[r] = new Object();
							this.rows[r].type = 0;
							this.rows[r].metadb = this.list[this.groups[g].start];
							this.playlistId2row[i] = r;
							this.rows[r].albumId = g;
							this.rows[r].albumTrackId = 0;
							this.rows[r].playlistTrackId = this.groups[g].start;
							this.rows[r].playlistTrackId_original = i;							
							this.rows[r].groupkey = this.groups[g].groupkey;
							this.rows[r].groupkeysplit = this.groups[g].groupkeysplit;
							this.rows[r].tracktype = TrackType(this.rows[r].metadb);
							this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
							this.rows[r].rating = -1;
							r++;
						}
                        g++;
						j = 1;
                        previous = current;
                        prevBoundary = curBoundary;
                        prevAlbumKey = current;
                        if (isCls && clsInfo) {
                            prevSubKey_ = clsInfo.subKey || "";
                            prevSubTitle_ = clsInfo.subTitle || "";
                        }
                    };
                } else {
                    tr.push(arr[1].split(" ^^ "));
					this.groups[g-1].TotalTime+=handle.Length;
					if(!(properties.autocollapse && properties.showGroupHeaders)) {
						this.rows[r] = new Object();
						this.rows[r].type = 0;
						this.rows[r].metadb = this.list[i];
						this.playlistId2row[i] = r;
						this.rows[r].albumId = g-1;
						this.rows[r].albumTrackId = j;
						this.rows[r].playlistTrackId = this.groups[g-1].start + j;
						this.rows[r].playlistTrackId_original = i;						
						this.rows[r].groupkey = this.groups[g-1].groupkey;
						this.rows[r].groupkeysplit = this.groups[g-1].groupkeysplit;
						this.rows[r].tracktype = TrackType(this.rows[r].metadb);
						this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
						this.rows[r].rating = -1;
						j++;
						r++;
					}
                    t++;
                };
            }
		};

        this.rowsCount = r;

        if(g > 0) this.groups[g-1].finalize(t, tr);

		if(brw.groups.length==1) {
			this.expand_group(0);
		}
    };
    this.setList = function(finalize_groups) {
		var finalize_groups = typeof finalize_groups !== 'undefined' ? finalize_groups : false;
        this.rows.splice(0, this.rows.length);
        var r = 0, i = 0, j = 0, m = 0, n = 0, p = 0;
        var end = this.groups.length;
        for(i = 0; i < end; i++) {

			if(finalize_groups) this.groups[i].finalize(this.groups[i].count, this.groups[i].tracks);

			this.groups[i].rowId = r;
			var headerTotalRows = sgHeaderRowsForGroup(this.groups[i]);
			this.groups[i].headerTotalRows = headerTotalRows;
			if(properties.showGroupHeaders) {
				for(k=0; k < headerTotalRows; k++) {
					this.rows[r] = new Object();
					this.rows[r].type = k + 1;
					this.rows[r].metadb = this.groups[i].metadb;
					this.rows[r].albumId = i;
					this.rows[r].albumTrackId = 0;
					this.rows[r].playlistTrackId = this.groups[i].start;
					this.rows[r].playlistTrackId_original = this.groups[i].start;						
					this.rows[r].groupkey = this.groups[i].groupkey;
					this.rows[r].groupkeysplit = this.groups[i].groupkeysplit;
					this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
					r++;
				};
			};

            if(!(this.groups[i].collapsed && properties.showGroupHeaders)) {
                m = this.groups[i].count;
                for(j = 0; j < m; j++) {
                    this.rows[r] = new Object();
                    this.rows[r].type = 0;
                    this.rows[r].metadb = this.list[this.groups[i].start + j];
					this.playlistId2row[this.groups[i].start + j] = r;
                    this.rows[r].albumId = i;
                    this.rows[r].albumTrackId = j;
                    this.rows[r].playlistTrackId = this.groups[i].start + j;
					this.rows[r].playlistTrackId_original = this.groups[i].start + j;					
                    this.rows[r].groupkey = this.groups[i].groupkey;
					this.rows[r].groupkeysplit = this.groups[i].groupkeysplit;
                    this.rows[r].tracktype = TrackType(this.rows[r].metadb);
					this.rows[r].selected = plman.IsPlaylistItemSelected(g_active_playlist, this.rows[r].playlistTrackId_original);
					if(this.rows[r].selected)
						this.groups[i].selected = true;
                    this.rows[r].rating = -1;
                    r++;
                };
            };
			p = this.groups[i].rowsToAdd;

			for(n = 0; n < p; n++) {
				this.rows[r] = new Object();
				this.rows[r].selected = false;
				this.rows[r].type = 99;
				this.rows[r].albumId = i;
				r++;
			};
        };
        this.rowsCount = r;
    };

    this.populate = function(is_first_populate,call_id, set_active_playlist) {
		var set_active_playlist = typeof set_active_playlist !== 'undefined' ? set_active_playlist : true;
		try { applyGroupTemplate(); } catch (eAGP) {   }
        this.list && (this.list = undefined);
        this.playlistId2row.splice(0, this.playlistId2row.length);		

		if (this.playlist_on_next_populate > -1){
			g_active_playlist = this.playlist_on_next_populate;
			this.playlist_on_next_populate = -1;
		} else if (set_active_playlist && !g_avoid_playlist_displayed_switch) {
            brw.setActivePlaylist(1);
        } else {
            g_avoid_playlist_displayed_switch = false;
        }

		is_first_populate && (this.expanded_group = -1);

		properties.lockOnNowPlaying && (this.FirstInitialisationDone = true);

		!globalProperties.loaded_covers2memory && g_image_cache.resetAll();
		properties.showHeaderBar && g_filterbox.set_default_text();
        this.list = plman.GetPlaylistItems(g_active_playlist);
		try { if (properties.autoRowStyle && !sgAutoRowApplying) sgAutoRowMaybeApply(); } catch (eAutoRow0) {   }
		this.source_idx = g_active_playlist;
        this.init_groups();

        if (properties.autocollapse) {
			this.expanded_group > -1 && this.expand_group(this.expanded_group);
			this.setList();
		}	
        if (!this.dont_scroll_to_focus) {
            g_focus_row = brw.getOffsetFocusItem(g_focus_id);
        }
        else {
			g_focus_row = 0;
			this.dont_scroll_to_focus = false;
		}
        if(g_focus_id < 0) {
            if(is_first_populate) {
                scroll = scroll_ = 0;
            };
        } else {
            if(is_first_populate) {
                if(brw.rowTop(g_focus_row) < scroll || brw.rowTop(g_focus_row) + brw.rowHeightAt(g_focus_row) > scroll + brw.h) {
                    scroll = brw.rowTop(g_focus_row) - Math.floor(brw.totalRowsVis / 2) * properties.rowHeight;
                    scroll = check_scroll(scroll);
                    scroll_ = scroll;
                };
            };
        };
		if((this.showNowPlaying_trigger || (!g_first_populate_done && properties.lockOnNowPlaying))) {
			if(!g_first_populate_done) {
				this.dontFlashNowPlaying = true;
				this.showNowPlaying_trigger = true;
			}
			if(window.IsVisible){
				brw.showNowPlaying();
				this.showNowPlaying_trigger = false;
			}
		}
		if(first_on_size) on_size();
        if(brw.rowsCount > 0) brw.gettags(true);
        this.scrollbar.updateScrollbar();
        this.repaint();
        g_first_populate_done = true;
		this.rating_rowId = -1;
		Update_Required_function.indexOf("brw.populate(false") !== -1 && (Update_Required_function = "");
		try { if (sgAutoGroupEnabled && !sgAutoApplying) sgAutoMaybeApply(false); } catch (eAGA) {   }
    };

    this.buildRowTops = function() {
        var n = this.rows.length;
        var hdr = sgHdrPx();
        var acc = 0;
        var tops = new Array(n);
        var hs = new Array(n);
        var dtops = new Array(n);
        for(var k = 0; k < n; k++) {
            var t = this.rows[k] ? this.rows[k].type : 0;
            var hh = (t >= 1 && t != 99) ? hdr : properties.rowHeight;
            if(!(hh > 0)) hh = hdr;
            tops[k] = acc;
            hs[k] = hh;
            dtops[k] = (t >= 2 && t != 99) ? (acc - (t - 1) * hdr) : acc;
            acc += hh;
        }
        this.rowTops = tops;
        this.rowHeights = hs;
        this.rowDisplayTops = dtops;
        this.contentH = acc;
    };
    this.rowTop = function(i) {
        if(!this.rowTops || this.rowTops.length != this.rows.length) this.buildRowTops();
        return (i >= 0 && this.rowTops[i] !== undefined) ? this.rowTops[i] : 0;
    };
    this.rowHeightAt = function(i) {
        if(!this.rowHeights || this.rowHeights.length != this.rows.length) this.buildRowTops();
        return (i >= 0 && this.rowHeights[i] > 0) ? this.rowHeights[i] : properties.rowHeight;
    };
    this.rowAtY = function(yy) {
        this.buildRowTops();
        var n = this.rows.length;
        if(n <= 0) return -1;
        var lo = 0, hi = n - 1, found = -1;
        while(lo <= hi) {
            var mid = (lo + hi) >> 1;
            if(yy < this.rowTops[mid]) hi = mid - 1;
            else if(yy >= this.rowTops[mid] + this.rowHeights[mid]) lo = mid + 1;
            else { found = mid; break; }
        }
        return found;
    };

    this.getlimits = () => {
        if(this.rows.length <= this.totalRowsVis) {
            var start_ = 0;
            var end_ = this.rows.length - 1;
        } else {
            this.buildRowTops();
            if(!isFinite(scroll_)) scroll_ = isFinite(scroll) ? scroll : 0;
            if(!isFinite(scroll_)) scroll_ = 0;
            var lo = 0, hi = this.rows.length - 1;
            while(lo < hi) {
                var mid = (lo + hi) >> 1;
                if((this.rowTops[mid] + this.rowHeights[mid]) <= scroll_) lo = mid + 1;
                else hi = mid;
            }
            var start_ = lo > 0 ? lo - 1 : lo;
            var end_ = start_ + this.totalRows + 4;
            if(start_ < 0) start_ = 0;
            if(end_ >= this.rows.length) end_ = this.rows.length - 1;
        };
        g_start_ = start_;
        g_end_ = end_;
    };

    this.gettags = (all) => {
        var start_prev = g_start_;
        var end_prev = g_end_;

        this.getlimits();

        if( Math.abs(g_start_ - start_prev) > 1 || Math.abs(g_end_ - end_prev) > 1) all = true;

        var tf_grp = properties.tf_groupkey;
        var tf_trk = properties.tf_track;

        if(all) {
            for(var i = g_start_;i <= g_end_;i++){
				if(!this.rows[i].infosraw){
					switch(this.rows[i].type) {
					case this.groupHeaderRowHeight:
						this.rows[i].groupkey = tf_grp.EvalWithMetadb(this.rows[i].metadb).replace(/\r?\n/mg, ' ').split(/\s*##\s*/)[0];
						this.rows[i].groupkeysplit = this.rows[i].groupkey.split(" ^^ ");
						this.rows[i].infosraw = tf_trk.EvalWithMetadb(this.rows[i].metadb).replace(/\r?\n/mg, ' ');
						this.rows[i].infos = this.rows[i].infosraw.split(" ^^ ");
						break;
					case 0:
						this.rows[i].groupkey = tf_grp.EvalWithMetadb(this.rows[i].metadb).replace(/\r?\n/mg, ' ').split(/\s*##\s*/)[0];
						this.rows[i].groupkeysplit = this.rows[i].groupkey.split(" ^^ ");
						this.rows[i].infosraw = tf_trk.EvalWithMetadb(this.rows[i].metadb).replace(/\r?\n/mg, ' ');
						this.rows[i].infos = this.rows[i].infosraw.split(" ^^ ");
						break;
					};
				};
            };
        } else {
            if(g_start_ < start_prev) {
				if(!this.rows[g_start_].infosraw){
					switch(this.rows[g_start_].type) {
					case this.groupHeaderRowHeight:
						this.rows[g_start_].infosraw = tf_trk.EvalWithMetadb(this.rows[g_start_].metadb).replace(/\r?\n/mg, ' ');
						this.rows[g_start_].infos = this.rows[g_start_].infosraw.split(" ^^ ");
						break;
					case 0:
						this.rows[g_start_].infosraw = tf_trk.EvalWithMetadb(this.rows[g_start_].metadb).replace(/\r?\n/mg, ' ');
						this.rows[g_start_].infos = this.rows[g_start_].infosraw.split(" ^^ ");
						break;
					};
				};
            } else if(g_start_ > start_prev || g_end_ > end_prev) {
				if(!this.rows[g_end_].infosraw){
                switch(this.rows[g_end_].type) {
					case this.groupHeaderRowHeight:
						this.rows[g_end_].infosraw = tf_trk.EvalWithMetadb(this.rows[g_end_].metadb).replace(/\r?\n/mg, ' ');
						this.rows[g_end_].infos = this.rows[g_end_].infosraw.split(" ^^ ");
						break;
					case 0:
						this.rows[g_end_].infosraw = tf_trk.EvalWithMetadb(this.rows[g_end_].metadb).replace(/\r?\n/mg, ' ');
						this.rows[g_end_].infos = this.rows[g_end_].infosraw.split(" ^^ ");
						break;
					};
				};
            };
        };
    };

    this.DefineCircleMask = (size) => {
		var Mimg = gdi.CreateImage(size, size);
		gb = Mimg.GetGraphics();
		gb.SetSmoothingMode(2);
		gb.FillSolidRect(0, 0, size, size, GetGrey(255));
		gb.FillEllipse(1, 1, size-2, size-2, GetGrey(0));
		Mimg.ReleaseGraphics(gb);
		this.coverMask = Mimg;
	}

	this.getAdditionalFields = (arr_t) => {
		var add_infos = "";
		if(properties.showPlaycount){
			add_infos+=arr_t[4];
		}
		if(properties.showCodec){
			add_infos+=(add_infos!=""?" - ":"")+arr_t[6]+"";
		}
		if(properties.showBitrate){
			add_infos+=(add_infos!=""?" - ":"")+arr_t[5]+"k";
		}
		if(add_infos!="") add_infos = "  ("+add_infos+")";
		return add_infos
	}

    this.draw = (gr) => {
        var coverWidth;
        var arr_groupinfo = [];
        var arr_t = [];
        var arr_e = [];
		this.group_unrequested_loading = false;

        if(repaint_main || !repaintforced){
            repaint_main = false;
            repaintforced = false;
            if(this.rows.length > 0) {
                var ax = this.marginLR + this.paddingLeft;
                var aw = this.w-this.paddingRight - this.paddingLeft;

                var ah = properties.rowHeight;
                var sg_hdr_px = sgHdrPx();
                var ghrh = properties.groupHeaderRowsNumberSimple;
                var g = 0;
                var coverWidth = cover.max_w;
				var album_name = "";
				var album_artist_name = "";

				if(properties.showGroupHeaders){
					if(properties.doubleRowText){
						var GroupCover_w = coverWidth-2;
						var GroupCover_h = coverWidth-2;
						var GroupCover_x = ax+cover.trackMargin;
						var GroupCover_y = 0;
						if(properties.doubleRowShowCover){
							TrackCover_h = Math.max(8, ah - 4);
							TrackCover_w = TrackCover_h;
							TrackCover_x = ax + cover.trackMargin;
							TrackCover_y = Math.round((ah - TrackCover_h) / 2) - cover.trackMargin;
							TrackText_x = (TrackCover_x - ax) + 8 + TrackCover_w + 5;
						} else {
							var TrackCover_w = GroupCover_w;
							var TrackCover_h = GroupCover_h;
							var TrackCover_x = GroupCover_x;
							var TrackCover_y = GroupCover_y;
							var TrackText_x = cover.max_w+TrackCover_x;
						}
					} else {
						var TrackCover_w = coverWidth - cover.margin * 2-cover.padding;
						var TrackCover_h = coverWidth - cover.margin * 2-cover.padding;
						var TrackCover_x = ax+cover.trackMargin;
						var TrackCover_y = 0;
						var TrackText_x = cover.max_w+TrackCover_x;
						var GroupCover_w = TrackCover_w;
						var GroupCover_h = TrackCover_h;
						var GroupCover_x = TrackCover_x;
						var GroupCover_y = 0;
					}
				} else {
					var TrackCover_w = ah-cover.trackMargin*2+2;
					var TrackCover_h = ah-cover.trackMargin*2;
					var TrackCover_x = ax+cover.trackMargin;
					var TrackCover_y = 0;
					var TrackText_x = cover.max_w+TrackCover_x;
					var GroupCover_w = TrackCover_w;
					var GroupCover_h = TrackCover_h;
					var GroupCover_x = ax+cover.trackMargin;
					var GroupCover_y = 0;
				}

                gr.SetTextRenderingHint(globalProperties.TextRendering);

                if(fb.IsPlaying && plman.PlayingPlaylist == g_active_playlist) {
                    this.nowplaying = plman.GetPlayingItemLocation();
                } else {
                    this.nowplaying = null;
                };

                pbApplyScheme();

                if(!isFinite(scroll_)) scroll_ = 0;
                this.buildRowTops();
                var sg_draw_scroll = sgListVisibleScroll();
                this._sg_draw_scroll = sg_draw_scroll;
                clipListArea(gr, this.y);
                for(var i = g_start_;i <= g_end_;i++){
                    ay = Math.floor(this.y + this.rowTop(i) - sg_draw_scroll);
                    this.rows[i].x = ax;
                    this.rows[i].y = ay;

                    if(ay < this.y) continue;

                    if(this.rows[i].type == 1 && this.groups[this.rows[i].albumId] && this.groups[this.rows[i].albumId].isSub) {
                        var sub_group = this.groups[this.rows[i].albumId];
                        if(ay > 0 - ah && ay < this.h + ah) {
                            var sub_title_txt = sub_group.subTitle || sub_group.group_header_row_1 || "";
                            var sub_prefix = (sub_group.workIndex > 0) ? (sgCnNumeral(sub_group.workIndex) + "、") : "";
                            var sub_indent = sgClassicalWorkIndent(gr);
                            var sg_work_h = this.rowHeightAt(i);
                            gr.DrawText(sub_prefix + sub_title_txt, g_font.plus1, colors.normal_txt, ax + sub_indent, ay, aw - sub_indent - this.paddingRight, sg_work_h, DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_END_ELLIPSIS | DT_NOPREFIX);
                            sub_group.group_header_row_1 = sub_title_txt;
                            sub_group.group_header_row_2 = "";
                        }
                        continue;
                    }
                    if(this.rows[i].type > ghrh && this.groups[this.rows[i].albumId] && !this.groups[this.rows[i].albumId].isSub && this.groups[this.rows[i].albumId].subTitle
                        && this.rows[i].type == (this.groups[this.rows[i].albumId].headerTotalRows || ghrh)) {
                        var top_group = this.groups[this.rows[i].albumId];
                        if(ay > 0 - ah && ay < this.h + ah) {
                            var top_prefix = (top_group.workIndex > 0) ? (sgCnNumeral(top_group.workIndex) + "、") : "";
                            var top_indent = sgClassicalWorkIndent(gr);
                            var sg_work_h2 = this.rowHeightAt(i);
                            gr.DrawText(top_prefix + String(top_group.subTitle), g_font.plus1, colors.normal_txt, ax + top_indent, ay, aw - top_indent - this.paddingRight, sg_work_h2, DT_LEFT | DT_VCENTER | DT_SINGLELINE | DT_END_ELLIPSIS | DT_NOPREFIX);
                        }
                        continue;
                    }

                    switch(this.rows[i].type) {
                    case ghrh:
                        if(ay > 0 - (ghrh * sg_hdr_px) && ay < this.h + (ghrh * sg_hdr_px)) {
                            g = this.rows[i].albumId;

							var t_selected = false;
                            try {
                                arr_groupinfo = this.rows[i].groupkeysplit;
								album_artist_name = arr_groupinfo[1];
								album_name = arr_groupinfo[0];
                                arr_e = this.groups[g].tracks[0];
                            } catch (e) {   };
                            if(album_name == "?") {
                                if(this.groups[g].count > 1) {
                                    var album_name = "(单曲集)"
                                } else {
                                    var arr_tmp = this.groups[g].tracks[0];
                                    var album_name = "(单曲) " + arr_tmp[1];
                                };
                            } else {
                                var album_name = album_name;
                            };
							this.groups[g].group_header_row_1 = album_name;
							this.groups[g].group_header_row_2 = album_artist_name;
							this.groups[g].group_header_row_3 = (arr_groupinfo && arr_groupinfo[2]) ? String(arr_groupinfo[2]) : "";
							this.groups[g].group_header_row_4 = (arr_groupinfo && arr_groupinfo[3]) ? String(arr_groupinfo[3]) : "";
							this.groups[g].date = arr_e[3];
							this.groups[g].genre = arr_e[2];
							this.groups[g].group_height_fix = -2;

							if(properties.doubleRowText) {
								if(this.groups[g].collapsed){
									line_vertical_fix = 12;
									this.groups[g].group_height_fix=2;
								} else {
									line_vertical_fix = 12;
									this.groups[g].group_height_fix=-2;
								}
							}
							else {
								if(this.groups[g].collapsed){
									line_vertical_fix = 12;
									this.groups[g].group_height_fix=2;

								} else {
									line_vertical_fix = 12;
									this.groups[g].group_height_fix=-2;

								}
							}
							var sg_gh_rows = Math.max(1, this.rows[i].type);
							var sg_gh_top_y = ay - ((sg_gh_rows - 1) * sg_hdr_px);
							var sg_gh_line_y = sg_gh_top_y - line_vertical_fix;
							if(sg_gh_line_y < sg_gh_top_y) sg_gh_line_y = sg_gh_top_y;
                            if(this.groups[g].selected) {
								if(g>0) {
									gr.FillGradRect(ax+gradient_m, sg_gh_line_y, gradient_w-gradient_m, 1, 0, colors.grad_line_bg, colors.grad_line, 1.0);
									gr.FillGradRect(ax+gradient_w, sg_gh_line_y, aw+this.paddingRight, 1, 0, colors.grad_line, colors.grad_line, 1.0);
									gr.FillSolidRect(ax+gradient_m-1, sg_gh_line_y, 2, 1, colors.grad_line_bg);
								}
                            } else {
								if(g>0) {
									gr.FillGradRect(ax+gradient_m, sg_gh_line_y, gradient_w-gradient_m, 1, 0, colors.grad_line_bg, colors.grad_line, 1.0);
									gr.FillGradRect(ax+gradient_w, sg_gh_line_y, aw+this.paddingRight, 1, 0, colors.grad_line, colors.grad_line, 1.0);
									gr.FillSolidRect(ax+gradient_m-1, sg_gh_line_y, 2, 1, colors.grad_line_bg);
								}
                            };
							if(g_dragndrop_rowId>-1 && this.rows[g_dragndrop_rowId].albumId==g && this.rows[g_dragndrop_rowId].type!=0){
								if(g==0) {
									gr.FillSolidRect(ax, sg_gh_line_y+8, aw+this.paddingRight, 2, colors.dragdrop_marker_line);
								}
								else if(!g_dragndrop_bottom) gr.FillSolidRect(ax, sg_gh_line_y, aw+this.paddingRight, 2, colors.dragdrop_marker_line);
								else gr.FillSolidRect(ax, sg_gh_line_y, aw+this.paddingRight, 2, colors.dragdrop_marker_line);
							}
                            if(ghrh > 1 || properties.doubleRowText) {
								cover.padding = 10;
                                if(this.groups[g].cover_type == null) {
                                    if(this.groups[g].load_requested == 0) {
										img = g_image_cache.hit(this.rows[i].metadb, g, false, undefined, undefined, true);
										if(img!="loading") this.groups[g].cover_img = img;
										if (typeof this.groups[g].cover_img !== "undefined" && this.groups[g].cover_img!==null) {
											this.groups[g].cover_img = g_image_cache.getit(this.rows[i].metadb, g, this.groups[g].cover_img);
											this.groups[g].cover_type = 1;
										}
                                    }
                                } else if(this.groups[g].cover_type == 0) {
                                    this.groups[g].cover_img = globalProperties.nocover_img;
									this.groups[g].mask_applied = false;
									var image = FormatCover(globalProperties.nocover_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
									g_image_cache.addToCache(image,this.groups[g].cachekey);
                                } else if(this.groups[g].cover_type == 3) {
									this.groups[g].cover_img = globalProperties.stream_img;
									this.groups[g].mask_applied = false;
									var image = FormatCover(globalProperties.stream_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
									g_image_cache.addToCache(image,this.groups[g].cachekey);
                                };
                                if(isImage(this.groups[g].cover_img) && properties.circleMode && !this.groups[g].mask_applied) {
									if(!this.coverMask) this.DefineCircleMask(GroupCover_w);
									width = this.groups[g].cover_img.Width;
									height = this.groups[g].cover_img.Height;
									coverMask = this.coverMask.Resize(width, height, 7);
									if(this.groups[g].is_fallback || properties.AlbumArtProgressbar) this.groups[g].cover_img = this.groups[g].cover_img.ApplyMaskNew(coverMask);
									else this.groups[g].cover_img.ApplyMask(coverMask);
									this.groups[g].mask_applied = true;
								};
								if(properties.doubleRowText){
									var cv_w = coverWidth - cover.margin * 2-cover.padding;
									var cv_h = coverWidth - cover.margin * 2-cover.padding;
									var dx = (cover.max_w - cv_w) / 2;
									var dy = (cover.max_h - cv_h) / 2;
									var cv_x = Math.floor(ax + dx + 1)-2;
									var cv_y = Math.floor(sg_gh_top_y + dy)+this.groups[g].group_height_fix-2;
								} else {
									var cv_w = coverWidth - cover.margin * 2-cover.padding;
									var cv_h = coverWidth - cover.margin * 2-cover.padding;
									var dx = (cover.max_w - cv_w) / 2;
									var dy = (cover.max_h - cv_h) / 2;
									var cv_x = Math.floor(ax + dx + 1)-2;
									var cv_y = Math.floor(sg_gh_top_y + dy)+this.groups[g].group_height_fix-2;
								}
								if(cv_y < sg_gh_top_y) cv_y = sg_gh_top_y;
								if(isImage(this.groups[g].cover_img)) {
									if(!this.groups[g].cover_formated){
										this.groups[g].cover_img = FormatCover(this.groups[g].cover_img, cv_w, cv_h, false);
										this.groups[g].cover_formated = true;
									}
									try{
										gr.DrawImage(this.groups[g].cover_img, cv_x+8, cv_y, cv_w, cv_h, 0, 0, this.groups[g].cover_img.Width, this.groups[g].cover_img.Height,0,255);
									} catch (e) {
									}
								}
								if(!properties.circleMode)
									gr.DrawRect(cv_x+8, cv_y, cv_w-1, cv_h-1, 1.0, colors.cover_rectline);
								else {
									gr.SetSmoothingMode(2);
									gr.DrawEllipse(cv_x+9, cv_y+1, cv_w-2, cv_h-2, 1.0, colors.cover_rectline);
									gr.SetSmoothingMode(0);
								}
                                var text_left_margin = cover.max_w+cv_x;
                            } else {
                                var text_left_margin = 0;
                            };

                            arr_e[2]=arr_e[2].replace(/\s+/g, " ");
							var g_row2_txt = this.groups[g].group_header_row_2;
							if (properties.groupTemplateIndex > 0) {
								if (this.groups[g].group_header_row_4) g_row2_txt += "   " + this.groups[g].group_header_row_4;
							}
							if(!isDefined(this.groups[g].row1_Width)) this.groups[g].row1_Width = gr.CalcTextWidth(this.groups[g].group_header_row_1, g_font.plus3);
							if(!isDefined(this.groups[g].row2_Width)) this.groups[g].row2_Width = gr.CalcTextWidth(g_row2_txt, g_font.normal);
                            if(!isDefined(this.groups[g].timeWidth)) this.groups[g].timeWidth = gr.CalcTextWidth(this.groups[g].TimeString, ((properties.doubleRowText)?g_font.normal:g_font.min1)) + 10;
							if(!isDefined(this.groups[g].dateWidth)) this.groups[g].dateWidth = gr.CalcTextWidth(this.groups[g].date, g_font.min1);
							header_text_x = ax;
							header_text_w = aw;
                            var sg_text_h = Math.round(sg_hdr_px*2/3);
                            var sg_one_row = (sg_gh_rows == 1);
                            var sg_title_y, sg_sub_y, sg_sub_h;
                            if (sg_one_row) {
                                sg_text_h = Math.round(sg_hdr_px * 0.5);
                                sg_title_y = sg_gh_top_y;
                                sg_sub_y = sg_gh_top_y + sg_text_h;
                                sg_sub_h = Math.max(1, sg_hdr_px - sg_text_h);
                            } else {
                                sg_title_y = sg_gh_top_y + Math.round(sg_hdr_px*1/3)*(sg_gh_rows - 1) - 2 + this.groups[g].group_height_fix;
                                if(sg_title_y < sg_gh_top_y) sg_title_y = sg_gh_top_y + 1;
                                sg_sub_y = sg_gh_top_y + sg_hdr_px + this.groups[g].group_height_fix;
                                sg_sub_h = sg_hdr_px * (sg_gh_rows - 1);
                            }
                            var sg_title_font = sg_one_row ? g_font.normal : g_font.plus3;
                            var sg_sub_font = sg_one_row ? g_font.min1 : g_font.normal;
                            gr.DrawText(this.groups[g].TimeString, ((properties.doubleRowText)?g_font.normal:g_font.min1),  colors.faded_txt, header_text_x + header_text_w - this.groups[g].timeWidth - 5, sg_title_y, this.groups[g].timeWidth, sg_text_h, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                            gr.DrawText(this.groups[g].date, g_font.min1,  colors.faded_txt, header_text_x, sg_sub_y, header_text_x + header_text_w -6-this.paddingLeft, sg_sub_h, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                            gr.DrawText(this.groups[g].group_header_row_1, sg_title_font, colors.normal_txt, header_text_x + text_left_margin, sg_title_y, header_text_w - text_left_margin - this.groups[g].timeWidth - 10, sg_text_h, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                            gr.DrawText(g_row2_txt, sg_sub_font, colors.faded_txt, header_text_x + text_left_margin, sg_sub_y, header_text_w - text_left_margin - this.groups[g].dateWidth-10, sg_sub_h, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);

							if(properties.showToolTip) {
								var hdr_row_span = sgHeaderRowsOf(g);
								var hdr_tip_on = ((header_text_w - text_left_margin - this.groups[g].dateWidth) < this.groups[g].row2_Width || (header_text_w - text_left_margin - this.groups[g].timeWidth - 10) < this.groups[g].row1_Width);
								for(var p = 0; p < hdr_row_span; p++) {
									if(this.rows[i-p]) this.rows[i-p].tooltip = hdr_tip_on;
								}
							}

                        };
                        break;
                    case 0:
							if(ay > this.y - properties.headerBarHeight - ah && ay < this.y + this.h) {
                            try {
                                arr_t = this.rows[i].infos;
                                arr_groupinfo = this.rows[i].groupkeysplit;
                                arr_e = this.groups[this.rows[i].albumId].tracks[this.rows[i].albumTrackId];
                            } catch (e) {   };

							var t_selected_old = t_selected;
							var t_selected = this.rows[i].selected;
							if(properties.drawAlternateBG && i % 2 == 0 && !t_selected){
								gr.FillSolidRect(ax, ay, aw + this.paddingRight, ah, colors.alternate_row);
							}
							var color_selected = colors.grad_line;
							var color_selected_off = colors.grad_line_bg;
                            if(t_selected) {
								if(!t_selected_old){
									gr.FillGradRect(ax+properties.track_gradient_margin, ay, properties.track_gradient_size, 1, 0, color_selected_off,  color_selected, 1.0);
									gr.FillGradRect(ax+aw-properties.track_gradient_size, ay, properties.track_gradient_size, 1, 0, color_selected, color_selected_off, 1.0);
									gr.FillSolidRect(ax+properties.track_gradient_margin+properties.track_gradient_size, ay, aw-(properties.track_gradient_size*2)-properties.track_gradient_margin, 1, color_selected);
								}
								if(!(this.rows[i+1] && this.rows[i+1].selected)){
									gr.FillGradRect(ax+properties.track_gradient_margin, ay+ah-1, properties.track_gradient_size, 1, 0, color_selected_off,  color_selected, 1.0);
									gr.FillGradRect(ax+aw-properties.track_gradient_size, ay+ah-1, properties.track_gradient_size, 1, 0, color_selected, color_selected_off, 1.0);
									gr.FillSolidRect(ax+properties.track_gradient_margin+properties.track_gradient_size, ay+ah-1, aw-(properties.track_gradient_size*2)-properties.track_gradient_margin, 1, color_selected);
								}

                            }

							if(g_dragndrop_rowId==i){
								if(!g_dragndrop_bottom) gr.FillSolidRect(ax, ay-1, aw+this.paddingRight, 2, colors.dragdrop_marker_line);
								else gr.FillSolidRect(ax, ay+ah-1, aw+this.paddingRight, 2, colors.dragdrop_marker_line);
							}

                            if(ay >= (0 - ah) && ay < this.y + this.h) {
                                var track_type = this.groups[this.rows[i].albumId].tracktype;
                                var nbc = this.groups[this.rows[i].albumId].count.toString().length;
                                if(nbc == 1) nbc++;

								var track_num = arr_t[0] == "?" ? "" : arr_t[0];
                                var track_num_part = arr_t[0] == "?" ? "-    " : parseInt(track_num,10)+"    ";
								var add_infos = this.getAdditionalFields(arr_t);

                                var track_title_part = arr_e[1];
                                var sub_hdr = this.groups[this.rows[i].albumId] ? this.groups[this.rows[i].albumId].subTitle : "";
                                if(sub_hdr && sub_hdr != "") {
                                    var t_low = String(track_title_part).toLowerCase(), s_low = String(sub_hdr).toLowerCase();
                                    if(t_low.indexOf(s_low) == 0) {
                                        var t_rest = String(track_title_part).substring(String(sub_hdr).length).replace(/^[\s:：\-–—,，.]+/, "");
                                        if(t_rest != "") track_title_part = t_rest;
                                    }
                                }
                                var track_time_part = arr_t[1];
                                if(properties.showArtistAlways || !properties.showGroupHeaders || arr_e[0].toLowerCase() != arr_groupinfo[1].toLowerCase() || properties.doubleRowText) {
                                    var track_artist_part = ((properties.doubleRowText || track_time_part == EOLE_LIVE_TEXT)?"":" - ")+arr_e[0]+add_infos;
                                } else {
                                    var track_artist_part = " "+add_infos;
                                };

                                if(this.rows[i].rating == -1) {
                                    if(isNaN(arr_t[2])) {
                                        var track_rating_part = 0;
                                    } else if(Math.abs(arr_t[2]) > 0 && Math.abs(arr_t[2]) < 6) {
                                        var track_rating_part = Math.abs(arr_t[2]);
                                    } else {
                                        var track_rating_part = 0;
                                    };
                                    this.rows[i].rating = track_rating_part;
                                } else {
                                    track_rating_part = this.rows[i].rating;
                                };
                                track_rating_part = parseInt(track_rating_part, 10);
                                if(isNaN(track_rating_part) || track_rating_part < 0 || track_rating_part > 5) track_rating_part = 0;
                                this.rows[i].rating = track_rating_part;

                                if(properties.showRating && track_type != 3 && ((properties.showRatingSelected && t_selected) || (properties.showRatingRated && track_rating_part>0) || (!properties.showRatingRated && !properties.showRatingSelected))) {
									if(!g_var_cache.isdefined("rating_length")) g_var_cache.set("rating_length",gr.CalcTextWidth("HHHHH", g_font.plus6));
									this.rows[i].rating_length = g_var_cache.get("rating_length");
                                } else {
                                    this.rows[i].rating_length = 0;
                                };

                                if(properties.doubleRowText) {
                                    var ay_1 = ay + 2;
                                    var ah_1 = Math.floor(ah /2);
                                    var ay_2 = ay + ah_1 - 2;
                                    var ah_2 = ah - Math.floor(ah /2);

                                    if(this.nowplaying && this.rows[i].playlistTrackId_original == this.nowplaying.PlaylistItemIndex){

										this.groups[this.rows[i].albumId].isPlaying = true;
										this.isPlayingIdx = this.rows[i].albumId;
										if(cNowPlaying.flashEnable && cNowPlaying.flash){
											gr.FillSolidRect(-1, ay+1, ww+2, ah-2, colors.flash_bg);
										}
										if(cNowPlaying.flashEnable && !properties.darklayout && properties.drawProgressBar && properties.AlbumArtProgressbar && !properties.doubleRowShowCover){
											image_to_draw = images.now_playing_black;
											gr.DrawText(image_to_draw.glyph, image_to_draw.font, colors.normal_txt, ax+11, ay+Math.round(ah/2-spNpIconH()/2)-1, spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
										}
                                        this.nowplaying_y = ay;
                                        if(!g_time_remaining) {
                                            g_time_remaining = properties.tf_time_remaining.Eval(true);
                                        };
                                        if(!g_elapsed_seconds) {
                                            g_elapsed_seconds = properties.tf_elapsed_seconds.Eval(true);
                                        };
                                        if(!g_total_seconds) {
                                            g_total_seconds = properties.tf_total_seconds.Eval(true);
                                        };
										if(recalculate_time){
											if(g_total_seconds>0){
												g_time_remaining = g_total_seconds - g_elapsed_seconds;
												g_time_remaining = "-"+g_time_remaining.toHHMMSS();
											} else {
												g_time_remaining = properties.tf_time_remaining.Eval(true);
											}
											recalculate_time = false;
										}
                                        track_time_part = g_time_remaining;

										if(cNowPlaying.flashEnable && cNowPlaying.flash){
											gr.DrawRect(-1, ay, ww+2, ah-1, 1.0, colors.flash_rectline);
										}

										if(properties.doubleRowShowCover) {
											if(arr_t[0]!="?") track_title_part = track_num+". "+track_title_part;
										}

										if(!g_var_cache.isdefined("track_num_part")) g_var_cache.set("track_num_part",gr.CalcTextWidth("000", g_font.normal));
                                        cColumns.track_num_part = g_var_cache.get("track_num_part") + 14;
                                        if(!isDefined(this.rows[i].artist_part_w)) this.rows[i].artist_part_w = track_artist_part.length > 0 ? gr.CalcTextWidth(track_artist_part, g_font.min1) + 0 : 0;
                                        if(!isDefined(this.rows[i].title_part_w)) this.rows[i].title_part_w = gr.CalcTextWidth(track_title_part, g_font.normal) + 10;
										if(!g_var_cache.isdefined("track_time_part")) g_var_cache.set("track_time_part",gr.CalcTextWidth("00:00:00", g_font.normal));
                                        cColumns.track_time_part = track_time_part.length*g_var_cache.get("track_time_part")/8+20;

										if(properties.doubleRowShowCover)
											var left_margin = TrackText_x;
										else
											var left_margin = cColumns.track_num_part;

                                        var tx = ax + left_margin;
                                        var tw = aw - left_margin;

										if(properties.showToolTip) {
											if((tw-cColumns.track_time_part-15-(this.rows[i].rating_length+5))<(this.rows[i].title_part_w-10)){
												this.rows[i].tooltip = true;
											} else this.rows[i].tooltip = false;
										}

                                        if(track_time_part == EOLE_LIVE_TEXT) {
                                            gr.DrawText(g_radio_title, g_font.normal, colors.normal_txt, tx+10, ay_1, tw-cColumns.track_time_part-15-(this.rows[i].rating_length+10), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                            gr.DrawText(g_radio_artist,g_font.min1, colors.fadedsmall_txt, tx+10, ay_2, tw-cColumns.track_time_part-15, ah_2, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        } else {
                                            gr.DrawText(track_title_part, g_font.normal, colors.normal_txt, tx+10, ay_1, tw-cColumns.track_time_part-15-(this.rows[i].rating_length+10), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                            gr.DrawText(track_artist_part, g_font.min1, colors.fadedsmall_txt, tx+10, ay_2, tw-cColumns.track_time_part-15, ah_2, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        };
                                        gr.DrawText(track_time_part, g_font.normal, colors.normal_txt, (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true), ay_1, cColumns.track_time_part, ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);

										if(properties.drawProgressBar && (cNowPlaying.flashescounter<5 || !cNowPlaying.flashEnable)){
											if(track_num_part>9) var select_start=4;
											else var select_start=0;
											var total_size=aw-3+select_start-12-properties.track_gradient_size;
											var elapsed_seconds = spSmoothElapsedSeconds();
											var total_seconds =  g_total_seconds;
											if(total_seconds==0) total_seconds = 2
											var ratio = elapsed_seconds/total_seconds;
											if(isFinite(ratio)) ratio = Math.max(0, Math.min(1, ratio));
											if(track_time_part == EOLE_LIVE_TEXT || g_elapsed_seconds == EOLE_LIVE_TEXT) var current_size = properties.track_gradient_size+total_size-1;
											else var current_size =  properties.track_gradient_size+total_size*ratio;
											if(properties.doubleRowShowCover) var text_limit = current_size-34;
											else var text_limit = current_size-23;
											if(isNaN(current_size) || current_size<0) current_size = properties.track_gradient_size+total_size-1;

											if(properties.AlbumArtProgressbar) {
												var playingText = gdi.CreateImage(total_size+15, ah);
												pt = playingText.GetGraphics();
													pt.SetTextRenderingHint(5);
													var _pbWall = null;
													if(isImage(_pbWall) && _pbWall.Width > 0) {
														pt.DrawImage(_pbWall, 0, 0, total_size+15, ah, 0, 0, _pbWall.Width, ah);
													}
													pt.FillSolidRect(0, 0, total_size+15, ah,colors.albumartprogressbar_overlay)
													pt.SetTextRenderingHint(5);
												playingText.ReleaseGraphics(pt);

												var progress_x = ax+22-properties.track_gradient_size
												var progress_w = current_size+7;

												fw_DrawProgressImage(gr, playingText, progress_x, ay, progress_w, ah, 0, 0, current_size+3, ah, 255);
												gr.DrawRect(ax+22-properties.track_gradient_size, ay, current_size+6, ah-1,1,colors.albumartprogressbar_rectline)
												if(track_time_part == EOLE_LIVE_TEXT) {
													gr.DrawText(g_radio_title, g_font.normal, colors.albumartprogressbar_txt, tx+11, ay_1, Math.min(text_limit,tw-cColumns.track_time_part-15-this.rows[i].rating_length), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
													gr.DrawText((g_radio_artist!=""?g_radio_artist:track_artist_part), g_font.min1, colors.albumartprogressbar_txt, tx+11, ay_2, Math.min(text_limit,tw-cColumns.track_time_part-15), ah_2, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
												} else {
													var margin_left = tx+10 - progress_x;
													gr.DrawText(track_title_part, g_font.normal, colors.albumartprogressbar_txt, progress_x + margin_left, ay_1, Math.min(progress_w-margin_left,tw-cColumns.track_time_part-15-this.rows[i].rating_length), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
													gr.DrawText(track_artist_part, g_font.min1, colors.albumartprogressbar_txt, progress_x + margin_left, ay_2, Math.min(progress_w-margin_left,tw-cColumns.track_time_part-15), ah_2, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
												};
												var time_x = (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true);
												gr.DrawText(track_time_part, g_font.normal, colors.albumartprogressbar_txt, time_x, ay_1, Math.max((progress_x+progress_w)-time_x, 0), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);

											} else {
												gr.FillGradRect(ax+25-properties.track_gradient_size, ay, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, 1, 0, colors.progressbar_bg_off, colors.progressbar, 1.0);
												gr.FillSolidRect(ax+25-properties.track_gradient_size, ay,1,1,colors.progressbar_bg_off)
												fw_FillProgressRect(gr, ax+25, ay, current_size+12-19, 1, colors.progressbar);

												gr.FillGradRect(ax+25-properties.track_gradient_size, ay+1, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, ah-2, 0, colors.progressbar_bg_off, colors.progressbar_bg_on, 1.0);
												fw_FillProgressRect(gr, ax+25, ay+1, current_size+11-19, ah-2, colors.progressbar_bg_on);

												gr.FillGradRect(ax+25-properties.track_gradient_size, ay-1+ah, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, 1, 0, colors.progressbar_bg_off, colors.progressbar, 1.0);
												gr.FillSolidRect(ax+25-properties.track_gradient_size, ay-1+ah,1,1,colors.progressbar_bg_off)
												fw_FillProgressRect(gr, ax+25, ay-1+ah, current_size+12-19, 1, colors.progressbar);
												if(t_selected) fw_FillProgressRect(gr, ax+current_size+17, ay+1, 1, ah-2, colors.grad_line);
												fw_FillProgressRect(gr, ax+current_size+17, ay+1, 1, ah-2, colors.progressbar);
												fw_FillProgressRect(gr, ax+current_size+18, ay+1, 2, ah+1, colors.progressbar_shadow);
												fw_FillProgressRect(gr, ax+25-properties.track_gradient_size, ay+ah, current_size-5+properties.track_gradient_size, 2, colors.progressbar_shadow);
											}
										}
										try {
											if(!this.drag_tracks && properties.showRating && track_type != 3 && ((properties.showRatingSelected && t_selected) || (properties.showRatingRated && track_rating_part>0) || (!properties.showRatingRated && !properties.showRatingSelected))) {
												if(this.hoverRatingRow!=i) var rating = track_rating_part;
												else var rating = this.rows[i].hover_rating;
												rating = parseInt(rating, 10);
												if(isNaN(rating) || rating < 0 || rating > 5) rating = 0;
												this.rows[i].rating_strip_x = tx+tw-cColumns.track_time_part-(this.rows[i].rating_length-5);
												ratingDrawGlyphs(gr, this.rows[i].rating_strip_x, ay_1, this.rows[i].rating_length, ah_1, rating, colors.rating_icon_on, colors.rating_icon_off);
											};
										} catch (e) {   }
										if(properties.doubleRowShowCover && this.rows[i].albumId != null && this.rows[i].albumId >= 0 && this.rows[i].albumId < this.groups.length){
											g = this.rows[i].albumId;
											if(this.groups[g].cover_type == null) {
												if(this.groups[g].load_requested == 0 && this.groups[g].start==this.rows[i].playlistTrackId) {
													img = g_image_cache.hit(this.rows[i].metadb, g, false, undefined, undefined, true);
													if(img!="loading") this.groups[g].cover_img = img;
													if (typeof this.groups[g].cover_img !== "undefined" && this.groups[g].cover_img!==null) {
														this.groups[g].cover_img = g_image_cache.getit(this.rows[i].metadb, g, this.groups[g].cover_img);
														this.groups[g].cover_type = 1;
													}
												}
											} else if(this.groups[g].cover_type == 0) {
												this.groups[g].cover_img = globalProperties.nocover_img;
												var image = FormatCover(globalProperties.nocover_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
												g_image_cache.addToCache(image,this.groups[g].cachekey);
											} else if(this.groups[g].cover_type == 3) {
												this.groups[g].cover_img = globalProperties.stream_img;
												var image = FormatCover(globalProperties.stream_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
												g_image_cache.addToCache(image,this.groups[g].cachekey);
											};
											if(this.groups[g].cover_img != null && typeof this.groups[g].cover_img != "string") {
												if(!this.groups[g].cover_formated && !properties.showGroupHeaders){
													this.groups[g].cover_img = FormatCover(this.groups[g].cover_img, TrackCover_w, TrackCover_h, false);
													this.groups[g].cover_formated = true;
												}
												if(!this.groups[g].mask_applied && properties.circleMode){
													if(!this.coverMask) this.DefineCircleMask(GroupCover_w);
													width = this.groups[g].cover_img.Width;
													height = this.groups[g].cover_img.Height;
													coverMask = this.coverMask.Resize(width, height, 7);
if(this.groups[g].is_fallback || properties.AlbumArtProgressbar) this.groups[g].cover_img = this.groups[g].cover_img.ApplyMaskNew(coverMask);
													else this.groups[g].cover_img.ApplyMask(coverMask);
													this.groups[g].mask_applied = true;
												}
												var Track_row_cover = this.getTrackRowCoverFor(this.rows[i], g, TrackCover_w, TrackCover_h);
												if(Track_row_cover) gr.DrawImage(Track_row_cover, TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w, TrackCover_h, 0, 0, Track_row_cover.Width, Track_row_cover.Height,0,255);
												if(!properties.circleMode)
													gr.FillSolidRect(TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w, TrackCover_h, colors.playing_cover_overlay);
												else {
													gr.SetSmoothingMode(2);
													gr.FillEllipse(TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w, TrackCover_h, colors.playing_cover_overlay);
													gr.SetSmoothingMode(0);
												}
											}
											if(!properties.circleMode)
												gr.DrawRect(TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w-1, TrackCover_h-1, 1.0, (properties.drawProgressBar && properties.AlbumArtProgressbar) ? colors.cover_rectline_AlbumArtProgressbar : colors.cover_rectline);
											else {
												gr.SetSmoothingMode(2);
												gr.DrawEllipse(TrackCover_x+9, ay+cover.trackMargin+1+TrackCover_y, TrackCover_w-2, TrackCover_h-2, 1.0, (properties.drawProgressBar && properties.AlbumArtProgressbar) ? colors.cover_rectline_AlbumArtProgressbar : colors.cover_rectline);
												gr.SetSmoothingMode(0);
											}
											var text_left_margin = TrackText_x;
											if(properties.circleMode) var y_adjust = 1;
											else var y_adjust = 0;
											if(g_elapsed_seconds == 0 || g_elapsed_seconds / 2 == Math.floor(g_elapsed_seconds / 2)) {
												gr.DrawText(images.now_playing_0.glyph, images.now_playing_0.font, colors.normal_txt, TrackCover_x+8+Math.round(TrackCover_w/2-spNpIconW()/2), ay+cover.trackMargin+TrackCover_y+Math.round(TrackCover_h/2-spNpIconH()/2)-1, spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
											} else {
												gr.DrawText(images.now_playing_1.glyph, images.now_playing_1.font, colors.normal_txt, TrackCover_x+8+Math.round(TrackCover_w/2-spNpIconW()/2), ay+cover.trackMargin+TrackCover_y+Math.round(TrackCover_h/2-spNpIconH()/2)-1, spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
											};
										} else {
											if(properties.circleMode) var y_adjust = 1;
											else var y_adjust = 0;
											if (cNowPlaying.flashescounter<5 || !(cNowPlaying.flashEnable && !properties.darklayout && properties.drawProgressBar && properties.AlbumArtProgressbar)){
												if(g_elapsed_seconds == 0 || g_elapsed_seconds / 2 == Math.floor(g_elapsed_seconds / 2)) {
													gr.DrawText(images.now_playing_0.glyph, images.now_playing_0.font, colors.normal_txt, Math.round(spNpNumDigits(gr, ax, track_num_part)-spNpIconW()/2), ay+y_adjust+Math.round(ah/2-spNpIconH()/2)-eoleFontPx(1), spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
												} else {
													gr.DrawText(images.now_playing_1.glyph, images.now_playing_1.font, colors.normal_txt, Math.round(spNpNumDigits(gr, ax, track_num_part)-spNpIconW()/2), ay+y_adjust+Math.round(ah/2-spNpIconH()/2)-eoleFontPx(1), spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
												};
											}
										}
                                    } else {
										if(properties.doubleRowShowCover && this.rows[i].albumId != null && this.rows[i].albumId >= 0 && this.rows[i].albumId < this.groups.length){
											g = this.rows[i].albumId;
											if(this.groups[g].cover_type == null) {
												if(this.groups[g].load_requested == 0) {
													img = g_image_cache.hit(this.rows[i].metadb, g, false, undefined, undefined, true);
													if(img!="loading") this.groups[g].cover_img = img;
													if (typeof this.groups[g].cover_img !== "undefined" && this.groups[g].cover_img!==null) {
														this.groups[g].cover_img = g_image_cache.getit(this.rows[i].metadb, g, this.groups[g].cover_img);
														this.groups[g].cover_type = 1;
													}
												}
											} else if(this.groups[g].cover_type == 0) {
												this.groups[g].cover_img = globalProperties.nocover_img;
												var image = FormatCover(globalProperties.nocover_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
												g_image_cache.addToCache(image,this.groups[g].cachekey);
											} else if(this.groups[g].cover_type == 3) {
												this.groups[g].cover_img = globalProperties.stream_img;
												var image = FormatCover(globalProperties.stream_img, globalProperties.thumbnailWidthMax, globalProperties.thumbnailWidthMax, false);
												g_image_cache.addToCache(image,this.groups[g].cachekey);
											};
											if(this.groups[g].cover_img != null && typeof this.groups[g].cover_img != "string") {
												if(!this.groups[g].cover_formated && !properties.showGroupHeaders){
													this.groups[g].cover_img = FormatCover(this.groups[g].cover_img, TrackCover_w, TrackCover_h, false);
													this.groups[g].cover_formated = true;
												}
												if(!this.groups[g].mask_applied && properties.circleMode){
													if(!this.coverMask) this.DefineCircleMask(GroupCover_w);
													width = this.groups[g].cover_img.Width;
													height = this.groups[g].cover_img.Height;
													coverMask = this.coverMask.Resize(width, height, 7);
if(this.groups[g].is_fallback || properties.AlbumArtProgressbar) this.groups[g].cover_img = this.groups[g].cover_img.ApplyMaskNew(coverMask);
													else this.groups[g].cover_img.ApplyMask(coverMask);
													this.groups[g].mask_applied = true;
												}
												var Track_row_cover = this.getTrackRowCoverFor(this.rows[i], g, TrackCover_w, TrackCover_h);
												if(Track_row_cover) gr.DrawImage(Track_row_cover, TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w, TrackCover_h, 0, 0, Track_row_cover.Width, Track_row_cover.Height,0,255);
												if(!properties.circleMode)
													gr.DrawRect(TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w-1, TrackCover_h-1, 1.0, colors.cover_rectline);
												else {
													gr.SetSmoothingMode(2);
													gr.DrawEllipse(TrackCover_x+9, ay+cover.trackMargin+1+TrackCover_y, TrackCover_w-2, TrackCover_h-2, 1.0, colors.cover_rectline);
													gr.SetSmoothingMode(0);
												}
											} else {
												if(!properties.circleMode)
													gr.DrawRect(TrackCover_x+8, ay+cover.trackMargin+TrackCover_y, TrackCover_w-1, TrackCover_h-1, 1.0, colors.cover_rectline);
												else {
													gr.SetSmoothingMode(2);
													gr.DrawEllipse(TrackCover_x+9, ay+cover.trackMargin+1+TrackCover_y, TrackCover_w-2, TrackCover_h-2, 1.0, colors.cover_rectline);
													gr.SetSmoothingMode(0);
												}
											};
											var text_left_margin = TrackText_x;
										}
										if(properties.doubleRowShowCover) {
											if(arr_t[0]!="?") track_title_part = track_num+". "+track_title_part;
										}
										if(!g_var_cache.isdefined("track_num_part")) g_var_cache.set("track_num_part",gr.CalcTextWidth("000", g_font.normal));
                                        cColumns.track_num_part = g_var_cache.get("track_num_part") + 14;
                                        if(!isDefined(this.rows[i].artist_part_w)) this.rows[i].artist_part_w = track_artist_part.length > 0 ? gr.CalcTextWidth(track_artist_part, g_font.normal) : 0;
                                        if(!isDefined(this.rows[i].title_part_w)) this.rows[i].title_part_w = gr.CalcTextWidth(track_title_part, g_font.normal) + 10;
										if(!g_var_cache.isdefined("track_time_part")) g_var_cache.set("track_time_part",gr.CalcTextWidth("00:00:00", g_font.normal));
                                        cColumns.track_time_part = track_time_part.length*g_var_cache.get("track_time_part")/8+20;

										if(properties.doubleRowShowCover)
											var left_margin = TrackText_x;
										else
											var left_margin = cColumns.track_num_part;

                                        var tx = ax + left_margin;
                                        var tw = aw - left_margin;

										if(properties.showToolTip) {
											if((tw-cColumns.track_time_part-15-(this.rows[i].rating_length+5))<(this.rows[i].title_part_w-10)){
												this.rows[i].tooltip = true;
											} else {
												this.rows[i].tooltip = false;
											}
										}

                                        if(!properties.doubleRowShowCover) gr.DrawText(track_num_part, g_font_light, colors.tracknumber_txt, ax+8, ay_1, cColumns.track_num_part, ah_1, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        gr.DrawText(track_artist_part, g_font.min1, colors.fadedsmall_txt, tx+10, ay_2, tw-cColumns.track_time_part-15, ah_2, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        gr.DrawText(track_title_part, g_font.normal, colors.normal_txt, tx+10, ay_1, tw-cColumns.track_time_part-15-(this.rows[i].rating_length+5), ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        gr.DrawText(track_time_part, g_font.normal, colors.normal_txt, (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true), ay_1, cColumns.track_time_part, ah_1, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
										try {
											if(!this.drag_tracks && properties.showRating && track_type != 3 && ((properties.showRatingSelected && t_selected) || (properties.showRatingRated && track_rating_part>0) || (!properties.showRatingRated && !properties.showRatingSelected))) {
												if(this.hoverRatingRow!=i) var rating = track_rating_part;
												else var rating = this.rows[i].hover_rating;
												rating = parseInt(rating, 10);
												if(isNaN(rating) || rating < 0 || rating > 5) rating = 0;
												this.rows[i].rating_strip_x = tx+tw-cColumns.track_time_part-(this.rows[i].rating_length-5);
												ratingDrawGlyphs(gr, this.rows[i].rating_strip_x, ay_1, this.rows[i].rating_length, ah_1, rating, colors.rating_icon_on, colors.rating_icon_off);
											};
										} catch (e) {   }
                                    };
                                } else {

                                    if(this.nowplaying && this.rows[i].playlistTrackId_original == this.nowplaying.PlaylistItemIndex) {
										this.groups[this.rows[i].albumId].isPlaying = true;
										this.isPlayingIdx = this.rows[i].albumId;
										if(cNowPlaying.flashEnable && cNowPlaying.flash){
											gr.FillSolidRect(-1, ay+1, ww+2, ah-2, colors.flash_bg);
										}
										if(cNowPlaying.flashEnable && !properties.darklayout && properties.drawProgressBar && properties.AlbumArtProgressbar){
											image_to_draw = images.now_playing_black;
											gr.DrawText(image_to_draw.glyph, image_to_draw.font, colors.normal_txt, ax+11, ay+Math.round(ah/2-spNpIconH()/2)-1, spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
										}
                                        this.nowplaying_y = ay;
                                        if(!g_time_remaining) {
                                            g_time_remaining = properties.tf_time_remaining.Eval(true);
                                        };
                                        if(!g_elapsed_seconds) {
                                            g_elapsed_seconds = properties.tf_elapsed_seconds.Eval(true);
                                        };
                                        if(!g_total_seconds) {
                                            g_total_seconds = properties.tf_total_seconds.Eval(true);
                                        };
										if(recalculate_time){
											if(g_total_seconds>0){
												g_time_remaining = g_total_seconds - g_elapsed_seconds;
												g_time_remaining = "-"+g_time_remaining.toHHMMSS();
											} else {
												g_time_remaining = properties.tf_time_remaining.Eval(true);
											}
											recalculate_time = false;
										}
                                        track_time_part = g_time_remaining;

										if(cNowPlaying.flashEnable && cNowPlaying.flash){
											gr.DrawRect(-1, ay, ww+2, ah-1, 1.0, colors.flash_rectline);
										}
                                        if(track_time_part == EOLE_LIVE_TEXT) {
                                            if(g_radio_artist.length > 0) {
                                                g_radio_artist_final = " - " + g_radio_artist;
                                            } else g_radio_artist_final = ""
                                        };
										if(!g_var_cache.isdefined("track_num_part")) g_var_cache.set("track_num_part",gr.CalcTextWidth("000", g_font.normal));
                                        cColumns.track_num_part = g_var_cache.get("track_num_part") + 11;
                                        if(!isDefined(this.rows[i].title_part_w)) this.rows[i].title_part_w = gr.CalcTextWidth(track_title_part, g_font.normal) + 10;
										if(!g_var_cache.isdefined("track_time_part")) g_var_cache.set("track_time_part",gr.CalcTextWidth("00:00:00", g_font.normal));
                                        cColumns.track_time_part = track_time_part.length*g_var_cache.get("track_time_part")/8+27;

                                        var tx = ax + cColumns.track_num_part;
                                        var tw = aw - cColumns.track_num_part;

                                        if(track_time_part == EOLE_LIVE_TEXT) {
											if(g_radio_title==""){
												track_part1 = track_artist_part;
											} else {
												track_part1 = g_radio_title;
											}
                                            if(!isDefined(this.rows[i].artist_part_w)) this.rows[i].artist_part_w = g_radio_title.length > 0 ? gr.CalcTextWidth(g_radio_title, g_font.normal) +3: 0;
											if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1, g_font.normal) + 5 : 5;
                                        } else {
											if(properties.showGroupHeaders){
												 track_part1 = track_title_part;
												 if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1, g_font.normal) + 5 : 5;
												 track_part1 = track_title_part
												 track_part2 = track_artist_part
												 track_part1_color = colors.normal_txt
												 if(!isDefined(this.rows[i].track_part2)) this.rows[i].track_part2 = track_part2.length > 0 ? gr.CalcTextWidth(track_part2, g_font.normal) : 0;
												 if(properties.showToolTip) {
													 if((tw-cColumns.track_time_part-5-(this.rows[i].rating_length+5))<(this.rows[i].track_part1+this.rows[i].track_part2)){
														this.rows[i].tooltip = true;
													 } else this.rows[i].tooltip = false;
												 }
											} else {
												track_part1 = track_title_part;
												track_part2 = track_artist_part;
												track_part1_color = colors.normal_txt;
												if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1 + " - ", g_font.normal) + 5 : 5;
												if(!isDefined(this.rows[i].track_part2)) this.rows[i].track_part2 = track_part2.length > 0 ? gr.CalcTextWidth(track_part2, g_font.normal) : 0;
											}
                                            if(!isDefined(this.rows[i].artist_part_w)) this.rows[i].artist_part_w = track_artist_part.length > 0 ? gr.CalcTextWidth(track_artist_part + " - ", g_font.normal) +3: 0;
											if(properties.showToolTip) {
												if((tw-this.rows[i].track_part1-cColumns.track_time_part-5-(this.rows[i].rating_length+5))<(this.rows[i].track_part2)){
													this.rows[i].tooltip = true;
												} else this.rows[i].tooltip = false;
											}
                                        };

										show_track_part2 = (tw-this.rows[i].track_part1-cColumns.track_time_part-5-(this.rows[i].rating_length+5)>13);
                                        if(this.rows[i].track_part1 > 0) {
                                            if(track_time_part == EOLE_LIVE_TEXT) {
                                                gr.DrawText(track_part1, g_font.normal, colors.normal_txt, tx+10, ay, tw-cColumns.track_time_part-15-(this.rows[i].rating_length+5), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                            } else {
                                                gr.DrawText(track_part1, g_font.normal, track_part1_color, tx+13, ay, tw-cColumns.track_time_part-15-(this.rows[i].rating_length+5), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                            };
                                        };

                                        if(track_time_part == EOLE_LIVE_TEXT) {
                                            gr.DrawText(g_radio_artist_final, g_font.normal, colors.fadedsmall_txt, tx+this.rows[i].artist_part_w+10, ay, tw-this.rows[i].artist_part_w-cColumns.track_time_part-5-(this.rows[i].rating_length+5), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        } else if(show_track_part2) {
                                            gr.DrawText(track_part2, g_font_lightmin1, colors.fadedsmall_txt, tx+this.rows[i].track_part1+8, ay, tw-this.rows[i].track_part1-cColumns.track_time_part-5-(this.rows[i].rating_length+5), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        };
                                        gr.DrawText(track_time_part, g_font.normal, colors.normal_txt, (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true), ay, cColumns.track_time_part, ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);

										if(properties.drawProgressBar && (cNowPlaying.flashescounter<5 || !cNowPlaying.flashEnable)){
											if(track_num_part>9) var select_start=4;
											else var select_start=0;
											var progress_start = 10;
											var total_size=aw-3+select_start-12-progress_start;
											var elapsed_seconds = spSmoothElapsedSeconds();
											var total_seconds =  g_total_seconds;
											var ratio = elapsed_seconds/total_seconds;
											if(isFinite(ratio)) ratio = Math.max(0, Math.min(1, ratio));
											if(track_time_part == EOLE_LIVE_TEXT || g_elapsed_seconds == EOLE_LIVE_TEXT) var current_size =  progress_start + total_size;
											else var current_size =  progress_start + total_size*ratio;
											if(isNaN(current_size) || current_size<0) current_size = progress_start + total_size;

											if(properties.AlbumArtProgressbar) {
												var playingText = gdi.CreateImage(total_size+15, ah);
												pt = playingText.GetGraphics();
													pt.SetTextRenderingHint(globalProperties.TextRendering);

													var _pbWall2 = null;
													if(isImage(_pbWall2) && _pbWall2.Width > 0) {
														pt.DrawImage(_pbWall2, 0, 0, total_size+15, ah, 0, 0, _pbWall2.Width, ah);
													}
													pt.FillSolidRect(0, 0, total_size+15, ah,colors.albumartprogressbar_overlay)
													pt.SetTextRenderingHint(5);
												playingText.ReleaseGraphics(pt);
												var progress_x = ax+22-properties.track_gradient_size
												var progress_w = current_size+5;
												fw_DrawProgressImage(gr, playingText, progress_x, ay, progress_w, ah, 0, 0, current_size+3, ah, 255);
												gr.DrawRect(ax+22-properties.track_gradient_size, ay, current_size+4, ah-1,1,colors.albumartprogressbar_rectline)

												if(track_time_part == EOLE_LIVE_TEXT) {
														gr.DrawText(g_radio_title, g_font.normal, colors.albumartprogressbar_txt, tx+13, ay, Math.min(current_size-35,tw-cColumns.track_time_part-15-this.rows[i].rating_length), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
												} else {
														var margin_left = tx+13 - progress_x;

														gr.DrawText(track_part1, g_font.normal, colors.albumartprogressbar_txt, tx+13, ay, Math.min(progress_w-margin_left,tw-cColumns.track_time_part-15-this.rows[i].rating_length), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
														gr.DrawText(track_part2, g_font_lightmin1, colors.albumartprogressbar_txt, tx+this.rows[i].track_part1+8, ay, Math.min(progress_w-margin_left-this.rows[i].track_part1+5,tw-this.rows[i].track_part1-cColumns.track_time_part-10-this.rows[i].rating_length), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);

												};
												var time_x = (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true);
												gr.DrawText(track_time_part, g_font.normal, colors.albumartprogressbar_txt, time_x, ay, Math.max((progress_x+progress_w)-time_x, 0), ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX);
											} else {
												gr.FillGradRect(ax+25-properties.track_gradient_size, ay, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, 1, 0, colors.progressbar_bg_off, colors.progressbar, 1.0);
												gr.FillSolidRect(ax+25-properties.track_gradient_size, ay,1,1,colors.progressbar_bg_off)
												fw_FillProgressRect(gr, ax+25, ay, current_size+12-19, 1, colors.progressbar);

												gr.FillGradRect(ax+25-properties.track_gradient_size, ay+1, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, ah-2, 0, colors.progressbar_bg_off, colors.progressbar_bg_on, 1.0);
												fw_FillProgressRect(gr, ax+25, ay+1, current_size+11-19, ah-2, colors.progressbar_bg_on);

												gr.FillGradRect(ax+25-properties.track_gradient_size, ay-1+ah, (properties.track_gradient_size>current_size+6)?current_size+6:properties.track_gradient_size, 1, 0, colors.progressbar_bg_off, colors.progressbar, 1.0);
												gr.FillSolidRect(ax+25-properties.track_gradient_size, ay-1+ah,1,1,colors.progressbar_bg_off)
												fw_FillProgressRect(gr, ax+25, ay-1+ah, current_size+12-19, 1, colors.progressbar);
												fw_FillProgressRect(gr, ax+current_size+17, ay+1, 1, ah-2, colors.progressbar);
												if(t_selected) fw_FillProgressRect(gr, ax+current_size+17, ay+1, 1, ah-2, colors.grad_line);
												fw_FillProgressRect(gr, ax+current_size+18, ay+1, 2, ah+1, colors.progressbar_shadow);
												fw_FillProgressRect(gr, ax+25-properties.track_gradient_size, ay+ah, current_size-5+properties.track_gradient_size, 2, colors.progressbar_shadow);
											}
										}
										try {
											if(!this.drag_tracks && properties.showRating && track_type != 3 && ((properties.showRatingSelected && t_selected) || (properties.showRatingRated && track_rating_part>0) || (!properties.showRatingRated && !properties.showRatingSelected))) {
												if(this.hoverRatingRow!=i) var rating = track_rating_part;
												else var rating = this.rows[i].hover_rating;
												rating = parseInt(rating, 10);
												if(isNaN(rating) || rating < 0 || rating > 5) rating = 0;
												this.rows[i].rating_strip_x = tx+tw-cColumns.track_time_part-(this.rows[i].rating_length)+7;
												ratingDrawGlyphs(gr, this.rows[i].rating_strip_x, ay, this.rows[i].rating_length, ah, rating, colors.rating_icon_on, colors.rating_icon_off);
											};
										} catch (e) {   }
										if (cNowPlaying.flashescounter<5 || !(cNowPlaying.flashEnable && !properties.darklayout && properties.drawProgressBar && properties.AlbumArtProgressbar)){
											try {
												var __npImg = (g_elapsed_seconds == 0 || g_elapsed_seconds / 2 == Math.floor(g_elapsed_seconds / 2)) ? images.now_playing_0 : images.now_playing_1;
												var __npFont = (__npImg && __npImg.font) ? __npImg.font : ((g_font && g_font.normal) ? g_font.normal : null);
												if(__npImg && __npFont) {
													gr.DrawText(__npImg.glyph, __npFont, colors.normal_txt, Math.round(spNpNumDigits(gr, ax, track_num_part, 10, 11)-spNpIconW()/2), ay+Math.round(ah/2-spNpIconH()/2)-eoleFontPx(1), spNpIconW(), spNpIconH(), DT_CENTER | DT_VCENTER | DT_SINGLELINE | DT_NOPREFIX);
												}
											} catch(eNPIcon) {   }
										}
                                    } else {

										if(!g_var_cache.isdefined("track_num_part")) g_var_cache.set("track_num_part",gr.CalcTextWidth("000", g_font.normal));
                                        cColumns.track_num_part = g_var_cache.get("track_num_part") + 11;
                                        if(!isDefined(this.rows[i].artist_part_w)) this.rows[i].artist_part_w = track_artist_part.length > 0 ? gr.CalcTextWidth(track_artist_part + " - ", g_font.normal) + 5 : 5;
                                        if(!isDefined(this.rows[i].title_part_w)) this.rows[i].title_part_w = gr.CalcTextWidth(track_title_part, g_font.normal) + 10;
										if(!g_var_cache.isdefined("track_time_part")) g_var_cache.set("track_time_part",gr.CalcTextWidth("00:00:00", g_font.normal));
                                        cColumns.track_time_part = track_time_part.length*g_var_cache.get("track_time_part")/8+27;

                                        var tx = ax + cColumns.track_num_part;
                                        var tw = aw - cColumns.track_num_part;
                                        gr.DrawText(track_num_part, g_font_light, colors.tracknumber_txt, ax+10, ay, cColumns.track_num_part, ah, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
										if(track_time_part == EOLE_LIVE_TEXT){
											 track_part1 = track_artist_part;
											 if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1 + " - ", g_font.normal) + 5 : 5;
											 track_part2 = "";
											 track_part2_color = colors.fadedsmall_txt
										} else if(properties.showGroupHeaders){
											 track_part1 = track_title_part;
											 if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1, g_font.normal) + 5 : 5;
											 track_part2 = track_artist_part;
											 track_part2_color = colors.fadedsmall_txt;
											 if(!isDefined(this.rows[i].track_part2)) this.rows[i].track_part2 = track_part2.length > 0 ? gr.CalcTextWidth(track_part2, g_font.normal) : 0;
											 if(properties.showToolTip) {
												if((tw-cColumns.track_time_part-5-(this.rows[i].rating_length+5))<(this.rows[i].track_part1+this.rows[i].track_part2)){
													this.rows[i].tooltip = true;
												} else this.rows[i].tooltip = false;
											}
										} else{
											track_part1 = track_title_part;
											track_part2 = track_artist_part;
											if(!isDefined(this.rows[i].track_part1)) this.rows[i].track_part1 = track_part1.length > 0 ? gr.CalcTextWidth(track_part1, g_font.normal) + 5 : 5;
											if(!isDefined(this.rows[i].track_part2)) this.rows[i].track_part2 = track_part2.length > 0 ? gr.CalcTextWidth(track_part2, g_font.normal) : 0;
											if(track_part1.length>0) track_part2_color = colors.fadedsmall_txt
											else  track_part2_color = colors.normal_txt
											if(properties.showToolTip) {
												if((tw-this.rows[i].track_part1-cColumns.track_time_part-5-(this.rows[i].rating_length+5))<(this.rows[i].track_part2)){
													this.rows[i].tooltip = true;
												} else this.rows[i].tooltip = false;
											}
										}

										show_track_part2 = (tw-this.rows[i].track_part1-cColumns.track_time_part-5-(this.rows[i].rating_length+5)>13);
                                        if(this.rows[i].track_part1 > 0) {
                                            gr.DrawText(track_part1, g_font.normal, colors.normal_txt, tx+13, ay, tw-cColumns.track_time_part-20-this.rows[i].rating_length, ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        };
                                        if(show_track_part2)
										gr.DrawText(track_part2, g_font_lightmin1, track_part2_color, tx+this.rows[i].track_part1+8, ay, tw-this.rows[i].track_part1-cColumns.track_time_part-10-this.rows[i].rating_length, ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                                        gr.DrawText(track_time_part, g_font.normal, colors.normal_txt, (tx+tw-8)-gr.CalcTextWidth(track_time_part, g_font.normal, true), ay, cColumns.track_time_part, ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
										try {
											if(!this.drag_tracks && properties.showRating && track_type != 3 && ((properties.showRatingSelected && t_selected) || (properties.showRatingRated && track_rating_part>0) || (!properties.showRatingRated && !properties.showRatingSelected))) {
												if(this.hoverRatingRow!=i) var rating = track_rating_part;
												else var rating = this.rows[i].hover_rating;
												rating = parseInt(rating, 10);
												if(isNaN(rating) || rating < 0 || rating > 5) rating = 0;
												this.rows[i].rating_strip_x = tx+tw-cColumns.track_time_part-(this.rows[i].rating_length)+7;
												ratingDrawGlyphs(gr, this.rows[i].rating_strip_x, ay, this.rows[i].rating_length, ah, rating, colors.rating_icon_on, colors.rating_icon_off);
											};
										} catch (e) {   }
                                    };
                                };
                            };
                        };
                        break;
                    case 99:
						var t_selected = false;
                        break;
                    };

                };
				if(!(getTrackInfosState()==2 && window.Name!='BottomPlaylist'))
					fw_bottomFadeDraw(gr, ww, wh, colors, 0);

                if(cList.search_string.length > 0) {
                    brw.tt_x = Math.floor(((brw.w) / 2) - (((cList.search_string.length*13)+(10*2)) / 2));
                    brw.tt_y = brw.y + Math.floor((brw.h / 2) - 30);
                    brw.tt_w = Math.round((cList.search_string.length*13)+(10*2));
                    brw.tt_h = 40;
                    gr.FillSolidRect(brw.tt_x, brw.tt_y, brw.tt_w, brw.tt_h,colors.keyboard_search_bg);
                    try {
                        gr.DrawText(cList.search_string, g_font.plus7, cList.inc_search_noresult?colors.keyboard_search_txtred:colors.keyboard_search_txt, brw.tt_x, brw.tt_y , brw.tt_w , brw.tt_h, DT_CENTER | DT_NOPREFIX | DT_CALCRECT | DT_VCENTER);
                    } catch (e) {   };
                };

            } else if(g_first_populate_done){
					var px = 0;
					var py = this.y + Math.round(this.h  / 2)-1 - wh * 0.05;
					if(g_filterbox.inputbox.text!='') {
						var text1 = "0 个匹配";
						if(properties.lockOnNowPlaying) var text2 = "在正在播放的曲目中";
						else var text2 = "在当前播放列表中";
					} else if(properties.lockOnNowPlaying){
						var text1 = "无声...";
						var text2 = "未播放";
					} else {
						var playlistname = plman.GetPlaylistName(g_active_playlist);
						if(playlistname==globalProperties.selection_playlist || playlistname==globalProperties.playing_playlist) {
							var text1 = playlistname;
							var text2 = "未找到音乐。";
						} else {
							var text1 = playlistname;
							var text2 = "此播放列表为空。";
						}
					}
					gr.DrawText(text1, g_font.plus5, colors.normal_txt, this.x, py - 40, this.w, 36, DT_CENTER | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					gr.FillSolidRect(this.x+this.w/2-75,py, 150, 1, colors.border);
					gr.DrawText(text2, g_font.plus1, colors.faded_txt, this.x, py + 6, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
            } else {
					var px = 0;
					var py = this.y + Math.round(this.h  / 2)-1;
					gr.DrawText("加载中...", g_font.plus5, colors.normal_txt, this.x, py - 40, this.w, 35, DT_CENTER | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
					gr.FillSolidRect(this.x+this.w/2-75,py, 150, 1, colors.border);
					gr.DrawText("播放列表查看器", g_font.plus1, colors.faded_txt, this.x, py + 6, this.w, 20, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
            };

			this.drawLeftLine = layout_state.isEqual(0) && !(main_panel_state.isEqual(1) && window.Name=='BottomPlaylist');

            unclipListArea(gr);
            if(properties.showHeaderBar) {
                var boxText = (this.totaltracks > 1 ? this.totaltracks+"张专辑" : this.totaltracks+"张专辑");

				if(g_filterbox.inputbox.text.length>0) {
					var text_width = gr.CalcTextWidth(boxText,g_font.min1)
					var inputbox_width = gr.CalcTextWidth(g_filterbox.inputbox.text,g_font.min1)
				} else{
					var text_width = 0;
					var inputbox_width = 0;
				}

				var tx = cFilterBox.x + cFilterBox.w + Math.round(22 * g_zoom_percent / 100) + 5 - text_width;
				var tw = this.w - tx - 18;
				if(inputbox_width<tw-10){
					try {
						gr.DrawText(boxText, g_font.min2,colors.faded_txt, tx, properties.headerBarPaddingTop, tw, properties.headerBarHeight-properties.headerBarPaddingTop-1, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
					} catch(e) {eoleLog(e)};
				}
            };
			if(g_resizing.showResizeBorder()) gr.FillSolidRect(0, 0, 1, wh, colors.dragdrop_marker_line);

			if(cScrollBar.enabled && pman.state !=1)  {
				brw.scrollbar && brw.scrollbar.draw(gr);
			};
        };
    };

    this.selectGroupTracks = function(aId) {
        var affectedItems = [];
        var end = this.groups[aId].start + this.groups[aId].count;
        for(var i = this.groups[aId].start; i < end; i++) {
            affectedItems.push(i);
        };
        plman.SetPlaylistSelection(g_active_playlist, affectedItems, true);
    };
    this.selectAlbumTracks = function(groupId, rowType) {
        var grp = this.groups[groupId];
        if(!(properties.isClassicalTemplate && properties.showGroupHeaders) || !grp) {
            return this.selectGroupTracks(groupId);
        }
        if(grp.isSub) return this.selectGroupTracks(groupId);
        var grpRows = grp.headerTotalRows || properties.groupHeaderRowsNumber;
        if(grp.subTitle && rowType == grpRows) {
            return this.selectGroupTracks(groupId);
        }
        var key = grp.groupkey;
        var affectedItems = [];
        for(var i = groupId; i < this.groups.length; i++) {
            if(this.groups[i].groupkey !== key) break;    
            var end = this.groups[i].start + this.groups[i].count;
            for(var j = this.groups[i].start; j < end; j++) {
                affectedItems.push(j);
            };
        };
        plman.SetPlaylistSelection(g_active_playlist, affectedItems, true);
    };
    this._isHover = function(x, y) {
        return (x > this.x && x < this.x + this.w && y > this.y && y < this.y + this.h);
    };

    this.dragndrop_check = function(x, y, rowId) {
        if(this.activeRow > -1 && rowId == this.activeRow) {
			while(typeof(this.rows[rowId]) !== "undefined" && this.rows[rowId].type == 99) {
				rowId=rowId+1;
				if(typeof(this.rows[rowId]) == "undefined") {rowId=this.rows.length-1;g_dragndrop_bottom=true;break}
			};
			while(typeof(this.rows[rowId]) === "undefined" || this.rows[rowId].type == 99) {
				rowId=rowId-1;
			};		
            g_dragndrop_trackId = this.rows[rowId].playlistTrackId;
            g_dragndrop_rowId = rowId;
        };
    };
    this.on_mouse = function(event, x, y) {
        if(event == "down" && ww > 0 && wh > 0
            && (this.w <= 0 || this.h <= 0 || this.x + this.w > ww + 2 || this.y + this.h > wh + 2)) {
            try {
                this.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight : 0), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight : 0));
            } catch (eSZ) {   }
        }
        if(properties.lockOnPlaylistNamed == ""
            && plman.ActivePlaylist > -1 && plman.ActivePlaylist < plman.PlaylistCount
            && plman.ActivePlaylist != g_active_playlist) {
            g_playlist_user_override = plman.ActivePlaylist;
            g_playlist_override_playing = plman.PlayingPlaylist;
            g_active_playlist = plman.ActivePlaylist;
            try { g_focus_id = getFocusId(g_active_playlist); } catch (eF) { g_focus_id = 0; }
            set_update_function("brw.populate(true,72, false)");
            this.repaint();
            return;
        }
        this.ishover = (x >= this.x && x <= this.x + this.w && y >= this.y && y <= this.y + this.h);
        var sg_hit_scroll = sgListVisibleScroll();
        if(y > this.y && y < this.y + this.h) {
            this.activeRow = this.rowAtY(y + sg_hit_scroll - this.y);
			this.activeRowTooltip = this.activeRow;
            if(this.activeRow >= this.rows.length) {
				this.activeRow = this.rows.length-1;
				this.activeRowTooltip = -1;
			}
			try{
				if (this.activeRow > -1 && this.rows[this.activeRow] && this.rows[this.activeRow].type == 99) {
					var sg_pp = this.activeRow;
					while(sg_pp > 0 && this.rows[sg_pp].type == 99) sg_pp--;
					if(this.rows[sg_pp] && this.rows[sg_pp].type == 0) this.activeRow = sg_pp;
					else this.activeRowTooltip = -1;
				}
			} catch (e) {   }
            if(this.activeRow >= this.rows.length) {
				this.activeRow = this.rows.length-1;
				this.activeRowTooltip = -1;
			}
        } else {
            this.activeRow = -1;
			this.activeRowTooltip = -1;
        };

        if(this.activeRow > -1) {
            this.nowplaying = plman.GetPlayingItemLocation();
            var rating_x = this.rows[this.activeRow].rating_strip_x;
            if(typeof rating_x == 'undefined'){
                rating_x = (this.activeRow == this.nowplaying.PlaylistItemIndex)
                    ? this.x + this.w - cColumns.track_time_part - this.rows[this.activeRow].rating_length -15
                    : this.x + this.w - cColumns.track_time_part - this.rows[this.activeRow].rating_length -5;
            }
            var rating_y = Math.floor(this.y + this.rowTop(this.activeRow) - sg_hit_scroll);
            if(properties.showRating && (!properties.showRatingSelected || this.rows[this.activeRow].selected || (properties.showRatingRated && this.rows[this.activeRow].rating>0))) {
                this.ishover_rating = (this.rows[this.activeRow].type == 0 && x >= rating_x && x < rating_x + this.rows[this.activeRow].rating_length && y >= rating_y && y <= rating_y + this.rowHeightAt(this.activeRow));
            } else {
                this.ishover_rating = false;
            };
        } else {
            this.ishover_rating = false;
        };

        switch(event) {
            case "down":
				this.track_rating = false;
				if( this.activeRow == -1) plman.ClearPlaylistSelection(g_active_playlist)
                if(cTouch.down && !cTouch.timer) cTouch.down = false;
                if(!cTouch.down && !timers.mouseDown && this.ishover && this.activeRow > -1 && !cTouch.timer) {
                    this.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                    var rowType = this.rows[this.activeRow].type;

                    this.drag_clicked = true;
                    this.drag_clicked_x = x;
                    this.drag_clicked_y = y;
					this.dragSource_track = this.rows[this.activeRow];

                    switch(true) {
                        case (rowType > 0 && rowType < 99):
                            var playlistTrackId = this.rows[this.activeRow].playlistTrackId;
							var groupId = this.rows[this.activeRow].albumId;
                            if(utils.IsKeyPressed(VK_SHIFT)) {
                                if (g_focus_id != playlistTrackId) {
                                    if (this.SHIFT_start_id != null) {
                                        this.selectAtoB(this.SHIFT_start_id, playlistTrackId);
                                    } else {
                                        this.selectAtoB(g_focus_id, playlistTrackId);
                                    };
                                };
                            } else if(utils.IsKeyPressed(VK_CONTROL)) {
                                this.selectAlbumTracks(groupId, this.rows[this.activeRow].type);
                                this.SHIFT_start_id = null;
                            } else {
								plman.ClearPlaylistSelection(g_active_playlist);
                                if(!((properties.autocollapse || properties.expandBySingleClick) && this.groups[groupId].collapsed)) {
                                    this.selectAlbumTracks(groupId, this.rows[this.activeRow].type);
                                };
                                this.SHIFT_start_id = null;
                            };
							if(g_focus_id!=playlistTrackId || this.sentAlbumId!=groupId) {
								this.sentAlbumId = groupId;
								this.sentTrackId = -1;
								plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
								focus_changes.collapse = true;
							}
							if(!this.groups[groupId].isSub && this.groups[groupId].collapsed && properties.expandBySingleClick) {
								this.expand_group(groupId);
								focus_changes.collapse = false;
								focus_changes.scroll = true;
								this.setList();
								this.scrollbar.updateScrollbar();
								if(this.rowsCount > 0) this.gettags(true);
							}
                            break;
                        case (rowType == 0):
                            var playlistTrackId = this.rows[this.activeRow].playlistTrackId_original;
                            var live_count = -1;
                            try { live_count = plman.PlaylistItemCount(g_active_playlist); } catch (eLC) { live_count = -1; }
                            if(live_count > 0 && (playlistTrackId < 0 || playlistTrackId >= live_count)) {
                                if(plman.ActivePlaylist == g_active_playlist) set_update_function("brw.populate(true,73, false)");
                                this.repaint();
                                break;
                            }
                            if(utils.IsKeyPressed(VK_SHIFT)) {
                                if(g_focus_id != playlistTrackId) {
                                    if (this.SHIFT_start_id != null) {
                                        this.selectAtoB(this.SHIFT_start_id, playlistTrackId);
                                    } else {
                                        this.selectAtoB(g_focus_id, playlistTrackId);
                                    };
                                };
                            } else if(utils.IsKeyPressed(VK_CONTROL)) {
                                if(plman.IsPlaylistItemSelected(g_active_playlist, playlistTrackId)) {
                                    plman.SetPlaylistSelectionSingle(g_active_playlist, playlistTrackId, false);
                                } else {
                                    plman.SetPlaylistSelectionSingle(g_active_playlist, playlistTrackId, true);
                                    plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
									focus_changes.collapse = true;
                                };
                                this.SHIFT_start_id = null;
                            } else {
                                if(this.ishover_rating) {
									this.track_rating = true;
                                } else {
                                    if(plman.IsPlaylistItemSelected(g_active_playlist, playlistTrackId)) {
                                        if(this.metadblist_selection.Count > 1) {
                                        } else {
                                        };
										if(g_focus_id!=playlistTrackId || this.sentTrackId != playlistTrackId) {
											this.sentTrackId = playlistTrackId;
											this.sentAlbumId = -1;
											fw_notify("trigger_on_focus_change",Array(g_active_playlist,playlistTrackId, this.rows[this.activeRow].metadb));
											plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
											focus_changes.collapse = true;
										}
                                    } else {
                                        plman.ClearPlaylistSelection(g_active_playlist);
                                        plman.SetPlaylistSelectionSingle(g_active_playlist, playlistTrackId, true);
                                        plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
										focus_changes.collapse = true;
										this.sentTrackId = playlistTrackId;
										this.sentAlbumId = -1;
										fw_notify("trigger_on_focus_change",Array(g_active_playlist,playlistTrackId, this.rows[this.activeRow].metadb));
                                    };
                                    this.SHIFT_start_id = null;
                                };
                            };
                            break;
                        case (rowType == 99):
							plman.ClearPlaylistSelection(g_active_playlist);
                            break;
                    };
                    this.repaint();
                } else {
                    if(cScrollBar.enabled && cScrollBar.visible) {
                        brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                    };
                };
                break;
            case "up":
                this.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                if(this.drag_clicked && this.activeRow > -1) {
                    if (this.rows[this.activeRow].type === 0) {
                        var playlistTrackId = this.rows[this.activeRow].playlistTrackId_original;
                        if(!utils.IsKeyPressed(VK_SHIFT) && !utils.IsKeyPressed(VK_CONTROL)) {
                            if(plman.IsPlaylistItemSelected(g_active_playlist, playlistTrackId)) {
                                if(this.metadblist_selection.Count > 1 && !this.track_rating) {
                                    plman.ClearPlaylistSelection(g_active_playlist);
                                    plman.SetPlaylistSelectionSingle(g_active_playlist, playlistTrackId, true);
                                    plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
                                    focus_changes.collapse = true;
                                    this.repaint();
                                };
                            };
                        };
                    }
                }
				if(this.track_rating && this.ishover_rating){
					var l_rating = ratingStarFromX(x, rating_x, this.rows[this.activeRow].rating_length);
					if (this.rows[this.activeRow].tracktype < 2 && l_rating > 0) {
						g_rating_updated = true;
						this.rating_rowId = this.activeRow;
						var rated = ratingApplyClick(l_rating, this.rows[this.activeRow].rating, this.rows[this.activeRow].metadb);
						if(rated !== false && rated !== null && typeof rated !== 'undefined' && rated !== '') {
							var rv = parseInt(rated, 10);
							if(isNaN(rv) || rv < 0 || rv > 5) rv = 0;
							this.rows[this.activeRow].rating = rv;
						}
					};
				}
				this.drag_tracks = false;
                this.drag_clicked = false;
				this.track_rating = false;
                if(cScrollBar.enabled && cScrollBar.visible) {
                    brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                };
                break;
            case "dblclk":
                if(this.ishover && this.activeRow > -1 && !cTouch.timer) {
                    var rowType = this.rows[this.activeRow].type;
                    if (rowType > 0 && rowType < 99) {
                        if(!properties.expandBySingleClick || !this.groups[this.rows[this.activeRow].albumId].collapsed) {
                            this.groups[this.rows[this.activeRow].albumId].collapsed = !this.groups[this.rows[this.activeRow].albumId].collapsed;
                            this.setList();

                            g_focus_row = this.getOffsetFocusItem(g_focus_id);
                            if(brw.rowTop(g_focus_row) < scroll || brw.rowTop(g_focus_row) + brw.rowHeightAt(g_focus_row) > scroll + brw.h) {
                                scroll = brw.rowTop(g_focus_row) - Math.floor(brw.totalRowsVis / 2) * properties.rowHeight;
                                scroll = check_scroll(scroll);
                                scroll_ = scroll;
                            };

                            focus_changes.collapse = false;
                            focus_changes.scroll = false;
                            if(this.rowsCount > 0) brw.gettags(true);
                            this.scrollbar.updateScrollbar();
                            brw.repaint();
                        }
                    } else if (rowType === 0) {
                        plman.FlushPlaybackQueue();
                        plman.PlayingPlaylist = g_active_playlist;
                        plman.SetPlaylistFocusItem(g_active_playlist,this.rows[this.activeRow].playlistTrackId_original);
                        focus_changes.collapse = true;
                        plman.AddPlaylistItemToPlaybackQueue(g_active_playlist, this.rows[this.activeRow].playlistTrackId_original);
                        fb.IsPaused || fb.IsPlaying
                            ? fb.Next()
                            : fb.Play();
                    }
                    this.repaint();
                } else {
                    (cScrollBar.enabled && cScrollBar.visible) && brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                }
                break;
            case "move":
                brw.move_sel_items = null;
                if(g_lbtn_click && this.drag_clicked && !this.drag_moving) {
                    if(!properties.DropInplaylist || this.h > cPlaylistManager.rowHeight * 6) {
						if(properties.DropInplaylist && !this.drag_tracks && (Math.abs(y - this.drag_clicked_y) < 15 && Math.abs(x - this.drag_clicked_x) > 15) && (brw.move_sel_items = plman.GetPlaylistSelectedItems(g_active_playlist)).Count>0) {
							this.drag_moving = true;
							pman.state = 1;
							g_cursor.setCursor(IDC_HELP,'dragtrack');
							g_tooltip.Deactivate();
							if(timers.hidePlaylistManager) {
								window.ClearInterval(timers.hidePlaylistManager);
								timers.hidePlaylistManager = false;
							};
							if(!timers.showPlaylistManager) {
								timers.showPlaylistManager = setInterval(pman.showPanel, 25);
							};
							var items = brw.move_sel_items || plman.GetPlaylistSelectedItems(g_active_playlist);
							if(this.activeRow>-1 && (this.rows[this.activeRow].type==2 || this.rows[this.activeRow].type==1)){
								album_info=this.rows[this.activeRow].groupkeysplit;
								if(items.Count>1) {
									var line1 = "正在拖拽";
									var line2 = items.Count+" 首曲目";
								} else {
									var line1 = album_info[0];
									var line2 = album_info[1];
								}
							} else if(this.activeRow>-1 && this.rows[this.activeRow].type==0){
								track_info=this.groups[this.rows[this.activeRow].albumId].tracks[this.rows[this.activeRow].albumTrackId];
								if(items.Count>1) {
									var line1 = "正在拖拽";
									var line2 = items.Count+" 首曲目";
								} else {
									var line1 = track_info[1];
									var line2 = track_info[0];
								}
							}
							var options = {
								show_text : false,
								use_album_art : false,
								use_theming : false,
								custom_image : createDragText(line1, line2, 220),
							}
							var effect = fb.DoDragDrop(window.ID, items, g_drop_effect.copy | g_drop_effect.move | g_drop_effect.link, options);
							items = undefined;
							pman.on_mouse("leave", 0, 0);
						} else if((!properties.DropInplaylist && (Math.abs(x - this.drag_clicked_x) > 5 || Math.abs(y - this.drag_clicked_y) > 5)) || (Math.abs(y - this.drag_clicked_y) > 15 && !this.drag_moving)){
							if(!this.drag_tracks && this.dragSource_track.type!=99 && (brw.move_sel_items = brw.move_sel_items || plman.GetPlaylistSelectedItems(g_active_playlist)).Count>0) {
								this.drag_tracks = true;
								g_tooltip.Deactivate();
								on_drag_over(null, x, y, null);
								var items = brw.move_sel_items;

								if(this.activeRow>-1 && (this.rows[this.activeRow].type==2 || this.rows[this.activeRow].type==1)){
									album_info=this.rows[this.activeRow].groupkeysplit;
									if(items.Count>1) {
										var line1 = "正在拖拽";
										var line2 = items.Count+" 首曲目";
									} else {
										var line1 = album_info[0];
										var line2 = album_info[1];
									}
								} else if(this.activeRow>-1 && this.rows[this.activeRow].type==0){
									track_info=this.groups[this.rows[this.activeRow].albumId].tracks[this.rows[this.activeRow].albumTrackId];
									if(items.Count>1) {
										var line1 = "正在拖拽";
										var line2 = items.Count+" 首曲目";
									} else {
										var line1 = track_info[1];
										var line2 = track_info[0];
									}
								}
								var options = {
									show_text : false,
									use_album_art : false,
									use_theming : false,
									custom_image : createDragText(line1, line2, 220),
								}
								var effect = fb.DoDragDrop(window.ID, items, g_drop_effect.copy | g_drop_effect.move | g_drop_effect.link, options);
								on_mouse_lbtn_up(x, y);
								items = undefined;
								this.drag_tracks = false;
								this.drag_clicked = false;
								this.drag_clicked_x = -1;
								this.drag_clicked_y = -1;
								on_drag_leave();
								return;
							}
						}
                    };
                };
                if(this.drag_moving && !timers.hidePlaylistManager && !timers.showPlaylistManager && properties.DropInplaylist) {
                    pman.on_mouse("move", x, y);
                };
                if(this.ishover_rating && !this.drag_tracks) {
                    if(!this.cursorHand) {
						g_cursor.setCursor(IDC_HAND,'rating');
						this.cursorHand = true;
					}
					var hover_rating_old = this.rows[this.activeRow].hover_rating;
					this.hoverRatingRow = this.activeRow;
					this.rows[this.activeRow].hover_rating = ratingStarFromX(x, rating_x, this.rows[this.activeRow].rating_length);
					if(hover_rating_old != this.rows[this.activeRow].hover_rating) this.repaint();
                } else if(!this.drag_tracks){
                    if(this.cursorHand) {
						g_cursor.setCursor(IDC_ARROW,1);
						this.cursorHand = false;
						try{
							if(this.hoverRatingRow>-1){
								this.rows[this.hoverRatingRow].hover_rating = -1;
								this.hoverRatingRow = -1;
								this.repaint();
							}
						} catch (e) {   }
					}
                    if(cScrollBar.enabled && cScrollBar.visible) {
                        this.scrollbar && this.scrollbar.on_mouse(event, x, y);
                    };
                };
				ToolTip_mouse_x = x;
				ToolTip_mouse_y = y;

				if(this.ishover && this.activeRowTooltip > -1 && !cTouch.timer && (this.rows[this.activeRowTooltip].type==2 || this.rows[this.activeRowTooltip].type==1 || this.rows[this.activeRowTooltip].type==0) && properties.showToolTip && !this.drag_moving) {
					if (!timers.showToolTip && !this.ishover_rating && g_tooltip.activeZone!=this.activeRowTooltip) {
						if(g_tooltip.activeZone!='') g_tooltip.Deactivate();
						if(this.rows[this.activeRowTooltip].tooltip && !(this.scrollbar.cursorDrag || this.scrollbar.cursorHover)){
							if(this.rows[this.activeRowTooltip].type==2 || this.rows[this.activeRowTooltip].type==1){
								album_info=this.rows[this.activeRowTooltip].groupkeysplit;
								new_tooltip_text=album_info[0]+"\n"+album_info[1];
							} else if(this.rows[this.activeRowTooltip].type==0){
								track_info=this.groups[this.rows[this.activeRowTooltip].albumId].tracks[this.rows[this.activeRowTooltip].albumTrackId];
								var add_fields = this.getAdditionalFields(this.rows[this.activeRowTooltip].infos);
								if(properties.doubleRowText) new_tooltip_text=track_info[1]+"\n"+track_info[0]+add_fields;
								else  new_tooltip_text=track_info[1]+" - "+track_info[0]+add_fields;
							}
							g_tooltip.ActivateDelay(new_tooltip_text, x+10, y+20, globalProperties.tooltip_button_delay, 1200, false, this.activeRowTooltip);
						} else if((g_tooltip.activeZone!=this.activeRowTooltip) || this.ishover_rating || this.scrollbar.cursorDrag || this.scrollbar.cursorHover){
							g_tooltip.Deactivate();
						}
					} else if((g_tooltip.activeZone!=this.activeRowTooltip) || this.ishover_rating || this.scrollbar.cursorDrag || this.scrollbar.cursorHover){
						g_tooltip.Deactivate();
					}
				} else if((g_tooltip.activeZone!=this.activeRowTooltip && g_tooltip.activeZone!='' && !isNaN(g_tooltip.activeZone)) || this.ishover_rating || this.scrollbar.cursorDrag || this.scrollbar.cursorHover){
						g_tooltip.Deactivate();
				}
                break;
            case "right":
                this.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                if(this.ishover && this.activeRow > -1 && !cTouch.timer) {
                    var rowType = this.rows[this.activeRow].type;
                    switch(true) {
                        case (rowType > 0 && rowType < 99):
                            var playlistTrackId = this.rows[this.activeRow].playlistTrackId;
                                plman.ClearPlaylistSelection(g_active_playlist);
                                this.selectAlbumTracks(this.rows[this.activeRow].albumId, this.rows[this.activeRow].type);
                                plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
								focus_changes.collapse = true;
                                this.SHIFT_start_id = null;
                            if(!utils.IsKeyPressed(VK_SHIFT)) {
                                this.context_menu(x, y, this.track_index, this.row_index);
                            };
                            break;
                        case (rowType == 0):
                            var playlistTrackId = this.rows[this.activeRow].playlistTrackId;
                            if(!plman.IsPlaylistItemSelected(g_active_playlist, playlistTrackId)) {
                                plman.ClearPlaylistSelection(g_active_playlist);
                                plman.SetPlaylistSelectionSingle(g_active_playlist, playlistTrackId, true);
                                plman.SetPlaylistFocusItem(g_active_playlist, playlistTrackId);
								focus_changes.collapse = true;
                            };
                            if(!utils.IsKeyPressed(VK_SHIFT)) {
                                this.context_menu(x, y, playlistTrackId, this.activeRow);
                            };
                            break;
                        case (rowType == 99):
							this.context_menu(x, y,false,false);
                            break;
                    };
                    this.repaint();
                } else {
                    (cScrollBar.enabled && cScrollBar.visible) && brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                    !g_filterbox.inputbox.hover && this.context_menu(x, y,false,false);
                }
                break;
            case "wheel":
				g_tooltip.Deactivate();
                break;
            case "leave":
                (cScrollBar.enabled && cScrollBar.visible) && this.scrollbar && this.scrollbar.on_mouse(event, 0, 0);
				properties.showToolTip && g_tooltip.Deactivate();
				this.on_mouse("move", -1, -1);
                break;
            case "drag_over":
                g_dragndrop_bottom = false;
                if(this.groups.length > 0) {
                    var fin = this.rows.length;
                    for(var i = 0; i < fin; i++) {
                        this.dragndrop_check(x, y, i);
                    };
                    var rowId = fin - 1;
                    var item_height_row = (this.rows[rowId].type == 0 ? 1 : (((this.groups[this.rows[rowId].albumId] && this.groups[this.rows[rowId].albumId].headerTotalRows) || properties.groupHeaderRowsNumber) + 1));
                    var limit = this.rows[rowId].y + this.rowHeightAt(rowId);
					if(y<this.y+this.PaddingTop) {
						rowId=0
                        g_dragndrop_trackId = this.rows[rowId].playlistTrackId;
                        g_dragndrop_rowId = rowId;
					}
                    else if(y > limit || g_dragndrop_trackId==-1) {
                        g_dragndrop_bottom = true;
                        g_dragndrop_trackId = this.rows[rowId].playlistTrackId;
                    }

                } else {
                    g_dragndrop_bottom = true;
                    g_dragndrop_trackId = 0;
                    g_dragndrop_rowId = 0;
                };
                break;
        };
    };

	this.resetTimer = function(){
		if(this.g_time) {
			window.ClearInterval(this.g_time);
			this.g_time = false;
		};
	}
	this.startTimer = function(){
		this.resetTimer();
		this.setDisplayedPlaylistProperties(false);
		try{
			this.timerStartTime = Date.now();
		}catch (e) {   }
		brw.timerCounter = 0;
		this.g_time = setInterval(function() {
			brw.timerCounter++;
			try{
				if(Math.abs(brw.timerStartTime+brw.timerCounter*globalProperties.refreshRate-Date.now())>500){
					brw.startTimer();
				}
			}catch (e) {   }
			brw.timerScript();
		}, globalProperties.refreshRate);
	}
    this.timerScript = function() {
        if(!g_first_populate_done) {
            brw.populate(true,2);
			if(properties.DropInplaylist) pman.populate(exclude_active = false, reset_scroll = true);
        }
        if(!window.IsVisible) {
            window_visible = false;
            return;
        };

        var repaint_1 = false;

        if(!window_visible){
            window_visible = true;
        };

        if(cNowPlaying.flashEnable) {
            cNowPlaying.flashescounter++;
            if(cNowPlaying.flashescounter%5 == 0 && cNowPlaying.flashescounter <= cNowPlaying.flashescountermax && cNowPlaying.flashescounter>0) {
                cNowPlaying.flash = !cNowPlaying.flash;
            }
            if(cNowPlaying.flashescounter > cNowPlaying.flashescountermax) {
                cNowPlaying.flashEnable = false;
            }
            repaint_1 = true;
        }

        if(update_size) {
			on_size();
			repaint_1 = true;
		}

		if(brw.showNowPlaying_trigger && g_first_populate_done) {
			brw.dontFlashNowPlaying = true;
			brw.showNowPlaying();
			brw.showNowPlaying_trigger = false;
		}
        if(g_cursor.y > brw.y && g_cursor.y < brw.y + brw.h) {
            brw.activeRow = brw.rowAtY(g_cursor.y + sgListVisibleScroll() - brw.y);
            if(brw.activeRow >= brw.rows.length) brw.activeRow = -1;
        } else {
            brw.activeRow = -1;
        };

        if(repaint_main1 == repaint_main2){
            repaint_main2 = !repaint_main1;
            repaint_1 = true;
        };

		if(cScrollBar.visible) {
			scroll = check_scroll(scroll);
			var rh_snap = rowHeightForSnap();
			var scroll_tgt = snapScrollToRow(scroll, rh_snap);
			if(scroll_ != scroll_tgt){
				scroll_ = stepScrollToRow(scroll_, scroll_tgt, rh_snap, properties.scrollSmoothness);
				repaint_1 = true;
				isScrolling = (scroll_ != scroll_tgt);
				if(scroll_prev != scroll) brw.scrollbar.updateScrollbar();
			} else {
				if(scroll_< 1) scroll_ = 0;
				if(isScrolling) {
					isScrolling = false;
					repaint_1 = true;
				};
			};
		} else scroll = scroll_ = 0;
		if(brw.group_unrequested_loading) {
			brw.group_unrequested_loading=false;
			repaint_1 = true;
		}

		if(repaint_cover1 == repaint_cover2){
			repaint_cover2 = !repaint_cover1;
			repaint_1 = true;
		};

		if(repaint_1){
			if(isScrolling && brw.rows.length > 0) brw.gettags(false);
			repaintforced = true;
			repaint_main = true;
			window.Repaint();
		};

		scroll_prev = scroll;
    }

	this.setGroupHeaderRowsNumber = (step) => {
        var zoomStep = 1;
        var previous = properties.groupHeaderRowsNumber;
        if(!timers.mouseWheel) {
            if(step > 0) {
                properties.groupHeaderRowsNumber += zoomStep;
                if(properties.groupHeaderRowsNumber > 5) properties.groupHeaderRowsNumber = 5;
            } else {
                properties.groupHeaderRowsNumber -= zoomStep;
                if(properties.groupHeaderRowsNumber < 2) properties.groupHeaderRowsNumber = 2;
            };
            if(previous != properties.groupHeaderRowsNumber) {
                timers.mouseWheel = setTimeout(() => {
					properties.doubleRowText
                        ? setOneProperty("groupHeaderRowsNumberDouble", properties.groupHeaderRowsNumber)
					    : setOneProperty("groupHeaderRowsNumberSimple", properties.groupHeaderRowsNumber);
					setOneProperty("groupHeaderRowsNumber", properties.groupHeaderRowsNumber);

                    get_font();
					g_var_cache.resetAll();
                    get_metrics();
                    get_images();

                    brw.refreshThumbnails();

                    brw.repaint();
                    timers.mouseWheel && clearTimeout(timers.mouseWheel);
                    timers.mouseWheel = false;
                }, 100);
            };
        };
	};

	this.setRowHeight = (step) => {
        var zoomStep = 1;
        var previous = properties.defaultRowHeight;
		step = step*-1;
        if(!timers.mouseWheel) {
            if(step <= 0) {
                properties.defaultRowHeight += zoomStep;
                if(properties.defaultRowHeight > 70) properties.defaultRowHeight = 70;
            } else {
                properties.defaultRowHeight -= zoomStep;
                if(properties.defaultRowHeight < 10) properties.defaultRowHeight = 10;
            }
            if(previous != properties.defaultRowHeight) {
                timers.mouseWheel = setTimeout(function() {
					setOneProperty("defaultRowHeight",properties.defaultRowHeight);
                    get_font();
					g_var_cache.resetAll();
                    get_metrics();
                    get_images();

                    brw.refreshThumbnails();
                    brw.repaint();
                    timers.mouseWheel && clearTimeout(timers.mouseWheel);
                    timers.mouseWheel = false;
                }, 100);
            }
        }
	};

	this.refreshThumbnails = () => {
        this.groups.forEach((group) => {
            group.tid = -1;
            group.load_requested = 0;
            group.cover_formated = false;
            group.mask_applied = false;
            group.save_requested = false;
            group.cover_img = null;
            group.cover_type = null;
        });
        if (this.rows && this.rows.length) {
            this.rows.forEach((row) => {
                if (!row) return;
                row.lx_cover_file = '';
                row.lx_cover_img = null;
                row.lx_cover_loading = false;
                row.lx_cover_failed = '';
                row.lx_fmt_src = null;
                row.lx_fmt_img = null;
            });
        }
	};

	this.freeMemory = () => {
		this.refreshThumbnails();
	}	

	this.convertTagsToSimplified = function() {
		var items = this.metadblist_selection;
		if (!items || items.Count < 1) return;
		if (typeof utils.MapString !== 'function') {
			fb.ShowPopupMessage("当前面板不支持 utils.MapString，无法转换。", "标签繁转简");
			return;
		}
		var fields = ["TITLE", "ARTIST", "ALBUM", "GENRE"];
		var arr = [];
		var total = 0;
		var failed = 0;
		for (var i = 0; i < items.Count; i++) {
			var obj = {};
			try {
				var info = items[i].GetFileInfo();
				for (var j = 0; j < info.MetaCount; j++) {
					var mname = info.MetaName(j);
					if (fields.indexOf(mname.toUpperCase()) == -1) continue;
					var vcount = info.MetaValueCount(j);
					var vals = [];
					var diff = false;
					for (var k = 0; k < vcount; k++) {
						var oldv = info.MetaValue(j, k);
						var newv = utils.MapString(oldv, 0x0804, 0x02000000);
						if (newv !== oldv) diff = true;
						vals.push(newv);
					}
					if (diff) {
						obj[mname.toUpperCase()] = (vcount == 1) ? vals[0] : vals;
						total++;
					}
				}
			} catch (e) { failed++; }
			arr.push(obj);
		}
		if (total == 0) {
			fb.ShowPopupMessage("所选曲目没有需要转换的标签。", "标签繁转简");
			return;
		}
		try {
			items.UpdateFileInfoFromJSON(JSON.stringify(arr));
			fb.ShowPopupMessage("已转换 " + total + " 个标签（标题/艺人/专辑/流派）。\n\n转换按字逐个映射，个别字（如 发/髮、里/裡）以及人名地名建议人工核对。", "标签繁转简");
		} catch (e) {
			fb.ShowPopupMessage("写入标签失败：" + e, "标签繁转简");
		}
		this.repaint();
	};

	this.context_menu = function(x, y, id, row_id, context_items) {
		this.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
		var context_items = typeof context_items !== 'undefined' ? context_items : this.metadblist_selection;
		var _menu = window.CreatePopupMenu();
		var Context = fb.CreateContextMenuManager();
		var _child01 = window.CreatePopupMenu();
		let albumIndex = 0;

		if(properties.showSettingsMenu) {
			_menu.AppendMenuItem(MF_STRING, 1, "设置...");
		}

		if(!plman.IsAutoPlaylist(plman.ActivePlaylist)){
			var SortMenu = window.CreatePopupMenu();
			SortMenu.AppendTo(_menu, MF_STRING, "排序方式");

			SortMenu.AppendMenuItem(MF_STRING, 1036, "艺术家 / 专辑 / 音轨号");
			SortMenu.AppendMenuItem(MF_STRING, 1037, "专辑 / 音轨号");
			SortMenu.AppendMenuItem(MF_STRING, 1043, "音轨号");
			SortMenu.AppendMenuItem(MF_STRING, 1044, "文件路径");
			SortMenu.AppendMenuItem(MF_STRING, 1045, "标题");
			SortMenu.AppendMenuItem(MF_STRING, 1040, "日期");
			SortMenu.AppendMenuItem(MF_STRING, 1041, "从短到长");
			SortMenu.AppendMenuItem(MF_STRING, 1042, "从长到短");
			SortMenu.AppendMenuItem(MF_STRING, 1046, "评级");			
			SortMenu.AppendMenuItem(MF_STRING, 1047, "自定义标题格式...");			
			SortMenu.AppendMenuItem(MF_STRING, 1039, "随机排列");
		}

		var quickSearchMenu = window.CreatePopupMenu();
		quickSearchMenu.AppendMenuItem(MF_STRING, 1029,"相同标题");
		quickSearchMenu.AppendMenuItem(MF_STRING, 1030,"相同艺术家");
		quickSearchMenu.AppendMenuItem(MF_STRING, 1031,"相同专辑");
		quickSearchMenu.AppendMenuItem(MF_STRING, 1032,"相同流派");
		quickSearchMenu.AppendMenuItem(MF_STRING, 1033,"相同日期");
		quickSearchMenu.AppendTo(_menu, MF_STRING, "快速搜索...");

		if(this.metadblist_selection.Count > 0) {
			_menu.AppendMenuItem(MF_STRING, 1050, "标签繁转简（日语谨慎操作）");
		}

		if(brw.activeRow > -1 && !properties.showGroupHeaders && properties.doubleRowShowCover && properties.doubleRowText) {
			_menu.AppendMenuItem(MF_STRING, 1010, "刷新此图片");
		} else if(brw.activeRow > -1 && this.rows[this.activeRow].type > 0 && this.rows[this.activeRow].type < 99){
			_menu.AppendMenuItem(MF_STRING, 1010, "刷新此图片");
		}

		if(id !== false){

			_child01.AppendTo(_menu, MF_STRING, "发送到...");
			_child01.AppendMenuItem(MF_STRING, 2000, "新播放列表...");
			let pl_count = plman.PlaylistCount;
			if (pl_count > 1) {
				_child01.AppendMenuItem(MF_SEPARATOR, 0, "");
			}

			for (var i=0; i < pl_count; i++) {
				if(i != this.playlist && !plman.IsAutoPlaylist(i)) {
					_child01.AppendMenuItem(MF_STRING, 2001 + i, plman.GetPlaylistName(i));
				};
			}

			brw.activeRow > -1 && (albumIndex = this.rows[this.activeRow].albumId);

			Context.InitContext(context_items);
			Context.BuildMenu(_menu, 2, -1);
		}

		var ret = _menu.TrackPopupMenu(x, y);
		if(ret > 1 && ret < 800) {
			Context.ExecuteByID(ret - 2);
		} else {
			switch (ret) {
                case 1:
                    this.settings_context_menu(x, y);
                    break;
                case 1010:
                    delete_file_cache(this.groups[albumIndex].metadb, albumIndex);
                    this.groups[albumIndex].tid = -1;
                    this.groups[albumIndex].load_requested = 0;
                    this.groups[albumIndex].cover_formated = false;
                    this.groups[albumIndex].mask_applied = false;
                    this.groups[albumIndex].save_requested = false;
                    g_image_cache.resetMetadb(this.groups[albumIndex].metadb);
                    this.groups[albumIndex].cover_img = null;
                    this.groups[albumIndex].cover_type = null;
                    this.repaint();
                    fw_notify("RefreshImageCover",this.groups[albumIndex].metadb)
                    break;
                case 1011:
                    fw_notify("JSSmoothPlaylist->JSSmoothBrowser:show_item", this.metadblist_selection[0]);
                    break;
                case 1020:
                    removeItems(this.metadblist_selection,g_active_playlist);
                    break;
                case 1050:
                    this.convertTagsToSimplified();
                    break;
                case 1029:
                    quickSearch(this.metadblist_selection[0],"title");
                    break;
                case 1030:
                    quickSearch(this.metadblist_selection[0],"artist");
                    break;
                case 1031:
                    quickSearch(this.metadblist_selection[0],"album");
                    break;
                case 1032:
                    quickSearch(this.metadblist_selection[0],"genre");
                    break;
                case 1033:
                    quickSearch(this.metadblist_selection[0],"date");
                    break;
                case 1034:
                    selected_array=Array();
                    for(var i = 0; i <= plman.PlaylistItemCount(g_active_playlist);i++) {
                        selected_array.push(i);
                    };
                    plman.SetPlaylistSelection(g_active_playlist,selected_array,true)
                    break;
                case 1035:
                    removeItems(false,g_active_playlist);
                    break;
                case 1036:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_album_artist);
                    this.scroll = this.offset = 0;
                    break;
                case 1037:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_album);
                    this.scroll = this.offset = 0;
                    break;
                case 1038:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_tracknumber);
                    this.scroll = this.offset = 0;
                    break;
                case 1039:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormat(g_active_playlist,"");
                    this.scroll = this.offset = 0;
                    break;
                case 1040:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_date);
                    this.scroll = this.offset = 0;
                    break;
                case 1041:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_time,1);
                    this.scroll = this.offset = 0;
                    break;
                case 1042:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_time,-1);
                    this.scroll = this.offset = 0;
                    break;
                case 1043:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_tracknumber,1);
                    this.scroll = this.offset = 0;
                    break;
                case 1044:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_path,1);
                    this.scroll = this.offset = 0;
                    break;
                case 1045:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_title,1);
                    this.scroll = this.offset = 0;
                    break;
                case 1046:
                    this.dont_scroll_to_focus = true;
                    plman.SortByFormatV2(g_active_playlist,sort_by_rating,1);
                    this.scroll = this.offset = 0;
                    break;
				case 1047:
					try {
						new_TFsorting = utils.InputBox(window.ID, "请输入标题格式化脚本。\n此处可使用完整的 foobar2000 标题格式化语法。\n\n有关 foobar 标题格式化的信息，请参阅 http://tinyurl.com/lwhay6f", "自定义排序顺序", properties.TFsorting, true);
						if (!(new_TFsorting == "" || typeof new_TFsorting == 'undefined')) {
							properties.TFsorting = new_TFsorting;
							window.SetProperty("主面板·播放列表排序格式", properties.TFsorting);
							fw_notify("playlist_titleformat", properties.TFsorting);
							plman.SortByFormat(plman.ActivePlaylist, properties.TFsorting);
						}
					}
					catch (e) {   }
					break;					
                case 2000:
                    runMainMenuCommand("File/New playlist");
                    plman.InsertPlaylistItems(plman.PlaylistCount-1, 0, this.metadblist_selection, false);
                    break;
                default:
                    let insert_index = plman.PlaylistItemCount(ret - 2001);
                    plman.InsertPlaylistItems((ret-2001), insert_index, this.metadblist_selection, false);
                    break;
			};
		};
		_child01 = undefined;
		_child02 = undefined;
		_menu = undefined;
		if (typeof SortMenu != "undefined") SortMenu = undefined;
		if (typeof quickSearchMenu != "undefined") quickSearchMenu = undefined;
        g_rbtn_click = false;
		return true;
	};

    this.settings_context_menu = function(x, y) {
            var _menu = window.CreatePopupMenu();
            var _menu1 = window.CreatePopupMenu();
            var _menu3 = window.CreatePopupMenu();
			var _menuRating = window.CreatePopupMenu();
			var _rowHeight = window.CreatePopupMenu();
			var _rowStyle = window.CreatePopupMenu();

            var idx;

			var lockOnMenu = window.CreatePopupMenu();
			lockOnMenu.AppendTo(_menu, MF_STRING, "显示的播放列表");
			lockOnMenu.AppendMenuItem(MF_STRING, 3300, "正在播放的播放列表");
			lockOnMenu.AppendMenuItem(MF_STRING, 3299, "当前播放列表");
			lockOnMenu.AppendMenuItem(MF_STRING, 3298, "自动切换回正在播放或当前播放列表");
			lockOnMenu.CheckMenuItem(3298, properties.enableAutoSwitchPlaylistMode);
			lockOnMenu.AppendMenuItem(MF_STRING, 3297, "正在播放的播放列表：未播放时显示当前播放列表");
			lockOnMenu.CheckMenuItem(3297, properties.displayActiveOnPlaybackStopped);

			var pl_count = plman.PlaylistCount;

			if (pl_count > 1) {
				lockOnMenu.AppendMenuItem(MF_SEPARATOR, 0, "");
			}

			for (var i=0; i < pl_count; i++) {
				if(i != this.playlist) {
					playlist_name = plman.GetPlaylistName(i);
					lockOnMenu.AppendMenuItem(MF_STRING, 3301 + i, plman.GetPlaylistName(i));
				};
			}

            playlist_idx = properties.lockOnPlaylistNamed !== ''
                ? check_playlist(properties.lockOnPlaylistNamed)
                : -1;

			if (playlist_idx > -1) {
				lockOnMenu.CheckMenuItem(3301 + playlist_idx, true);
			} else {
				lockOnMenu.CheckMenuItem(3299, !properties.lockOnNowPlaying);
				lockOnMenu.CheckMenuItem(3300, properties.lockOnNowPlaying);
			}

            _menu.AppendMenuItem(MF_STRING, 899, "跟随正在播放");
			_menu.CheckMenuItem(899, properties.FollowNowPlaying);
            _menu.AppendMenuItem(((fb.IsPlaying && !(!properties.enableAutoSwitchPlaylistMode && properties.lockOnPlaylistNamed!="")) ? MF_STRING : MF_GRAYED | MF_DISABLED), 900, "显示正在播放");
            _menu.AppendMenuItem(MF_STRING, 901, "启用拖放到播放列表");
			_menu.CheckMenuItem(901, properties.DropInplaylist);
            _menu.AppendMenuItem(MF_STRING, 112, "圆形封面");
            _menu.CheckMenuItem(112, properties.circleMode);
			_rowHeight.AppendMenuItem(MF_STRING, 1001, "增大");
			_rowHeight.AppendMenuItem(MF_STRING, 1000, "减小");
			_rowHeight.AppendMenuItem(MF_DISABLED, 0, "提示：按住 SHIFT 并使用");
			_rowHeight.AppendMenuItem(MF_DISABLED, 0, "鼠标滚轮在面板上滚动！");
			_rowHeight.AppendTo(_menu,MF_STRING, "行高");

			_rowStyle.AppendMenuItem(MF_STRING, 911, "单行");
			_rowStyle.AppendMenuItem(MF_STRING, 912, "双行");
			_rowStyle.AppendMenuItem(MF_STRING, 913, "双行带封面");
			_rowStyle.AppendMenuItem(MF_STRING, 917, "自动");
			_rowStyle.AppendMenuItem(MF_GRAYED | MF_DISABLED, 918, "流媒体单曲双行带封面，");
			_rowStyle.AppendMenuItem(MF_GRAYED | MF_DISABLED, 920, "流媒体专辑时单行分组。");
			var sgRowStyleCurrent = (!properties.doubleRowText) ? 911 : (!properties.doubleRowShowCover) ? 912 : 913;
			_rowStyle.CheckMenuRadioItem(911, 913, sgRowStyleCurrent);
			_rowStyle.CheckMenuItem(917, !!properties.autoRowStyle);
			_rowStyle.AppendTo(_menu,MF_STRING, "行样式");

            _menu3.AppendMenuItem(MF_STRING, 300, "启用");
            _menu3.CheckMenuItem(300, properties.showGroupHeaders);

            var _groupMode = window.CreatePopupMenu();
            for (var gm = 0; gm < GROUP_TEMPLATES.length; gm++) {
                _groupMode.AppendMenuItem((properties.showGroupHeaders ? MF_STRING : MF_GRAYED | MF_DISABLED), 340 + gm, GROUP_TEMPLATES[gm].label);
            }
            _groupMode.CheckMenuRadioItem(340, 340 + GROUP_TEMPLATES.length - 1, 340 + (properties.groupTemplateIndex || 0));
            _groupMode.AppendTo(_menu3, (properties.showGroupHeaders ? MF_STRING : MF_GRAYED | MF_DISABLED), "分组方式");

            _menu3.AppendMenuItem((properties.showGroupHeaders ? MF_STRING : MF_GRAYED | MF_DISABLED), 310, "自动折叠");
            _menu3.CheckMenuItem(310, properties.autocollapse);
            _menu3.AppendMenuItem((properties.showGroupHeaders && !properties.autocollapse ? MF_STRING : MF_GRAYED | MF_DISABLED), 320, "全部折叠");
            _menu3.AppendMenuItem((properties.showGroupHeaders && !properties.autocollapse ? MF_STRING : MF_GRAYED | MF_DISABLED), 330, "全部展开");

            _menu3.AppendTo(_menu,MF_STRING, "分组标题");

            _menu.AppendMenuItem(MF_STRING, 910, "搜索栏");
            _menu.CheckMenuItem(910, properties.showHeaderBar);

			var _menu_title = window.CreatePopupMenu();
            _menu_title.AppendMenuItem(MF_STRING, 905, "长曲目悬停提示");
			_menu_title.CheckMenuItem(905, properties.showToolTip);
            _menu_title.AppendMenuItem(MF_STRING, 906, "显示播放次数");
			_menu_title.CheckMenuItem(906, properties.showPlaycount);
            _menu_title.AppendMenuItem(MF_STRING, 908, "显示编码");
			_menu_title.CheckMenuItem(908, properties.showCodec);
            _menu_title.AppendMenuItem(MF_STRING, 907, "显示比特率");
			_menu_title.CheckMenuItem(907, properties.showBitrate);
            _menu_title.AppendMenuItem((!properties.doubleRowText ? (!properties.showGroupHeaders ? MF_GRAYED | MF_DISABLED : MF_STRING) : MF_GRAYED | MF_DISABLED), 111, "始终显示艺术家");
            _menu_title.CheckMenuItem(111, properties.showArtistAlways);
			_menu_title.AppendTo(_menu,MF_STRING, "曲目信息");

			_menu.AppendMenuItem(MF_STRING, 919, "交替行背景");
			_menu.CheckMenuItem(919, properties.drawAlternateBG);

			_menu1.AppendMenuItem(MF_STRING, 914, "没有进度条");
			_menu1.AppendMenuItem(MF_STRING, 916, "白色进度条");
			_menu1.AppendMenuItem(MF_STRING, 915, "封面进度条");
			_menu1.CheckMenuRadioItem(914, 916, (!properties.drawProgressBar) ? 914 : (properties.AlbumArtProgressbar) ? 915 : 916);
            _menu1.AppendTo(_menu,MF_STRING, "进度条");

			_menuRating.AppendMenuItem(MF_STRING, 113, "为每首曲目显示评级");
			_menuRating.AppendMenuItem(MF_STRING, 114, "为选中曲目显示评级");
			_menuRating.AppendMenuItem(MF_STRING, 117, "为已评级曲目显示评级");
			_menuRating.AppendMenuItem(MF_STRING, 115, "为选中和已评级曲目显示评级");
			_menuRating.AppendMenuItem(MF_STRING, 116, "不显示评级");
			_menuRating.CheckMenuRadioItem(113, 117, (properties.showRating && !properties.showRatingSelected && !properties.showRatingRated) ? 113 : (properties.showRating && properties.showRatingSelected && !properties.showRatingRated) ? 114 : (properties.showRating && properties.showRatingRated && properties.showRatingSelected) ? 115 : (properties.showRating && properties.showRatingRated) ? 117 : 116);
			_menuRating.AppendTo(_menu,MF_STRING, "评级显示");

			if (layout_state === 0){
				var _panelWidth = window.CreatePopupMenu();
				_panelWidth.AppendMenuItem(MF_STRING, 2030, "增加宽度");
				_panelWidth.AppendMenuItem(MF_STRING, 2031, "减小宽度");
				_panelWidth.AppendMenuItem(MF_STRING, 2033, "自定义宽度...");
				_panelWidth.AppendMenuItem(MF_STRING, 2032, "重置");
				_panelWidth.AppendTo(_menu,MF_STRING, "面板宽度");
			}

			if (layout_state === 0 && main_panel_state === 1) {
				_menu.AppendMenuItem(MF_STRING, 993, "隐藏此播放列表");
			}

            idx = _menu.TrackPopupMenu(x,y);

            if (idx > 3300) {
                setOneProperty("lockOnNowPlaying",false);
                setOneProperty("lockOnPlaylistNamed",plman.GetPlaylistName(idx-3301));
                brw.populate(true,4);
            } else {
                switch(idx) {
                    case 111:
                        setOneProperty("showArtistAlways",!properties.showArtistAlways);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 112:
                        setOneProperty("circleMode",!properties.circleMode);
                        brw.refreshThumbnails();
                        brw.repaint();
                        break;
                    case 113:
                        setOneProperty("showRating",true);
                        setOneProperty("showRatingSelected",false);
                        setOneProperty("showRatingRated",false);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 114:
                        setOneProperty("showRating",true);
                        setOneProperty("showRatingSelected",true);
                        setOneProperty("showRatingRated",false);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 115:
                        setOneProperty("showRating",true);
                        setOneProperty("showRatingSelected",true);
                        setOneProperty("showRatingRated",true);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 116:
                        setOneProperty("showRating",false);
                        setOneProperty("showRatingSelected",false);
                        setOneProperty("showRatingRated",false);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 117:
                        setOneProperty("showRating",true);
                        setOneProperty("showRatingSelected",false);
                        setOneProperty("showRatingRated",true);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 118:
                        setOneProperty("showMood",!properties.showMood);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 300:
                        sgToggleGroupHeaders();
                        break;
                    case 340: case 341: case 342: case 343: case 344:
                        sgSetGroupTemplate(idx - 340, 5);
                        break;
                    case 301:
                        if(properties.groupHeaderRowsNumberSimple!=2 || properties.groupHeaderRowsNumberDouble!=1) {
                            setOneProperty("groupHeaderRowsNumber",2);
                            setOneProperty("groupHeaderRowsNumberSimple",properties.groupHeaderRowsNumber);
                            setOneProperty("groupHeaderRowsNumberDouble",1);
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 302:
                        if(properties.groupHeaderRowsNumberSimple!=3 || properties.groupHeaderRowsNumberDouble!=2) {
                            setOneProperty("groupHeaderRowsNumber",3);
                            setOneProperty("groupHeaderRowsNumberSimple",properties.groupHeaderRowsNumber);
                            setOneProperty("groupHeaderRowsNumberDouble",2);
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 303:
                        if(properties.groupHeaderRowsNumberSimple!=4 || properties.groupHeaderRowsNumberDouble!=2) {
                            setOneProperty("groupHeaderRowsNumber",4);
                            setOneProperty("groupHeaderRowsNumberSimple",properties.groupHeaderRowsNumber);
                            setOneProperty("groupHeaderRowsNumberDouble",2);
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 310:
                        setOneProperty("autocollapse",!properties.autocollapse);
                        brw.populate(false,4, false);
                        brw.showFocusedItem();
                        break;
                    case 320:
                        brw.collapseAll(true);
                        brw.showFocusedItem();
                        break;
                    case 330:
                        brw.collapseAll(false);
                        brw.showFocusedItem();
                        break;
                    case 899:
                        setOneProperty("FollowNowPlaying",!properties.FollowNowPlaying);
                        if(properties.FollowNowPlaying) brw.showNowPlaying(true, true);
                        break;
                    case 900:
                        brw.showNowPlaying(true, true);
                        break;
                    case 901:
                        setOneProperty("DropInplaylist",!properties.DropInplaylist);
                        pman.populate(exclude_active = false, reset_scroll = true);
                        get_metrics();
                        brw.repaint();
                        break;
                    case 902:
                        enableDiskCacheGlobally()
                        brw.repaint();
                        break;
                    case 903:
                        enableCoversAtStartupGlobally()
                        break;
                    case 919:
                        setOneProperty("drawAlternateBG", !properties.drawAlternateBG);
                        brw.repaint();
                        break;
                    case 905:
                        setOneProperty("showToolTip",!properties.showToolTip);
                        brw.repaint();
                        break;
                    case 906:
                        setOneProperty("showPlaycount",!properties.showPlaycount);
                        g_var_cache.resetAll();
                        brw.repaint();
                        break;
                    case 907:
                        setOneProperty("showBitrate",!properties.showBitrate);
                        g_var_cache.resetAll();
                        brw.repaint();
                        break;
                    case 908:
                        setOneProperty("showCodec",!properties.showCodec);
                        g_var_cache.resetAll();
                        brw.repaint();
                        break;
                    case 910:
                        if(getTrackInfosState() && window.Name!="BottomPlaylist" && layout_state.isEqual(0)) setOneProperty("showHeaderBarTrackInfosOn",!properties.showHeaderBarTrackInfosOn);
                        else setOneProperty("showHeaderBarTrackInfosOff",!properties.showHeaderBarTrackInfosOff);
                        setShowHeaderBar();
                        get_metrics();
                        brw.repaint();
                        break;
                    case 911:
                        if (properties.autoRowStyle) setOneProperty("autoRowStyle", false);
                        if(properties.doubleRowText) {
                            setOneProperty("doubleRowText",false);
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 912:
                        if (properties.autoRowStyle) setOneProperty("autoRowStyle", false);
                        if(!properties.doubleRowText || (properties.doubleRowText && properties.doubleRowShowCover)) {
                            setOneProperty("doubleRowText",true);
                            setOneProperty("doubleRowShowCover",false);
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 913:
                        if (properties.autoRowStyle) setOneProperty("autoRowStyle", false);
                        if(!properties.doubleRowText || !properties.doubleRowShowCover) {
                            setOneProperty("doubleRowText",true);
                            setOneProperty("doubleRowShowCover",true);
                            on_colours_changed();
                            get_metrics();
                            get_images();
                            brw.repaint();
                        }
                        break;
                    case 917:
                        if (!properties.autoRowStyle) setOneProperty("autoRowStyle", true);
                        sgAutoRowMaybeApply();
                        break;
                    case 914:
                        setOneProperty("drawProgressBar",false);
                        setOneProperty("AlbumArtProgressbar",false);
                        get_images();
                        brw.repaint();
                        break;
                    case 915:
                        setOneProperty("drawProgressBar",true);
                        setOneProperty("AlbumArtProgressbar",true);
                        get_images();
                        brw.repaint();
                        break;
                    case 916:
                        setOneProperty("drawProgressBar",true);
                        setOneProperty("AlbumArtProgressbar",false);
                        get_images();
                        brw.repaint();
                        break;
                    case 991:
                        window.ShowProperties();
                        break;
                    case 992:
                        window.ShowConfigureV2();
                        break;
                    case 993:
                        if (typeof set_nowplaying_state === 'function') set_nowplaying_state(0);
                        else if (typeof nowplayingplaylist_state !== 'undefined') nowplayingplaylist_state.setValue(0);
                        break;
                    case 1000:
                        this.setRowHeight(-2);
                        break;
                    case 1001:
                        this.setRowHeight(2);
                        break;
                    case 2030:
                        rightplaylist_width.increment(10);
                        break;
                    case 2031:
                        rightplaylist_width.decrement(10);
                        break;
                    case 2032:
                        rightplaylist_width.setDefault();
                        break;
                    case 2033:
                        rightplaylist_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 270 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
                        break;
                    case 3297:
                        setOneProperty("displayActiveOnPlaybackStopped",!properties.displayActiveOnPlaybackStopped, true);
                        if(properties.displayActiveOnPlaybackStopped && !fb.IsPlaying){
                            brw.populate(true,4);
                        }
                        break;
                    case 3298:
                        setOneProperty("enableAutoSwitchPlaylistMode",!properties.enableAutoSwitchPlaylistMode, true);
                        if(properties.enableAutoSwitchPlaylistMode){
                            if(filters_panel_state.isMaximumValue()) setOneProperty("lockOnNowPlaying",false);
                            else setOneProperty("lockOnNowPlaying",true);
                            setOneProperty("lockOnPlaylistNamed","");
                            brw.populate(true,4);
                        }
                        break;
                    case 3299:
                        setOneProperty("lockOnNowPlaying",false);
                        setOneProperty("lockOnPlaylistNamed","");
                        brw.populate(true,4);
                        break;
                    case 3300:
                        setOneProperty("lockOnNowPlaying",true);
                        setOneProperty("lockOnPlaylistNamed","");
                        brw.populate(true,4);
                        break;
                };
            }

            _menu1 = undefined;
            _menu = undefined;
			_menuRating = undefined;
			_rowHeight = undefined;
			_rowStyle = undefined;
            g_rbtn_click = false;
            return true;
    }

    this.incrementalSearch = function() {
        var albumartist, artist, groupkey;
        var chr;
        var gstart;
        var pid = -1;

        if(cList.search_string.length <= 0) return true;

        var first_chr = cList.search_string.substring(0,1);
        var len = cList.search_string.length;

        if(this.list.count > 1000) {
            albumartist = properties.tf_albumartist.EvalWithMetadb(this.list.Item(Math.floor(this.list.Count / 2)));
            chr = albumartist.substring(0,1);
            if(first_chr.charCodeAt(first_chr) > chr.charCodeAt(chr)) {
                gstart = Math.floor(this.list.Count / 2);
            } else {
                gstart = 0;
            };
        } else {
            gstart = 0;
        };

        if(!properties.showGroupHeaders) {

            var format_str = "";
			var tot = this.list.Count;
            for(var i = gstart; i < tot; i++) {
                albumartist = properties.tf_albumartist.EvalWithMetadb(this.list[i]);
                format_str = albumartist.substring(0,len).toUpperCase();
                if(format_str == cList.search_string) {
                    pid = i;
                    break;
                };
            };

            if(pid < 0) {
                var format_str = "";
                for(var i = 0; i < gstart; i++) {
                    albumartist = properties.tf_albumartist.EvalWithMetadb(this.list[i]);
                    format_str = albumartist.substring(0,len).toUpperCase();
                    if(format_str == cList.search_string) {
                        pid = i;
                        break;
                    };
                };
            };

            if(pid < 0) {
                var format_str = "";
				var tot = this.list.Count;
                for(var i = 0; i < tot; i++) {
                    artist = properties.tf_artist.EvalWithMetadb(this.list[i]);
                    format_str = artist.substring(0,len).toUpperCase();
                    if(format_str == cList.search_string) {
                        pid = i;
                        break;
                    };
                };
            };

        } else {

            var format_str = "";
			var tot = this.list.Count;
            for(var i = gstart; i < tot; i++) {
                groupkey = properties.tf_groupkey.EvalWithMetadb(this.list[i]);
                format_str = groupkey.substring(0,len).toUpperCase();
                if(format_str == cList.search_string) {
                    pid = i;
                    break;
                };
            };

            if(pid < 0) {
                var format_str = "";
                for(var i = 0; i < gstart; i++) {
                    groupkey = properties.tf_groupkey.EvalWithMetadb(this.list[i]);
                    format_str = groupkey.substring(0,len).toUpperCase();
                    if(format_str == cList.search_string) {
                        pid = i;
                        break;
                    };
                };
            };

        };

        if(pid >= 0) {
            g_focus_id = pid;
            plman.ClearPlaylistSelection(g_active_playlist);
            plman.SetPlaylistSelectionSingle(g_active_playlist, g_focus_id, true);
            plman.SetPlaylistFocusItem(g_active_playlist, g_focus_id);
            this.showFocusedItem();
        } else {
            cList.inc_search_noresult = true;
            brw.repaint();
        };

        cList.clear_incsearch_timer && clearTimeout(cList.clear_incsearch_timer);
        cList.clear_incsearch_timer = setTimeout(function () {
            cList.search_string = "";
            cList.inc_search_noresult = false;
            brw.repaint();
            window.ClearInterval(cList.clear_incsearch_timer);
            cList.clear_incsearch_timer = false;
        }, 1000);
    }
};

var g_elapsed_seconds = null;
var g_time_remaining = null;
var g_total_seconds = null;
var sp_progress_clock = { time: 0, wall: 0, valid: false };
var sp_progress_timer = false;
var sp_progress_interval_ms = 16;
function spSmoothElapsedSeconds() {
	if (fb.IsPlaying) {
		var playback_time = fb.PlaybackTime;
		if (!fb.IsPaused) {
			var local = fw_progressClockSync(sp_progress_clock, playback_time, g_elapsed_seconds, false);
			if (local !== null) return local;
		} else if (sp_progress_clock.valid) {
			return sp_progress_clock.time;
		}
		if (typeof playback_time === "number" && isFinite(playback_time) && playback_time >= 0) return playback_time;
	}
	return (typeof g_elapsed_seconds === "number" && isFinite(g_elapsed_seconds) && g_elapsed_seconds >= 0) ? g_elapsed_seconds : 0;
}
function spStopProgressTimer() {
	if (sp_progress_timer) {
		clearInterval(sp_progress_timer);
		sp_progress_timer = false;
	}
}
function spStartProgressTimer() {
	spStopProgressTimer();
	if (fb.IsPlaying && !fb.IsPaused) {
		sp_progress_timer = setInterval(spProgressTimerTick, sp_progress_interval_ms);
	}
}
function spProgressTimerTick() {
	if (!fb.IsPlaying || fb.IsPaused) {
		spStopProgressTimer();
		return;
	}
	if (!window.IsVisible || !brw || !properties.drawProgressBar || plman.PlayingPlaylist != g_active_playlist) return;
	var playback_time = fb.PlaybackTime;
	if (typeof playback_time === "number" && isFinite(playback_time) && playback_time >= 0) {
		fw_progressClockSync(sp_progress_clock, playback_time, g_elapsed_seconds, false);
	}
	brw.repaintNowPlayingRow();
}
var g_radio_title = "正在加载实时标签...";
var g_radio_artist = "";

var brw = null;
var g_1x1 = false;
var g_last = 0;
var isScrolling = false;
var g_zoom_percent = 100;

var g_filterbox = null;
var filter_text = "";

var g_instancetype = window.InstanceType;

var g_dragndrop_status = false;
var g_dragndrop_x = -1;
var g_dragndrop_y = -1;
var g_dragndrop_bottom = false;
var g_dragndrop_timer = false;
var g_dragndrop_trackId = -1;
var g_dragndrop_rowId = -1;
var g_dragndrop_targetPlaylistId = -1;
var g_dragndrop_total_before = 0;
var g_dragndrop_drop_forbidden = false;

var ww = 0, wh = 0;
var spWinW = 0, spWinH = 0;
var g_metadb = null;
var g_focus = false;
clipboard = {
    selection: null
};

var repopulate = false;
var g_focus_id = -1;
var g_focus_id_prev = -1;
var g_focus_row = 0;
var g_focus_album_id = -1;
var g_avoid_on_playlist_switch = false;
var g_avoid_on_item_focus_change = false;
var g_avoid_on_playlist_items_added = false;
var g_avoid_on_playlist_items_removed = false;
var g_avoid_on_playlist_items_reordered = false;
var g_lbtn_click = false;
var g_rbtn_click = false;
var g_first_populate_done = false;
var g_first_populate_launched = false;
var repaintforced = false;
var repaint_cover1 = true, repaint_cover2 = true;
var repaint_main = true, repaint_main1 = true, repaint_main2 = true;
var window_visible = false;
var scroll_ = 0, scroll = 0, scroll_prev = 0;
var g_start_ = 0, g_end_ = 0;

var g_rating_updated = false;
var g_image_cache = false;

function on_size() {
    fw_setResizeBg();
    spNowPlayingRefresh();
    window.DlgCode = 0x0004;

    spWinW = window.Width;
    spWinH = window.Height;
    ww = Math.max(window.Width,globalProperties.miniMode_minwidth);
    wh = Math.max(window.Height,globalProperties.minMode_minheight);
    wh_real = window.Height;

    if (!ww || !wh) {
        ww = 1;
        wh = 1;
		return;
    }

	if (window.IsVisible || first_on_size || !g_first_populate_done || update_size){
		window.MinWidth = 1;
		window.MinHeight = 1;

		if (brw) brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight : 0), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight : 0));
		update_size = false;
		first_on_size = false;
	} else {
        update_size = true;
    }
};
function on_visibility_changed(is_visible) {
	if (!is_visible) return;
	try { on_size(); } catch (eSpVis) {   }
	window.Repaint();
};
function set_update_function(string){
	var cur = Update_Required_function;
	if (cur === "") {
		Update_Required_function = string;
		return;
	}
	if (cur.indexOf("brw.populate(true") !== -1) return;
	if (string.indexOf("brw.populate(true") !== -1) {
		Update_Required_function = string;
		return;
	}
	if (cur === string) return;
	repopulate = repopulate || (string.indexOf("brw.populate") !== -1);
	Update_Required_function = string;
}

function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	if (window.Width !== spWinW || window.Height !== spWinH) {
		try { on_size(); } catch (eSpSz) {   }
	}
	var mainOpaque = false;
	try { if (typeof fw_syncMainSurface === 'function') mainOpaque = fw_syncMainSurface(); } catch (eMainS) {   }
	if(Update_Required_function!="") {
		var pending_update = Update_Required_function;
		Update_Required_function = "";
		try {
			eval(pending_update);
		} catch (ePending) {
			eoleLog('ERROR:deferred update: ' + (ePending && ePending.message));
		}
	}

    if (!ww) {
        return;
    }
    if (mainOpaque) { try { fw_paintMainBase(gr, ww, wh); } catch (eMainB) {   } }

    if(!g_1x1) {
        if (brw) {
            try { brw.draw(gr); }
            catch (eDraw) {
                eoleLog('ERROR:brw.draw: ' + (eDraw && eDraw.message));
            }
        }

        if(properties.DropInplaylist && pman && pman.offset > 0) {
            try { pman.draw(gr); }
            catch (ePman) {
                eoleLog('ERROR:pman.draw: ' + (ePman && ePman.message));
            }
        };

		if(g_dragndrop_drop_forbidden){
			gr.FillSolidRect(0, 0, ww, wh, RGBA(255,0,0,30));
		}

        if(properties.showHeaderBar) {
            if(properties.showFilterBox && g_filterbox) {
                if(g_filterbox.inputbox.visible) {
                    g_filterbox.draw(gr, 12, Math.round(properties.headerBarHeight/2-cFilterBox.h/2)-2);
                }
            }
        }
    }
};

function on_mouse_lbtn_down(x, y, m) {
  try {    
    g_lbtn_click = true;
    g_rbtn_click = false;
	focus_changes.collapse = true;
    if(cTouch.timer) {
        window.ClearInterval(cTouch.timer);
        cTouch.timer = false;
        if(Math.abs(scroll - scroll_) > properties.rowHeight) {
            scroll = (scroll > scroll_ ? scroll_ + properties.rowHeight : scroll_ - properties.rowHeight);
            scroll = check_scroll(scroll);
        };
    };

	var isResizing = g_resizing.on_mouse("lbtn_down", x, y, m);
	if(!isResizing){
		var is_scroll_enabled = brw.rowsCount > brw.totalRowsVis;
		if(properties.enableTouchControl && is_scroll_enabled) {
			if(brw._isHover(x, y) && !(brw.scrollbar && brw.scrollbar._isHover(x, y))) {
				if(timers.mouseDown) { clearTimeout(timers.mouseDown); timers.mouseDown = false; }
					if(!timers.mouseDown) {
					cTouch.y_prev = y;
					cTouch.y_start = y;
					if(cTouch.t1) {
						cTouch.t1.Reset();
					} else {
						cTouch.t1 = fb.CreateProfiler("t1");
					};
					timers.mouseDown = setTimeout(function() {
						clearTimeout(timers.mouseDown);
						timers.mouseDown = false;
						if(Math.abs(cTouch.y_start - g_cursor.y) > 15) {
							cTouch.down = true;
						} else {
							brw.on_mouse("down", x, y);
						};
					},50);
				};
			} else {
				if(cScrollBar.enabled && cScrollBar.visible) {
					brw.scrollbar && brw.scrollbar.on_mouse("down", x, y);
				} else {
                    brw.on_mouse("down", x, y);
                }
			}
		} else {
			if(brw.scrollbar && brw.scrollbar._isHover(x, y) && cScrollBar.enabled && cScrollBar.visible) {
				brw.scrollbar && brw.scrollbar.on_mouse("down", x, y);
			} else {
                brw.on_mouse("down", x, y);
            }
		}

		properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible && g_filterbox.on_mouse("lbtn_down", x, y);
	}
  } catch (eDown) {
    g_lbtn_click = false;
    eoleLog('ERROR:on_mouse_lbtn_down: ' + (eDown && eDown.message));
  }
}

function on_mouse_lbtn_up(x, y, m) {
  try {    
    properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible && g_filterbox.on_mouse("lbtn_up", x, y);

	g_resizing.on_mouse("lbtn_up", x, y, m);
	if(brw.drag_tracks){
        if(g_dragndrop_bottom) {
            plman.MovePlaylistSelection(g_active_playlist, plman.PlaylistItemCount(g_active_playlist));
        } else if(g_dragndrop_rowId>-1 && brw.rows[g_dragndrop_rowId].type!=99){

			var selected_items = plman.GetPlaylistSelectedItems(g_active_playlist);
			var	nb_selected_items = selected_items.Count;
			if(nb_selected_items > 0)	{

				var save_focus_handle = selected_items[0];
				var drop_handle = brw.rows[g_dragndrop_rowId].metadb;
				g_avoid_on_item_focus_change = true;
				g_avoid_on_playlist_items_reordered = true;
				drop_on_selected_row = (plman.IsPlaylistItemSelected(g_active_playlist, brw.rows[g_dragndrop_rowId].playlistTrackId));
				if(nb_selected_items > 1 && !drop_on_selected_row)	{

					plman.MovePlaylistSelection(g_active_playlist, plman.PlaylistItemCount(g_active_playlist));
					plman.SetPlaylistFocusItemByHandle(g_active_playlist, drop_handle);
					var drop_id_new = plman.GetPlaylistFocusItemIndex(g_active_playlist);

					var delta = (plman.PlaylistItemCount(g_active_playlist)-nb_selected_items-drop_id_new) * -1;
					if(delta>0) delta=delta-1;
					plman.MovePlaylistSelection(g_active_playlist, delta);
					if(drop_on_selected_row){
						plman.SetPlaylistSelectionSingle(g_active_playlist, plman.GetPlaylistFocusItemIndex(g_active_playlist), true);
					}
					plman.SetPlaylistFocusItemByHandle(g_active_playlist, save_focus_handle);

				}
				else if(g_dragndrop_rowId>-1 && brw.rows[g_dragndrop_rowId].type!=99 && !drop_on_selected_row){
					g_dragndrop_list_total = brw.list.Count;
					var delta = (brw.dragSource_track.playlistTrackId - g_dragndrop_trackId) * -1;
					if(delta>0) delta=delta-1
					plman.MovePlaylistSelection(g_active_playlist, delta);
				}
				g_avoid_on_playlist_items_reordered = false;
				g_avoid_on_item_focus_change = false;
			}
        }
		on_drag_leave();
		brw.drag_tracks = false;
		g_cursor.setCursor(IDC_ARROW,2);
		brw.repaint();
	}
	else if(properties.DropInplaylist && pman.state == 1) {
		pman.on_mouse("up", x, y);
	} else {
		brw.on_mouse("up", x, y);
	};

    if(timers.mouseDown) {
        clearTimeout(timers.mouseDown);
        timers.mouseDown = false;
        if(Math.abs(cTouch.y_start - g_cursor.y) <= 30) {
            brw.on_mouse("down", x, y);
        };
    };

    if(cTouch.down) {
        cTouch.down = false;
        cTouch.y_end = y;
        cTouch.scroll_delta = scroll - scroll_;
        if(Math.abs(cTouch.scroll_delta) > 30 ) {
            cTouch.multiplier = ((1000 - cTouch.t1.Time) / 20);
            cTouch.delta = Math.round((cTouch.scroll_delta) / 30);
            if(cTouch.multiplier < 1) cTouch.multiplier = 1;
            if(cTouch.timer) window.ClearInterval(cTouch.timer);
            cTouch.timer = setInterval(function() {
                scroll += cTouch.delta * cTouch.multiplier;
                scroll = check_scroll(scroll);
                cTouch.multiplier = cTouch.multiplier - 1;
                cTouch.delta = cTouch.delta - (cTouch.delta / 10);
                if(cTouch.multiplier < 1) {
                    window.ClearInterval(cTouch.timer);
                    cTouch.timer = false;
                };
            }, 75);
        }
    }

    g_lbtn_click = false;
  } catch (eUp) {
    eoleLog('ERROR:on_mouse_lbtn_up: ' + (eUp && eUp.message));
  } finally {
    g_avoid_on_item_focus_change = false;
    g_avoid_on_playlist_items_reordered = false;
    g_lbtn_click = false;
  }
}

function on_mouse_lbtn_dblclk(x, y, mask) {
    if(y >= brw.y) {
        brw.on_mouse("dblclk", x, y);
    } else if(x > brw.x && x < brw.x + brw.w) {
        brw.showNowPlaying();
    } else {
        brw.on_mouse("dblclk", x, y);
    };

}

function on_mouse_rbtn_down(x, y, mask) {
    g_rbtn_click = true;
	if(brw.drag_tracks){
		brw.drag_clicked = false;
		on_drag_leave();
		brw.drag_tracks = false;
		g_cursor.setCursor(IDC_ARROW,3);
		brw.repaint();
	}
    if(!utils.IsKeyPressed(VK_SHIFT)) {
        if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
            g_filterbox.on_mouse("rbtn_down", x, y);
        };

        if(pman.state == 1 && properties.DropInplaylist) {
            pman.on_mouse("right", x, y);
        };

        brw.on_mouse("right", x, y);
    };
}

function on_mouse_mbtn_down(x, y, mask) {
	if(brw.drag_tracks){
		brw.drag_clicked = false;
		on_drag_leave();
		brw.drag_tracks = false;
		g_cursor.setCursor(IDC_ARROW,4);
		brw.repaint();
	}
}

function on_mouse_mbtn_up(x, y, mask) {
	brw.on_mouse("down", x, y);
    brw.on_mouse("up", x, y);

    let selection = plman.GetPlaylistSelectedItems(g_active_playlist);
    for (let i = 0; i < selection.Count; ++i) {
        let item = selection[i];
        plman.AddItemToPlaybackQueue(item);
    }
}

function on_mouse_rbtn_up(x, y){
    g_rbtn_click = false;

    if(!utils.IsKeyPressed(VK_SHIFT)) {
        return;
    };
}

function on_mouse_move(x, y, m) {
	if(g_cursor.x==x && g_cursor.y==y) return;
	g_cursor.onMouse("move", x, y, m);

    if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible && !brw.drag_tracks) {
        g_filterbox.on_mouse("move", x, y);
    };

	var isResizing = g_resizing.on_mouse("move", x, y, m, layout_state.isEqual(0));
	if(!isResizing){
		if(properties.DropInplaylist && pman.state == 1) {
			pman.on_mouse("move", x, y);
		} else if(brw.drag_tracks){
			on_drag_over(null, x, y, null);
		} else {
			if(cTouch.down) {
				cTouch.y_current = y;
				cTouch.y_move = (cTouch.y_current - cTouch.y_prev);
				if(x < brw.w) {
						scroll -= cTouch.y_move;
						cTouch.scroll_delta = scroll - scroll_;
						if(Math.abs(cTouch.scroll_delta) < 30) cTouch.y_start = cTouch.y_current;
						cTouch.y_prev = cTouch.y_current;
				};
			} else {
				brw.on_mouse("move", x, y);
			};
		};
	};
};

function on_mouse_wheel(step, stepstrait, delta){
    intern_step = (typeof(stepstrait) === 'undefined' || typeof(delta) === 'undefined')
        ? step
        : stepstrait / delta;

    if (cTouch.timer) {
        window.ClearInterval(cTouch.timer);
        cTouch.timer = false;
    }

    if (utils.IsKeyPressed(VK_SHIFT)) {
		brw.setRowHeight(intern_step);
    } else if(utils.IsKeyPressed(VK_CONTROL)) {
        let zoomStep = 1;
        let previous = globalProperties.fontAdjustement;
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
        if(properties.DropInplaylist && pman.state == 1) {
            pman.scr_w > 0 && pman.on_mouse("wheel", g_cursor.x, g_cursor.y, intern_step);
        } else if(cScrollBar.visible) {
            let rowStep = properties.rowScrollStep;
            scroll -= intern_step * properties.rowHeight * rowStep;
            scroll = check_scroll(scroll);
            brw.on_mouse("wheel", g_cursor.x, g_cursor.y, intern_step);
        }
    }

};

function on_mouse_leave() {
	g_resizing.on_mouse("leave", -1, -1);
    if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
        g_filterbox.on_mouse("leave", 0, 0);
    };
    brw.on_mouse("leave", 0, 0);
};

function get_metrics(finalize_groups) {
	var finalize_groups = typeof finalize_groups !== 'undefined' ? finalize_groups : false;

	var _spDpi = 1;
	try { _spDpi = (typeof eoleFactor === 'function') ? eoleFactor() : 1; } catch (eSPD) { _spDpi = 1; }
	if (!(_spDpi > 1)) _spDpi = 1;
	g_zoom_percent = Math.floor(g_fsize / 12 * 100 * _spDpi);

	properties.groupHeaderRowsNumber = properties.groupHeaderRowsNumberSimple;
    if(!properties.showGroupHeaders) properties.extraRowsNumber=0;
	else properties.extraRowsNumber = getProperty("extraRowsNumber", 0);

    cPlaylistManager.width = Math.floor(cPlaylistManager.default_width * g_zoom_percent / 100);
    cPlaylistManager.topbarHeight = Math.floor(cPlaylistManager.default_topbarHeight * g_zoom_percent / 100);
    cPlaylistManager.botbarHeight = Math.floor(cPlaylistManager.default_botbarHeight * g_zoom_percent / 100);
    cPlaylistManager.rowHeight = Math.floor(cPlaylistManager.default_rowHeight * g_zoom_percent / 100);
    cPlaylistManager.scrollbarWidth = Math.floor(cPlaylistManager.default_scrollbarWidth * g_zoom_percent / 100);

    if(properties.showHeaderBar) {
		var _spHeaderTotal = (main_panel_state.isEqual(0) && properties.ParentName=="MainPanel") ? properties.libraryHeaderBarHeight : properties.defaultHeaderBarHeight;
		properties.headerBarHeight = Math.max(1, eolePx(_spHeaderTotal) - 1);
    } else {
        properties.headerBarHeight = 0;
    };
    if(properties.doubleRowText) {
        var _defaultRowHeight = properties.defaultRowHeight + properties.doubleRowPixelAdds;
    } else {
        var _defaultRowHeight = properties.defaultRowHeight;
    };
    properties.rowHeight = Math.round(_defaultRowHeight * g_zoom_percent / 100);
    cScrollBar.width = Math.floor(cScrollBar.defaultWidth * g_zoom_percent / 100);
    cScrollBar.minCursorHeight = Math.round(cScrollBar.defaultMinCursorHeight * g_zoom_percent / 100);
    cover.margin = Math.floor(cover.default_margin * g_zoom_percent / 100);
    cover.w = properties.groupHeaderRowsNumber * sgHdrPx();
	cover.max_w = properties.groupHeaderRowsNumber * sgHdrPx();
    cover.h = properties.groupHeaderRowsNumber * sgHdrPx();
	cover.max_h = properties.groupHeaderRowsNumber * sgHdrPx();

    cFilterBox.w = Math.floor(cFilterBox.default_w * g_zoom_percent / 100);
    cFilterBox.h = Math.round(cFilterBox.default_h * g_zoom_percent / 100);

	if(properties.doubleRowText)
		properties.addedRows_end = Math.round(properties.addedRows_end_default/2)-((properties.showGroupHeaders)?properties.extraRowsNumber:0);
	else
		properties.addedRows_end = properties.addedRows_end_default-((properties.showGroupHeaders)?properties.extraRowsNumber:0);
	if(properties.addedRows_end<0) properties.addedRows_end = 0;

    if(brw) {
        if(cScrollBar.enabled)  {
			brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight : 0), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight : 0));
        } else {
            brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight : 0), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight : 0));
        };
        brw.setList(finalize_groups);
        g_focus_row = brw.getOffsetFocusItem(g_focus_id);
        if(brw.rowTop(g_focus_row) < scroll || brw.rowTop(g_focus_row) + brw.rowHeightAt(g_focus_row) > scroll + brw.h) {
            scroll = brw.rowTop(g_focus_row) - Math.floor(brw.totalRowsVis / 2) * properties.rowHeight;
            scroll = check_scroll(scroll);
            scroll_ = scroll;
        };
        if(brw.rowsCount > 0) brw.gettags(true);
    };
};

function get_images() {
    var gb;

	if(!spNowPlayingFont) spNowPlayingRefresh();
	images.now_playing_0 = { glyph: spNowPlayingGlyph0, font: spNowPlayingFont, Width: 24, Height: 16 };
	images.now_playing_1 = { glyph: spNowPlayingGlyph1, font: spNowPlayingFont, Width: 24, Height: 16 };
	images.now_playing_black = images.now_playing_0;
	images.now_playing_white = images.now_playing_0;
	images.playing_playlist = images.now_playing_1;

	g_filterbox.getImages();
    images.play_on = gdi.CreateImage(70, 70);
    gb = images.play_on.GetGraphics();
    DrawPolyStar(gb, 12-2, 12, 46, 1, 3, 2, colors.normal_bg, colors.normal_txt, 90, 255);
    images.play_on.ReleaseGraphics(gb);

    images.play_off = gdi.CreateImage(70, 70);
    gb = images.play_off.GetGraphics();
    DrawPolyStar(gb, 16-2, 16, 38, 1, 3, 2, colors.normal_bg, colors.normal_txt, 90, 255);
    images.play_off.ReleaseGraphics(gb);
};

var g_pbScheme = { key: "", color: 0, loaded: false, retry: 0 };
function pbNowMs() { return new Date().getTime(); }
function pbSchemeColor() {
    var metadb = null;
    try { metadb = fb.GetNowPlaying(); } catch (ePBM) {   }
    if (!metadb) { try { metadb = current_played_track; } catch (ePBC) {   } }
    if (!metadb) return 0;
    var key = "";
    try { key = process_cachekey(metadb); } catch (ePBK) {   }
    if (!key) { try { key = String(metadb.Path || ""); } catch (ePBP) {   } }
    try { if (typeof fw_accentRevNow === 'function') key += '|ar' + fw_accentRevNow(); } catch (ePBAR) {   }
    if (g_pbScheme.key === key && g_pbScheme.loaded) return g_pbScheme.color;
    if (g_pbScheme.retry && pbNowMs() - g_pbScheme.retry < 2000) return 0;
    var col = 0;
    try { if (typeof fw_accentColor === 'function') col = fw_accentColor(properties.darklayout) >>> 0; } catch (ePBAC) { col = 0; }
    if (!col) {
        var img = null;
        try { img = utils.GetAlbumArtV2(metadb, AlbumArtId.front); } catch (ePBA) {   }
        if (!isImage(img)) { try { img = get_albumArt(metadb); } catch (ePBB) {   } }
        if (isImage(img)) col = coverSchemeTop(img, properties.darklayout);
    }
    if (!col) { g_pbScheme.retry = pbNowMs(); return 0; }
    g_pbScheme.key = key;
    g_pbScheme.color = col;
    g_pbScheme.loaded = true;
    g_pbScheme.retry = 0;
    return col;
}
function pbApplyScheme() {
    try {
        if (!properties.AlbumArtProgressbar) return;
        var col = pbSchemeColor();
        if (!col) return;
        var ov = setAlpha(col, properties.darklayout ? 95 : 70);
        if (colors.albumartprogressbar_overlay !== ov) {
            colors.albumartprogressbar_overlay = ov;
            colors.albumartprogressbar_rectline = setAlpha(col, 160);
        }
    } catch (ePBS) {   }
}

function get_colors() {
	get_colors_global();
	if(properties.darklayout){
		colors.normal_txt = darkcolors.normal_txt;  
		colors.fadedsmall_txt = GetGrey(200);
		colors.tracknumber_txt = GetGrey(230);
		colors.flash_bg = GetGrey(255,30),
		colors.flash_rectline = GetGrey(255,61),

		colors.cover_rectline = GetGrey(255,40);
		colors.cover_rectline_AlbumArtProgressbar = GetGrey(255,90);

		colors.playing_cover_overlay = GetGrey(0,150);

		colors.grad_line = GetGrey(255,35);
		colors.grad_line_bg = GetGrey(0,0);
		colors.grad_line_selected = GetGrey(255,35);
		colors.grad_line_bg_selected = GetGrey(0,0);

		fw_bottomFadeApplyColors(colors, true);

		colors.progressbar = GetGrey(255,45);
		colors.progressbar_bg_off = GetGrey(0,0);
		colors.progressbar_bg_on = GetGrey(255,20);
		colors.progressbar_shadow = GetGrey(0,15)
		colors.albumartprogressbar_txt = GetGrey(255);
		colors.albumartprogressbar_overlay = GetGrey(0,20);
		colors.albumartprogressbar_rectline = GetGrey(255,40);
	} else {
		colors.tracknumber_txt = GetGrey(130);

		colors.cover_rectline = GetGrey(0,30);
		colors.cover_rectline_AlbumArtProgressbar = GetGrey(255,90);

		colors.playing_cover_overlay = GetGrey(0,100);

		colors.flash_bg = GetGrey(0,10);
		colors.flash_rectline = GetGrey(0,41);

		colors.fadedsmall_txt = GetGrey(125);

		colors.grad_line = GetGrey(0,37);
		colors.grad_line_bg = GetGrey(255,0);
		colors.grad_line_selected = GetGrey(0,16);
		colors.grad_line_bg_selected = GetGrey(255,0);

		fw_bottomFadeApplyColors(colors, false);

		colors.progressbar = GetGrey(0,70);
		colors.progressbar_bg_off = GetGrey(255,0);
		colors.progressbar_bg_on = GetGrey(255,60);
		colors.progressbar_shadow = GetGrey(0,5);
		colors.albumartprogressbar_txt = GetGrey(255);
		colors.albumartprogressbar_overlay = GetGrey(0,80);
		colors.albumartprogressbar_rectline = GetGrey(0,40);
	}
	colors.line_top_dark = GetGrey(200);
	try { pbApplyScheme(); } catch (ePBA0) {   }
};

function on_font_changed() {
	g_var_cache.resetAll();
    get_font();
	themeRebuildImages();
	g_filterbox.onFontChanged();
	g_filterbox.setSize(this.w, cFilterBox.h+2);
    get_metrics();
    brw.repaint();
};

function setDarkLayout(){
	var new_darklayout_state = false;
	if(window.Name=="BottomPlaylist") new_darklayout_state = properties.playlists_dark_theme;
	else if(layout_state.isEqual(1)) new_darklayout_state = properties.minimode_dark_theme;
	else if(main_panel_state.isEqual(0)) new_darklayout_state = properties.library_dark_theme;
	else if(main_panel_state.isEqual(1)) new_darklayout_state = properties.playlists_dark_theme;
	else if(main_panel_state.isEqual(2)) {
		new_darklayout_state = properties.bio_dark_theme;
	} else if(main_panel_state.isEqual(3) || main_panel_state.isEqual(4) || main_panel_state.isEqual(5) || main_panel_state.isEqual(6)) {
		new_darklayout_state = properties.visualization_dark_theme;
	}
	return new_darklayout_state;
}

function on_colours_changed(force) {
	new_darklayout_state = setDarkLayout();
	if(properties.darklayout!=new_darklayout_state || force){
		setOneProperty("darklayout",new_darklayout_state);
		get_colors();
		get_images();
		get_font();
		g_var_cache.resetAll();
		if(brw) brw.scrollbar.setNewColors();
		g_filterbox.getImages();
		g_filterbox.reset_colors();
		brw.repaint();
	}
};

function on_script_unload() {
	spStopProgressTimer();
};

function on_key_up(vkey) {
    if(cSettings.visible) {

    } else {
        if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
            g_filterbox.on_key("up", vkey);
        };

        brw.keypressed = false;
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
        if(vkey == VK_SHIFT) {
            brw.SHIFT_start_id = null;
            brw.SHIFT_count = 0;
        };
    };
    brw.repaint();
};

function vk_up() {
    var scrollstep = 1;
    var new_focus_id = 0, new_row = 0;

	new_row = brw.getOffsetFocusItem(g_focus_id) - scrollstep;
    if(new_row < 0) {
        if(brw.groups[0].collapsed) {
            new_row = 0;
        } else {
            if(properties.showGroupHeaders) {
                new_row = 0 + sgHeaderRowsOf(0);
            } else {
                new_row = 0;
            };
        };
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    } else {

        switch(brw.rows[new_row].type) {
            case 0:
                break;
            case 99:
                while(brw.rows[new_row].type == 99) {
                    if(new_row > 0) new_row -= 1;
                };
                break;
            default:
                if(brw.groups[brw.rows[new_row].albumId].collapsed) {
                    new_row -= (sgHeaderRowsOf(brw.rows[new_row].albumId) - 1);
                } else {
                    new_row -= sgHeaderRowsOf(brw.rows[new_row].albumId);
                };
        };
    };
    if(new_row >= 0) {

        while(brw.rows[new_row].type == 99) {
            if(new_row > 0) new_row -= 1;
        };
        new_focus_id = brw.rows[new_row].playlistTrackId_original;
        plman.ClearPlaylistSelection(g_active_playlist);
        plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
        plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
		focus_changes.collapse = true;
    } else {
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    };
};

function vk_down() {
    var new_focus_id = 0, new_row = 0;	
	new_row = brw.getOffsetFocusItem(g_focus_id) + 1;
    if(new_row > brw.rowsCount - 1) {
        new_row = brw.rowsCount - 1;
        if(brw.groups[brw.rows[new_row].albumId].collapsed) {
            new_row -= (sgHeaderRowsOf(brw.rows[new_row].albumId) - 1);
        };
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    } else {
		if(typeof brw.rows[new_row] == 'undefined') return;
        switch(brw.rows[new_row].type) {
            case 0:
                break;
            case 99:
                while(brw.rows[new_row].type == 99) {
                    if(new_row < brw.rowsCount - 1) new_row += 1;
                };
                break;
            default:
                if(brw.groups[brw.rows[new_row].albumId].collapsed) {
                    if(brw.rows[new_row].type > 1) {
                        new_row += (sgHeaderRowsOf(brw.rows[new_row].albumId) - brw.rows[new_row].type + 1);
                        if(new_row > brw.rowsCount - 1) {
                            new_row = brw.rowsCount - 1;
                            if(brw.groups[brw.rows[new_row].albumId].collapsed) {
                                new_row -= (sgHeaderRowsOf(brw.rows[new_row].albumId) - 1);
                            };
                        } else {
                            if(!brw.groups[brw.rows[new_row].albumId].collapsed) {
                                new_row += sgHeaderRowsOf(brw.rows[new_row].albumId);
                            };
                        };
                    } else {
                    };
                } else {
                    if(brw.rows[new_row].type > 1) {
                    } else {
                        new_row += sgHeaderRowsOf(brw.rows[new_row].albumId);
                    };
                };
        };
    };
    if(new_row < brw.rowsCount) {

        while(brw.rows[new_row].type == 99) {
            if(new_row < brw.rowsCount - 1) new_row += 1;
        };
        new_focus_id = brw.rows[new_row].playlistTrackId_original;
        plman.ClearPlaylistSelection(g_active_playlist);
        plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
        plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
		focus_changes.collapse = true;
    } else {
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    };
};

function vk_pgup() {
    var scrollstep = brw.totalRowsVis;
    var new_focus_id = 0, new_row = 0;

    new_row = g_focus_row - scrollstep;
    if(new_row < 0) {
        if(brw.groups[0].collapsed || !properties.showGroupHeaders) {
            new_row = 0;
        } else {
            new_row = 0 + sgHeaderRowsOf(0);
        };
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    } else {
        switch(brw.rows[new_row].type) {
            case 0:
                break;
            case 99:
                while(brw.rows[new_row].type == 99) {
                    if(new_row > 0) new_row -= 1;
                };
                break;
            default:
                if(brw.groups[brw.rows[new_row].albumId].collapsed) {
                    if(brw.rows[new_row].type > 1) {
                        new_row -= (brw.rows[new_row].type - 1);
                    } else {
                    };
                } else {
                    new_row += (sgHeaderRowsOf(brw.rows[new_row].albumId) - brw.rows[new_row].type + 1);
                };
        };
    };
    if(new_row >= 0) {
        while(brw.rows[new_row].type == 99) {
            if(new_row > 0) new_row -= 1;
        };
        new_focus_id = brw.rows[new_row].playlistTrackId;
        plman.ClearPlaylistSelection(g_active_playlist);
        plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
        plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
		focus_changes.collapse = true;
    } else {
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    };
};

function vk_pgdn() {
    var scrollstep = brw.totalRowsVis;
    var new_focus_id = 0, new_row = 0;

    new_row = g_focus_row + scrollstep;
    if(new_row > brw.rowsCount - 1) {
        new_row = brw.rowsCount - 1;
		while(brw.rows[new_row].type == 99 && new_row>0) {
			new_row -= 1;
		};
    } else {
        switch(brw.rows[new_row].type) {
            case 0:
                break;
            case 99:
                while(brw.rows[new_row].type == 99) {
                    if(new_row < brw.rowsCount - 1) new_row += 1;
                };
                break;
            default:
                if(brw.groups[brw.rows[new_row].albumId].collapsed) {
                    if(brw.rows[new_row].type > 1) {
                        new_row -= (brw.rows[new_row].type - 1);
                    } else {
                    };
                } else {
                    new_row += (sgHeaderRowsOf(brw.rows[new_row].albumId) - brw.rows[new_row].type + 1);
                };
        };
    };
    if(new_row < brw.rowsCount) {
        while(brw.rows[new_row].type == 99) {
            if(new_row < brw.rowsCount - 1) new_row += 1;
        };
        new_focus_id = brw.rows[new_row].playlistTrackId;
        plman.ClearPlaylistSelection(g_active_playlist);
        plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
        plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
		focus_changes.collapse = true;
    } else {
        cScrollBar.timerCounter = -1;
        cScrollBar.timerID && clearTimeout(cScrollBar.timerID);
        cScrollBar.timerID = false;
    };
};

function on_key_down(vkey) {
    var mask = GetKeyboardMask();
	var active_filterbox = false;

    if(cSettings.visible) {

    } else {

        if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
			active_filterbox = g_filterbox.inputbox.isActive();
            g_filterbox.on_key("down", vkey);
        };

        var act_pls = g_active_playlist;

        if (mask == KMask.none) {
            switch (vkey) {
            case VK_F2:
                break;
            case VK_F3:
                brw.showNowPlaying();
                break;
            case VK_F5:
                brw.refreshThumbnails();
                brw.repaint();
                break;
            case VK_F6:
                break;
            case VK_TAB:
                break;
            case VK_BACK:
                if(cList.search_string.length>0) {
                    cList.inc_search_noresult = false;
                    brw.tt_x = ((brw.w) / 2) - (((cList.search_string.length*13)+(10*2)) / 2);
                    brw.tt_y = brw.y + Math.floor((brw.h / 2) - 30);
                    brw.tt_w = ((cList.search_string.length*13)+(10*2));
                    brw.tt_h = 60;
                    cList.search_string = cList.search_string.substring(0, cList.search_string.length - 1);
                    brw.repaint();
                    cList.clear_incsearch_timer && clearTimeout(cList.clear_incsearch_timer);
                    cList.clear_incsearch_timer = false;
                    cList.incsearch_timer && clearTimeout(cList.incsearch_timer);
                    cList.incsearch_timer = setTimeout(function () {
                        brw.incrementalSearch();
                        clearTimeout(cList.incsearch_timer);
                        cList.incsearch_timer = false;
                        cList.inc_search_noresult = false;
                    }, 400);
                };
                break;
            case VK_ESCAPE:
				if(active_filterbox) g_filterbox.clearInputbox();
				else if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
				break;
            case 222:
                brw.tt_x = ((brw.w) / 2) - (((cList.search_string.length*13)+(10*2)) / 2);
                brw.tt_y = brw.y + Math.floor((brw.h / 2) - 30);
                brw.tt_w = ((cList.search_string.length*13)+(10*2));
                brw.tt_h = 60;
                cList.search_string = "";
                window.RepaintRect(0, brw.tt_y - 2, brw.w, brw.tt_h + 4);
                break;
            case VK_UP:
                if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
                    brw.keypressed = true;
                    reset_cover_timers();

                    vk_up();
                    if(!cScrollBar.timerID) {
                        cScrollBar.timerID = setTimeout(function() {
                            clearTimeout(cScrollBar.timerID);
                            cScrollBar.timerID = setInterval(vk_up, 100);
                        }, 400);
                    };
                };
                break;
            case VK_DOWN:
                if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
                    brw.keypressed = true;
                    reset_cover_timers();

                    vk_down();
                    if(!cScrollBar.timerID) {
                        cScrollBar.timerID = setTimeout(function() {
                            clearTimeout(cScrollBar.timerID);
                            cScrollBar.timerID = setInterval(vk_down, 100);
                        }, 400);
                    };
                };
                break;
            case VK_PGUP:
                if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
                    brw.keypressed = true;
                    reset_cover_timers();

                   vk_pgup();
                    if(!cScrollBar.timerID) {
                        cScrollBar.timerID = setTimeout(function() {
                            clearTimeout(cScrollBar.timerID);
                            cScrollBar.timerID = setInterval(vk_pgup, 100);
                        }, 400);
                    };
                };
                break;
            case VK_PGDN:
                if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
                    brw.keypressed = true;
                    reset_cover_timers();

                    vk_pgdn();
                    if(!cScrollBar.timerID) {
                        cScrollBar.timerID = setTimeout(function() {
                            clearTimeout(cScrollBar.timerID);
                            cScrollBar.timerID = setInterval(vk_pgdn, 100);
                        }, 400);
                    };
                };
                break;
            case VK_RETURN:
                    var cmd = properties.defaultPlaylistItemAction;
                    if(cmd == "Play") {
                        plman.ExecutePlaylistDefaultAction(act_pls, g_focus_id);
                    } else {
                        runContextCommand(cmd, brw.list[g_focus_id], 0);
                    };
                break;
            case VK_END:
                if(brw.rowsCount > 0) {
					i=brw.rows.length-1;
					while(i>0 && brw.rows[i].type==99) i--;
                    var new_focus_id = brw.rows[i].playlistTrackId;
                    plman.SetPlaylistFocusItem(act_pls, new_focus_id);
					focus_changes.collapse = true;
                    plman.ClearPlaylistSelection(act_pls);
                    plman.SetPlaylistSelectionSingle(act_pls, new_focus_id, true);
                };
                break;
            case VK_HOME:
                if(brw.rowsCount > 0) {
                    var new_focus_id = brw.rows[0].playlistTrackId;
                    plman.ClearPlaylistSelection(act_pls);
                    plman.SetPlaylistSelectionSingle(act_pls, new_focus_id, true);
                    plman.SetPlaylistFocusItem(act_pls, new_focus_id);
					focus_changes.collapse = true;
                };
                break;
            case VK_DELETE:
                if(!plman.IsAutoPlaylist(act_pls)) {
                    plman.RemovePlaylistSelection(act_pls, false);
                    plman.SetPlaylistSelectionSingle(act_pls, plman.GetPlaylistFocusItemIndex(act_pls), true);
                };
                break;
            };
        } else {
            switch(mask) {
                case KMask.shift:
                    switch(vkey) {
                        case VK_SHIFT:
                            brw.SHIFT_count = 0;
                            break;
                        case VK_UP:
                            if(brw.SHIFT_count==0) {
                                if(brw.SHIFT_start_id==null) {
                                    brw.SHIFT_start_id = g_focus_id;
                                };
                                plman.ClearPlaylistSelection(act_pls);
                                plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                if(g_focus_id > 0) {
                                    brw.SHIFT_count--;
                                    g_focus_id--;
                                    plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                    plman.SetPlaylistFocusItem(act_pls, g_focus_id);
									focus_changes.collapse = true;
                                };
                            } else if(brw.SHIFT_count < 0) {
                                if(g_focus_id > 0) {
                                    brw.SHIFT_count--;
                                    g_focus_id--;
                                    plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                    plman.SetPlaylistFocusItem(act_pls, g_focus_id);
									focus_changes.collapse = true;
                                };
                            } else {
                                plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, false);
                                brw.SHIFT_count--;
                                g_focus_id--;
                                plman.SetPlaylistFocusItem(act_pls, g_focus_id);
								focus_changes.collapse = true;
                            };
                            break;
                        case VK_DOWN:
                            if(brw.SHIFT_count==0) {
                                if(brw.SHIFT_start_id == null) {
                                    brw.SHIFT_start_id = g_focus_id;
                                };
                                plman.ClearPlaylistSelection(act_pls);
                                plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                if(g_focus_id < brw.list.Count - 1) {
                                    brw.SHIFT_count++;
                                    g_focus_id++;
                                    plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                    plman.SetPlaylistFocusItem(act_pls, g_focus_id);
									focus_changes.collapse = true;
                                };
                            } else if(brw.SHIFT_count>0) {
                                if(g_focus_id < brw.list.Count - 1) {
                                    brw.SHIFT_count++;
                                    g_focus_id++;
                                    plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, true);
                                    plman.SetPlaylistFocusItem(act_pls, g_focus_id);
									focus_changes.collapse = true;
                                };
                            } else {
                                plman.SetPlaylistSelectionSingle(act_pls, g_focus_id, false);
                                brw.SHIFT_count++;
                                g_focus_id++;
                                plman.SetPlaylistFocusItem(act_pls, g_focus_id);
								focus_changes.collapse = true;
                            };
                            break;
                    };
                    break;
                case KMask.ctrl:
                    if(vkey==65) {
						selected_array=Array();
						for(var i = 0; i <= plman.PlaylistItemCount(g_active_playlist);i++) {
							selected_array.push(i);
						};
						plman.SetPlaylistSelection(g_active_playlist,selected_array,true)
                        brw.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                        brw.repaint();
                    };
                    if(vkey==66) {
                        cScrollBar.enabled = !cScrollBar.enabled;
                        get_metrics();
                        brw.repaint();
                    };
                    if(vkey==88) {
                        if(!plman.IsAutoPlaylist(act_pls)) {
                            clipboard.selection = plman.GetPlaylistSelectedItems(plman.ActivePlaylist);
                            plman.RemovePlaylistSelection(act_pls, false);
                            plman.RemovePlaylistSelection(act_pls, false);
                            plman.SetPlaylistSelectionSingle(act_pls, plman.GetPlaylistFocusItemIndex(act_pls), true);
                        };
                    };
                    if(vkey==67) {
                        clipboard.selection = plman.GetPlaylistSelectedItems(g_active_playlist);
                    };
                    if(vkey==86) {
                        if(clipboard.selection) {
                            if(clipboard.selection.Count > 0) {
                                try {
                                    if(brw.list.Count > 0) {
                                        plman.InsertPlaylistItems(g_active_playlist, g_focus_id + 1, clipboard.selection);
                                    } else {
                                        plman.InsertPlaylistItems(g_active_playlist, 0, clipboard.selection);
                                    };
                                } catch(e) {
                                    eoleLog("WSH Panel Error: Clipboard can't be pasted, invalid clipboard content.");
                                };
                            };
                        };
                    };
                    if(vkey==70) {
                        runMainMenuCommand("Edit/Search");
                    };
                    if(vkey==73) {

                    };
                    if(vkey==78) {
                        runMainMenuCommand("File/New playlist");
                    };
                    if(vkey==79) {
                        runMainMenuCommand("File/Open...");
                    };
                    if(vkey==80) {
                        runMainMenuCommand("File/Preferences");
                    };
                    if(vkey==83) {
                        runMainMenuCommand("File/Save playlist...");
                    };
                    if(vkey==84) {
						setOneProperty("showHeaderBar",!properties.showHeaderBar);
                        get_metrics();
                        brw.scrollbar.updateScrollbar();
                        brw.repaint();
                    };
                    if(vkey == 48 || vkey == 96) {
                        var previous = globalProperties.fontAdjustement;
                        if(!timers.mouseWheel) {
                            globalProperties.fontAdjustement = 0;
                            if(previous != globalProperties.fontAdjustement) {
								timers.mouseWheel = setTimeout(function() {
									fw_onBusMessage('set_font',globalProperties.fontAdjustement);
									fw_notify('set_font',globalProperties.fontAdjustement);
									timers.mouseWheel && clearTimeout(timers.mouseWheel);
									timers.mouseWheel = false;
								}, 100);
                            };
                        };
                    };
                    break;
                case KMask.alt:
                    switch(vkey) {
                    case 65:
                        runMainMenuCommand("View/Always on Top");
                        break;
                    case VK_ALT:
                        break;
                    };
                    break;
            };
         };

    };
};

function on_char(code) {
    if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
        g_filterbox.on_char(code);
    };

    if(cSettings.visible) {

    } else {
        if(g_filterbox.inputbox.edit) {
        } else {
            if(brw.list.Count > 0) {
                brw.tt_x = ((brw.w) / 2) - (((cList.search_string.length*13)+(10*2)) / 2);
                brw.tt_y = brw.y + Math.floor((brw.h / 2) - 30);
                brw.tt_w = ((cList.search_string.length*13)+(10*2));
                brw.tt_h = 60;
                if(code==32 && cList.search_string.length==0) return true;
                if(cList.search_string.length <= 20 && brw.tt_w <= brw.w - 20) {
                    if (code > 31) {
                        cList.search_string = cList.search_string + String.fromCharCode(code).toUpperCase();
                        brw.repaint();
                        cList.clear_incsearch_timer && clearTimeout(cList.clear_incsearch_timer);
                        cList.clear_incsearch_timer = false;
                        cList.incsearch_timer && clearTimeout(cList.incsearch_timer);
                        cList.incsearch_timer = setTimeout(function () {
                            brw.incrementalSearch();
                            clearTimeout(cList.incsearch_timer);
                            cList.incsearch_timer = false;
                        }, 400);
                    };
                };
            };
        };
    };
};

function lxRefresh() {
	try {
		lxLoadItems(true);
		brw.populate(false, 29, false);
		brw.repaint();
	} catch (e) {   }
}

function lxRowInfo(handle) { return lxInfoOf(handle); }

function on_playback_stop(reason) {
	g_elapsed_seconds = null;
	g_time_remaining = null;
	g_total_seconds = null;
	g_metadb = null;
	spStopProgressTimer();
	fw_progressClockReset(sp_progress_clock, -1);

	switch(reason) {
	case 0:
	case 1:
		brw.repaint();
		break;
	case 2:
		break;
	};

	g_radio_title = "正在加载实时标签...";
	g_radio_artist = "";
};
function on_playback_pause() {
	if (fb.IsPaused) {
		var local = fw_progressClockTime(sp_progress_clock);
		if (local === null) local = fb.PlaybackTime;
		fw_progressClockReset(sp_progress_clock, local);
		spStopProgressTimer();
	} else if (fb.IsPlaying) {
		fw_progressClockSync(sp_progress_clock, fb.PlaybackTime, g_elapsed_seconds, true);
		spStartProgressTimer();
	}
	if (window.IsVisible && brw) brw.repaintNowPlayingRow();
}
function on_playback_start() {
	fw_progressClockSync(sp_progress_clock, fb.PlaybackTime, g_elapsed_seconds, true);
	spStartProgressTimer();
}

function on_playback_dynamic_info_track() {
	g_radio_title = (g_lx_now && g_lx_now.title) ? g_lx_now.title : TF.title.Eval(true);
	g_radio_artist = (g_lx_now) ? (g_lx_now.artist || '') : TF.artist.Eval(true);
	if(g_time_remaining==EOLE_LIVE_TEXT || g_total_seconds==EOLE_LIVE_TEXT) {
		g_radio_title = g_radio_title + ((g_radio_artist.length>0)?' - '+g_radio_artist:'');
		g_radio_artist = "";
	}
}
function on_playback_new_track(metadb) {
	if(brw.isPlayingIdx>=0) try{brw.groups[brw.isPlayingIdx].isPlaying = false;} catch (e) {   }
	fw_progressClockReset(sp_progress_clock, 0);
	if (fb.IsPlaying && !fb.IsPaused) spStartProgressTimer();
	try{
		playing_track_playcount = TF.play_count.Eval();
	} catch (e) {   }
	if(window.IsVisible){
		g_metadb = metadb;
		g_radio_title = "正在加载实时标签...";
		g_radio_artist = "";

		if((properties.lockOnNowPlaying && plman.PlayingPlaylist!=g_active_playlist) || repopulate) {
			brw.populate(is_first_populate = true,6);
			repopulate = false;
		}

		if((((fb.CursorFollowPlayback || properties.FollowNowPlaying) && (!(window.Name=="BottomPlaylist" && g_active_playlist!=plman.PlayingPlaylist) || properties.lockOnNowPlaying)) && !(g_filterbox.inputbox.edit || g_filterbox.inputbox.length > 0)) || (brw.expanded_group<0 && properties.autocollapse && plman.PlayingPlaylist == g_active_playlist)) {		
			brw.dontFlashNowPlaying=true;
			brw.showNowPlaying();
		}
		g_total_seconds =  properties.tf_total_seconds.Eval(true);
		if(g_total_seconds!=EOLE_LIVE_TEXT) g_time_remaining = "-"+g_total_seconds.toHHMMSS();
		else {
			g_time_remaining = EOLE_LIVE_TEXT;
			on_playback_dynamic_info_track();
		}
		g_elapsed_seconds = 0;

		brw.repaint();
	} else {
		set_update_function("on_playback_new_track(fb.GetNowPlaying())");
		g_total_seconds = null;
		g_time_remaining = null;
		g_elapsed_seconds = 0;
	}
};

function on_playback_time(time) {
	g_elapsed_seconds = time;
	if (fb.IsPlaying && !fb.IsPaused) {
		fw_progressClockSync(sp_progress_clock, fb.PlaybackTime, time, false);
		if (!sp_progress_timer) spStartProgressTimer();
	}
	if(window.IsVisible && plman.PlayingPlaylist==g_active_playlist){
		if(g_total_seconds>0 && g_total_seconds!=EOLE_LIVE_TEXT){
			g_time_remaining = g_total_seconds - time;
			g_time_remaining = "-"+g_time_remaining.toHHMMSS();
		} else {
			g_time_remaining = properties.tf_time_remaining.Eval(true);
		}
		if(g_metadb && g_metadb.Length < 0) {
			g_radio_title = (g_lx_now && g_lx_now.title) ? g_lx_now.title : TF.title.Eval(true);
			g_radio_artist = (g_lx_now) ? (g_lx_now.artist || '') : TF.radio_artist.Eval(true);
		} else if(!g_metadb) g_metadb = fb.GetNowPlaying();

		if(!cSettings.visible) {
			brw.repaintNowPlayingRow();
		};
	} else if(plman.PlayingPlaylist==g_active_playlist) recalculate_time = true;
};

function on_playback_seek(time) {
	g_elapsed_seconds = time;
	fw_progressClockSync(sp_progress_clock, fb.PlaybackTime, time, true);
	if (fb.IsPlaying && !fb.IsPaused && !sp_progress_timer) spStartProgressTimer();
	if(window.IsVisible){
		if(g_total_seconds>0){
			g_time_remaining = g_total_seconds - time;
			g_time_remaining = "-"+g_time_remaining.toHHMMSS();
		} else {
			g_time_remaining = properties.tf_time_remaining.Eval(true);
		}
		if(plman.PlayingPlaylist==g_active_playlist) brw.repaintNowPlayingRow();
	} else recalculate_time = true;
};

function playlist_display_resync(call_id) {
	if(typeof window === "undefined" || !window.IsVisible) return false;
	if(typeof pman !== "undefined" && pman && pman.drop_done) return false;
	if(plman.ActivePlaylist < 0 || plman.ActivePlaylist > plman.PlaylistCount - 1) return false;
	if(plman.ActivePlaylist == g_active_playlist) return false;

	if(properties.lockOnPlaylistNamed == "") {
		g_playlist_user_override = plman.ActivePlaylist;
		g_playlist_override_playing = plman.PlayingPlaylist;
	}
	g_active_playlist = plman.ActivePlaylist;
	try { g_focus_id = getFocusId(g_active_playlist); } catch (eF) { g_focus_id = 0; }
	try { g_filterbox.clearInputbox(); } catch (eI) {   }
	callback_avoid_populate = true;
	try { brw.populate(true, call_id, false); } catch (eP) {   }
	try { brw.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist); } catch (eS) {   }
	if(properties.DropInplaylist) { try { pman.populate(false, false); pman.populate(false); } catch (eM) {   } }
	timers.callback_avoid_populate = setTimeout(function() {
		callback_avoid_populate = false;
		clearTimeout(timers.callback_avoid_populate);
	}, 30);
	return true;
}

var spPlaylistsChangedTimer = 0;
function spApplyPlaylistsChanged() {
	if(!(properties.lockOnNowPlaying || properties.lockOnPlaylistNamed!="") && window.IsVisible) {
		if(plman.ActivePlaylist < 0 || plman.ActivePlaylist > plman.PlaylistCount - 1) {
			plman.ActivePlaylist = 0;
		};
		if(properties.DropInplaylist && pman.drop_done) {
			plman.ActivePlaylist = g_active_playlist;
		} else {
			if(g_active_playlist != plman.ActivePlaylist) {
				changed = brw.setActivePlaylist(2);
				if(changed) brw.populate(is_first_populate = true,7, false);
			};
		};
	} else {
		if(playlist_display_resync(7)) {
			if(properties.DropInplaylist) pman.refresh_required = true;
			return;
		}
		set_update_function('on_playlists_changed();');
		if(properties.DropInplaylist) pman.refresh_required = true;
	}
}
function on_playlists_changed() {
	if(window.IsVisible) {
		if(spPlaylistsChangedTimer) clearTimeout(spPlaylistsChangedTimer);
		spPlaylistsChangedTimer = setTimeout(function() {
			spPlaylistsChangedTimer = 0;
			spApplyPlaylistsChanged();
		}, 120);
		return;
	}
	spApplyPlaylistsChanged();
};
var sg_switch_retry_timer = false;
var sg_switch_retry_count = 0;
function sg_schedule_switch_retry(){
	if (sg_switch_retry_timer) return;
	if (sg_switch_retry_count >= 5) { sg_switch_retry_count = 0; return; }
	sg_switch_retry_count++;
	sg_switch_retry_timer = setTimeout(function() {
		sg_switch_retry_timer = false;
		on_playlist_switch();
	}, 40);
}
function on_playlist_switch() {
	if(callback_avoid_populate){
		if(plman.ActivePlaylist > -1 && plman.ActivePlaylist < plman.PlaylistCount
			&& plman.ActivePlaylist != g_active_playlist) sg_schedule_switch_retry();
		return;
	}
	if(!(properties.lockOnNowPlaying || properties.lockOnPlaylistNamed!="") && window.IsVisible) {
		if(playlist_display_resync(8)) { sg_switch_retry_count = 0; return; }
		if(pman.drop_done) { sg_schedule_switch_retry(); return; }
		changed = brw.setActivePlaylist(3);
		g_focus_id = getFocusId(g_active_playlist);
		g_filterbox.clearInputbox();
		if(changed) {
			callback_avoid_populate=true;
			brw.populate(is_first_populate = true,8, false);
		}
		brw.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);

		if(properties.DropInplaylist) pman.populate(exclude_active = false, reset_scroll = false);
		if(properties.DropInplaylist) pman.populate(exclude_active = false);
		timers.callback_avoid_populate = setTimeout(function() {
			callback_avoid_populate=false;
			clearTimeout(timers.callback_avoid_populate);
		}, 30);
		sg_switch_retry_count = 0;
		brw.repaint();
	} else if(window.IsVisible) {
		sg_switch_retry_count = 0;
	} else {
		set_update_function("on_playlist_switch()");
	}
};

var callback_avoid_populate = false;

function on_playlist_items_added(playlist_idx) {
	if(!callback_avoid_populate){
		if(playlist_idx == g_active_playlist) {// && !pman.drop_done) {
			g_focus_id = getFocusId(g_active_playlist);
			callback_avoid_populate=true;
			if(window.IsVisible) brw.populate(is_first_populate = false,9, false);
			else set_update_function("brw.populate(false,9)");
			timers.callback_avoid_populate = setTimeout(function() {
				callback_avoid_populate=false;
				clearTimeout(timers.callback_avoid_populate);
			}, 30);
		};
	}
};

function on_playlist_items_removed(playlist_idx, new_count) {
	if(!callback_avoid_populate){
		if(playlist_idx == g_active_playlist && new_count == 0) scroll = scroll_ = 0;
		if(playlist_idx == g_active_playlist) {
			g_focus_id = getFocusId(g_active_playlist);
			callback_avoid_populate=true;
			if(window.IsVisible) brw.populate(true,10, false);
			else set_update_function("brw.populate(true,10, false)");
			timers.callback_avoid_populate = setTimeout(function() {
				callback_avoid_populate=false;
				clearTimeout(timers.callback_avoid_populate);
			}, 30);
		};
	}
};

function on_playlist_items_reordered(playlist_idx) {
	if(!callback_avoid_populate){
		if(playlist_idx == g_active_playlist) {
			g_focus_id = getFocusId(g_active_playlist);
			callback_avoid_populate=true;
			if(window.IsVisible) brw.populate(false,11, false);
			else set_update_function("brw.populate(true,11, false)");
			timers.callback_avoid_populate = setTimeout(function() {
				callback_avoid_populate=false;
				clearTimeout(timers.callback_avoid_populate);
			}, 30);
		};
	}
};

function on_item_focus_change(playlist, from, to) {
	var update_scrollbar = false;	
    g_focus_id = to;

	if(window.IsVisible){
		if(!brw.list || !brw || !brw.list) return;

		if(!g_avoid_on_item_focus_change) {

			plman.SetActivePlaylistContext();

			if(playlist == g_active_playlist) {

				plman.SetActivePlaylistContext();

				if(properties.autocollapse && focus_changes.collapse) {
					if(from > -1 && from < brw.list.Count) {
						var old_focused_group_id = brw.getAlbumIdfromTrackId(from);
					} else {
						var old_focused_group_id = -1;
					};
					if(to > -1 && to < brw.list.Count) {
						var new_focused_group_id = brw.getAlbumIdfromTrackId(to);
					} else {
						var old_focused_group_id = -1;
					};
					if(new_focused_group_id != old_focused_group_id) {
						if(old_focused_group_id > -1) {
							brw.groups[old_focused_group_id].collapsed = true;
						};
						if(new_focused_group_id > -1) {
							brw.expand_group(new_focused_group_id);
						};
						brw.setList();
						update_scrollbar = true;   
						if(brw.rowsCount > 0) brw.gettags(true);
					};				
				};

				if(focus_changes.collapse || focus_changes.scroll) {
					g_focus_row = brw.getOffsetFocusItem(g_focus_id);
					if(brw.rowTop(g_focus_row) < scroll || brw.rowTop(g_focus_row) + brw.rowHeightAt(g_focus_row) > scroll + brw.h) {
						brw.showFocusedItem(g_focus_row);
						update_scrollbar = false;
					};
				};
				update_scrollbar && brw.scrollbar.updateScrollbar();
				brw.metadblist_selection = plman.GetPlaylistSelectedItems(g_active_playlist);
				if(!isScrolling) brw.repaint();
			};
		};
		focus_changes.collapse = false;
		focus_changes.scroll = false;
	}
};

function refreshPlaycountRow(handle) {
	try {
		if (!brw || !brw.rows || !handle) return false;
		var refreshed = false;
		for (var i = 0; i < brw.rows.length; i++) {
			var row = brw.rows[i];
			if (row.metadb && row.metadb.Compare(handle)) {
				row.infosraw = properties.tf_track.EvalWithMetadb(row.metadb).replace(/\r?\n/mg, ' ');
				row.infos = row.infosraw.split(" ^^ ");
				refreshed = true;
			}
		}
		return refreshed;
	} catch (eR) { return false; }
}
function on_metadb_changed(metadbs, fromhook) {
    sg_cls_handle_cache = {};
    sg_cls_cache = {};
    sg_gk_cache = {};
    sg_gk_cache_n = 0;
    if(!brw.list || g_avoid_on_metadb_changed) {
		g_avoid_on_metadb_changed = false;
		return;
	}
	var oldCount = parseInt(playing_track_playcount, 10);
	if (isNaN(oldCount)) oldCount = 0;
	playing_track_new_count = oldCount + 1;
	try {
		if(fb.IsPlaying && metadbs.Count==1 && metadbs[0].RawPath==fb.GetNowPlaying().RawPath && TF.play_count.Eval()==(playing_track_new_count)) {
			playing_track_playcount = playing_track_new_count;
			if(window.IsVisible && refreshPlaycountRow(metadbs[0])) {
				brw.repaint();
				return;
			}
		}
	} catch(e){
		eoleLog(e);
		if(metadbs.Count==1) return;		
	}

    if(window.IsVisible){
		if(g_rating_updated) {
			g_rating_updated = false;
			if(brw.rating_rowId > -1) {
				try{
					brw.rows[brw.rating_rowId].infosraw = properties.tf_track.EvalWithMetadb(brw.rows[brw.rating_rowId].metadb);
					brw.rows[brw.rating_rowId].infos = brw.rows[brw.rating_rowId].infosraw.split(" ^^ ");
					brw.rating_rowId = -1;
					brw.repaint();
				} catch(e){brw.rating_rowId = -1;}
			};
		} else {
			if(!(metadbs.Count == 1 && metadbs[0].Length < 0)) {
				if(filter_text.length > 0) {
					g_focus_id = 0;
					brw.populate(true,13, false);
					if(brw.rowsCount > 0) {
						var new_focus_id = brw.rows[0].playlistTrackId;
						plman.ClearPlaylistSelection(g_active_playlist);
						plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
						plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
						focus_changes.collapse = true;
					};
				} else {
					brw.populate(false,14, false);
				};
			};
		};
	} else {
		if(g_rating_updated) {
			g_rating_updated = false;
			if(brw.rating_rowId > -1) {
				brw.rows[brw.rating_rowId].infosraw = properties.tf_track.EvalWithMetadb(brw.rows[brw.rating_rowId].metadb);
				brw.rows[brw.rating_rowId].infos = brw.rows[brw.rating_rowId].infosraw.split(" ^^ ");
				brw.rating_rowId = -1;
				window.Repaint();
			};
		} else {
			set_update_function("brw.populate(false,14, false);");
		}
	}
};

function on_playlist_items_selection_change() {
    if(window.IsVisible) {
		brw.set_selected_items();
		window.Repaint();
	}
};

function on_focus(is_focused) {
    g_focus = is_focused;
    if(!is_focused && g_filterbox.inputbox.edit) {
		g_filterbox.inputbox.on_focus(is_focused)
        window.Repaint();
    };
};

function check_scroll(scroll___){
    if(!isFinite(scroll___)) scroll___ = 0;
    scroll___ < 0 && (scroll___ = 0);
    try { brw.buildRowTops(); } catch (eBT) {   }
    let sg_content = ((typeof brw.contentH == 'number' && brw.contentH > 0) ? brw.contentH : ((brw.rowsCount+properties.addedRows_end) * properties.rowHeight))
                   + properties.addedRows_end * properties.rowHeight;
    let end_limit = sg_content - brw.h + brw.PaddingTop*2 + properties.margin_bottom;
    if(end_limit < 0) end_limit = 0;
    scroll___ != 0 && scroll___ > end_limit && (scroll___ = end_limit);
    return scroll___;
}

function getFocusId(playlistIndex) {
    return plman.GetPlaylistFocusItemIndex(playlistIndex);
}

function g_sendResponse() {
    filter_text = g_filterbox.inputbox.text.length === 0
        ? ''
        : g_filterbox.inputbox.text;

    g_focus_id = 0;
    brw.populate(true,15, false);
    if(brw.rowsCount > 0) {
        var new_focus_id = brw.rows[0].playlistTrackId;
        plman.ClearPlaylistSelection(g_active_playlist);
        plman.SetPlaylistSelectionSingle(g_active_playlist, new_focus_id, true);
        plman.SetPlaylistFocusItem(g_active_playlist, new_focus_id);
		focus_changes.collapse = true;
    };
};
function stopFlashNowPlaying() {
	cNowPlaying.flashEnable = false;
	cNowPlaying.flashescounter = 0;
	cNowPlaying.flash = false;
}
function sgIsBottomPlaylistInstance() {
	return window.Name === "BottomPlaylist";
}
function sgToggleGroupHeaders(target, fromAuto){
    if (!fromAuto) sgAutoManualOverride();
    var want = (typeof target === 'boolean') ? target : !properties.showGroupHeaders;
    if (want === !!properties.showGroupHeaders) {
        if (sgIsBottomPlaylistInstance()) {
            try { fw_notify("showGroupHeaders_state_bottom", properties.showGroupHeaders); } catch (eSG0) {   }
        }
        return;
    }
    setOneProperty("showGroupHeaders", want);
    get_metrics();
    on_colours_changed();
    if(properties.autocollapse) {
        setOneProperty("autocollapse",false);
    }
    if(!properties.showGroupHeaders) brw.collapseAll(false);
    brw.populate(is_first_populate = false, 3, false);
    brw.repaint();
    if (sgIsBottomPlaylistInstance()) {
        try { fw_notify("showGroupHeaders_state_bottom", properties.showGroupHeaders); } catch (eSG1) {   }
    }
}
function darkApply(area, val) {
	var ok = { minimode: 1, library: 1, playlists: 1, bio: 1, visualization: 1 };
	var areas = (area === 'all') ? ['minimode', 'library', 'playlists', 'bio', 'visualization'] : (ok[area] ? [area] : []);
	if (!areas.length) return;
	for (var i = 0; i < areas.length; i++) {
		var a = areas[i];
		if (a === 'minimode' && window.Name == 'BottomPlaylist') continue;
		try { setOneProperty(a + '_dark_theme', val, true); } catch (eS1) {   }
	}
	try { on_colours_changed(); } catch (eS2) {   }
	try { brw.repaint(); } catch (eS3) {   }
}

function spArmAvoidMetaChanged() {
    g_avoid_on_metadb_changed = true;
    if (timers.avoidMetaChanged) clearTimeout(timers.avoidMetaChanged);
    timers.avoidMetaChanged = setTimeout(function() {
        g_avoid_on_metadb_changed = false;
        clearTimeout(timers.avoidMetaChanged);
        timers.avoidMetaChanged = false;
    }, 1500);
}
function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (name === "groupTemplate_set") {
		if (sgIsBottomPlaylistInstance()) {
			try { sgSetGroupTemplate(info ? sgClassicalTemplateIndex() : 0, 6, true); }
			catch (eGroupTpl) {
				eoleLog('ERROR:groupTemplate_set: ' + (eGroupTpl && eGroupTpl.message));
			}
		}
		return;
	}
	if (name === "groupTemplate_query") {
		if (sgIsBottomPlaylistInstance()) {
			try { sgNotifyGroupTemplateState(); } catch (eGroupTplQ) {   }
		}
		return;
	}
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		spArmAvoidMetaChanged();
		if (name === 'interface_scaling_mode') {
			try {
				try { if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info); } catch (eScSp0) {   }
				on_font_changed();
			} catch (eScSp1) {   }
			return;
		}
		try { window.Repaint(); } catch (eSyncRp) {   }
	}
	if (lxNotify(name, info)) return;
	if (name === 'lx_cover_map_file' || name === 'lx_cover_warm') {
		try {
			if (typeof eoleLxCoverResetStreamGroups === 'function') eoleLxCoverResetStreamGroups();
			try { brw.repaint(); } catch (eRp) {   }
		} catch (eLxCoverMap) {   }
		return;
	}
	if (name === 'lx_cover_ready' || name === 'lx_cover_path') {
		try { if (typeof fw_coverNotify === 'function') fw_coverNotify(info); } catch (ePBCV) {   }
		g_pbScheme.key = '';
		g_pbScheme.loaded = false;
		g_pbScheme.retry = 0;
		try { pbApplyScheme(); } catch (ePBPB) {   }
		try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (ePBCR) {   }
	}
	if (name === 'fw_accent') {
		var _pbAccChanged = false;
		try { if (typeof fw_accentIngest === 'function') _pbAccChanged = fw_accentIngest(info); } catch (ePBAI) { _pbAccChanged = false; }
		if (_pbAccChanged) {
			g_pbScheme.key = '';
			g_pbScheme.loaded = false;
			g_pbScheme.retry = 0;
			try { pbApplyScheme(); } catch (ePBPB2) {   }
			try { if (typeof fw_wallSensitiveRepaint === 'function') fw_wallSensitiveRepaint(30); else window.Repaint(); } catch (ePBAR2) {   }
		}
	}
    switch(name) {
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
		case "resetCache":
			g_image_cache.resetCache();
		break;		
		case "colors":
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			setOneProperty("AlbumArtProgressbar",(globalProperties.colorsMainPanel!=0));
			get_images();
			brw.repaint();
		break;
		case "resizingleft_rightsidebar":
			if(window.Name!="BottomPlaylist") g_resizing.show_resize_border = info;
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
		break;

		case "g_avoid_on_metadb_changed":
			spArmAvoidMetaChanged();
			break;

		case "libraryfilter_width":
			libraryfilter_width.value = info;
			break;
		case "rightplaylist_width":
			rightplaylist_width.value = info;
			break;
        case "FocusOnNowPlayingForce":
        case "FocusOnNowPlaying":
			if (!window.IsVisible && avoidShowNowPlaying) {
                avoidShowNowPlaying = false;
                break;
            } else if (!window.IsVisible){
				return;
			}
            let current_playing_loc = plman.GetPlayingItemLocation();
            if ((name!="FocusOnNowPlayingForce" && !current_playing_loc.IsValid) || (name!="FocusOnNowPlayingForce" && window.Name=="BottomPlaylist" && nowplayingplaylist_state.isActive()))
                break;

            if (current_playing_loc.PlaylistIndex > 0 && current_playing_loc.PlaylistIndex < plman.PlaylistCount && name=="FocusOnNowPlayingForce")
                plman.ActivePlaylist = current_playing_loc.PlaylistIndex;

            brw.setDisplayedPlaylistProperties(false);
            brw.showNowPlaying();
            avoidShowNowPlaying = true;
            if(timers.avoidShowNowPlaying) clearTimeout(timers.avoidShowNowPlaying);
            timers.avoidShowNowPlaying = setTimeout(function() {
                avoidShowNowPlaying = false;
                clearTimeout(timers.avoidShowNowPlaying);
                timers.avoidShowNowPlaying = false;
            }, 500);

            break;
		case"stopFlashNowPlaying":
			stopFlashNowPlaying();
			brw.repaint();
		break;
		case "rating_updated":
			g_rating_updated=true;
			if(properties.showRating){
				if(window.IsVisible && !timers.ratingUpdate){
					timers.ratingUpdate = setTimeout(function(){
						brw.setList();
						brw.gettags(true);
						brw.repaint();
						clearTimeout(timers.ratingUpdate);
						timers.ratingUpdate=false;
					}, 300);
				} else set_update_function("brw.setList();brw.gettags(true);brw.repaint();");
			}
		break;
		case "DiskCacheState":
			globalProperties.enableDiskCache = info;
			window.SetProperty("封面·磁盘缓存", globalProperties.enableDiskCache);
			brw.repaint();
		break;
		case "RefreshImageCover":
			g_image_cache.resetMetadb(info);
			brw.refreshThumbnails();
			brw.repaint();
		break;
		case "expand_playing_group":
			if(properties.autocollapse && properties.showGroupHeaders && brw && brw.rows && brw.rows.length){
				var sgTryExpandPlayingGroup = function(){
					var np = plman.GetPlayingItemLocation();
					if(!np.IsValid || np.PlaylistIndex != g_active_playlist) return;
					var gid = brw.getAlbumIdfromTrackId(np.PlaylistItemIndex);
					if(gid > -1 && brw.groups[gid] && brw.groups[gid].collapsed){
						brw.expand_group(gid);
						brw.setList();
						brw.scrollbar.updateScrollbar();
						brw.repaint();
					}
				};
				sgTryExpandPlayingGroup();
				timers.sgExpandPlayingGroup && clearTimeout(timers.sgExpandPlayingGroup);
				timers.sgExpandPlayingGroup = setTimeout(function(){
					sgTryExpandPlayingGroup();
					clearTimeout(timers.sgExpandPlayingGroup);
					timers.sgExpandPlayingGroup = false;
				}, 350);
			}
		break;
		case "rePopulate":
			if(window.IsVisible){
				brw.populate(true,16);
			} else {set_update_function("brw.populate(true,16)");}
		break;
		case "bio_stick_to_dark_theme":
			setOneProperty("bio_stick2darklayout",info, true);
			on_colours_changed();
			window.Repaint();
		break;
		case "layout_state":
			if(window.Name!="BottomPlaylist"){
				layout_state.value=info;
				brw.setDisplayedPlaylistProperties(true);
				get_metrics(true);
				if(properties.autocollapse && properties.showGroupHeaders) {
					brw.collapseAll(true);
				}
				on_colours_changed(true);
				brw.refreshThumbnails();
				if(layout_state.isEqual(0) && window.IsVisible) fw_notify("playlist_height",window.Height);
				if(layout_state.isEqual(1) && g_active_playlist==plman.PlayingPlaylist){
					brw.showNowPlaying(false);
				}
			}
		break;
		case "main_panel_state":
			main_panel_state.value = info;
			if(window.Name!="BottomPlaylist"){
				setShowHeaderBar();
				get_metrics();
				if(properties.enableAutoSwitchPlaylistMode){
					var old_properties_lockOnNowPlaying = properties.lockOnNowPlaying;
					if(main_panel_state.isEqual(1)){
						if(filters_panel_state.isMaximumValue()) properties.lockOnNowPlaying=false;
						else properties.lockOnNowPlaying=true;
						properties.lockOnPlaylistNamed="";
					} else if(properties.lockOnNowPlaying!=true){
						properties.lockOnNowPlaying=true;
						properties.lockOnPlaylistNamed="";
					}
					if(old_properties_lockOnNowPlaying != properties.lockOnNowPlaying){
						setOneProperty("lockOnPlaylistNamed","");
						setOneProperty("lockOnNowPlaying",properties.lockOnNowPlaying);
						brw.populate(true,22);
					}
				}
				on_colours_changed();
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
			setShowHeaderBar();
			get_metrics();
		break;
		case "trackinfosplaylist_state":
			trackinfosplaylist_state.value=info;
			setShowHeaderBar();
			get_metrics();
		break;
		case "trackinfosbio_state":
			trackinfosbio_state.value=info;
			setShowHeaderBar();
			get_metrics();
		break;
		case "trackinfoslxbox_state":
			trackinfoslxbox_state.value=info;
			setShowHeaderBar();
			get_metrics();
		break;
		case "filters_panel_state":
			filters_panel_state.value=info;
			if(properties.enableAutoSwitchPlaylistMode){
				var old_properties_lockOnNowPlaying = properties.lockOnNowPlaying;
				if(filters_panel_state.isMaximumValue()) properties.lockOnNowPlaying=false;
				else properties.lockOnNowPlaying=true;
				properties.lockOnPlaylistNamed="";
				if(old_properties_lockOnNowPlaying != properties.lockOnNowPlaying){
					setOneProperty("lockOnPlaylistNamed","");
					setOneProperty("lockOnNowPlaying",properties.lockOnNowPlaying);
					brw.populate(true,19);
				}
			}
		break;
		case "lockOnNowPlaying":
			setOneProperty("lockOnNowPlaying",info);
			setOneProperty("lockOnPlaylistNamed","");
			brw.populate(true,18);
		break;
		case "lockOnSpecificPlaylist":
			setOneProperty("lockOnPlaylistNamed",info);
			brw.populate(true,20);
		break;
		case "showGroupHeaders":
			if(sgIsBottomPlaylistInstance()) sgToggleGroupHeaders();
			break;
		case "showGroupHeaders_set":
			if(sgIsBottomPlaylistInstance()) sgToggleGroupHeaders(!!info);
			break;
		case "autoGroup_set":
			if (sgIsBottomPlaylistInstance()) sgSetAutoGroup(!!info);
		break;
		case "autoGroup_query":
			if (sgIsBottomPlaylistInstance()) sgAutoNotifyState();
		break;
		case "showGroupHeaders_query":
			if(sgIsBottomPlaylistInstance()) {
				try { fw_notify("showGroupHeaders_state_bottom", properties.showGroupHeaders); } catch (eSGQ) {   }
			}
			break;
		case "doubletrackline":
			setOneProperty("doubleRowText",!properties.doubleRowText);
			get_metrics();
			window.Repaint();
			break;
		case "autocollapse":
			if(properties.showGroupHeaders) {
				setOneProperty("autocollapse",!properties.autocollapse);
				brw.populate(false,19);
				brw.showFocusedItem();
			}
			break;
		case "collapseAll":
			brw.collapseAll(info);
			brw.showFocusedItem();
			break;
		case "cover_cache_finalized":
		break;
		case "playlist_titleformat":
			properties.TFsorting = info;
			window.SetProperty("主面板·播放列表排序格式", properties.TFsorting);
		break;
		case "WSH_panels_reload":
			reloadPanelSafe();
		break;
    };
};

function on_drag_enter() {
    g_dragndrop_status = true;
    g_dragndrop_drop_forbidden = false;
};

function on_drag_leave() {
	g_resizing.on_mouse("lbtn_up", 0, 0, null);

    g_dragndrop_status = false;
    g_dragndrop_trackId = -1;
    g_dragndrop_rowId = -1;
	g_dragndrop_bottom = false;
    brw.buttonclicked = false;
    cScrollBar.timerID && window.ClearInterval(cScrollBar.timerID);
    cScrollBar.timerID = false;
	cScrollBar.timerID1 && window.ClearInterval(cScrollBar.timerID1);
	cScrollBar.timerID1 = false;
    if(g_dragndrop_drop_forbidden) {
        g_dragndrop_drop_forbidden = false;
        window.Repaint();
    };
};

function on_drag_over(action, x, y, mask) {

    if(x == g_dragndrop_x && y == g_dragndrop_y) return true;

    if(g_active_playlist >=0 && plman.IsAutoPlaylist(g_active_playlist) && (pman.state == 0 || !pman._isHover(x, y))) {
        g_dragndrop_drop_forbidden = true;
        pman.on_mouse("move", x, y);
        window.Repaint();
        return true;
    } else
        g_dragndrop_drop_forbidden = false;

	if(properties.DropInplaylist && pman.state == 1) {
		pman.on_mouse("move", x, y);
		try{
			action.Text = "插入";
		} catch (e) {   }
		return;
	}
    g_dragndrop_trackId = -1;
    g_dragndrop_rowId = -1;
    g_dragndrop_targetPlaylistId = -1;
    g_dragndrop_bottom = false;
    brw.on_mouse("drag_over", x, y);
	try{
	} catch (e) {   }
	if(scroll > 0 && y < brw.y + ((properties.doubleRowText)?properties.rowHeight:properties.rowHeight*2)) {
		if(!brw.buttonclicked) {
			brw.buttonclicked = true;
			if(!cScrollBar.timerID1) {
				cScrollBar.timerID1 = setInterval(function () {
					on_mouse_wheel(1);
					if(scroll <= 0) {
						window.ClearInterval(cScrollBar.timerID1);
						cScrollBar.timerID1 = false;
						brw.buttonclicked = false;
						if(!dragndrop.timerID) {
							dragndrop.timerID = setTimeout(function() {
								brw.on_mouse("drag_over", g_dragndrop_x, g_dragndrop_y);
								window.Repaint();
								dragndrop.timerID && clearTimeout(dragndrop.timerID);
								dragndrop.timerID = false;
							}, 75);
						};
					};
				}, properties.drag_scroll_speed_ms);
			}
		} else {
			window.Repaint();
		}
	} else if(y > brw.y + brw.h - ((properties.doubleRowText)?properties.rowHeight:properties.rowHeight*2)) {
		if(!brw.buttonclicked) {
			brw.buttonclicked = true;
			if(!cScrollBar.timerID) {
				cScrollBar.timerID = setInterval(function () {
					on_mouse_wheel(-1);
					var sg_wheel_end = ((typeof brw.contentH == 'number' && brw.contentH > 0) ? brw.contentH : ((brw.totalRows - brw.totalRowVisible) * properties.rowHeight)) - brw.h;
					if(scroll >= sg_wheel_end) {
						window.ClearInterval(cScrollBar.timerID);
						cScrollBar.timerID = false;
						brw.buttonclicked = false;
						if(!dragndrop.timerID) {
							dragndrop.timerID = setTimeout(function() {
								brw.on_mouse("drag_over", g_dragndrop_x, g_dragndrop_y);
								window.Repaint();
								dragndrop.timerID && clearTimeout(dragndrop.timerID);
								dragndrop.timerID = false;
							}, 75);
						};
					};
				}, properties.drag_scroll_speed_ms);
			};
		} else {
			window.Repaint();
		};
	} else {
		cScrollBar.timerID1 && window.ClearInterval(cScrollBar.timerID1);
		cScrollBar.timerID1 = false;
		cScrollBar.timerID && window.ClearInterval(cScrollBar.timerID);
		cScrollBar.timerID = false;
		brw.buttonclicked = false;
		if(!dragndrop.timerID) {
			dragndrop.timerID = setTimeout(function() {
				window.Repaint();
				dragndrop.timerID && clearTimeout(dragndrop.timerID);
				dragndrop.timerID = false;
			}, 75);
		};
	};

	window.Repaint();

    g_dragndrop_x = x;
    g_dragndrop_y = y;
};

function on_drag_drop(action, x, y, mask) {
	if(action.IsInternal) {
		action.Effect = 0;		
		return;
	}
    if(brw.drag_tracks) {
		action.Effect = 0;
		on_mouse_lbtn_up(x, y);
		return;
	}
	if(pman.state == 1) {
		action.Effect = 0;
        pman.on_mouse("up", x, y);
        g_dragndrop_drop_forbidden = false;
        window.Repaint();
		return;
	}
    if(g_active_playlist >=0 && plman.IsAutoPlaylist(g_active_playlist)) {
		if(g_dragndrop_drop_forbidden) fb.ShowPopupMessage("当前播放列表是自动播放列表：无法手动向自动播放列表添加曲目。", "错误");
        g_dragndrop_drop_forbidden = false;
		action.Effect = 0;
        g_dragndrop_hover_playlistManager = false;
        window.Repaint();
        return true;
    };

	if(g_dragndrop_rowId<0 || g_dragndrop_trackId<0) return true;

    g_dragndrop_total_before = brw.list.Count;
    brw.buttonclicked = false;
    cScrollBar.timerID && window.ClearInterval(cScrollBar.timerID);
    cScrollBar.timerID = false;
    g_dragndrop_status = false;

    var total_pl = plman.PlaylistCount;

	if(g_active_playlist<0) {
		if(properties.lockOnNowPlaying){
			toPlaylistIdx = getPlaybackPlaylist();
			if(toPlaylistIdx<0){
				plman.CreatePlaylist(0, globalProperties.playing_playlist);
				toPlaylistIdx=0;
			} else plman.ClearPlaylist(toPlaylistIdx);
		} else {
			toPlaylistIdx = findSelectionPlaylist();
			if(toPlaylistIdx<0){
				plman.CreatePlaylist(0, globalProperties.selection_playlist);
				toPlaylistIdx=0;
			} else plman.ClearPlaylist(toPlaylistIdx);
		}
		if(properties.lockOnNowPlaying) {
			fw_notify("nowPlayingTrack",true);
			plman.PlayingPlaylist = toPlaylistIdx;
		} else plman.ActivePlaylist = toPlaylistIdx;
        action.Effect = 1;
		plman.UndoBackup(toPlaylistIdx);
        action.Playlist = toPlaylistIdx;
		action.ToSelect = false;
		g_dragndrop_trackId = -1;
		g_dragndrop_rowId = -1;		
		g_dragndrop_timer = setTimeout(function(){
			if(properties.lockOnNowPlaying) {
				plman.ExecutePlaylistDefaultAction(toPlaylistIdx, 0);
				fb.Stop();fb.Play();
			}
			clearTimeout(g_dragndrop_timer);
			g_dragndrop_timer = false;
			window.Repaint();
        },50);
	} else if(total_pl < 1) {
        plman.CreatePlaylist(0, "拖放的项目");
        plman.ActivePlaylist = 0;
        action.Effect = 1;
		plman.UndoBackup(plman.ActivePlaylist);
        action.Playlist = plman.ActivePlaylist;
        action.ToSelect = false;
		g_dragndrop_trackId = -1;
		g_dragndrop_rowId = -1;
    } else {
        if(g_dragndrop_bottom) {
            plman.ClearPlaylistSelection(g_active_playlist);
            action.Effect = 1;
			plman.UndoBackup(g_active_playlist);
			action.Playlist = g_active_playlist;
			brw.playlist_on_next_populate = g_active_playlist;
            action.ToSelect = false;
			g_avoid_playlist_displayed_switch = true;
			action.Base = g_dragndrop_total_before;
			g_dragndrop_trackId = -1;
			g_dragndrop_rowId = -1;			
            g_dragndrop_timer && clearTimeout(g_dragndrop_timer);
            g_dragndrop_timer = setTimeout(function(){
                plman.SetPlaylistFocusItem(g_active_playlist, g_dragndrop_total_before);
				focus_changes.collapse = true;
                clearTimeout(g_dragndrop_timer);
                g_dragndrop_timer = false;
				window.Repaint();
            },75);
        } else {
			if(brw.rows[g_dragndrop_rowId].type!=99){
				g_avoid_on_playlist_items_added = true;
				g_avoid_on_playlist_items_reordered = true;

				plman.ClearPlaylistSelection(g_active_playlist);
				action.Effect = 1;
				plman.UndoBackup(g_active_playlist);
				action.Playlist = g_active_playlist;
				brw.playlist_on_next_populate = g_active_playlist;
				action.ToSelect = false;
				g_avoid_playlist_displayed_switch = true;
				action.Base = g_dragndrop_trackId;
				g_dragndrop_trackId = -1;
				g_dragndrop_rowId = -1;				
				g_dragndrop_timer && clearTimeout(g_dragndrop_timer);
				g_dragndrop_timer = setTimeout(function(){
					var delta = (g_dragndrop_total_before - g_dragndrop_trackId) * -1;
					g_avoid_on_playlist_items_added = false;
					g_avoid_on_playlist_items_reordered = false;
					clearTimeout(g_dragndrop_timer);
					g_dragndrop_timer = false;
					window.Repaint();
				},75);
			}
        };
    };
    g_dragndrop_bottom = false;
    g_dragndrop_drop_forbidden = false;
    g_dragndrop_hover_playlistManager = false;
	brw.drag_tracks = false;
    window.Repaint();
};

function on_init() {
    window.DlgCode = 0x0004;

    properties.darklayout = setDarkLayout();
    get_font();
    get_colors();
    get_metrics();

    g_filterbox = new oFilterBox();
    g_filterbox.inputbox.visible = true;

	get_images();

	g_image_cache = new oImageCache();
	g_var_cache = new var_cache;

	g_resizing = new Resizing("rightsidebar",(window.Name!="BottomPlaylist"),false);
	g_cursor = new oCursor();
	g_tooltip = new oTooltip();

    if (g_active_playlist === null || g_active_playlist < 0) {
        g_active_playlist = (plman.ActivePlaylist >= 0) ? plman.ActivePlaylist : 0;
    }

    brw = new oBrowser("brw");
	brw.setActivePlaylist();
    try { g_focus_id = getFocusId(g_active_playlist); } catch (eFocus) { g_focus_id = 0; }
	brw.startTimer();
    pman = new oPlaylistManager("pman");

    if(fb.IsPlaying) playing_track_playcount = TF.play_count.Eval();
	g_total_seconds =  properties.tf_total_seconds.Eval(true);
	on_playback_dynamic_info_track();

    if (sgIsBottomPlaylistInstance()) {
        setTimeout(function () {
            try { fw_notify("autoGroup_query_header", true); } catch (eAGQH) {   }
        }, 0);
    }
};

on_init();
