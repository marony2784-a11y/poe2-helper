// 도우미 프로그램이 받아 가는 /builds.json 을 만들어요.
// 추천 빌드(builds-base.json, 예약 작업이 채움) + 한국 유저가 올린 빌드(Supabase)를 합쳐서 보내요.
// 유저 빌드를 못 받아도 추천 빌드는 그대로 보내요.
const SB_URL = 'https://ihsuvoqzxmkvontntzia.supabase.co';
const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imloc3V2b3F6eG1rdm9udG50emlhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwNDQyMDUsImV4cCI6MjExMjYyMDIwNX0.p-XkgXwLPNEMZIkeKs9snLr3abu8VZbk_1TG-bxXMtc'; // 공개용(anon) 키
const SITE = 'https://poe2-helper.vercel.app';

async function withTimeout(p, ms) {
  let t; const to = new Promise((_, rej) => { t = setTimeout(() => rej(new Error('timeout')), ms); });
  try { return await Promise.race([p, to]); } finally { clearTimeout(t); }
}

module.exports = async (req, res) => {
  const host = (req.headers && req.headers.host) ? 'https://' + req.headers.host : SITE;
  let base;
  try {
    const r = await withTimeout(fetch(host + '/builds-base.json'), 5000);
    if (!r.ok) throw new Error('base ' + r.status);
    base = await r.json();
  } catch (e) {
    try { const r = await withTimeout(fetch(SITE + '/builds-base.json'), 5000); base = await r.json(); }
    catch { res.statusCode = 502; res.setHeader('Content-Type', 'application/json; charset=utf-8'); return res.end('{"error":"base"}'); }
  }
  try {
    const r = await withTimeout(fetch(SB_URL + '/rest/v1/rpc/builds_for_app', {
      method: 'POST',
      headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_per: 5 })
    }), 4000);
    if (r.ok) {
      const users = await r.json();
      for (const c of base.classes || []) {
        const mine = users.filter((u) => u.cls === c.id);
        for (const u of mine) {
          c.builds.push({
            name: u.name,
            asc: u.asc_name || '',
            skill: u.skill || '',
            tags: ['한국 유저'].concat((u.tags || []).slice(0, 3)),
            desc: u.descr || '',
            pob: u.pob,
            guide: u.guide || (SITE + '/builds#b=u' + u.id),
            author: u.nick + (u.likes ? ' · 추천 ' + u.likes : ''),
            user: true,
            id: 'u' + u.id
          });
        }
      }
    }
  } catch (e) { /* 유저 빌드는 빼고 보내요 */ }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=600');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(base));
};
