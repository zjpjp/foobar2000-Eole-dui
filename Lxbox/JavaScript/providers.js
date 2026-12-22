
(function (global) {
  'use strict';

  var NM = global.NM = global.NM || {};
  var http = NM.http;

  var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
         + '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36';
  var MIGU_UA = 'Mozilla/5.0 (Linux; Android 11; MI 8) AppleWebKit/537.36 '
              + '(KHTML, like Gecko) Chrome/92.0.4515.159 Mobile Safari/537.36';

  var META = {
    tx: { name: '腾讯音乐', short: '腾讯', tag: 'tx' },
    wy: { name: '网易云', short: '网易', tag: 'wy' },
    kw: { name: '酷我', short: '酷我', tag: 'kw' },
    kg: { name: '酷狗', short: '酷狗', tag: 'kg' },
    mg: { name: '咪咕', short: '咪咕', tag: 'mg' },
    qs: { name: '汽水音乐', short: '汽水', tag: 'qs' }
  };
  var ORDER = ['tx', 'wy', 'kw', 'kg', 'mg', 'qs'];

  var diag = {};

  function mark(platform, ok, error, count) {
    diag[platform] = {
      ok: !!ok,
      error: error ? String(error) : '',
      at: Date.now(),
      count: count || 0
    };
  }

  function pick(obj, paths, def) {
    for (var i = 0; i < paths.length; i++) {
      var p = paths[i];
      var cur = obj;
      var ok = true;
      for (var j = 0; j < p.length; j++) {
        if (cur == null) { ok = false; break; }
        cur = cur[p[j]];
      }
      if (ok && cur != null && cur !== '') return cur;
    }
    return def;
  }

  function asInt(v, def) {
    var n = parseInt(v, 10);
    return isNaN(n) ? (def || 0) : n;
  }

  function stripTags(s) {
    return String(s == null ? '' : s).replace(/<[^>]+>/g, '').trim();
  }

  function artistsOf(list, key) {
    if (!Array.isArray(list)) return '';
    var out = [];
    list.forEach(function (it) {
      var n = it && (it[key] || it.name || it.artistName);
      if (n) out.push(String(n).trim());
    });
    return out.filter(Boolean).join(' / ');
  }

  function coverUrl(url, base) {
    if (!url) return '';
    url = String(url).trim();
    if (url.indexOf('//') === 0) return 'https:' + url;
    if (/^http:\/\//i.test(url)) return 'https://' + url.slice(7);
    if (/^https:\/\//i.test(url)) return url;
    if (base) return base.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
    return url;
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

  function withCookieHeaders(url, headers) {
    var h = {};
    var k;
    for (k in (headers || {})) { if (Object.prototype.hasOwnProperty.call(headers, k)) h[k] = headers[k]; }
    var src = cookieSourceForUrl(url);
    if (!src) return h;
    var ck = '';
    try {
      if (typeof window !== 'undefined' && typeof window.lxCookieOf === 'function') {
        ck = String(window.lxCookieOf(src) || '').replace(/[\r\n]+/g, ' ').trim();
      }
    } catch (eCk) { ck = ''; }
    if (!ck) return h;
    var hk = '';
    for (k in h) {
      if (Object.prototype.hasOwnProperty.call(h, k) && k.toLowerCase() === 'cookie') { hk = k; break; }
    }
    if (hk) h[hk] = String(h[hk] || '') ? (String(h[hk]).replace(/;\s*$/, '') + '; ' + ck) : ck;
    else h['Cookie'] = ck;
    return h;
  }

  function fetchJson(opt) {
    return http.getJson(opt.url, {
      method: opt.method || 'GET',
      headers: withCookieHeaders(opt.url, opt.headers),
      body: opt.body,
      timeout: opt.timeout || 15000
    });
  }

  function txNormalize(item) {
    if (!item) return null;
    var singer = item.singer || item.singers || [];
    var album = item.album || {};
    var file = item.file || {};
    var mid = item.mid || item.songmid || item.songMid;
    if (!mid) return null;
    var albumMid = album.mid || album.albumMid || item.albummid || '';
    var pic = albumMid ? 'https://y.gtimg.cn/music/photo_new/T002R300x300M000' + albumMid + '.jpg' : '';
    var types = {};
    if (file.size_128mp3) types['128k'] = { size: file.size_128mp3 };
    if (file.size_320mp3) types['320k'] = { size: file.size_320mp3 };
    if (file.size_flac) types.flac = { size: file.size_flac };
    if (file.size_hires) types.hires = { size: file.size_hires };
    return {
      uid: 'tx:' + mid,
      source: 'tx',
      id: mid,
      songmid: mid,
      songId: asInt(item.id, 0),
      mediaMid: file.media_mid || item.media_mid || item.strMediaMid || mid,
      albumId: asInt(album.id || item.albumid, 0),
      hash: '',
      rid: '',
      title: stripTags(item.name || item.title || item.songname),
      artist: artistsOf(singer, 'name'),
      album: stripTags(album.name || album.title || item.albumname),
      duration: asInt(item.interval, 0),
      pic: pic,
      types: types,
      raw: item
    };
  }

  function txSearch(kw, page, size) {
    var payload = {
      req_0: {
        module: 'music.search.SearchCgiService',
        method: 'DoSearchForQQMusicDesktop',
        param: { query: kw, page_num: page, num_per_page: size, search_type: 0 }
      }
    };
    return fetchJson({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://y.qq.com/',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: 15000
    }).then(function (j) {
      var q = j && j.req_0;
      if (!q || q.code !== 0) {
        var eBad = new Error('QQ搜索返回 code=' + (q && q.code));
        
        eBad.fallback = true;
        throw eBad;
      }
      var list = pick(q, [['data', 'body', 'song', 'list']], []);
      return (list || []).map(txNormalize).filter(Boolean);
    }).catch(function (e) {
      if (!e || !e.fallback) throw e;

      var qs = 'ct=24&qqmusic_ver=1298&new_json=1&remoteplace=txt.yqq.song&searchid=0'
        + '&t=0&aggr=1&cr=1&catZhida=1&lossless=0&flag_qc=1'
        + '&p=' + page + '&n=' + size + '&w=' + encodeURIComponent(kw)
        + '&g_tk=5381&loginUin=0&hostUin=0&format=json&inCharset=utf8'
        + '&outCharset=utf-8&notice=0&platform=yqq.json&needNewCode=0';
      return fetchJson({
        url: 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp?' + qs,
        headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
        timeout: 12000
      }).then(function (j) {
        var list = pick(j, [['data', 'song', 'list']], []);
        if (!Array.isArray(list)) throw e;
        return list.map(function (it) {

          return txNormalize({
            mid: it.songmid,
            name: it.songname,
            singer: (it.singer || []).map(function (s) { return { name: s.name }; }),
            album: { name: it.albumname, mid: it.albummid, id: it.albumid },
            interval: it.interval,
            file: { media_mid: it.media_mid || it.strMediaMid }
          });
        }).filter(Boolean);
      });
    });
  }

  var TX_VKEY_URL = 'https://u.y.qq.com/cgi-bin/musicu.fcg';

  var txGuid = (function () {
    var g = '';
    for (var i = 0; i < 10; i++) g += Math.floor(Math.random() * 10);
    return g;
  })();

  var txMediaCache = {};

  function txFileName(quality, media) {
    if (quality === 'flac') return 'F000' + media + '.flac';
    if (quality === '320k') return 'M800' + media + '.mp3';
    if (quality === '128k') return 'M500' + media + '.mp3';
    return 'C400' + media + '.m4a';
  }

  function txQualityChain(want) {
    var all = ['flac', '320k', '128k', 'm4a'];
    var i = all.indexOf(want);
    return i < 0 ? all.slice(0) : all.slice(i);
  }

  function txAbsUrl(sip, purl) {
    if (/^https?:\/\//i.test(purl)) return purl;
    return String(sip || 'http://aqqmusic.tc.qq.com/').replace(/\/+$/, '') + '/'
         + String(purl).replace(/^\/+/, '');
  }

  function txMediaMid(mid) {
    if (txMediaCache[mid]) return Promise.resolve(txMediaCache[mid]);
    return fetchJson({
      url: TX_VKEY_URL,
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://y.qq.com/',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        comm: { ct: '19', cv: '1859', uin: '0' },
        req: {
          module: 'music.pf_song_detail_svr',
          method: 'get_song_detail_yqq',
          param: { song_type: 0, song_mid: mid }
        }
      }),
      timeout: 12000
    }).then(function (j) {
      var t = pick(j, [['req', 'data', 'track_info']], null);
      var m = t && t.file && t.file.media_mid;
      if (!m) throw new Error('查不到 media_mid');
      txMediaCache[mid] = m;
      return m;
    });
  }

  function txVkey(mid, media, qualities) {
    var files = qualities.map(function (q) { return txFileName(q, media); });
    var trialAt = files.length;
    files.push('RS02' + mid + '.mp3');

    var body = {
      comm: { ct: '19', cv: '1859', uin: '0', format: 'json' },
      req: {
        module: 'music.vkey.GetVkey',
        method: 'UrlGetVkey',
        param: {
          guid: txGuid,
          filename: files,
          songmid: files.map(function () { return mid; }),
          songtype: files.map(function () { return 0; }),
          uin: '0',
          loginflag: 1,
          platform: '20'
        }
      }
    };

    return fetchJson({
      url: TX_VKEY_URL,
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://y.qq.com/',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      timeout: 12000
    }).then(function (j) {
      var d = pick(j, [['req', 'data']], null);
      if (!d) {
        var code = pick(j, [['req', 'code']], '?');
        var e0 = new Error('vkey 接口没有返回数据（code=' + code + '）');
        if (Number(code) === 104009) e0.txDead = true;
        throw e0;
      }
      
      if (Number(d.retcode || 0) === 104009) {
        var e1 = new Error('官方 vkey 接口拒绝未登录请求（104009 invalidq）');
        e1.txDead = true;
        throw e1;
      }
      return { sip: (d.sip && d.sip[0]) || 'http://aqqmusic.tc.qq.com/',
               list: d.midurlinfo || [],
               trialAt: trialAt };
    });
  }

  var TX_API_DEFAULT = 'https://api.vkeys.cn/v2/music/tencent/geturl';
  var TX_API_QUALITY = {
    '128k': '6', '192k': '7', '320k': '8',
    'flac': '10', 'flac24bit': '11', 'hires': '11',
    'atmos': '13', 'atmos_plus': '13', 'master': '14'
  };
  var txNativeBrokenAt = 0;

  var TX_ENC_RE = /\.(mflac|mgg|qmcflac|qmcogg|qmc0|qmc2|qmc3|qmc4|qmc6|qmc8|mgg1|mflac0|bkcmp3|bkcflac|tm0|tm2|tm3|tm6)$/i;
  function txEncExt(u) {
    var s = String(u || '');
    var q = s.indexOf('?');
    if (q >= 0) s = s.slice(0, q);
    var h = s.indexOf('#');
    if (h >= 0) s = s.slice(0, h);
    var m = TX_ENC_RE.exec(s);
    return m ? m[0].toLowerCase() : '';
  }

  function encNote(where, ext, info) {
    try {
      if (NM.lx && typeof NM.lx.encNote === 'function') NM.lx.encNote(where, ext, info);
    } catch (e) {}
  }

  function txApiBase() {
    var custom = '';
    try { custom = String(getP('lx.txApi', '') || '').trim(); } catch (e) { custom = ''; }
    return custom || TX_API_DEFAULT;
  }

  function txQualityFromResult(label, url) {
    var s = String(label || '') + ' ' + String(url || '');
    if (/RS0[12]/i.test(s) || /试听/.test(s)) return { quality: '128k', trial: true };
    if (/Q000|臻品|全景声|母带/i.test(s)) return { quality: 'flac', trial: false };
    if (/F000|无损/i.test(s)) return { quality: 'flac', trial: false };
    if (/M800|HQ|高音质/i.test(s)) return { quality: '320k', trial: false };
    if (/O600|192/i.test(s)) return { quality: '192k', trial: false };
    if (/M500|标准/i.test(s)) return { quality: '128k', trial: false };
    if (/C400|m4a|有损/i.test(s)) return { quality: '128k', trial: false };
    return { quality: '', trial: false };
  }

  function txApiUrl(track, want) {
    var mid = track && (track.songmid || track.id);
    if (!mid) return Promise.reject(new Error('缺少 songmid'));
    var code = TX_API_QUALITY[want] || '10';    
    var base = txApiBase();
    var url = base + (base.indexOf('?') >= 0 ? '&' : '?')
            + 'mid=' + encodeURIComponent(mid) + '&quality=' + code;

    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 12000
    }).then(function (j) {
      var d = (j && j.data) || {};
      var u = d.url || '';
      if (Number(j && j.code) !== 200 || !u) {
        throw new Error('备用接口没有直链（' +
          ((j && (j.msg || j.message)) || ('code=' + (j && j.code))) + '）');
      }
      var enc = txEncExt(u);
      if (enc) {
        encNote('备用接口', enc, { source: 'tx', quality: want });
        throw new Error('备用接口返回加密格式 ' + enc + '，foobar2000 播不了');
      }
      var info = txQualityFromResult(d.quality || d.level, u);
      return {
        url: String(u),
        quality: info.quality || want || '128k',
        trial: info.trial,
        via: 'vkeys',
        size: d.size || ''
      };
    });
  }

  function txNativeUrl(track, want) {
    if (!track) return Promise.reject(new Error('没有曲目'));
    var mid = track.songmid || track.id;
    if (!mid) return Promise.reject(new Error('缺少 songmid'));

    if (txNativeBrokenAt && Date.now() - txNativeBrokenAt < 10 * 60 * 1000) {
      return Promise.reject(new Error('官方 vkey 接口已确认不可用（104009）'));
    }

    var qualities = txQualityChain(want);
    var media = track.mediaMid || '';
    
    if (media && media === mid) media = '';
    var prep = media ? Promise.resolve(media) : txMediaMid(mid);

    return prep.then(function (m) {
      return txVkey(mid, m, qualities).then(function (r) {
        for (var i = 0; i < qualities.length; i++) {
          var it = r.list[i] || {};
          if (!it.purl) continue;
          var nu = txAbsUrl(r.sip, it.purl);
          var encN = txEncExt(nu);
          if (encN) {                      
            encNote('内置取链', encN, { source: 'tx', quality: qualities[i] });
            continue;
          }
          return { url: nu, quality: qualities[i], trial: false, mediaMid: m, via: '内置' };
        }
        var ti = r.list[r.trialAt] || {};
        if (ti.purl) {
          var tu = txAbsUrl(r.sip, ti.purl);
          var encT = txEncExt(tu);
          if (!encT) {
            return { url: tu, quality: '128k', trial: true, mediaMid: m, via: '内置' };
          }
          encNote('内置取链（试听）', encT, { source: 'tx', quality: '128k' });
        }
        var err = new Error('腾讯没有下发可用直链（VIP 专享 / 已下架 / 需要登录）');
        err.txEmpty = true;
        throw err;
      });
    }).then(null, function (e) {
      if (e && e.txDead) txNativeBrokenAt = Date.now();
      throw e;
    });
  }

  function txUrl(track, want) {
    return txNativeUrl(track, want).then(function (nat) {
      if (nat && !nat.trial) return nat;
      return txApiUrl(track, want).then(function (fb) {
        if (!fb.trial) return fb;
        return nat || fb;                 
      }, function () {
        if (nat) return nat;
        throw new Error('腾讯没有下发可用直链');
      });
    }, function (e1) {
      return txApiUrl(track, want).then(null, function (e2) {
        var err = new Error('腾讯取链失败：' + ((e1 && e1.message) || e1) +
                            '；备用接口：' + ((e2 && e2.message) || e2));
        err.txEmpty = true;
        throw err;
      });
    });
  }

  function txUrlExact(track, want) {
    function accept(r, how) {
      if (!r || !r.url) throw new Error('这一档没有下发直链');
      if (r.trial) throw new Error('只有 30 秒试听，不算完整 ' + want);
      var got = r.quality || want;
      if (want === 'flac' && got !== 'flac') {
        throw new Error('实际给的是 ' + got + '，不是无损');
      }
      if (want === '320k' && !/^(320k|flac)$/.test(got)) {
        throw new Error('实际给的是 ' + got + '，达不到 320K');
      }
      if (want === '128k' && !got) throw new Error('认不出实际音质');
      return { url: r.url, quality: want, mediaMid: r.mediaMid || '', via: how };
    }

    return txNativeUrl(track, want).then(function (r) {
      try {
        return accept(r, '内置');
      } catch (eNat) {
        
        return txApiUrl(track, want).then(function (r2) {
          return accept(r2, 'vkeys');
        }, function () {
          throw eNat;
        });
      }
    }, function () {
      return txApiUrl(track, want).then(function (r) { return accept(r, 'vkeys'); });
    });
  }

  function txAlbumNormalize(it) {
    if (!it) return null;
    var mid = it.albumMID || it.albummid || it.albumMid;
    if (!mid) return null;
    return {
      uid: 'tx:album:' + mid,
      kind: 'album',
      source: 'tx',
      id: mid,
      name: stripTags(it.albumName || it.albumname),
      artist: stripTags(it.singerName || artistsOf(it.singer_list, 'name')),
      pic: coverUrl(it.albumPic || ('https://y.gtimg.cn/music/photo_new/T002R300x300M000' + mid + '.jpg')),
      count: asInt(it.song_count, 0),
      date: String(it.publicTime || ''),
      plays: 0,
      raw: it
    };
  }

  function txAlbumSearch(kw, page, size) {
    var qs = 'new_json=1&t=8&p=' + page + '&n=' + size + '&w=' + encodeURIComponent(kw)
      + '&format=json&platform=yqq&needNewCode=0';
    return fetchJson({
      url: 'https://c.y.qq.com/soso/fcgi-bin/client_search_cp?' + qs,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 0) throw new Error('QQ专辑搜索返回 code=' + j.code);
      var list = pick(j, [['data', 'album', 'list']], []);
      return (list || []).map(txAlbumNormalize).filter(Boolean);
    });
  }

  function txPlaylistNormalize(it) {
    if (!it) return null;
    var id = it.dissid || it.docid;
    if (!id) return null;
    return {
      uid: 'tx:playlist:' + id,
      kind: 'playlist',
      source: 'tx',
      id: String(id),
      name: stripTags(it.dissname),
      artist: stripTags(pick(it, [['creator', 'name']], '')),
      pic: coverUrl(it.imgurl || it.cover || ''),
      count: asInt(it.song_count || it.songnum, 0),
      date: String(it.createtime || ''),
      plays: asInt(it.listennum, 0),
      raw: it
    };
  }

  function txPlaylistSearch(kw, page, size) {
    var payload = {
      req_0: {
        module: 'music.search.SearchCgiService',
        method: 'DoSearchForQQMusicDesktop',
        param: { query: kw, page_num: page, num_per_page: size, search_type: 3, searchid: '0' }
      }
    };
    return fetchJson({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://y.qq.com/',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: 15000
    }).then(function (j) {
      var q = j && j.req_0;
      if (!q || q.code !== 0) throw new Error('QQ歌单搜索返回 code=' + (q && q.code));
      var list = pick(q, [['data', 'body', 'songlist', 'list']], []);
      return (list || []).map(txPlaylistNormalize).filter(Boolean);
    });
  }

  function wyNormalize(it) {
    if (!it || !it.id) return null;
    var al = it.al || it.album || {};
    var ar = it.ar || it.artists || [];
    return {
      uid: 'wy:' + it.id,
      source: 'wy',
      id: it.id,
      songmid: it.id,
      mediaMid: '',
      albumId: asInt(al.id, 0),
      hash: '',
      rid: '',
      title: stripTags(it.name),
      artist: artistsOf(ar),
      album: stripTags(al.name),
      duration: Math.round(asInt(it.dt || it.duration, 0) / 1000),
      pic: coverUrl(al.picUrl || al.pic || ''),
      types: {},
      raw: it
    };
  }

  function wySearch(kw, page, size) {
    var body = 's=' + encodeURIComponent(kw) + '&type=1'
      + '&offset=' + ((page - 1) * size) + '&limit=' + size + '&total=true';
    var headers = {
      'User-Agent': UA,
      'Referer': 'https://music.163.com/',
      'Content-Type': 'application/x-www-form-urlencoded',
      'Cookie': 'appver=2.0.2; os=pc; NMTID=00O'
    };
    return fetchJson({
      url: 'https://music.163.com/api/cloudsearch/pc',
      method: 'POST',
      headers: headers,
      body: body,
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 200) throw new Error('网易云返回 code=' + j.code);
      var list = pick(j, [['result', 'songs']], []);
      return (list || []).map(wyNormalize).filter(Boolean);
    }).catch(function (e) {
      var qs = 's=' + encodeURIComponent(kw) + '&type=1'
        + '&offset=' + ((page - 1) * size) + '&limit=' + size;
      return fetchJson({
        url: 'https://music.163.com/api/search/get/web?' + qs,
        headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/' },
        timeout: 12000
      }).then(function (j) {
        var list = pick(j, [['result', 'songs']], []);
        if (!Array.isArray(list)) throw e;
        return list.map(wyNormalize).filter(Boolean);
      });
    });
  }

  function wyCollectionSearch(kw, type, page, size, key) {
    var body = 's=' + encodeURIComponent(kw) + '&type=' + type
      + '&offset=' + ((page - 1) * size) + '&limit=' + size + '&total=true';
    return fetchJson({
      url: 'https://music.163.com/api/cloudsearch/pc',
      method: 'POST',
      headers: {
        'User-Agent': UA,
        'Referer': 'https://music.163.com/',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': 'appver=2.0.2; os=pc; NMTID=00O'
      },
      body: body,
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 200) throw new Error('网易云搜索返回 code=' + j.code);
      var list = pick(j, [['result', key]], []);
      return Array.isArray(list) ? list : [];
    });
  }

  function wyAlbumNormalize(it) {
    if (!it || !it.id) return null;
    return {
      uid: 'wy:album:' + it.id,
      kind: 'album',
      source: 'wy',
      id: String(it.id),
      name: stripTags(it.name),
      artist: artistsOf(it.artists || it.artist, 'name'),
      pic: coverUrl(it.picUrl || it.pic || ''),
      count: asInt(it.size, 0),
      date: it.publishTime || 0,
      plays: 0,
      raw: it
    };
  }

  function wyPlaylistNormalize(it) {
    if (!it || !it.id) return null;
    return {
      uid: 'wy:playlist:' + it.id,
      kind: 'playlist',
      source: 'wy',
      id: String(it.id),
      name: stripTags(it.name),
      artist: stripTags(pick(it, [['creator', 'nickname']], '')),
      pic: coverUrl(it.coverImgUrl || it.picUrl || ''),
      count: asInt(it.trackCount, 0),
      date: it.createTime || 0,
      plays: asInt(it.playCount, 0),
      raw: it
    };
  }

  function wyAlbumSearch(kw, page, size) {
    return wyCollectionSearch(kw, 10, page, size, 'albums').then(function (list) {
      return list.map(wyAlbumNormalize).filter(Boolean);
    });
  }

  function wyPlaylistSearch(kw, page, size) {
    return wyCollectionSearch(kw, 1000, page, size, 'playlists').then(function (list) {
      return list.map(wyPlaylistNormalize).filter(Boolean);
    });
  }

  var kwToken = { value: '', at: 0 };

  function kwGetToken() {
    if (kwToken.value && Date.now() - kwToken.at < 8 * 60 * 1000) {
      return Promise.resolve(kwToken.value);
    }
    return http.request({
      url: 'https://www.kuwo.cn/',
      method: 'GET',
      headers: withCookieHeaders('https://www.kuwo.cn/', { 'User-Agent': UA }),
      timeout: 12000
    }).then(function (r) {
      var raw = '';
      var hs = r.headers || {};
      Object.keys(hs).forEach(function (k) {
        if (/set-cookie/i.test(k)) raw += ';' + hs[k];
      });
      var m = /kw_token=([^;\s]+)/i.exec(raw);
      if (m) {
        kwToken.value = m[1];
        kwToken.at = Date.now();
        return m[1];
      }
      throw new Error('没有拿到 kw_token');
    });
  }

  function kwNormalize(it) {
    if (!it) return null;
    var rid = String(it.rid || it.musicrid || it.MUSICRID || it.DC_TARGETID || it.id || '').replace(/^MUSIC_/i, '');
    if (!rid) return null;
    var album = NM.text.decodeEntities(it.album || it.ALBUM || '');
    var pic = it.albumpic || it.web_albumpic_short || it.PICPATH || it.ALBUM_PIC || '';
    if (pic && !/^https?:/i.test(pic) && pic.indexOf('/') >= 0) {
      pic = coverUrl(pic, 'https://img1.kuwo.cn/star/albumcover');
    }
    return {
      uid: 'kw:' + rid,
      source: 'kw',
      id: rid,
      songmid: rid,
      mediaMid: '',
      albumId: asInt(it.albumid || it.ALBUMID, 0),
      hash: '',
      rid: rid,
      title: stripTags(NM.text.decodeEntities(it.name || it.NAME || it.songname)),
      artist: stripTags(NM.text.decodeEntities(it.artist || it.ARTIST || it.artistName || '')),
      album: stripTags(album),
      duration: asInt(it.song_duration || it.duration || it.DURATION, 0),
      pic: coverUrl(pic),
      types: {},
      raw: it
    };
  }

  function kwSearchOld(kw, page, size) {
    var qs = 'all=' + encodeURIComponent(kw) + '&ft=music&itemset=web_2013&client=kt'
      + '&pn=' + ((page - 1) * size) + '&rn=' + size + '&rformat=json&encoding=utf8';
    return fetchJson({
      url: 'http://search.kuwo.cn/r.s?' + qs,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kuwo.cn/' },
      timeout: 12000
    }).then(function (j) {
      var list = pick(j, [['abslist'], ['data', 'list']], []);
      if (!Array.isArray(list)) throw new Error('酷我搜索无结果结构');
      return list.map(kwNormalize).filter(Boolean);
    });
  }

  function kwSearchNew(kw, page, size) {
    return kwGetToken().then(function (token) {
      var qs = 'key=' + encodeURIComponent(kw) + '&pn=' + page + '&rn=' + size + '&httpsStatus=1';
      return fetchJson({
        url: 'https://www.kuwo.cn/api/www/search/searchMusicBykeyWord?' + qs,
        headers: {
          'User-Agent': UA,
          'Referer': 'https://www.kuwo.cn/search/list?key=' + encodeURIComponent(kw),
          'csrf': token,
          'Cookie': 'kw_token=' + token
        },
        timeout: 15000
      }).then(function (j) {
        if (j.code !== 200) throw new Error('酷我返回 code=' + j.code);
        var list = pick(j, [['data', 'list']], []);
        return (list || []).map(kwNormalize).filter(Boolean);
      });
    });
  }

  function kwSearch(kw, page, size) {
    return kwSearchOld(kw, page, size).catch(function () {
      return kwSearchNew(kw, page, size);
    });
  }

  var KG_SECRET = 'NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt';

  function kgSign(params) {
    var keys = Object.keys(params).sort();
    var str = KG_SECRET + keys.map(function (k) { return k + '=' + params[k]; }).join('') + KG_SECRET;
    return NM.crypto.md5(str);
  }

  function kgNormalize(it) {
    if (!it) return null;
    var hash = it.FileHash || it.hash || '';
    var title = it.SongName || it.songname || it.filename || '';
    if (!hash) return null;
    var types = {};
    if (it.FileHash) types['128k'] = { hash: it.FileHash };
    if (it.HQFileHash) types['320k'] = { hash: it.HQFileHash };
    if (it.SQFileHash) types.flac = { hash: it.SQFileHash };
    if (it.ResFileHash) types.flac24bit = { hash: it.ResFileHash };
    var pic = it.Image || it.trans_param || '';
    if (pic && pic.indexOf('{') === 0) {
      try {
        var tp = JSON.parse(pic);
        pic = tp && tp.union_cover ? String(tp.union_cover).replace('{size}', '400') : '';
      } catch (e) { pic = ''; }
    }
    return {
      uid: 'kg:' + hash,
      source: 'kg',
      id: hash,
      songmid: String(it.EMixSongID || it.AlbumID || hash),
      mediaMid: '',
      albumId: asInt(it.AlbumID, 0),
      hash: hash,
      rid: '',
      title: stripTags(title),
      artist: stripTags(it.SingerName || it.singername || ''),
      album: stripTags(it.AlbumName || it.album_name || ''),
      duration: asInt(it.Duration || it.duration, 0),
      pic: coverUrl(pic),
      types: types,
      raw: it
    };
  }

  function kgSearchV2(kw, page, size) {
    var params = {
      keyword: kw,
      page: page,
      pagesize: size,
      platform: 'WebFilter',
      userid: '-1',
      clientver: '2000',
      iscorrection: '1',
      privilege_filter: '0',
      filter: '10',
      area_code: '1',
      tag: 'em',
      sver: '5'
    };
    params.signature = kgSign(params);
    var qs = Object.keys(params).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    return fetchJson({
      url: 'https://songsearch.kugou.com/song_search_v2?' + qs,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['data', 'lists']], []);
      if (!Array.isArray(list)) throw new Error('酷狗搜索无结果结构');
      return list.map(kgNormalize).filter(Boolean);
    });
  }

  function kgSearchMobile(kw, page, size, cause) {
    var qs = 'format=json&keyword=' + encodeURIComponent(kw)
      + '&page=' + page + '&pagesize=' + size + '&showtype=1';
    return fetchJson({
      url: 'https://mobilecdn.kugou.com/api/v3/search/song?' + qs,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 12000
    }).then(function (j) {
      var list = pick(j, [['data', 'info']], []);
      if (!Array.isArray(list)) throw cause || new Error('酷狗搜索无结果结构');
      return list.map(function (it) {
        return kgNormalize({
          FileHash: it.hash,
          SongName: it.songname,
          SingerName: it.singername,
          AlbumName: it.album_name,
          AlbumID: it.album_id,
          Duration: it.duration,
          EMixSongID: it.audio_id
        });
      }).filter(Boolean);
    });
  }

  function kgSearch(kw, page, size) {
    return kgSearchV2(kw, page, size).catch(function (e) {
      return kgSearchMobile(kw, page, size, e);
    });
  }

  function mgNormalize(it) {
    if (!it) return null;
    var id = it.id || it.copyrightId || it.songId;
    if (!id) return null;
    var singers = Array.isArray(it.singers)
      ? it.singers.map(function (s) { return s && s.name; }).filter(Boolean).join(' / ')
      : (it.singerName || it.singer || '');
    if (!singers && Array.isArray(it.singerList)) {
      singers = it.singerList.map(function (s) { return s && (s.name || s.singerName); })
        .filter(Boolean).join(' / ');
    }
    var albumObj = Array.isArray(it.albums) ? it.albums[0] : (it.album || null);
    var albumName = (albumObj && albumObj.name) || it.albumName || '';
    var pic = '';
    if (Array.isArray(it.imgItems) && it.imgItems.length) {
      var big = it.imgItems.filter(function (x) { return x && x.imgSizeType === '03'; })[0];
      pic = (big && big.img) || it.imgItems[0].img || '';
    }
    if (!pic) {
      var imgs = it.albumImgs || it.imgItems;
      if (Array.isArray(imgs) && imgs.length) {
        var b3 = imgs.filter(function (x) { return x && x.imgSizeType === '03'; })[0];
        pic = (b3 && b3.img) || imgs[0].img || '';
      }
    }
    if (!pic) pic = it.cover || it.albumPic || '';
    var dur = asInt(it.length || it.duration || 0, 0);
    if (dur > 1000) dur = Math.round(dur / 1000);
    return {
      uid: 'mg:' + id,
      source: 'mg',
      id: id,
      songmid: String(it.copyrightId || id),
      mediaMid: '',
      albumId: asInt(albumObj && albumObj.id, 0),
      hash: '',
      rid: '',
      title: stripTags(it.name || it.songName || ''),
      artist: stripTags(singers),
      album: stripTags(albumName),
      duration: dur,
      pic: coverUrl(pic),
      types: {},
      raw: it
    };
  }

  function mgSearch(kw, page, size) {
    var sw = encodeURIComponent(JSON.stringify({ song: 1, album: 0, singer: 0, tag: 0, mv: 0, playlist: 0 }));
    var qs = 'isCopyright=1&isQueryCover=1&pageNo=' + page + '&pageSize=' + size
      + '&searchSwitch=' + sw + '&sort=1&text=' + encodeURIComponent(kw);
    return fetchJson({
      url: 'https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do?' + qs,
      headers: {
        'User-Agent': MIGU_UA,
        'Referer': 'https://app.c.nf.migu.cn/',
        'Accept': 'application/json'
      },
      timeout: 15000
    }).then(function (j) {
      if (j && j.code && j.code !== '000000') throw new Error('咪咕返回 code=' + j.code);
      var list = pick(j, [['songResultData', 'result'], ['songResultData', 'resultList']], []);
      if (!Array.isArray(list)) throw new Error('咪咕搜索无结果结构');
      return list.map(mgNormalize).filter(Boolean);
    });
  }

  // ---------------- 汽水（VIP 内嵌 QSzjpjp 引擎） ----------------
  function qsInvoke(action, params) {
    if (!NM.lx || typeof NM.lx.invokeAction !== 'function') {
      return Promise.reject(new Error('音源模块不支持调用汽水脚本'));
    }
    return NM.lx.invokeAction('qs', action, params || {}, { timeout: 25000 });
  }

  function qsNormalize(it) {
    if (!it) return null;
    var sid = String(it.id || it.songmid || it.songId || it.trackId || '').trim();
    if (!sid) return null;
    var title = stripTags(it.title || it.name || it.songname || '');
    if (!title) return null;
    var artist = stripTags(it.artist || it.singer || '');
    if (!artist && Array.isArray(it.artists)) artist = artistsOf(it.artists, 'name');
    var dur = Number(it.duration);
    if (!isFinite(dur)) dur = 0;
    if (!dur && it.interval) {
      var tm = /^(\d+):(\d+)$/.exec(String(it.interval));
      if (tm) dur = asInt(tm[1], 0) * 60 + asInt(tm[2], 0);
    }
    return {
      uid: 'qs:' + sid,
      source: 'qs',
      id: sid,
      songmid: sid,
      songId: sid,
      mediaMid: '',
      albumId: String(it.albumId || '').trim(),
      hash: '',
      rid: '',
      title: title,
      artist: artist,
      album: stripTags(it.album || it.albumName || ''),
      duration: Math.round(dur),
      pic: coverUrl(it.pic || it.cover || ''),
      types: it.types || {},
      raw: it
    };
  }

  function qsTrackList(items) {
    return (items || []).map(qsNormalize).filter(Boolean);
  }

  function qsLimit(list, max, fn) {
    var arr = list || [];
    var out = new Array(arr.length);
    var i = 0;
    function work() {
      var idx = i++;
      if (idx >= arr.length) return Promise.resolve();
      return Promise.resolve().then(function () { return fn(arr[idx], idx); }).then(function (v) {
        out[idx] = v;
        return work();
      }, function () {
        out[idx] = null;
        return work();
      });
    }
    var workers = [];
    var n = Math.min(Math.max(1, max | 0 || 1), arr.length);
    for (var w = 0; w < n; w++) workers.push(work());
    return Promise.all(workers).then(function () { return out; });
  }

  function qsRec(kind, item) {
    var o = item || {};
    return recMake('qs', kind, {
      id: o.id,
      name: o.name || o.title || '',
      artist: o.artist || o.creator || '',
      pic: o.pic || o.cover || '',
      count: o.count || o.trackCount || 0,
      desc: o.description || o.desc || '',
      raw: o.raw || o
    });
  }

  function qsSearch(kw, page, size) {
    if (!kw || page > 1) return Promise.resolve([]);
    return qsInvoke('search', { keyword: kw, type: 'track', page: page || 1, limit: size || 20 }).then(function (res) {
      return qsTrackList((res && res.items) || []).slice(0, size || 20);
    });
  }

  function qsAlbumSearch(kw, page, size) {
    if (!kw || page > 1) return Promise.resolve([]);
    return qsInvoke('search', { keyword: kw, type: 'album', limit: size || 20 }).then(function (res) {
      var list = ((res && res.items) || []).slice(0, size || 20).map(function (it) { return qsRec('album', it); });
      return qsLimit(list, 4, function (rec) {
        return qsInvoke('album', { id: rec.id }).then(function (r) {
          var al = (r && r.album) || {};
          if (al.name) rec.name = stripTags(al.name);
          if (al.pic || al.cover) rec.pic = coverUrl(al.pic || al.cover);
          if (al.trackCount) rec.count = asInt(al.trackCount, 0);
          if (al.artist) rec.artist = stripTags(al.artist);
          return rec;
        }, function () { return rec; });
      });
    });
  }

  function qsPlaylistRawSearch(kw, size) {
    return qsInvoke('search', { keyword: kw, type: 'playlist', limit: size || 10 }).then(function (res) {
      return ((res && res.items) || []).slice(0, size || 10).map(function (it) { return qsRec('playlist', it); });
    });
  }

  function qsHydratePlaylists(items) {
    return qsLimit(items || [], 4, function (rec) {
      return qsInvoke('playlist', { id: rec.id, cursor: '0', count: 1 }).then(function (r) {
        var pl = (r && r.playlist) || {};
        if (pl.name) rec.name = stripTags(pl.name);
        if (pl.pic || pl.cover) rec.pic = coverUrl(pl.pic || pl.cover);
        if (pl.trackCount) rec.count = asInt(pl.trackCount, 0);
        if (pl.creator) rec.artist = stripTags(pl.creator);
        if (pl.description) rec.desc = stripTags(pl.description);
        return rec;
      }, function () { return rec; });
    });
  }

  function qsPlaylistSearch(kw, page, size) {
    if (!kw || page > 1) return Promise.resolve([]);
    return qsPlaylistRawSearch(kw, size || 20).then(function (items) {
      return qsHydratePlaylists(items.slice(0, 12)).then(function (hydrated) {
        return hydrated.concat(items.slice(12));
      });
    });
  }

  function qsAlbumTracks(id) {
    return qsInvoke('album', { id: id }).then(function (r) {
      var al = (r && r.album) || {};
      return {
        name: stripTags(al.name || ''),
        pic: coverUrl(al.pic || al.cover || ''),
        tracks: qsTrackList((r && r.tracks) || [])
      };
    });
  }

  function qsPlaylistTracks(id) {
    var out = [], meta = null, cursor = '0', seenCur = {}, pages = 0;
    function step() {
      if (pages >= 6 || seenCur[cursor]) return Promise.resolve();
      seenCur[cursor] = 1;
      pages++;
      return qsInvoke('playlist', { id: id, cursor: cursor, count: 100 }).then(function (r) {
        if (!r) return;
        if (r.playlist) meta = r.playlist;
        out = out.concat(qsTrackList(r.tracks || []));
        var next = String(r.nextCursor || '');
        if (r.hasMore && next && next !== cursor && out.length < 500) {
          cursor = next;
          return step();
        }
      });
    }
    return step().then(function () {
      if (!out.length) throw new Error('汽水歌单是空的');
      return {
        name: stripTags((meta && meta.name) || ''),
        pic: coverUrl((meta && (meta.pic || meta.cover)) || ''),
        tracks: out
      };
    });
  }

  function qsLoadBoard(boardId, limit) {
    var b = String(boardId || 'hot');
    if (b !== 'hot') return Promise.reject(new Error('汽水暂不支持该榜单：' + b));
    var n = Math.min(20, Math.max(1, parseInt(limit, 10) || 20));
    return qsInvoke('boardTracks', { board: 'hot', limit: n }).then(function (r) {
      return qsTrackList((r && r.items) || []);
    });
  }

  function qsArtistSearch(kw, size) {
    kw = String(kw || '').trim();
    if (!kw) return Promise.resolve([]);
    var n = Math.max(1, parseInt(size, 10) || 30);
    return qsInvoke('search', { keyword: kw, type: 'artist', limit: n }).then(function (res) {
      var list = ((res && res.items) || []).slice(0, n).map(function (it) { return qsRec('artist', it); });
      return qsLimit(list, 4, function (rec) {
        return qsInvoke('artist', { id: rec.id }).then(function (r) {
          var ar = (r && r.artist) || {};
          if (ar.name) rec.name = stripTags(ar.name);
          if (ar.pic || ar.cover) rec.pic = coverUrl(ar.pic || ar.cover);
          if (ar.trackCount) rec.count = asInt(ar.trackCount, 0);
          return rec;
        }, function () { return rec; });
      });
    });
  }

  function qsArtistTracksById(aid, wantedName) {
    var wantNorm = String(wantedName || '').toLowerCase().replace(/[\s·・.\-_'’"“”()（）\[\]【】]/g, '');
    return qsInvoke('artist', { id: aid }).then(function (r) {
      var ar = (r && r.artist) || {};
      var an = String(ar.name || '').trim();
      var gotNorm = an.toLowerCase().replace(/[\s·・.\-_'’"“”()（）\[\]【】]/g, '');
      if (wantNorm && gotNorm) {
        if (gotNorm !== wantNorm && gotNorm.indexOf(wantNorm) < 0 && wantNorm.indexOf(gotNorm) < 0) return [];
      }
      var hot = qsTrackList((r && r.hotTracks) || []);
      return qsInvoke('artistTracks', { id: aid, count: 50 }).then(function (t) {
        return qsTrackList((t && t.items) || []);
      }, function () { return []; }).then(function (tracks) {
        return tracks.length ? tracks : hot;
      });
    }, function () { return []; });
  }

  function qsArtistSongs(item) {
    var it = item || {};
    var name = String(it.name || it.artist || '').trim();
    var rawId = String(it.id || '').trim();
    var tried = {};
    function fromId(aid) {
      aid = String(aid || '').trim();
      if (!/^\d{1,30}$/.test(aid) || tried[aid]) return Promise.resolve(null);
      tried[aid] = 1;
      return qsArtistTracksById(aid, name).then(function (tracks) {
        return tracks.length ? { name: name, pic: '', tracks: tracks } : null;
      });
    }
    function bySearch() {
      if (!name) return Promise.resolve(null);
      return qsInvoke('search', { keyword: name, type: 'artist', limit: 10 }).then(function (res) {
        var ids = ((res && res.items) || []).map(function (x) { return String(x.id || ''); })
          .filter(function (x) { return /^\d{1,30}$/.test(x); });
        var i = 0;
        function next() {
          if (i >= ids.length) return Promise.resolve(null);
          return fromId(ids[i++]).then(function (r) { return r || next(); });
        }
        return next();
      }, function () { return null; });
    }
    var first = /^\d{1,30}$/.test(rawId) ? fromId(rawId) : Promise.resolve(null);
    function byNameTracks() {
      if (!name) return Promise.resolve(null);
      var kw = name.toLowerCase();
      var kws = [name + ' 热门', name + ' 歌曲'];
      function tryKw(i) {
        if (i >= kws.length) return Promise.resolve(null);
        return qsInvoke('search', { keyword: kws[i], type: 'track', limit: 30 }).then(function (res) {
          var tracks = qsTrackList((res && res.items) || []).filter(function (t) {
            return String(t.artist || '').toLowerCase().indexOf(kw) >= 0;
          });
          return tracks.length ? { name: name, pic: '', tracks: tracks } : tryKw(i + 1);
        }, function () { return tryKw(i + 1); });
      }
      return tryKw(0);
    }
    return first.then(function (r) { return r || bySearch(); }).then(function (r) { return r || byNameTracks(); }).then(function (r) {
      if (r) {
        if (name) r.name = name;
        return r;
      }
      throw new Error('汽水没有找到这位歌手的歌曲');
    });
  }

  function qsTopPlaylists(limit) {
    var n = recLimit2(limit);
    var kws = ['热门', '流行', '热歌', '华语', '抖音'];
    return Promise.all(kws.map(function (k) {
      return qsPlaylistRawSearch(k, 10).then(function (x) { return x || []; }, function () { return []; });
    })).then(function (groups) {
      var seen = {}, out = [];
      groups.forEach(function (list) {
        (list || []).forEach(function (it) {
          if (!it || !it.id || seen[it.id]) return;
          seen[it.id] = 1;
          out.push(it);
        });
      });
      if (!out.length) throw new Error('汽水推荐歌单为空');
      return qsHydratePlaylists(out.slice(0, Math.min(n, 15)));
    });
  }

  function qsTopArtists(limit) {
    var n = recLimit2(limit);
    return qsInvoke('boardTracks', { board: 'hot', limit: 20 }).then(function (r) {
      var tracks = qsTrackList((r && r.items) || []);
      var seen = {}, out = [];
      tracks.forEach(function (t) {
        String(t.artist || '').split(/\s*\/\s*/).forEach(function (nm) {
          nm = String(nm || '').trim();
          if (!nm || !nm.replace(/[\s\u200b-\u200f\u3000\u3164\uffa0]/g, '') || seen[nm]) return;
          seen[nm] = 1;
          out.push(recMake('qs', 'artist', { id: nm, name: nm, artist: '', pic: '', count: 0, raw: null }));
        });
      });
      if (!out.length) throw new Error('汽水推荐歌手为空');
      return out.slice(0, Math.min(n, 30));
    });
  }

  var ADAPTERS = {
    tx: txSearch,
    wy: wySearch,
    kw: kwSearch,
    kg: kgSearch,
    mg: mgSearch,
    qs: qsSearch
  };

  function searchOne(platform, keyword, page, size) {
    var fn = ADAPTERS[platform];
    if (!fn) return Promise.resolve({ platform: platform, ok: false, tracks: [], error: '不支持的平台' });

    function once() { return fn(keyword, page, size); }

    function retryEmpty() {
      return new Promise(function (r) { setTimeout(r, 260); }).then(once).then(function (t2) {
        if (t2 && t2.length) {
          mark(platform, true, '', t2.length);
          return { platform: platform, ok: true, tracks: t2, error: '' };
        }
        var msg = '没有搜到结果（平台接口可能被限流，换个关键词或稍后重试）';
        mark(platform, false, msg, 0);
        return { platform: platform, ok: false, tracks: [], error: msg };
      }, function (e2) {
        var m2 = (e2 && e2.message) || String(e2);
        mark(platform, false, m2, 0);
        return { platform: platform, ok: false, tracks: [], error: m2 };
      });
    }

    return once().then(function (tracks) {
      if (tracks && tracks.length) {
        mark(platform, true, '', tracks.length);
        return { platform: platform, ok: true, tracks: tracks, error: '' };
      }
      return retryEmpty();
    }, function (e) {
      mark(platform, false, (e && e.message) || e, 0);
      return { platform: platform, ok: false, tracks: [], error: (e && e.message) || String(e) };
    });
  }

  function search(platforms, keyword, page, size) {
    keyword = String(keyword || '').trim();
    if (!keyword) return Promise.resolve([]);
    page = Math.max(1, page | 0);
    size = Math.min(50, Math.max(5, size | 0 || 30));
    var list = (platforms && platforms.length ? platforms : ORDER).filter(function (p) {
      return ADAPTERS[p];
    });
    return Promise.all(list.map(function (p) {
      return searchOne(p, keyword, page, size);
    }));
  }

  var COLLECTION_ADAPTERS = {
    tx: { album: txAlbumSearch, playlist: txPlaylistSearch },
    wy: { album: wyAlbumSearch, playlist: wyPlaylistSearch },
    qs: { album: qsAlbumSearch, playlist: qsPlaylistSearch }
  };
  var COLLECTION_PLATFORMS = ['tx', 'wy', 'qs'];

  function searchCollections(platforms, keyword, kind, page, size) {
    keyword = String(keyword || '').trim();
    if (!keyword) return Promise.resolve([]);
    page = Math.max(1, page | 0);
    size = Math.min(50, Math.max(5, size | 0 || 30));
    var list = (platforms && platforms.length ? platforms : COLLECTION_PLATFORMS).filter(function (p) {
      return COLLECTION_ADAPTERS[p] && COLLECTION_ADAPTERS[p][kind];
    });
    return Promise.all(list.map(function (p) {
      return COLLECTION_ADAPTERS[p][kind](keyword, page, size).then(function (items) {
        return { platform: p, ok: true, items: items, error: '' };
      }, function (e) {
        return { platform: p, ok: false, items: [], error: (e && e.message) || String(e) };
      });
    }));
  }

  function collectionTracks(platform, kind, id) {
    id = String(id || '');
    if (!id) return Promise.reject(new Error('缺少专辑 / 歌单 ID'));
    if (platform === 'tx' && kind === 'album') return txAlbumTracks(id);
    if (platform === 'tx' && kind === 'playlist') return txPlaylistTracks(id);
    if (platform === 'wy' && kind === 'album') return wyAlbumTracks(id);
    if (platform === 'wy' && kind === 'playlist') return wyPlaylistTracks(id);
    if (platform === 'qs' && kind === 'album') return qsAlbumTracks(id);
    if (platform === 'qs' && kind === 'playlist') return qsPlaylistTracks(id);
    if (platform === 'kg' && kind === 'playlist') return kgPlaylistTracks(id);
    return Promise.reject(new Error('暂不支持该平台的专辑 / 歌单'));
  }

  function txAlbumTracks(id) {
    var url = 'https://c.y.qq.com/v8/fcg-bin/fcg_v8_album_info_cp.fcg?albummid=' + encodeURIComponent(id)
      + '&format=json&platform=yqq&needNewCode=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 0) throw new Error('QQ专辑详情返回 code=' + j.code);
      var d = j.data || {};
      var tracks = (d.list || []).map(function (it) {
        return txNormalize({
          mid: it.songmid,
          name: it.songname,
          interval: it.interval,
          singer: it.singer,
          album: { name: d.name || it.albumname, mid: it.albummid || id, id: it.albumid || d.albumid },
          file: it.file || {}
        });
      }).filter(Boolean);
      return {
        name: stripTags(d.name || ''),
        pic: 'https://y.gtimg.cn/music/photo_new/T002R300x300M000' + id + '.jpg',
        tracks: tracks
      };
    });
  }

  function txPlaylistTracks(id) {
    var url = 'https://c.y.qq.com/qzone/fcg-bin/fcg_ucc_getcdinfo_byids_cp.fcg?type=1&json=1&utf8=1&onlysong=0'
      + '&new_format=1&disstid=' + encodeURIComponent(id) + '&format=json&platform=yqq&needNewCode=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 15000
    }).then(function (j) {
      var cd = j && j.cdlist && j.cdlist[0];
      if (!cd) throw new Error('QQ歌单详情为空');
      return {
        name: stripTags(cd.dissname || ''),
        pic: coverUrl(cd.logo || cd.dir_pic_url2 || ''),
        tracks: (cd.songlist || []).map(txNormalize).filter(Boolean)
      };
    });
  }

  function wyAlbumTracks(id) {
    var url = 'https://music.163.com/api/v1/album/' + encodeURIComponent(id);
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/' },
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 200) throw new Error('网易云专辑详情返回 code=' + j.code);
      var al = j.album || {};
      return {
        name: stripTags(al.name || ''),
        pic: coverUrl(al.picUrl || ''),
        tracks: (j.songs || []).map(wyNormalize).filter(Boolean)
      };
    });
  }

  function wySongDetails(ids) {
    var out = [];
    function next(i) {
      if (i >= ids.length) return Promise.resolve(out);
      var chunk = ids.slice(i, i + 200);
      return fetchJson({
        url: 'https://music.163.com/api/song/detail?ids=[' + chunk.join(',') + ']',
        headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/' },
        timeout: 15000
      }).then(function (j) {
        (j.songs || []).forEach(function (s) { out.push(s); });
        return next(i + 200);
      });
    }
    return next(0);
  }

  function wyPlaylistTracks(id) {
    var url = 'https://music.163.com/api/v6/playlist/detail?id=' + encodeURIComponent(id) + '&n=1000&s=8';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/' },
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 200) throw new Error('网易云歌单详情返回 code=' + j.code);
      var pl = j.playlist || {};
      var name = stripTags(pl.name || '');
      var pic = coverUrl(pl.coverImgUrl || '');
      var ids = (pl.trackIds || []).map(function (x) { return x && x.id; }).filter(Boolean);
      if (ids.length && ids.length > (pl.tracks || []).length) {
        return wySongDetails(ids).then(function (songs) {
          return { name: name, pic: pic, tracks: songs.map(wyNormalize).filter(Boolean) };
        });
      }
      return {
        name: name,
        pic: pic,
        tracks: (pl.tracks || []).map(wyNormalize).filter(Boolean)
      };
    });
  }

  var BOARDS = {
    tx: [
      { id: '26', name: '热歌榜' }, { id: '27', name: '新歌榜' }, { id: '62', name: '飙升榜' },
      { id: '4', name: '流行指数榜' }, { id: '58', name: '说唱榜' }, { id: '57', name: '喜力电音榜' },
      { id: '5', name: '内地榜' }, { id: '3', name: '欧美榜' }, { id: '59', name: '香港地区榜' },
      { id: '61', name: '台湾地区榜' }, { id: '17', name: '日本榜' }, { id: '16', name: '韩国榜' },
      { id: '29', name: '影视金曲榜' }, { id: '65', name: '国风热歌榜' }, { id: '72', name: '动漫音乐榜' }
    ],
    wy: [
      { id: '19723756', name: '飙升榜' }, { id: '3779629', name: '新歌榜' }, { id: '3778678', name: '热歌榜' },
      { id: '2884035', name: '原创榜' }, { id: '991319590', name: '说唱榜' }, { id: '1978921795', name: '电音榜' },
      { id: '71385702', name: 'ACG榜' }, { id: '745956260', name: '韩语榜' }, { id: '2809513713', name: '欧美热歌榜' },
      { id: '5059642708', name: '国风榜' }, { id: '5059661515', name: '民谣榜' }, { id: '5059633707', name: '摇滚榜' }
    ],
    kw: [
      { id: '93', name: '飙升榜' }, { id: '17', name: '新歌榜' }, { id: '16', name: '热歌榜' },
      { id: '158', name: '抖音热歌榜' }, { id: '284', name: '热评榜' }, { id: '290', name: 'ACG新歌榜' },
      { id: '278', name: '古风音乐榜' }, { id: '104', name: '华语榜' }, { id: '182', name: '粤语榜' },
      { id: '22', name: '欧美榜' }, { id: '184', name: '韩语榜' }, { id: '183', name: '日语榜' }
    ],
    kg: [
      { id: '8888', name: 'TOP500' }, { id: '6666', name: '飙升榜' }, { id: '52144', name: '抖音热歌榜' },
      { id: '52767', name: '快手热歌榜' }, { id: '23784', name: '网络红歌榜' }, { id: '44412', name: '说唱先锋榜' },
      { id: '31308', name: '内地榜' }, { id: '33160', name: '电音榜' }, { id: '31313', name: '香港地区榜' },
      { id: '54848', name: '台湾地区榜' }, { id: '31310', name: '欧美榜' }, { id: '33162', name: 'ACG新歌榜' }
    ],
    mg: [
      { id: '27553319', name: '尖叫新歌榜' }, { id: '27186466', name: '尖叫热歌榜' }, { id: '27553408', name: '尖叫原创榜' },
      { id: '23189800', name: '港台榜' }, { id: '23189399', name: '内地榜' }, { id: '19190036', name: '欧美榜' },
      { id: '23189813', name: '日韩榜' }, { id: '15140034', name: '网络榜' }, { id: '15140045', name: 'KTV榜' }
    ],
    qs: [
      { id: 'hot', name: '汽水热搜' }
    ]
  };

  function loadTxBoard(boardId, limit) {
    var body = {
      toplist: {
        module: 'musicToplist.ToplistInfoServer',
        method: 'GetDetail',
        param: { topid: Number(boardId), num: limit }
      },
      comm: { uin: 0, format: 'json', ct: 20, cv: 1859 }
    };
    return fetchJson({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 0) throw new Error('QQ榜单返回 code=' + j.code);
      var list = pick(j, [['toplist', 'data', 'songInfoList']], []);
      return list.map(function (it) {
        var album = it.album || {};
        return txNormalize({
          mid: it.mid,
          name: it.title,
          interval: it.interval,
          singer: (it.singer || []).map(function (s) { return { name: s.name }; }),
          album: { name: album.name, mid: album.mid, id: album.id },
          file: it.file || {}
        });
      }).filter(Boolean);
    });
  }

  function loadWyBoard(boardId, limit) {
    var url = 'https://music.163.com/api/v6/playlist/detail?id=' + encodeURIComponent(boardId) + '&n=' + limit + '&s=8';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' },
      timeout: 15000
    }).then(function (j) {
      if (j.code !== 200) throw new Error('网易云榜单返回 code=' + j.code);
      var list = pick(j, [['playlist', 'tracks']], []);
      return list.slice(0, limit).map(wyNormalize).filter(Boolean);
    });
  }

  function loadKwBoard(boardId, limit) {
    var url = 'http://kbangserver.kuwo.cn/ksong.s?from=pc&fmt=json&pn=0&rn=' + limit
      + '&type=bang&data=content&id=' + encodeURIComponent(boardId) + '&show_copyright_off=0&pcmp4=1&isbang=1';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kuwo.cn/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['musiclist'], ['abslist']], []);
      return list.slice(0, limit).map(function (it) {
        return kwNormalize({
          rid: it.id || it.rid,
          name: it.name,
          artist: it.artist,
          album: it.album,
          albumid: it.albumid,
          duration: it.duration
        });
      }).filter(Boolean);
    });
  }

  function loadKgBoard(boardId, limit) {
    var url = 'http://mobilecdnbj.kugou.com/api/v3/rank/song?version=9108&ranktype=1&plat=0&pagesize=' + limit
      + '&area_code=1&page=1&rankid=' + encodeURIComponent(boardId) + '&with_res_tag=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['data', 'info']], []);
      return list.map(function (it) {
        var authors = (it.authors || []).map(function (a) { return a && a.author_name; }).filter(Boolean);
        return kgNormalize({
          FileHash: it.hash || it['128hash'] || it.HASH,
          HQFileHash: it['320hash'],
          SQFileHash: it.sqhash,
          ResFileHash: it['reshash'] || it.hash_flac,
          SongName: it.songname,
          SingerName: authors.join(' / ') || it.singername,
          AlbumName: it.album_name,
          AlbumID: it.album_id,
          Duration: it.duration || it.duration_high,
          EMixSongID: it.audio_id,
          Image: it.imgurl
        });
      }).filter(Boolean);
    });
  }

  function loadMgBoard(boardId, limit) {
    var url = 'https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/querycontentbyId.do?columnId='
      + encodeURIComponent(boardId) + '&needAll=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': MIGU_UA, 'Referer': 'https://app.c.nf.migu.cn/' },
      timeout: 15000
    }).then(function (j) {
      if (j && j.code && j.code !== '000000') throw new Error('咪咕榜单返回 code=' + j.code);
      var contents = pick(j, [['columnInfo', 'contents']], []);
      var list = contents.map(function (c) { return c && c.objectInfo; }).filter(Boolean);
      return list.slice(0, limit).map(function (it) {
        return mgNormalize({
          id: it.songId || it.contentId,
          copyrightId: it.copyrightId,
          songName: it.songName,
          singer: it.singer,
          album: it.album,
          albumId: it.albumId,
          albumImgs: it.albumImgs
        });
      }).filter(Boolean);
    });
  }

  function loadTxBoards() {
    var body = {
      comm: { ct: 24, cv: 0 },
      toplist: { module: 'musicToplist.ToplistInfoServer', method: 'GetAll', param: {} }
    };
    return fetchJson({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      timeout: 15000
    }).then(function (j) {
      if (!j || j.code !== 0) throw new Error('QQ榜单目录返回 code=' + (j && j.code));
      var groups = pick(j, [['toplist', 'data', 'group']], []);
      var out = [], seen = {};
      (groups || []).forEach(function (g) {
        ((g && g.toplist) || []).forEach(function (it) {
          var id = it && it.topId;
          var name = stripTags(it && (it.title || it.titleDetail));
          if (id == null || !name || seen[id] || /^MV榜$/i.test(name)) return;
          seen[id] = 1;
          out.push({ id: String(id), name: name });
        });
      });
      return out;
    });
  }

  function loadWyBoards() {
    return fetchJson({
      url: 'https://music.163.com/api/toplist',
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' },
      timeout: 15000
    }).then(function (j) {
      if (!j || j.code !== 200) throw new Error('网易云榜单目录返回 code=' + (j && j.code));
      var out = [], seen = {};
      (Array.isArray(j.list) ? j.list : []).forEach(function (it) {
        var id = it && it.id;
        var name = stripTags(it && it.name);
        if (id == null || !name || seen[id]) return;
        seen[id] = 1;
        out.push({ id: String(id), name: name });
      });
      return out;
    });
  }

  function loadKgBoards() {
    var url = 'http://mobilecdnbj.kugou.com/api/v3/rank/list?version=9108&plat=0&area_code=1&with_res_tag=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 15000
    }).then(function (j) {
      var info = pick(j, [['data', 'info']], []);
      var out = [], seen = {};
      function walk(arr) {
        (arr || []).forEach(function (it) {
          var id = it && (it.rankid != null ? it.rankid : it.id);
          var name = stripTags(it && (it.rankname || it.name));
          if (id != null && name && !seen[id]) {
            seen[id] = 1;
            out.push({ id: String(id), name: name });
          }
          if (it && Array.isArray(it.children) && it.children.length) walk(it.children);
        });
      }
      walk(info);
      return out;
    });
  }

  var BOARD_DIR_LOADERS = { tx: loadTxBoards, wy: loadWyBoards, kg: loadKgBoards };

  function loadBoards(platform) {
    var fn = BOARD_DIR_LOADERS[platform];
    if (!fn) return Promise.resolve([]);
    return fn().then(function (list) {
      return Array.isArray(list) ? list : [];
    });
  }
  var BOARD_LOADERS = { tx: loadTxBoard, wy: loadWyBoard, kw: loadKwBoard, kg: loadKgBoard, mg: loadMgBoard, qs: qsLoadBoard };

  function loadBoard(platform, boardId, limit) {
    var fn = BOARD_LOADERS[platform];
    if (!fn) return Promise.reject(new Error('不支持的平台榜单：' + platform));
    return fn(boardId, limit || 50).then(function (tracks) {
      mark(platform, true, '', tracks.length);
      return { platform: platform, ok: true, tracks: tracks, error: '' };
    }, function (e) {
      mark(platform, false, (e && e.message) || e, 0);
      return { platform: platform, ok: false, tracks: [], error: (e && e.message) || String(e) };
    });
  }

  function wyComments(id, size) {
    var url = 'https://music.163.com/api/v1/resource/comments/R_SO_4_' + encodeURIComponent(id) +
      '?limit=' + (size || 30) + '&offset=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' },
      timeout: 15000
    }).then(function (j) {
      var list = (j.hotComments || []).concat(j.comments || []);
      var seen = {};
      return list.map(function (c) {
        return {
          user: (c.user && c.user.nickname) || '匿名',
          text: c.content || '',
          likes: c.likedCount || 0,
          time: c.time || 0
        };
      }).filter(function (c) {
        if (!c.text) return false;
        var k = c.user + '|' + c.text.slice(0, 60);
        if (seen[k]) return false;      
        seen[k] = 1;
        return true;
      });
    });
  }

  function titleNorm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[（(\[【][^）)\]】]*[）)\]】]/g, '')
      .replace(/[\s·・.\-_'’"“”,，、;；\/&＋+!！?？]/g, '');
  }

  function searchCandidates(platform, track, size) {
    var q = [track.title, track.artist].filter(Boolean).join(' ');
    if (!q) return Promise.resolve([]);
    return searchOne(platform, q, 1, size || 10).then(function (g) {
      if (!g.ok || !g.tracks.length) return [];
      var want = titleNorm(track.title);
      if (!want) return [];
      var artists = String(track.artist || '').toLowerCase()
        .split(/[、,，;；\/&＋+~]|\s+(?:feat\.?|ft\.?|vs\.?|with)\s+/i)
        .map(function (s) { return s.trim(); })
        .filter(Boolean);
      var scored = [];
      g.tracks.forEach(function (t) {
        var tn = titleNorm(t.title);
        if (!tn) return;
        var titleHit = tn === want ? 3 : (tn.indexOf(want) >= 0 ? 2 : (want.indexOf(tn) >= 0 ? 1 : 0));
        if (!titleHit) return;                       
        var ta = String(t.artist || '').toLowerCase();
        var artistHit = 0;
        artists.forEach(function (a) { if (a && ta.indexOf(a) >= 0) artistHit = 2; });
        var pop = Number((t.raw && (t.raw.pop != null ? t.raw.pop : t.raw.popularity)) || 0);
        scored.push({ t: t, score: titleHit + artistHit, pop: pop });
      });
      scored.sort(function (x, y) {
        if (y.score !== x.score) return y.score - x.score;
        return y.pop - x.pop;                        
      });
      return scored.map(function (s) { return s.t; });
    }, function () { return []; });
  }

  function wyPic600(u) {
    var s = String(u == null ? '' : u).trim();
    if (!s) return '';
    s = s.replace(/^http:\/\//i, 'https://');
    s = s.replace(/([?&])param=[^&]*/gi, '$1').replace(/[?&]$/, '');
    return s + (s.indexOf('?') >= 0 ? '&' : '?') + 'param=600y600';
  }

  function wyCover(track) {
    if (!track) return Promise.resolve('');
    var own = String(track.pic || '').trim();
    if (track.source === 'wy' && own) return Promise.resolve(wyPic600(own));
    if (track.source === 'qs') {
      if (own) return Promise.resolve(coverUrl(own));
      var qid = track.id || track.songmid || track.songId;
      if (!qid) return Promise.resolve('');
      return qsInvoke('pic', { id: qid }).then(function (u) {
        return coverUrl(u || '');
      }, function () { return own; });
    }
    var want = titleNorm(track.title);
    return searchCandidates('wy', track, 6).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var t = list[i];
        var p = String(t.pic || '').trim();
        if (!p) continue;
        
        var tn = titleNorm(t.title);
        if (want && tn && tn !== want && tn.indexOf(want) < 0 && want.indexOf(tn) < 0) continue;
        return wyPic600(p);
      }
      return own;
    }, function () {
      return own;
    });
  }

  function searchBest(platform, track) {
    return searchCandidates(platform, track, 10).then(function (list) {
      return list.length ? list[0] : null;
    });
  }

  function getComments(track) {
    if (!track) return Promise.reject(new Error('没有正在播放的曲目'));
    function tryCands(list) {
      var i = 0;
      function next() {
        if (i >= list.length) throw new Error('网易云没有匹配到这首歌的评论');
        var hit = list[i++];
        if (!hit || !hit.id) return next();
        return wyComments(hit.id, 30).then(function (c) {
          return (c && c.length) ? c : next();
        }, function () { return next(); });
      }
      if (!list.length) throw new Error('网易云没有匹配到这首歌的评论');
      return next();
    }
    function others(cands) {
      return cands.filter(function (c) { return String(c.id) !== String(track.id); });
    }
    if (track.source === 'wy' && track.id) {
      return wyComments(track.id, 30).then(function (list) {
        if (list && list.length) return list;
        return searchCandidates('wy', track, 6).then(function (cands) {
          return tryCands(others(cands));
        });
      }, function () {
        return searchCandidates('wy', track, 6).then(function (cands) {
          return tryCands(others(cands));
        });
      });
    }
    return searchCandidates('wy', track, 6).then(tryCands);
  }

  function artistNameCandidates(name) {
    var out = [];
    function add(s) {
      s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
      if (s && out.indexOf(s) < 0) out.push(s);
    }
    add(name);
    add(String(name).replace(/[（(\[【][^）)\]】]*[）)\]】]/g, ''));
    String(name).split(/[、,，;；\/&＋+~]|\s+(?:feat\.?|ft\.?|vs\.?|with)\s+/i).forEach(add);
    
    String(name).split(/\s+/).forEach(function (tok) {
      if (tok.length >= 2) add(tok);
    });
    return out.slice(0, 6);
  }

  function normArtistName(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\s·・.\-_'’"“”()（）\[\]【】]/g, '');
  }

  function isWyDefaultArtistPic(url) {
    return /(?:6y-UleORITEDbvrOLV0Q8A==|5639395138885805\.jpg)/i.test(String(url || ''));
  }

  function artistInfo(name) {
    name = String(name || '').trim();
    if (!name) return Promise.reject(new Error('不知道歌手是谁'));
    var h = { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' };
    function tryGet(url) {
      return fetchJson({ url: url, headers: h, timeout: 15000 }).then(function (j) { return j; }, function () { return null; });
    }

    function searchArtist(q) {
      return tryGet('https://music.163.com/api/search/get?type=100&limit=10&s=' + encodeURIComponent(q))
        .then(function (j) {
          var arr = (j && pick(j, [['result', 'artists']], [])) || [];
          if (!Array.isArray(arr) || !arr.length) return null;
          var want = normArtistName(q);
          var hits = arr.filter(function (a) {
            if (!a || !a.id) return false;
            if (normArtistName(a.name) === want) return true;
            return Array.isArray(a.alias) && a.alias.some(function (x) {
              return normArtistName(x) === want;
            });
          });
          if (!hits.length) return arr[0];
          hits.sort(function (x, y) {
            return asInt(y.musicSize, 0) - asInt(x.musicSize, 0);
          });
          return hits[0];
        });
    }

    function findArtist() {
      var cands = artistNameCandidates(name);
      var i = 0;
      function next() {
        if (i >= cands.length) return Promise.resolve(null);
        var q = cands[i++];
        return searchArtist(q).then(function (a) { return a || next(); });
      }
      return next().then(function (a) {
        if (a && a.id) return a;
        return fetchJson({
          url: 'https://music.163.com/api/search/get',
          method: 'POST',
          headers: Object.assign({ 'Content-Type': 'application/x-www-form-urlencoded' }, h),
          body: 's=' + encodeURIComponent(name) + '&type=100&limit=10&offset=0',
          timeout: 15000
        }).then(function (j2) {
          var b = j2 && pick(j2, [['result', 'artists']], [])[0];
          return b && b.id ? b : null;
        }, function () { return null; });
      });
    }

    function hotsOf(d) {
      var list = (d && Array.isArray(d.hotSongs)) ? d.hotSongs : [];
      return list.map(wyNormalize).filter(Boolean);
    }

    function detail(id) {
      return tryGet('https://music.163.com/api/v1/artist/' + encodeURIComponent(id)).then(function (d) {
        var ar = d && d.artist;
        if (ar && (ar.briefDesc || ar.name)) return { artist: ar, hots: hotsOf(d) };
        return tryGet('https://music.163.com/api/artist/' + encodeURIComponent(id)).then(function (d2) {
          var ar2 = (d2 && d2.artist) || null;
          return ar2 ? { artist: ar2, hots: hotsOf(d2) } : null;
        });
      });
    }

    function intro(id) {
      return tryGet('https://music.163.com/api/artist/introduction?id=' + encodeURIComponent(id)).then(function (d) {
        var list = (d && d.introduction) || [];
        return list.map(function (it) {
          return { title: it.ti || '', text: it.txt || '' };
        }).filter(function (it) { return !!it.text; });
      });
    }

    return findArtist().then(function (a) {
      if (!a) throw new Error('没在网易云找到这位歌手');
      return Promise.all([detail(a.id), intro(a.id)]).then(function (res) {
        var d0 = res[0] || {};
        var ar = d0.artist || a;
        var pic = ar.picUrl || ar.img1v1Url || a.picUrl || a.img1v1Url || '';
        if (isWyDefaultArtistPic(pic)) pic = '';
        return {
          id: ar.id || a.id,
          name: ar.name || a.name || name,
          pic: pic,
          brief: ar.briefDesc || a.briefDesc || '',
          sections: res[1] || [],
          albums: ar.albumSize || a.albumSize || 0,
          songs: ar.musicSize || a.musicSize || 0,
          source: 'wy',
          
          tracks: d0.hots || [],
          hotComplete: (d0.hots || []).length >= 15
        };
      });
    });
  }

  function artistHotSongs(id, limit) {
    id = String(id || '').trim();
    if (!id) return Promise.reject(new Error('缺少歌手 ID'));
    var n = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    function cut(list) {
      return list.map(wyNormalize).filter(Boolean).slice(0, n);
    }
    var H = { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' };
    return fetchJson({
      url: 'https://music.163.com/api/v1/artist/' + encodeURIComponent(id),
      headers: H,
      timeout: 15000
    }).then(function (j) {
      var list = cut((j && Array.isArray(j.hotSongs)) ? j.hotSongs : []);
      if (list.length) return list;
      throw new Error('empty');
    }).catch(function () {
      return fetchJson({
        url: 'https://music.163.com/api/artist/top/song?id=' + encodeURIComponent(id),
        headers: H,
        timeout: 15000
      }).then(function (j2) {
        var list = cut((j2 && Array.isArray(j2.songs)) ? j2.songs : []);
        if (!list.length) throw new Error('网易云没有返回这位歌手的热门歌曲');
        return list;
      });
    });
  }

  var WY_H = { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2' };

  function normalizeLrc(text) {
    return String(text == null ? '' : text)
      .replace(/\r\n?/g, '\n')
      .replace(/^\uFEFF/, '')
      .replace(/[ \t]+$/gm, '')
      .replace(/^\s+|\s+$/g, '');
  }

  function maybeBase64(s) {
    s = String(s == null ? '' : s).trim();
    if (!s || /\[\d{1,2}:\d{2}/.test(s) || s.indexOf('\n') >= 0) return s;
    if (!/^[A-Za-z0-9+/=\s]{16,}$/.test(s)) return s;
    try {
      var t = NM.bytes.utf8Decode(NM.bytes.fromBase64(s.replace(/\s+/g, '')));
      if (t && /[A-Za-z\u4e00-\u9fa5]/.test(t)) return t;
    } catch (e) {}
    return s;
  }

  function lyricResult(lyric, translation, source) {
    return {
      lyric: normalizeLrc(lyric),
      translation: normalizeLrc(translation),
      source: source
    };
  }

  function wyLyric(track) {
    var id = track.id || track.songmid;
    if (!id) return Promise.reject(new Error('网易云歌词缺少歌曲 ID'));
    var url = 'https://music.163.com/api/song/lyric?os=pc&id=' + encodeURIComponent(id) + '&lv=-1&kv=-1&tv=-1';
    return fetchJson({ url: url, headers: WY_H, timeout: 15000 }).then(function (j) {
      var lrc = pick(j, [['lrc', 'lyric']], '');
      var tr = pick(j, [['tlyric', 'lyric']], '');
      if (!lrc && !tr) throw new Error('网易云没有这首歌的歌词');
      return lyricResult(lrc, tr, 'wy');
    });
  }

  function wyWordLyric(track, opts) {
    var id = track && (track.id || track.songmid);
    if (!id) return Promise.resolve('');
    var merge = !opts || opts.mergeTranslation !== false;
    function decodeYrc(j) {
      if (!j) return '';
      var y = pick(j, [['yrc', 'lyric']], '');
      if (!y) return '';
      var info = NM.lyricCodec ? NM.lyricCodec.decodeInfo('yrc', j, { mergeTranslation: merge }) : { text: '' };
      return info.text || '';
    }
    var v1 = 'https://music.163.com/api/song/lyric/v1?id=' + encodeURIComponent(id) +
             '&cp=false&lv=-1&kv=-1&tv=-1&rv=-1&yv=-1&ytv=-1&yrv=-1';
    var old = 'https://music.163.com/api/song/lyric?os=pc&id=' + encodeURIComponent(id) +
              '&lv=-1&kv=-1&tv=-1&yv=-1';
    return fetchJson({ url: v1, headers: WY_H, timeout: 15000 }).then(function (j) {
      var y = decodeYrc(j);
      if (y) return y;
      return fetchJson({ url: old, headers: WY_H, timeout: 15000 })
        .then(function (j2) { return decodeYrc(j2); }, function () { return ''; });
    }, function () {
      return fetchJson({ url: old, headers: WY_H, timeout: 15000 })
        .then(function (j2) { return decodeYrc(j2); }, function () { return ''; });
    });
  }

  function wyAlbumArtist(id) {
    if (!id) return Promise.resolve('');
    return fetchJson({
      url: 'https://music.163.com/api/v1/album/' + encodeURIComponent(id),
      headers: WY_H,
      timeout: 15000
    }).then(function (j) {
      var al = (j && j.album) || {};
      var a = al.artist || {};
      var n = String(a.name || '').trim();
      if (!n) {
        var list = al.artists || [];
        if (list.length) n = String((list[0] && list[0].name) || '').trim();
      }
      return n;
    }, function () { return ''; });
  }

  function txLyric(track) {    var mid = track.songmid || track.mediaMid || track.id;
    if (!mid) return Promise.reject(new Error('QQ 歌词缺少 songmid'));
    var url = 'https://c.y.qq.com/lyric/fcgi-bin/fcg_query_lyric_new.fcg?songmid=' +
      encodeURIComponent(mid) + '&format=json&nobase64=1&g_tk=5381';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 15000
    }).then(function (j) {
      var lrc = NM.text.decodeEntities(maybeBase64(j.lyric || j.lyric_txt || ''));
      var tr = NM.text.decodeEntities(maybeBase64(j.trans || j.translrc || ''));
      if (!lrc && !tr) throw new Error('QQ 音乐没有这首歌的歌词');
      return lyricResult(lrc, tr, 'tx');
    });
  }

  function lrcTime(sec) {
    sec = Math.max(0, Number(sec) || 0);
    var m = Math.floor(sec / 60);
    var s = sec - m * 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s.toFixed(2);
  }

  function kwLyric(track) {
    var rid = track.rid || track.id;
    if (!rid) return Promise.reject(new Error('酷我歌词缺少 rid'));
    var url = 'https://m.kuwo.cn/newh5/singles/songinfoandlrc?musicId=' + encodeURIComponent(rid) + '&httpsStatus=1';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://m.kuwo.cn/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['data', 'lrclist']], []);
      if (!Array.isArray(list) || !list.length) throw new Error('酷我没有这首歌的歌词');
      var lines = list.map(function (it) {
        var t = parseFloat(it.time || it.timeSec || 0);
        return '[' + lrcTime(t) + ']' + String(it.lineLyric || it.line || '');
      }).filter(function (s) { return s.length > 10; });
      if (!lines.length) throw new Error('酷我歌词为空');
      return lyricResult(lines.join('\n'), '', 'kw');
    });
  }

  function kgLyricRaw(track, fmt) {
    var hash = track.hash || (track.types && track.types['128k'] && track.types['128k'].hash);
    if (!hash) return Promise.reject(new Error('酷狗歌词缺少 hash'));
    var h = { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' };
    var qs = 'ver=1&man=yes&client=mobi&keyword=&duration=' + encodeURIComponent(track.duration || '') +
      '&hash=' + encodeURIComponent(hash);
    return fetchJson({ url: 'https://krcs.kugou.com/search?' + qs, headers: h, timeout: 15000 })
      .then(function (j) {
        var list = j.candidates || [];
        var c = list[0];
        if (!c || !c.id) throw new Error('酷狗没有这首歌的歌词');
        var url = 'https://lyrics.kugou.com/download?ver=1&client=pc&id=' + encodeURIComponent(c.id) +
          '&accesskey=' + encodeURIComponent(c.accesskey || '') + '&fmt=' + fmt + '&charset=utf8';
        return fetchJson({ url: url, headers: h, timeout: 15000 });
      })
      .then(function (d) {
        return d && d.content != null ? String(d.content) : '';
      });
  }

  function kgLyric(track) {
    return kgLyricRaw(track, 'lrc').then(function (content) {
      var text = maybeBase64(content);
      if (!text) throw new Error('酷狗歌词为空');
      return lyricResult(text, '', 'kg');
    });
  }

  function kgWordLyric(track, opts) {
    return kgLyricRaw(track, 'krc').then(function (content) {
      if (!content) return '';
      var merge = !opts || opts.mergeTranslation !== false;
      var info = NM.lyricCodec ? NM.lyricCodec.decodeInfo('krc', content, { mergeTranslation: merge }) : { text: '' };
      return info && info.word ? info.text : '';
    }, function () { return ''; });
  }

  function mgLyric(track) {
    var cid = track.songmid || track.copyrightId || track.id;
    if (!cid) return Promise.reject(new Error('咪咕歌词缺少 copyrightId'));
    var url = 'https://music.migu.cn/v3/api/music/audioPlayer/getLyric?copyrightId=' + encodeURIComponent(cid);
    return fetchJson({
      url: url,
      headers: { 'User-Agent': MIGU_UA, 'Referer': 'https://music.migu.cn/' },
      timeout: 15000
    }).then(function (j) {
      var text = maybeBase64(j.lyric || j.lrc || '');
      if (!text) throw new Error('咪咕没有这首歌的歌词');
      return lyricResult(text, '', 'mg');
    });
  }

  function qsLyric(track) {
    var id = track && (track.id || track.songmid || track.songId);
    if (!id) return Promise.reject(new Error('汽水歌词缺少歌曲 ID'));
    return qsInvoke('lyric', { musicInfo: { id: id, songmid: id, songId: id } }).then(function (res) {
      var lrc = res && (res.lyric || res.lrc) || '';
      var tr = res && (res.tlyric || res.translation) || '';
      if (!String(lrc).trim() && !String(tr).trim()) throw new Error('汽水没有这首歌的歌词');
      return lyricResult(lrc, tr, 'qs');
    });
  }

  function qsMsTime(ms) {
    ms = Math.max(0, Math.round(Number(ms) || 0));
    var cs = Math.floor(ms / 10) % 100;
    var totalSec = Math.floor(ms / 1000);
    var mm = Math.floor(totalSec / 60), ss = totalSec % 60;
    return (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss + '.' + (cs < 10 ? '0' : '') + cs;
  }

  function qsSodaWordLrc(raw) {
    var lines = String(raw == null ? '' : raw).replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].replace(/^\uFEFF/, '').trim();
      if (!line) continue;
      var lm = /^\[(\d+),(\d+)\]([\s\S]*)$/.exec(line);
      if (!lm) {
        if (/^\[\d{1,3}:\d{1,2}/.test(line) && /<\d{1,3}:\d{1,2}/.test(line)) out.push(line);
        continue;
      }
      var start = parseInt(lm[1], 10) || 0;
      var rest = lm[3] || '';
      var built = '[' + qsMsTime(start) + ']';
      var hasWord = false;
      var re = /<(\d+),(\d+)(?:,(-?\d+))?>([^<]*)/g, wm;
      while ((wm = re.exec(rest))) {
        var txt = String(wm[4] || '');
        if (!txt) continue;
        hasWord = true;
        built += '<' + qsMsTime(start + (parseInt(wm[1], 10) || 0)) + '>' + txt;
      }
      if (!hasWord) {
        var plain = rest.replace(/<[^>]+>/g, '').trim();
        if (!plain) continue;
        built += plain;
      }
      out.push(built);
    }
    return out.join('\n');
  }

  function qsWordLyric(track) {
    var id = track && (track.id || track.songmid || track.songId);
    if (!id) return Promise.resolve('');
    return qsInvoke('lyric', { musicInfo: { id: id, songmid: id, songId: id } }).then(function (res) {
      return qsSodaWordLrc(res && (res.wordRaw || res.raw) || '');
    }, function () { return ''; });
  }

  function b64Name(s) {
    s = String(s == null ? '' : s);
    try {
      if (NM.bytes && NM.bytes.toBase64 && NM.bytes.utf8Encode) return NM.bytes.toBase64(NM.bytes.utf8Encode(s));
    } catch (e) {}
    try { return btoa(unescape(encodeURIComponent(s))); } catch (e2) { return ''; }
  }

  function txWordLyric(track, opts) {
    var rawId = track && (track.songId || track.id || '');
    var sid = /^\d+$/.test(String(rawId)) ? Number(rawId) : 0;
    if (!sid) return Promise.resolve('');
    var merge = !opts || opts.mergeTranslation !== false;
    var post = {
      comm: {
        _channelid: '0', _os_version: '6.2.9200-2', authst: '', ct: '19', cv: '1873', patch: '118',
        psrf_access_token_expiresAt: 0, psrf_qqaccess_token: '', psrf_qqopenid: '', psrf_qqunionid: '',
        tmeAppID: 'qqmusic', tmeLoginType: 2, uin: '0', wid: '0'
      },
      'music.musichallSong.PlayLyricInfo.GetPlayLyricInfo': {
        method: 'GetPlayLyricInfo',
        module: 'music.musichallSong.PlayLyricInfo',
        param: {
          albumName: b64Name(track.album || ''),
          crypt: 1, ct: 19, cv: 1873,
          interval: Number(track.duration) || 0,
          lrc_t: 0, qrc: 1, qrc_t: 0, roma: 1, roma_t: 0,
          singerName: b64Name(track.artist || ''),
          songID: sid,
          songName: b64Name(track.title || ''),
          trans: 1, trans_t: 0, type: -1
        }
      }
    };
    var url = 'https://u.y.qq.com/cgi-bin/musicu.fcg?pcachetime=' + Date.now();
    return fetchJson({
      url: url, method: 'POST',
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/', 'Host': 'u.y.qq.com' },
      body: JSON.stringify(post), timeout: 15000
    }).then(function (j) {
      var root = j && j['music.musichallSong.PlayLyricInfo.GetPlayLyricInfo'];
      var data = root && root.data;
      if (!data) return '';
      var info = NM.lyricCodec ? NM.lyricCodec.decodeInfo('qrcjson', data, { mergeTranslation: merge }) : { text: '' };
      return info && info.word ? info.text : '';
    }, function () { return ''; });
  }

  var LYRIC_FNS = { wy: wyLyric, tx: txLyric, kw: kwLyric, kg: kgLyric, mg: mgLyric, qs: qsLyric };
  var WORD_FNS = { wy: wyWordLyric, tx: txWordLyric, kg: kgWordLyric, qs: qsWordLyric };

  function mergeLyricResult(res, merge) {
    res = res || {};
    var lyric = normalizeLrc(res.lyric || '');
    var tr = normalizeLrc(res.translation || '');
    if (merge && lyric && tr && NM.lyricCodec) lyric = NM.lyricCodec.mergeTranslation(lyric, tr);
    return { lyric: lyric, translation: tr, source: res.source || '', word: !!res.word };
  }

  function lineOfPlatform(platform, track) {
    var fn = LYRIC_FNS[platform];
    if (!fn) return Promise.reject(new Error('不支持的平台：' + platform));
    return fn(track).then(function (r) {
      r = r || {};
      return { lyric: r.lyric || '', translation: r.translation || '', source: platform, word: false };
    });
  }

  function wordOfPlatform(platform, track, opts) {
    var fn = WORD_FNS[platform];
    if (!fn) return Promise.resolve('');
    return fn(track, opts).then(function (txt) { return String(txt || ''); }, function () { return ''; });
  }

  function tryPlatformTrack(platform, track, opts) {
    opts = opts || {};
    var merge = opts.mergeTranslation !== false;
    var wordFirst = opts.wordFirst !== false;
    var wordP = wordFirst ? wordOfPlatform(platform, track, opts) : Promise.resolve('');
    return wordP.then(function (wordText) {
      if (wordText) return mergeLyricResult({ lyric: wordText, translation: '', source: platform, word: true }, merge);
      return lineOfPlatform(platform, track).then(function (r) {
        return mergeLyricResult(r, merge);
      });
    });
  }

  function lyricOnPlatform(platform, track, opts) {
    opts = opts || {};
    var candidates = [];
    if (track && track.source === platform) candidates.push(Promise.resolve(track));
    candidates.push(searchBest(platform, track));
    var idx = 0;
    function next() {
      if (idx >= candidates.length) return Promise.reject(new Error('没有找到歌词'));
      var cp = candidates[idx++];
      return cp.then(function (t) {
        if (!t) return next();
        return tryPlatformTrack(platform, t, opts).then(function (r) {
          if (r && r.lyric) return r;
          return next();
        }, function () { return next(); });
      }, function () { return next(); });
    }
    return next();
  }

  function ownLyric(track, opts) {
    opts = opts || {};
    var platform = track && track.source;
    if (!platform || !LYRIC_FNS[platform]) return Promise.reject(new Error('不支持的平台：' + (platform || '')));
    return tryPlatformTrack(platform, track, opts).then(function (r) {
      if (r && r.lyric) return r;
      throw new Error('没有找到歌词');
    });
  }

  function getLyric(track, opts) {
    if (!track) return Promise.reject(new Error('没有曲目'));
    opts = opts || {};
    var plat = String(opts.platform || '').trim();
    if (plat && LYRIC_FNS[plat]) {
      return lyricOnPlatform(plat, track, opts).then(function (r) {
        if (r && r.lyric) return r;
        return ownLyric(track, opts);
      }, function () {
        return ownLyric(track, opts);
      });
    }
    return ownLyric(track, opts);
  }

  function wordLyric(track, opts) {
    opts = opts || {};
    var o = { wordFirst: true, mergeTranslation: opts.mergeTranslation !== false, platform: opts.platform || '' };
    return getLyric(track, o).then(function (r) { return (r && r.lyric) || ''; }, function () { return ''; });
  }

  function playlistPlatform(platform) {
    return (COLLECTION_ADAPTERS[platform] && COLLECTION_ADAPTERS[platform].playlist) ? platform : 'wy';
  }

  function searchPlaylists(platform, keyword, page, size) {
    var p = playlistPlatform(platform);
    return searchCollections([p], keyword, 'playlist', page, size).then(function (groups) {
      var g = groups[0] || { items: [], ok: false, error: '没有结果' };
      var items = (g.items || []).map(function (it) {
        it.platform = p;
        return it;
      });
      return { platform: p, ok: !!g.ok, items: items, error: g.error || '' };
    });
  }

  function playlistTracks(item) {
    if (!item) return Promise.reject(new Error('没有选中歌单'));
    return collectionTracks(item.platform || playlistPlatform(item.source), 'playlist', item.id);
  }

  function wyArtistSearch(keyword, size) {
    keyword = String(keyword || '').trim();
    if (!keyword) return Promise.resolve([]);
    var url = 'https://music.163.com/api/search/get/web?csrf_token=&s=' + encodeURIComponent(keyword) +
      '&type=100&offset=0&total=true&limit=' + (size || 30);
    return fetchJson({ url: url, headers: WY_H, timeout: 15000 }).then(function (j) {
      var list = pick(j, [['result', 'artists']], []);
      return (list || []).map(function (a) {
        return {
          uid: 'wy:artist:' + a.id,
          kind: 'artist',
          source: 'wy',
          platform: 'wy',
          id: String(a.id),
          name: stripTags(a.name),
          artist: stripTags(a.alias && a.alias.length ? a.alias[0] : ''),
          pic: coverUrl(a.picUrl || a.img1v1Url || ''),
          count: asInt(a.musicSize, 0),
          desc: stripTags(a.briefDesc || ''),
          raw: a
        };
      }).filter(function (x) { return !!x.id && !!x.name; });
    });
  }

  function wyArtistSongs(id) {
    var url = 'https://music.163.com/api/v1/artist/songs?id=' + encodeURIComponent(id) +
      '&limit=100&offset=0';
    return fetchJson({ url: url, headers: WY_H, timeout: 15000 }).then(function (j) {
      var list = j.songs || [];
      if (!Array.isArray(list) || !list.length) throw new Error('网易云歌手歌曲为空');
      return {
        name: stripTags((j.artist && j.artist.name) || ''),
        pic: '',
        tracks: list.map(wyNormalize).filter(Boolean)
      };
    }).catch(function () {
      return fetchJson({
        url: 'https://music.163.com/api/artist/top/song?id=' + encodeURIComponent(id),
        headers: WY_H,
        timeout: 15000
      }).then(function (j2) {
        var list2 = j2.songs || [];
        if (!list2.length) throw new Error('没取到这位歌手的歌曲');
        return { name: '', pic: '', tracks: list2.map(wyNormalize).filter(Boolean) };
      });
    });
  }

  function recLimit(limit) {
    return Math.min(100, Math.max(5, parseInt(limit, 10) || 30));
  }

  function recItem(o) {
    return {
      uid: o.uid,
      kind: o.kind,
      source: 'wy',
      platform: 'wy',
      id: String(o.id),
      name: stripTags(o.name || ''),
      artist: stripTags(o.artist || ''),
      pic: coverUrl(o.pic || ''),
      count: asInt(o.count, 0),
      desc: stripTags(o.desc || ''),
      raw: o.raw || null
    };
  }

  function wyTopPlaylists(limit) {
    var n = recLimit(limit);
    return fetchJson({
      url: 'https://music.163.com/api/personalized/playlist?limit=' + n,
      headers: WY_H,
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['result']], []);
      var items = (Array.isArray(list) ? list : []).map(function (p) {
        var id = p && (p.id || p.resourceId);
        if (!id) return null;
        return recItem({
          uid: 'wy:playlist:' + id,
          kind: 'playlist',
          id: id,
          name: p.name,
          artist: p.copywriter || '',
          pic: p.picUrl || '',
          count: p.trackCount,
          desc: p.copywriter || '',
          raw: p
        });
      }).filter(function (x) { return !!x && !!x.name; });
      return items;
    }).then(function (items) {
      if (items.length) return items;
      return searchPlaylists('wy', '热门', 1, n).then(function (r) {
        if (r && (r.items || []).length) return r.items;
        throw new Error('网易云推荐歌单为空');
      });
    });
  }

  function wyTopArtists(limit) {
    var n = recLimit(limit);
    function fetchList(type, area) {
      return fetchJson({
        url: 'https://music.163.com/api/artist/list?type=' + type + '&area=' + area + '&limit=' + n,
        headers: WY_H,
        timeout: 15000
      }).then(function (j) {
        return (pick(j, [['artists']], []) || []).map(function (a) {
          if (!a || !a.id) return null;
          return recItem({
            uid: 'wy:artist:' + a.id,
            kind: 'artist',
            id: a.id,
            name: a.name,
            artist: (a.alias && a.alias.length) ? a.alias[0] : '',
            pic: a.picUrl || a.img1v1Url || '',
            count: a.musicSize,
            desc: a.briefDesc || '',
            raw: a
          });
        }).filter(function (x) { return !!x && !!x.name; });
      });
    }
    return fetchList(-1, -1).then(function (list) {
      if (list.length) return list;
      return fetchList(1, 7).then(function (list2) {
        if (list2.length) return list2;
        throw new Error('网易云推荐歌手为空');
      });
    });
  }

  function recLimit2(limit) {
    return Math.min(60, Math.max(5, parseInt(limit, 10) || 30));
  }

  function recMake(platform, kind, o) {
    return {
      uid: platform + ':' + kind + ':' + o.id,
      kind: kind,
      source: platform,
      platform: platform,
      id: String(o.id),
      name: stripTags(o.name || ''),
      artist: stripTags(o.artist || ''),
      pic: coverUrl(o.pic || ''),
      count: asInt(o.count, 0),
      desc: stripTags(o.desc || ''),
      raw: o.raw || null
    };
  }

  function recName(p) { return (META[p] && META[p].name) || String(p || ''); }

  function txTopPlaylists(limit) {
    var n = recLimit2(limit);
    return txPlaylistSearch('热门', 1, n).catch(function () {
      return txPlaylistSearch('热歌', 1, n);        
    }).then(function (items) {
      return (items || []).map(function (it) {
        return recMake('tx', 'playlist', {
          id: it.id, name: it.name, artist: it.artist, pic: it.pic,
          count: it.count, desc: '', raw: it.raw
        });
      });
    });
  }

  function kwTopPlaylists(limit) {
    var qs = 'all=' + encodeURIComponent('热门') + '&ft=playlist&pn=0&rn=' + recLimit2(limit)
      + '&rformat=json&encoding=utf8';
    return fetchJson({
      url: 'https://search.kuwo.cn/r.s?' + qs,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kuwo.cn/' },
      timeout: 12000
    }).then(function (j) {
      var list = pick(j, [['abslist']], []);
      return (list || []).map(function (it) {
        var id = it.playlistid || it.DC_TARGETID;
        if (!id) return null;
        return recMake('kw', 'playlist', {
          id: id,
          name: it.name,
          artist: NM.text.decodeEntities(it.nickname || ''),
          pic: it.hts_pic || it.pic,
          count: it.songnum,
          desc: NM.text.decodeEntities(it.intro || ''),
          raw: it
        });
      }).filter(Boolean);
    });
  }

  function kgTopPlaylists(limit) {
    var url = 'http://mobilecdn.kugou.com/api/v3/search/special?keyword=' + encodeURIComponent('热门')
      + '&page=1&pagesize=' + recLimit2(limit);
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 12000
    }).then(function (j) {
      var list = pick(j, [['data', 'info']], []);
      return (list || []).map(function (it) {
        if (!it.specialid) return null;
        return recMake('kg', 'playlist', {
          id: it.specialid,
          name: it.specialname,
          artist: it.nickname,
          pic: String(it.imgurl || '').replace('{size}', '240'),
          count: it.songcount,
          desc: it.intro,
          raw: it
        });
      }).filter(Boolean);
    });
  }

  function mgTopPlaylists(limit) {
    var url = 'https://app.c.nf.migu.cn/MIGUM2.0/v1.0/content/search_all.do?text=' + encodeURIComponent('热门')
      + '&pageNo=1&pageSize=' + recLimit2(limit)
      + '&searchSwitch=' + encodeURIComponent('{"songList":1}') + '&isCorrect=1&companyId=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': MIGU_UA, 'Referer': 'https://app.c.nf.migu.cn/' },
      timeout: 12000
    }).then(function (j) {
      var list = pick(j, [['songListResultData', 'result']], []);
      return (list || []).map(function (it) {
        if (!it.id) return null;
        return recMake('mg', 'playlist', {
          id: it.id,
          name: it.name,
          artist: it.userName || '',
          pic: it.musicListPicUrl || it.picUrl || '',
          count: it.musicNum,
          desc: (it.ts || []).join(' / '),
          raw: it
        });
      }).filter(Boolean);
    });
  }

  function txTopArtists(limit) {
    var url = 'https://c.y.qq.com/v8/fcg-bin/v8.fcg?channel=singer&page=list&key=all_all_all'
      + '&pagesize=' + recLimit2(limit) + '&pagenum=1&format=json';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['data', 'list']], []);
      return (list || []).map(function (it) {
        var mid = it.Fsinger_mid || it.Fsinger_id;
        if (!mid) return null;
        return recMake('tx', 'artist', {
          id: mid,
          name: it.Fsinger_name,
          artist: it.Fother_name,
          pic: it.Fsinger_mid ? ('https://y.gtimg.cn/music/photo_new/T001R300x300M000' + it.Fsinger_mid + '.jpg') : '',
          count: 0,
          raw: it
        });
      }).filter(Boolean).slice(0, recLimit2(limit));
    });
  }

  var ARTIST_BOARD = { kw: '16', kg: '8888', mg: '27186466' };

  function artistsFromBoard(p, limit) {
    var bid = ARTIST_BOARD[p];
    if (!bid) return Promise.resolve([]);
    return loadBoard(p, bid, 100).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || '榜单加载失败');
      var seen = {}, out = [];
      (res.tracks || []).forEach(function (t) {
        var name = String(t.artist || '').split(' / ')[0].trim();
        if (!name || seen[name]) return;
        seen[name] = 1;
        out.push(recMake(p, 'artist', { id: name, name: name, artist: '', pic: '', count: 0, raw: null }));
      });
      return out.slice(0, recLimit2(limit));
    });
  }

  function topPlaylistsOf(platform, limit) {
    var p = String(platform || 'wy');
    if (p === 'tx') return txTopPlaylists(limit);
    if (p === 'kw') return kwTopPlaylists(limit);
    if (p === 'kg') return kgTopPlaylists(limit);
    if (p === 'mg') return mgTopPlaylists(limit);
    if (p === 'qs') return qsTopPlaylists(limit);
    return wyTopPlaylists(limit);
  }

  function topArtistsOf(platform, limit) {
    var p = String(platform || 'wy');
    if (p === 'tx') return txTopArtists(limit);
    if (p === 'wy') return wyTopArtists(limit);
    if (p === 'qs') return qsTopArtists(limit);
    return artistsFromBoard(p, limit);
  }

  function songsByArtistName(platform, name, limit) {
    name = String(name || '').trim();
    if (!name) return Promise.reject(new Error('缺少歌手名'));
    if (platform === 'qs') return qsArtistSongs({ name: name });
    return search([platform], name, 1, limit || 50).then(function (res) {
      var r = (res || [])[0] || {};
      if (!r.ok) throw new Error(r.error || '搜索失败');
      return { name: name, pic: '', tracks: r.tracks || [] };
    });
  }

  function artistSongsAny(item) {
    if (typeof item === 'string' || typeof item === 'number') return wyArtistSongs(item);
    var it = item || {};
    var p = String(it.platform || it.source || 'wy');
    if (p === 'qs' && (it.id || it.name)) return qsArtistSongs(it);
    if (p === 'wy' && it.id) return wyArtistSongs(it.id);
    return songsByArtistName(p, it.name, 60);
  }

  function searchArtistsByPlatform(keyword, size, platform) {
    if (String(platform || '') === 'qs') return qsArtistSearch(keyword, size);
    return wyArtistSearch(keyword, size);
  }

  function kgSongOf(it) {
    if (!it) return null;
    var t = it.filename || it.songname || '';
    var singer = it.singername || '';
    if (!singer && t.indexOf(' - ') > 0) {
      singer = t.slice(0, t.indexOf(' - '));
      t = t.slice(t.indexOf(' - ') + 3);
    }
    return kgNormalize({
      FileHash: it.hash,
      SongName: t,
      SingerName: singer,
      AlbumName: it.album_name || it.albumname || '',
      AlbumID: it.album_id,
      Duration: it.duration,
      Image: it.imgurl || ''
    });
  }

  function kgPlaylistTracks(id) {
    var url = 'http://mobilecdn.kugou.com/api/v3/special/song?specialid=' + encodeURIComponent(id)
      + '&page=1&pagesize=100';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' },
      timeout: 15000
    }).then(function (j) {
      var list = pick(j, [['data', 'info']], []);
      if (!Array.isArray(list) || !list.length) throw new Error('酷狗歌单是空的');
      return { name: '', pic: '', tracks: list.map(kgSongOf).filter(Boolean) };
    });
  }

// ---------------- 账号收藏歌单（读取 / 增删回传） ----------------
  function favCookieOf(src) {
    try {
      if (typeof window !== 'undefined' && typeof window.lxCookieOf === 'function') return String(window.lxCookieOf(src) || '');
    } catch (e0) {}
    return '';
  }

  function cookieVal(cookie, name) {
    var parts = String(cookie || '').split(';');
    var target = String(name);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var cut = p.indexOf('=');
      if (cut <= 0) continue;
      var k = p.slice(0, cut).trim();
      if (k === target) return p.slice(cut + 1).trim();
    }
    return '';
  }

  function cookieValDec(cookie, name) {
    var v = cookieVal(cookie, name);
    if (!v) return '';
    v = v.replace(/^"|"$/g, '');
    try { return decodeURIComponent(v); } catch (e1) { return v; }
  }

  function favRaw(opt) {
    var headers = {};
    var hasCookie = false;
    var srcH = opt.headers || {};
    for (var hk0 in srcH) {
      if (Object.prototype.hasOwnProperty.call(srcH, hk0) && srcH[hk0] != null) {
        headers[hk0] = srcH[hk0];
        if (hk0.toLowerCase() === 'cookie') hasCookie = true;
      }
    }
    if (!hasCookie) headers = withCookieHeaders(opt.url, headers);
    var req = {
      url: opt.url,
      method: opt.method || 'GET',
      headers: headers,
      timeout: opt.timeout || 15000
    };
    if (opt.body != null) req.body = opt.body;
    return http.request(req).then(function (r) {
      if (!r) throw new Error('网络请求没有返回');
      var st = Number(r.status != null ? r.status : (r.statusCode || 0));
      if (st && (st < 200 || st >= 300)) throw new Error('HTTP ' + st);
      return r;
    });
  }

  function favBodyText(r) {
    if (!r) return '';
    if (r.body == null) return '';
    return typeof r.body === 'string' ? r.body : String(r.body);
  }

  function favJson(r) {
    var s = favBodyText(r);
    if (!s.trim()) throw new Error('接口返回空内容');
    try { return JSON.parse(s); } catch (e2) { throw new Error('接口返回不是 JSON'); }
  }

  function favLoginError(platform) {
    var nm = (META[platform] && META[platform].name) || platform;
    return new Error(nm + '未登录，请先到「设置 → 账号」登录该平台');
  }

  // ------- 网易云（eapi） -------
  function wyEapiEnc(api, payload) {
    var text = JSON.stringify(payload);
    var digest = NM.crypto.md5('nobody' + api + 'use' + text + 'md5forencrypt');
    var plain = api + '-36cd479b6b5-' + text + '-36cd479b6b5-' + digest;
    var buf = NM.crypto.aesEncrypt(plain, 'aes-128-ecb', 'e82ckenh8dichen8', '');
    return NM.bytes.toHex(buf).toUpperCase();
  }

  function wyEapi(api, params) {
    var ck = favCookieOf('wy');
    var musicU = cookieValDec(ck, 'MUSIC_U');
    if (!musicU) return Promise.reject(new Error('网易云未登录：缺少 MUSIC_U，请到「设置 → 账号」重新登录'));
    var header = {
      os: 'pc',
      appver: '3.1.17.204416',
      MUSIC_U: musicU,
      __csrf: cookieValDec(ck, '__csrf'),
      requestId: String(Date.now()) + '_' + String(Math.floor(Math.random() * 1000))
    };
    var payload = {};
    if (params) {
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) payload[k] = params[k];
      }
    }
    payload.header = header;
    payload.e_r = false;
    var enc = wyEapiEnc(api, payload);
    var hostApi = String(api).replace(/^\/api\//, '/eapi/');
    var ckHeader = [];
    for (var hk in header) {
      if (Object.prototype.hasOwnProperty.call(header, hk)) ckHeader.push(hk + '=' + encodeURIComponent(header[hk]));
    }
    return favRaw({
      url: 'https://interfacepc.music.163.com' + hostApi,
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://music.163.com/',
        'Origin': 'https://music.163.com',
        'Content-Type': 'application/x-www-form-urlencoded',
        'Cookie': ckHeader.join('; ')
      },
      body: 'params=' + encodeURIComponent(enc),
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      if (j && Number(j.code) === 301) throw new Error('网易云登录已失效，请到「设置 → 账号」重新登录');
      if (!j || Number(j.code) !== 200) {
        throw new Error('网易云接口失败（' + ((j && (j.message || j.msg || j.code)) || '无返回') + '）');
      }
      return j;
    });
  }

  function wyAccountUid(acc) {
    var uid = (acc && acc.account && acc.account.id) || (acc && acc.profile && acc.profile.userId) || 0;
    return String(uid || '');
  }

  function wyUserPlaylists() {
    return wyEapi('/api/nuser/account/get', {}).then(function (acc) {
      var uid = wyAccountUid(acc);
      if (!uid || uid === '0') throw new Error('网易云登录已失效，请到「设置 → 账号」重新登录');
      return wyEapi('/api/user/playlist', { uid: uid, limit: 1000, offset: 0 }).then(function (j) {
        var list = Array.isArray(j.playlist) ? j.playlist : [];
        var out = [];
        list.forEach(function (p) {
          if (!p || p.id == null) return;
          var own = String(p.creator && p.creator.userId) === uid;
          var editable = own && Number(p.specialType || 0) === 0;
          out.push({
            platform: 'wy',
            id: String(p.id),
            name: stripTags(p.name || '未命名歌单'),
            artist: stripTags((p.creator && p.creator.nickname) || ''),
            count: asInt(p.trackCount, 0),
            pic: coverUrl(p.coverImgUrl || ''),
            editable: editable,
            readonlyReason: editable ? '' : (own ? '网易云「我喜欢的音乐」等特殊歌单暂不支持回传' : '收藏/订阅的他人歌单只读'),
            kind: 'own',
            raw: p
          });
        });
        return out;
      });
    });
  }

  function wyUserPlaylistTracks(id) {
    return wyEapi('/api/v3/playlist/detail', { id: String(id), n: 100000, s: 8 }).then(function (j) {
      var pl = j && j.playlist;
      if (!pl) throw new Error('网易云歌单不存在或无权访问');
      var arr = Array.isArray(pl.tracks) ? pl.tracks : [];
      return {
        name: stripTags(pl.name || ''),
        pic: coverUrl(pl.coverImgUrl || ''),
        tracks: arr.map(function (it) { return wyNormalize(it); }).filter(Boolean)
      };
    });
  }

  function wyNowUid() {
    return wyEapi('/api/nuser/account/get', {}).then(function (acc) {
      var uid = wyAccountUid(acc);
      if (!uid || uid === '0') throw new Error('网易云登录已失效，请到「设置 → 账号」重新登录');
      return uid;
    });
  }

  function wyEditTracks(id, op, tracks) {
    var ids = [];
    (tracks || []).forEach(function (t) {
      var rawId = t && (t.id != null ? t.id : (t.raw && (t.raw.id != null ? t.raw.id : t.raw.songid)));
      var s = String(rawId == null ? '' : rawId).replace(/[^\d]/g, '');
      if (s) ids.push(s);
    });
    if (!ids.length) return Promise.reject(new Error('曲目缺少网易云 songId，无法回传'));
    return wyNowUid().then(function (uid) {
      return wyEapi('/api/v3/playlist/detail', { id: String(id), n: 1, s: 0 }).then(function (j) {
        var pl = j && j.playlist;
        if (!pl) throw new Error('网易云歌单不存在或无权访问');
        if (String(pl.creator && pl.creator.userId) !== uid) throw new Error('该歌单非当前网易云账号创建，不能回传');
        if (Number(pl.specialType || 0) !== 0) throw new Error('网易云「我喜欢的音乐」等特殊歌单暂不支持曲目回传');
        function batch(i) {
          if (i >= ids.length) return Promise.resolve();
          var part = ids.slice(i, i + 100);
          return wyEapi('/api/playlist/manipulate/tracks', {
            op: op === 'add' ? 'add' : 'del',
            pid: String(id),
            trackIds: JSON.stringify(part),
            imme: 'true'
          }).then(function () { return batch(i + 100); });
        }
        return batch(0);
      });
    });
  }

  // ------- QQ 音乐 -------
  function txAuth() {
    var ck = favCookieOf('tx');
    var uinRaw = cookieValDec(ck, 'uin') || cookieValDec(ck, 'wxuin');
    var m = String(uinRaw || '').match(/\d+/);
    var key = cookieValDec(ck, 'qqmusic_key') || cookieValDec(ck, 'qm_keyst');
    if (!m || !key) throw new Error('QQ音乐未登录：缺少 uin / qqmusic_key，请到「设置 → 账号」重新登录');
    return { cookie: ck, uin: m[0], key: key };
  }

  function txGtk(key) {
    var gtk = 5381;
    for (var i = 0; i < key.length; i++) gtk += (gtk << 5) + key.charCodeAt(i);
    return gtk & 0x7fffffff;
  }

  function txCgi(moduleName, method, param) {
    var a;
    try { a = txAuth(); } catch (e3) { return Promise.reject(e3); }
    var gtk = txGtk(a.key);
    var payload = {
      comm: {
        ct: 24, cv: 4747474, uin: a.uin, authst: a.key,
        g_tk: gtk, g_tk_new_20200303: gtk,
        format: 'json', platform: 'yqq.json',
        tmeLoginType: a.key.indexOf('W_X') === 0 ? 1 : 2
      },
      req: { module: moduleName, method: method, param: param }
    };
    return favRaw({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Cookie': a.cookie,
        'Referer': 'https://y.qq.com/',
        'Origin': 'https://y.qq.com',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      if (!j || Number(j.code) !== 0 || !j.req || Number(j.req.code) !== 0 || !j.req.data) {
        var code = (j && j.req && j.req.code) || (j && j.code) || '?';
        if (String(code) === '1001' || String(code) === '1000') throw new Error('QQ音乐登录已失效，请到「设置 → 账号」重新登录');
        throw new Error('QQ音乐接口失败（code=' + code + '）');
      }
      return j.req.data;
    });
  }

  function txUserPlaylists() {
    var a;
    try { a = txAuth(); } catch (e4) { return Promise.reject(e4); }
    var url = 'https://c.y.qq.com/rsc/fcgi-bin/fcg_user_created_diss?cv=4747474&ct=24&format=json&inCharset=utf-8&outCharset=utf-8&notice=0&platform=yqq.json&needNewCode=1'
      + '&uin=' + encodeURIComponent(a.uin) + '&hostuin=' + encodeURIComponent(a.uin) + '&sin=0&size=1000&ein=1000';
    return favRaw({
      url: url,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Cookie': a.cookie,
        'Origin': 'https://y.qq.com',
        'Referer': 'https://y.qq.com/'
      },
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      if (!j || Number(j.code) !== 0) throw new Error('QQ音乐歌单接口失败（code=' + (j && j.code) + '）');
      var list = j.data && j.data.disslist;
      if (!Array.isArray(list)) throw new Error('QQ音乐歌单返回格式异常');
      var out = [];
      list.forEach(function (it) {
        if (!it) return;
        var id = String(it.tid != null ? it.tid : (it.dissid != null ? it.dissid : ''));
        if (!/^[1-9]\d*$/.test(id)) return;
        out.push({
          platform: 'tx',
          id: id,
          name: stripTags(it.diss_name || it.title || '未命名歌单'),
          artist: '',
          count: asInt(it.song_cnt != null ? it.song_cnt : it.songnum, 0),
          pic: coverUrl(it.logo || ''),
          editable: true,
          readonlyReason: '',
          kind: 'own',
          raw: it
        });
      });
      return out;
    });
  }

  function txDiss(id, songNum, onlySongList) {
    return txCgi('music.srfDissInfo.DissInfo', 'CgiGetDiss', {
      disstid: Number(id),
      dirid: 0,
      song_begin: 0,
      song_num: songNum,
      tag: true,
      userinfo: true,
      orderlist: true,
      onlysonglist: !!onlySongList
    });
  }

  function txUserPlaylistTracks(id) {
    return txDiss(id, 1000, false).then(function (data) {
      var info = (data && data.dirinfo) || {};
      var list = Array.isArray(data && data.songlist) ? data.songlist : [];
      var tracks = [];
      list.forEach(function (s) {
        if (!s) return;
        var tr = txNormalize(s);
        if (!tr) return;
        var sid = asInt(s.id != null ? s.id : (s.songid != null ? s.songid : s.md5_original != null ? s.md5_original : 0), 0);
        if (sid) tr.songId = sid;
        tr.songType = asInt(s.type != null ? s.type : (s.songtype != null ? s.songtype : 0), 0);
        if (!tr.pic && info.picurl) tr.pic = coverUrl(info.picurl);
        tracks.push(tr);
      });
      return {
        name: stripTags(info.title || info.dirName || ''),
        pic: coverUrl(info.picurl || ''),
        tracks: tracks
      };
    });
  }

  function txSongIdOf(t) {
    if (!t) return null;
    var sid = asInt(t.songId || (t.raw && (t.raw.id != null ? t.raw.id : t.raw.songid)), 0);
    if (!sid) sid = asInt(String(t.songmid || t.mid || '').replace(/[^\d]/g, ''), 0);
    if (!sid) return null;
    var raw = t.raw || {};
    var st = asInt(raw.type != null ? raw.type : (raw.songtype != null ? raw.songtype : t.songType), 0);
    return { songId: sid, songType: st };
  }

  function txEditTracks(id, op, tracks) {
    return txUserPlaylists().then(function (pls) {
      var own = false;
      for (var i = 0; i < pls.length; i++) { if (pls[i].id === String(id)) { own = true; break; } }
      if (!own) throw new Error('QQ音乐仅支持回传当前账号的自建歌单；订阅/收藏的他人歌单为只读');
      return txDiss(id, 1, false).then(function (data) {
        var info = (data && data.dirinfo) || {};
        var dirId = info.dirid != null ? info.dirid : info.dirId;
        if (dirId == null) throw new Error('QQ音乐歌单缺少 dirid，无法回传');
        var songs = [];
        (tracks || []).forEach(function (t) { var s = txSongIdOf(t); if (s) songs.push(s); });
        if (!songs.length) throw new Error('曲目缺少 QQ 音乐 songId，无法回传');
        var method = op === 'add' ? 'AddSonglist' : 'DelSonglist';
        function batch(i) {
          if (i >= songs.length) return Promise.resolve();
          var part = songs.slice(i, i + 100);
          return txCgi('music.musicasset.PlaylistDetailWrite', method, {
            dirId: Number(dirId),
            tid: Number(id),
            bFmtUtf8: true,
            v_songInfo: part
          }).then(function (d) {
            if (d && d.retCode != null && Number(d.retCode) !== 0) throw new Error('QQ音乐回传失败（retCode=' + d.retCode + '）');
            return batch(i + 100);
          });
        }
        return batch(0);
      });
    });
  }

  // ------- 酷狗 -------
  function kgAuth() {
    var ck = favCookieOf('kg');
    var raw = cookieValDec(ck, 'KuGoo');
    if (!raw) throw new Error('酷狗未登录：缺少 KuGoo 凭证，请到「设置 → 账号」重新登录');
    var params = {};
    String(raw).split('&').forEach(function (p) {
      var cut = p.indexOf('=');
      if (cut > 0) params[p.slice(0, cut)] = p.slice(cut + 1);
    });
    var userid = params.KugooID || params.KugouID || '';
    var token = params.t || '';
    if (!userid || !token) throw new Error('酷狗 Cookie 凭证不完整，请到「设置 → 账号」重新登录');
    var appid = asInt(params.a_id || cookieValDec(ck, 'a_id'), 1005);
    return {
      cookie: ck,
      userid: String(userid),
      token: String(token),
      mid: cookieValDec(ck, 'kg_mid') || cookieValDec(ck, 'mid') || '-',
      dfid: cookieValDec(ck, 'kg_dfid') || cookieValDec(ck, 'dfid') || '-',
      appid: (appid === 1010 || appid === 1014) ? appid : 1005
    };
  }

  function kgRequest(path, router, data, extra) {
    var a;
    try { a = kgAuth(); } catch (e5) { return Promise.reject(e5); }
    var isWeb = a.appid === 1010 || a.appid === 1014;
    var clienttime = isWeb ? Date.now() : Math.floor(Date.now() / 1000);
    var p = {
      dfid: a.dfid,
      mid: a.mid,
      uuid: isWeb ? a.mid : '-',
      appid: a.appid,
      clientver: isWeb ? 20000 : 20489,
      clienttime: clienttime,
      plat: isWeb ? 4 : 1,
      userid: a.userid,
      token: a.token
    };
    if (isWeb) p.srcappid = 2919;
    if (extra) {
      for (var ek in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, ek)) p[ek] = extra[ek];
      }
    }
    var body = {};
    if (data) {
      for (var dk in data) {
        if (Object.prototype.hasOwnProperty.call(data, dk)) body[dk] = data[dk];
      }
    }
    if (body.userid == null) body.userid = a.userid;
    if (body.token == null) body.token = a.token;
    var bodyText = JSON.stringify(body);
    var keys = Object.keys(p).sort();
    var signText = keys.map(function (k) { return k + '=' + p[k]; }).join('');
    var salt = isWeb ? 'NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt' : 'OIlwieks28dk2k092lksi2UIkp';
    var sign = NM.crypto.md5(salt + signText + bodyText + salt);
    var query = keys.map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(String(p[k])); }).join('&');
    var headers = {
      'User-Agent': isWeb
        ? 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'
        : 'Android15-1070-11083-46-0-DiscoveryDRADProtocol-wifi',
      'content-type': 'application/json',
      'x-router': router,
      'dfid': a.dfid,
      'mid': a.mid,
      'clienttime': String(clienttime),
      'kg-rc': '1',
      'kg-thash': '5d816a0',
      'kg-rec': '1',
      'kg-rf': 'B9EDA08A64250DEFFBCADDEE00F8F25F',
      'Cookie': a.cookie
    };
    if (isWeb) {
      headers['Origin'] = 'https://www.kugou.com';
      headers['Referer'] = 'https://www.kugou.com/';
    }
    return favRaw({
      url: 'https://gateway.kugou.com' + path + '?' + query + '&signature=' + sign,
      method: 'POST',
      headers: headers,
      body: bodyText,
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      if (!j || Number(j.status) !== 1 || Number(j.error_code || 0) !== 0) {
        throw new Error('酷狗接口失败（error_code=' + (j && j.error_code) + '）');
      }
      return j.data || {};
    });
  }

  function kgUserPlaylists() {
    var out = [];
    function next(page) {
      if (page > 50) return Promise.resolve(out);
      return kgRequest('/v7/get_all_list', 'cloudlist.service.kugou.com', {
        userid: kgAuth().userid,
        token: kgAuth().token,
        total_ver: 979,
        type: 2,
        page: page,
        pagesize: 30
      }).then(function (data) {
        var info = Array.isArray(data.info) ? data.info : [];
        info.forEach(function (it) {
          if (!it) return;
          if (Number(it.type || 0) !== 0 || Number(it.is_def || 0) !== 0) return;
          if (it.listid == null) return;
          out.push({
            platform: 'kg',
            id: String(it.listid),
            name: stripTags(it.name || it.list_name || '未命名歌单'),
            artist: '',
            count: asInt(it.count != null ? it.count : it.song_count, 0),
            pic: coverUrl(it.pic || it.img || ''),
            editable: true,
            readonlyReason: '',
            kind: 'own',
            raw: it
          });
        });
        if (info.length < 30) return out;
        return next(page + 1);
      });
    }
    return next(1);
  }

  function kgUserPlaylistTracks(id) {
    var a = kgAuth();
    var out = [];
    var total = Infinity;
    function next(page) {
      if (page > 100 || out.length >= total) return Promise.resolve(out);
      return kgRequest('/v4/get_list_all_file', 'cloudlist.service.kugou.com', {
        listid: String(id),
        userid: a.userid,
        token: a.token,
        area_code: 1,
        show_relate_goods: 0,
        pagesize: 100,
        page: page,
        allplatform: 1,
        show_cover: 1,
        type: 0
      }).then(function (data) {
        var info = Array.isArray(data.info) ? data.info : [];
        total = asInt(data.count != null ? data.count : data.total, 0) || info.length;
        info.forEach(function (s) {
          if (!s) return;
          var hash = String(s.hash || s.FileHash || s.file_hash || '').toLowerCase();
          if (!/^[a-f0-9]{32}$/.test(hash)) return;
          var nm = String(s.filename || s.fileName || s.name || s.SongName || '');
          var singer = String(s.singer_name || s.singername || s.singername || '');
          if (!singer && nm.indexOf(' - ') > 0) {
            singer = nm.slice(0, nm.indexOf(' - ')).trim();
            nm = nm.slice(nm.indexOf(' - ') + 3).trim();
          }
          var tr = kgNormalize({
            FileHash: hash,
            SongName: nm,
            SingerName: singer,
            AlbumName: s.album_name || s.albumName || '',
            AlbumID: s.album_id || s.albumID,
            Duration: s.timelen != null ? s.timelen : (s.duration != null ? s.duration : 0),
            FileID: s.fileid != null ? s.fileid : s.file_id
          });
          if (!tr) return;
          var fid = s.fileid != null ? s.fileid : s.file_id;
          if (fid != null) { tr.fileId = String(fid); tr.raw = tr.raw || {}; tr.raw.fileid = fid; tr.raw.file_id = fid; }
          out.push(tr);
        });
        if (!info.length || out.length >= total) return out;
        return next(page + 1);
      });
    }
    return next(1).then(function (tracks) { return { name: '', pic: '', tracks: tracks }; });
  }

  function kgOwnPlaylistCheck(id) {
    return kgUserPlaylists().then(function (pls) {
      var ok = false;
      for (var i = 0; i < pls.length; i++) { if (pls[i].id === String(id)) { ok = true; break; } }
      if (!ok) throw new Error('酷狗仅支持回传当前账号的自建歌单');
    });
  }

  function kgEditTracks(id, op, tracks) {
    return kgOwnPlaylistCheck(id).then(function () {
      if (op === 'add') {
        var list = [];
        (tracks || []).forEach(function (t) {
          var hash = String(t && (t.hash || (t.raw && (t.raw.FileHash || t.raw.hash)))).toLowerCase();
          if (!/^[a-f0-9]{32}$/.test(hash)) return;
          list.push({
            number: list.length + 1,
            name: t.title || '',
            hash: hash,
            size: 0, sort: 0,
            timelen: asInt(t.duration, 0) || 0,
            bitrate: 0,
            album_id: asInt(t.albumId || (t.raw && (t.raw.AlbumID || t.raw.album_id)), 0) || 0,
            mixsongid: 0
          });
        });
        if (!list.length) throw new Error('曲目缺少酷狗 hash，无法回传');
        return kgRequest('/cloudlist.service/v6/add_song', 'cloudlist.service.kugou.com', {
          listid: String(id),
          list_ver: 0,
          type: 0,
          slow_upload: 1,
          scene: 'false;null',
          data: list
        }, { last_time: Math.floor(Date.now() / 1000), last_area: 'gztx' });
      }
      var fids = [];
      (tracks || []).forEach(function (t) {
        var fid = t && (t.fileId != null ? t.fileId : (t.raw && (t.raw.fileid != null ? t.raw.fileid : t.raw.file_id)));
        if (fid != null && String(fid) !== '') fids.push(Number(fid));
      });
      if (!fids.length) throw new Error('曲目缺少酷狗 fileid，无法删除回传');
      return kgRequest('/v4/delete_songs', 'cloudlist.service.kugou.com', {
        listid: String(id),
        list_ver: 0,
        type: 0,
        data: fids.map(function (x) { return { fileid: x }; })
      });
    });
  }

  // ------- 酷我（只读） -------
  function kwUserId() {
    var ck = favCookieOf('kw');
    var m = String(cookieValDec(ck, 'userid') || '').match(/\d+/);
    if (!m) throw new Error('酷我未登录：缺少 userid，请到「设置 → 账号」重新登录');
    return m[0];
  }

  function kwUserPlaylists() {
    var uid;
    try { uid = kwUserId(); } catch (e6) { return Promise.reject(e6); }
    var url = 'https://nplserver.kuwo.cn/pl.svc?op=getlistbyuid&uid=' + encodeURIComponent(uid) + '&bigid=1&encode=utf8';
    return favRaw({
      url: url,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.kuwo.cn/'
      },
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      if (!j || j.result !== 'ok') throw new Error('酷我歌单接口失败');
      var list = Array.isArray(j.plist) ? j.plist : [];
      var out = [];
      list.forEach(function (it) {
        if (!it) return;
        if (String(it.uid) !== String(uid)) return;
        if (String(it.type || '') !== 'GENERAL') return;
        if (it.id == null) return;
        out.push({
          platform: 'kw',
          id: String(it.id),
          name: stripTags(it.title || it.name || '未命名歌单'),
          artist: '',
          count: asInt(it.songnum || it.total, 0),
          pic: coverUrl(it.pic || ''),
          editable: false,
          readonlyReason: '酷我暂未接入回传接口，仅支持读取',
          kind: 'own',
          raw: it
        });
      });
      return out;
    });
  }

  function kwUserPlaylistTracks(id) {
    var out = [];
    var total = Infinity;
    function next(page) {
      if (page > 50 || out.length >= total) return Promise.resolve(out);
      var url = 'http://nplserver.kuwo.cn/pl.svc?op=getlistinfo&pid=' + encodeURIComponent(id)
        + '&pn=' + (page - 1) + '&rn=100&encode=utf8&keyset=pl2012&identity=kuwo&pcmp4=1&vipver=MUSIC_9.0.5.0_W1&newver=1';
      return favRaw({
        url: url,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://www.kuwo.cn/'
        },
        timeout: 15000
      }).then(function (r) {
        var j = favJson(r);
        var list = j && (j.musiclist || (j.data && j.data.musiclist));
        if (!Array.isArray(list)) throw new Error('酷我歌单返回格式异常');
        total = asInt(j.total != null ? j.total : (j.data && j.data.total), list.length);
        list.forEach(function (it) { var tr = kwNormalize(it); if (tr) out.push(tr); });
        if (!list.length || out.length >= total) return out;
        return next(page + 1);
      });
    }
    return next(1).then(function (tracks) { return { name: '', pic: '', tracks: tracks }; });
  }

  // ------- 咪咕 -------
  function mgAuth() {
    var ck = favCookieOf('mg');
    var token = cookieValDec(ck, 'pacmtoken') || cookieValDec(ck, 'mg_auth_pacmtoken');
    if (!ck || !token) throw new Error('咪咕未登录：缺少 pacmtoken，请到「设置 → 账号」重新登录');
    var reqCookie = ck;
    if (!/(^|;\s*)pacmtoken=/.test(ck)) reqCookie += '; pacmtoken=' + token;
    return {
      cookie: reqCookie,
      token: token,
      uid: cookieValDec(ck, 'mg_auth_uid') || cookieValDec(ck, 'USER_ID') || ''
    };
  }

  function mgRequest(path, opt) {
    var a;
    try { a = mgAuth(); } catch (e7) { return Promise.reject(e7); }
    opt = opt || {};
    var headers = {
      'Cookie': a.cookie,
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      'Origin': 'https://music.migu.cn',
      'Referer': 'https://music.migu.cn/v5/',
      'platform': 'H5',
      'ua': 'Android_migu',
      'version': '6.8.8',
      'IMEI': 'h5page',
      'IMSI': 'h5page'
    };
    if (opt.headers) {
      for (var k in opt.headers) {
        if (Object.prototype.hasOwnProperty.call(opt.headers, k)) headers[k] = opt.headers[k];
      }
    }
    if (opt.body != null) headers['Content-Type'] = 'application/json';
    return favRaw({
      url: 'https://app.c.nf.migu.cn' + path,
      method: opt.body != null ? 'POST' : 'GET',
      headers: headers,
      body: opt.body != null ? JSON.stringify(opt.body) : undefined,
      timeout: 15000
    }).then(function (r) {
      var j = favJson(r);
      var code = String((j && j.code) != null ? j.code : '');
      if (code === '290001') throw new Error('咪咕登录已失效，请到「设置 → 账号」重新登录');
      if (code !== '000000') {
        throw new Error('咪咕接口失败（code=' + (code || '?') + (j && j.info ? '：' + j.info : '') + '）');
      }
      return j;
    });
  }

  function mgUserPlaylists() {
    return mgRequest('/pc/user/home-page/v2.0').then(function (j) {
      var d = (j && j.data) || {};
      var root = (d.myCreatedMusicLists && d.myCreatedMusicLists.createdMusicLists) || d.createdMusicLists || d.myCreatedMusicLists || [];
      if (!Array.isArray(root)) root = [];
      var out = [];
      root.forEach(function (it) {
        if (!it) return;
        var id = it.musicListId != null ? it.musicListId : it.id;
        if (id == null) return;
        out.push({
          platform: 'mg',
          id: String(id),
          name: stripTags(it.title || it.name || '未命名歌单'),
          artist: '',
          count: asInt(it.songCount != null ? it.songCount : it.musicNum, 0),
          pic: coverUrl(it.cover || it.img || ''),
          editable: true,
          readonlyReason: '',
          kind: 'own',
          raw: it
        });
      });
      return out;
    });
  }

  function mgUserPlaylistTracks(id) {
    var out = [];
    var total = Infinity;
    function next(page) {
      if (page > 100 || out.length >= total) return Promise.resolve(out);
      var path = '/MIGUM3.0/resource/playlist/song/v2.0?pageNo=' + page + '&pageSize=50&playlistId=' + encodeURIComponent(id);
      return mgRequest(path).then(function (j) {
        var d = (j && j.data) || {};
        var list = Array.isArray(d.songList) ? d.songList : [];
        total = asInt(d.totalCount != null ? d.totalCount : d.total, list.length);
        list.forEach(function (it) {
          if (!it) return;
          var tr = mgNormalize(it);
          if (!tr) return;
          var cid = it.contentId != null ? it.contentId : (it.contentID != null ? it.contentID : (it.contentid != null ? it.contentid : ''));
          tr.contentId = String(cid || '');
          tr.copyrightId = String(it.copyrightId || (tr.raw && tr.raw.copyrightId) || '');
          tr.songId = String(it.songId || it.id || '');
          out.push(tr);
        });
        if (!list.length || out.length >= total) return out;
        return next(page + 1);
      });
    }
    return next(1).then(function (tracks) { return { name: '', pic: '', tracks: tracks }; });
  }

  function mgResolveContentId(track) {
    var raw = (track && track.raw) || {};
    var direct = (track && track.contentId) || raw.contentId || raw.contentID || raw.contentid;
    if (direct) return Promise.resolve(String(direct));
    var cid = String((track && (track.songmid || track.copyrightId)) || raw.copyrightId || raw.songmid || track.id || '');
    if (!cid) return Promise.reject(new Error('曲目缺少咪咕 copyrightId/contentId'));
    var path = '/MIGUM2.0/v1.0/content/resourceinfo.do?resourceType=2&copyrightId=' + encodeURIComponent(cid);
    return mgRequest(path).then(function (j) {
      var arr = (j && j.resource) || (j && j.data && j.data.resource) || [];
      if (Array.isArray(arr)) {
        for (var i = 0; i < arr.length; i++) {
          var r = arr[i];
          if (!r) continue;
          if (r.contentId && (!r.copyrightId || String(r.copyrightId) === cid)) return String(r.contentId);
        }
      }
      throw new Error('咪咕未查到该曲目的 contentId');
    });
  }

  function mgEditTracks(id, op, tracks) {
    return mgUserPlaylists().then(function (pls) {
      var own = false;
      for (var i = 0; i < pls.length; i++) { if (pls[i].id === String(id)) { own = true; break; } }
      if (!own) throw new Error('咪咕仅支持回传当前账号的自建歌单');
      if (op === 'add') {
        var cids = [];
        function resolveOne(idx) {
          if (idx >= (tracks || []).length) return Promise.resolve();
          return mgResolveContentId(tracks[idx]).then(function (c) { if (cids.indexOf(c) < 0) cids.push(c); return resolveOne(idx + 1); });
        }
        return resolveOne(0).then(function () {
          if (!cids.length) throw new Error('未解析到可回传的咪咕 contentId');
          return mgRequest('/pc/user/api/add-music-list-song/v1.0', { body: { id: String(id), contentIds: cids } });
        });
      }
      var del = [];
      (tracks || []).forEach(function (t) {
        var c = t && (t.contentId || (t.raw && (t.raw.contentId || t.raw.contentID || t.raw.contentid)));
        if (c) del.push(String(c));
      });
      if (!del.length) throw new Error('曲目缺少咪咕 contentId，无法删除回传');
      function one(idx) {
        if (idx >= del.length) return Promise.resolve();
        return mgRequest('/pc/user/h5-import-musiclist/v1.0', {
          body: { id: String(id), channel: '23', songflag: '2', contentId: del[idx] }
        }).then(function () { return one(idx + 1); });
      }
      return one(0);
    });
  }

  // ------- 汽水（luna pc） -------
  var __qsFavDevice = null;
  function qsPcParams(extra) {
    if (!__qsFavDevice) {
      var now = Date.now();
      __qsFavDevice = { device_id: String(now), iid: String(now + 1), fp: String(now) };
    }
    var pairs = [
      ['aid', '386088'],
      ['app_name', 'luna_pc'],
      ['region', 'cn'],
      ['geo_region', 'cn'],
      ['os_region', 'cn'],
      ['sim_region', ''],
      ['device_id', __qsFavDevice.device_id],
      ['cdid', ''],
      ['iid', __qsFavDevice.iid],
      ['version_name', '3.3.0'],
      ['version_code', '30030000'],
      ['channel', 'official'],
      ['build_mode', 'master'],
      ['network_carrier', ''],
      ['ac', 'wifi'],
      ['tz_name', 'Asia/Shanghai'],
      ['resolution', ''],
      ['device_platform', 'windows'],
      ['device_type', 'Windows'],
      ['os_version', 'Windows 11'],
      ['fp', __qsFavDevice.fp]
    ];
    if (extra) {
      for (var i = 0; i < extra.length; i++) pairs.push(extra[i]);
    }
    return pairs.map(function (p) {
      return encodeURIComponent(p[0]) + '=' + encodeURIComponent(String(p[1] == null ? '' : p[1]));
    }).join('&');
  }

  function qsPcUrl(path, extra) {
    return 'https://api.qishui.com' + path + '?' + qsPcParams(extra);
  }

  function qsPcGet(path, extra) {
    var ck = favCookieOf('qs');
    if (!ck) return Promise.reject(favLoginError('qs'));
    return favRaw({
      url: qsPcUrl(path, extra),
      headers: {
        'User-Agent': 'LunaPC/3.3.0(359450208)',
        'Accept': 'application/json',
        'x-luna-background-type': 'foreground',
        'x-luna-is-background-req': '0',
        'x-luna-is-local-user': '1'
      },
      timeout: 15000
    }).then(function (r) {
      var text = favBodyText(r);
      if (!text.trim()) throw new Error('汽水接口返回空内容（可能需要应用签名 x-helios/x-medusa，或登录已失效）');
      var j;
      try { j = JSON.parse(text); } catch (e8) { throw new Error('汽水接口返回不是 JSON'); }
      if (j && j.status_code != null && Number(j.status_code) !== 0) {
        var msg = (j.status_info && (j.status_info.status_msg || j.status_info.status_message)) || ('status_code=' + j.status_code);
        throw new Error('汽水接口失败：' + msg);
      }
      return j || {};
    });
  }

  function qsPcPost(path, bodyObj) {
    var ck = favCookieOf('qs');
    if (!ck) return Promise.reject(favLoginError('qs'));
    var bodyText = JSON.stringify(bodyObj || {});
    var headers = {
      'User-Agent': 'LunaPC/3.3.0(359450208)',
      'Content-Type': 'application/json; charset=utf-8',
      'Accept': 'application/json',
      'X-SS-STUB': NM.crypto.md5(bodyText).toUpperCase(),
      'x-luna-background-type': 'foreground',
      'x-luna-is-background-req': '0',
      'x-luna-is-local-user': '1',
      'Cookie': ck
    };
    return favRaw({
      url: qsPcUrl(path, []),
      method: 'POST',
      headers: headers,
      body: bodyText,
      timeout: 15000
    }).then(function (r) {
      var text = favBodyText(r);
      if (!text.trim()) throw new Error('汽水回传需要应用级签名（x-helios / x-medusa），当前未配置签名器，无法写回平台');
      var j;
      try { j = JSON.parse(text); } catch (e9) { throw new Error('汽水回传返回不是 JSON'); }
      if (j && j.status_code != null && Number(j.status_code) !== 0) {
        var msg = (j.status_info && (j.status_info.status_msg || j.status_info.status_message)) || ('status_code=' + j.status_code);
        throw new Error('汽水回传失败：' + msg);
      }
      return j || {};
    });
  }

  function qsCoverOf(img) {
    if (!img) return '';
    if (typeof img === 'string') return coverUrl(img);
    var urls = img.urls || img.url_list || img.url_list_list;
    if (Array.isArray(urls) && urls.length) {
      var u = String(urls[0] || '');
      if (u && u.indexOf('~') < 0) u += '~c5_375x375.jpg';
      return coverUrl(u);
    }
    var uri = img.uri || img.cover_uri || '';
    if (uri) {
      var s = String(uri);
      if (s.indexOf('~') < 0) s += '~c5_375x375.jpg';
      return coverUrl('https://p3-luna.douyinpic.com/img/' + s.replace(/^\/+/, ''));
    }
    return coverUrl(img.url || img.cover || img.template_prefix || '');
  }

  function qsFavNormalizeTrack(it) {
    if (!it) return null;
    if (it.track_wrapper && it.track_wrapper.track) it = it.track_wrapper.track;
    if (it.entity && it.entity.track_wrapper && it.entity.track_wrapper.track) it = it.entity.track_wrapper.track;
    var id = it.id != null ? it.id : (it.track_id != null ? it.track_id : (it.media_id != null ? it.media_id : it.rid));
    var title = it.title || it.name || it.track_name || '';
    if (!id || !title) return null;
    var artists = '';
    if (Array.isArray(it.artists)) artists = it.artists.map(function (a) { return a && (a.name || a.artist_name); }).filter(Boolean).join(' / ');
    else if (Array.isArray(it.singers)) artists = it.singers.map(function (a) { return a && a.name; }).filter(Boolean).join(' / ');
    else if (Array.isArray(it.artist_list)) artists = it.artist_list.map(function (a) { return a && a.name; }).filter(Boolean).join(' / ');
    if (!artists) artists = it.artist || it.singer || it.artist_name || it.author || '';
    var album = '';
    if (it.album && typeof it.album === 'object') album = it.album.name || it.album.title || '';
    if (!album) album = it.album_name || it.albumName || '';
    var dur = asInt(it.duration != null ? it.duration : (it.duration_ms != null ? Math.round(it.duration_ms / 1000) : 0), 0);
    return {
      uid: 'qs:' + id,
      source: 'qs',
      id: String(id),
      songmid: String(id),
      mediaMid: '',
      albumId: asInt(it.album_id || (it.album && it.album.id), 0),
      hash: '',
      rid: '',
      title: stripTags(String(title)),
      artist: stripTags(String(artists)),
      album: stripTags(String(album)),
      duration: dur,
      pic: qsCoverOf(it.url_cover || it.cover || it.cover_url || it.cover_info || it.image),
      types: {},
      raw: it
    };
  }

  function qsPlaylistCover(pl) {
    if (!pl) return '';
    return qsCoverOf(pl.url_cover || pl.cover || pl.cover_url || pl.cover_info || pl.cover_uri);
  }

  function qsPlaylistCount(pl) {
    if (!pl) return 0;
    return asInt(pl.track_count != null ? pl.track_count : (pl.song_count != null ? pl.song_count : (pl.tracks_count != null ? pl.tracks_count : (pl.stat_info && pl.stat_info.track_count))), 0);
  }

  function qsUserPlaylists() {
    var out = [];
    var seen = {};
    var warnings = [];
    function readOwn(cursor, page) {
      if (page > 20) return Promise.resolve();
      return qsPcGet('/luna/pc/me/playlist', [['cursor', cursor || ''], ['count', '100']]).then(function (j) {
        var list = Array.isArray(j.playlists) ? j.playlists : (j.data && Array.isArray(j.data.playlists) ? j.data.playlists : []);
        list.forEach(function (p) {
          if (!p) return;
          var id = String(p.playlist_id != null ? p.playlist_id : (p.id != null ? p.id : ''));
          if (!id || seen[id]) return;
          seen[id] = true;
          out.push({
            platform: 'qs',
            id: id,
            name: stripTags(p.name || p.title || '未命名歌单'),
            artist: '',
            count: qsPlaylistCount(p),
            pic: qsPlaylistCover(p),
            editable: true,
            readonlyReason: '',
            kind: 'own',
            raw: p
          });
        });
        var nc = String(j.next_cursor || '');
        if (j.has_more && nc && nc !== cursor) return readOwn(nc, page + 1);
        return undefined;
      });
    }
    return readOwn('', 0).then(function () {
      return qsPcGet('/luna/me/collection/mixed', [['cursor', ''], ['count', '100'], ['item_types', 'playlist']]).then(function (c) {
        var arr = Array.isArray(c.mixed_collections) ? c.mixed_collections : [];
        arr.forEach(function (entry) {
          var pl = entry && (entry.playlist || entry);
          if (!pl) return;
          var id = String(pl.id != null ? pl.id : (pl.playlist_id != null ? pl.playlist_id : (entry.id != null ? entry.id : '')));
          if (!id || seen[id]) return;
          seen[id] = true;
          out.push({
            platform: 'qs',
            id: id,
            name: stripTags(pl.public_title || pl.title || pl.name || '未命名歌单'),
            artist: '',
            count: qsPlaylistCount(pl),
            pic: qsPlaylistCover(pl),
            editable: false,
            readonlyReason: '收藏的他人歌单只读',
            kind: 'collected',
            raw: pl
          });
        });
      }).catch(function (e10) {
        warnings.push('收藏歌单读取失败：' + (e10 && e10.message ? e10.message : '未知错误'));
      }).then(function () {
        out.unshift({
          platform: 'qs', id: '__liked__', name: '我喜欢的音乐', artist: '', count: 0,
          pic: '', editable: true, readonlyReason: '', kind: 'liked', raw: {}
        });
        try { out.warnings = warnings; } catch (e11) {}
        return out;
      });
    });
  }

  function qsUserPlaylistTracks(id) {
    if (String(id) === '__liked__') {
      return qsPcGet('/luna/me/collection/mixed', [['cursor', ''], ['count', '100'], ['item_types', 'playable']]).then(function (j) {
        var arr = Array.isArray(j.mixed_collections) ? j.mixed_collections : [];
        var tracks = [];
        var seenTrack = {};
        arr.forEach(function (entry) {
          var p = entry && (entry.playable || entry);
          if (!p) return;
          var tr = qsFavNormalizeTrack(p);
          if (!tr) {
            var nested = p.track || (p.track_wrapper && p.track_wrapper.track) || (p.entity && p.entity.track_wrapper && p.entity.track_wrapper.track);
            if (nested) tr = qsFavNormalizeTrack(nested);
            if (!tr && p.id != null) {
              tr = {
                uid: 'qs:' + p.id, source: 'qs', id: String(p.id), songmid: String(p.id), mediaMid: '',
                albumId: 0, hash: '', rid: '', title: stripTags(p.title || p.name || '曲目'),
                artist: '', album: '', duration: 0, pic: qsCoverOf(p.url_cover || p.cover), types: {}, raw: p
              };
            }
          }
          if (tr && !seenTrack[tr.id]) { seenTrack[tr.id] = true; tracks.push(tr); }
        });
        return { name: '我喜欢的音乐', pic: '', tracks: tracks };
      });
    }
    var tracks = [];
    var seen = {};
    var firstPlaylist = null;
    function next(cursor, page) {
      if (page > 50) return Promise.resolve();
      return qsPcGet('/luna/pc/playlist/detail', [['playlist_id', String(id)], ['cursor', cursor || ''], ['count', '100']]).then(function (j) {
        if (!firstPlaylist && j.playlist) firstPlaylist = j.playlist;
        var arr = Array.isArray(j.media_resources) ? j.media_resources : [];
        arr.forEach(function (item) {
          if (!item) return;
          var typ = item.resource_type || item.type || (item.entity && item.entity.type);
          if (typ && typ !== 'track') return;
          var tr = qsFavNormalizeTrack(item);
          if (tr && !seen[tr.id]) { seen[tr.id] = true; tracks.push(tr); }
        });
        var nc = String(j.next_cursor || '');
        if (j.has_more && nc && nc !== cursor) return next(nc, page + 1);
        return undefined;
      });
    }
    return next('', 0).then(function () {
      return { name: stripTags((firstPlaylist && (firstPlaylist.name || firstPlaylist.title)) || ''), pic: qsPlaylistCover(firstPlaylist), tracks: tracks };
    });
  }

  function qsEditTracks(id, op, tracks) {
    var media = [];
    (tracks || []).forEach(function (t) {
      var tid = t && (t.id != null ? t.id : (t.track_id != null ? t.track_id : (t.songmid != null ? t.songmid : '')));
      var s = String(tid == null ? '' : tid).trim();
      if (s) media.push({ id: s, type: 'track' });
    });
    if (!media.length) return Promise.reject(new Error('曲目缺少汽水 track id，无法回传'));
    if (String(id) === '__liked__') {
      if (op === 'add') return qsPcPost('/luna/pc/me/collection/media', { scene: '', media: media });
      return qsPcPost('/luna/pc/me/collection/media/delete', { media: media });
    }
    return qsUserPlaylists().then(function (pls) {
      var item = null;
      for (var i = 0; i < pls.length; i++) { if (String(pls[i].id) === String(id)) { item = pls[i]; break; } }
      if (!item) throw new Error('汽水歌单不存在或无权编辑');
      if (item.editable === false) throw new Error('该歌单为收藏的他人歌单，只读不可回传');
      var path = op === 'add' ? '/luna/pc/me/playlist/media/append' : '/luna/pc/me/playlist/media/delete';
      return qsPcPost(path, { playlist_id: String(id), media: media });
    });
  }

  function userPlaylistsOf(platform) {
    var ck = favCookieOf(platform);
    if (!ck) return Promise.reject(favLoginError(platform));
    if (platform === 'wy') return wyUserPlaylists();
    if (platform === 'tx') return txUserPlaylists();
    if (platform === 'kg') return kgUserPlaylists();
    if (platform === 'kw') return kwUserPlaylists();
    if (platform === 'mg') return mgUserPlaylists();
    if (platform === 'qs') return qsUserPlaylists();
    return Promise.reject(new Error('该平台暂不支持收藏歌单'));
  }

  function userPlaylistTracksOf(platform, item) {
    var id = item && typeof item === 'object' ? item.id : item;
    if (id == null || String(id) === '') return Promise.reject(new Error('歌单缺少 id'));
    if (platform === 'wy') return wyUserPlaylistTracks(id);
    if (platform === 'tx') return txUserPlaylistTracks(id);
    if (platform === 'kg') return kgUserPlaylistTracks(id);
    if (platform === 'kw') return kwUserPlaylistTracks(id);
    if (platform === 'mg') return mgUserPlaylistTracks(id);
    if (platform === 'qs') return qsUserPlaylistTracks(id);
    return Promise.reject(new Error('该平台暂不支持歌单曲目读取'));
  }

  function favoriteEdit(platform, item, op, tracks) {
    if (!item || item.editable === false) return Promise.reject(new Error((item && item.readonlyReason) || '该歌单只读，不能回传平台'));
    var id = item.id;
    if (id == null || String(id) === '') return Promise.reject(new Error('歌单缺少 id'));
    if (!Array.isArray(tracks) || !tracks.length) return Promise.reject(new Error('没有选中曲目'));
    if (platform === 'wy') return wyEditTracks(id, op, tracks);
    if (platform === 'tx') return txEditTracks(id, op, tracks);
    if (platform === 'kg') return kgEditTracks(id, op, tracks);
    if (platform === 'mg') return mgEditTracks(id, op, tracks);
    if (platform === 'qs') return qsEditTracks(id, op, tracks);
    if (platform === 'kw') return Promise.reject(new Error('酷我暂未接入回传接口，仅支持读取'));
    return Promise.reject(new Error('该平台暂不支持回传'));
  }

  // ------- 账号资料 / 会员状态 -------
  function profText(v) {
    return stripTags(String(v == null ? '' : v)).trim();
  }

  function profCompactKey(k) {
    return String(k == null ? '' : k).toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function profTruthy(v) {
    if (v === true) return true;
    if (typeof v === 'number') return v > 0;
    var t = String(v == null ? '' : v).trim().toLowerCase();
    return t === '1' || t === 'true' || t === 'yes' || t === 'vip' || t === 'svip' ||
      t === 'active' || t === 'valid' || t === 'member' || t === 'premium';
  }

  var PROF_SVIP_KEYS = {
    svip: 1, sviptype: 1, issvip: 1, sviplevel: 1, svipstatus: 1, supervip: 1,
    superviplevel: 1, superviptype: 1, luxuryviptype: 1, vipluxurytype: 1,
    svipflag: 1, hugevip: 1
  };
  var PROF_VIP_KEYS = {
    vip: 1, viptype: 1, isvip: 1, viplevel: 1, vipstatus: 1, vipflag: 1,
    membertype: 1, memberlevel: 1, musicviplevel: 1, mtype: 1, ptype: 1,
    vipytype: 1, unionviptype: 1, userviptype: 1
  };

  function profCollectObjects(root, out, depth) {
    if (root == null || depth > 5) return out;
    if (Array.isArray(root)) {
      for (var i = 0; i < root.length; i++) profCollectObjects(root[i], out, depth + 1);
      return out;
    }
    if (typeof root !== 'object') return out;
    out.push(root);
    for (var k in root) {
      if (Object.prototype.hasOwnProperty.call(root, k)) profCollectObjects(root[k], out, depth + 1);
    }
    return out;
  }

  function profMemberFromObjects(objects) {
    var known = false, vip = false, svip = false;
    for (var i = 0; i < objects.length; i++) {
      var obj = objects[i];
      for (var key in obj) {
        if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
        var val = obj[key];
        if (val == null || typeof val === 'object') continue;
        if (String(val).trim() === '') continue;
        var ck = profCompactKey(key);
        if (Object.prototype.hasOwnProperty.call(PROF_SVIP_KEYS, ck)) {
          known = true;
          if (profTruthy(val)) svip = true;
        } else if (Object.prototype.hasOwnProperty.call(PROF_VIP_KEYS, ck)) {
          known = true;
          if (profTruthy(val)) vip = true;
        }
      }
    }
    if (svip) return 'SVIP';
    if (vip) return 'VIP';
    return known ? '普通' : '未知';
  }

  function profNicknameFromObjects(objects) {
    var primary = ['nickname', 'nickName', 'nick_name', 'public_name', 'userName', 'username', 'user_name', 'nick'];
    var secondary = ['name'];
    for (var pass = 0; pass < 2; pass++) {
      var keys = pass === 0 ? primary : secondary;
      for (var i = 0; i < objects.length; i++) {
        var obj = objects[i];
        for (var j = 0; j < keys.length; j++) {
          var val = obj[keys[j]];
          if (typeof val !== 'string') continue;
          val = profText(val);
          if (val && val.length <= 48) return val;
        }
      }
    }
    return '';
  }

  function wyAccountProfile() {
    return wyEapi('/api/nuser/account/get', {}).then(function (acc) {
      var prof = (acc && acc.profile) || {};
      var nick = profText(prof.nickname ||
        (acc && acc.account && (acc.account.userName || acc.account.nickname)) || '');
      var vt = Number(prof.vipType || (acc && acc.vipType) || 0);
      return { nickname: nick, member: vt > 0 ? 'VIP' : '普通' };
    });
  }

  function txAccountProfile() {
    var a;
    try { a = txAuth(); } catch (eP1) { return Promise.reject(eP1); }
    var pInfo = txCgi('music.UserInfo.userInfoServer', 'GetLoginUserInfo', {}).catch(function () { return null; });
    var pVip = txCgi('VipLogin.VipLoginInter', 'vip_login_base', {}).catch(function () { return null; });
    return Promise.all([pInfo, pVip]).then(function (res) {
      var infoRes = res[0], vipRes = res[1];
      if (!infoRes && !vipRes) throw new Error('QQ音乐账号接口不可用');
      var info = (infoRes && (infoRes.info || infoRes)) || {};
      var nick = profText(info.nick || info.nickname || info.name || '');
      if (!nick) {
        var objs = profCollectObjects(infoRes || {}, [], 0);
        nick = profNicknameFromObjects(objs);
      }
      var member = '未知';
      if (vipRes) {
        var id = vipRes.identity || {};
        var anyVip = [id.vip, id.HugeVip, id.huge_vip, id.ExpVip, id.exp_vip,
          id.GroupVipFlag, id.group_vip_flag, id.CPLoverFlag, id.cp_lover_flag]
          .some(function (v) { return Number(v) > 0; });
        var isSvip = Number(id.HugeVip || id.huge_vip || vipRes.svip || 0) > 0;
        member = isSvip ? 'SVIP' : (anyVip ? 'VIP' : '普通');
      }
      return { nickname: nick || ('QQ ' + a.uin), member: member };
    });
  }

  function kgMemberFromObjects(objects) {
    var known = false, vip = false, svip = false, pkg = false;
    var roleKeys = ['role', 'user_type', 'userType', 'usertype', 'user_y_type', 'userYType',
      'userytype', 'y_type', 'yType', 'ytype'];
    for (var i = 0; i < objects.length; i++) {
      var obj = objects[i];
      for (var j = 0; j < roleKeys.length; j++) {
        if (!Object.prototype.hasOwnProperty.call(obj, roleKeys[j])) continue;
        var rawRole = obj[roleKeys[j]];
        if (rawRole == null || typeof rawRole === 'object' || String(rawRole).trim() === '') continue;
        var n = Number(rawRole);
        if (!isFinite(n) || n < 0) continue;
        known = true;
        if (n === 6 || n === 11 || n === 13) svip = true;
        else if (n === 1 || n === 2) vip = true;
        else if (n === 31 || n === 33) pkg = true;
      }
    }
    var generic = profMemberFromObjects(objects);
    if (svip || generic === 'SVIP') return 'SVIP';
    if (vip || generic === 'VIP') return 'VIP';
    if (pkg) return '音乐包';
    if (known || generic === '普通') return '普通';
    return '未知';
  }

  function kgAccountProfile() {
    var ck = favCookieOf('kg');
    var raw = cookieValDec(ck, 'KuGoo') || cookieValDec(ck, 'kugou') || cookieValDec(ck, 'Kugou');
    var params = {};
    String(raw || '').split('&').forEach(function (part) {
      var cut = part.indexOf('=');
      if (cut > 0) params[part.slice(0, cut).trim()] = part.slice(cut + 1).trim();
    });
    var uid = String(params.KugooID || params.KugouID || params.userid || cookieValDec(ck, 'userid') || '')
      .replace(/\D/g, '');
    var rawNick = params.NickName || params.nickname || cookieValDec(ck, 'NickName') || '';
    try { rawNick = decodeURIComponent(rawNick); } catch (eP2) {}
    var nick = profText(rawNick);
    var fallback = nick || (uid ? ('酷狗 ' + uid) : '');
    var url = 'https://vip.kugou.com/recharge/roleinfo?n=' + Date.now();
    return favRaw({
      url: url,
      headers: {
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'Referer': 'https://vip.kugou.com/',
        'User-Agent': UA,
        'X-Requested-With': 'XMLHttpRequest',
        'Cookie': ck
      },
      timeout: 10000
    }).then(function (r) {
      var j = favJson(r);
      var objs = profCollectObjects(j, [], 0);
      return { nickname: fallback, member: kgMemberFromObjects(objs) };
    }).catch(function () {
      return { nickname: fallback, member: '未知' };
    });
  }

  function mgAccountProfile() {
    var ck = favCookieOf('mg');
    var uid = String(cookieValDec(ck, 'mg_auth_uid') || cookieValDec(ck, 'USER_ID') || '').replace(/\D/g, '');
    var fallback = profText(cookieValDec(ck, 'nickname') || cookieValDec(ck, 'USER_NAME') ||
      cookieValDec(ck, 'userName') || '');
    if (!fallback && uid) fallback = '咪咕 ' + uid;
    return mgRequest('/pc/user/home-page/v2.0').then(function (j) {
      var d = (j && j.data) || {};
      var objs = profCollectObjects(d, [], 0);
      return {
        nickname: profNicknameFromObjects(objs) || fallback,
        member: profMemberFromObjects(objs)
      };
    }).catch(function () {
      return { nickname: fallback, member: '未知' };
    });
  }

  function kwAccountProfile() {
    var ck = favCookieOf('kw');
    var uid = String(cookieValDec(ck, 'userid') || cookieValDec(ck, 'uid') || '').replace(/\D/g, '');
    var nick = profText(cookieValDec(ck, 'nickname') || cookieValDec(ck, 'username') ||
      cookieValDec(ck, 'NickName') || '');
    var hint = {};
    ['vip', 'is_vip', 'isVip', 'vip_type', 'vipType', 'vip_level', 'viplevel', 'svip', 'is_svip']
      .forEach(function (key) {
        var val = cookieValDec(ck, key);
        if (val !== '') hint[key] = val;
      });
    var member = kwMemberHint(hint);
    return Promise.resolve({
      nickname: nick || (uid ? ('酷我 ' + uid) : ''),
      member: member
    });
  }

  function kwMemberHint(hint) {
    var keys = Object.keys(hint || {});
    if (!keys.length) return '未知';
    return profMemberFromObjects([hint]);
  }

  function qsAccountProfile() {
    return qsPcGet('/luna/pc/me', null).then(function (j) {
      var me = (j && (j.my_info || j.user)) || j || {};
      var id = String(me.id || me.user_id || me.uid || '');
      if (!id) throw new Error('汽水账号信息为空');
      var nick = profText(me.nickname || me.public_name || me.name || id);
      var vi = me.vip_info || {};
      var isVip = vi.is_vip === true || vi.isVip === true || me.is_vip === true || me.isVip === true;
      var stage = String(me.vip_stage || vi.vip_stage || vi.stage || '').toLowerCase();
      var member = /svip|super/.test(stage) ? 'SVIP' : ((isVip || /vip/.test(stage)) ? 'VIP' : '普通');
      return { nickname: nick, member: member };
    });
  }

  function accountProfile(platform) {
    if (!favCookieOf(platform)) return Promise.reject(favLoginError(platform));
    if (platform === 'wy') return wyAccountProfile();
    if (platform === 'tx') return txAccountProfile();
    if (platform === 'kg') return kgAccountProfile();
    if (platform === 'mg') return mgAccountProfile();
    if (platform === 'qs') return qsAccountProfile();
    if (platform === 'kw') return kwAccountProfile();
    return Promise.reject(new Error('未知平台'));
  }

  // ------- 相似歌曲（网易云 / QQ） -------
  function wySimiSongById(id, limit) {
    var url = 'https://music.163.com/api/v1/discovery/simiSong?songid=' + encodeURIComponent(id)
      + '&limit=' + (limit || 30) + '&offset=0';
    return fetchJson({
      url: url,
      headers: { 'User-Agent': UA, 'Referer': 'https://music.163.com/', 'Cookie': 'appver=2.0.2; os=pc; NMTID=00O' },
      timeout: 15000
    }).then(function (j) {
      if (!j) throw new Error('网易云相似歌曲没有返回');
      if (j.code != null && Number(j.code) !== 200) throw new Error('网易云相似歌曲返回 code=' + j.code);
      var list = pick(j, [['songs']], []);
      return (Array.isArray(list) ? list : []).map(wyNormalize).filter(Boolean).slice(0, limit || 30);
    });
  }

  function wySimilarByTrack(track, limit) {
    if (track && track.source === 'wy' && track.id) return wySimiSongById(track.id, limit);
    return searchBest('wy', track).then(function (hit) {
      if (!hit || !hit.id) throw new Error('网易云没有匹配到这首歌');
      return wySimiSongById(hit.id, limit);
    });
  }

  function txSongIdByMid(mid) {
    var payload = {
      comm: { ct: 24, format: 'json' },
      songinfo: {
        module: 'music.pf_song_detail_svr',
        method: 'get_song_detail_yqq',
        param: { song_mid: mid }
      }
    };
    return fetchJson({
      url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
      method: 'POST',
      headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      timeout: 15000
    }).then(function (j) {
      var id = asInt(pick(j, [['songinfo', 'data', 'track_info', 'id']], 0), 0);
      if (!id) throw new Error('QQ音乐未找到歌曲 ID');
      return id;
    });
  }

  function txSimiByTrack(track, limit) {
    var id = asInt(track && (track.songId || (track.raw && track.raw.id)), 0);
    var p;
    if (id > 0) p = Promise.resolve(id);
    else if (track && track.source === 'tx' && (track.songmid || track.id)) p = txSongIdByMid(track.songmid || track.id);
    else {
      p = searchBest('tx', track).then(function (hit) {
        var hid = asInt(hit && (hit.songId || (hit.raw && hit.raw.id) || hit.id), 0);
        if (!hid) throw new Error('QQ音乐没有匹配到这首歌');
        return hid;
      });
    }
    return p.then(function (songId) {
      var payload = {
        comm: { g_tk: 5381, format: 'json', inCharset: 'utf-8', outCharset: 'utf-8', notice: 0, platform: 'h5', needNewCode: 1 },
        simsongs: {
          module: 'rcmusic.similarSongRadioServer',
          method: 'get_simsongs',
          param: { songid: Number(songId) }
        }
      };
      return fetchJson({
        url: 'https://u.y.qq.com/cgi-bin/musicu.fcg',
        method: 'POST',
        headers: { 'User-Agent': UA, 'Referer': 'https://y.qq.com/', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        timeout: 15000
      }).then(function (j) {
        var code = j && j.simsongs && j.simsongs.code != null ? j.simsongs.code : (j && j.code);
        if (Number(code) !== 0) throw new Error('QQ音乐相似歌曲返回 code=' + code);
        var list = pick(j, [['simsongs', 'data', 'songInfoList']], []);
        return (Array.isArray(list) ? list : []).map(txNormalize).filter(Boolean).slice(0, limit || 30);
      });
    });
  }

  function similarSongs(track, limit) {
    limit = Math.max(5, Math.min(50, limit | 0 || 30));
    if (!track || (!track.title && !track.artist && !track.id && !track.songmid)) {
      return Promise.reject(new Error('没有可识别的当前曲目'));
    }
    if (track.source === 'tx') {
      return txSimiByTrack(track, limit).then(function (list) {
        if (list && list.length) return { platform: 'tx', tracks: list.slice(0, limit), fallback: false };
        return wySimilarByTrack(track, limit).then(function (wlist) {
          return { platform: 'wy', tracks: wlist.slice(0, limit), fallback: true };
        });
      }, function () {
        return wySimilarByTrack(track, limit).then(function (wlist) {
          return { platform: 'wy', tracks: wlist.slice(0, limit), fallback: true };
        });
      });
    }
    return wySimilarByTrack(track, limit).then(function (list) {
      return { platform: 'wy', tracks: list.slice(0, limit), fallback: false };
    });
  }

  NM.providers = {
    meta: META,
    order: ORDER,
    diag: diag,
    boards: BOARDS,
    loadBoard: loadBoard,
    loadBoards: loadBoards,
    comments: getComments,
    similarSongs: similarSongs,
    artistInfo: artistInfo,
    artistHotSongs: artistHotSongs,
    search: search,
    searchOne: searchOne,
    searchCollections: searchCollections,
    collectionTracks: collectionTracks,
    collectionPlatforms: COLLECTION_PLATFORMS,
    lyric: getLyric,
    lyricEx: getLyric,
    wordLyric: wordLyric,
    albumArtist: wyAlbumArtist,
    cover: wyCover,
    searchPlaylists: searchPlaylists,
    playlistTracks: playlistTracks,
    searchArtists: searchArtistsByPlatform,
    artistSongs: artistSongsAny,
    topPlaylists: topPlaylistsOf,
    topArtists: topArtistsOf,
    txUrl: txUrl,
    txUrlExact: txUrlExact,
    txApiUrl: txApiUrl,
    userPlaylists: userPlaylistsOf,
    userPlaylistTracks: userPlaylistTracksOf,
    favoriteEdit: favoriteEdit,
    accountProfile: accountProfile,
    normalize: { tx: txNormalize, wy: wyNormalize, kw: kwNormalize, kg: kgNormalize, mg: mgNormalize, qs: qsNormalize }
  };
})(window);
