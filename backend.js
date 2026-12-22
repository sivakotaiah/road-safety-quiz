/* Saving and loading results. Works with Supabase, Google Apps Script, any REST server, or nothing.
   If a player is offline, the result is kept on their device and sent the next time they open the quiz. */
window.Backend = (() => {
  const C = window.QUIZ_CONFIG || {};
  const QKEY = 'rsq-pending';
  const FIELDS = ['pid', 'name', 'mandal', 'role', 'lang', 'score', 'total', 'pct', 'asked', 'wrong'];

  const pick = r => Object.fromEntries(FIELDS.map(k => [k, r[k]]));
  const sb = (path, body, extra) => fetch(C.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + path, {
    method: 'POST',
    headers: Object.assign({ apikey: C.supabaseAnonKey, Authorization: 'Bearer ' + C.supabaseAnonKey, 'Content-Type': 'application/json' }, extra || {}),
    body: JSON.stringify(body)
  });

  async function send(row) {
    const r = pick(row);
    let res;
    if (C.backend === 'supabase') {
      res = await sb('results', r, { Prefer: 'return=minimal' });
    } else if (C.backend === 'appsscript') {
      // text/plain avoids a CORS preflight, which Apps Script does not answer
      res = await fetch(C.appsScriptUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(r) });
    } else if (C.backend === 'rest') {
      res = await fetch(C.restSubmitUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(r) });
    } else {
      return 'none';
    }
    if (!res.ok) throw new Error('Save failed: ' + res.status);
    if (C.backend === 'appsscript') { const j = await res.json().catch(() => ({})); if (!j.ok) throw new Error('Save failed'); }
    return 'saved';
  }

  const queue = () => { try { return JSON.parse(localStorage.getItem(QKEY) || '[]') } catch (e) { return [] } };
  const setQueue = q => { try { localStorage.setItem(QKEY, JSON.stringify(q.slice(-20))) } catch (e) {} };

  async function submit(row) {
    try { return await send(row) }
    catch (e) { setQueue(queue().concat([row])); throw e }
  }

  async function flush() {
    const q = queue(); if (!q.length) return;
    const left = [];
    for (const r of q) { try { await send(r) } catch (e) { left.push(r) } }
    setQueue(left);
  }

  // Returns every result as [{pid,name,mandal,role,lang,score,total,pct,asked,wrong,created_at}]
  async function fetchAll(key) {
    if (C.backend === 'supabase') {
      const out = []; let off = 0;
      for (;;) {
        const res = await sb('rpc/get_results', { dash_key: key, off });
        if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? 'key' : 'load');
        const page = await res.json();
        out.push(...page);
        if (page.length < 1000) break;
        off += 1000;
      }
      return out;
    }
    let url;
    if (C.backend === 'appsscript') url = C.appsScriptUrl + '?key=' + encodeURIComponent(key);
    else if (C.backend === 'rest') url = C.restResultsUrl + (C.restResultsUrl.includes('?') ? '&' : '?') + 'key=' + encodeURIComponent(key);
    else return [];
    const res = await fetch(url);
    if (!res.ok) throw new Error('load');
    const data = await res.json();
    if (data && data.error) throw new Error('key');
    return data;
  }

  return { submit, flush, fetchAll, mode: C.backend };
})();
