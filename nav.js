// TEL 2.0 – ühine lehtede navigatsioon (ülemine must riba)
// Kasutus lehel:  <nav class="tn" id="tn"></nav>  ülemises ribas + <script src="nav.js"></script>
// Pärast sisselogimist: TelNav.roll(me.roll)  -> näitab ainult lubatud lehti
// 2FA (sql 57, 21.10): mfa.js peab laadima ENNE lehe skripti; nav.js on kõigil kontorilehtedel enne seda
if (!window.TelMFA && document.readyState === 'loading' && !document.querySelector('script[src*="mfa.js"]')) document.write('<script src="mfa.js?v=20261027"><\/script>');   // ?v= → brauser võtab uue versiooni kohe
// ühised abid (10.11): veateated, õiguse / ühenduse peatus, topeltklõpsu kaitse – yhine.js peab laadima ENNE lehe skripti
if (!window.TelYhine && document.readyState === 'loading' && !document.querySelector('script[src*="yhine.js"]')) document.write('<script src="yhine.js?v=20261116"><\/script>');
// infonupud ⓘ (22.10): abi.js – tekstid ühes kohas, lisab ⓘ ise
if (!document.querySelector('script[src$="abi.js"]')) { const s = document.createElement('script'); s.src = 'abi.js'; s.defer = true; document.head.appendChild(s); }
// tabelite tööriistad (27.10): veergude järjekord/laius/peitmine, vaated, valitud ridade kokkuvõte, klaviatuur – veerud.js
if (!document.querySelector('script[src$="veerud.js"]')) { const s = document.createElement('script'); s.src = 'veerud.js'; document.head.appendChild(s); }
(function () {
  // [fail, nimi, rollid kellele nähtav, rühm, peidus] – rühmad ja järjekord nagu avalehel; peidus = ei ole menüüs (ainult pealkiri)
  const O = ['admin', 'raamatupidaja'];
  const PAGES = [
    ['ulevaade.html', 'Ülevaade', O, 'Tootmine'],
    ['tootaja.html', 'Tööd', O, 'Tootmine'],
    ['tellimused.html', 'Tellimused', O, 'Tootmine'],
    ['ulevaade.html?vaade=allhange', 'Allhange', O, 'Tootmine'],
    ['ulevaade.html?vaade=alljonks', 'Alljonks', O, 'Tootmine'],
    ['tootaja.html?vaade=ladu', 'Ladu', O, 'Tootmine'],
    ['ajalugu.html', 'Ajalugu', O, 'Tootmine'],
    ['pakkumised.html', 'Pakkumised', ['admin'], 'Müük'],   // sql 69 (05.11): hinnapakkumised, ainult admin
    ['saatelehed.html', 'Saatelehed', O, 'Müük'],
    ['arved.html', 'Arved', O, 'Müük'],
    ['reklamatsioonid.html', 'Reklamatsioonid', O, 'Müük'],
    ['ostutellimused.html', 'Ostutellimused', O, 'Ost'],
    ['ostuarved.html', 'Ostuarved', O, 'Ost'],
    ['alljonks.html', 'Raha', O, 'Juhtimine', true],   // peidus suures menüüs – link Kontoris (admin.html) ja Alljonksi vaates
    ['aruanded.html', 'Aruanded', O, 'Juhtimine'],
    ['kvaliteet.html', 'Kvaliteet', O, 'Juhtimine'],   // 19.11: ISO 9001 teekaart
    ['ekraan.html', 'Tehase ekraan', O, 'Juhtimine'],   // sql 65: töökoja teler
    ['admin.html', 'Kontor', ['admin'], 'Juhtimine']
  ];
  const GROUPS = ['Tootmine', 'Müük', 'Ost', 'Juhtimine'];
  // kiirnupud (30.11): kasutaja valib menüüs ☆ – need lehed on ikoonidena ülaribal ☰ kõrval. Salvestub kasutaja juurde (kasutaja_seaded 'kiir'), algul rolli järgi.
  const IC = {
    'ulevaade.html': '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    'tootaja.html': '<path d="M14.7 6.3a4 4 0 0 0-5.3 5.2L3.5 17.4a1.4 1.4 0 0 0 0 2l1.1 1.1a1.4 1.4 0 0 0 2 0l5.9-5.9a4 4 0 0 0 5.2-5.3l-2.5 2.5-2.3-.4-.4-2.3z"/>',
    'tellimused.html': '<path d="M7 3h8l4 4v14H7z"/><path d="M15 3v4h4M10 12h6M10 16h6"/><path d="M4 7v14h3" opacity=".6"/>',
    'ulevaade.html?vaade=allhange': '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M3 20c0-3 2-5 4-5s3 1 5 1 3-1 5-1 4 2 4 5"/>',
    'ulevaade.html?vaade=alljonks': '<circle cx="8" cy="8" r="3"/><path d="M3 20c0-3 2.2-5 5-5s5 2 5 5"/><path d="M15 6h6M15 10h6M15 14h4"/>',
    'tootaja.html?vaade=ladu': '<path d="M3 9l9-5 9 5v11H3z"/><path d="M7 20v-7h10v7M7 16.5h10"/>',
    'ajalugu.html': '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4h4"/><path d="M12 7.5V12l3 2"/>',
    'pakkumised.html': '<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 15.5l5-5M10 10.5h.01M14 15.5h.01"/>',
    'saatelehed.html': '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    'arved.html': '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    'reklamatsioonid.html': '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
    'ostutellimused.html': '<path d="M3 4h2.5l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.4"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="17" cy="19.5" r="1.3"/>',
    'ostuarved.html': '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
    'aruanded.html': '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    'kvaliteet.html': '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    'ekraan.html': '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    'admin.html': '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'
  };
  const KIIR_VAIKE = { admin: ['ulevaade.html', 'tootaja.html', 'tellimused.html', 'saatelehed.html', 'arved.html'], raamatupidaja: ['arved.html', 'ostuarved.html', 'saatelehed.html', 'aruanded.html'] };
  const KIIR_LS = 'tel2.kiir';
  let kiir = null;   // null = pole valinud → rolli järgi (brauseris rolli kaupa meeles, et leht kohe õige oleks; õige väärtus tuleb andmebaasist)
  const kiirLs = () => { try { const v = JSON.parse(localStorage.getItem(KIIR_LS + '.' + role) || 'null'); return Array.isArray(v) ? v : null; } catch (e) { return null; } };
  const kiirList = () => (kiir || KIIR_VAIKE[role] || []).filter((f) => { const p = PAGES.find((x) => x[0] === f); return p && role && p[2].includes(role); });

  // Lehtede menüü on alati rippmenüü (☰ Praegune leht ▾); arvutis rühmad kõrvuti, telefonis üksteise all.
  const css = `
  .top a.brand { color: inherit; text-decoration: none; }
  .top .brand, .top button, .top small { white-space: nowrap; flex-shrink: 0; }
  .tn { position: relative; align-self: center; flex-shrink: 0; }
  .tn .tn-btn { display: flex; align-items: center; gap: 8px; font-weight: 600; }
  .tn .tn-car { font-style: normal; }
  .tn .tn-list { display: none; position: absolute; top: calc(100% + 10px); left: 0; z-index: 40; background: #161616; box-shadow: 0 12px 28px rgba(0,0,0,.35);
    grid-template-columns: repeat(4, auto); padding: 8px 0; }
  .tn.open .tn-list { display: grid; }
  .tn .tn-g { display: flex; flex-direction: column; padding: 0 4px; min-width: 170px; }
  .tn .tn-g + .tn-g { border-left: 1px solid #333; }
  .tn .tn-g b { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: #8D8D8D; padding: 8px 14px 4px; }
  .tn a { display: flex; align-items: center; height: 40px; padding: 0 14px; color: #C6C6C6; text-decoration: none; font-size: 14px; white-space: nowrap; border-left: 3px solid transparent; }
  .tn a[hidden] { display: none; }   /* rolli järgi peidetud leht (display:flex tühistas muidu hidden-atribuudi) */
  .tn a:hover { color: #fff; background: #262626; }
  .tn a.on { color: #fff; font-weight: 600; background: #262626; border-left-color: #0F62FE; }
  .tn a:focus-visible, .tn .tn-btn:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }
  .tn .tn-g.empty { display: none; }
  /* kiirnupud ☰ kõrval + ☆ menüüs */
  .tn .tn-row { display: flex; align-items: stretch; }
  .tn .tn-row a { flex-grow: 1; }
  .tn .tn-st { width: 34px; border: 0; background: transparent; color: #6F6F6F; font-size: 16px; cursor: pointer; flex-shrink: 0; padding: 0; }
  .tn .tn-st:hover { color: #F1C21B; background: #262626; }
  .tn .tn-st.on { color: #F1C21B; }
  .tn .tn-row[hidden] { display: none; }
  .tn-kiir { display: flex; align-self: stretch; align-items: stretch; gap: 0; min-width: 0; overflow: hidden; flex-shrink: 1; margin-left: 4px; }
  .tn-kiir a { display: flex; align-items: center; gap: 7px; padding: 0 11px; color: #C6C6C6; text-decoration: none; font-size: 13px; font-weight: 500; white-space: nowrap; border-bottom: 3px solid transparent; }
  .tn-kiir a:hover, .tn-kiir a:focus-visible { color: #fff; background: #262626; outline: none; }
  .tn-kiir a.on { color: #fff; border-bottom-color: #0F62FE; }
  .tn-kiir svg { width: 18px; height: 18px; flex-shrink: 0; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
  @media (max-width: 1200px) { .tn-kiir a span { display: none; } .tn-kiir a { padding: 0 9px; } }
  @media (max-width: 600px) { .tn-kiir a:nth-child(n+4) { display: none; } .tn-kiir a { padding: 0 7px; } .tn-kiir { margin-left: 0; } }
  /* Avaleht: maja ikoon ja kiri all (nagu Tööde lehel), "Logi välja" ees */
  .top a.tn-home { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; align-self: stretch; padding: 0 10px; color: #C6C6C6; text-decoration: none; flex-shrink: 0; font-size: 10.5px; font-weight: 600; }
  .top a.tn-home:hover, .top a.tn-home:focus-visible { color: #fff; background: #262626; outline: none; }
  .top a.tn-home svg, .top button.tn-ref svg { width: 20px; height: 20px; }
  .top button.tn-ref { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; align-self: stretch; height: auto; min-height: 0; padding: 0 10px; margin: 0;
    border: 0; border-radius: 0; background: transparent; color: #C6C6C6; font: 600 10.5px/1.2 'IBM Plex Sans', system-ui, sans-serif; flex-shrink: 0; cursor: pointer; }
  .top button.tn-ref:hover, .top button.tn-ref:focus-visible { color: #fff; background: #262626; outline: none; }
  .top button.tn-ref:disabled { opacity: .5; }
  /* Logi välja (23.10): sama kuju nagu Avaleht – ikoon + kiri, ei kao telefonis ekraanilt välja */
  .top button.tn-out { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; align-self: stretch; height: auto; min-height: 0; padding: 0 10px; margin: 0;
    border: 0; border-radius: 0; background: transparent; color: #C6C6C6; font: 600 10.5px/1.2 'IBM Plex Sans', system-ui, sans-serif; flex-shrink: 0; cursor: pointer; }
  .top button.tn-out:hover, .top button.tn-out:focus-visible { color: #fff; background: #262626; outline: none; }
  .top button.tn-out svg { width: 20px; height: 20px; }
  @media (max-width: 480px) { .top button.tn-out span.lng, .top .abi-i { display: none; } .top a.tn-home, .top button.tn-out, .top button.tn-ref { padding: 0 7px; } .top button.tn-ref span { display: none; } }
  @media (min-width: 481px) { .top button.tn-out span.lh { display: none; } }
  @media (max-width: 700px) { .tn .tn-list { grid-template-columns: 1fr; min-width: 230px; max-height: calc(100dvh - 80px); overflow-y: auto; }
    .tn .tn-g + .tn-g { border-left: none; border-top: 1px solid #333; } }
  @media (max-width: 600px) { .top .brand { display: none; } }   /* telefonis asendab Avaleht "TEL 2.0" lingi */
  @media (max-width: 480px) { .tn .tn-car { display: none; } .tn .tn-btn { gap: 6px; } }
  `;

  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const vaade = new URLSearchParams(location.search).get('vaade');
  const here = vaade ? file + '?vaade=' + vaade.toLowerCase() : file;   // nt ulevaade.html?vaade=allhange = oma menüüpunkt
  let nav, top, role = null;

  // el = menüü koht (vaikimisi #tn ülaribal .top sees). Tööde lehel (oma ülariba, 30.11) annab leht koha ise: TelNav.ehita(el) – siis ainult ☰ + kiirnupud.
  function build(el) {
    if (nav) return;
    nav = el || document.getElementById('tn');
    if (!nav) return;
    top = nav.closest('.top');
    if (!document.getElementById('tnCss')) { const st = document.createElement('style'); st.id = 'tnCss'; st.textContent = css; document.head.appendChild(st); }
    const cur = PAGES.find((p) => p[0] === here);
    nav.setAttribute('aria-label', 'Lehed');
    nav.innerHTML = '<button type="button" class="tn-btn" aria-expanded="false" aria-haspopup="true">☰ <span>' + (cur ? cur[1] : 'Lehed') + '</span><i class="tn-car">▾</i></button>' +
      '<div class="tn-list">' + GROUPS.map((g) => '<div class="tn-g" data-g="' + g + '"><b>' + g + '</b>' + PAGES.filter((p) => p[3] === g && !p[4]).map((p) =>
        '<div class="tn-row" data-row="' + p[0] + '"><a href="' + p[0] + '" data-p="' + p[0] + '"' + (p[0] === here ? ' class="on" aria-current="page"' : '') + '>' + p[1] + '</a>' +
        '<button type="button" class="tn-st" data-st="' + p[0] + '" aria-label="Kiirnupp ülaribal: ' + p[1] + '">☆</button></div>').join('') + '</div>').join('') + '</div>';
    const kz = document.createElement('div'); kz.className = 'tn-kiir'; kz.id = 'tnKiir'; nav.after(kz);
    nav.querySelector('.tn-list').addEventListener('click', (e) => {   // ☆ = lisa / eemalda kiirnupp (menüü jääb lahti)
      const b = e.target.closest('[data-st]'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const f = b.dataset.st, cur = kiirList();
      kiir = cur.includes(f) ? cur.filter((x) => x !== f) : PAGES.map((x) => x[0]).filter((x) => x === f || cur.includes(x));   // järjekord nagu menüüs
      kiirSalvesta(); kiirJoonista();
    });
    // värskenda (30.11): väike ikoon Avalehe kõrval. Leht võib anda oma värskenduse (window.TelVarskenda, nt ainult andmed uuesti), muidu laetakse leht uuesti.
    // Lehe oma "Värskenda" nupp (#refresh, Ülevaade) muudetakse samaks ikooniks – töötab edasi lehe enda loogikaga.
    if (top && !top.querySelector('.tn-ref')) {
      const ic = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"/></svg><span>Värskenda</span>';
      let r = top.querySelector('#refresh');
      if (r) { r.classList.add('tn-ref'); r.innerHTML = ic; r.title = 'Värskenda andmed'; }
      else {
        r = document.createElement('button'); r.type = 'button'; r.className = 'tn-ref'; r.title = 'Värskenda andmed'; r.innerHTML = ic;
        r.addEventListener('click', () => { if (typeof window.TelVarskenda === 'function') window.TelVarskenda(); else location.reload(); });
      }
      const lo0 = top.querySelector('#logout'); if (lo0) lo0.before(r); else top.appendChild(r);
    }
    if (top && !top.querySelector('.tn-home')) {
      const h = document.createElement('a'); h.className = 'tn-home'; h.href = 'index.html?menyy'; h.title = 'Avaleht';
      h.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 11l8-7 8 7M6 9.5V20h12V9.5"/></svg><span>Avaleht</span>';
      const lo = top.querySelector('#logout'); if (lo) lo.before(h); else top.appendChild(h);
    }
    const lo = top && top.querySelector('#logout');
    if (lo && !lo.classList.contains('tn-out')) {
      lo.classList.add('tn-out'); lo.title = 'Logi välja';
      lo.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11"/></svg><span class="lng">Logi välja</span><span class="lh">Välja</span>';
    }
    if (top) top.querySelectorAll('a.brand[href="index.html"]').forEach((a) => { a.href = 'index.html?menyy'; });   // avalehe nupp = menüü (ilma ?menyy suunab avaleht rolli järgi)
    const btn = nav.querySelector('.tn-btn');
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!nav.classList.contains('open')); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    apply();
  }
  function setOpen(v) { nav.classList.toggle('open', v); nav.querySelector('.tn-btn').setAttribute('aria-expanded', v ? 'true' : 'false'); }
  function apply() {
    if (!nav) return;
    nav.querySelectorAll('.tn-row').forEach((row) => {
      const p = PAGES.find((x) => x[0] === row.dataset.row);
      row.hidden = !role || !p[2].includes(role);
    });
    nav.querySelectorAll('.tn-g').forEach((g) => g.classList.toggle('empty', !g.querySelector('.tn-row:not([hidden])')));
    kiirJoonista();
  }
  function kiirJoonista() {
    const kz = document.getElementById('tnKiir'); if (!kz || !nav) return;
    const L = kiirList();
    kz.innerHTML = L.map((f) => { const p = PAGES.find((x) => x[0] === f);
      return '<a href="' + f + '"' + (f === here ? ' class="on" aria-current="page"' : '') + ' title="' + p[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[f] || '') + '</svg><span>' + p[1] + '</span></a>'; }).join('');
    nav.querySelectorAll('[data-st]').forEach((b) => { const on = L.includes(b.dataset.st); b.classList.toggle('on', on); b.textContent = on ? '★' : '☆'; b.title = on ? 'Eemalda ülaribalt' : 'Lisa ülaribale kiirnupuks'; });
  }
  const kiirSb = () => { try { return typeof sb !== 'undefined' && sb && sb.from ? sb : null; } catch (e) { return null; } };   // lehe supabase klient
  let kiirT = null;
  function kiirSalvesta() {
    try { localStorage.setItem(KIIR_LS + '.' + role, JSON.stringify(kiir)); } catch (e) { /* */ }
    const c = kiirSb(); if (!c) return;
    clearTimeout(kiirT); kiirT = setTimeout(() => { c.from('kasutaja_seaded').upsert({ voti: 'kiir', vaartus: kiir }, { onConflict: 'profiil_id,voti' }).then(() => {}, () => {}); }, 400);
  }
  async function kiirLae() {   // teises arvutis / telefonis tehtud valik (sql 66)
    const c = kiirSb(); if (!c) return;
    try {
      const { data, error } = await c.from('kasutaja_seaded').select('vaartus').eq('voti', 'kiir').maybeSingle();
      if (error || !data || !Array.isArray(data.vaartus)) return;
      if (JSON.stringify(data.vaartus) === JSON.stringify(kiir)) return;
      kiir = data.vaartus; try { localStorage.setItem(KIIR_LS + '.' + role, JSON.stringify(kiir)); } catch (e) { /* */ }
      kiirJoonista();
    } catch (e) { /* võrguviga – jääb brauseri valik */ }
  }

  window.TelNav = { roll(r) { const uus = role !== r; role = r; if (uus) kiir = kiirLs(); apply(); if (uus) kiirLae(); }, ehita(el) { build(el); } };
  // kuupäevad eesti kujul (pp.kk.aaaa) kõigil lehtedel, kus see menüü on
  if (!window.TelKP && !document.querySelector('script[src^="kuupaev.js"]')) { const k = document.createElement('script'); k.src = 'kuupaev.js'; document.head.appendChild(k); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => build()); else build();
})();
