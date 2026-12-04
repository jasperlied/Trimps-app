() => {
  const out = {};
  try { portalClicked(); } catch(e) { out.pc = String(e); }
  out.open = portalWindowOpen;
  try {
    const tz = document.querySelector('#targetZone'); if (tz) tz.value = window.__TZ || 300;
    allocatePerky(false);
  } catch(e) { out.perky = String(e).slice(0,300); }
  out.perks = {}; for (const k in game.portal) { const p = game.portal[k]; if (p && p.priceBase !== undefined && !p.locked) out.perks[k] = p.level + (p.levelTemp||0); }
  out.heLeft = game.resources.helium.owned;
  return out;
}
