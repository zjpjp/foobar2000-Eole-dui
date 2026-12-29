/*
 * Eole / Biography / Lxbox shared notification bus adapter.
 * Uses BroadcastChannel; receivers implement fw_onBusMessage(name, info).
 */
var FW_BUS_VERSION = 1;
var FW_BUS_CHANNEL_NAME = 'eole.lxbox.bus.v1';
var fw_bus_channel_obj = null;
var fw_bus_is_started = false;
var fw_bus_paint_watch = '';
var fw_bus_last_paint_at = 0;

function fw_busInit() {
    if (fw_bus_is_started) return true;
    if (typeof BroadcastChannel === 'undefined') return false;
    try {
        fw_bus_channel_obj = new BroadcastChannel(FW_BUS_CHANNEL_NAME);
        fw_bus_channel_obj.onmessage = function (ev) {
            var d = ev && ev.data;
            if (!d || d.__eole_bus !== 1 || d.v !== FW_BUS_VERSION) return;
            var name = String(d.name || '');
            if (!name) return;
            if (name === 'fullscreenWallpaperPending') {
                try {
                    if (typeof fw_wallPendingSet === 'function') fw_wallPendingSet(d.info);
                } catch (eWallPending) { }
                return;
            }
            if (name === 'eole_paint_watch') {
                fw_bus_paint_watch = String(d.info || '');
                if (fw_bus_paint_watch && fw_bus_last_paint_at && (Date.now() - fw_bus_last_paint_at) < 150) {
                    var paintTok = fw_bus_paint_watch;
                    fw_bus_paint_watch = '';
                    try { fw_notify('eole_panel_painted', { name: String(window.Name || ''), token: paintTok }); } catch (ePaintWatch) { }
                }
                return;
            }
            try {
                if (typeof fw_onBusMessage === 'function') fw_onBusMessage(name, d.info);
            } catch (eBusHandler) {
                try { if (typeof eoleLog === 'function') eoleLog(eBusHandler); } catch (eBusLog) { }
            }
        };
        fw_bus_channel_obj.onmessageerror = function (ev) {
            try {
                var msg = (ev && ev.errorMessage) ? ev.errorMessage : 'BroadcastChannel messageerror';
                if (typeof eoleLog === 'function') eoleLog(msg);
            } catch (eBusErr) { }
        };
        fw_bus_is_started = true;
        return true;
    } catch (eBusInit) {
        fw_bus_channel_obj = null;
        fw_bus_is_started = false;
        return false;
    }
}

function fw_notify(name, info) {
    var msgName = String(name || '');
    if (!msgName) return false;
    if (fw_busInit() && fw_bus_channel_obj) {
        try {
            var payload = { __eole_bus: 1, v: FW_BUS_VERSION, name: msgName };
            if (info !== undefined) payload.info = info;
            fw_bus_channel_obj.postMessage(payload);
            return true;
        } catch (eBusPost) {
            return false;
        }
    }
    return false;
}

function fw_busClose() {
    try {
        if (fw_bus_channel_obj) fw_bus_channel_obj.close();
    } catch (eBusClose) { }
    fw_bus_channel_obj = null;
    fw_bus_is_started = false;
}