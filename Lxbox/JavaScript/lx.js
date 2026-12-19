
(function (global) {
  'use strict';

  var NM = global.NM = global.NM || {};

  var HOST_FB = null;
  try { if (typeof fb !== 'undefined' && fb) HOST_FB = fb; } catch (e) {}
  if (!HOST_FB) { try { if (global.fb) HOST_FB = global.fb; } catch (e) {} }
  if (!HOST_FB) HOST_FB = {};

  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
         + '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';

  function parseHeaderText(raw) {
    if (!raw) return {};
    if (typeof raw === 'object') return raw;
    try {
      var j = JSON.parse(String(raw));
      return j && typeof j === 'object' ? j : {};
    } catch (e) {
      return {};
    }
  }

  function normalizeHeaders(h) {
    var out = {};
    if (h) {
      Object.keys(h).forEach(function (k) {
        if (h[k] != null) out[k] = String(h[k]);
      });
    }
    var lower = Object.keys(out).map(function (k) { return k.toLowerCase(); });
    if (lower.indexOf('user-agent') < 0) out['User-Agent'] = UA;
    return out;
  }

  function hostRequest(opt) {
    return new Promise(function (resolve, reject) {
      var method = String(opt.method || 'GET').toUpperCase();
      var body = opt.body;
      if (body != null && typeof body !== 'string') {
        try { body = JSON.stringify(body); } catch (e) { body = String(body); }
      }
      if (typeof http === 'undefined' || !http.RequestAsync) {
        reject(new Error('当前 JSplitter 版本不支持异步网络请求'));
        return;
      }
      var headers = normalizeHeaders(opt.headers);
      var hasRange = Object.keys(headers).some(function (k) { return k.toLowerCase() === 'range'; });
      var ms = opt.timeout > 0 ? opt.timeout : 20000;
      var settled = false, task = null, timer = null;
      function finishReject(err) {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        reject(err);
      }
      try {
        var reqOpt = { Method: method, Headers: headers };
        if (body != null) reqOpt.Body = String(body);
        task = http.RequestAsync(String(opt.url), reqOpt);
      } catch (e) {
        reject(e);
        return;
      }
      timer = setTimeout(function () {
        try { if (task) task.Abort(); } catch (eAb) {}
        finishReject(new Error('请求超时（' + Math.round(ms / 1000) + 's）'));
      }, ms);
      task.Result.then(function (res) {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        var code = Number(res && res.Status) || 0;
        var text = (res && res.Body != null) ? String(res.Body) : '';
        resolve({
          status: code,
          headers: parseHeaderText(res && res.Headers),
          body: text,
          range: hasRange
        });
      }).catch(function (err) {
        if (settled) return;
        var extra = opt.url ? '，URL：' + String(opt.url).slice(0, 160) : '';
        var msg = (err && err.name === 'AbortError') ? '请求超时（' + Math.round(ms / 1000) + 's）'
          : 'HTTP 请求失败（' + String((err && err.message) || err || '网络错误') + extra + '）';
        finishReject(new Error(msg));
      });
    });
  }

  function publish(name, value) {
    try { global[name] = value; } catch (e) {}
    try {
      if (typeof globalThis !== 'undefined' && globalThis !== global) globalThis[name] = value;
    } catch (e) {}
  }

  function downloadFile(url, dest, timeout) {
    return new Promise(function (resolve, reject) {
      var key = String(dest || '');
      if (!key) {
        reject(new Error('缓存路径为空'));
        return;
      }
      if (typeof http === 'undefined' || !http.DownloadAsync) {
        reject(new Error('当前 JSplitter 版本不支持异步下载'));
        return;
      }
      var ms = timeout > 0 ? timeout : 180000;
      var settled = false, task = null, timer = null;
      function finishReject(err) {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        reject(err);
      }
      function armTimer() {
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          try { if (task) task.Abort(); } catch (eAb) {}
          finishReject(new Error('下载超时（' + Math.round(ms / 1000) + 's）'));
        }, ms);
      }
      try {
        task = http.DownloadAsync(String(url), key, {
          Headers: { 'User-Agent': UA },
          OnProgress: function () { if (!settled) armTimer(); }
        });
      } catch (e) {
        reject(e);
        return;
      }
      armTimer();
      task.Result.then(function (res) {
        if (settled) return;
        settled = true;
        if (timer) { clearTimeout(timer); timer = null; }
        resolve(String((res && res.Path) || key));
      }).catch(function (err) {
        if (settled) return;
        var msg = (err && err.name === 'AbortError') ? '已取消'
          : String((err && err.message) || err || '下载失败');
        finishReject(new Error(msg));
      });
    });
  }

  var probeSeq = 0;
  var probeTasks = Object.create(null);

  function probeDir() {
    var base = trimSlash(NM.lxRoot || NM.moduleDir || '');
    if (!base) {
      try { base = trimSlash(HOST_FB.ProfilePath || '') + 'LX-probe'; } catch (e) { base = ''; }
    }
    if (!base) return '';
    var dir = base + '\\.probe';
    try { utils.CreateFolder(dir); } catch (e) {}
    return dir;
  }

  function curlExe() {
    var sys = 'C:\\Windows\\System32\\curl.exe';
    try { if (utils.FileExists(sys)) return sys; } catch (e) {}
    return 'curl.exe';
  }

  function parseCurlHeaders(text) {
    var out = { status: 0, headers: {} };
    if (!text) return out;
    var blocks = String(text).replace(/\r\n/g, '\n').split('\n\n');
    for (var i = blocks.length - 1; i >= 0; i--) {
      var lines = blocks[i].split('\n').filter(function (l) { return l.trim() !== ''; });
      if (!lines.length) continue;
      var m = /^HTTP\/\d(?:\.\d)?\s+(\d{3})/.exec(lines[0]);
      if (!m) continue;
      out.status = Number(m[1]);
      for (var j = 1; j < lines.length; j++) {
        var k = lines[j].indexOf(':');
        if (k <= 0) continue;
        out.headers[lines[j].slice(0, k).trim().toLowerCase()] = lines[j].slice(k + 1).trim();
      }
      break;
    }
    return out;
  }

  function encodeUrl(u) {
    u = String(u || '');
    return /[^\x00-\x7F]/.test(u) ? encodeURI(u) : u;
  }

  function binaryProbe(url, headers, timeout) {
    return new Promise(function (resolve, reject) {
      var dir = probeDir();
      if (!dir) {
        reject(new Error('没有可用的探测临时目录'));
        return;
      }

      var stamp = Date.now().toString(36) + '_' + (++probeSeq);
      var bodyPath = dir + '\\p' + stamp + '.bin';
      var headPath = dir + '\\p' + stamp + '.hdr';

      var range = '';
      var extra = [];
      Object.keys(headers || {}).forEach(function (k) {
        var v = headers[k];
        if (v == null) return;
        var lower = String(k).toLowerCase();
        if (lower === 'range') { range = String(v); return; }
        if (lower === 'user-agent') return;
        extra.push('-H');
        extra.push(k + ': ' + v);
      });
      range = String(range || 'bytes=0-63').replace(/^bytes\s*=\s*/i, '');

      var ms = timeout > 0 ? timeout : 15000;
      var args = ['-s', '-L', '--max-time', String(Math.max(5, Math.round(ms / 1000))),
                  '-r', range, '-o', bodyPath, '-D', headPath, '-A', UA]
                 .concat(extra);
      args.push(encodeUrl(url));

      var taskId;
      try {
        taskId = utils.RunCmdAsync(curlExe(), args, '', 0, ms + 5000);
      } catch (e) {
        reject(e);
        return;
      }

      var timer = setTimeout(function () {
        if (!probeTasks[taskId]) return;
        delete probeTasks[taskId];
        reject(new Error('探测超时'));
      }, ms + 8000);

      probeTasks[taskId] = {
        bodyPath: bodyPath, headPath: headPath, resolve: resolve, reject: reject, timer: timer
      };
    });
  }

  function onRunCmdAsyncDone(task_id, success, exit_code, stdout, stderr) {
    
    var cmd = cmdTasks[task_id];
    if (cmd) {
      delete cmdTasks[task_id];
      clearTimeout(cmd.timer);
      cmd.resolve({
        success: !!success,
        exitCode: exit_code,
        stdout: stdout == null ? '' : String(stdout),
        stderr: stderr == null ? '' : String(stderr)
      });
      return;
    }

    var slot = probeTasks[task_id];
    if (!slot) return;
    delete probeTasks[task_id];
    clearTimeout(slot.timer);

    var body = null;
    var headText = '';
    try { body = utils.ReadBinaryFile(slot.bodyPath); } catch (e) {}
    try { headText = utils.ReadTextFile(slot.headPath); } catch (e) {}
    try { utils.RemovePath(slot.bodyPath); } catch (e) {}
    try { utils.RemovePath(slot.headPath); } catch (e) {}

    if (!success) {
      slot.reject(new Error('curl 失败（exit ' + exit_code + '）' +
        (stderr ? '：' + String(stderr).slice(0, 120) : '')));
      return;
    }
    if (!body || !body.length) {
      slot.reject(new Error('curl 没有返回内容'));
      return;
    }

    var head = parseCurlHeaders(headText);
    slot.resolve({
      statusCode: head.status || 200,
      status: head.status || 200,
      headers: head.headers,
      body: body,
      raw: body
    });
  }

  publish('on_run_cmd_async_done', onRunCmdAsyncDone);

  var cmdTasks = Object.create(null);

  function runCmd(exe, args, timeout) {
    return new Promise(function (resolve, reject) {
      var ms = timeout > 0 ? timeout : 30000;
      var id;
      try {
        id = utils.RunCmdAsync(String(exe), args || [], '', 0, ms);
      } catch (e) {
        reject(e);
        return;
      }
      var timer = setTimeout(function () {
        if (!cmdTasks[id]) return;
        delete cmdTasks[id];
        reject(new Error('命令超时（' + Math.round(ms / 1000) + 's）'));
      }, ms + 8000);
      cmdTasks[id] = { resolve: resolve, reject: reject, timer: timer };
    });
  }

  NM.sys = { run: runCmd };

  function singleToJson(src) {
    var out = '', i = 0, inStr = false, q = '';
    while (i < src.length) {
      var c = src[i];
      if (inStr) {
        if (c === '\\') {
          var n = src[i + 1];
          if (n === "'") { out += "'"; i += 2; continue; }
          if (n === '"') { out += '\\"'; i += 2; continue; }
          out += c + (n == null ? '' : n);
          i += 2;
          continue;
        }
        if (c === q) { out += '"'; inStr = false; i++; continue; }
        if (c === '"') { out += '\\"'; i++; continue; }
        if (c === '\n') { out += '\\n'; i++; continue; }
        if (c === '\r') { i++; continue; }
        out += c; i++; continue;
      }
      if (c === "'" || c === '"') { inStr = true; q = c; out += '"'; i++; continue; }
      out += c; i++;
    }
    return out;
  }

  var ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&lt;': '<', '&gt;': '>' };
  function decodeEntities(s) {
    return String(s == null ? '' : s).replace(/&(nbsp|amp|quot|#39|apos|lt|gt);/g, function (m) {
      return ENTITIES[m] != null ? ENTITIES[m] : m;
    });
  }

  function parseLoose(text, status) {
    var s = String(text == null ? '' : text).replace(/^\uFEFF/, '').trim();
    if (!s) throw new Error('接口返回空内容（HTTP ' + (status || '?') + '）');
    try { return JSON.parse(s); } catch (e) {}
    var m = /^[\w$.]+\s*\(([\s\S]*)\)\s*;?$/.exec(s);
    if (m) { try { return JSON.parse(m[1]); } catch (e) {} }
    if (s.charAt(0) === '{' || s.charAt(0) === '[') {
      try { return JSON.parse(singleToJson(s)); } catch (e) {}
    }
    throw new Error('返回不是 JSON（HTTP ' + (status || '?') + '）');
  }

  function getJson(url, opt) {
    opt = opt || {};
    return hostRequest({
      url: url,
      method: opt.method || 'GET',
      headers: attachCookieHeaders(url, opt.headers),
      body: opt.body,
      timeout: opt.timeout || 15000
    }).then(function (r) {
      return parseLoose(r.body, r.status);
    });
  }

  NM.http = { request: hostRequest, getJson: getJson,
    probe: function (url, ms) { return binaryProbe(url, null, ms); } };
  NM.text = { parseLoose: parseLoose, decodeEntities: decodeEntities };

  var EVENT_NAMES = { request: 'request', inited: 'inited', updateAlert: 'updateAlert' };
  var RUNTIME_VERSION = '2.11.0';

  var lxUtils = {
    crypto: {
      md5: function (x) { return NM.crypto.md5(x); },
      sha1: function (x) { return NM.crypto.sha1(x); },
      sha256: function (x) { return NM.crypto.sha256(x); },
      randomBytes: function (n) { return NM.crypto.randomBytes(n); },
      aesEncrypt: function (data, mode, key, iv) { return NM.crypto.aesEncrypt(data, mode, key, iv); },
      aesDecrypt: function (data, mode, key, iv) { return NM.crypto.aesDecrypt(data, mode, key, iv); }
    },
    buffer: {
      from: function (data, enc) { return NM.buffer.from(data, enc); },
      bufToString: function (buf, fmt) { return NM.buffer.bufToString(buf, fmt); },
      concat: function (list) { return NM.buffer.concat(list); }
    },
    str2b64: function (str) { return NM.bytes.toBase64(NM.bytes.utf8Encode(str)); },
    b64Decode: function (b64) { return NM.bytes.utf8Decode(NM.bytes.fromBase64(b64)); }
  };

  var hasBuffer = false;
  try { hasBuffer = typeof Buffer !== 'undefined'; } catch (e) {}
  if (!hasBuffer) {
    publish('Buffer', {
      from: function (data, enc) { return lxUtils.buffer.from(data, enc); },
      alloc: function (n) { return NM.buffer.from(new Uint8Array(n | 0)); },
      allocUnsafe: function (n) { return NM.buffer.from(new Uint8Array(n | 0)); },
      concat: function (list) { return lxUtils.buffer.concat(list); },
      isBuffer: function (b) { return b instanceof Uint8Array; },
      byteLength: function (s) { return NM.bytes.utf8Encode(String(s)).length; }
    });
  }

  var logs = [];
  var changeHandlers = [];

  function pushLog(kind, text) {
    var item = { t: Date.now(), kind: kind, text: String(text == null ? '' : text) };
    logs.push(item);
    if (logs.length > 200) logs.shift();
    try { console.log('[LX][' + kind + '] ' + item.text); } catch (e) {}
  }

  function notifyChange() {
    changeHandlers.slice().forEach(function (fn) {
      try { fn(); } catch (e) { pushLog('warn', 'change handler 异常：' + (e && e.message)); }
    });
  }

  function onChange(fn) {
    if (typeof fn === 'function') changeHandlers.push(fn);
  }

  function parseHeader(code) {
    var info = { name: '', description: '', version: '', author: '', homepage: '' };
    var m = /^\s*\/\*!?([\s\S]*?)\*\//.exec(String(code || ''));
    if (!m) return info;
    var block = m[1];
    var map = {
      name: /@name\s+(.+)/,
      description: /@description\s+(.+)/,
      version: /@version\s+(.+)/,
      author: /@author\s+(.+)/,
      homepage: /@homepage\s+(.+)|@repository\s+(.+)/
    };
    Object.keys(map).forEach(function (k) {
      var mm = map[k].exec(block);
      if (mm) info[k] = String(mm[1] || mm[2] || '').trim();
    });
    return info;
  }

  function normalizeHeaders(h) {
    var out = {};
    if (!h) return out;
    Object.keys(h).forEach(function (k) {
      if (h[k] != null) out[k] = String(h[k]);
    });
    var lower = Object.keys(out).map(function (k) { return k.toLowerCase(); });
    if (lower.indexOf('user-agent') < 0) out['User-Agent'] = UA;
    return out;
  }

  function encodeForm(obj) {
    return Object.keys(obj).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(obj[k] == null ? '' : obj[k]);
    }).join('&');
  }

  function cookieSourceForUrl(url) {
    try {
      var m = /^https?:\/\/([^\/:?#]+)/i.exec(String(url || ''));
      if (!m) return '';
      var host = m[1].toLowerCase().replace(/\.$/, '');
      var defs = [
        ['wy', ['163.com']],
        ['tx', ['qq.com']],
        ['kg', ['kugou.com']],
        ['kw', ['kuwo.cn']],
        ['mg', ['migu.cn']],
        ['qs', ['qishui.com', 'douyin.com']]
      ];
      for (var i = 0; i < defs.length; i++) {
        var src = defs[i][0], roots = defs[i][1];
        for (var j = 0; j < roots.length; j++) {
          var r = roots[j];
          if (host === r || (host.length > r.length && host.slice(-r.length - 1) === '.' + r)) return src;
        }
      }
    } catch (e) {}
    return '';
  }

  function attachCookieHeaders(url, headers) {
    var out = {};
    var k;
    for (k in (headers || {})) {
      if (Object.prototype.hasOwnProperty.call(headers, k) && headers[k] != null) out[k] = String(headers[k]);
    }
    var src = cookieSourceForUrl(url);
    if (!src) return out;
    var ck = '';
    try {
      if (typeof window !== 'undefined' && typeof window.lxCookieOf === 'function') {
        ck = String(window.lxCookieOf(src) || '').replace(/[\r\n]+/g, ' ').trim();
      }
    } catch (e) {}
    if (!ck) return out;
    var hk = '';
    for (k in out) {
      if (Object.prototype.hasOwnProperty.call(out, k) && k.toLowerCase() === 'cookie') { hk = k; break; }
    }
    if (hk) {
      var cur = String(out[hk] || '');
      if (cur.indexOf(ck) < 0) out[hk] = cur ? (cur.replace(/;\s*$/, '') + '; ' + ck) : ck;
    } else out['Cookie'] = ck;
    return out;
  }

  function lxRequest(url, options, callback) {
    var cb = null;
    var opt = {};
    if (typeof options === 'function') cb = options;
    else if (options && typeof options === 'object') opt = options;
    if (typeof callback === 'function') cb = callback;

    var method = String(opt.method || 'GET').toUpperCase();
    var headers = attachCookieHeaders(url, normalizeHeaders(opt.headers));
    var body = opt.body;

    if (opt.form && typeof opt.form === 'object') {
      body = encodeForm(opt.form);
      if (!headers['Content-Type']) headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    if (body && typeof body === 'object') {
      try { body = JSON.stringify(body); } catch (e) {}
      if (!headers['Content-Type']) headers['Content-Type'] = 'application/json';
    }

    var timeout = opt.timeout > 0 ? opt.timeout : 20000;

    var hasRange = Object.keys(headers).some(function (k) {
      return k.toLowerCase() === 'range';
    });
    var binary = opt.responseType === 'arraybuffer' || opt.responseType === 'binary' ||
                 opt.binary === true || hasRange;

    function textRequest() {
      return hostRequest({
        url: url,
        method: method,
        headers: headers,
        body: body,
        timeout: timeout
      }).then(function (r) {
        return {
          statusCode: r.status,
          status: r.status,
          headers: r.headers || {},
          body: r.body,
          raw: r.body
        };
      });
    }

    var p = binary
      ? binaryProbe(url, headers, timeout).catch(function (e) {
          pushLog('warn', '二进制探测失败，回退文本请求：' + ((e && e.message) || e));
          return textRequest();
        })
      : textRequest();

    if (cb) {
      
      p.then(function (r) {
        try { cb(null, r, r && r.body); } catch (e) { pushLog('err', '回调异常：' + e.message); }
      }, function (e) {
        try { cb(e); } catch (e2) { pushLog('err', '回调异常：' + e2.message); }
      });
    }
    return p;
  }

  function injectScriptCookies(code) {
    var s = String(code || '');
    try {
      if (typeof window !== 'undefined' && typeof window.lxCookieOf === 'function') {
        var hm = /^\uFEFF?\s*\/\*[\s\S]*?\*\//.exec(s);
        if (!hm) return s;
        var head = hm[0].replace(/(@(tx|wy|kg|kw|mg|qs)_cookie[ \t]+)([^\r\n]*)/gi, function (mt, pre, src, val) {
          var ck = String(window.lxCookieOf(String(src).toLowerCase()) || '').replace(/\*\//g, '').trim();
          return ck ? pre + ck : mt;
        });
        s = head + s.slice(hm[0].length);
      }
    } catch (e) {}
    return s;
  }

  function createRuntime(file, code) {
    code = injectScriptCookies(code);
    var head = parseHeader(code);
    var handlers = Object.create(null);
    var runtime = {
      id: file,
      file: file,
      name: head.name || file.replace(/\.js$/i, ''),
      description: head.description || '',
      version: head.version || '',
      author: head.author || '',
      homepage: head.homepage || '',
      status: 'loading',
      error: '',
      sources: null,
      qualitys: {},
      loadedAt: 0
    };

    var lx = {
      EVENT_NAMES: EVENT_NAMES,
      env: { platform: 'win32', os: 'windows', appVersion: RUNTIME_VERSION },
      version: RUNTIME_VERSION,
      currentScriptInfo: {
        name: runtime.name,
        description: runtime.description,
        version: runtime.version,
        author: runtime.author,
        homepage: runtime.homepage,
        rawScript: String(code || '')
      },
      utils: lxUtils,
      request: lxRequest,
      on: function (evt, fn) {
        if (typeof fn !== 'function') return;
        (handlers[evt] || (handlers[evt] = [])).push(fn);
      },
      send: function (evt, data) {
        if (evt === EVENT_NAMES.inited) {
          var ok = data && data.status !== false && data.sources && Object.keys(data.sources).length > 0;
          if (ok) {
            runtime.sources = data.sources;
            runtime.qualitys = {};
            Object.keys(data.sources).forEach(function (k) {
              runtime.qualitys[k] = (data.sources[k].qualitys || []).slice();
            });
            runtime.status = 'ok';
            runtime.error = '';
            pushLog('ok', runtime.name + ' 初始化完成：' + Object.keys(data.sources).join(', '));
            notifyChange();
          } else {
            runtime.status = 'error';
            runtime.error = (data && data.message) || '脚本报告初始化失败';
            pushLog('err', runtime.name + ' 初始化失败：' + runtime.error);
            notifyChange();
          }
          runtime.loadedAt = Date.now();
          return;
        }
        if (evt === EVENT_NAMES.updateAlert) {
          pushLog('info', runtime.name + ' 提示：' + JSON.stringify(data || {}));
        }
      }
    };

    runtime.lx = lx;

    var doc = {
      currentScript: {
        textContent: String(code || ''),
        src: '',
        getAttribute: function () { return null; }
      },
      createElement: function () { return { textContent: '', style: {} }; },
      getElementsByTagName: function () { return []; },
      querySelector: function () { return null; }
    };

    try {
      global.lx = lx;
      
      global.document = doc;
      var fn = new Function('lx', 'globalThis', 'window', 'document', String(code || ''));
      fn.call(global, lx, global, global, doc);
    } catch (e) {
      runtime.status = 'error';
      runtime.error = (e && e.message) || String(e);
      pushLog('err', runtime.name + ' 执行失败：' + runtime.error);
      notifyChange();
    }

    runtime.dispose = function () { handlers = Object.create(null); };

    runtime.invoke = function (payload) {
      var list = handlers[EVENT_NAMES.request] || [];
      if (!list.length) return Promise.reject(new Error('脚本没有注册 request 处理器'));
      NM.lx.current = runtime;
      global.lx = lx;
      var p;
      try { p = list[0](payload); } catch (e) { return Promise.reject(e); }
      return Promise.resolve(p);
    };

    return runtime;
  }

  var MODULE_FILES = ['crypto.js', 'tagwriter.js', 'apple-tags.js', 'lx.js', 'lyric-codec.js', 'providers.js', 'main.js'];

  function trimSlash(p) {
    return String(p || '').replace(/[\\\/]+$/, '');
  }

  function isModuleFile(name) {
    return MODULE_FILES.indexOf(String(name).toLowerCase()) >= 0;
  }

  function listFromManifest(dir) {
    var path = dir + '\\音源列表.json';
    if (!utils.FileExists(path)) return [];
    try {
      var j = JSON.parse(utils.ReadTextFile(path, 65001));
      var arr = Array.isArray(j) ? j : (j && (j.files || j.scripts)) || [];
      var out = [];
      arr.forEach(function (it) {
        var name = typeof it === 'string' ? it : (it && it.file);
        name = String(name || '').trim();
        if (!name || isModuleFile(name)) return;
        if (out.indexOf(name) < 0) out.push(name);
      });
      return out;
    } catch (e) {
      pushLog('warn', '读取音源列表失败：' + ((e && e.message) || e));
      return [];
    }
  }

  function listFromGlob(dir) {
    var paths;
    try { paths = utils.Glob(dir + '\\*.js') || []; } catch (e) { return []; }
    var out = [];
    paths.forEach(function (p) {
      var name = String(p).split(/[\\\/]/).pop();
      if (!/\.js$/i.test(name)) return;
      if (isModuleFile(name)) return;
      if (out.indexOf(name) < 0) out.push(name);
    });
    out.sort(function (a, b) { return a < b ? -1 : (a > b ? 1 : 0); });
    return out;
  }

  function scriptCandidates() {
    var list = [];
    function push(p) {
      p = trimSlash(p);
      if (p && list.indexOf(p) < 0) list.push(p);
    }
    function pushDir(p) {
      p = trimSlash(p);
      if (!p) return;
      push(p + '\\sources');
      push(p);
    }

    var mod = trimSlash(NM.lxRoot || NM.moduleDir || getP('lx.moduleDir', ''));
    if (mod) {
      push(mod + '\\resources');
      pushDir(mod);
    }

    var base = trimSlash(HOST_FB.ComponentPath ? HOST_FB.ComponentPath + 'net' : '');
    if (base) pushDir(base);

    var profile = trimSlash(HOST_FB.ProfilePath || '');
    if (profile) {
      
      pushDir(profile + '\\Lxbox');
      
      ['crypto.js', '*\\crypto.js', '*\\*\\crypto.js', '*\\*\\*\\crypto.js'].forEach(function (pat) {
        try {
          (utils.Glob(profile + '\\' + pat) || []).forEach(function (p) {
            pushDir(String(p).replace(/[\\\/][^\\\/]*$/, ''));
          });
        } catch (e) {}
      });
    }
    return list;
  }

  function resolveScriptDir() {
    var custom = trimSlash(String(getP('lx.scriptDir', '') || '').trim());
    if (custom) {
      var cf = listFromManifest(custom);
      if (!cf.length) cf = listFromGlob(custom);
      if (cf.length) return custom;
      pushLog('warn', 'lx.scriptDir 里没有音源脚本：' + custom + '，改为自动查找');
    }

    var cands = scriptCandidates();
    for (var i = 0; i < cands.length; i++) {
      var dir = cands[i];
      if (!dir) continue;
      var files = listFromManifest(dir);
      if (!files.length) files = listFromGlob(dir);
      if (files.length) return dir;
    }
    return cands[0] || '';
  }

  var state = {
    runtimes: [],
    dir: '',
    loaded: false,
    loading: null,
    error: ''
  };

  function waitInited(ms) {
    var deadline = Date.now() + (ms || 1500);
    return new Promise(function (resolve) {
      (function tick() {
        var waiting = state.runtimes.some(function (r) {
          return r.status === 'loading' && !r.sources;
        });
        if (!waiting || Date.now() >= deadline) {
          state.runtimes.forEach(function (r) {
            if (r.status === 'loading' && !r.sources) {
              r.status = 'warn';
              r.error = r.error || '脚本没有声明 inited（可能仍在异步初始化）';
            }
          });
          resolve();
          return;
        }
        setTimeout(tick, 100);
      })();
    });
  }

  function loadAll(opt) {
    opt = opt || {};
    if (state.loading) return state.loading;

    state.loading = new Promise(function (resolve) {
      
      setTimeout(function () {
        try {
          var dir = resolveScriptDir();
          state.dir = dir;
          state.error = '';

          if (!dir) {
            state.error = '没有配置音源脚本目录';
            resolve([]);
            return;
          }

          var files = listFromManifest(dir);
          if (!files.length) files = listFromGlob(dir);

          if (!files.length) {
            state.error = '目录里没有找到音源脚本：' + dir;
            pushLog('err', state.error);
            resolve([]);
            return;
          }

          state.runtimes.forEach(function (r) {
            try { r.dispose && r.dispose(); } catch (e) {}
          });
          state.runtimes = [];
          pushLog('info', '开始加载 ' + files.length + ' 个音源脚本（' + dir + '）');

          files.forEach(function (file) {
            try {
              var code = utils.ReadTextFile(dir + '\\' + file, 65001);
              state.runtimes.push(createRuntime(file, code));
            } catch (e) {
              var err = (e && e.message) || String(e);
              pushLog('err', '读取脚本失败 ' + file + '：' + err);
              state.runtimes.push({
                id: file, file: file, name: file.replace(/\.js$/i, ''),
                status: 'error', error: '读取失败：' + err,
                sources: null, qualitys: {}, loadedAt: 0
              });
            }
          });

          waitInited(opt.initWait != null ? opt.initWait : 1500).then(function () {
            state.loaded = true;
            var okCount = state.runtimes.filter(function (r) { return r.sources; }).length;
            pushLog('info', '音源加载结束：' + okCount + '/' + state.runtimes.length + ' 个可用');
            notifyChange();
            resolve(state.runtimes);
          });
        } catch (e) {
          state.error = (e && e.message) || String(e);
          pushLog('err', '加载音源失败：' + state.error);
          notifyChange();
          resolve([]);
        }
      }, opt.delay != null ? opt.delay : 80);
    }).then(function (r) {
      state.loading = null;
      return r;
    }, function (e) {
      state.loading = null;
      throw e;
    });

    return state.loading;
  }

  var QUALITY_ORDER = ['128k', '192k', '320k', 'flac', 'flac24bit', 'hires', 'master', 'atmos', 'atmos_plus'];
  var QUALITY_RANK = {};
  QUALITY_ORDER.forEach(function (q, i) { QUALITY_RANK[q] = i; });

  function qualitiesOf(runtime, source) {
    if (!runtime || !runtime.sources || !runtime.sources[source]) return [];
    return (runtime.sources[source].qualitys || []).slice();
  }

  function pickQuality(runtime, source, wanted) {
    var list = qualitiesOf(runtime, source);
    if (!list.length) return wanted || '128k';
    if (!wanted || wanted === 'auto') {
      if (list.indexOf('flac') >= 0) return 'flac';
      if (list.indexOf('320k') >= 0) return '320k';
      var lowest0 = list[0];
      list.forEach(function (q) {
        if ((QUALITY_RANK[q] || 0) < (QUALITY_RANK[lowest0] || 0)) lowest0 = q;
      });
      return lowest0;
    }
    if (list.indexOf(wanted) >= 0) return wanted;
    var target = QUALITY_RANK[wanted];
    var pick = null;
    list.forEach(function (q) {
      var r = QUALITY_RANK[q];
      if (r == null) return;
      if (r <= target && (pick == null || r > QUALITY_RANK[pick])) pick = q;
    });
    if (pick) return pick;
    var lowest = list[0];
    list.forEach(function (q) {
      if ((QUALITY_RANK[q] || 0) < (QUALITY_RANK[lowest] || 0)) lowest = q;
    });
    return lowest || wanted;
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        reject(new Error((label || '操作') + '超时（' + Math.round(ms / 1000) + 's）'));
      }, ms);
      Promise.resolve(promise).then(function (v) {
        if (done) return;
        done = true; clearTimeout(timer); resolve(v);
      }, function (e) {
        if (done) return;
        done = true; clearTimeout(timer); reject(e);
      });
    });
  }

  function scriptPrefFor(source) {
    var v = '';
    if (source) {
      try { v = String(getP('lx.script.' + source, '') || ''); } catch (e) { v = ''; }
    }
    if (v) return v;
    try { v = String(getP('lx.preferredScript', '') || ''); } catch (e2) { v = ''; }
    return v;
  }

  function orderedRuntimes(source) {
    var list = state.runtimes.filter(function (r) {
      return r.status === 'ok' || r.status === 'warn';
    });
    var prefer = scriptPrefFor(source);
    if (prefer) {
      list.sort(function (a, b) {
        return (a.id === prefer ? -1 : 0) - (b.id === prefer ? -1 : 0);
      });
    }
    return list;
  }

  function sourcesAvailable() {
    var map = {};
    state.runtimes.forEach(function (r) {
      if (!r.sources) return;
      Object.keys(r.sources).forEach(function (k) {
        var it = map[k] || (map[k] = { qualitys: [], scripts: [] });
        (r.sources[k].qualitys || []).forEach(function (q) {
          if (it.qualitys.indexOf(q) < 0) it.qualitys.push(q);
        });
        it.scripts.push(r.name);
      });
    });
    Object.keys(map).forEach(function (k) {
      map[k].qualitys.sort(function (a, b) {
        return (QUALITY_RANK[a] || 0) - (QUALITY_RANK[b] || 0);
      });
    });
    return map;
  }

  function buildPayloadFor(rt, source, musicInfo, quality) {
    return {
      quality: quality,
      payload: {
        source: source,
        action: 'musicUrl',
        info: {
          type: quality,
          quality: quality,
          musicInfo: JSON.parse(JSON.stringify(musicInfo || {}))
        }
      }
    };
  }

  function buildQualityChain(runtime, source, wanted) {
    var list = qualitiesOf(runtime, source);
    var first = pickQuality(runtime, source, wanted);
    var chain = [];

    function push(q) {
      if (q && q !== 'auto' && chain.indexOf(q) < 0) chain.push(q);
    }

    if (!list.length) {
      push(first);
      push('flac'); push('320k'); push('128k');
      return chain;
    }

    push(first);
    var rank = QUALITY_RANK[first];
    var lower = list.filter(function (q) {
      var r = QUALITY_RANK[q];
      return r != null && (rank == null || r < rank);
    });
    lower.sort(function (a, b) { return QUALITY_RANK[b] - QUALITY_RANK[a]; });
    lower.forEach(push);

    if (!chain.length) {
      push('flac'); push('320k'); push('128k');
    }
    return chain;
  }

  var encHits = [];
  function encNote(where, ext, info) {
    info = info || {};
    encHits.push({
      t: Date.now(),
      where: String(where || ''),
      ext: String(ext || ''),
      source: String(info.source || ''),
      quality: String(info.quality || ''),
      script: String(info.script || '')
    });
    if (encHits.length > 20) encHits.shift();
  }

  function encryptedExt(url) {
    var s = String(url || '');
    var cut = s.length;
    var q = s.indexOf('?');
    if (q >= 0 && q < cut) cut = q;
    var h = s.indexOf('#');
    if (h >= 0 && h < cut) cut = h;
    var m = /\.(mflac|mgg|qmcflac|qmcogg|qmc0|qmc2|qmc3|qmc4|qmc6|qmc8|mgg1|mflac0|bkcmp3|bkcflac|tm0|tm2|tm3|tm6)$/i
      .exec(s.slice(0, cut));
    return m ? m[0].toLowerCase() : '';
  }

  function resolveOnce(source, musicInfo, wantedQuality, opt) {
    opt = opt || {};
    var perTry = opt.timeout > 0 ? opt.timeout : 18000;
    var totalMs = opt.totalTimeout > 0 ? opt.totalTimeout : Math.max(perTry * 2 + 6000, 38000);
    var list = orderedRuntimes(source).filter(function (r) {
      return r.sources && r.sources[source] &&
             (r.sources[source].actions || ['musicUrl']).indexOf('musicUrl') >= 0;
    });

    if (!list.length) {
      var names = Object.keys(sourcesAvailable());
      var stateMsg = state.runtimes.length
        ? '已加载 ' + state.runtimes.length + ' 个脚本（' + state.runtimes.map(function (r) {
            return r.name + ':' + r.status;
          }).join('、') + '）'
        : '没有加载到任何音源脚本';
      return Promise.reject(new Error('没有脚本声明支持音源 ' + source +
        '（可用：' + (names.join('/') || '无') + '；' + stateMsg + '；目录：' + (state.dir || '未找到') + '）'));
    }

    var tried = [];
    return new Promise(function (resolveOuter, rejectOuter) {
      var settled = false;
      var left = list.length;

      function aggregate() {
        var msg = tried.map(function (t) {
          var q = t.quality ? '[' + t.quality + ']' : '';
          return t.script + q + (t.error ? '：' + t.error : '');
        }).join('；');
        var err = new Error('所有脚本都取链失败。' + (msg || ''));
        err.tried = tried;
        return err;
      }

      var deadline = setTimeout(function () {
        if (settled) return;
        settled = true;
        rejectOuter(aggregate());
      }, totalMs);

      function finishFail() {
        if (settled) return;
        if (--left > 0) return;
        settled = true;
        clearTimeout(deadline);
        rejectOuter(aggregate());
      }

      function attempt(rt, chain, idx) {
        if (settled) return;
        if (idx >= chain.length) {
          finishFail();
          return;
        }

        var q = chain[idx];
        var built = buildPayloadFor(rt, source, musicInfo, q);
        pushLog('info', '取链 ' + rt.name + ' ← ' + source + '/' + q);

        withTimeout(rt.invoke(built.payload), perTry, rt.name + ' 取链').then(function (raw) {
          var u = typeof raw === 'string' ? raw : (raw && (raw.url || raw.data));
          if (typeof u !== 'string' || !/^https?:\/\//i.test(u)) {
            throw new Error('脚本返回的不是有效直链');
          }
          var enc = encryptedExt(u);
          if (enc) {
            encNote('脚本取链', enc, { source: source, quality: q, script: rt.name });
            throw new Error('音源返回的是 QQ 音乐加密格式（' + enc + '），foobar2000 无法播放');
          }
          return u;
        }).then(function (u) {
          tried.push({ script: rt.name, quality: q, ok: true });
          pushLog('ok', '取链成功 ' + rt.name + ' ' + q + '：' + u.slice(0, 120));
          if (settled) return;
          settled = true;
          clearTimeout(deadline);
          resolveOuter({ url: u, quality: q, script: rt.name, tried: tried });
        }, function (e) {
          tried.push({ script: rt.name, quality: q, error: (e && e.message) || String(e) });
          pushLog('warn', '取链失败 ' + rt.name + ' ' + q + '：' + ((e && e.message) || e));
          attempt(rt, chain, idx + 1);
        });
      }

      list.forEach(function (rt, i) {
        function start() {
          if (settled) return;
          attempt(rt, buildQualityChain(rt, source, wantedQuality), 0);
        }
        if (i === 0) start();
        else setTimeout(start, i * 160);
      });
    });
  }

  function probeUrl(source, musicInfo, quality, opt) {
    opt = opt || {};
    var perTry = opt.timeout > 0 ? opt.timeout : 15000;
    
    var only = opt.script ? String(opt.script) : '';
    var list = orderedRuntimes(source).filter(function (r) {
      if (only && r.id !== only) return false;
      return r.sources && r.sources[source] &&
             (r.sources[source].actions || ['musicUrl']).indexOf('musicUrl') >= 0;
    });

    if (!list.length) {
      return Promise.reject(new Error(only
        ? '选中的脚本（' + only + '）没有声明支持 ' + source
        : '没有脚本声明支持 ' + source));
    }

    var tried = [];
    return new Promise(function (resolveOuter, rejectOuter) {
      var settled = false;

      function next(i) {
        if (settled) return;
        if (i >= list.length) {
          settled = true;
          var err = new Error(tried.join('；') || '所有脚本都取链失败');
          err.tried = tried;
          rejectOuter(err);
          return;
        }

        var rt = list[i];
        var built = buildPayloadFor(rt, source, musicInfo, quality);
        withTimeout(rt.invoke(built.payload), perTry, rt.name + ' 取链').then(function (raw) {
          var u = typeof raw === 'string' ? raw : (raw && (raw.url || raw.data));
          if (typeof u !== 'string' || !/^https?:\/\//i.test(u)) {
            tried.push(rt.name + '：脚本返回的不是有效直链');
            next(i + 1);
            return;
          }
          var enc = encryptedExt(u);
          if (enc) {
            encNote('脚本取链（单档）', enc, { source: source, quality: quality, script: rt.name });
            tried.push(rt.name + '：加密格式 ' + enc + '（foobar2000 播不了）');
            next(i + 1);
            return;
          }
          if (settled) return;
          settled = true;
          resolveOuter({ url: u, quality: quality, script: rt.name });
        }, function (e) {
          tried.push(rt.name + '：' + ((e && e.message) || String(e)));
          next(i + 1);
        });
      }

      next(0);
    });
  }

  var resolveCache = Object.create(null);
  var resolveInflight = Object.create(null);

  function resolveKey(source, info, quality) {
    var id = info && (info.songmid || info.hash || info.rid || info.id ||
                      info.songId || info.musicId || info.copyrightId || '');
    return source + '|' + id + '|' + (quality || 'auto');
  }

  function resolve(source, musicInfo, wantedQuality, opt) {
    var key = resolveKey(source, musicInfo, wantedQuality);
    var hit = resolveCache[key];
    if (hit && Date.now() - hit.at < 180000) {
      return Promise.resolve({
        url: hit.url, quality: hit.quality, script: hit.script, tried: [], cached: true
      });
    }
    if (resolveInflight[key]) return resolveInflight[key];

    var p = resolveOnce(source, musicInfo, wantedQuality, opt).then(function (res) {
      delete resolveInflight[key];
      resolveCache[key] = { url: res.url, quality: res.quality, script: res.script, at: Date.now() };
      var now = Date.now();
      Object.keys(resolveCache).forEach(function (k) {
        if (now - resolveCache[k].at > 180000) delete resolveCache[k];
      });
      return res;
    }, function (e) {
      delete resolveInflight[key];
      throw e;
    });
    resolveInflight[key] = p;
    return p;
  }

  function clearResolveCache() {
    Object.keys(resolveCache).forEach(function (k) { delete resolveCache[k]; });
  }

  function requestAction(source, action, musicInfo, opt) {
    var list = orderedRuntimes(source).filter(function (r) {
      return r.sources && r.sources[source] &&
        (r.sources[source].actions || ['musicUrl']).indexOf(action) >= 0;
    });
    if (!list.length) {
      return Promise.reject(new Error('没有脚本声明支持 ' + source + ' 的 ' + action));
    }
    var tried = [];
    function next(i) {
      if (i >= list.length) {
        return Promise.reject(new Error('所有脚本都取不到 ' + action + '（' + tried.join('；') + '）'));
      }
      var rt = list[i];
      var payload = {
        source: source,
        action: action,
        info: { musicInfo: JSON.parse(JSON.stringify(musicInfo || {})) }
      };
      return rt.invoke(payload).then(function (res) {
        if (res == null) throw new Error('空结果');
        return res;
      }, function (e) {
        tried.push(rt.name + '：' + ((e && e.message) || e));
        return next(i + 1);
      });
    }
    return next(0);
  }

  function invokeAction(source, action, params, opt) {
    opt = opt || {};
    var perTry = opt.timeout > 0 ? opt.timeout : 20000;
    var list = orderedRuntimes(source).filter(function (r) {
      return r.sources && r.sources[source] &&
        (r.sources[source].actions || ['musicUrl']).indexOf(action) >= 0;
    });
    if (!list.length) {
      return Promise.reject(new Error('没有脚本声明支持 ' + source + ' 的 ' + action));
    }
    var tried = [];
    function next(i) {
      if (i >= list.length) {
        return Promise.reject(new Error('所有脚本都执行不到 ' + action + '（' + tried.join('；') + '）'));
      }
      var rt = list[i];
      var payload = {
        source: source,
        action: action,
        info: JSON.parse(JSON.stringify(params || {}))
      };
      return withTimeout(rt.invoke(payload), perTry, rt.name + ' ' + action).then(function (res) {
        if (res == null) throw new Error('空结果');
        return res;
      }).catch(function (e) {
        tried.push(rt.name + '：' + ((e && e.message) || e));
        return next(i + 1);
      });
    }
    return next(0);
  }

  function scriptLyric(source, musicInfo) {
    return requestAction(source, 'lyric', musicInfo).then(function (res) {
      var text = typeof res === 'string' ? res : (res.lyric || res.lrc || '');
      var tr = (res && (res.tlyric || res.translation)) || '';
      if (!String(text || '').trim() && !String(tr || '').trim()) throw new Error('脚本返回空歌词');
      return { lyric: String(text || ''), translation: String(tr || ''), source: 'script' };
    });
  }

  NM.lx = {
    EVENT_NAMES: EVENT_NAMES,
    state: state,
    logs: logs,
    pushLog: pushLog,
    loadAll: loadAll,
    request: lxRequest,
    download: downloadFile,
    resolve: resolve,
    probeUrl: probeUrl,
    encryptedExt: encryptedExt,
    encHits: encHits,
    encNote: encNote,
    clearResolveCache: clearResolveCache,
    scriptPrefFor: scriptPrefFor,
    requestAction: requestAction,
    invokeAction: invokeAction,
    lyric: scriptLyric,
    onChange: onChange,
    notifyChange: notifyChange,
    sourcesAvailable: sourcesAvailable,
    pickQuality: pickQuality,
    qualitiesOf: qualitiesOf,
    
    withTimeout: withTimeout,
    resolveScriptDir: resolveScriptDir,
    current: null
  };
})(window);
