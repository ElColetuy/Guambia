/* Presentación personalizable.
   ?empresa=Nombre&rubro=barberia cambia el nombre, las pantallas y la demo. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const laminas = [...document.querySelectorAll('#escena > section')];
  const RUBROS = [...$('#a-rubro').options].map(o => o.value);
  const q = new URLSearchParams(location.search);
  let empresa = (q.get('empresa') || '').trim().slice(0, 40);
  let rubro = RUBROS.includes(q.get('rubro')) ? q.get('rubro') : 'taller';
  let i = Math.max(0, laminas.findIndex(s => '#' + s.id === location.hash));

  function link() { const p = new URLSearchParams(); if (empresa) p.set('empresa', empresa); p.set('rubro', rubro); return `?${p}`; }
  function personalizar() {
    document.querySelectorAll('[data-empresa]').forEach(e => { e.textContent = empresa || 'tu emprendimiento'; });
    document.querySelectorAll('[data-r]').forEach(e => { e.src = `img/${rubro}-${e.dataset.r}.webp`; });
    const p = new URLSearchParams({ rubro }); if (empresa) p.set('negocio', empresa);
    document.querySelectorAll('a[href*="demo/"]').forEach(a => { a.href = `../demo/?${p}`; a.target = '_blank'; a.rel = 'noopener'; });
    document.title = `${empresa ? `Propuesta para ${empresa}` : 'Propuesta: web con reservas'} | Guambia Software`;
    $('#a-empresa').value = empresa; $('#a-rubro').value = rubro;
  }
  function ver(n) {
    i = Math.min(laminas.length - 1, Math.max(0, n));
    laminas.forEach((s, k) => { s.classList.toggle('activa', k === i); s.setAttribute('aria-hidden', k !== i); });
    $('#num').textContent = `${i + 1} / ${laminas.length}`; $('#ant').disabled = i === 0; $('#sig').disabled = i === laminas.length - 1;
    $('#nota').textContent = laminas[i].querySelector('aside').textContent;
    history.replaceState(null, '', `${location.search}#${laminas[i].id}`);
  }
  function escalar() {
    const w = innerWidth, h = innerHeight - 52, e = Math.min(w / 1920, h / 1080);
    $('#escena').style.transform = `translate(${-960 * e}px, ${(h - 1080 * e) / 2}px) scale(${e})`;
  }
  addEventListener('resize', escalar);
  addEventListener('keydown', e => {
    if ($('#ajustes').open || e.target.closest('button, a') && e.key === ' ') return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); ver(i + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); ver(i - 1); }
    if (e.key === 'Home') ver(0); if (e.key === 'End') ver(laminas.length - 1);
    if (e.key.toLowerCase() === 'n') $('#verNotas').click();
  });
  let x0 = null;
  $('#escena').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  $('#escena').addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) ver(i + (d < 0 ? 1 : -1)); });
  $('#ant').addEventListener('click', () => ver(i - 1)); $('#sig').addEventListener('click', () => ver(i + 1));
  $('#pdf').addEventListener('click', () => print());
  $('#verNotas').addEventListener('click', e => { const n = $('#nota'); n.hidden = !n.hidden; e.currentTarget.setAttribute('aria-pressed', !n.hidden); });
  $('#abrir').addEventListener('click', () => { $('#ajustes').returnValue = ''; $('#ajustes').showModal(); });
  $('#ajustes').addEventListener('close', () => {
    const v = $('#ajustes').returnValue; if (!v) { personalizar(); return; }
    empresa = $('#a-empresa').value.trim(); rubro = $('#a-rubro').value; personalizar();
    history.replaceState(null, '', `${link()}#${laminas[i].id}`);
    if (v === 'copiar') navigator.clipboard?.writeText(new URL(link(), location.href.split(/[?#]/)[0]).href).catch(() => {});
  });
  personalizar(); escalar(); ver(i);
})();
