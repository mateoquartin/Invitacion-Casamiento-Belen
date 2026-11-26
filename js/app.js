/* =====================================================================
   Invitación — lógica
   · Rellena los textos desde js/datos.js
   · Navegación por hash: #invitacion, #detalles, #historia, #confirmar
   · Apertura del sobre, recuerdo de la posición al volver
   · Formulario de confirmación → Google Apps Script
   ===================================================================== */
(() => {
  'use strict';
  const D = window.BODA;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const movReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const pendientes = [];

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const leer = (obj, ruta) => ruta.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  const vacio = (v) => v == null || String(v).trim() === '';
  const anotar = (campo, nota) => pendientes.push(nota ? `${campo} — ${nota}` : campo);
  const nombreHTML = (n) => `<span class="ini">${esc(n.charAt(0))}</span><span class="resto">${esc(n.slice(1))}</span>`;

  // ---------------------------------------------------------------- íconos
  const trazo = (contenido, vb = '0 0 48 48') =>
    `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${contenido}</svg>`;
  const ICONOS = {
    anillos: trazo('<circle cx="18.5" cy="29" r="10"/><circle cx="29.5" cy="29" r="10"/><path d="M15 15.5l3.5-4.5h6l3.5 4.5-6.5 4z"/><path d="M18.5 11l3 4.5 3-4.5M15 15.5h13"/>'),
    copas: trazo('<path d="M11 8h10l-.6 9.5a4.4 4.4 0 0 1-8.8 0z"/><path d="M16 22v14M12 36h8"/><path d="M27 8h10l.6 9.5a4.4 4.4 0 0 1-8.8 0z" transform="rotate(8 32 16)"/><path d="M32.5 22.5l-1.9 13.6M27 35.5l8 1.1"/><path d="M24 4.5v2.5M20.5 5.5l1.2 2M27.5 5.5l-1.2 2"/>'),
    cubiertos: trazo('<path d="M15 6v10a3 3 0 0 0 6 0V6M18 6v36"/><path d="M32 42V6c-3 2-5 7-5 13 0 3 2 4 5 4"/>'),
    musica: trazo('<path d="M19 34V10l18-4v24"/><circle cx="15" cy="34" r="4"/><circle cx="33" cy="30" r="4"/><path d="M19 16l18-4"/>'),
    camara: trazo('<rect x="6" y="14" width="36" height="24" rx="3"/><path d="M17 14l3-5h8l3 5"/><circle cx="24" cy="26" r="7"/><circle cx="24" cy="26" r="3.5"/><path d="M36 19h2"/>'),
    torta: trazo('<path d="M10 40h28M12 40V28h24v12M15 28v-7h18v7"/><path d="M12 33c3 2 5 2 8 0s5-2 8 0 5 2 8 0"/><path d="M24 21v-5M24 12.5c1.5-1.2 1.5-3 0-4.5-1.5 1.5-1.5 3.3 0 4.5"/>'),
    auto: trazo('<path d="M8 31v-6l4-9h24l4 9v6z"/><path d="M8 31v5h5v-5M35 31v5h5v-5M12 25h24"/><circle cx="15" cy="28" r="1.4"/><circle cx="33" cy="28" r="1.4"/>'),
    vestimenta: trazo('<path d="M24 22l-12-7v14l12-7z"/><path d="M24 22l12-7v14l-12-7z"/><circle cx="24" cy="22" r="2.4"/>'),
    regalo: trazo('<rect x="9" y="19" width="30" height="21" rx="1"/><path d="M7 13h34v6H7zM24 13v27"/><path d="M24 13c-2-5-9-7-10-3s6 3 10 3c4 0 11 1 10-3s-8-2-10 3z"/>'),
    foto: trazo('<rect x="6" y="12" width="36" height="26" rx="2"/><circle cx="24" cy="25" r="7"/><path d="M17 12l2.5-4h9L31 12"/>'),
  };

  // --------------------------------------------------------------- relleno
  function rellenar() {
    document.title = `${D.nombres.primero} & ${D.nombres.segundo} · ${D.fecha.corta}`;

    $$('[data-nombre]').forEach((el) => { el.innerHTML = nombreHTML(el.dataset.nombre === '1' ? D.nombres.primero : D.nombres.segundo); });
    $$('[data-mes]').forEach((el) => { el.innerHTML = nombreHTML(D.fecha.mes); });
    $$('[data-fecha]').forEach((el) => el.setAttribute('datetime', D.fecha.iso));
    $$('[data-campo]').forEach((el) => {
      const v = leer(D, el.dataset.campo);
      el.textContent = v ?? '';
    });
    if (vacio(D.fraseSobre)) anotar('Frase de la tarjeta que asoma del sobre');
    $$('.sobre__frase2').forEach((el) => { el.hidden = vacio(D.fraseSobre2); });

    // imágenes y flores
    $$('[data-flor]').forEach((img) => { img.src = D.flores[img.dataset.flor]; img.decoding = 'async'; });
    $$('[data-imagen]').forEach((img) => { img.src = D.imagenes[img.dataset.imagen]; img.decoding = 'async'; });
    $$('[data-fondo]').forEach((el) => { el.style.backgroundImage = `url("${D.imagenes[el.dataset.fondo]}")`; });

    // fotos de la pareja
    $$('[data-foto]').forEach((el) => {
      const [grupo, i] = el.dataset.foto.split('.');
      const f = (D.fotos[grupo] || [])[+i] || {};
      if (vacio(f.src)) {
        el.innerHTML = `<span class="foto-pendiente${f.color ? ' foto-pendiente--color' : ''}">${ICONOS.foto}<span>Foto ${+i + 1}${f.color ? '<br>(color)' : ''}</span></span>`;
        anotar(`Foto ${+i + 1} de ${grupo === 'historia' ? '“Nuestra historia”' : 'la invitación'}`);
      } else {
        const encuadre = vacio(f.encuadre) ? '' : ` style="object-position:${esc(f.encuadre)}"`;
        el.innerHTML = `<img class="foto${f.color ? '' : ' bn'}" src="${esc(f.src)}" alt="${esc(f.alt)}"${encuadre} loading="lazy" decoding="async">`;
      }
    });

    // lugares en la tarjeta de fecha
    const lugarHTML = (clave, titulo) => {
      const l = D[clave] || {};
      if (vacio(l.hora)) anotar(`Hora de la ${titulo.toLowerCase()}`);
      if (vacio(l.nombre)) anotar(`Nombre del lugar de la ${titulo.toLowerCase()}`);
      if (vacio(l.mapa)) anotar(`Enlace de Google Maps de la ${titulo.toLowerCase()}`);
      return `<div class="lugar">
        <p class="lugar__dato">${esc(titulo)}${vacio(l.hora) ? '' : ` · <span class="lugar__hora">${esc(l.hora)} h</span>`}</p>
        ${enlaceMapa(l, titulo)}
      </div>`;
    };
    $('[data-lugares]').innerHTML = lugarHTML('ceremonia', 'Ceremonia') + lugarHTML('recepcion', 'Recepción');

    // detalles
    const it = D.detalles.itinerario || [];
    $('[data-itinerario]').innerHTML = it.map((h) => {
      const l = h.lugar ? D[h.lugar] || {} : null;
      const hora = vacio(h.hora) && l && !vacio(l.hora) ? l.hora : h.hora;
      return `<li class="hito">
        <span class="hito__icono">${ICONOS[h.icono] || ''}</span>
        <div class="hito__texto">
          <p class="hito__hora">${vacio(hora) ? '<span class="pendiente">Hora a confirmar</span>' : `${esc(hora)} h`}</p>
          <p class="hito__titulo">${esc(h.titulo)}</p>
          ${l ? `<p class="hito__lugar">${vacio(l.nombre) ? '<span class="pendiente">Lugar a confirmar</span>' : esc(l.nombre)}${vacio(l.direccion) ? '' : `<br>${esc(l.direccion)}`}</p>${enlaceMapa(l, h.titulo)}` : ''}
        </div>
      </li>`;
    }).join('');

    const v = D.detalles.vestimenta || {};
    $('[data-icono="vestimenta"]').innerHTML = ICONOS.vestimenta;
    $('[data-icono="regalo"]').innerHTML = ICONOS.regalo;
    $('[data-vestimenta-codigo]').innerHTML = vacio(v.codigo) ? '<span class="pendiente">Código de vestimenta a confirmar</span>' : esc(v.codigo);
    $('[data-vestimenta-texto]').textContent = v.texto || '';
    if (vacio(v.codigo)) anotar('Código de vestimenta');

    const cuentas = (D.detalles.regalos && D.detalles.regalos.cuentas) || [];
    $('[data-cuentas]').innerHTML = cuentas.map((c) => {
      if (vacio(c.valor)) anotar(`Regalos: ${c.etiqueta}`);
      const copiable = !vacio(c.valor) && c.etiqueta.toLowerCase() !== 'titular';
      return `<div class="cuenta"><dt>${esc(c.etiqueta)}</dt><dd>${vacio(c.valor) ? '<span class="pendiente">a confirmar</span>' : esc(c.valor)}</dd>${copiable ? `<button type="button" class="copiar" data-copiar="${esc(c.valor)}" aria-label="Copiar ${esc(c.etiqueta)}">Copiar</button>` : '<span></span>'}</div>`;
    }).join('');

    // historia
    const parrafos = (D.historia || []).filter((p) => !vacio(p));
    if (!parrafos.length) anotar('Texto de “Nuestra historia”');
    $('[data-historia]').innerHTML = parrafos.length
      ? parrafos.map((p) => `<p>${esc(p)}</p>`).join('')
      : '<p class="pendiente">Acá va a ir el texto de nuestra historia: cómo nos conocimos, los momentos que nos trajeron hasta acá y lo que soñamos para este día.</p>';

    // confirmación
    $('[data-limite]').textContent = `Te pedimos que confirmes antes del ${D.rsvp.fechaLimiteTexto}.`;
    if (vacio(D.rsvp.urlScript)) anotar('Formulario: URL de Google Apps Script', 'las respuestas no se guardan');
  }

  function enlaceMapa(l, titulo) {
    if (vacio(l.mapa)) return '<span class="enlace-mapa enlace-mapa--pendiente">Ubicación próximamente</span>';
    return `<a class="enlace-mapa" href="${esc(l.mapa)}" target="_blank" rel="noopener" aria-label="Ver ubicación de la ${esc(titulo.toLowerCase())} en Google Maps (se abre en otra pestaña)">Ver ubicación</a>`;
  }

  // ------------------------------------------------------------ navegación
  const VISTAS = ['portada', 'invitacion', 'detalles', 'historia', 'confirmar'];
  const TITULOS = { portada: '', invitacion: '', detalles: 'Detalles · ', historia: 'Nuestra historia · ', confirmar: 'Confirmar asistencia · ' };
  const CLAVE_ABIERTO = 'invitacion-abierta';
  const CLAVE_SCROLL = 'invitacion-scroll';
  let vistaPrevia = null;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const vistaDeHash = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (VISTAS.includes(h) && h !== 'portada') return h;
    if (h === 'portada') return 'portada';
    return sessionStorage.getItem(CLAVE_ABIERTO) ? 'invitacion' : 'portada';
  };

  function mostrar(vista) {
    if (vista === vistaPrevia) return;
    if (vistaPrevia === 'invitacion') sessionStorage.setItem(CLAVE_SCROLL, String(Math.round(window.scrollY)));

    $$('.vista').forEach((s) => { s.hidden = s.dataset.vista !== vista; });
    const sec = $(`.vista[data-vista="${vista}"]`);
    document.title = TITULOS[vista] + `${D.nombres.primero} & ${D.nombres.segundo} · ${D.fecha.corta}`;

    if (vista === 'portada') reiniciarPortada();
    if (vista === 'confirmar') prepararConfirmar();

    let y = 0;
    if (vista === 'invitacion' && vistaPrevia && vistaPrevia !== 'portada') y = +sessionStorage.getItem(CLAVE_SCROLL) || 0;
    window.scrollTo(0, y);
    requestAnimationFrame(() => window.scrollTo(0, y));

    // foco al título de la vista (solo después de la primera carga)
    if (vistaPrevia !== null) {
      const t = sec.querySelector('[tabindex="-1"]');
      if (t) t.focus({ preventScroll: true });
    }
    vistaPrevia = vista;
  }
  window.addEventListener('hashchange', () => mostrar(vistaDeHash()));

  // ---------------------------------------------------------- abrir sobre
  const portada = $('.vista-portada');
  const boton = $('.sobre-boton');
  const sobrePortada = $('.sobre--portada');
  const invitacion = $('.vista-invitacion');
  let abriendo = false;

  function reiniciarPortada() {
    abriendo = false;
    portada.classList.remove('abriendo', 'saliendo');
    sobrePortada.classList.remove('abierto');
    boton.setAttribute('aria-expanded', 'false');
  }

  function abrir() {
    if (abriendo) return;
    abriendo = true;
    sessionStorage.setItem(CLAVE_ABIERTO, '1');
    sessionStorage.removeItem(CLAVE_SCROLL);
    boton.setAttribute('aria-expanded', 'true');
    if (movReducido.matches) { location.hash = 'invitacion'; return; }
    portada.classList.add('abriendo');
    sobrePortada.classList.add('abierto');
    setTimeout(() => {
      portada.classList.add('saliendo');
      setTimeout(() => {
        invitacion.classList.add('entrando');
        location.hash = 'invitacion';
        setTimeout(() => invitacion.classList.remove('entrando'), 1700);
      }, 340);
    }, 1250);
  }
  boton.addEventListener('click', abrir);

  // ------------------------------------------------------------- copiar
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copiar]');
    if (!b) return;
    try {
      await navigator.clipboard.writeText(b.dataset.copiar);
      const t = b.textContent; b.textContent = 'Copiado'; setTimeout(() => { b.textContent = t; }, 1800);
    } catch { b.textContent = 'No se pudo copiar'; }
  });

  // ---------------------------------------------------------- confirmar
  const form = $('[data-rsvp="formulario"]');
  const bloques = { previo: $('[data-rsvp="previo"]'), cerrado: $('[data-rsvp="cerrado"]'), gracias: $('[data-rsvp="gracias"]') };
  const zonaSi = $('[data-si-asiste]');
  const selAcomp = $('#f-acomp');
  const listaAcomp = $('[data-acompanantes]');
  const estado = $('[data-estado]');
  const CLAVE_RSVP = 'invitacion-rsvp';

  for (let n = 0; n <= (D.rsvp.maxAcompanantes || 0); n++) selAcomp.add(new Option(n === 0 ? 'Ninguno' : String(n), String(n)));

  function plazoVencido() {
    const fin = new Date(`${D.rsvp.fechaLimite}T23:59:59`);
    return !isNaN(fin) && new Date() > fin;
  }

  function prepararConfirmar(forzarFormulario = false) {
    Object.values(bloques).forEach((b) => { b.hidden = true; });
    form.hidden = false;
    if (plazoVencido()) { form.hidden = true; bloques.cerrado.hidden = false; return; }
    const previo = JSON.parse(localStorage.getItem(CLAVE_RSVP) || 'null');
    if (previo && !forzarFormulario) {
      form.hidden = true;
      bloques.previo.hidden = false;
      $('[data-rsvp-previo-texto]').textContent = `Ya recibimos una confirmación desde este dispositivo a nombre de ${previo.nombre} (${previo.asiste === 'Sí' ? 'asiste' : 'no asiste'}). Si necesitás cambiar algo, podés enviar otra respuesta.`;
    }
  }

  function dibujarAcompanantes() {
    const n = +selAcomp.value;
    const actuales = $$('input', listaAcomp).map((i) => i.value);
    listaAcomp.innerHTML = Array.from({ length: n }, (_, k) => `
      <label for="f-acomp-${k + 1}">Nombre y apellido del acompañante ${k + 1}</label>
      <input class="campo__entrada" id="f-acomp-${k + 1}" name="acompanante_${k + 1}" type="text" maxlength="120" required aria-describedby="e-acomp-${k + 1}" value="${esc(actuales[k] || '')}">
      <p class="campo__error" id="e-acomp-${k + 1}" aria-live="polite"></p>`).join('');
  }
  selAcomp.addEventListener('change', dibujarAcompanantes);

  form.addEventListener('change', (e) => {
    if (e.target.name === 'asiste') {
      const si = e.target.value === 'Sí';
      zonaSi.hidden = !si;
      $('#e-asiste').textContent = '';
      $('fieldset.campo').removeAttribute('aria-invalid');
    }
  });

  function validar() {
    let primero = null;
    const marcar = (input, errorEl, msg) => {
      errorEl.textContent = msg;
      if (msg) { input.setAttribute('aria-invalid', 'true'); primero = primero || input; } else input.removeAttribute('aria-invalid');
    };
    const nombre = $('#f-nombre');
    marcar(nombre, $('#e-nombre'), nombre.value.trim().length < 3 ? 'Escribí tu nombre y apellido.' : '');
    const asiste = form.elements.asiste.value;
    const radio = $('input[name="asiste"]', form);
    $('#e-asiste').textContent = asiste ? '' : 'Elegí una opción.';
    if (!asiste) { $('fieldset.campo').setAttribute('aria-invalid', 'true'); primero = primero || radio; }
    if (asiste === 'Sí') {
      $$('input', listaAcomp).forEach((inp, k) => marcar(inp, $(`#e-acomp-${k + 1}`), inp.value.trim() ? '' : 'Escribí el nombre del acompañante.'));
    }
    if (primero) primero.focus();
    return !primero;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    estado.textContent = '';
    estado.classList.remove('error');
    if (!validar()) { estado.textContent = 'Revisá los campos marcados.'; estado.classList.add('error'); return; }

    const asiste = form.elements.asiste.value;
    const acomp = asiste === 'Sí' ? $$('input', listaAcomp).map((i) => i.value.trim()) : [];
    const datos = {
      nombre: $('#f-nombre').value.trim(),
      asiste,
      cantidad_acompanantes: String(acomp.length),
      acompanantes: acomp.join('; '),
      restricciones: asiste === 'Sí' ? $('#f-restricciones').value.trim() : '',
      cancion: asiste === 'Sí' ? $('#f-cancion').value.trim() : '',
      mensaje: $('#f-mensaje').value.trim(),
    };

    const btn = $('[data-enviar]');
    btn.disabled = true;
    btn.textContent = 'Enviando…';
    let modoPrueba = vacio(D.rsvp.urlScript);
    try {
      if (modoPrueba) {
        console.info('[Invitación] Modo de prueba: no hay URL de Apps Script. Datos que se enviarían:', datos);
        await new Promise((r) => setTimeout(r, 700));
      } else {
        // Apps Script no devuelve encabezados CORS: se envía en modo "no-cors".
        await fetch(D.rsvp.urlScript, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(datos) });
      }
      localStorage.setItem(CLAVE_RSVP, JSON.stringify({ nombre: datos.nombre, asiste, fecha: new Date().toISOString() }));
      mostrarGracias(asiste, modoPrueba);
    } catch (err) {
      console.error(err);
      estado.textContent = 'No pudimos enviar tu confirmación. Revisá tu conexión y volvé a intentar.';
      estado.classList.add('error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Enviar confirmación';
    }
  });

  function mostrarGracias(asiste, modoPrueba) {
    form.hidden = true;
    bloques.gracias.hidden = false;
    $('[data-gracias-titulo]').textContent = asiste === 'Sí' ? D.rsvp.mensajeSi : D.rsvp.mensajeNo;
    const nota = $('[data-gracias-nota]');
    nota.hidden = !modoPrueba;
    nota.textContent = modoPrueba ? 'Modo de prueba: la respuesta no se guardó porque todavía no está conectada la planilla de Google.' : '';
    form.reset();
    zonaSi.hidden = true;
    listaAcomp.innerHTML = '';
    bloques.gracias.focus();
    bloques.gracias.scrollIntoView({ block: 'center', behavior: movReducido.matches ? 'auto' : 'smooth' });
  }

  $$('[data-accion="nueva-respuesta"]').forEach((b) => b.addEventListener('click', () => {
    prepararConfirmar(true);
    $('#f-nombre').focus();
  }));

  // ---------------------------------------------------- aviso de pendientes
  function avisoDesarrollo() {
    if (!esLocal || !pendientes.length) return;
    console.warn(`[Invitación] Datos pendientes (${pendientes.length}):\n- ` + pendientes.join('\n- '));
    const d = document.createElement('details');
    d.className = 'aviso-dev';
    d.innerHTML = `<summary>Datos pendientes: ${pendientes.length} (solo visible en local)</summary><ul>${[...new Set(pendientes)].map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`;
    document.body.appendChild(d);
  }

  // ------------------------------------------- nombres largos: achicar si no entran
  function ajustarNombres() {
    $$('.nombres-apilados, .nombres-linea').forEach((el) => {
      if (!el.offsetParent) return; // vista oculta
      el.style.setProperty('--ajuste', '1');
      const padre = el.parentElement;
      const cs = getComputedStyle(padre);
      const disponible = padre.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const ancho = el.classList.contains('nombres-apilados')
        ? Math.max(...$$('.nombre', el).map((n) => n.getBoundingClientRect().width))
        : el.scrollWidth;
      if (ancho > disponible * 0.96) el.style.setProperty('--ajuste', ((disponible * 0.94) / ancho).toFixed(3));
    });
  }
  let marcoAjuste = 0;
  const programarAjuste = () => { cancelAnimationFrame(marcoAjuste); marcoAjuste = requestAnimationFrame(ajustarNombres); };
  window.addEventListener('resize', programarAjuste);
  window.addEventListener('hashchange', programarAjuste);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(programarAjuste);

  // ----------------------------------------------------------------- inicio
  rellenar();
  mostrar(vistaDeHash());
  programarAjuste();
  avisoDesarrollo();
  window.__ajustarNombres = ajustarNombres; // para pruebas
})();
