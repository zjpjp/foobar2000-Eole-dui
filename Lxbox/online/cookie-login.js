'use strict'

const fs = require('fs')
const os = require('os')
const path = require('path')
const net = require('net')
const { spawn } = require('child_process')

const DEFS = {
  wy: {
    name: '网易云',
    url: 'https://music.163.com/',
    domains: ['163.com'],
    cookieGroups: [['MUSIC_U']]
  },
  tx: {
    name: '腾讯',
    url: 'https://y.qq.com/',
    domains: ['qq.com'],
    cookieGroups: [['uin', 'qqmusic_key'], ['wxuin', 'qqmusic_key']]
  },
  kg: {
    name: '酷狗',
    url: 'https://www.kugou.com/',
    domains: ['kugou.com'],
    cookieGroups: [['KuGoo']]
  },
  kw: {
    name: '酷我',
    url: 'https://www.kuwo.cn/',
    domains: ['kuwo.cn'],
    cookieGroups: [['userid']]
  },
  mg: {
    name: '咪咕',
    url: 'https://music.migu.cn/v5/',
    domains: ['migu.cn'],
    cookieGroups: [['pacmtoken'], ['mg_auth_pacmtoken'], ['mg_auth_sid'], ['migu_music_sid'], ['USER_ID']],
    storageKeys: ['mg_auth_sid', 'mg_auth_pacmtoken', 'mg_auth_uid', 'mg_auth_utoken', 'migu-utoken-sessionid'],
    storageGroups: [['mg_auth_sid', 'mg_auth_uid']]
  },
  qs: {
    name: '汽水',
    url: 'https://www.qishui.com/',
    domains: ['qishui.com', 'douyin.com'],
    cookieGroups: [['sessionid'], ['sessionid_ss'], ['sid_tt']]
  }
}

const USER_ID_KEYS = ['uin', 'wxuin', 'userid', 'USER_ID', 'mg_auth_uid']

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms) }) }

function fileExists(p) {
  try { return fs.existsSync(p) } catch (e) { return false }
}

function findBrowser() {
  const list = []
  const env = process.env || {}
  if (process.platform === 'win32') {
    const pf = env.ProgramFiles || 'C:\\Program Files'
    const pf86 = env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)'
    const local = env.LOCALAPPDATA || ''
    const add = function (base, rel) {
      if (!base) return
      const p = path.join(base, rel)
      if (list.indexOf(p) < 0) list.push(p)
    }
    add(pf86, 'Microsoft\\Edge\\Application\\msedge.exe')
    add(pf, 'Microsoft\\Edge\\Application\\msedge.exe')
    add(local, 'Microsoft\\Edge\\Application\\msedge.exe')
    add(pf, 'Google\\Chrome\\Application\\chrome.exe')
    add(pf86, 'Google\\Chrome\\Application\\chrome.exe')
    add(local, 'Google\\Chrome\\Application\\chrome.exe')
  } else if (process.platform === 'darwin') {
    list.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    list.push('/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge')
    list.push('/Applications/Chromium.app/Contents/MacOS/Chromium')
  } else {
    list.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge')
  }
  for (let i = 0; i < list.length; i++) {
    if (fileExists(list[i])) return list[i]
  }
  return ''
}

function freePort() {
  return new Promise(function (resolve, reject) {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', function () {
      const p = srv.address().port
      srv.close(function () { resolve(p) })
    })
  })
}

function cdpConnect(wsUrl) {
  return new Promise(function (resolve, reject) {
    let ws
    try { ws = new WebSocket(wsUrl) } catch (e) { reject(e); return }
    let id = 0
    let opened = false
    let closed = false
    const pending = new Map()
    const failAll = function (err) {
      pending.forEach(function (p) {
        try { clearTimeout(p.timer) } catch (e) {}
        try { p.reject(err) } catch (e) {}
      })
      pending.clear()
    }
    const openTimer = setTimeout(function () {
      if (!opened) {
        try { ws.close() } catch (e) {}
        reject(new Error('浏览器调试连接超时'))
      }
    }, 15000)
    const api = {
      send: function (method, params) {
        return new Promise(function (ok, no) {
          if (closed) { no(new Error('浏览器调试连接已断开')); return }
          const mid = ++id
          const timer = setTimeout(function () {
            pending.delete(mid)
            no(new Error(method + ' 超时'))
          }, 15000)
          pending.set(mid, { resolve: ok, reject: no, timer: timer })
          try {
            ws.send(JSON.stringify({ id: mid, method: method, params: params || {} }))
          } catch (e) {
            clearTimeout(timer)
            pending.delete(mid)
            no(e)
          }
        })
      },
      close: function () {
        try { ws.close() } catch (e) {}
      }
    }
    ws.addEventListener('open', function () {
      opened = true
      clearTimeout(openTimer)
      resolve(api)
    })
    ws.addEventListener('message', function (ev) {
      let msg = null
      try {
        const raw = (typeof ev.data === 'string') ? ev.data : String(ev.data)
        msg = JSON.parse(raw)
      } catch (e) { return }
      if (!msg || !msg.id || !pending.has(msg.id)) return
      const p = pending.get(msg.id)
      pending.delete(msg.id)
      clearTimeout(p.timer)
      if (msg.error) p.reject(new Error((msg.error && msg.error.message) || '浏览器调试命令失败'))
      else p.resolve(msg.result || {})
    })
    ws.addEventListener('error', function () {
      if (!opened) {
        clearTimeout(openTimer)
        reject(new Error('浏览器调试连接失败'))
      }
    })
    ws.addEventListener('close', function () {
      closed = true
      clearTimeout(openTimer)
      if (!opened) reject(new Error('浏览器调试连接已关闭'))
      failAll(new Error('浏览器调试连接已断开'))
    })
  })
}

function matchesLoginDomain(host, def) {
  const d = String(host || '').replace(/^\./, '').toLowerCase()
  return def.domains.some(function (root) {
    return d === root || (d.length > root.length && d.slice(-root.length - 1) === '.' + root)
  })
}

function hasValue(v) {
  const s = String(v == null ? '' : v).trim()
  return !!s && !/^(?:null|undefined|false)$/i.test(s)
}

function hasUserId(v) {
  const s = String(v == null ? '' : v).trim()
  return /^o?\d+$/.test(s) && /[1-9]/.test(s)
}

function hasLoginState(cookies, storage, def) {
  const values = new Map()
  cookies.forEach(function (c) {
    if (c && hasValue(c.value)) values.set(c.name, c.value)
  })
  storage.forEach(function (v, k) {
    if (hasValue(v)) values.set(k, v)
  })
  const groups = (def.cookieGroups || []).concat(def.storageGroups || [])
  return groups.some(function (group) {
    return group.every(function (name) {
      const value = values.get(name)
      if (!hasValue(value)) return false
      if (USER_ID_KEYS.indexOf(name) >= 0) return hasUserId(value)
      if (name === 'KuGoo') {
        let account = String(value)
        try { account = decodeURIComponent(account) } catch (e) {}
        account = account.replace(/^"|"$/g, '')
        const params = new URLSearchParams(account)
        return hasUserId(params.get('KugooID') || params.get('KugouID') || '') && hasValue(params.get('t') || '')
      }
      return true
    })
  })
}

function serializeCookies(cookies, storage) {
  const values = new Map()
  cookies.forEach(function (c) {
    if (c && hasValue(c.value)) values.set(c.name, String(c.value).replace(/[\r\n]/g, ''))
  })
  storage.forEach(function (v, k) {
    if (hasValue(v)) values.set(k, String(v).replace(/[\r\n]/g, ''))
  })
  const out = []
  values.forEach(function (v, k) { out.push(k + '=' + v) })
  return out.join('; ')
}

function loginStorageScript(def) {
  return `JSON.stringify((() => {
    const values = {};
    for (const storage of [localStorage, sessionStorage]) {
      for (const name of ${JSON.stringify(def.storageKeys || [])}) {
        let value = storage.getItem(name);
        if (!value) continue;
        try { const decoded = JSON.parse(value); if (typeof decoded === 'string') value = decoded; } catch (e) {}
        values[name] = value;
      }
    }
    return values;
  })())`
}

module.exports = function createCookieLogin(opts) {
  opts = opts || {}
  const log = typeof opts.log === 'function' ? opts.log : function () {}
  const tasks = new Map()

  function isActive(t) {
    return !!t && (t.status === 'starting' || t.status === 'waiting')
  }

  function snapshot(source, t) {
    if (!t) return { source: source, status: 'idle', message: '', cookie: '', startedAt: 0 }
    let status = t.status
    if (t.cancelled && isActive(t)) status = 'cancelled'
    return {
      source: source,
      status: status,
      message: t.message || '',
      cookie: status === 'done' ? (t.cookie || '') : '',
      startedAt: t.startedAt || 0
    }
  }

  function status(source) {
    return snapshot(source, tasks.get(source))
  }

  function start(source) {
    const def = DEFS[source]
    if (!def) throw new Error('不支持的登录平台：' + source)
    const prev = tasks.get(source)
    if (isActive(prev) && !prev.cancelled) return snapshot(source, prev)
    const task = {
      source: source,
      status: 'starting',
      message: '正在准备浏览器…',
      cookie: '',
      finalCookie: '',
      startedAt: Date.now(),
      cancelled: false,
      child: null,
      cdp: null,
      profileDir: '',
      port: 0
    }
    tasks.set(source, task)
    run(task, def).catch(function (e) {
      log('err', 'cookie login ' + source + ' 未捕获异常：' + ((e && e.message) || e))
      if (!task.cancelled) {
        task.status = 'error'
        task.message = (e && e.message) || String(e)
      }
    })
    return snapshot(source, task)
  }

  function cancel(source) {
    const t = tasks.get(source)
    if (!t) return snapshot(source, null)
    if (isActive(t) && !t.cancelled) {
      t.cancelled = true
      t.message = '已取消'
      try { if (t.cdp) t.cdp.close() } catch (e) {}
      try { if (t.child) t.child.kill() } catch (e) {}
    }
    return snapshot(source, t)
  }

  function ack(source) {
    const t = tasks.get(source)
    if (t && !isActive(t)) tasks.delete(source)
    return true
  }

  function stopAllSync() {
    tasks.forEach(function (t) {
      if (isActive(t)) {
        t.cancelled = true
        try { if (t.cdp) t.cdp.close() } catch (e) {}
        try { if (t.child) t.child.kill() } catch (e) {}
      }
    })
  }

  async function cleanup(task) {
    const child = task.child
    const cdp = task.cdp
    if (cdp) {
      try {
        await Promise.race([cdp.send('Browser.close', {}), sleep(1500)])
      } catch (e) {}
      try { cdp.close() } catch (e) {}
    }
    if (child && child.exitCode === null) {
      try { child.kill() } catch (e) {}
      for (let i = 0; i < 12 && child.exitCode === null; i++) await sleep(200)
      if (child.exitCode === null) {
        try {
          const tk = spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true })
          if (tk && tk.unref) tk.unref()
        } catch (e) {}
      }
    }
    if (task.profileDir) {
      for (let i = 0; i < 20; i++) {
        try {
          fs.rmSync(task.profileDir, { recursive: true, force: true })
          if (!fileExists(task.profileDir)) break
        } catch (e) {}
        await sleep(200)
      }
      task.profileDir = ''
    }
    task.child = null
    task.cdp = null
  }

  async function fetchStorage(cdp, def) {
    const map = new Map()
    if (!def.storageKeys || !def.storageKeys.length) return map
    try {
      const ev = await cdp.send('Runtime.evaluate', {
        expression: loginStorageScript(def),
        returnByValue: true,
        awaitPromise: false
      })
      const raw = ev && ev.result && ev.result.value
      if (typeof raw === 'string' && raw) {
        const obj = JSON.parse(raw)
        if (obj && typeof obj === 'object') {
          Object.keys(obj).forEach(function (k) {
            if (hasValue(obj[k])) map.set(k, String(obj[k]))
          })
        }
      }
    } catch (e) {}
    return map
  }

  async function run(task, def) {
    let child = null
    let cdp = null
    let target = null
    try {
      const exe = findBrowser()
      if (!exe) throw new Error('未找到 Microsoft Edge 或 Google Chrome')
      log('info', 'cookie login ' + task.source + ' 使用浏览器：' + exe)

      const tmpRoot = path.join(os.tmpdir(), 'lxbox-cookie-login')
      try { fs.mkdirSync(tmpRoot, { recursive: true }) } catch (e) {}
      const profileDir = fs.mkdtempSync(path.join(tmpRoot, task.source + '-'))
      task.profileDir = profileDir
      const port = await freePort()
      task.port = port
      task.message = '正在打开登录窗口…'

      const args = [
        '--user-data-dir=' + profileDir,
        '--remote-debugging-port=' + port,
        '--remote-allow-origins=*',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-sync',
        '--disable-extensions',
        '--disable-default-apps',
        '--disable-popup-blocking',
        '--window-size=1120,820',
        'about:blank'
      ]
      child = spawn(exe, args, { stdio: 'ignore', windowsHide: false })
      task.child = child
      let exited = false
      let spawnError = null
      child.on('exit', function () { exited = true })
      child.on('error', function (e) { spawnError = e; exited = true })

      const waitEnd = Date.now() + 20000
      while (!task.cancelled && !target) {
        if (spawnError) throw new Error('浏览器启动失败：' + (spawnError.message || spawnError))
        if (exited || child.exitCode !== null) throw new Error('登录窗口启动失败')
        try {
          const r = await fetch('http://127.0.0.1:' + port + '/json/list', {
            signal: AbortSignal.timeout(1500)
          })
          if (r && r.ok) {
            const arr = await r.json()
            const pages = (Array.isArray(arr) ? arr : []).filter(function (t) {
              return t && t.type === 'page' && t.webSocketDebuggerUrl
            })
            if (pages.length) target = pages[0]
          }
        } catch (e) {}
        if (!target) {
          if (Date.now() > waitEnd) throw new Error('浏览器调试端口未就绪')
          await sleep(250)
        }
      }
      if (task.cancelled) return

      cdp = await cdpConnect(target.webSocketDebuggerUrl)
      task.cdp = cdp
      try { await cdp.send('Page.enable', {}) } catch (e) {}
      try { await cdp.send('Runtime.enable', {}) } catch (e) {}
      try { await cdp.send('Network.enable', {}) } catch (e) {}
      await cdp.send('Page.navigate', { url: def.url })
      task.status = 'waiting'
      task.message = '请在浏览器中完成登录…'
      log('info', 'cookie login ' + task.source + ' 已打开 ' + def.url)

      const deadline = Date.now() + 5 * 60 * 1000
      while (!task.cancelled) {
        if (exited || child.exitCode !== null) throw new Error('登录窗口已关闭')
        if (Date.now() > deadline) throw new Error('登录超时（5 分钟）')

        let cookies = []
        let storage = new Map()
        try {
          const c = await cdp.send('Network.getAllCookies', {})
          cookies = (c && Array.isArray(c.cookies)) ? c.cookies : []
          storage = await fetchStorage(cdp, def)
        } catch (e) {}

        const relevant = cookies.filter(function (c) { return matchesLoginDomain(c.domain || '', def) })
        if (hasLoginState(relevant, storage, def)) {
          task.message = '登录成功，正在保存…'
          let finalCookies = relevant
          let finalStorage = storage
          try {
            const c2 = await cdp.send('Network.getAllCookies', {})
            const r2 = ((c2 && c2.cookies) || []).filter(function (c) { return matchesLoginDomain(c.domain || '', def) })
            if (r2.length) finalCookies = r2
            const s2 = await fetchStorage(cdp, def)
            if (s2.size) finalStorage = s2
          } catch (e) {}
          task.finalCookie = serializeCookies(finalCookies, finalStorage)
          break
        }
        await sleep(1000)
      }

      if (task.cancelled) return
      if (!task.finalCookie) throw new Error('没有抓到有效 Cookie')

      await cleanup(task)
      if (task.cancelled) return
      task.cookie = task.finalCookie
      task.status = 'done'
      task.message = '登录成功'
      log('info', 'cookie login ' + task.source + ' 成功')
    } catch (e) {
      if (task.cancelled) {
        task.status = 'cancelled'
        task.message = '已取消'
      } else {
        task.status = 'error'
        task.message = (e && e.message) || String(e)
        log('err', 'cookie login ' + task.source + ' 失败：' + task.message)
      }
    } finally {
      await cleanup(task)
    }
  }

  return {
    defs: DEFS,
    names: { wy: '网易云', tx: '腾讯', kg: '酷狗', kw: '酷我', mg: '咪咕', qs: '汽水' },
    start: start,
    status: status,
    cancel: cancel,
    ack: ack,
    stopAllSync: stopAllSync,
    findBrowser: findBrowser
  }
}