/* Demo de web con reservas — Guambia Software
   Todo corre en el navegador: las reservas se guardan en localStorage y el
   pago es simulado. En la web de un cliente real, estas mismas pantallas se
   conectan a una base de datos y a Mercado Pago. */
(() => {
  'use strict';

  // ---------- Configuración ----------
  const params = new URLSearchParams(location.search);
  const rubro = Object.hasOwn(window.RUBROS, params.get('rubro')) ? params.get('rubro') : 'taller';
  const R = { ...window.RUBROS[rubro] };
  const propio = (params.get('negocio') || '').trim().slice(0, 40);
  if (propio) {
    R.negocio = propio;
    const letras = propio.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
    if (letras.length >= 3) R.codigo = letras.slice(0, 3);
  }
  document.documentElement.dataset.rubro = rubro;
  document.title = `${R.negocio} | Demo de Guambia Software`;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = n => '$' + Math.round(n).toLocaleString('es-UY');
  const servicio = id => R.servicios.find(s => s.id === id);
  const plural = n => `${n} ${n === 1 ? R.unidad : R.unidades}`;
  const vista = $('#vista');

  const iconos = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    izq: '<path d="M15 5l-7 7 7 7"/>', der: '<path d="M9 5l7 7-7 7"/>',
    agenda: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>',
    candado: '<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>'
  };
  const icono = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${iconos[n]}</svg>`;

  // ---------- Fechas (siempre en hora local) ----------
  const dos = n => String(n).padStart(2, '0');
  const clave = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const deClave = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d); };
  const sumar = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const momento = (k, h) => { const d = deClave(k); const [hh, mm] = h.split(':').map(Number); d.setHours(hh, mm, 0, 0); return d; };
  const fechaLarga = k => deClave(k).toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' });
  const fechaCorta = k => deClave(k).toLocaleDateString('es-UY', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  const hoy = () => clave(new Date());
  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

  // ---------- Datos ----------
  const LLAVE = `guambia-demo-v1-${rubro}`;
  const azar = semilla => { let h = 2166136261; for (const c of semilla) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  const nuevoCodigo = () => { const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 4; i++) s += abc[Math.floor(Math.random() * abc.length)]; return `${R.codigo}-${s}`; };

  function ejemplos() {
    const gente = ['Valentina R.', 'Martín S.', 'Lucía P.', 'Federico A.', 'Camila G.', 'Joaquín M.', 'Florencia D.', 'Andrés T.', 'Sofía B.', 'Nicolás V.', 'Paula F.'];
    const lista = []; let i = 0;
    for (let n = 0; n < 12 && i < gente.length; n++) {
      const d = sumar(new Date(), n); if (R.cerrado.includes(d.getDay())) continue;
      const k = clave(d); const cuantas = [3, 2, 1][lista.length % 3 === 0 ? 0 : lista.length % 2 ? 1 : 2];
      const libres = [...R.horarios].sort((a, b) => azar(k + a) - azar(k + b)).slice(0, cuantas);
      for (const hora of libres) {
        if (i >= gente.length) break;
        const s = R.servicios[i % R.servicios.length]; const senia = i % 3 === 1;
        lista.push({ codigo: `${R.codigo}-E${dos(i + 1)}`, ejemplo: true, servicio: s.id, pack: false, extras: [], nombre: gente[i], email: '', telefono: '', nota: '', direccion: '', total: s.precio, pagado: senia ? Math.round(s.precio * .3) : s.precio, estado: 'confirmada', turnos: [{ fecha: k, hora }] });
        i++;
      }
    }
    return lista;
  }

  let enMemoria = null;
  function leer() {
    let db = enMemoria;
    try { db = JSON.parse(localStorage.getItem(LLAVE)) || db; } catch (e) { /* sin almacenamiento: queda en memoria */ }
    if (!db || !Array.isArray(db.reservas)) db = { dia: '', reservas: [], bloqueos: [] };
    if (db.dia !== hoy()) { db = { dia: hoy(), reservas: [...db.reservas.filter(r => !r.ejemplo), ...ejemplos()], bloqueos: db.bloqueos || [] }; guardar(db); }
    return db;
  }
  function guardar(db) { enMemoria = db; try { localStorage.setItem(LLAVE, JSON.stringify(db)); } catch (e) { /* idem */ } }
  function cambiar(fn) { const db = leer(); const r = fn(db); guardar(db); return r; }

  const ocupado = (db, k, h) => db.reservas.some(r => r.estado !== 'cancelada' && r.turnos.some(t => t && t.fecha === k && t.hora === h));
  const bloqueado = (db, k, h) => db.bloqueos.includes(`${k} ${h}`);
  function libres(k, db = leer()) {
    const d = deClave(k); if (R.cerrado.includes(d.getDay()) || k < hoy() || d > sumar(new Date(), 60)) return [];
    const limite = Date.now() + 2 * 3600e3;
    return R.horarios.filter(h => momento(k, h).getTime() > limite && !ocupado(db, k, h) && !bloqueado(db, k, h));
  }
  const seCambia = t => t && momento(t.fecha, t.hora).getTime() - Date.now() > 24 * 3600e3;

  // ---------- Presupuesto ----------
  const vacio = () => ({ paso: 1, servicio: null, pack: false, extras: [], fecha: null, hora: null, tramo: null, nombre: '', email: '', telefono: '', direccion: '', nota: '', acepta: false, pago: 'total', aviso: '' });
  let P = vacio();
  function cuenta(p) {
    const s = servicio(p.servicio); if (!s) return { lineas: [], total: 0 };
    const n = p.pack ? R.pack.cantidad : 1; const lineas = [[p.pack ? `${s.nombre} × ${n}` : s.nombre, s.precio * n]];
    for (const id of p.extras) { const e = R.extras.find(x => x.id === id); if (e) lineas.push([p.pack ? `${e.nombre} × ${n}` : e.nombre, e.precio * n]); }
    if (p.pack) lineas.push([`Descuento por pack (${Math.round(R.pack.descuento * 100)}%)`, -Math.round(s.precio * n * R.pack.descuento)]);
    return { lineas, total: lineas.reduce((a, l) => a + l[1], 0) };
  }
  const conDireccion = p => p.extras.some(id => R.extras.find(e => e.id === id)?.direccion);

  // ---------- Piezas ----------
  function avisoHTML() {
    const link = k => { const q = new URLSearchParams({ rubro: k }); if (propio) q.set('negocio', propio); return `?${q}`; };
    $('#aviso').innerHTML = `<p><a class="aviso__marca" href="../reservas.html">Guambia Software</a> <span>Demo: pagos simulados. Tus datos quedan en tu navegador.</span></p>
      <nav aria-label="Rubros de la demo">${Object.entries(window.RUBROS).map(([k, r]) => `<a href="${esc(link(k))}" ${k === rubro ? 'aria-current="true"' : ''}>${esc(r.etiqueta)}</a>`).join('')}</nav>
      <a class="aviso__panel" href="#/panel">Panel del negocio</a>`;
  }
  function cabezaHTML(ruta) {
    $('#cabeza').innerHTML = `<a class="marca" href="#/">${esc(R.negocio)}</a>
      <nav aria-label="Principal"><a href="#/" data-ir="servicios">Servicios</a><a href="#/" data-ir="como">Cómo reservar</a><a href="#/mi-reserva" ${ruta === 'mi-reserva' ? 'aria-current="page"' : ''}>Mi reserva</a></nav>
      <a class="boton boton--fuerte" href="#/reservar">Reservar</a>`;
  }
  $('#pie').innerHTML = `<p class="marca">${esc(R.negocio)}</p><p>Negocio de ejemplo. Los precios, nombres y horarios son inventados.</p><p>Hecho por <a href="../reservas.html">Guambia Software</a></p>`;

  // ---------- Inicio ----------
  function inicio() {
    const p = R.pack; const s0 = R.servicios[0]; const ahorro = Math.round(s0.precio * p.cantidad * p.descuento);
    vista.innerHTML = `
      <section class="hero"><img src="img/${R.hero}" alt="" width="1680" height="1050" fetchpriority="high" />
        <div class="hero__texto"><h1>${esc(R.titular)}</h1><p>${esc(R.bajada)}</p>
        <div class="fila"><a class="boton boton--claro" href="#/reservar">Ver horarios libres</a><a class="enlace" href="#/mi-reserva">Ya tengo una reserva</a></div></div></section>
      <div><section class="banda" id="servicios"><h2>Servicios</h2><div class="servicios">${R.servicios.map(s => `
        <article class="servicio"><img src="img/${s.foto}" alt="${esc(s.alt)}" width="960" height="600" loading="lazy" />
          <h3>${esc(s.nombre)}</h3><p>${esc(s.texto)}</p>
          <p class="servicio__datos"><span>${icono('reloj')}${s.min} min</span><b>${plata(s.precio)}</b></p>
          <button class="boton" type="button" data-reservar="${s.id}">Reservar<span class="solo-lector"> ${esc(s.nombre)}</span></button></article>`).join('')}</div></section>
      <section class="banda banda--color"><div class="pack"><h2>Pack de ${p.cantidad} ${esc(R.unidades)}, ${Math.round(p.descuento * 100)}% menos</h2>
        <p>Pagás una vez, agendás ${esc(R.primera)} ahora y el resto cuando quieras. Con ${esc(s0.nombre.toLowerCase())} te ahorrás ${plata(ahorro)}.</p>
        <button class="boton boton--claro" type="button" data-reservar="${s0.id}" data-pack>Armar mi pack</button></div></section>
      <section class="banda" id="como"><h2>Cómo reservar</h2><ol class="pasos">
        <li><h3>Elegís</h3><p>El servicio y los extras. El presupuesto se arma solo.</p></li>
        <li><h3>Agendás</h3><p>Ves los horarios libres de verdad y te quedás con uno.</p></li>
        <li><h3>Pagás</h3><p>El total o una seña del 30%, con Mercado Pago.</p></li>
        <li><h3>Gestionás</h3><p>Con tu código cambiás o cancelás hasta 24 horas antes.</p></li></ol></section>
      <section class="banda banda--suave"><h2>Preguntas</h2><div class="dudas">
        ${[...R.dudas, ['¿Puedo cambiar el horario?', 'Sí, desde “Mi reserva”, hasta 24 horas antes y sin costo.'], ['¿Tengo que pagar todo por adelantado?', 'No. Podés pagar una seña del 30% y el resto el día del turno.']].map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
      <a class="flotante boton boton--fuerte" href="#/reservar">Reservar</a></div>`;
    $$('[data-reservar]').forEach(b => b.addEventListener('click', () => { P = { ...vacio(), servicio: b.dataset.reservar, pack: b.hasAttribute('data-pack') }; location.hash = '#/reservar'; }));
  }

  // ---------- Calendario (reserva y reprogramación) ----------
  // Muestra cinco semanas corridas desde la semana actual, así a fin de mes
  // no queda un calendario casi vacío.
  const lunes = d => sumar(d, -((d.getDay() + 6) % 7));
  const primerTramo = () => clave(lunes(new Date()));
  const moverTramo = (k, n) => clave(sumar(deClave(k), n * 35));
  function calendario(desde, elegida) {
    const db = leer(); const dias = Array.from({ length: 35 }, (_, i) => sumar(deClave(desde), i)); const fin = dias[34];
    const mes = d => d.toLocaleDateString('es-UY', { month: 'long' }).toLowerCase(); const y0 = dias[0].getFullYear(), y1 = fin.getFullYear();
    const titulo = dias[0].getMonth() === fin.getMonth() ? `${mes(fin)} ${y1}` : `${mes(dias[0])}${y0 === y1 ? '' : ` ${y0}`} a ${mes(fin)} ${y1}`;
    const celdas = dias.map((d, i) => {
      const k = clave(d); const n = libres(k, db).length; const corto = i === 0 || d.getDate() === 1 ? `<small>${mes(d).slice(0, 3)}</small>` : '';
      return `<button type="button" data-dia="${k}" ${n ? '' : 'disabled'} aria-pressed="${k === elegida}" aria-label="${esc(fechaLarga(k))}, ${n ? `${n} ${n === 1 ? 'horario libre' : 'horarios libres'}` : 'sin lugar'}">${corto}${d.getDate()}</button>`;
    }).join('');
    return `<div class="cal"><div class="cal__cabeza"><button type="button" class="redondo" data-tramo="-1" aria-label="Semanas anteriores" ${desde <= primerTramo() ? 'disabled' : ''}>${icono('izq')}</button>
      <b>${mayus(titulo)}</b>
      <button type="button" class="redondo" data-tramo="1" aria-label="Semanas siguientes" ${sumar(fin, 1) > sumar(new Date(), 60) ? 'disabled' : ''}>${icono('der')}</button></div>
      <div class="cal__sem" aria-hidden="true">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="cal__dias">${celdas}</div></div>`;
  }
  const horas = (k, elegida) => `<div class="horas"><h3>${mayus(fechaLarga(k))}</h3><div class="horas__lista">${libres(k).map(h => `<button type="button" data-hora="${h}" aria-pressed="${h === elegida}">${h}</button>`).join('')}</div></div>`;

  // ---------- Reservar ----------
  const PASOS = ['Servicio', 'Horario', 'Tus datos', 'Pago'];
  function reservar(foco) {
    if (P.paso > 1 && !P.servicio) P.paso = 1;
    const c = cuenta(P); const s = servicio(P.servicio);
    const cuerpo = [null, pasoServicio, pasoHorario, pasoDatos, pasoPago][P.paso]();
    vista.innerHTML = `<div class="reserva"><div class="reserva__cuerpo">
        <ol class="avance" aria-label="Pasos de la reserva">${PASOS.map((t, i) => `<li ${i + 1 === P.paso ? 'aria-current="step"' : ''} class="${i + 1 < P.paso ? 'hecho' : ''}"><span>${i + 1 < P.paso ? icono('ok') : i + 1}</span>${t}</li>`).join('')}</ol>
        ${cuerpo}</div>
      <aside class="presu" aria-label="Tu presupuesto"><h2>Tu presupuesto</h2>
        ${s ? `<dl>${c.lineas.map(([t, n]) => `<div><dt>${esc(t)}</dt><dd>${n < 0 ? '−' + plata(-n) : plata(n)}</dd></div>`).join('')}<div class="presu__total"><dt>Total</dt><dd id="total">${plata(c.total)}</dd></div></dl>
        <p class="presu__cuando">${icono('agenda')}${P.fecha && P.hora ? `${mayus(fechaCorta(P.fecha))}, ${P.hora}` : 'Horario a elegir'}${P.pack ? ` · ${plural(R.pack.cantidad)}` : ` · ${s.min} min`}</p>` : '<p>Elegí un servicio y el precio aparece acá.</p>'}</aside></div>`;
    enganchar();
    if (foco) { const h = $('h1', vista); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
  }
  function pasoServicio() {
    return `<h1>¿Qué te reservamos?</h1><fieldset class="opciones"><legend class="solo-lector">Servicio</legend>${R.servicios.map(s => `
      <label class="opcion"><input type="radio" name="servicio" value="${s.id}" ${P.servicio === s.id ? 'checked' : ''} /><img src="img/${s.foto}" alt="" width="96" height="96" /><span><b>${esc(s.nombre)}</b><small>${s.min} min</small></span><strong>${plata(s.precio)}</strong></label>`).join('')}</fieldset>
      <fieldset class="dupla"><legend>¿Una o un pack?</legend>
        <label class="opcion opcion--chica"><input type="radio" name="pack" value="0" ${P.pack ? '' : 'checked'} /><span><b>1 ${esc(R.unidad)}</b><small>Precio de lista</small></span></label>
        <label class="opcion opcion--chica"><input type="radio" name="pack" value="1" ${P.pack ? 'checked' : ''} /><span><b>${plural(R.pack.cantidad)}</b><small>${Math.round(R.pack.descuento * 100)}% de descuento</small></span></label></fieldset>
      <fieldset class="opciones"><legend>Extras</legend>${R.extras.map(e => `
        <label class="opcion opcion--chica"><input type="checkbox" name="extra" value="${e.id}" ${P.extras.includes(e.id) ? 'checked' : ''} /><span><b>${esc(e.nombre)}</b><small>${esc(e.texto)}</small></span><strong>+${plata(e.precio)}</strong></label>`).join('')}</fieldset>
      <div class="acciones"><button class="boton boton--fuerte" type="button" data-sigue ${P.servicio ? '' : 'disabled'}>Elegir horario</button></div>`;
  }
  function pasoHorario() {
    P.tramo = P.tramo || primerTramo();
    if (P.fecha && !libres(P.fecha).includes(P.hora)) P.hora = null;
    return `<h1>${P.pack ? `¿Cuándo es ${esc(R.primera)}?` : '¿Qué día te queda bien?'}</h1>
      ${P.aviso ? `<p class="alerta" role="alert">${esc(P.aviso)}</p>` : ''}
      <div class="cuando">${calendario(P.tramo, P.fecha)}${P.fecha ? horas(P.fecha, P.hora) : '<div class="horas horas--vacia"><p>Tocá un día para ver los horarios libres.</p></div>'}</div>
      <div class="acciones"><button class="boton" type="button" data-vuelve>Volver</button><button class="boton boton--fuerte" type="button" data-sigue ${P.fecha && P.hora ? '' : 'disabled'}>Completar mis datos</button></div>`;
  }
  const campo = (id, et, tipo, extra = '', ayuda = '') => `<div class="campo"><label for="f-${id}">${esc(et)}</label><input id="f-${id}" name="${id}" type="${tipo}" value="${esc(P[id])}" ${extra} aria-describedby="e-${id}" />${ayuda ? `<small>${esc(ayuda)}</small>` : ''}<p class="error" id="e-${id}"></p></div>`;
  function pasoDatos() {
    return `<h1>¿A nombre de quién?</h1><form id="datos" novalidate>
      ${campo('nombre', 'Nombre y apellido', 'text', 'autocomplete="name"')}
      <div class="par">${campo('email', 'Correo', 'email', 'autocomplete="email" inputmode="email"', 'Lo vas a usar para ver tu reserva')}${campo('telefono', 'Celular', 'tel', 'autocomplete="tel" inputmode="tel" placeholder="09X XXX XXX"')}</div>
      ${conDireccion(P) ? campo('direccion', 'Dirección', 'text', 'autocomplete="street-address"') : ''}
      <div class="campo"><label for="f-nota">${esc(R.pregunta.etiqueta)} <em>(opcional)</em></label><textarea id="f-nota" name="nota" rows="3" maxlength="300" placeholder="${esc(R.pregunta.ejemplo)}">${esc(P.nota)}</textarea></div>
      <div class="campo"><label class="tilde"><input type="checkbox" name="acepta" id="f-acepta" ${P.acepta ? 'checked' : ''} aria-describedby="e-acepta" /><span>Acepto las condiciones: puedo cambiar o cancelar hasta 24 horas antes.</span></label><p class="error" id="e-acepta"></p></div>
      <div class="acciones"><button class="boton" type="button" data-vuelve>Volver</button><button class="boton boton--fuerte" type="submit">Ir al pago</button></div></form>`;
  }
  function pasoPago() {
    const { total } = cuenta(P); const senia = Math.round(total * .3); const s = servicio(P.servicio);
    return `<h1>Revisá y pagá</h1>${P.aviso ? `<p class="alerta" role="alert">${esc(P.aviso)}</p>` : ''}
      <dl class="repaso"><div><dt>Servicio</dt><dd>${esc(s.nombre)}${P.pack ? `, ${plural(R.pack.cantidad)}` : ''}</dd></div><div><dt>${P.pack ? 'Primera fecha' : 'Fecha'}</dt><dd>${mayus(fechaLarga(P.fecha))}, ${P.hora}</dd></div><div><dt>A nombre de</dt><dd>${esc(P.nombre)}</dd></div>${conDireccion(P) ? `<div><dt>Dirección</dt><dd>${esc(P.direccion)}</dd></div>` : ''}</dl>
      <fieldset class="dupla"><legend>¿Cuánto pagás ahora?</legend>
        <label class="opcion opcion--chica"><input type="radio" name="pago" value="total" ${P.pago === 'total' ? 'checked' : ''} /><span><b>Todo: ${plata(total)}</b><small>Llegás y no pagás nada</small></span></label>
        <label class="opcion opcion--chica"><input type="radio" name="pago" value="senia" ${P.pago === 'senia' ? 'checked' : ''} /><span><b>Seña: ${plata(senia)}</b><small>El resto, ${plata(total - senia)}, el día del turno</small></span></label></fieldset>
      <div class="acciones"><button class="boton" type="button" data-vuelve>Volver</button><button class="boton boton--fuerte" type="button" id="pagar">${icono('candado')}Pagar ${plata(P.pago === 'total' ? total : senia)}</button></div>
      <p class="nota">En la web real, este botón lleva a Mercado Pago.</p>`;
  }
  function validar() {
    const e = {};
    if (P.nombre.trim().length < 3) e.nombre = 'Escribí tu nombre y apellido.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(P.email.trim())) e.email = 'Revisá el correo: falta algo.';
    if (P.telefono.replace(/\D/g, '').length < 8) e.telefono = 'Escribí un celular de al menos 8 números.';
    if (conDireccion(P) && P.direccion.trim().length < 5) e.direccion = 'Necesitamos la dirección para ir.';
    if (!P.acepta) e.acepta = 'Tenés que aceptar las condiciones para seguir.';
    return e;
  }
  function enganchar() {
    const re = (nombre, valor) => { reservar(); const el = $(`[name="${nombre}"][value="${valor}"]`, vista); el?.focus({ preventScroll: true }); };
    $$('[name=servicio]', vista).forEach(i => i.addEventListener('change', () => { P.servicio = i.value; re('servicio', i.value); }));
    $$('[name=pack]', vista).forEach(i => i.addEventListener('change', () => { P.pack = i.value === '1'; re('pack', i.value); }));
    $$('[name=extra]', vista).forEach(i => i.addEventListener('change', () => { P.extras = $$('[name=extra]:checked', vista).map(x => x.value); re('extra', i.value); }));
    $$('[name=pago]', vista).forEach(i => i.addEventListener('change', () => { P.pago = i.value; re('pago', i.value); }));
    $$('[data-tramo]', vista).forEach(b => b.addEventListener('click', () => { P.tramo = moverTramo(P.tramo, +b.dataset.tramo); reservar(); $(`[data-tramo="${b.dataset.tramo}"]`, vista)?.focus({ preventScroll: true }); }));
    $$('[data-dia]', vista).forEach(b => b.addEventListener('click', () => { P.fecha = b.dataset.dia; P.hora = null; P.aviso = ''; reservar(); ($('[data-hora]', vista))?.focus({ preventScroll: true }); $('.horas', vista)?.scrollIntoView({ block: 'nearest' }); }));
    $$('[data-hora]', vista).forEach(b => b.addEventListener('click', () => { P.hora = b.dataset.hora; reservar(); $(`[data-hora="${P.hora}"]`, vista)?.focus({ preventScroll: true }); }));
    $('[data-vuelve]', vista)?.addEventListener('click', () => { tomarDatos(); P.aviso = ''; P.paso--; reservar(true); });
    $('[data-sigue]', vista)?.addEventListener('click', () => { P.aviso = ''; P.paso++; reservar(true); });
    $('#datos')?.addEventListener('submit', ev => {
      ev.preventDefault(); tomarDatos(); const errores = validar();
      ['nombre', 'email', 'telefono', 'direccion', 'acepta'].forEach(k => { const el = $(`#f-${k}`); if (!el) return; $(`#e-${k}`).textContent = errores[k] || ''; el.setAttribute('aria-invalid', !!errores[k]); });
      const primero = Object.keys(errores)[0]; if (primero) { $(`#f-${primero}`).focus(); return; }
      P.paso = 4; reservar(true);
    });
    $('#pagar')?.addEventListener('click', pagar);
  }
  function tomarDatos() { const f = $('#datos'); if (!f) return; ['nombre', 'email', 'telefono', 'direccion', 'nota'].forEach(k => { if (f.elements[k]) P[k] = f.elements[k].value; }); P.acepta = f.elements.acepta.checked; }

  // ---------- Pago simulado ----------
  function dialogo(html, cerrar) {
    const d = document.createElement('dialog'); d.className = 'dialogo'; d.innerHTML = html; document.body.append(d);
    d.addEventListener('close', () => { d.remove(); cerrar?.(d.returnValue); }); d.showModal(); return d;
  }
  function pagar() {
    const { total } = cuenta(P); const monto = P.pago === 'total' ? total : Math.round(total * .3);
    dialogo(`<form method="dialog"><p class="dialogo__sello">Pago simulado</p><h2>Acá tu cliente entra a Mercado Pago</h2>
      <p>Paga <b>${plata(monto)}</b> con tarjeta, débito o dinero en cuenta y vuelve a la web con la reserva confirmada. En esta demo no se cobra nada.</p>
      <div class="acciones acciones--col"><button class="boton boton--fuerte" value="aprobado">Simular pago aprobado</button><button class="boton" value="rechazado">Simular pago rechazado</button><button class="enlace" value="">Volver</button></div></form>`, r => {
      if (r === 'rechazado') { P.aviso = 'El pago no se aprobó. No se cobró nada y tu horario sigue libre: probá de nuevo o usá otro medio.'; reservar(true); }
      if (r === 'aprobado') confirmar(monto, total);
    });
  }
  function confirmar(monto, total) {
    if (!libres(P.fecha).includes(P.hora)) { P.paso = 2; P.hora = null; P.aviso = 'Ese horario se acaba de ocupar. Elegí otro, por favor.'; reservar(true); return; }
    const codigo = nuevoCodigo();
    const turnos = Array(P.pack ? R.pack.cantidad : 1).fill(null); turnos[0] = { fecha: P.fecha, hora: P.hora };
    cambiar(db => db.reservas.push({ codigo, servicio: P.servicio, pack: P.pack, extras: [...P.extras], nombre: P.nombre.trim(), email: P.email.trim().toLowerCase(), telefono: P.telefono.trim(), direccion: conDireccion(P) ? P.direccion.trim() : '', nota: P.nota.trim(), total, pagado: monto, estado: 'confirmada', turnos }));
    abierta = codigo; reciente = true; P = vacio(); location.hash = '#/mi-reserva';
  }

  // ---------- Mi reserva ----------
  let abierta = null, reciente = false, moviendo = null; // moviendo: { i, tramo, fecha, hora }
  function miReserva(foco) {
    const r = abierta && leer().reservas.find(x => x.codigo === abierta);
    if (!r) return buscar();
    const s = servicio(r.servicio); const cancelada = r.estado === 'cancelada'; const debe = r.total - r.pagado;
    vista.innerHTML = `<div class="ficha">
      ${reciente ? `<div class="listo">${icono('ok')}<h1>¡Listo, ${esc(r.nombre.split(' ')[0])}! Tu reserva está confirmada.</h1><p>Guardá este código. Con él y tu correo cambiás o cancelás cuando quieras.</p></div>` : `<h1>${cancelada ? 'Reserva cancelada' : 'Tu reserva'}</h1>`}
      <div class="ficha__caja"><p class="codigo"><span>Código</span><b id="codigo">${esc(r.codigo)}</b></p>
        <dl class="repaso"><div><dt>Servicio</dt><dd>${esc(s.nombre)}${r.pack ? `, ${plural(r.turnos.length)}` : ''}</dd></div>
        ${r.extras.length ? `<div><dt>Extras</dt><dd>${r.extras.map(id => esc(R.extras.find(e => e.id === id)?.nombre)).join(', ')}</dd></div>` : ''}
        ${r.direccion ? `<div><dt>Dirección</dt><dd>${esc(r.direccion)}</dd></div>` : ''}
        <div><dt>Pago</dt><dd>${cancelada ? `Devolución de ${plata(r.pagado)} (simulada)` : debe > 0 ? `Seña de ${plata(r.pagado)}. Quedan ${plata(debe)} para el día del turno` : `${plata(r.pagado)}, todo pago`}</dd></div></dl>
        ${cancelada ? '' : `<ul class="turnos">${r.turnos.map((t, i) => `<li><div><b>${t ? `${mayus(fechaLarga(t.fecha))}, ${t.hora}` : `${mayus(R.unidad)} ${i + 1} sin agendar`}</b>${t && !seCambia(t) ? '<small>Faltan menos de 24 horas: ya no se puede cambiar.</small>' : ''}</div>
          <div class="fila">${!t || seCambia(t) ? `<button class="boton boton--mini" type="button" data-mover="${i}">${t ? 'Cambiar horario' : 'Agendar'}</button>` : ''}${t ? `<button class="enlace" type="button" data-ics="${i}">Guardar en mi calendario</button>` : ''}</div></li>`).join('')}</ul>`}
        ${moviendo ? `<div class="mover"><h2>Elegí el nuevo horario</h2><div class="cuando">${calendario(moviendo.tramo, moviendo.fecha)}${moviendo.fecha ? horas(moviendo.fecha, moviendo.hora) : '<div class="horas horas--vacia"><p>Tocá un día para ver los horarios libres.</p></div>'}</div>
          <div class="acciones"><button class="boton" type="button" id="noMover">Dejar como estaba</button><button class="boton boton--fuerte" type="button" id="siMover" ${moviendo.hora ? '' : 'disabled'}>Confirmar horario</button></div></div>` : ''}
      </div>
      <div class="acciones"><a class="boton" href="#/">Volver al inicio</a>${cancelada ? '' : r.turnos.every(t => !t || seCambia(t)) ? '<button class="enlace enlace--rojo" type="button" id="cancelar">Cancelar la reserva</button>' : ''}<button class="enlace" type="button" id="otra">Buscar otra reserva</button></div>
      ${reciente ? '<p class="nota">¿Querés ver el otro lado? <a href="#/panel">Mirá cómo le aparece esta reserva al negocio</a>.</p>' : ''}</div>`;
    const recargar = () => miReserva();
    $$('[data-mover]', vista).forEach(b => b.addEventListener('click', () => { moviendo = { i: +b.dataset.mover, tramo: primerTramo(), fecha: null, hora: null }; recargar(); $('.mover', vista).scrollIntoView({ block: 'nearest' }); }));
    $$('[data-tramo]', vista).forEach(b => b.addEventListener('click', () => { moviendo.tramo = moverTramo(moviendo.tramo, +b.dataset.tramo); recargar(); }));
    $$('[data-dia]', vista).forEach(b => b.addEventListener('click', () => { moviendo.fecha = b.dataset.dia; moviendo.hora = null; recargar(); $('[data-hora]', vista)?.focus(); }));
    $$('[data-hora]', vista).forEach(b => b.addEventListener('click', () => { moviendo.hora = b.dataset.hora; recargar(); $('#siMover').focus(); }));
    $('#noMover')?.addEventListener('click', () => { moviendo = null; recargar(); });
    $('#siMover')?.addEventListener('click', () => {
      const { i, fecha, hora } = moviendo;
      if (!libres(fecha).includes(hora)) { moviendo.hora = null; recargar(); decir('Ese horario se acaba de ocupar. Elegí otro.'); return; }
      cambiar(db => { db.reservas.find(x => x.codigo === r.codigo).turnos[i] = { fecha, hora }; }); moviendo = null; reciente = false; recargar(); decir(`Listo: ${fechaLarga(fecha)}, ${hora}.`);
    });
    $('#cancelar')?.addEventListener('click', () => dialogo(`<form method="dialog"><h2>¿Cancelás la reserva?</h2><p>El horario queda libre y se devuelven ${plata(r.pagado)} por el mismo medio de pago.</p><div class="acciones acciones--col"><button class="boton boton--fuerte" value="si">Sí, cancelar</button><button class="boton" value="">No, la mantengo</button></div></form>`, v => {
      if (v === 'si') { cambiar(db => { db.reservas.find(x => x.codigo === r.codigo).estado = 'cancelada'; }); reciente = false; moviendo = null; miReserva(true); decir('Reserva cancelada.'); }
    }));
    $$('[data-ics]', vista).forEach(b => b.addEventListener('click', () => ics(r, s, r.turnos[+b.dataset.ics])));
    $('#otra').addEventListener('click', () => { abierta = null; reciente = false; moviendo = null; miReserva(true); });
    if (foco) { const h = $('h1', vista); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
  }
  function buscar() {
    vista.innerHTML = `<div class="ficha"><h1>Mi reserva</h1><p class="ficha__intro">Entrá con tu código y el correo que usaste al reservar.</p>
      <form id="buscar" class="ficha__caja" novalidate><div class="campo"><label for="b-codigo">Código</label><input id="b-codigo" autocomplete="off" autocapitalize="characters" placeholder="${esc(R.codigo)}-XXXX" /></div>
      <div class="campo"><label for="b-email">Correo</label><input id="b-email" type="email" autocomplete="email" /></div><p class="error" id="b-error" role="alert"></p>
      <button class="boton boton--fuerte" type="submit">Ver mi reserva</button></form>
      <p class="nota">¿Todavía no reservaste en la demo? <a href="#/reservar">Hacé una reserva de prueba</a>.</p></div>`;
    $('#buscar').addEventListener('submit', e => {
      e.preventDefault(); const c = $('#b-codigo').value.trim().toUpperCase(), m = $('#b-email').value.trim().toLowerCase();
      const r = leer().reservas.find(x => !x.ejemplo && x.codigo === c && x.email === m);
      if (!r) { $('#b-error').textContent = 'No encontramos una reserva con esos datos. Revisá el código y el correo.'; return; }
      abierta = r.codigo; miReserva(true);
    });
  }
  function ics(r, s, t) {
    const f = d => `${d.getFullYear()}${dos(d.getMonth() + 1)}${dos(d.getDate())}T${dos(d.getHours())}${dos(d.getMinutes())}00`;
    const limpio = x => String(x).replace(/([\\,;])/g, '\\$1'); const a = momento(t.fecha, t.hora); const b = new Date(a.getTime() + s.min * 60e3);
    const txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Guambia Software//Demo//ES', 'BEGIN:VEVENT', `UID:${r.codigo}-${t.fecha}@demo.guambia`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(a)}`, `DTEND:${f(b)}`, `SUMMARY:${limpio(`${s.nombre} en ${R.negocio}`)}`, `DESCRIPTION:${limpio(`Código ${r.codigo}`)}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const u = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' })); const l = document.createElement('a'); l.href = u; l.download = `${r.codigo}.ics`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  let relojAviso;
  function decir(t) { const v = $('#vivo'); v.textContent = t; v.classList.add('ver'); clearTimeout(relojAviso); relojAviso = setTimeout(() => v.classList.remove('ver'), 4000); }

  // ---------- Panel del negocio ----------
  let diaPanel = null;
  function panel(foco) {
    const db = leer(); const dias = Array.from({ length: 14 }, (_, i) => clave(sumar(new Date(), i)));
    const vivas = db.reservas.filter(r => r.estado !== 'cancelada');
    const turnosDe = k => vivas.flatMap(r => r.turnos.map((t, i) => ({ r, t, i }))).filter(x => x.t && x.t.fecha === k).sort((a, b) => a.t.hora.localeCompare(b.t.hora));
    if (!diaPanel || !dias.includes(diaPanel)) { const nueva = abierta && vivas.find(r => r.codigo === abierta); const k = nueva && nueva.turnos.find(Boolean)?.fecha; diaPanel = dias.includes(k) ? k : dias.find(d => turnosDe(d).length) || dias[0]; }
    const sem = dias.slice(0, 7); const nSem = sem.reduce((a, k) => a + turnosDe(k).length, 0);
    const cobrado = vivas.reduce((a, r) => a + r.pagado, 0), falta = vivas.reduce((a, r) => a + r.total - r.pagado, 0);
    const cerrado = R.cerrado.includes(deClave(diaPanel).getDay()); const delDia = turnosDe(diaPanel);
    vista.innerHTML = `<div class="panel"><div class="panel__cabeza"><h1>Agenda de ${esc(R.negocio)}</h1><p>Esto es lo que ve el dueño del negocio.</p></div>
      <dl class="numeros"><div><dt>Turnos en los próximos 7 días</dt><dd>${nSem}</dd></div><div><dt>Cobrado online</dt><dd>${plata(cobrado)}</dd></div><div><dt>A cobrar en el local</dt><dd>${plata(falta)}</dd></div></dl>
      <div class="tira" role="group" aria-label="Elegir día">${dias.map(k => { const d = deClave(k), n = turnosDe(k).length; return `<button type="button" data-panel="${k}" aria-pressed="${k === diaPanel}" aria-label="${esc(fechaLarga(k))}, ${n} ${n === 1 ? 'turno' : 'turnos'}"><small>${d.toLocaleDateString('es-UY', { weekday: 'short' }).replace('.', '')}</small><b>${d.getDate()}</b><i>${R.cerrado.includes(d.getDay()) ? 'Cerrado' : n ? `${n} ${n === 1 ? 'turno' : 'turnos'}` : 'Libre'}</i></button>`; }).join('')}</div>
      <h2>${mayus(fechaLarga(diaPanel))}</h2>
      ${cerrado ? '<p class="panel__vacio">Ese día está cerrado.</p>' : `<ul class="agenda">${R.horarios.map(h => {
        const x = delDia.find(y => y.t.hora === h); const b = bloqueado(db, diaPanel, h); const pasado = momento(diaPanel, h) < new Date();
        if (x) { const s = servicio(x.r.servicio), debe = x.r.total - x.r.pagado; return `<li class="lleno ${x.r.codigo === abierta ? 'nueva' : ''}"><time>${h}</time><div><b>${esc(x.r.nombre)}</b><span>${esc(s.nombre)}, ${s.min} min${x.r.pack ? `, pack ${x.i + 1} de ${x.r.turnos.length}` : ''}</span>${x.r.direccion ? `<span>${esc(x.r.direccion)}</span>` : ''}${x.r.nota ? `<span>“${esc(x.r.nota)}”</span>` : ''}</div>${debe > 0 ? `<button type="button" class="boton boton--mini" data-cobrar="${esc(x.r.codigo)}">Cobrar ${plata(debe)}</button>` : '<span class="pago">Pago</span>'}</li>`; }
        return `<li class="${b ? 'bloq' : ''}"><time>${h}</time><div><span>${b ? 'Bloqueado' : pasado ? 'Ya pasó' : 'Libre'}</span></div>${pasado ? '' : `<button type="button" class="enlace" data-bloq="${h}">${b ? 'Liberar' : 'Bloquear'}<span class="solo-lector"> ${h}</span></button>`}</li>`; }).join('')}</ul>`}
      <div class="acciones"><button class="enlace" type="button" id="reiniciar">Reiniciar la demo</button><a class="boton" href="#/">Ver la web del cliente</a></div></div>`;
    $$('[data-panel]', vista).forEach(b => b.addEventListener('click', () => { const x = $('.tira', vista).scrollLeft; diaPanel = b.dataset.panel; panel(); $('.tira', vista).scrollLeft = x; $(`[data-panel="${diaPanel}"]`, vista).focus({ preventScroll: true }); }));
    $$('[data-bloq]', vista).forEach(b => b.addEventListener('click', () => { const k = `${diaPanel} ${b.dataset.bloq}`; cambiar(d => { d.bloqueos = d.bloqueos.includes(k) ? d.bloqueos.filter(x => x !== k) : [...d.bloqueos, k]; }); panel(); $(`[data-bloq="${b.dataset.bloq}"]`, vista)?.focus({ preventScroll: true }); }));
    $$('[data-cobrar]', vista).forEach(b => b.addEventListener('click', () => { cambiar(d => { const r = d.reservas.find(x => x.codigo === b.dataset.cobrar); r.pagado = r.total; }); panel(); decir('Saldo marcado como cobrado.'); }));
    $('#reiniciar').addEventListener('click', () => { enMemoria = null; try { localStorage.removeItem(LLAVE); } catch (e) { /* idem */ } abierta = null; reciente = false; diaPanel = null; panel(true); decir('Demo reiniciada.'); });
    if (foco) { const h = $('h1', vista); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: 'instant' }); }
  }

  // ---------- Rutas ----------
  let ancla = null;
  function rutear(ev) {
    const ruta = location.hash.replace(/^#\/?/, ''); $$('dialog').forEach(d => d.close());
    if (ruta !== 'mi-reserva') { moviendo = null; if (ruta !== 'panel') reciente = false; }
    if (ruta !== 'panel') diaPanel = null;
    document.body.dataset.ruta = ruta || 'inicio'; cabezaHTML(ruta);
    if (ruta === 'reservar') reservar(!!ev); else if (ruta === 'mi-reserva') miReserva(!!ev); else if (ruta === 'panel') panel(!!ev);
    else { inicio(); if (ancla) { $(`#${ancla}`)?.scrollIntoView(); ancla = null; } else if (ev) window.scrollTo({ top: 0, behavior: 'instant' }); }
  }
  document.addEventListener('click', e => { const a = e.target.closest('[data-ir]'); if (!a) return; const el = $(`#${a.dataset.ir}`); if (el) { e.preventDefault(); el.scrollIntoView(); } else ancla = a.dataset.ir; });
  window.addEventListener('hashchange', rutear);
  avisoHTML(); rutear();
})();
