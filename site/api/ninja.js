// poe.ninja 시세를 한 번에 모아서 도우미 프로그램에 전달해요.
// poe.ninja 안내대로 프로그램이 직접 부르지 않고 여기(서버)를 거치고, 30분씩 저장해 둬요.
const UA = 'PoE2Helper/0.7 (+https://poe2-helper.vercel.app)';
const BASE = 'https://poe.ninja/poe2/api/economy';
const EXCHANGE = ['Currency', 'Fragments', 'Abyss', 'UncutGems', 'LineageSupportGems', 'Essences', 'SoulCores', 'Idols', 'Runes', 'Ritual', 'Expedition', 'Delirium', 'Breach', 'Verisium'];
const UNIQUES = ['UniqueWeapons', 'UniqueArmours', 'UniqueAccessories', 'UniqueFlasks', 'UniqueCharms', 'UniqueJewels', 'UniqueSanctumRelics', 'UniqueTablets', 'PrecursorTablets'];

async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}

module.exports = async (req, res) => {
  try {
    const leagues = await get(BASE + '/leagues');
    const list = Array.isArray(leagues) ? leagues : (leagues.leagues || leagues.result || []);
    const want = (req.query && req.query.league) || '';
    const lg = list.find((l) => l.id === want || l.name === want) || list[0];
    if (!lg) throw new Error('no league');
    const q = (t) => '?league=' + encodeURIComponent(lg.id) + '&type=' + t;

    const out = { league: lg.name || lg.id, leagueId: lg.id, primary: null, divine: null, items: {}, uniques: {}, updated: new Date().toISOString(), errors: [] };

    const ex = await Promise.allSettled(EXCHANGE.map((t) => get(BASE + '/exchange/current/overview' + q(t)).then((d) => [t, d])));
    for (const r of ex) {
      if (r.status !== 'fulfilled') { out.errors.push(String(r.reason && r.reason.message || r.reason)); continue; }
      const [cat, d] = r.value;
      const core = d.core || {};
      if (!out.primary && core.primary) out.primary = core.primary;
      const names = {};
      const arr = Array.isArray(core.items) ? core.items : Object.values(core.items || {});
      for (const it of arr) if (it && it.id) names[it.id] = { name: it.name, icon: it.image || it.icon };
      for (const it of (d.items || [])) if (it && it.id && !names[it.id]) names[it.id] = { name: it.name, icon: it.image || it.icon };
      for (const l of (d.lines || [])) {
        const n = names[l.id] || {};
        const name = n.name || l.name || l.id;
        out.items[name] = { id: l.id, v: l.primaryValue, cat, icon: n.icon || undefined };
        if (l.id === 'divine') out.divine = l.primaryValue;
      }
    }

    const un = await Promise.allSettled(UNIQUES.map((t) => get(BASE + '/stash/current/item/overview' + q(t)).then((d) => [t, d])));
    for (const r of un) {
      if (r.status !== 'fulfilled') { out.errors.push(String(r.reason && r.reason.message || r.reason)); continue; }
      const [cat, d] = r.value;
      for (const l of (d.lines || [])) {
        if (!l.name || l.corrupted) continue;
        const cur = out.uniques[l.name];
        // 같은 이름이 여러 개면 매물이 가장 많은 것을 기준으로 해요
        if (!cur || (l.listingCount || 0) > (cur.n || 0)) out.uniques[l.name] = { v: l.primaryValue, n: l.listingCount || 0, base: l.baseType, cat };
      }
    }

    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).json(out);
  } catch (e) {
    res.setHeader('Cache-Control', 's-maxage=120');
    res.status(502).json({ error: String(e && e.message || e) });
  }
};
