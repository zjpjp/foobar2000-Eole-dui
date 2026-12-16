var settings_file_not_found = false;
var g_settings_file_index = null;

var g_panelSettings = [];
function panelSetting(name) {
	for (var i = 0; i < g_panelSettings.length; ++i) {
		if (g_panelSettings[i].name === name) return g_panelSettings[i];
	}
	return null;
}

function getSettingsFilesForPrefix(prefix) {
	if (g_settings_file_index === null) {
		try { g_settings_file_index = utils.Glob(SettingsPath + "*"); }
		catch (e) { g_settings_file_index = []; }
		if (!g_settings_file_index) g_settings_file_index = [];
	}
	var result = [];
	for (var i = 0; i < g_settings_file_index.length; i++) {
		var path = g_settings_file_index[i];
		var slash = path.lastIndexOf('\\');
		if (slash < 0) slash = path.lastIndexOf('/');
		var name = path.substring(slash + 1);
		if (name.substring(0, prefix.length) === prefix) result.push(path);
	}
	result.sort();
	return result;
}

oPanelSetting = function (name, file_prefix, default_value, min_value, max_value, int_value, update_settings_file_not_found) {
	this.name = name;	
	this.file_prefix = file_prefix;
	this.key = String(file_prefix).replace(/_+$/, "");
	this.default_value = default_value;
	this.max_value = max_value;
	this.min_value = min_value;	
	this.int_value = typeof int_value !== 'undefined' ? int_value : true;	
	this.update_settings_file_not_found = typeof update_settings_file_not_found !== 'undefined' ? update_settings_file_not_found : true;	
	this.grouped = (typeof eoleStateGroupDef === 'function') && !!eoleStateGroupDef(this.key);
	this.getFileValue = function () {
		if (this.grouped) {
			var ensured = eoleStateEnsure(this.key, this.default_value);
			this.value = this.int_value ? parseInt(ensured.value, 10) : ensured.value;
			if (this.update_settings_file_not_found && ensured.created) settings_file_not_found = true;
			return this.value;
		}
		var setting_file = getSettingsFilesForPrefix(this.file_prefix);
		if(setting_file.length>=1){
			var last_underscore = setting_file[0].lastIndexOf('_');
			this.value = setting_file[0].substring(last_underscore + 1);
			if(this.int_value) this.value = parseInt(this.value);
			if(setting_file.length>1){
				for(var i=1;i<setting_file.length;i++) {
					g_files.DeleteFile(setting_file[i]);
				}
				g_settings_file_index = null;
			}
		} else {
			this.value = this.default_value;
			var new_path = SettingsPath+this.file_prefix+this.value;
			g_files.CreateTextFile(new_path, true).Close();
			if (g_settings_file_index) g_settings_file_index.push(new_path);
			if(this.update_settings_file_not_found) {
				settings_file_not_found = true;	
			}
		}
		return this.value;
    };
	this.getValue = function () {		
		return this.value;
	}	
	this.getNumberOfState = function () {
		return (this.max_value-this.min_value);
	}	
	this.setValue = function (new_value, refresh_panel) {	
		refresh_panel = typeof refresh_panel !== 'undefined' ? refresh_panel : true;	
		if(new_value==this.value) return;
		if(new_value>this.max_value) new_value = this.max_value;
		else if(new_value<this.min_value) new_value = this.min_value;
		if (this.grouped) {
			try { eoleStateSet(this.key, new_value); } catch (eGroupSet) {   }
		} else {
			if(g_files.FileExists(SettingsPath+this.file_prefix+new_value)) g_files.DeleteFile(SettingsPath+this.file_prefix+new_value);
			if(!g_files.FileExists(SettingsPath+this.file_prefix+this.value)) g_files.CreateTextFile(SettingsPath+this.file_prefix+this.value, true).Close();	
			g_files.MoveFile(SettingsPath + this.file_prefix + this.value,SettingsPath + this.file_prefix + new_value);
		}
		g_settings_file_index = null;
		g_avoid_on_metadb_changed = true;
		this.value = new_value;
		if (typeof onPanelSettingChanged === 'function') {
			try { onPanelSettingChanged(this.name, this.value); } catch (eHook) {   }
		}
		window.NotifyOthers("g_avoid_on_metadb_changed",true);			
		window.NotifyOthers(this.name,this.value);	
		if(refresh_panel!==false) RefreshPSS();
	}
	this.setDefault = function () {
		this.setValue(this.default_value);
	}	
	this.toggleValue = function (refresh_panel) {
		if(this.value==0) this.setValue(1, refresh_panel);
		else this.setValue(0, refresh_panel);
	}
	this.isEqual = function (test_value) {
		return (this.value==test_value);
	}		
	this.isActive = function () {
		return (this.value>0);
	}	
	this.isMaximumValue = function () {
		return (this.value==this.max_value);
	}
	this.isMinimumValue = function () {
		return (this.value==this.min_value);
	}	
	this.decrement = function (decrement_value) {
		this.setValue(parseInt(this.value)-decrement_value);		
	}	
	this.increment = function (increment_value) {
		this.setValue(parseInt(this.value)+increment_value);		
	}	
	this.cycleIncrement = function (increment_value, refresh_panel) {
		var new_value = parseInt(this.value)+increment_value;
		if(new_value>this.max_value) new_value = this.min_value;
		this.setValue(new_value, refresh_panel);		
	}	
	this.cycleDecrement = function (decrement_value, refresh_panel) {
		var new_value = parseInt(this.value)-decrement_value;
		if(new_value<this.min_value) new_value = this.max_value;
		this.setValue(new_value, refresh_panel);		
	}	
	this.userInputValue = function (msg,title) {
		try {
			var raw = utils.InputBox(window.ID, msg, title, this.value, true);
			if (raw === "" || typeof raw === 'undefined') return;
			var v = parseInt(raw, 10);
			if (!isFinite(v)) return;
			this.setValue(v);
		} catch (e) {
		}				
	}		
	this.getFileValue();
	g_panelSettings.push(this);
}
function RefreshPSS() { window.NotifyOthers("eole_layout", true); }

function syncStateFromNotify(name, info) {
	var ps = panelSetting(name);
	if (!ps) return false;
	var v;
	if (typeof info === 'number') { v = info; }
	else if (typeof info === 'boolean') { v = info ? 1 : 0; }
	else if (typeof info === 'string') { v = parseInt(info, 10); if (!isFinite(v)) v = (info === 'true' ? 1 : 0); }
	else return false;
	if (!isFinite(v)) return false;
	if (v < ps.min_value) v = ps.min_value;
	if (v > ps.max_value) v = ps.max_value;
	if (v === ps.value) return false;
	ps.value = v;
	if (ps.grouped && typeof eoleStateAdopt === 'function') {
		try { eoleStateAdopt(ps.key, v); } catch (eAdopt) {   }
	}
	if (typeof onPanelSettingChanged === 'function') {
		try { onPanelSettingChanged(name, v); } catch (eHookSync) {   }
	}
	return true;
}

var main_panel_state = new oPanelSetting("main_panel_state", "MAINPANEL_", 0, 0, 7);
var layout_state = new oPanelSetting("layout_state", "LAYOUT_", 0, 0, 1);

var interface_scaling_mode = new oPanelSetting("interface_scaling_mode", "INTERFACESCALING_", 0, 0, 5, true, false);

var EoleScaling = {
	FACTORS: [1, 1, 1.25, 1.5, 1.75, 2],
	isValidMode: function (mode) {
		return typeof mode === 'number' && isFinite(mode) && Math.floor(mode) === mode && mode >= 0 && mode <= 5;
	},
	systemFactor: function () {
		try {
			var dpi = window.DPI;
			if (typeof dpi === 'number' && isFinite(dpi) && dpi > 0) return dpi / 96;
		} catch (eDPI) {   }
		return 1;
	},
	getMode: function () {
		var mode = Number(interface_scaling_mode.getValue());
		return this.isValidMode(mode) ? mode : 0;
	},
	quantFactor: function (f) {
		var steps = [1, 1.25, 1.5, 1.75, 2];
		var v = Number(f);
		if (!(v > 1)) return 1;
		var best = 1, d = 1e9;
		for (var i = 0; i < steps.length; ++i) {
			var dd = Math.abs(v - steps[i]);
			if (dd < d) { d = dd; best = steps[i]; }
		}
		return best;
	},
	getFactor: function () {
		var mode = this.getMode();
		if (mode !== 0) return this.FACTORS[mode];
		return this.quantFactor(this.systemFactor());
	},
	scale: function (logicalSize) {
		var n = Number(logicalSize);
		if (!(n > 0)) return 0;
		var scaled = n * this.getFactor();
		return (scaled - Math.floor(scaled) <= 0.5) ? Math.floor(scaled) : Math.round(scaled);
	},
	fontSize: function (logicalSize) {
		var n = Number(logicalSize);
		if (!(n > 0)) return 1;
		return Math.max(1, Math.round(n * this.getFactor()));
	},
	setMode: function (mode) {
		if (!this.isValidMode(mode)) return;
		try { interface_scaling_mode.getFileValue(); } catch (eGFV) {   }
		interface_scaling_mode.setValue(mode, false);
		try { window.NotifyOthers("interface_scaling_mode", mode); } catch (eN0) {   }
		if (typeof RefreshPSS === 'function') RefreshPSS();
	},
	onNotify: function (name, info) {
		if (name !== "interface_scaling_mode") return false;
		var v = Number(info);
		if (this.isValidMode(v)) interface_scaling_mode.value = v;
		return true;
	}
};

var darklib_state = new oPanelSetting("darklib_state", "DARKLIB_", 0, 0, 1);
var darkplaylist_state = new oPanelSetting("darkplaylist_state", "DARKPLAYLIST_", 0, 0, 1);
var darkbio_state = new oPanelSetting("darkbio_state", "DARKBIO_", 0, 0, 1);
var darkbiostick_state = new oPanelSetting("darkbiostick_state", "DARKBIOSTICK_", 0, 0, 1);
var darklxbox_state = new oPanelSetting("darklxbox_state", "DARKLXBOX_", 0, 0, 1);
var darkmini_state = new oPanelSetting("darkmini_state", "DARKMINI_", 0, 0, 1);

var showtrackinfo_big = new oPanelSetting("showtrackinfo_big", "SHOWTRACKINFOBIG_", 0, 0, 1);
var showtrackinfo_small = new oPanelSetting("showtrackinfo_small", "SHOWTRACKINFOSMALL_", 0, 0, 1);

var coverpanel_state_mini = new oPanelSetting("coverpanel_state_mini", "COVERPANELMINI_", 1, 0, 1);
var coverpanel_state_big = new oPanelSetting("coverpanel_state_big", "COVERPANELBIG_", 1, 0, 1);
var filters_panel_state = new oPanelSetting("filters_panel_state", "FILTERSPANEL_", 3, 0, 5);
var libraryfilter_state = new oPanelSetting("libraryfilter_state", "LIBRARYFILTER_", 1, 0, 1);
var lyrics_state = new oPanelSetting("lyrics_state", "LYRICS_", 5, 0, 11);
var librarytree = new oPanelSetting("librarytree", "LIBRARYTREE_", 1, 0, 1);
var mini_controlbar = new oPanelSetting("mini_controlbar", "MINICONTROLBAR_", 1, 0, 1);
var compact_titlebar = new oPanelSetting("compacttitlebar", "COMPACTTITLEBAR_", 3, 0, 3);

var filter1_state = new oPanelSetting("filter1_state", "FILTER1_", 1, 0, 1);
var filter2_state = new oPanelSetting("filter2_state", "FILTER2_", 1, 0, 1);
var filter3_state = new oPanelSetting("filter3_state", "FILTER3_", 1, 0, 1);

var nowplayinglib_state = new oPanelSetting("nowplayinglib_state", "NOWPLAYINGLIB_", 0, 0, 1);
var nowplayingplaylist_state = new oPanelSetting("nowplayingplaylist_state", "NOWPLAYINGPLAYLIST_", 1, 0, 1);
var nowplayingbio_state = new oPanelSetting("nowplayingbio_state", "NOWPLAYINGBIO_", 1, 0, 1);
var nowplayinglxbox_state = new oPanelSetting("nowplayinglxbox_state", "NOWPLAYINGLXBOX_", 0, 0, 1);
var nowplayingmdrop_state = new oPanelSetting("nowplayingmdrop_state", "NOWPLAYINGMDROP_", 1, 0, 1);
var nowplayingmpv_state = new oPanelSetting("nowplayingmpv_state", "NOWPLAYINGMPV_", 1, 0, 1);
var nowplayingtheme_state = new oPanelSetting("nowplayingtheme_state", "NOWPLAYINGTHEME_", 0, 0, 1);

var trackinfoslib_state = new oPanelSetting("trackinfoslib_state", "TRACKINFOSLIB_", 1, 0, 2);
var trackinfosplaylist_state = new oPanelSetting("trackinfosplaylist_state", "TRACKINFOSPLAYLIST_", 1, 0, 2);
var trackinfosbio_state = new oPanelSetting("trackinfosbio_state", "TRACKINFOSBIO_", 1, 0, 2);
var trackinfoslxbox_state = new oPanelSetting("trackinfoslxbox_state", "TRACKINFOSLXBOX_", 1, 0, 2);
var trackinfosmdrop_state = new oPanelSetting("trackinfosmdrop_state", "TRACKINFOSMDROP_", 1, 0, 2);
var trackinfosmpv_state = new oPanelSetting("trackinfosmpv_state", "TRACKINFOSMPV_", 1, 0, 2);
var trackinfostheme_state = new oPanelSetting("trackinfostheme_state", "TRACKINFOSTHEME_", 1, 0, 2);
var trackinfostext_state = new oPanelSetting("trackinfostext_state", "TRACKINFOSTEXT_", 1, 0, 1);

var milkdropvis_state = new oPanelSetting("milkdropvis_state", "MILKDROPVIS_", 61, 0, 9999);
var milkdropfps_state = new oPanelSetting("milkdropfps_state", "MILKDROPFPS_", 0, 0, 2);

function eoleWidthStepPx(v) { var n = parseInt(v, 10); if (!isFinite(n)) n = 5; return Math.abs(n); }
function eolePctWidthStub(side, title) {
	return {
		value: null,
		increment: function (n) { try { eolePanelPctStep(side, eoleWidthStepPx(n)); } catch (eInc) {   } },
		decrement: function (n) { try { eolePanelPctStep(side, -eoleWidthStepPx(n)); } catch (eDec) {   } },
		setDefault: function () { try { eolePanelPctReset(side); } catch (eDef) {   } },
		userInputValue: function () { try { eolePanelPctAsk(side, title); } catch (eAsk) {   } }
	};
}
var libraryfilter_width = eolePctWidthStub('l', '自定义左侧菜单宽度');
var playlistpanel_width = eolePctWidthStub('m', '自定义播放列表管理器宽度');
var rightplaylist_width = eolePctWidthStub('r', '自定义播放列表宽度');

function getNowPlayingState(){
	switch(main_panel_state.value){
		case 0:
			return nowplayinglib_state.value;
		break;
		case 1:
			return nowplayingplaylist_state.value;
		break;
		case 2:
			return nowplayingbio_state.value;
		break;
		case 3:
			return nowplayinglxbox_state.value;
		break;
		case 4:
			return nowplayingmdrop_state.value;
		break;		
		case 5:
			return nowplayingmpv_state.value;
		break;
		case 6:
			return nowplayingtheme_state.value;
		break;
	}	
}
function getTrackInfosState(){
	switch(main_panel_state.value){
		case 0:
			return trackinfoslib_state.value;
		break;
		case 1:
			return trackinfosplaylist_state.value;
		break;
		case 2:
			return trackinfosbio_state.value;
		break;
		case 3:
			return trackinfoslxbox_state.value;
		break;
		case 4:
			return trackinfosmdrop_state.value;
		break;		
		case 5:
			return trackinfosmpv_state.value;
		break;
		case 6:
			return trackinfostheme_state.value;
		break;
	}	
}
function getTrackInfosVisibility(){
	switch(main_panel_state.value){
		case 0:
			return (trackinfoslib_state.value>=1 && nowplayinglib_state.value==1);
		break;
		case 1:
			return (trackinfosplaylist_state.value>=1 && nowplayingplaylist_state.value==1);
		break;
		case 2:
			return (trackinfosbio_state.value>=1 && nowplayingbio_state.value==1);
		break;
		case 3:
			return (trackinfoslxbox_state.value>=1 && nowplayinglxbox_state.value==1);
		break;
		case 4:
			return (trackinfosmdrop_state.value>=1 && nowplayingmdrop_state.value==1);
		break;		
		case 5:
			return (trackinfosmpv_state.value>=1 && nowplayingmpv_state.value==1);
		break;
		case 6:
			return (trackinfostheme_state.value>=1 && nowplayingtheme_state.value==1);
		break;
	}	
}
function getRightPlaylistState(){
	return (nowplayinglib_state.isActive());
}

try { if (typeof eoleStateFlushDirty === 'function') eoleStateFlushDirty(); } catch (eFlushDefaults) {   }
