﻿window.DrawMode = 0;
try { if (typeof themeRefreshPlaceholderImages === 'function') themeRefreshPlaceholderImages(); } catch (eDM) {   }
var managerEmptyText = {};
function managerEmptyTextHeight(gr, text, font, key) {
	if (!text) return 0;
	if (managerEmptyText.text !== text || managerEmptyText.font !== font) managerEmptyText = { text: text, font: font };
	if (managerEmptyText[key] === undefined) managerEmptyText[key] = Math.max(1, Math.ceil(gr.CalcTextHeight(text, font)));
	return managerEmptyText[key];
}
var properties = {
	panelName: 'smoothplaylistmanager',
    defaultRowHeight: window.GetProperty("属性·行高", 46),
    enableDiskCache: window.GetProperty("封面·磁盘缓存", true),
    rowHeight: window.GetProperty("属性·行高", 42),
    rowScrollStep: 3,
    drawAlternateBG: window.GetProperty("属性·交替行背景", true),
    scrollSmoothness: 2.5,
    showHeaderBar: window.GetProperty("显示项·显示顶栏", false),
    showNewPlaylistButton: window.GetProperty("显示项·显示新建播放列表按钮", true),
    defaultHeaderBarHeight: 34,
    headerBarHeight: 40,
    headerBarPaddingTop: 0,
    paddingTopDefault: 45,
    showFilterBox: window.GetProperty("属性·顶栏启用播放列表筛选框", true),
    drawUpAndDownScrollbar: window.GetProperty("属性·显示上下滚动按钮", false),
    drawItemsCounter: window.GetProperty("属性·显示条目数量", true),
	darklayout: window.GetProperty("显示·深色布局", false),
    enableTouchControl: window.GetProperty("属性·触摸控制", false),
    enableCustomColors: window.GetProperty("自定义颜色·启用", true),
	customColorTextNormal: window.GetProperty("自定义颜色·普通文字", "0-0-0"),
	customColorTextSelected: window.GetProperty("自定义颜色·选中文字", "0-0-0"),
	customColorBgNormal: window.GetProperty("自定义颜色·普通背景", "250-250-250"),
	customColorBgSelected: window.GetProperty("自定义颜色·选中背景", "015-177-255"),
	customColorHightlight: window.GetProperty("自定义颜色·高亮", "235-235-235"),
    addedRows_end_default: window.GetProperty("属性·末尾空行", 1),
    showPlaylistIcons: window.GetProperty("属性·播放列表名前显示图标", true),
    sortAlphabetically: window.GetProperty("属性·播放列表按字母排序", false),	
    filtred_playlist_idx: window.GetProperty("属性·筛选结果播放列表索引", 0),	
	panelFontAdjustement: -1,      
	emphasisOnActive: false,
	newly_added : "最近添加",
	history : "历史记录",
	top_rated : "评级最高",
	radios : "网络电台",
	most_played : "播放最多",
	podcasts : "播客",
	external_files : "外部文件",
};
var PM_RADIO_UPDATE_URLS = [
	"https://cdn.gh-proxy.org/https://raw.githubusercontent.com/dream7180/Resource/main/radio/radio.fpl",
	"https://raw.githubusercontent.com/dream7180/Resource/main/radio/radio.fpl"
];
var PM_FPL_MAGIC = [0xE1, 0xA0, 0x9C, 0x91, 0xF8, 0x3C, 0x77, 0x42, 0x85, 0x2C, 0x3B, 0xCC, 0x14, 0x01, 0xD3, 0xF2];
var pmRadioUpdating = false;
function pmRadioNotice(title, text) {
	try { if (typeof HtmlMsg === 'function') { HtmlMsg(title, text, '确定'); return; } } catch (e0) {   }
	try { fb.ShowPopupMessage(text, title); return; } catch (e1) {   }
	try { utils.MessageBox(text, title, 0, 0x40); } catch (e2) {   }
}
function pmRadioEnsureDir(dir) {
	try {
		if (typeof g_files !== 'undefined' && g_files) {
			if (!g_files.FolderExists(dir)) g_files.CreateFolder(dir);
			return;
		}
	} catch (e0) {   }
	try {
		var fso = new ActiveXObject('Scripting.FileSystemObject');
		if (!fso.FolderExists(dir)) fso.CreateFolder(dir);
	} catch (e1) {   }
}
function pmRadioDeleteFile(path) {
	if (!path) return;
	try {
		if (typeof g_files !== 'undefined' && g_files && g_files.FileExists(path)) {
			g_files.DeleteFile(path);
			return;
		}
	} catch (e0) {   }
	try {
		var fso = new ActiveXObject('Scripting.FileSystemObject');
		if (fso.FileExists(path)) fso.DeleteFile(path);
	} catch (e1) {   }
}
function pmRadioIsFplFile(path) {
	try {
		var bin = utils.ReadBinaryFile(path);
		if (!bin || bin.length < PM_FPL_MAGIC.length) return false;
		for (var i = 0; i < PM_FPL_MAGIC.length; i++) {
			if (bin[i] !== PM_FPL_MAGIC[i]) return false;
		}
		return true;
	} catch (e0) {
		return true;
	}
}
async function pmRadioDownloadFile(path) {
	if (typeof http === 'undefined' || !http || !http.DownloadAsync) throw new Error('当前 JSplitter 版本不支持异步下载');
	var lastErr = '';
	for (var i = 0; i < PM_RADIO_UPDATE_URLS.length; i++) {
		var task = null;
		try {
			pmRadioDeleteFile(path);
			task = http.DownloadAsync(PM_RADIO_UPDATE_URLS[i], path, { ConnectTimeout: 8000, Timeout: 30000 });
			var res = await task.Result;
			if (res && res.Status >= 200 && res.Status < 300) {
				if (pmRadioIsFplFile(path)) return true;
				lastErr = '下载内容不是有效的 FPL 播放列表';
				continue;
			}
			lastErr = 'HTTP ' + (res && res.Status ? res.Status : '?');
		} catch (e0) {
			lastErr = (e0 && e0.message) ? e0.message : String(e0);
			try { if (task && task.Abort) task.Abort(); } catch (e1) {   }
		}
	}
	throw new Error(lastErr || '下载失败');
}
function pmRadioWaitImport(idx, timeoutMs) {
	return new Promise(function (resolve) {
		var started = Date.now();
		var lastCount = -1;
		var stableSince = 0;
		function check() {
			var count = 0;
			try { count = plman.PlaylistItemCount(idx); } catch (e0) { count = 0; }
			var now = Date.now();
			if (count > 0) {
				if (count === lastCount) {
					if (stableSince && now - stableSince >= 300) { resolve(count); return; }
				} else {
					lastCount = count;
					stableSince = now;
				}
			}
			if (now - started >= timeoutMs) { resolve(count > 0 ? count : 0); return; }
			setTimeout(check, 100);
		}
		check();
	});
}
async function pmUpdateRadioPlaylist() {
	if (pmRadioUpdating) {
		pmRadioNotice('更新网络电台', '正在更新网络电台，请稍候…');
		return;
	}
	var targetIdx = -1;
	try { targetIdx = plman.FindPlaylist(properties.radios); } catch (eFind) { targetIdx = -1; }
	if (targetIdx >= 0) {
		var isAuto = false;
		try { isAuto = !!plman.IsAutoPlaylist(targetIdx); } catch (eAuto) { isAuto = false; }
		if (isAuto) {
			pmRadioNotice('更新网络电台', '名为「' + properties.radios + '」的是自动播放列表，无法直接更新。');
			return;
		}
	}
	pmRadioUpdating = true;
	var tmpIdx = -1;
	var prof = String(fb.ProfilePath || '').replace(/[\\\/]+$/, '');
	var saveDir = prof + '\\Eole\\eole-settings';
	var tmpPath = saveDir + '\\pm-radio-update.fpl';
	try {
		if (!prof) throw new Error('无法获取 foobar2000 配置目录');
		pmRadioEnsureDir(saveDir);
		await pmRadioDownloadFile(tmpPath);

		if (!plman) throw new Error('播放列表接口不可用');
		tmpIdx = plman.CreatePlaylist(plman.PlaylistCount, '__eole_radio_update_' + Date.now());
		if (!(tmpIdx >= 0)) throw new Error('无法创建临时播放列表');
		try { plman.AddLocations(tmpIdx, [tmpPath], false); } catch (eAdd) {
			throw new Error('导入播放列表失败：' + ((eAdd && eAdd.message) || eAdd));
		}
		var imported = await pmRadioWaitImport(tmpIdx, 15000);
		if (!(imported > 0)) throw new Error('导入的播放列表为空或格式无效');

		var handles = plman.GetPlaylistItems(tmpIdx);
		var itemCount = imported;
		try { if (handles && typeof handles.Count === 'number' && handles.Count > 0) itemCount = handles.Count; } catch (eCnt) {   }
		if (!handles || itemCount <= 0) throw new Error('读取导入条目失败');

		try { plman.RemovePlaylist(tmpIdx); } catch (eRmTmp) {   }
		tmpIdx = -1;

		var idx = -1;
		try { idx = plman.FindPlaylist(properties.radios); } catch (eFind2) { idx = -1; }
		if (idx >= 0) {
			var auto2 = false;
			try { auto2 = !!plman.IsAutoPlaylist(idx); } catch (eAuto2) { auto2 = false; }
			if (auto2) throw new Error('名为「' + properties.radios + '」的是自动播放列表，无法直接更新。');
			plman.ClearPlaylist(idx);
			plman.InsertPlaylistItems(idx, 0, handles, false);
		} else {
			idx = plman.CreatePlaylist(plman.PlaylistCount, properties.radios);
			if (!(idx >= 0)) throw new Error('无法创建「' + properties.radios + '」播放列表');
			plman.InsertPlaylistItems(idx, 0, handles, false);
			try { plman.ActivePlaylist = idx; } catch (eAct) {   }
		}
		try { if (typeof brw !== 'undefined' && brw) { brw.populate(false, 4, false); brw.repaint(); } } catch (eUi) {   }
		try { window.Repaint(); } catch (eRp) {   }
		pmRadioNotice('更新网络电台', '已更新「' + properties.radios + '」播放列表，共 ' + itemCount + ' 首。');
	} catch (eUpd) {
		pmRadioNotice('更新网络电台', '更新失败：' + ((eUpd && eUpd.message) || eUpd));
	} finally {
		if (tmpIdx >= 0) { try { plman.RemovePlaylist(tmpIdx); } catch (eRm) {   } }
		pmRadioDeleteFile(tmpPath);
		pmRadioUpdating = false;
	}
}
var cover = {
    nocover_img: themePlaceholderImage("nocover.png"),
    stream_img: themePlaceholderImage("stream.png"),
};

var update_size = true;
var first_on_size = true;

var g_rightClickedIndex = -1;
var Update_Required_function = "";
var avoidDbleClick = avoidDbleClickTimer = false;

cPlaylistManager = {
    playlist_switch_pending: false,
    drag_clicked: false,
    drag_droped: false,
    drag_x: -1,
    drag_y: -1,
    drag_source_id: -1,
    drag_target_id: -1,
    inputbox_w: 0,
    inputbox_h: 0
};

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
    enabled: window.GetProperty("属性·启用筛选框", true),
    default_w: 120,
    default_h: 18,
    x: 10,
    y: 2,
    w: 120,
    h: 20
};

cColumns = {
    dateWidth: 0,
    albumArtistWidth: 0,
    titleWidth: 0,
    genreWidth: 0
};

images = {};
images_inverse = {}

blink = {
    x: 0,
    y: 0,
    totaltracks: 0,
    id: -1,
    counter: -1,
    timer: false
};

timers = {
    mouseWheel: false,
    saveCover: false,
    mouseDown: false,
    movePlaylist: false,
    deletePlaylist: false,
    rightClick: false,
    addPlaylistDone: false,
	sendManagerHeight:false
};

var pmGroups = [];
var pmGroupMap = {};
var pmGroupsLoaded = false;
function pmUiScale() {
	var adj = Number(globalProperties.fontAdjustement || 0);
	var base = g_fsize - adj;
	if(!(base > 8)) base = g_fsize || 15;
	var s = g_fsize / base;
	try {
		var d = (typeof eoleFactor === 'function') ? eoleFactor() : 1;
		if(d > s) s = d;
	} catch(ePMS) {   }
	if(!(s > 0.5)) s = 0.5;
	if(s > 3) s = 3;
	return s;
}
function get_pm_mdl2_font() {
	var size = Math.max(12, Math.round(16 * pmUiScale()));
	return buttonGlyphFont(size);
}

var PM_ICON_GLYPHS = {
	icon_normal_pl: 0xE8FD,
	icon_normal_pl_sel: 0xE8FD,
	icon_normal_pl_playing: 0xE90B,
	icon_normal_pl_playing_sel: 0xE90B,
	icon_auto_pl: 0xF2CE,
	icon_auto_pl_sel: 0xE71D,
	icon_auto_pl_playing: 0xE90B,
	icon_auto_pl_playing_sel: 0xE90B,
	create_playlist: 0xE710,
	newly_added_icon: 0xE787,
	top_rated: 0xE734,
	history_icon: 0xE81C,
	whole_library_icon: 0xE8F1,
	library_icon: 0xE8B9,
	library_playback_icon: 0xE8A4,
	radios_icon: 0xE93E,
	most_played_icon: 0xE7BC,
	podcasts_icon: 0xE720,
	external_files_icon: 0xE8E6,
	search_icon: 0xE721
};
function pmIcon(cp) {
	var s = pmUiScale();
	return { glyph: cp, Width: Math.max(12, Math.round(27 * s)), Height: Math.max(12, Math.round(25 * s)) };
}
function get_pm_icon_font() {
	var size = Math.max(10, Math.round(16 * pmUiScale()));
	return buttonGlyphFont(size);
}
function get_pm_search_font() {
	var size = Math.max(10, Math.round(14 * pmUiScale()));
	return buttonGlyphFont(size);
}

function pmLoadGroups() {
	if(pmGroupsLoaded) return;
	pmGroupsLoaded = true;
	try {
		var raw = window.GetProperty("分组·数据", "");
		if(raw && raw.length > 2) {
			var obj = JSON.parse(raw);
			pmGroups = (obj && obj.groups && obj.groups.length) ? obj.groups : [];
			pmGroupMap = (obj && obj.map) ? obj.map : {};
		}
	} catch(ePL) {
		pmGroups = [];
		pmGroupMap = {};
	}
	pmSanitizeGroups();
}
function pmSaveGroups() {
	try {
		window.SetProperty("分组·数据", JSON.stringify({ groups: pmGroups, map: pmGroupMap }));
	} catch (ePS) {   }
}
function pmFindGroup(gid) {
	for(var i = 0; i < pmGroups.length; i++) {
		if(pmGroups[i].id === gid) return pmGroups[i];
	}
	return null;
}
function pmNewGroupId() {
	return "pg_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
}
function pmUniqueGroupName(base) {
	var name = base;
	var n = 2;
	while(pmGroupNameTaken(name)) { name = base + " " + n; n++; }
	return name;
}
function pmGroupNameTaken(name) {
	for(var i = 0; i < pmGroups.length; i++) {
		if(pmGroups[i].name === name) return true;
	}
	return false;
}
function pmGroupMembers(gid) {
	var arr = [];
	for(var i = 0; i < plman.PlaylistCount; i++) {
		if(pmGroupMap[plman.GetGUID(i)] === gid) arr.push(i);
	}
	return arr;
}
function pmFindPlaylistIndexByGuid(guid) {
	for(var i = 0; i < plman.PlaylistCount; i++) {
		if(plman.GetGUID(i) === guid) return i;
	}
	return -1;
}
function pmSanitizeGroups() {
	var alive = {};
	for(var i = 0; i < plman.PlaylistCount; i++) alive[plman.GetGUID(i)] = true;
	for(var guid in pmGroupMap) {
		if(!alive[guid]) delete pmGroupMap[guid];
	}
	for(var gi = pmGroups.length - 1; gi >= 0; gi--) {
		if(!pmGroups[gi] || typeof pmGroups[gi].name !== "string") pmGroups.splice(gi, 1);
	}
}
function pmAddGroup(name, anchorIdx) {
	var g = { id: pmNewGroupId(), name: pmUniqueGroupName(name || "新分组"), collapsed: false };
	pmGroups.push(g);
	if(typeof anchorIdx === "number" && anchorIdx >= 0 && anchorIdx < plman.PlaylistCount) {
		pmGroupMap[plman.GetGUID(anchorIdx)] = g.id;
	}
	pmSaveGroups();
	return g;
}
function pmRemoveGroup(gid) {
	for(var i = pmGroups.length - 1; i >= 0; i--) {
		if(pmGroups[i].id === gid) pmGroups.splice(i, 1);
	}
	for(var guid in pmGroupMap) {
		if(pmGroupMap[guid] === gid) delete pmGroupMap[guid];
	}
	pmSaveGroups();
}
function pmSetCollapsed(gid, state) {
	var g = pmFindGroup(gid);
	if(g) { g.collapsed = !!state; pmSaveGroups(); }
}
function pmToggleCollapsed(gid) {
	var g = pmFindGroup(gid);
	if(g) { g.collapsed = !g.collapsed; pmSaveGroups(); }
}
function pmMoveIntoGroup(rowIdxList, gid) {
	var moved = false;
	for(var i = 0; i < rowIdxList.length; i++) {
		var idx = rowIdxList[i];
		if(idx < 0 || idx >= plman.PlaylistCount) continue;
		var guid = plman.GetGUID(idx);
		if(pmGroupMap[guid] !== gid) { pmGroupMap[guid] = gid; moved = true; }
	}
	if(moved) pmSaveGroups();
	return moved;
}
function pmRemoveFromGroup(rowIdxList) {
	var moved = false;
	for(var i = 0; i < rowIdxList.length; i++) {
		var idx = rowIdxList[i];
		if(idx < 0 || idx >= plman.PlaylistCount) continue;
		var guid = plman.GetGUID(idx);
		if(pmGroupMap[guid]) { delete pmGroupMap[guid]; moved = true; }
	}
	if(moved) pmSaveGroups();
	return moved;
}
function CreateAutoPlaylist(pl_place, pl_name, query) {
	try {
		result = utils.InputBox(window.ID, "为您的播放列表命名。", "新建自动播放列表", "新建自动播放列表", true);
		if (result){
			if (result == "") {
				plman.CreateAutoPlaylist(pl_place, "新建自动播放列表", query);
			} else plman.CreateAutoPlaylist(pl_place, result, query);
			on_playlist_switch();
			plman.ShowAutoPlaylistUI(plman.PlaylistCount-1);
		}
	} catch (e) {
	}
}

function DeletePlaylist(delete_pid) {
	this.delete_pid = delete_pid;
    var parent = this;

	delete_confirmation = (status, confirmed) => {
		if(confirmed){

			brw.delete_pending = true;
			timers.deletePlaylist = setTimeout(function(){
				timers.deletePlaylist && clearTimeout(timers.deletePlaylist);
				timers.deletePlaylist = false;
			}, 150);
			var updateActivePlaylist = (brw.selectedRow == brw.getRowIdFromIdx(plman.ActivePlaylist) || plman.ActivePlaylist == parent.delete_pid);
			var row = brw.getRowIdFromIdx(parent.delete_pid);
			plman.RemovePlaylistSwitch(parent.delete_pid);
			if(row < brw.rowsCount - 1) {
				brw.selectedRow = row;
			} else if(row > 0) {
				brw.selectedRow = row - 1;
			};
			if(updateActivePlaylist) {
				if(row < brw.rowsCount - 1) {
					var new_active_playlist = parent.delete_pid;					 
				} else if(row > 0) {
					var new_active_playlist = parent.delete_pid - 1;
				};
				var direction = -1;
				while(ExcludePlaylist(plman.GetPlaylistName(new_active_playlist))){
					if(new_active_playlist==0) direction=1;
					new_active_playlist = new_active_playlist + direction;
				}			
				if(new_active_playlist>=0 && new_active_playlist<=brw.rowsCount - 1) plman.ActivePlaylist = new_active_playlist;
			};
		}
	};

	parsed_tabname = plman.GetPlaylistName(delete_pid);
	HtmlDialog("删除此播放列表", "删除播放列表 '"+parsed_tabname+"' 吗？", '是', '否', delete_confirmation);
}

var oPlaylistRow = function(idx, rowId, name) {
    this.idx = idx;
    this.rowId = rowId;
    this.name = (name !== undefined && name !== null) ? name : ((idx >= 0) ? plman.GetPlaylistName(idx) : "");
	this.update_count_flag = false;
	try {
		if(idx>=0)
			this.isAutoPlaylist = plman.IsAutoPlaylist(idx);
		else this.isAutoPlaylist = false;
	} catch(e){
		this.isAutoPlaylist = false;
	}
	try {
		if(idx>=0)
			this.item_count = plman.PlaylistItemCount(idx);
		else this.item_count = 0;
	} catch(e){
		this.item_count = 0;
	}
	this.getCount = function() {
		if(this.update_count_flag) {
			this.update_count_flag = false;			
			this.update_count();
		} 
		return this.item_count;
	}
	this.update_count = function() {
		if(!window.IsVisible) this.update_count_flag = true;
		else this.item_count = plman.PlaylistItemCount(idx);
	}
	this.setIcon = function() {
		if(this.groupId) {
			this.icon = pmIcon(0xE8C5);
			this.icon_inverse = pmIcon(0xE8C5);
			return;
		}
		this.icon = playlistName2icon(this.name, this.isAutoPlaylist, images);
		this.icon_inverse = playlistName2icon(this.name, this.isAutoPlaylist, images_inverse);
	}
	this.setIcon();
};

oFilterBox = function() {
	this.empty_txt_width = -1;
	this.images = {
        resetIcon_off: null,
        resetIcon_ov: null
	};

    this.getImages = function() {
		var gb;
        var w = Math.round(18 * g_zoom_percent / 100);

		this.images.search_icon = gdi.CreateImage(27, 25);
		this.search_bt = new button(this.images.search_icon, this.images.search_icon, this.images.search_icon,"search_bt", "筛选播放列表");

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

        this.reset_bt = new button(this.images.resetIcon_off, this.images.resetIcon_ov, this.images.resetIcon_dn,"reset_bt","重置筛选");
	};
	this.getImages();
	this.on_init = function() {
		this.inputbox = new oInputbox(cFilterBox.w, cFilterBox.h, "", "播放列表...", colors.normal_txt, 0, 0, colors.selected_bg, g_sendResponse, "brw", undefined, "g_font.plus1");
        this.inputbox.autovalidation = true;
    };
	this.on_init();
    this.onFontChanged = function() {
		this.inputbox.onFontChanged();
	}
    this.reset_colors = function() {
        this.inputbox.textcolor = colors.normal_txt;
        this.inputbox.backselectioncolor = colors.selected_bg;
    };
    this.setSize = function(w, h, font_size) {
        this.inputbox.setSize(w, h, font_size);
        this.getImages();
    };
    this.clearInputbox = function() {
        if(this.inputbox.text.length > 0) {
            this.inputbox.text = "";
            this.inputbox.offset = 0;
            filter_text = "";
        };
    };
	this.resetSearch = function() {
		if(this.inputbox.text.length > 0) {
			this.inputbox.text = "";
			this.inputbox.offset = 0;
			g_sendResponse();
		}
	}
	this.draw = function(gr, x, y) {
        var bx = x;
		var by = y + properties.headerBarPaddingTop;
        var bw = this.inputbox.w + Math.round(44 * g_zoom_percent / 100);
        if(this.inputbox.text.length > 0) {
            this.reset_bt.draw(gr, bx+2, by+1, 255);
        } else {
			this.search_bt.draw(gr, bx, by-2, 255);
			var gfn = get_pm_search_font();
			if(gfn) gr.DrawText("\uE721", gfn, this.search_bt.state==ButtonStates.hover?colors.full_txt:colors.normal_txt, this.search_bt.x, this.search_bt.y, this.search_bt.w, this.search_bt.h, 0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
        };
		this.inputbox.draw(gr, bx+Math.round(22 * g_zoom_percent / 100)+7, by, 0, 0);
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
                        this.inputbox.text = "";
                        this.inputbox.offset = 0;
                        g_sendResponse();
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
    this.color_bg = colors.lightgrey_bg;
    this.color_txt = colors.normal_txt;

    if(this.themed) {
        this.theme = window.CreateThemeManager("scrollbar");
    } else {
        this.theme = false;
    };

    this.setNewColors = function() {
        this.color_bg = colors.lightgrey_bg;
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
        if(this.themed) {
            try {
                this.theme.SetPartAndStateId(6, 1);
                this.theme.DrawThemeBackground(gr, this.x, this.y, this.w, this.h);
            } catch (e) {
            };
        } else {
        };
        if(cScrollBar.visible) this.buttons[this.buttonType.cursor].draw(gr, this.x, this.cursory, 255);
        if(this.showButtons && properties.drawUpAndDownScrollbar) {
            this.buttons[this.buttonType.up].draw(gr, this.x, this.y, 255);
            this.buttons[this.buttonType.down].draw(gr, this.x, this.areay + this.areah, 255);
        };
    };

    this.updateScrollbar = function() {
        var prev_cursorh = this.cursorh;
        this.total = (brw.rowsCount+properties.addedRows_end);
        this.rowh = properties.rowHeight;
        this.totalh = this.total * this.rowh;
        cScrollBar.visible = (this.totalh > brw.h+5);
        this.cursorw = cScrollBar.activeWidth;
        if(this.total > 0) {
            this.cursorh = Math.round((brw.h / this.totalh) * this.areah);
            if(this.cursorh < cScrollBar.minCursorHeight) this.cursorh = cScrollBar.minCursorHeight;
			if(this.cursorh > cScrollBar.maxCursorHeight) this.cursorh = cScrollBar.maxCursorHeight;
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
        this.x = Math.max(brw.x, brw.x + brw.w - cScrollBar.activeWidth - 10);
        this.y = brw.y - properties.headerBarHeight*0;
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

oBrowser = function(name) {
    this.name = name;
    this.rows = [];
    this.SHIFT_start_id = null;
    this.SHIFT_count = 0;
    this.scrollbar = new oScrollbar(themed = cScrollBar.themed);
    this.keypressed = false;
    this.inputbox = null;
    this.inputboxID = -1;
    this.selectedRow = 0;
	this.playing_icon_x = 0;
	this.playing_icon_y = 0;
	this.playing_icon_w = 0;
	this.playing_icon_h = 0;
	this.filter_results = -1;
    this.launch_populate = function() {
        var launch_timer = setTimeout(function(){
            brw.populate(is_first_populate = true, 2, reset_scroll = true);
            launch_timer && clearTimeout(launch_timer);
            launch_timer = false;
        }, 50);
    };

    this.repaint = () => {
        if (!window.IsVisible) {
            return;
        }
        repaint_main1 = repaint_main2;
    };

    this.setSize = (x, y, w, h) => {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.marginLR = 0;
        this.paddingLeft = 8;
        this.paddingRight = 10 + 10 + 5; // 与 LibraryFilter 一致：滚动条可见悬停条右侧留 5px（固定预留不随视觉宽度变化）
        this.totalRows = Math.ceil(this.h / properties.rowHeight);
        this.totalRowsVis = Math.floor(this.h / properties.rowHeight);

        this.getlimits();

        g_filterbox.setSize(ww, cFilterBox.h+2, g_fsize+1);

        if(this.inputboxID > -1) {
            var rh = properties.rowHeight - 10;
            var tw = this.w - rh - 10;
            this.inputbox && this.inputbox.setSize(tw, rh, g_fsize+1);
        };

        this.scrollbar.setSize();

        scroll = Math.round(scroll / properties.rowHeight) * properties.rowHeight;
        scroll = check_scroll(scroll);
        scroll_ = scroll;

        this.scrollbar.updateScrollbar();
    };
	this.sort = () => {
		sortPlaylistAlphabetically = (a,b) => {
			if(a.name < b.name) return -1;
			if(a.name > b.name) return 1;
			return 0;
		}		
		g_avoid_on_playlists_changed = true;
		var real_rows = [];
		for(var s = 0; s < this.rows.length; s++) {
			var sr = this.rows[s];
			if(sr.isGroup || sr.idx < 0) continue;
			real_rows.push(sr);
		}
		real_rows.sort(sortPlaylistAlphabetically);
		var guids = [];
		for(var q = 0; q < real_rows.length; q++) guids.push(plman.GetGUID(real_rows[q].idx));
		for(var i2 = 0; i2 < guids.length; i2++) {
			var cur_i = pmFindPlaylistIndexByGuid(guids[i2]);
			if(cur_i >= 0 && cur_i !== i2) plman.MovePlaylist(cur_i, i2);
		}
		this.populate(true,14);
	}
    this.init_groups = () => {
        var rowId = 0;
        this.previous_playlistCount = plman.PlaylistCount;
		this.rows.splice(0, this.rows.length);
        pmLoadGroups();
        pmSanitizeGroups();
        var str_filter = process_string(filter_text);
        var has_filter = str_filter.length > 0;

		if(properties.showNewPlaylistButton) {
			this.rows.push(new oPlaylistRow(-1, rowId, globalProperties.create_playlist));
			rowId++;
		}

        var blockMembers = {};
        var blockMatch = {};
        var loose = [];
        var i, name, gid;
        for(var g = 0; g < pmGroups.length; g++) {
            blockMembers[pmGroups[g].id] = [];
            blockMatch[pmGroups[g].id] = !has_filter || match(pmGroups[g].name, str_filter);
        }
        for(i = 0; i < plman.PlaylistCount; i++) {
            name = plman.GetPlaylistName(i);
            if(name == globalProperties.filter_playlist) this.filter_results = i;
            if(ExcludePlaylist(name)) continue;
            var name_ok = !has_filter || match(name, str_filter);
            gid = pmGroupMap[plman.GetGUID(i)];
            if(gid && pmFindGroup(gid)) {
                if(name_ok || blockMatch[gid]) blockMembers[gid].push(i);
            } else if(name_ok) {
                loose.push(i);
            }
        }

        var emitted = {};
        var loose_set = {};
        for(var l = 0; l < loose.length; l++) loose_set[loose[l]] = true;
        for(i = 0; i < plman.PlaylistCount; i++) {
            name = plman.GetPlaylistName(i);
            if(ExcludePlaylist(name)) continue;
            gid = pmGroupMap[plman.GetGUID(i)];
            if(gid && pmFindGroup(gid)) {
                if(emitted[gid]) continue;
                emitted[gid] = true;
                if(has_filter && !blockMatch[gid] && (!blockMembers[gid] || blockMembers[gid].length === 0)) continue;
                var grp = pmFindGroup(gid);
                var header = new oPlaylistRow(-1, rowId, grp.name);
                header.isGroup = true;
                header.groupId = grp.id;
                header.isExpanded = !grp.collapsed;
                header.groupTrackCount = 0;
                var all_members = pmGroupMembers(gid);
                for(var am = 0; am < all_members.length; am++) {
                    header.groupTrackCount += plman.PlaylistItemCount(all_members[am]);
                }
                this.rows.push(header);
                rowId++;
                if(grp.collapsed) continue;
                var mem = blockMembers[gid] || [];
                for(var m = 0; m < mem.length; m++) {
                    var midx = mem[m];
                    var mn = plman.GetPlaylistName(midx);
                    if(ExcludePlaylist(mn)) continue;
                    var prow = new oPlaylistRow(midx, rowId, mn);
                    prow.level = 1;
                    prow.groupId = gid;
                    prow.setIcon();
                    this.rows.push(prow);
                    rowId++;
                }
            } else if(loose_set[i]) {
                this.rows.push(new oPlaylistRow(i, rowId, plman.GetPlaylistName(i)));
                rowId++;
            }
        }
        for(var eg = 0; eg < pmGroups.length; eg++) {
            var egid = pmGroups[eg].id;
            if(emitted[egid]) continue;
            if(has_filter && !blockMatch[egid]) continue;
            var eheader = new oPlaylistRow(-1, rowId, pmGroups[eg].name);
            eheader.isGroup = true;
            eheader.groupId = egid;
            eheader.isExpanded = !pmGroups[eg].collapsed;
            eheader.groupTrackCount = 0;
            this.rows.push(eheader);
            rowId++;
            emitted[egid] = true;
        }

        this.rowsCount = rowId;
        this.getlimits();
    };

    this.getlimits = () => {
        if(this.rowsCount <= this.totalRowsVis) {
            var start_ = 0;
            var end_ = this.rowsCount - 1;
        } else {
            if(scroll_ < 0) scroll_ = scroll;
            var start_ = Math.round(scroll_ / properties.rowHeight + 0.4);
            var end_ = start_ + this.totalRows;
            start_ = start_ > 0 ? start_ - 1 : start_;
            if(start_ < 0) start_ = 0;
            if(end_ >= this.rows.length) end_ = this.rows.length - 1;
        };
        g_start_ = start_;
        g_end_ = end_;
    };

    this.populate = (is_first_populate, call_id, reset_scroll) => {
        this.init_groups();
		if(this.selectedRow > this.rowsCount) this.selectedRow = this.getRowIdFromIdx(plman.ActivePlaylist);		
        if(reset_scroll) scroll = scroll_ = 0;
        this.scrollbar.updateScrollbar();
        this.repaint();
        g_first_populate_done = true;
		Update_Required_function = "";
    };

    this.settleScrollForClick = function() {
        if (Math.abs(scroll - scroll_) >= 2) {
            scroll = check_scroll(scroll_);
            scroll_ = scroll;
            this.scrollbar.updateScrollbar();
        }
    };

    this.getRowIdFromIdx = (idx) => {
        var total = this.rows.length;
        var rowId = -1;
        if(plman.PlaylistCount > 0) {
            for(var i=0; i < total; i++) {
                if(this.rows[i].idx == idx) {
                    rowId = i;
                    break;
                };
            };
        };
        return rowId;
    };
    this.setIcons = () => {
        var total = this.rows.length;
		for(var i=0; i < total; i++) {
			this.rows[i].setIcon();
		};
    };
    this.isVisiblePlaylist = (idx) => {
        var rowId = this.getRowIdFromIdx(idx);
        var offset_active_pl = properties.rowHeight * rowId;
        var viewScroll = scroll_;
        if(offset_active_pl < viewScroll - 0.5 || offset_active_pl + properties.rowHeight > viewScroll + this.h + 0.5) {
            return false;
        } else {
            return true;
        };
    };

    this.showSelectedPlaylist = () => {
        var rowId = brw.selectedRow;
        if(rowId < 0) rowId = this.getRowIdFromIdx(plman.ActivePlaylist);
        if(rowId < 0) return;
        if(rowId < g_start_ || rowId > g_end_) {
            scroll = (rowId - Math.floor(this.totalRowsVis / 2)) * properties.rowHeight;
            scroll = check_scroll(scroll);
            this.scrollbar.updateScrollbar();
        };
    };

    this.showActivePlaylist = () => {
        var rowId = this.getRowIdFromIdx(plman.ActivePlaylist);

        if(!this.isVisiblePlaylist(plman.ActivePlaylist)) {
            scroll = (rowId - Math.floor(this.totalRowsVis / 2)) * properties.rowHeight;
            scroll = check_scroll(scroll);
            this.scrollbar.updateScrollbar();
        };
    };

	this.FindPlayingPlaylist = () => {
		if(!fb.IsPlaying) this.PlayingPlaylist = -1;
		this.PlayingPlaylist = this.getRowIdFromIdx(plman.PlayingPlaylist);
	};
	this.drawGroupHeader = function(gr, ax, ay, aw, ah, i) {
		var row = this.rows[i];
		if(i % 2 == 0 && properties.drawAlternateBG) {
			gr.FillSolidRect(ax, ay, aw, ah, colors.alternate_row);
		}
		if((((g_rightClickedIndex > -1 && g_rightClickedIndex == i) || i == this.activeRow) && !(this.scrollbar.cursorDrag || this.scrollbar.cursorHover) && !g_dragndrop_status && !(cPlaylistManager.drag_clicked && cPlaylistManager.drag_source_id!=i)) || (cPlaylistManager.drag_clicked && cPlaylistManager.drag_source_id==i && !g_dragndrop_status)) {
			gr.FillSolidRect(ax, ay, colors.width_marker_hover_item, ah, colors.marker_hover_item);
		}
		gr.FillSolidRect(ax + this.paddingLeft, ay + ah - 1, aw - this.paddingLeft - this.paddingRight, 1, colors.alternate_row);
		var tri = row.isExpanded ? "\uE8C4" : "\uE92F";
		var f = get_pm_mdl2_font();
		var tri_x = ax + this.paddingLeft + 2;
		var tri_box = Math.max(14, Math.round(20 * pmUiScale()));
		var tx = ax + this.paddingLeft + tri_box + 8;
		if(f) {
			var tri_y = ay + Math.round((ah - tri_box) / 2) + 1;
			gr.DrawText(tri, f, colors.normal_txt, tri_x, tri_y, tri_box, tri_box, 0x00000001 | 0x00000004 | 0x00000020 | 0x00000010);
		}
		var count_txt = (row.groupTrackCount || 0) + "";
		var cw = gr.CalcTextWidth(count_txt, g_font.min2);
		var name_w = aw - tx - this.paddingRight - (properties.drawItemsCounter ? (cw + 8) : 0);
		gr.DrawText(row.name, g_font.boldplus1, colors.normal_txt, tx, ay, name_w, ah, 0x00000004 | 0x00000020 | 0x00008000 | 0x00000010);
		if(properties.drawItemsCounter) {
			gr.DrawText(count_txt, g_font.min2, colors.faded_txt, ax + aw - cw - this.paddingRight - 2, ay, cw + 2, ah, 0x00000002 | 0x00000004 | 0x00000020 | 0x00000010);
		}
	};

    this.draw = function(gr) {

        if(cPlaylistManager.playlist_switch_pending) {
            g_cursor.setCursor(IDC_ARROW,39);
            cPlaylistManager.playlist_switch_pending = false;
        };

        if(repaint_main || !repaintforced){
            repaint_main = false;
            repaintforced = false;

			var ax = this.marginLR;
			var ay = 0;
			var aw = this.w;
			var ah = properties.rowHeight;
			var g = 0;
			gr.SetTextRenderingHint(globalProperties.TextRendering);

            if(this.rows.length > 0) {
				headerBarFix = (properties.showHeaderBar)?1:0;
                for(var i = g_start_;i <= g_end_;i++){
                    var is_active = false;
                    ay = Math.floor(this.y + (i * ah) - scroll_);
                    this.rows[i].x = ax;
                    this.rows[i].y = ay;
					if(ay >= this.y && ay < this.y + this.h) {
                        if(this.rows[i].isGroup) {
                            this.drawGroupHeader(gr, ax, ay, aw, ah, i);
                            continue;
                        }
						if(i % 2 == 0 && properties.drawAlternateBG && !(this.rows[i].idx == plman.ActivePlaylist)) {
							gr.FillSolidRect(ax, ay, aw, ah, colors.alternate_row);
						};

                        if(this.rows[i].idx == plman.ActivePlaylist || (i==g_rightClickedIndex && g_rightClickedIndex > -1) || (this.rows[i].idx == properties.filtred_playlist_idx && properties.filtred_playlist_idx>-1 && plman.ActivePlaylist==this.filter_results)) {
                            gr.FillSolidRect(ax, ay, aw, ah, colors.selected_item_bg);
							if(i>0 ){
							gr.FillSolidRect(ax, ay, aw-1-colors.track_gradient_size-colors.padding_gradient, 1, colors.selected_item_line);
							if(colors.track_gradient_size) gr.FillGradRect(ax+aw-colors.track_gradient_size-colors.padding_gradient-1, ay, colors.track_gradient_size, 1, 0, colors.selected_item_line, colors.selected_item_line_off, 1.0);
							}
							gr.FillSolidRect(ax, ay+ah-1, aw-1-colors.track_gradient_size-colors.padding_gradient, 1, colors.selected_item_line);
							if(colors.track_gradient_size) gr.FillGradRect(ax+aw-colors.track_gradient_size-colors.padding_gradient-1, ay+ah-1, colors.track_gradient_size, 1, 0, colors.selected_item_line, colors.selected_item_line_off, 1.0);

							is_active = true;
                        };

                        if((((g_rightClickedIndex > -1 && g_rightClickedIndex == i) || i == this.activeRow) && !(this.scrollbar.cursorDrag || this.scrollbar.cursorHover) && !g_dragndrop_status && !(cPlaylistManager.drag_clicked && cPlaylistManager.drag_source_id!=i)) ||  (cPlaylistManager.drag_clicked && cPlaylistManager.drag_source_id==i && !g_dragndrop_status)) {
							gr.FillSolidRect(ax, ay, colors.width_marker_hover_item, ah, colors.marker_hover_item);
                        };

                        if(cPlaylistManager.drag_target_id == i) {
                            if(cPlaylistManager.drag_target_id > cPlaylistManager.drag_source_id) {
                                gr.FillSolidRect(ax, ay + properties.rowHeight - 2, aw-1, 2, colors.dragdrop_marker_line);
                            } else if(cPlaylistManager.drag_target_id < cPlaylistManager.drag_source_id) {
                                gr.FillSolidRect(ax, ay + 1, aw-1, 2, colors.dragdrop_marker_line);
                            };
                        };

                        if(g_dragndrop_status && i == g_dragndrop_targetPlaylistId) {
							if(!this.rows[i].isAutoPlaylist){
								gr.FillSolidRect(ax, ay, aw, ah, colors.dragdrop_bg_selected_item);
								gr.FillSolidRect(ax, ay, aw, 1, colors.dragdrop_line_selected_item);
								gr.FillSolidRect(ax, ay+ah-1, aw, 1, colors.dragdrop_line_selected_item);
							} else {
								gr.FillSolidRect(ax, ay, aw, ah, colors.dragdrop_disabled_item);
							}
                        }

                        if(blink.counter > -1) {
                            if(i == blink.id && !this.rows[i].isAutoPlaylist) {
                                if(blink.counter <= 7 && blink.counter % 2 == 0) {
									gr.FillSolidRect(ax, ay, aw, ah, colors.dragdrop_bg_selected_item);
									gr.FillSolidRect(ax, ay, aw, 1, colors.dragdrop_line_selected_item);
									gr.FillSolidRect(ax, ay+ah-1, aw, 1, colors.dragdrop_line_selected_item);
                                };
                            };
                        };

                        if(ay >= (0 - ah) && ay < this.y + this.h) {

							if(fb.IsPlaying && (this.rows[i].idx == plman.PlayingPlaylist || (this.rows[i].idx == properties.filtred_playlist_idx && properties.filtred_playlist_idx>-1 && plman.PlayingPlaylist==this.filter_results)) && this.rows[i].idx>=0) {
                                var font = g_font.boldplus1;
								var _npFrame = Math.abs(Math.floor(g_seconds || 0)) % 3;
								if(is_active && properties.emphasisOnActive)
									var playlist_icon = _npFrame === 0 ? images_inverse.now_playing_0 : (_npFrame === 1 ? images_inverse.now_playing_1 : images_inverse.now_playing_2);
								else
									var playlist_icon = _npFrame === 0 ? images.now_playing_0 : (_npFrame === 1 ? images.now_playing_1 : images.now_playing_2);
								icon_x = ax+this.paddingLeft+1;
								icon_y = ay+Math.round(ah/2-playlist_icon.Height/2)-2;
								icon_w = playlist_icon.Width;
								icon_h = playlist_icon.Height;
								this.playing_icon_x = icon_x;
								this.playing_icon_y = icon_y;
								this.playing_icon_w = icon_w;
								this.playing_icon_h = icon_h;
                            } else {
                                var font = g_font.plus1;
								if(is_active && properties.emphasisOnActive)
									var playlist_icon = this.rows[i].icon_inverse;
								else
									var playlist_icon = this.rows[i].icon;
								icon_x = ax+this.paddingLeft;
								icon_y = ay+Math.round(ah/2-playlist_icon.Height/2)-1;
								icon_w = playlist_icon.Width;
								icon_h = playlist_icon.Height;
                            };

							if(properties.showPlaylistIcons){
								if(is_active && properties.emphasisOnActive) {
									gr.FillSolidRect(icon_x, icon_y, icon_w, icon_h, colors.marker_hover_item);
								}
								var rh = this.rows[i].icon.Width;
								if(playlist_icon && playlist_icon.glyph) {
									var gcol = is_active ? colors.full_txt : colors.normal_txt;
									if(is_active && properties.emphasisOnActive) gcol = properties.darklayout ? GetGrey(0) : GetGrey(255);
									var gfn = get_pm_icon_font();
									if(gfn) gr.DrawText(String.fromCharCode(playlist_icon.glyph), gfn, gcol, icon_x, icon_y, icon_w, icon_h, 0x00000001 | 0x00000004 | 0x00000020 | 0x00000800);
								} else {
									gr.DrawImage(playlist_icon, icon_x, icon_y, icon_w, icon_h, 0, 0, icon_w, icon_h, 0, is_active?255: colors.icon_opacity);
								}
							} else var rh = 0;

                            var track_name_part = this.rows[i].name;
                            var track_total_part = this.rows[i].getCount();

                            cColumns.track_name_part = gr.CalcTextWidth(track_name_part, font) + 15;
							if(properties.drawItemsCounter && this.rows[i].idx !=-1)
								cColumns.track_total_part = gr.CalcTextWidth(track_total_part, font);
							else cColumns.track_total_part = 0;

							if(is_active && properties.emphasisOnActive)
								var tx = ax + rh + this.paddingLeft + 10;
                            else
								var tx = ax + rh + this.paddingLeft + 4;
							var tw = aw;

                            if(this.inputboxID == i) {
                                this.inputbox.draw(gr, tx+2, ay+5);
                            } else {
                                gr.DrawText(track_name_part, font, is_active?colors.full_txt:colors.normal_txt, tx, ay, aw - tx - cColumns.track_total_part - this.paddingRight - 5, ah, DT_LEFT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
								if(properties.drawItemsCounter)
                                gr.DrawText(track_total_part, g_font.min2, colors.faded_txt, ax + aw - cColumns.track_total_part - this.paddingRight, ay, cColumns.track_total_part, ah, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
                            };
                        };
                    };
                };
			}
			if((properties.showNewPlaylistButton && this.rows.length <= 1) || (!properties.showNewPlaylistButton && this.rows.length == 0)) {
				if(g_first_populate_done){
						var px = 0;
						var line_width = Math.min(eolePx(150), Math.max(1, Math.round(this.w - eolePx(40))));
						var py = this.y + properties.rowHeight + Math.round(this.h  / 2)-1 - wh * 0.1;
						if(g_filterbox.inputbox.text!='') {
							var text1 = "没有项目";
							var text2 = "匹配";
						} else {
							var text1 = "";
							var text2 = "未选择任何项";
						}
						var titleHeight = Math.max(36, managerEmptyTextHeight(gr, text1, g_font.plus5, 'title'));
						var subtitleHeight = Math.max(20, managerEmptyTextHeight(gr, text2, g_font.plus1, 'subtitle'));
						if(text1!='') {
							gr.DrawText(text1, g_font.plus5, colors.normal_txt, this.x, py - 4 - titleHeight, this.w, titleHeight, DT_CENTER | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
							gr.FillSolidRect(this.x+Math.round(this.w/2-line_width/2),py, line_width, 1, colors.border);
							gr.DrawText(text2, g_font.plus1, colors.faded_txt, this.x, py + 6, this.w, subtitleHeight, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						} else {
							gr.DrawText(text2, g_font.plus1, colors.faded_txt, this.x, py - Math.round(subtitleHeight/2), this.w, subtitleHeight, DT_CENTER | DT_VCENTER | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						}
				} else {
						var px = 0;
						var line_width = Math.min(eolePx(150), Math.max(1, Math.round(this.w - eolePx(40))));
						var py = this.y + Math.round(this.h  / 2)-1;
						var loadingTitle = "加载中...", loadingSubtitle = "播放列表管理器";
						var titleHeight = Math.max(36, managerEmptyTextHeight(gr, loadingTitle, g_font.plus5, 'title'));
						var subtitleHeight = Math.max(20, managerEmptyTextHeight(gr, loadingSubtitle, g_font.plus1, 'subtitle'));
						gr.DrawText(loadingTitle, g_font.plus5, colors.normal_txt, this.x, py - 4 - titleHeight, this.w, titleHeight, DT_CENTER | DT_BOTTOM | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
						gr.FillSolidRect(this.x+Math.round(this.w/2-line_width/2),py, line_width, 1, colors.border);
						gr.DrawText(loadingSubtitle, g_font.plus1, colors.faded_txt, this.x, py + 6, this.w, subtitleHeight, DT_CENTER | DT_TOP | DT_CALCRECT | DT_END_ELLIPSIS | DT_NOPREFIX);
				}
			}
			fw_bottomFadeDraw(gr, ww, wh, colors, 2);

            if(properties.showHeaderBar) {
                if(globalProperties.fontAdjustement>=globalProperties.fontAdjustement_max-2) var boxText = this.rows.length;
				else var boxText = this.rows.length+"个";

				if(g_filterbox.inputbox.text.length==0) {
					if(g_filterbox.empty_txt_width < 0) g_filterbox.empty_txt_width = gr.CalcTextWidth(g_filterbox.inputbox.empty_text, g_filterbox.inputbox.font_empty);
					var text_width = gr.CalcTextWidth(boxText,g_font.plus1)
					var tx = cFilterBox.x + g_filterbox.empty_txt_width;

					var tw = this.w - tx - 12;
					try {
						gr.DrawText(boxText, g_font.min1, colors.faded_txt, tx, properties.headerBarPaddingTop, tw, properties.headerBarHeight-properties.headerBarPaddingTop, DT_RIGHT | DT_VCENTER | DT_CALCRECT | DT_NOPREFIX | DT_END_ELLIPSIS);
					} catch(e) {eoleLog(e)};
				}
				if(properties.showFilterBox && g_filterbox) {
					if(g_filterbox.inputbox.visible) {
						g_filterbox.draw(gr, cFilterBox.x, Math.round(properties.headerBarHeight/2-cFilterBox.h/2)-2);
					};
				};
            };

			if(cScrollBar.enabled)  {
				brw.scrollbar && brw.scrollbar.draw(gr);
			};
			if(g_resizing.isResizing()) gr.FillSolidRect(ww-1, 0, 1, wh, colors.dragdrop_marker_line);

        };
    };

    this._isHover = function(x, y) {
        return (x >= this.x && x <= this.x + this.w && y >= this.y && y <= this.y + this.h);
    };

    this.activateItem = function(index) {
        if(this.groups.length == 0) return;
        this.selectedIndex = index;
    };

    this.on_mouse = function(event, x, y) {
        this.ishover = this._isHover(x, y);
		this.is_hover_scrollbar = this.scrollbar._isHover(x, y);
        this.activeRow = -1;
		if(this.ishover && !this.is_hover_scrollbar) {
			if(y > this.y && y < this.y + this.h) {
				var _ltRh = properties.rowHeight;
				if (_ltRh > 0) {
					this.activeRow = Math.floor((y + scroll_ - this.y) / _ltRh);
					if(this.activeRow < 0 || this.activeRow >= this.rows.length) this.activeRow = -1;
				}
			}
		}
        if(brw.activeRow != brw.activeRowSaved){
            brw.activeRowSaved = brw.activeRow;
            this.repaint();
        };

        switch(event) {
            case "down":
				this.down = true;
				if(cScrollBar.enabled && cScrollBar.visible && this.scrollbar._isHover(x, y)) {
					this.scrollbar && this.scrollbar.on_mouse(event, x, y);
				} else {
					if(!cTouch.down && !timers.mouseDown && this.ishover && this.activeRow > -1) {
						this.settleScrollForClick();
						fw_notify("g_avoid_on_focus_change",true);
						this.selectedRow = this.activeRow;
						if(this.rows[this.activeRow].isGroup) {
							var pause_gid = this.rows[this.activeRow].groupId;
							pmToggleCollapsed(pause_gid);
							this.populate(true, 6, false);
							this.repaint();
							break;
						}
						if(properties.showNewPlaylistButton && this.rows[this.activeRow].idx ==-1 && !avoidDbleClick){
							avoidDbleClick = true;
							var total = plman.PlaylistCount;
							if(CreatePlaylist(total, "")){
								plman.MovePlaylist(total, total);
								plman.ActivePlaylist = total;
								brw.selectedRow = Math.max(0, brw.getRowIdFromIdx(total));
							}
							g_cursor.setCursor(IDC_ARROW,40);
							avoidDbleClickTimer = setTimeout(function() {
								clearTimeout(avoidDbleClickTimer);
								avoidDbleClick = false;
							}, 200);
						}
						else if(plman.ActivePlaylist != this.rows[this.activeRow].idx) {
							if(this.inputboxID > -1) this.inputboxID = -1;
							this.repaint();
							plman.ActivePlaylist = this.rows[this.activeRow].idx;
							cPlaylistManager.playlist_switch_pending = true;
						} else if(this.activeRow == this.inputboxID) {
							this.inputbox.check("down", x, y);
						} else {
							if(this.inputboxID > -1) this.inputboxID = -1;
							if(!this.up) {
								cPlaylistManager.drag_clicked = true;
								cPlaylistManager.drag_x = x;
								cPlaylistManager.drag_y = y;
								cPlaylistManager.drag_source_id = this.selectedRow;
							};
						};
						this.repaint();
					} else {
						if(this.inputboxID > -1) this.inputboxID = -1;
						if(cScrollBar.enabled && cScrollBar.visible) {
							this.scrollbar && this.scrollbar.on_mouse(event, x, y);
						};
					};
				}
				this.up = false;
                break;
            case "up":
                this.up = true;
                if(this.down) {
                    if(cScrollBar.enabled && cScrollBar.visible) {
                        brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                    };

                    if(this.inputboxID >= 0) {
                        this.inputbox.check("up", x, y);
                    } else {
                        if(cPlaylistManager.drag_target_id > -1) {
                            var src_row = this.rows[cPlaylistManager.drag_source_id];
                            var tgt_row = this.rows[cPlaylistManager.drag_target_id];
                            if(src_row && src_row.idx >= 0 && !src_row.isGroup && !tgt_row) {
                                var src_guid_end = plman.GetGUID(src_row.idx);
                                plman.MovePlaylist(src_row.idx, plman.PlaylistCount - 1);
                                var end_idx = pmFindPlaylistIndexByGuid(src_guid_end);
                                if(end_idx >= 0) pmRemoveFromGroup([end_idx]);
                                cPlaylistManager.drag_droped = true;
                                this.populate(true, 20, false);
                            } else if(src_row && tgt_row && !src_row.isGroup && src_row.idx >= 0) {
                                var src_guid = plman.GetGUID(src_row.idx);
                                if(tgt_row.isGroup) {
                                    var members_g = pmGroupMembers(tgt_row.groupId);
                                    if(members_g.length) {
                                        plman.MovePlaylist(src_row.idx, members_g[members_g.length - 1] + 1);
                                    }
                                    var moved_idx = pmFindPlaylistIndexByGuid(src_guid);
                                    if(moved_idx >= 0) pmMoveIntoGroup([moved_idx], tgt_row.groupId);
                                    pmSetCollapsed(tgt_row.groupId, false);
                                    cPlaylistManager.drag_droped = true;
                                } else if(cPlaylistManager.drag_target_id != cPlaylistManager.drag_source_id) {
                                    cPlaylistManager.drag_droped = true;
                                    var tgt_gid = tgt_row.groupId || null;
                                    if(tgt_row.idx >= 0) {
                                        if(cPlaylistManager.drag_target_id < cPlaylistManager.drag_source_id) {
                                            plman.MovePlaylist(src_row.idx, tgt_row.idx);
                                        } else {
                                            plman.MovePlaylist(src_row.idx, tgt_row.idx);
                                        }
                                    }
                                    var moved_idx2 = pmFindPlaylistIndexByGuid(src_guid);
                                    if(moved_idx2 >= 0) {
                                        if(tgt_gid) pmMoveIntoGroup([moved_idx2], tgt_gid);
                                        else pmRemoveFromGroup([moved_idx2]);
                                    }
                                }
                                this.populate(true, 17, false);
                            }
                            this.selectedRow = cPlaylistManager.drag_target_id;
                        };
                    };

                    if(timers.movePlaylist) {
                        timers.movePlaylist && window.ClearInterval(timers.movePlaylist);
                        timers.movePlaylist = false;
                    };
                };

                this.down = false;

                if(cPlaylistManager.drag_moved) g_cursor.setCursor(IDC_ARROW,42);

                cPlaylistManager.drag_clicked = false;
                cPlaylistManager.drag_moved = false;
                cPlaylistManager.drag_source_id = -1;
                cPlaylistManager.drag_target_id = -1;
                cPlaylistManager.drag_x = -1;
                cPlaylistManager.drag_y = -1;
                break;
            case "dblclk":

                if(this.ishover && this.activeRow > -1) {
                    this.settleScrollForClick();
                    if(this.rows[this.activeRow].isGroup) {
						pmToggleCollapsed(this.rows[this.activeRow].groupId);
						this.populate(true, 19, false);
						this.repaint();
						break;
					}
					plman.ExecutePlaylistDefaultAction(this.rows[this.activeRow].idx,0);
                } else {
                    if(cScrollBar.enabled && cScrollBar.visible && brw.scrollbar._isHover) {
                        brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                    } else {
						var total = plman.PlaylistCount;
						if(CreatePlaylist(total, "")){
							plman.ActivePlaylist = total;
							brw.selectedRow = Math.max(0, brw.getRowIdFromIdx(total));
						}
						g_cursor.setCursor(IDC_ARROW,43);
					}
                };
                break;
            case "move":
                this.up = false;
                if(this.inputboxID >= 0) {
                    this.inputbox.check("move", x, y);
                } else {
                    if(cPlaylistManager.drag_clicked && (Math.abs(cPlaylistManager.drag_x-x)>10 || Math.abs(cPlaylistManager.drag_y-y)>10)) {
                        cPlaylistManager.drag_moved = true;
						g_cursor.setCursor(IDC_HELP,'drag');
                    };
                    if(cPlaylistManager.drag_moved) {
                        if(this.activeRow > -1) {
			if(properties.showNewPlaylistButton && !this.rows[this.activeRow].isGroup && this.rows[this.activeRow].idx ==-1) this.activeRow=this.activeRow+1
                            if(timers.movePlaylist) {
                                timers.movePlaylist && window.ClearInterval(timers.movePlaylist);
                                timers.movePlaylist = false;
                            };
                            if(this.activeRow != cPlaylistManager.drag_source_id) {
                                if(this.activeRow != cPlaylistManager.drag_source_id) {
                                    cPlaylistManager.drag_target_id = this.activeRow;
                                };
                            } else if(y > this.rows[this.rowsCount - 1].y + properties.rowHeight && y < this.rows[this.rowsCount - 1].y + properties.rowHeight*2) {
                                cPlaylistManager.drag_target_id = this.rowsCount;
                            } else {
                                cPlaylistManager.drag_target_id = -1;
                            };
                        } else {
                            if(y < this.y) {
                                if(!timers.movePlaylist) {
                                    timers.movePlaylist = setInterval(function() {
                                        scroll -= properties.rowHeight;
                                        scroll = check_scroll(scroll);
										if(properties.showNewPlaylistButton)
											cPlaylistManager.drag_target_id = cPlaylistManager.drag_target_id > 1 ? cPlaylistManager.drag_target_id - 1 : 1;
										else
											cPlaylistManager.drag_target_id = cPlaylistManager.drag_target_id > 0 ? cPlaylistManager.drag_target_id - 1 : 0;
                                    }, 100);
                                }
                            } else if (y > this.y + this.h) {
                                if(!timers.movePlaylist) {
                                    timers.movePlaylist = setInterval(function() {
                                        scroll += properties.rowHeight;
                                        scroll = check_scroll(scroll);
                                        cPlaylistManager.drag_target_id = cPlaylistManager.drag_target_id < this.rowsCount - 1 ? cPlaylistManager.drag_target_id + 1 : this.rowsCount - 1;
                                    }, 100);
                                }
                            };
                        };
                        brw.repaint();
                    };
                };

                if(cScrollBar.enabled && cScrollBar.visible) {
                    brw.scrollbar && brw.scrollbar.on_mouse(event, x, y);
                };
                break;
            case "right":
				g_rightClickedIndex = this.activeRow;
                if(this.inputboxID >= 0) {
                    this.inputbox.check("bidon", x, y);
                    if(!this.inputbox.hover) {
                        this.inputboxID = -1;
                        this.on_mouse("right", x, y);
                    } else {
                        this.inputbox.check("right", x, y);
                    };
                } else {

                    if(this.ishover) {
                        if(this.activeRow > -1) {
                            this.settleScrollForClick();
                            if(!utils.IsKeyPressed(VK_SHIFT)) {
                                this.repaint();
                                this.selectedRow = this.activeRow;
                                        this.context_menu(x, y, this.selectedRow);
                            };
                            this.repaint();
                        } else {
                            this.context_menu(x, y, this.activeRow);
                        };
                    } else {
                        if(cScrollBar.enabled && cScrollBar.visible) {
                            this.scrollbar && this.scrollbar.on_mouse(event, x, y);
                        };
                        if(!g_filterbox.inputbox.hover) {
                            this.context_menu(x, y);
                        };
                    };
					g_rightClickedIndex = -1;
                };
                break;
            case "wheel":
                break;
            case "leave":
                if(cScrollBar.enabled && cScrollBar.visible) {
                    this.scrollbar && this.scrollbar.on_mouse(event, 0, 0);
                };
				g_tooltip.Deactivate();
                break;
            case "drag_over":
				if(timers.movePlaylist) {
					timers.movePlaylist && window.ClearInterval(timers.movePlaylist);
					timers.movePlaylist = false;
				}
                if(this.rows.length > 0) {
                    if(y > brw.y) {
                        if(this.activeRow > -1) {
                            if(this.rows[this.activeRow].isAutoPlaylist) {
                                g_dragndrop_targetPlaylistId = this.activeRow
                            } else {
                                g_dragndrop_targetPlaylistId = this.activeRow;
                            };
                        } else {
                            g_dragndrop_targetPlaylistId = -1;
                        };
                    };
					if(cScrollBar.visible){
						drag_scroll_zone_height = properties.rowHeight/3
						if(y < this.y+drag_scroll_zone_height) {
							if(!timers.movePlaylist) {
								timers.movePlaylist = setInterval(function() {
									scroll -= properties.rowHeight;
									scroll = check_scroll(scroll);
								}, 100);
							}
						} else if (y > this.y + this.h-drag_scroll_zone_height) {
							if(!timers.movePlaylist) {
								timers.movePlaylist = setInterval(function() {
									scroll += properties.rowHeight;
									scroll = check_scroll(scroll);
								}, 100);
							}
						};
					}
                } else {
                    g_dragndrop_bottom = true;
                    g_dragndrop_trackId = 0;
                    g_dragndrop_rowId = 0;
                };
                break;
        }
    }
    this.setRowHeight = function(step){
		var zoomStep = 1;
		var previous = properties.defaultRowHeight;
		step = step*-1;
		if(!timers.mouseWheel) {
			properties.defaultRowHeight -= step * zoomStep;
			if(properties.defaultRowHeight < 20) properties.defaultRowHeight = 20;
			if(properties.defaultRowHeight > 450) properties.defaultRowHeight = 450;
			if(previous != properties.defaultRowHeight) {
				timers.mouseWheel = setTimeout(function() {
					window.SetProperty("属性·行高", properties.defaultRowHeight);
					get_metrics();
					brw.repaint();
					timers.mouseWheel && clearTimeout(timers.mouseWheel);
					timers.mouseWheel = false;
				}, 100)
			}
		}
    }
	this.resetTimer = function(){
		if(this.g_time) {
			window.ClearInterval(this.g_time);
			this.g_time = false;
		};
	}
	this.startTimer = function(){
		this.resetTimer();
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

        if(!window.IsVisible) {
            window_visible = false;
            return;
        };
        var repaint_1 = false;

        if(!window_visible){
            window_visible = true;
        };

        if(!g_first_populate_launched) {
            g_first_populate_launched = true;
            brw.launch_populate();
        };

        if(repaint_main1 == repaint_main2){
            repaint_main2 = !repaint_main1;
            repaint_1 = true;
        };

        scroll = check_scroll(scroll);
        if(cTouch.down || cTouch.timer){
            if(scroll_ != scroll){
                scroll_ = scroll;
                repaint_1 = true;
                if(scroll_prev != scroll) brw.scrollbar.updateScrollbar();
            };
            isScrolling = false;
        } else {
            var rh_snap = properties.rowHeight;
            var scroll_tgt = snapScrollToRow(scroll, rh_snap);
            scroll_tgt = check_scroll(scroll_tgt);
            if(scroll_ != scroll_tgt){
                scroll_ = stepScrollToRow(scroll_, scroll_tgt, rh_snap, properties.scrollSmoothness);
                repaint_1 = true;
                isScrolling = true;
                if(scroll_prev != scroll) brw.scrollbar.updateScrollbar();
            } else if(isScrolling) {
                if(scroll_ < 1) scroll_ = 0;
                isScrolling = false;
                repaint_1 = true;
            };
        };

        if(repaint_1){
            if(brw.rows.length > 0) brw.getlimits();
            repaintforced = true;
            repaint_main = true;
            window.Repaint();
        };

        scroll_prev = scroll;
    }

	this.group_context_menu = function(x, y, id) {
		var MF_SEPARATOR = 0x00000800;
		var MF_STRING = 0x00000000;
		var row = this.rows[id];
		var grp = pmFindGroup(row.groupId);
		if(!grp) return true;
		var _menu = window.CreatePopupMenu();
		_menu.AppendMenuItem(MF_STRING, 300, grp.collapsed ? "展开分组" : "折叠分组");
		_menu.AppendMenuItem(MF_STRING, 301, "重命名分组");
		_menu.AppendMenuItem(MF_SEPARATOR, 0, "");
		_menu.AppendMenuItem(MF_STRING, 302, "删除分组（列表保留）");
		_menu.AppendMenuItem(MF_STRING, 303, "全部移出分组");
		_menu.AppendMenuItem(MF_STRING, 304, "在此分组新建播放列表");
		_menu.AppendMenuItem(MF_SEPARATOR, 0, "");
		_menu.AppendMenuItem(MF_STRING, 1, "设置...");

		var idx = _menu.TrackPopupMenu(x, y);
		switch(true) {
			case (idx == 300):
				pmToggleCollapsed(grp.id);
				this.populate(true, 8, false);
				this.repaint();
				break;
			case (idx == 301):
				try {
					var nm = utils.InputBox(window.ID, "重命名分组：" + grp.name, "重命名分组", grp.name, true);
					if(nm && nm != "") { grp.name = nm; pmSaveGroups(); this.populate(true, 9, false); this.repaint(); }
				} catch (eR) {   }
				break;
			case (idx == 302): {
				var del_grp = grp;
				var mgr_self = this;
				var group_delete_confirmation = function(status, confirmed) {
					if(!confirmed) return;
					pmRemoveGroup(del_grp.id);
					mgr_self.populate(true, 10, false);
					mgr_self.repaint();
				};
				try {
					HtmlDialog("删除此分组", "删除分组 '"+del_grp.name+"' 吗？（分组内的播放列表会保留）", '是', '否', group_delete_confirmation);
				} catch(eGD) {
					pmRemoveGroup(del_grp.id);
					mgr_self.populate(true, 10, false);
					mgr_self.repaint();
				}
				break;
			}
			case (idx == 303):
				pmRemoveFromGroup(pmGroupMembers(grp.id));
				this.populate(true, 11, false);
				this.repaint();
				break;
			case (idx == 304):
				var total = plman.PlaylistCount;
				if(CreatePlaylist(total, "分组内新列表")) {
					pmGroupMap[plman.GetGUID(total)] = grp.id;
					pmSaveGroups();
					grp.collapsed = false;
					plman.ActivePlaylist = total;
					this.populate(true, 12, false);
					this.repaint();
				}
				break;
			case (idx == 1):
				this.settings_context_menu(x, y);
				break;
		}
		_menu = undefined;
		g_rbtn_click = false;
		return true;
	};

	this.context_menu = function(x, y, id) {
        var MF_SEPARATOR = 0x00000800;
        var MF_STRING = 0x00000000;
        var _menu = window.CreatePopupMenu();
        var _newplaylist = window.CreatePopupMenu();
        var _autoplaylist = window.CreatePopupMenu();
        var idx;
        var orig_row_id = id;
        var total_area, visible_area;
        var bout, z;
        if(id != null && id >= 0 && this.rows[id] && this.rows[id].isGroup) {
            return this.group_context_menu(x, y, id);
        }
        var add_mode = (id == null || id < 0 || (this.rows[id] && this.rows[id].idx<0));
        var total = plman.PlaylistCount;

		_menu.AppendMenuItem(MF_STRING, 1, "设置...");

        if(!add_mode) {
            var pl_idx = this.rows[id].idx;
            _newplaylist.AppendTo(_menu, (g_filterbox.inputbox.text.length > 0 ? MF_GRAYED | MF_DISABLED : MF_STRING), "插入...");
        } else {
            id = this.rowsCount;
            var pl_idx = total;
            _newplaylist.AppendTo(_menu, (g_filterbox.inputbox.text.length > 0 ? MF_GRAYED | MF_DISABLED : MF_STRING), "添加...");
        };
        _newplaylist.AppendMenuItem(MF_STRING, 100, "新建播放列表");
        _newplaylist.AppendMenuItem(MF_STRING, 101, "新建自动播放列表");
        if(add_mode) _newplaylist.AppendMenuItem(MF_STRING, 102, "更新网络电台");
        _autoplaylist.AppendTo(_newplaylist, MF_STRING, "预设播放列表");
        _autoplaylist.AppendMenuItem(MF_STRING, 205, "历史记录（最近几周播放的曲目）");
        _autoplaylist.AppendMenuItem(MF_STRING, 206, "播放最多的曲目");
        _autoplaylist.AppendMenuItem(MF_STRING, 207, "评级最高的曲目");
        _autoplaylist.AppendMenuItem(MF_STRING, 210, "最近添加的曲目");
		_autoplaylist.AppendMenuItem(MF_SEPARATOR, 0, "");
        _autoplaylist.AppendMenuItem(MF_STRING, 211, properties.radios);
        _autoplaylist.AppendMenuItem(MF_STRING, 212, properties.external_files);
        _autoplaylist.AppendMenuItem(MF_STRING, 213, properties.podcasts);
        _menu.AppendMenuItem(MF_SEPARATOR, 0, "");
        _menu.AppendMenuItem(MF_STRING, 2, "加载播放列表");

        var _toGroup = window.CreatePopupMenu();
        var member_gid = (!add_mode && this.rows[id]) ? this.rows[id].groupId : null;
        var group_cnt = 0;
        for(var gi = 0; gi < pmGroups.length; gi++) {
            if(pmGroups[gi].id === member_gid) continue;
            _toGroup.AppendMenuItem(MF_STRING, 400 + gi, pmGroups[gi].name);
            group_cnt++;
        }
        _toGroup.AppendMenuItem(MF_STRING, 410, "新建分组并移入");
        _toGroup.AppendTo(_menu, MF_STRING, "移到分组");
        if(member_gid) _menu.AppendMenuItem(MF_STRING, 320, "移出分组");
        _menu.AppendMenuItem(MF_STRING, 330, "新建分组");

        if(!add_mode) {
            _menu.AppendMenuItem(MF_STRING, 4, "保存此播放列表");
            _menu.AppendMenuItem(MF_SEPARATOR, 0, "");
            _menu.AppendMenuItem(MF_STRING, 5, "复制此播放列表");

            _menu.AppendMenuItem(MF_STRING, 3, "重命名此播放列表");
            _menu.AppendMenuItem(MF_STRING, 8, "删除此播放列表");

            if(plman.IsAutoPlaylist(this.rows[id].idx)) {
                _menu.AppendMenuItem(MF_SEPARATOR, 0, "");
                _menu.AppendMenuItem(MF_STRING, 6, "自动播放列表属性...");
                _menu.AppendMenuItem(MF_STRING, 7, "转换为普通播放列表");
            };

        };

        idx = _menu.TrackPopupMenu(x, y);

        switch (true) {
		case (idx==1):
			this.settings_context_menu(x, y);
			break;
        case (idx==100):
			if(CreatePlaylist(total, "")){
				plman.MovePlaylist(total, pl_idx);
				plman.ActivePlaylist = pl_idx;
				brw.selectedRow = Math.max(0, brw.getRowIdFromIdx(total));
			}
			g_cursor.setCursor(IDC_ARROW,44);
            this.repaint();
            break;
        case (idx==101):
            var total = plman.PlaylistCount;
            g_avoid_on_playlists_changed = true;
			plman.CreatePlaylist(total, "");
			var new_label = plman.GetPlaylistName(total);
			plman.RemovePlaylist(total);
            g_avoid_on_playlists_changed = false;

			if(CreateAutoPlaylist(total, new_label, "enter your query here")){
				plman.MovePlaylist(total, pl_idx);
				plman.ActivePlaylist = pl_idx;
			}
			g_cursor.setCursor(IDC_ARROW,45);
            this.repaint();
            break;
        case (idx==102):
            pmUpdateRadioPlaylist();
            break;
        case (idx==2):
            runMainMenuCommand("File/Load Playlist...");
            break;
        case (idx==3):
			try {
				playlistname = utils.InputBox(window.ID, "重命名播放列表："+plman.GetPlaylistName(pl_idx), "重命名播放列表", plman.GetPlaylistName(pl_idx), true);
				if(!playlistname || playlistname == "") playlistname = plman.GetPlaylistName(pl_idx);
				if (playlistname.length > 1 || (playlistname.length == 1 && (playlistname >= "a" && playlistname <= "z") || (playlistname >= "A" && playlistname <= "Z") || (playlistname >= "0" && playlistname <= "9"))) {
					plman.RenamePlaylist(pl_idx, playlistname);
					window.Repaint();
				}
			} catch (e) {
			}
            this.repaint();
            break;
        case (idx==4):
            runMainMenuCommand("File/Save Playlist...");
            break;
        case (idx==5):
            plman.DuplicatePlaylist(pl_idx, "副本 - " + plman.GetPlaylistName(pl_idx));
            plman.ActivePlaylist = pl_idx + 1;
            break;
        case (idx==6):
            plman.ShowAutoPlaylistUI(pl_idx);
            break;
        case (idx==7):
            plman.DuplicatePlaylist(pl_idx, plman.GetPlaylistName(pl_idx));
            plman.RemovePlaylistSwitch(pl_idx);
            break;
        case (idx==8):
            if(brw.rowsCount > 0) {
				DeletePlaylist(pl_idx);
            };
            break;
        case (idx==320):
            if(!add_mode && this.rows[id]) {
                pmRemoveFromGroup([this.rows[id].idx]);
                this.populate(true, 13, false);
                this.repaint();
            }
            break;
        case (idx>=400 && idx<410):
            var gi2 = idx - 400;
            if(!add_mode && this.rows[id] && pmGroups[gi2]) {
                pmMoveIntoGroup([this.rows[id].idx], pmGroups[gi2].id);
                this.populate(true, 14, false);
                this.repaint();
            }
            break;
        case (idx==410):
            if(!add_mode && this.rows[id]) {
                pmAddGroup("新分组", this.rows[id].idx);
                this.populate(true, 15, false);
                this.repaint();
            }
            break;
        case (idx==330):
            var anchor_pl = (orig_row_id != null && orig_row_id >= 0 && this.rows[orig_row_id] && !this.rows[orig_row_id].isGroup) ? this.rows[orig_row_id].idx : -1;
            pmAddGroup("新分组", anchor_pl);
            this.populate(true, 16, false);
            this.repaint();
            break;
        case (idx==200):
            var total = plman.PlaylistCount;
            plman.CreateAutoPlaylist(total, globalProperties.media_library, "ALL", "%album artist% | $if(%album%,%date%,'9999') | %album% | %discnumber% | %tracknumber% | %title%", 0);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==205):
            var total = plman.PlaylistCount;
            plman.CreateAutoPlaylist(total, properties.history, "%last_played% DURING LAST 1 WEEK SORT DESCENDING BY %last_played%", "",1);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==206):
            var total = plman.PlaylistCount;
            plman.CreateAutoPlaylist(total, properties.most_played, "%play_count% GREATER 2 SORT DESCENDING BY %play_count%", "", 1);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==207):
            var total = plman.PlaylistCount;
            if (!globalProperties.use_ratings_file_tags) {
                plman.CreateAutoPlaylist(total, properties.top_rated, "%rating% GREATER 1 SORT DESCENDING BY %rating%", "", 1);
            } else {
                var tfR = fb.TitleFormat("$if2($meta(rating),0)"), hits = [], rIdx = [];
                var lib = fb.GetLibraryItems();
                for (var i = 0; i < lib.Count; i++) {
                    var rv = Number(tfR.EvalWithMetadb(lib[i]));
                    if (isFinite(rv) && rv > 1) { hits.push(lib[i]); rIdx.push(rv); }
                }
                if (!hits.length) {
                    try { utils.MessageBox('媒体库里没有评级高于 1 星的曲目（当前评级保存在文件标签）。', properties.top_rated, 0x0, 0x30); } catch (eM) {   }
                    break;
                }
                plman.CreatePlaylist(total, properties.top_rated);
                var order = [];
                for (var a = 0; a < hits.length; a++) order.push(a);
                order.sort(function(x, y){ return rIdx[y] - rIdx[x]; });
                var sorted = new FbMetadbHandleList();
                for (var b = 0; b < order.length; b++) sorted.Add(hits[order[b]]);
                plman.InsertPlaylistItems(total, 0, sorted, false);
                plman.MovePlaylist(total, pl_idx);
                plman.ActivePlaylist = pl_idx;
                break;
            }
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==210):
            var total = plman.PlaylistCount;
            plman.CreateAutoPlaylist(total, properties.newly_added, "%added% DURING LAST 12 WEEKS SORT DESCENDING BY %added%", "",1);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==211):
            var total = plman.PlaylistCount;
            plman.CreatePlaylist(total, properties.radios);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==212):
            var total = plman.PlaylistCount;
            plman.CreatePlaylist(total, properties.external_files);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        case (idx==213):
            var total = plman.PlaylistCount;
            plman.CreatePlaylist(total, properties.podcasts);
            plman.MovePlaylist(total, pl_idx);
            plman.ActivePlaylist = pl_idx;
            break;
        };
        _autoplaylist = undefined;
        _newplaylist = undefined;
		_menu = undefined;
        g_rbtn_click = false;
        brw.repaint();
		return true;
	};

    this.settings_context_menu = function(x, y) {
        var _menu = window.CreatePopupMenu();
        var _rowHeight = window.CreatePopupMenu();

        var idx;

        _menu.AppendMenuItem(MF_GRAYED, 0, "显示：");

        _menu.AppendMenuItem(MF_STRING, 910, "搜索栏");
        _menu.CheckMenuItem(910, properties.showHeaderBar);
        _menu.AppendMenuItem(MF_STRING, 911, "新建播放列表按钮");
        _menu.CheckMenuItem(911, properties.showNewPlaylistButton);

		_menu.AppendMenuItem(MF_STRING, 912, "项目数");
		_menu.CheckMenuItem(912, properties.drawItemsCounter);

		_menu.AppendMenuItem(MF_STRING, 913, "播放列表图标");
		_menu.CheckMenuItem(913, properties.showPlaylistIcons);

		_menu.AppendMenuItem(MF_STRING, 915, "交替行背景");
		_menu.CheckMenuItem(915, properties.drawAlternateBG);

		_rowHeight.AppendMenuItem(MF_STRING, 1000, "增大");
		_rowHeight.AppendMenuItem(MF_STRING, 1001, "减小");
		_rowHeight.AppendMenuItem(MF_DISABLED, 0, "提示：按住 SHIFT 并使用");
		_rowHeight.AppendMenuItem(MF_DISABLED, 0, "鼠标滚轮在面板上滚动！");
		_rowHeight.AppendTo(_menu,MF_STRING, "行高");

		var _panelWidth = window.CreatePopupMenu();
		_panelWidth.AppendMenuItem(MF_STRING, 1030, "增加宽度");
		_panelWidth.AppendMenuItem(MF_STRING, 1031, "减小宽度");
		_panelWidth.AppendMenuItem(MF_STRING, 1033, "自定义宽度...");
		_panelWidth.AppendMenuItem(MF_STRING, 1032, "重置");
		_panelWidth.AppendTo(_menu,MF_STRING, "面板宽度");

        idx = _menu.TrackPopupMenu(x,y);

        switch(true) {
            case (idx == 910):
                properties.showHeaderBar = !properties.showHeaderBar;
                window.SetProperty("显示项·显示顶栏", properties.showHeaderBar);
                get_metrics();
                brw.repaint();
                break;
            case (idx == 911):
                properties.showNewPlaylistButton = !properties.showNewPlaylistButton;
                window.SetProperty("显示项·显示新建播放列表按钮", properties.showNewPlaylistButton);
				brw.populate(true, 3);
                get_metrics();
                brw.repaint();
                break;
            case (idx == 912):
                properties.drawItemsCounter = !properties.drawItemsCounter;
                window.SetProperty("属性·显示条目数量", properties.drawItemsCounter);
                get_metrics();
                brw.repaint();
                break;
            case (idx == 913):
                properties.showPlaylistIcons = !properties.showPlaylistIcons;
                window.SetProperty("属性·播放列表名前显示图标", properties.showPlaylistIcons);
                get_metrics();
                brw.repaint();
                break;
            case (idx == 915):
                properties.drawAlternateBG = !properties.drawAlternateBG;
                window.SetProperty("属性·交替行背景", properties.drawAlternateBG);
                brw.repaint();
                break;
            case (idx == 914):
				brw.sort();
                brw.repaint();
                break;				
            case (idx == 991):
                window.ShowProperties();
                break;
            case (idx == 992):
                window.ShowConfigureV2();
                break;
			case (idx == 1000):
				this.setRowHeight(2);
				break;
			case (idx == 1001):
				this.setRowHeight(-2);
				break;
			case (idx == 1030):
				playlistpanel_width.increment(10);
				break;
			case (idx == 1031):
				playlistpanel_width.decrement(10);
				break;
			case (idx == 1032):
				playlistpanel_width.setDefault();
				break;
			case (idx == 1033):
				playlistpanel_width.userInputValue("请输入所需的宽度（像素）。\n默认宽度为 180 像素。\n最小宽度：100 像素。最大宽度：900 像素", "自定义左侧菜单宽度");
				break;
        };
        _menu = undefined;
		_rowHeight = undefined;
		_panelWidth = undefined;
        g_rbtn_click = false;
        return true;
    };
};

var brw = null;
var g_1x1 = false;
var g_last = 0;
var isScrolling = false;
var g_zoom_percent = 100;
try { var _pgz = (typeof eoleFactor === 'function') ? eoleFactor() : 1; if (_pgz > 1.001) g_zoom_percent = Math.round(100 * _pgz); } catch (ePGZ) { g_zoom_percent = 100; }

var g_filterbox = null;
var filter_text = "";

var g_dragndrop_status = false;
var g_dragndrop_x = -1;
var g_dragndrop_y = -1;
var g_dragndrop_trackId = -1;
var g_dragndrop_rowId = -1;
var g_dragndrop_targetPlaylistId = -1;
var ww = 0, wh = 0;
var spmWinW = 0, spmWinH = 0;
var g_metadb = null;
var g_focus = false;
clipboard = {
    selection: null
};

var g_active_playlist = null;
var g_focus_id = -1;
var g_focus_id_prev = -1;
var g_focus_row = 0;
var g_focus_album_id = -1;
var g_avoid_on_playlists_changed = false;
var g_avoid_on_item_focus_change = false;
var g_avoid_on_playlist_items_added = false;
var g_avoid_on_playlist_items_removed = false;
var g_avoid_on_playlist_items_reordered = false;
var g_lbtn_click = false;
var g_rbtn_click = false;

var g_first_populate_done = false;
var g_first_populate_launched = false;

var repaintforced = false;
var repaint_main = true, repaint_main1 = true, repaint_main2 = true;
var window_visible = false;
var scroll_ = 0, scroll = 0, scroll_prev = 0;
var g_start_ = 0, g_end_ = 0;
var g_seconds = 0;
function on_size(w, h) {
    fw_setResizeBg();
    window.DlgCode = 0x0004;

    spmWinW = w;
    spmWinH = h;
    ww = w;
    wh = h;

    if(!ww || !wh) {
        ww = 1;
        wh = 1;
    }
	if(window.IsVisible || first_on_size) {
		window.MinWidth = 1;
		window.MinHeight = 1;

		brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop));
		update_size = false;
		first_on_size = false;
	} else {
        update_size = true;
    }
};
function set_update_function(string){
	if( Update_Required_function.indexOf("brw.populate(true") !== -1) {
        return;
    } else if(Update_Required_function.indexOf("brw.populate(false") !== -1) {
		string.indexOf("brw.populate(true") !== -1 && (Update_Required_function = string);
	} else if(Update_Required_function.indexOf("playlists_changed")!=-1) {
		string.indexOf("brw.populate") !== -1 && (Update_Required_function = string);
	} else {
        Update_Required_function = string;
    }
}
function get_update_function(){
	var to_return = Update_Required_function;
	Update_Required_function = '';
	return to_return;
}

function on_visibility_changed(is_visible) {
	if (!is_visible) return;
	try {
		if (update_size || Update_Required_function !== '' || window.Width !== spmWinW || window.Height !== spmWinH) {
			if (window.Width !== spmWinW || window.Height !== spmWinH) on_size(window.Width, window.Height);
			if (Update_Required_function !== '') eval(get_update_function());
			window.Repaint();
		}
	} catch (eSpmVis) {   }
}

function on_paint(gr, x, y, width, height, rects) {
	if (rects && rects.length === 0) return;
	var mainOpaque = false;
	try { if (typeof fw_syncMainSurface === 'function') mainOpaque = fw_syncMainSurface(); } catch (eMainS) {   }
	if (window.Width !== spmWinW || window.Height !== spmWinH) {
		try { on_size(window.Width, window.Height); } catch (eSpmSz) {   }
	}
	update_size && on_size(window.Width, window.Height);
	Update_Required_function !== '' && eval(get_update_function());

    if (!ww) {
        return;
    }
    if (mainOpaque) { try { fw_paintMainBase(gr, ww, wh); } catch (eMainB) {   } }

    if (!g_1x1) {

        brw && brw.draw(gr);
    };

};

function on_mouse_lbtn_down(x, y, m) {
    g_lbtn_click = true;
    g_rbtn_click = false;

	var isResizing = g_resizing.on_mouse("lbtn_down", x, y, m, !brw.scrollbar.cursorHover);
	if(!isResizing){
		if(cTouch.timer) {
			window.ClearInterval(cTouch.timer);
			cTouch.timer = false;
			if(Math.abs(scroll - scroll_) > properties.rowHeight) {
				scroll = (scroll > scroll_ ? scroll_ + properties.rowHeight : scroll_ - properties.rowHeight);
				scroll = check_scroll(scroll);
			};
		};

		var is_scroll_enabled = brw.rowsCount > brw.totalRowsVis;
		if(properties.enableTouchControl && is_scroll_enabled) {
			if(brw._isHover(x, y) && !brw.scrollbar._isHover(x, y)) {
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
						if(Math.abs(cTouch.y_start - g_cursor.y) > 015) {
							cTouch.down = true;
						} else {
							brw.on_mouse("down", x, y);
						};
					},50);
				};
			} else {
				brw.on_mouse("down", x, y);
			};
		} else {
			brw.on_mouse("down", x, y);
		};

		if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
			g_filterbox.on_mouse("lbtn_down", x, y);
		};
	};
};

function on_mouse_lbtn_up(x, y, m) {
	var isResizing = g_resizing.on_mouse("lbtn_up", x, y, m);
	if(!isResizing){
		if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
			g_filterbox.on_mouse("lbtn_up", x, y);
		};

		brw.on_mouse("up", x, y);

		if(timers.mouseDown) {
			clearTimeout(timers.mouseDown);
			timers.mouseDown = false;
			if(Math.abs(cTouch.y_start - g_cursor.y) <= 030) {
				brw.on_mouse("down", x, y);
			};
		};

		if(cTouch.down) {
			cTouch.down = false;
			cTouch.y_end = y;
			cTouch.scroll_delta = scroll - scroll_;
			if(Math.abs(cTouch.scroll_delta) > 030 ) {
				cTouch.multiplier = ((1000 - cTouch.t1.Time) / 20);
				cTouch.delta = Math.round((cTouch.scroll_delta) / 030);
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
			};
		};

		g_lbtn_click = false;
	};
};

function on_mouse_lbtn_dblclk(x, y, mask) {
    if(y >= brw.y) {
        brw.on_mouse("dblclk", x, y);
    } else if(x > brw.x && x < brw.x + brw.w) {
        brw.showActivePlaylist();
    }
};

function on_mouse_rbtn_down(x, y, mask) {
    g_rbtn_click = true;

    if(!utils.IsKeyPressed(VK_SHIFT)) {
        if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
            g_filterbox.on_mouse("rbtn_down", x, y);
        };

        brw.on_mouse("right", x, y);
    };
};

function on_mouse_rbtn_up(x, y){
    g_rbtn_click = false;

    if(!utils.IsKeyPressed(VK_SHIFT)) {
        return;
    };
};

function on_mouse_move(x, y, m) {
	if(g_cursor.x === x && g_cursor.y === y) {
        return;
    }
	g_cursor.onMouse("move", x, y, m);
	var isResizing = g_resizing.on_mouse("move", x, y, m, !brw.scrollbar.cursorHover && !brw.scrollbar.cursorDrag);
	if (!isResizing) {
		if (!cPlaylistManager.drag_moved) {
			if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
				g_filterbox.on_mouse("move", x, y);
			}
		}

		if (g_dragndrop_status){
			if(y < brw.y) {
				if(!timers.movePlaylist) {
					timers.movePlaylist = setInterval(function() {
						scroll -= properties.rowHeight;
						scroll = check_scroll(scroll);
					}, 100);
				}
			} else if (y > brw.y + brw.h) {
				if(!timers.movePlaylist) {
					timers.movePlaylist = setInterval(function() {
						scroll += properties.rowHeight;
						scroll = check_scroll(scroll);
					}, 100);
				}
			}
		}

		if (cTouch.down) {
			cTouch.y_current = y;
			cTouch.y_move = (cTouch.y_current - cTouch.y_prev);
			if(x < brw.w) {
					scroll -= cTouch.y_move;
					cTouch.scroll_delta = scroll - scroll_;
					if(Math.abs(cTouch.scroll_delta) < 030) cTouch.y_start = cTouch.y_current;
					cTouch.y_prev = cTouch.y_current;
			};
		} else {
			brw.on_mouse("move", x, y);
		}
	}
}

function on_mouse_wheel(step){
    intern_step = (typeof(stepstrait) == "undefined" || typeof(delta) == "undefined")
        ? step
        : stepstrait / delta;

    if (cTouch.timer) {
        window.ClearInterval(cTouch.timer);
        cTouch.timer = false;
    }

	if (utils.IsKeyPressed(VK_CONTROL)) {
		var zoomStep = 1;
		var previous = globalProperties.fontAdjustement;
		if(!timers.mouseWheel) {
			if(intern_step > 0) {
				globalProperties.fontAdjustement += zoomStep;
				if(globalProperties.fontAdjustement > globalProperties.fontAdjustement_max) globalProperties.fontAdjustement = globalProperties.fontAdjustement_max;
			} else {
				globalProperties.fontAdjustement -= zoomStep;
				if(globalProperties.fontAdjustement < globalProperties.fontAdjustement_min) globalProperties.fontAdjustement = globalProperties.fontAdjustement_min;
			}
			if(previous != globalProperties.fontAdjustement) {
				timers.mouseWheel = setTimeout(function() {
					fw_onBusMessage('set_font',globalProperties.fontAdjustement);
					fw_notify('set_font',globalProperties.fontAdjustement);
					timers.mouseWheel && clearTimeout(timers.mouseWheel);
					timers.mouseWheel = false;
				}, 100);
			}
		}
    } else if (utils.IsKeyPressed(VK_SHIFT)) {
		brw.setRowHeight(intern_step);
    } else if (cScrollBar.visible) {
        var rowStep = properties.rowScrollStep;
        scroll -= intern_step * properties.rowHeight * rowStep;
        scroll = check_scroll(scroll);
        brw.on_mouse("wheel", g_cursor.x, g_cursor.y, intern_step);
    }
}

function on_mouse_leave() {
	g_resizing.on_mouse("leave", -1, -1);
    if(properties.showHeaderBar && properties.showFilterBox && g_filterbox.inputbox.visible) {
        g_filterbox.on_mouse("leave", 0, 0);
    };
    brw.on_mouse("leave", 0, 0);
}

function get_metrics() {
    if(properties.showHeaderBar) {
        properties.headerBarHeight = Math.max(1, eolePx(properties.defaultHeaderBarHeight) - 1);
    } else {
        properties.headerBarHeight = 0;
    };

    var _defaultRowHeight = properties.defaultRowHeight;
    properties.rowHeight = Math.round(_defaultRowHeight * g_zoom_percent / 100) + g_fsize - 11;
    cScrollBar.width = Math.floor(cScrollBar.defaultWidth * g_zoom_percent / 100);
    cScrollBar.minCursorHeight = Math.round(cScrollBar.defaultMinCursorHeight * g_zoom_percent / 100);

    cFilterBox.w = Math.floor(cFilterBox.default_w * g_zoom_percent / 100);
    cFilterBox.h = Math.round(cFilterBox.default_h * g_zoom_percent / 100);

    properties.addedRows_end = properties.addedRows_end_default;
	properties.paddingTop = 0;
    if(brw) {
        if(cScrollBar.enabled)  {
			brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop));
        } else {
            brw.setSize(0, (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop), ww, wh - (properties.showHeaderBar ? properties.headerBarHeight + properties.paddingTop: properties.paddingTop));
        };
        if(brw.rowsCount > 0) brw.getlimits();
    }
}

function playlistName2icon(name, auto_playlist, images_array) {
    switch (name) {
        case (globalProperties.selection_playlist):
            return images_array.library_icon;
        case (globalProperties.playing_playlist):
            return images_array.library_playback_icon;
        case (globalProperties.whole_library):
            return images_array.whole_library_icon;
        case (properties.newly_added):
            return images_array.newly_added_icon;
        case (globalProperties.create_playlist):
            return images_array.create_playlist;
        case (properties.history):
            return images_array.history_icon;
        case (properties.top_rated):
            return images_array.top_rated;
        case (properties.radios):
            return images_array.radios_icon;
        case (properties.most_played):
            return images_array.most_played_icon;
        case (properties.podcasts):
            return images_array.podcasts_icon;
        case (properties.external_files):
            return images_array.external_files_icon;
        case (globalProperties.filter_playlist):
            return images_array.search_icon;
    }

	if(auto_playlist) {
		return images_array.icon_auto_pl;
	} else {
		return images_array.icon_normal_pl;
	}
}

function get_images() {
    get_images_from_colors_theme = (images_array, adapted_color_theme) => {
        for(var pmKey in PM_ICON_GLYPHS) {
            images_array[pmKey] = pmIcon(PM_ICON_GLYPHS[pmKey]);
        }
        images_array.now_playing_0 = pmIcon(0xED31);
        images_array.now_playing_1 = pmIcon(0xED32);
        images_array.now_playing_2 = pmIcon(0xED33);
		return images_array;
	};

	if(properties.darklayout) {
		color_theme="white\\";
		color_theme_inverse="";
	} else {
		color_theme="";
		color_theme_inverse="white\\";
	}

	images = get_images_from_colors_theme(images,color_theme);
	images_inverse = get_images_from_colors_theme(images_inverse,color_theme_inverse);
}

function get_colors() {
	get_colors_global();
	if(properties.darklayout){
		colors.icon_opacity = 200;
		colors.normal_txt = darkcolors.normal_txt;
		colors.dragdrop_bg_selected_item = GetGrey(0,190);
		colors.dragdrop_line_selected_item = GetGrey(255,45);
		colors.dragdrop_disabled_item = RGBA(255,0,0,60)

		fw_bottomFadeApplyColors(colors, true);
	} else {
		colors.icon_opacity = 255;		
		colors.dragdrop_bg_selected_item = GetGrey(220);
		colors.dragdrop_line_selected_item = GetGrey(205);
		colors.dragdrop_disabled_item = RGBA(255,0,0,60);

		fw_bottomFadeApplyColors(colors, false);
	}
}

function on_font_changed() {
    get_font();
	themeRebuildImages();
	if(brw) brw.setIcons();
	g_filterbox.setSize(ww, cFilterBox.h+2, g_fsize+2);
	g_filterbox.onFontChanged();
    get_metrics();
    brw.repaint();
}

function on_colours_changed() {
    get_colors();
    get_images();
	brw.setIcons();
    if(brw) brw.scrollbar.setNewColors();
    g_filterbox.getImages();
    g_filterbox.reset_colors();
    brw.repaint();
}

function on_script_unload() {
}

function on_key_up(vkey) {
    if(cSettings.visible) {

    } else {
        if(properties.showFilterBox && g_filterbox.inputbox.visible) {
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
}

function on_key_down(vkey) {
    var mask = GetKeyboardMask();
	var active_filterbox = false;
    if(cSettings.visible) {

    } else {
        if(brw.inputboxID >= 0) {
            if (mask == KMask.none) {
                switch (vkey) {
                case VK_ESCAPE:
					if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
					break;
                case 222:
                    brw.inputboxID = -1;
                    brw.repaint();
                    break;
                default:
                    brw.inputbox.on_key_down(vkey);
                };
            };

        } else {

            if(properties.showFilterBox && g_filterbox.inputbox.visible && g_filterbox.inputbox.edit) {
				active_filterbox = g_filterbox.inputbox.isActive();
                g_filterbox.on_key("down", vkey);

            };

            var act_pls = g_active_playlist;

            if (mask == KMask.none) {
                switch (vkey) {
                case VK_F2:
                    var rowId = brw.selectedRow;

					try {
						playlistname = utils.InputBox(window.ID, "重命名播放列表："+plman.GetPlaylistName(brw.rows[rowId].idx), "重命名播放列表", plman.GetPlaylistName(brw.rows[rowId].idx), true);
						if(!playlistname || playlistname == "") playlistname = plman.GetPlaylistName(brw.rows[rowId].idx);
						if (playlistname.length > 1 || (playlistname.length == 1 && (playlistname >= "a" && playlistname <= "z") || (playlistname >= "A" && playlistname <= "Z") || (playlistname >= "0" && playlistname <= "9"))) {
							plman.RenamePlaylist(brw.rows[rowId].idx, playlistname);
							window.Repaint();
						}
					} catch (e) {
					}					
                    break;
                case VK_F3:
                    brw.showActivePlaylist();
                    break;
                case VK_F5:
                    brw.repaint();
                    break;
                case VK_F6:

                    break;
                case VK_TAB:
                    break;
                case VK_BACK:
                    break;
                case VK_ESCAPE:
					if(active_filterbox) g_filterbox.resetSearch();
					else if(g_uihacks.getFullscreenState()) g_uihacks.toggleFullscreen();
					break;
                case 222:
                    brw.inputboxID = -1;
                    break;
                case VK_UP:
                    if(brw.rowsCount > 0) {
                        if(g_filterbox.inputbox && g_filterbox.inputbox.edit) return;
                        var rowId = brw.selectedRow;
                        if(rowId > 0) {
                            if(brw.inputboxID > -1) brw.inputboxID = -1;
                            brw.repaint();
                            brw.selectedRow--;
                            if(brw.selectedRow < 0) brw.selectedRow = 0;
                            brw.showSelectedPlaylist();
                            brw.repaint();
                        };
                    };
                    break;
                case VK_DOWN:
                    if(brw.rowsCount > 0) {
                        if(g_filterbox.inputbox && g_filterbox.inputbox.edit) return;
                        var rowId = brw.selectedRow;
                        if(rowId < brw.rowsCount - 1) {
                            if(brw.inputboxID > -1) brw.inputboxID = -1;
                            brw.repaint();
                            brw.selectedRow++;
                            if(brw.selectedRow > brw.rowsCount - 1) brw.selectedRow = brw.rowsCount - 1;
                            brw.showSelectedPlaylist();
                            brw.repaint();
                        };
                    };
                    break;
				case VK_PGUP:
					if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
						scroll -= brw.h-properties.rowHeight;
						scroll = check_scroll(scroll)
					};
					break;
				case VK_PGDN:
					if(brw.rowsCount > 0 && !brw.keypressed && !cScrollBar.timerID) {
						scroll += brw.h-properties.rowHeight;
						scroll = check_scroll(scroll)
					};
					break;
                case VK_RETURN:
                    if(brw.rowsCount > 0) {
                        if(g_filterbox.inputbox && g_filterbox.inputbox.edit) return;
                        brw.repaint();
						var sel_row = brw.rows[brw.selectedRow];
						if(sel_row && sel_row.isGroup) {
							pmToggleCollapsed(sel_row.groupId);
							brw.populate(true, 21, false);
							brw.repaint();
							break;
						}
						try{
							if(sel_row && sel_row.idx >= 0) plman.ActivePlaylist = sel_row.idx;
						} catch(e){ eoleLog(e); }
                        cPlaylistManager.playlist_switch_pending = true;
                    };
                    break;
				case VK_END:
					if(brw.rowsCount > 0) {
						scroll = ((brw.rowsCount+properties.addedRows_end) * properties.rowHeight) - (brw.totalRowsVis * properties.rowHeight);
						scroll = check_scroll(scroll)
					};
					break;
                case VK_HOME:
                    if(brw.rowsCount > 0) {
                        if(g_filterbox.inputbox && g_filterbox.inputbox.edit) return;
                        if(brw.inputboxID > -1) brw.inputboxID = -1;
                        brw.repaint();
                        brw.selectedRow = 0;
                        brw.showSelectedPlaylist();
                    };
                    break;
                case VK_DELETE:
                    if(!brw.delete_pending && !timers.deletePlaylist) {
                        if(g_filterbox.inputbox && g_filterbox.inputbox.edit) return;
                        if(brw.selectedRow > -1 && brw.selectedRow < brw.rowsCount && brw.rowsCount > 0) {
							var id = brw.selectedRow;
                            DeletePlaylist(brw.rows[id].idx);
                        };
                    };
                    break;
                };
            } else {
                switch(mask) {
                    case KMask.shift:
                        switch(vkey) {
                            case VK_SHIFT:
                                break;
                            case VK_UP:
                                break;
                            case VK_DOWN:
                                break;
                        };
                        break;
                    case KMask.ctrl:
                        if(vkey==65) {

                        };
                        if(vkey==66) {
                            cScrollBar.enabled = !cScrollBar.enabled;
                            window.SetProperty("显示·显示滚动条", cScrollBar.enabled);
                            get_metrics();
                            brw.repaint();
                        };
                        if(vkey==88) {

                        };
                        if(vkey==67) {

                        };
                        if(vkey==86) {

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
                            properties.showHeaderBar = !properties.showHeaderBar;
                            window.SetProperty("显示项·显示顶栏", properties.showHeaderBar);
                            get_metrics();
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
}

function on_char(code) {
    if(brw.inputboxID >= 0) {
        brw.inputbox.on_char(code);
    } else {
        if(properties.showFilterBox && g_filterbox.inputbox.visible) {
            g_filterbox.on_char(code);
        };
    };
}

function on_playback_stop(reason) {
	g_seconds = 0;
  	if(window.IsVisible) {
		switch(reason) {
		case 0:
		case 1:
			brw.PlayingPlaylist = -1;
			brw.repaint();
			break;
		case 2:
			break;
		};
	} else set_update_function('on_playback_stop('+reason+')');
}

function on_playback_new_track(metadb) {
	g_seconds = 0;
	brw.FindPlayingPlaylist();
	if (window.IsVisible) {
		g_metadb = metadb;
		brw.repaint();
	}
}

function on_playback_time(time) {
	g_seconds = time;
	if(window.IsVisible) window.RepaintRect(brw.playing_icon_x,brw.playing_icon_y,brw.playing_icon_w,brw.playing_icon_h);
}

var pmPlaylistsChangedTimer = 0;
function pmApplyPlaylistsChangedRefresh() {
	if(g_first_populate_done && window.IsVisible){
		if(cPlaylistManager.drag_droped) {
			g_cursor.setCursor(IDC_ARROW,46);
		} else {
			if(brw.previous_playlistCount != plman.PlaylistCount) g_filterbox.clearInputbox();
		};
		brw.populate(is_first_populate = false, 4, reset_scroll = false);

		brw.repaint();
		brw.delete_pending = false;
	} else set_update_function('brw.populate(false, 4, false)');
}
function on_playlists_changed() {
	pmLoadGroups();
	pmSanitizeGroups();
	pmSaveGroups();
	if(g_avoid_on_playlists_changed) return;
	if(window.IsVisible) {
		if(pmPlaylistsChangedTimer) clearTimeout(pmPlaylistsChangedTimer);
		pmPlaylistsChangedTimer = setTimeout(function() {
			pmPlaylistsChangedTimer = 0;
			if(g_avoid_on_playlists_changed) return;
			pmApplyPlaylistsChangedRefresh();
		}, 120);
		return;
	}
	pmApplyPlaylistsChangedRefresh();
}
function on_playlist_switch() {	
	if(window.IsVisible) {
		g_active_playlist = plman.ActivePlaylist;
		brw.showActivePlaylist();
		if(brw.selectedRow > brw.rowsCount) brw.selectedRow = brw.getRowIdFromIdx(plman.ActivePlaylist);
		brw.repaint();
	} else set_update_function('on_playlist_switch()');
}

function on_playlist_items_added(playlist_idx) {
	try{
		brw.rows[brw.getRowIdFromIdx(playlist_idx)].update_count();
		if(window.IsVisible) brw.repaint();
	} catch(e){
		eoleLog(e);
	}
}

function on_playlist_items_removed(playlist_idx, new_count) {
	try{
		brw.rows[brw.getRowIdFromIdx(playlist_idx)].item_count = new_count;
		if(window.IsVisible) brw.repaint();
	} catch(e){
		eoleLog(e);
	}
}

function on_focus(is_focused) {
    g_focus = is_focused;
    if(!is_focused && g_filterbox.inputbox.edit) {
		g_filterbox.inputbox.on_focus(is_focused)
        brw.repaint();
    };
}

function check_scroll(scroll___){
    scroll___ < 0 && (scroll___ = 0);
    let rh = properties.rowHeight;
    let end_limit = ((brw.rowsCount + properties.addedRows_end) * rh) - brw.h;
    if (end_limit > 0 && rh > 0) end_limit = Math.floor(end_limit / rh) * rh;
    else end_limit = 0;
    scroll___ !== 0 && scroll___ > end_limit && (scroll___ = end_limit);
    return scroll___;
}

function g_sendResponse() {
	filter_text = g_filterbox.inputbox.text.length === 0
        ? ''
        : g_filterbox.inputbox.text;

    brw.populate(true, 1);
    if(brw.selectedRow < 0 || brw.selectedRow > brw.rowsCount - 1) brw.selectedRow = 0;
}

function darkApply(area, val) {
	if (!(area === 'playlists' || area === 'all')) return;
	properties.darklayout = val;
	try { window.SetProperty("显示·深色布局", val); } catch (eD1) {   }
	try { on_colours_changed(); } catch (eD2) {   }
	try { brw.repaint(); } catch (eD3) {   }
}

function fw_onBusMessage(name, info) {
	if (name === 'eole_theme_dark') { var _s = String(info === undefined ? '' : info), _i = _s.indexOf('|'), _a = (_i >= 0 ? _s.substring(0, _i) : _s), _v = ((_i >= 0 ? _s.substring(_i + 1) : '') === '1'); darkApply(_a, _v); return; }
	if (typeof syncStateFromNotify === 'function' && syncStateFromNotify(name, info)) {
		if (name === 'interface_scaling_mode') {
			try {
				if (typeof fw_scalingApplyMode === 'function') fw_scalingApplyMode(info);
				var _mgScaleAnchor = 0;
				try { if (typeof scroll_ !== 'undefined' && properties.rowHeight > 0) _mgScaleAnchor = scroll_ / Math.max(1, properties.rowHeight); } catch (eScMgAn) { _mgScaleAnchor = 0; }
				try { if (typeof g_tooltip !== 'undefined' && g_tooltip) g_tooltip.Deactivate(); } catch (eScMgTt) {   }
				try { on_mouse_leave(); } catch (eScMgLv) {   }
				try {
					var _gz = (typeof eoleFactor === 'function') ? eoleFactor() : 1;
					g_zoom_percent = (_gz > 1.001) ? Math.round(100 * _gz) : 100;
				} catch (eScMg0) { g_zoom_percent = 100; }
				on_font_changed();
				try {
					if (typeof brw !== 'undefined' && brw) {
						var _mgScaleScroll = check_scroll(_mgScaleAnchor * properties.rowHeight);
						scroll = scroll_ = scroll_prev = _mgScaleScroll;
						isScrolling = false;
						if (brw.scrollbar) {
							brw.scrollbar.updateScrollbar();
							if (typeof brw.scrollbar.setCursorButton === 'function') brw.scrollbar.setCursorButton();
						}
						brw.repaint();
					}
				} catch (eScMgRs) {   }
			} catch (eScMg) {   }
			return;
		}
		try { window.Repaint(); } catch (eSyncRp) {   }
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
        case "use_ratings_file_tags":
            globalProperties.use_ratings_file_tags = info;
            window.SetProperty("全局·评级存入文件标签", globalProperties.use_ratings_file_tags);
            reloadPanelSafe();
		break;
		case "colors":
			globalProperties.colorsMainPanel = info;
			window.SetProperty("全局·主面板配色", globalProperties.colorsMainPanel);
			on_colours_changed();
		break;
		case "setGlobalParameter":
			try { setGlobalParameter(info[0], info[1]); } catch (eSGP) {   }
		break;
		case "UpdatePlaylistsManager":			
		case "UpdatePlaylists":
			g_avoid_on_playlists_changed=false;
			on_playlists_changed();
		break;
		case "set_font":
			globalProperties.fontAdjustement = info;
			window.SetProperty("全局·字体调整", globalProperties.fontAdjustement),
			on_font_changed();
		break;
		case "rePopulate":
			if(window.IsVisible){
				brw.populate(true, 16, true);
			} else {set_update_function("brw.populate(true, 16, true)");}
			break;
		case "playlistpanel_width":
			playlistpanel_width.value = info;
			break;
		case "layout_state":
			layout_state.value = info;
			if(layout_state.isEqual(1)) fw_notify("pmanager_height",window.Height);
			break;
		case "WSH_panels_reload":
			reloadPanelSafe();
		break;
		case "refresh_filters":
			if(typeof info[1] !== 'undefined') {
				properties.filtred_playlist_idx = info[1];
				window.SetProperty("属性·筛选结果播放列表索引", properties.filtred_playlist_idx);
			} else if(properties.filtred_playlist_idx>-1 && plman.GetPlaylistName(plman.ActivePlaylist)!=globalProperties.filter_playlist) {
				properties.filtred_playlist_idx = -1;
				window.SetProperty("属性·筛选结果播放列表索引", properties.filtred_playlist_idx)
			}
		break;		
    };
}

function on_drag_enter() {
    g_dragndrop_status = true;
}

function on_drag_leave() {
	g_resizing.on_drag("leave", 0, 0, null);
    g_dragndrop_status = false;
    g_dragndrop_trackId = -1;
    g_dragndrop_rowId = -1;
    g_dragndrop_targetPlaylistId = -1;
    brw.buttonclicked = false;
    cScrollBar.timerID && window.ClearInterval(cScrollBar.timerID);
    cScrollBar.timerID = false;
	brw.on_mouse("leave", 0, 0);
    brw.repaint();
}

function on_drag_over(action, x, y, mask) {

    if(x == g_dragndrop_x && y == g_dragndrop_y) return true;

    g_dragndrop_trackId = -1;
    g_dragndrop_rowId = -1;
    g_dragndrop_targetPlaylistId = -1;
    g_dragndrop_bottom = false;

    brw.on_mouse("drag_over", x, y);
    brw.repaint();

	try{
		if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].isAutoPlaylist) {
			return;
		} else if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].isGroup) {
			action.Text = "移入分组";
		} else if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].idx>-1) {
			action.Text = "插入";
		} else {
			action.Text = "新建播放列表";
		}
	} catch (e) {   }

    g_dragndrop_x = x;
    g_dragndrop_y = y;
}

function on_drag_drop(action, x, y, mask) {
    if(y > brw.y) {
        var drop_done = false;
		var rename_playlist = false;
        var drop_into_group = null;
        if(brw.activeRow > -1) {
            drop_done = true;
			if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].isAutoPlaylist) {
				action.Effect = 0;
				HtmlMsg("错误", "'"+plman.GetPlaylistName(brw.rows[g_dragndrop_targetPlaylistId].idx)+"' 是自动生成的播放列表（自动播放列表）。\n无法手动向自动播放列表添加曲目", "确定");
            } else if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].isGroup) {
                drop_into_group = brw.rows[g_dragndrop_targetPlaylistId].groupId;
				var total_pl = plman.PlaylistCount;
				plman.CreatePlaylist(total_pl, "拖放的项目");
				action.Effect = 1;
				action.Playlist = total_pl;
				action.ToSelect = false;
				rename_playlist = true;
            } else if(g_dragndrop_targetPlaylistId > -1 && brw.rows[g_dragndrop_targetPlaylistId].idx>-1) {
                action.Effect = 1;
                action.Playlist = brw.rows[g_dragndrop_targetPlaylistId].idx;
				action.Base = plman.PlaylistItemCount(brw.rows[g_dragndrop_targetPlaylistId].idx);
                action.ToSelect = false;
            } else {
				drop_done = true;
				var total_pl = plman.PlaylistCount;
				plman.CreatePlaylist(total_pl, "拖放的项目");
				action.Effect = 1;
				action.Playlist = total_pl;
				action.ToSelect = false;
				rename_playlist = true;
			}
        } else {
            drop_done = true;
            var total_pl = plman.PlaylistCount;
            plman.CreatePlaylist(total_pl, "拖放的项目");
            action.Effect = 1;
            action.Playlist = total_pl;
            action.ToSelect = false;
			rename_playlist = true;
        };
		if(rename_playlist){
			try {
				playlistname = utils.InputBox(window.ID, "为您的播放列表命名？", "重命名播放列表", plman.GetPlaylistName(total_pl), true);
				if(!playlistname || playlistname == "") playlistname = plman.GetPlaylistName(total_pl);
				if (playlistname.length > 1 || (playlistname.length == 1 && (playlistname >= "a" && playlistname <= "z") || (playlistname >= "A" && playlistname <= "Z") || (playlistname >= "0" && playlistname <= "9"))) {
					plman.RenamePlaylist(total_pl, playlistname);
					window.Repaint();
				}
			} catch (e) {
			}
		}
		if(drop_into_group) {
			try {
				var new_guid = plman.GetGUID(total_pl);
				if(new_guid) pmMoveIntoGroup([total_pl], drop_into_group);
				var dg = pmFindGroup(drop_into_group);
				if(dg) { dg.collapsed = false; pmSaveGroups(); }
				brw.populate(true, 18, false);
			} catch (eDG) {   }
		}
        if(drop_done) {
            if(!blink.timer) {
                blink.x = x;
                blink.y = y;
                blink.totaltracks = 1;
                blink.id = brw.activeRow;
                blink.counter = 0;
                blink.timer = setInterval(function() {
                    blink.counter++;
                    if(blink.counter > 7) {
                        blink.timer && window.ClearInterval(blink.timer);
                        blink.timer = false;
                        blink.counter = -1;
                        blink.id = null;
                    };
                    try {
                        if (blink.y >= 0 && blink.y < window.Height) {
                            window.RepaintRect(0, Math.max(0, blink.y - 2), window.Width,
                                (properties.rowHeight || 42) + 4);
                        } else {
                            brw.repaint();
                        }
                    } catch (eBlinkR) { brw.repaint(); }
                }, 125);
            };
        };
    }
    g_dragndrop_status = false;
    brw.repaint();
}

function on_init() {
	if(plman.GetPlaylistName(plman.ActivePlaylist)==globalProperties.filter_playlist && properties.filtred_playlist_idx>-1)
		plman.ActivePlaylist = properties.filtred_playlist_idx;

    window.DlgCode = 0x0004;

    get_font();
    get_colors();
    get_metrics();
	get_images();

	g_cursor = new oCursor();
    g_active_playlist = plman.ActivePlaylist;
	g_resizing = new Resizing("playlistmanager",false,true);
	g_tooltip = new oTooltip();

    brw = new oBrowser("brw");
	brw.startTimer();

    g_filterbox = new oFilterBox();
    g_filterbox.inputbox.visible = true;
}

on_init();
