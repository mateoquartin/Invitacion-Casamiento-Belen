/* =====================================================================
   DATOS DE LA BODA — editá este archivo para cambiar textos, lugares y fotos.
   ---------------------------------------------------------------------
   • Los campos vacíos ('') se muestran como "a confirmar" en la invitación.
   • Las rutas de fotos son relativas a la carpeta del proyecto.
     Poné tus fotos en  assets/fotos/  y escribí acá su nombre.
   • En http://localhost la invitación muestra un aviso con los datos pendientes.
   ===================================================================== */

window.BODA = {
  // ---- Nombres y fecha -------------------------------------------------
  nombres: {
    primero: 'Belén',
    segundo: 'Agustín',
  },
  fecha: {
    iso: '2027-05-08',          // AAAA-MM-DD
    dia: '08',
    mes: 'Mayo',
    anio: '2027',
    corta: '08.05.2027',
    larga: '8 de mayo de 2027',
  },

  // ---- Portada y sobre ----------------------------------------------------
  textoAbrir: 'Tocá para abrir',
  // Tarjeta que asoma del sobre: frase principal y una línea secundaria (opcional).
  fraseSobre: '“Siempre tuyo, siempre mía, siempre nuestro”',
  fraseSobre2: 'Y un día nuestra historia siguió creciendo, ahora nos casamos',

  // ---- Lugares ------------------------------------------------------------
  // mapa: enlace de Google Maps (en Maps: Compartir → Copiar enlace).
  // hora: formato 24 h, por ejemplo '17:30'.
  ceremonia: {
    nombre: 'Iglesia Grand Bourg',
    direccion: '',
    hora: '',
    mapa: 'https://maps.app.goo.gl/M6t7T1BHVsquSQ757',
  },
  recepcion: {
    nombre: 'Salón de Fiestas La Rural',
    direccion: '',
    hora: '',
    mapa: 'https://maps.app.goo.gl/YTapnwvugZ8QfnXG7',
  },

  // ---- Página "Detalles" --------------------------------------------------
  detalles: {
    intro: '¡Estamos deseando celebrar nuestro día especial con vos! Acá tenés todo lo que necesitás saber para disfrutar al máximo esta celebración.',

    // Íconos disponibles: anillos, copas, cubiertos, musica, camara, torta, auto
    // lugar: 'ceremonia' o 'recepcion' agrega el nombre del lugar y el botón de ubicación.
    itinerario: [
      { hora: '', titulo: 'Ceremonia', icono: 'anillos', lugar: 'ceremonia' },
      { hora: '', titulo: 'Recepción', icono: 'copas', lugar: 'recepcion' },
      // { hora: '22:00', titulo: 'Fiesta', icono: 'musica' },
    ],

    vestimenta: {
      codigo: 'Elegante',       // ej.: 'Formal' o 'Elegante sport'
      texto: '',                // indicación opcional, ej.: 'Te pedimos evitar el color blanco.'
    },

    regalos: {
      texto: 'Tu presencia es nuestro mejor regalo. Si además querés hacernos un obsequio, te dejamos nuestros datos.',
      cuentas: [
        { etiqueta: 'Alias', valor: '' },
        { etiqueta: 'CBU', valor: '' },
        { etiqueta: 'Titular', valor: '' },
      ],
    },
  },

  // ---- Página "Nuestra historia" -----------------------------------------
  // Cada elemento es un párrafo.
  historia: [
    // 'Nos conocimos en …',
  ],

  // ---- Fotos de la pareja -----------------------------------------------
  // src: ruta de la foto (vacío = espacio reservado). color: false = se muestra en blanco y negro.
  // encuadre: qué parte de la foto se ve cuando el marco la recorta ('horizontal vertical').
  fotos: {
    // Las tres Polaroids de la invitación (acceso a "Nuestra historia")
    invitacion: [
      { src: 'assets/fotos/historia-abrazo.jpg', alt: 'Belén y Agustín abrazados frente a una pared verde', color: false, encuadre: '57% 40%' },
      { src: 'assets/fotos/historia-compromiso.jpg', alt: 'Belén y Agustín en la playa; ella muestra el anillo de compromiso', color: false, encuadre: '50% 30%' },
      { src: 'assets/fotos/historia-tren.jpg', alt: 'Belén y Agustín asomados a la ventana de un tren', color: false, encuadre: '45% 32%' },
    ],
    // Collage de la página "Nuestra historia"
    historia: [
      { src: 'assets/fotos/historia-tren.jpg', alt: 'Belén y Agustín asomados a la ventana de un tren', color: false, encuadre: '46% 30%' },
      { src: 'assets/fotos/historia-compromiso.jpg', alt: 'Belén y Agustín en la playa; ella muestra el anillo de compromiso', color: true, encuadre: '50% 40%' },
      { src: 'assets/fotos/historia-abrazo.jpg', alt: 'Belén y Agustín abrazados frente a una pared verde', color: false, encuadre: '57% 40%' },
    ],
  },

  // ---- Imágenes decorativas ---------------------------------------------
  imagenes: {
    cabecera: 'assets/img/hortensias-cabecera.jpg',  // cabeceras de Detalles, Historia y Confirmar
    franja: 'assets/img/hortensias-franja.jpg',      // franja final con los nombres
    floral: 'assets/img/hortensias-azul.jpg',        // foto detrás de la tarjeta de asistencia
  },

  // Ramos provisionales. Para usar un pack PNG, reemplazá estas rutas
  // (por ejemplo 'assets/flores/ramo-1.png'). Ver LEEME.md.
  flores: {
    alto: 'assets/flores/ramo-alto.svg',
    esquina: 'assets/flores/ramo-esquina.svg',
    chico: 'assets/flores/ramo-chico.svg',
    columna: 'assets/flores/ramo-columna.svg',
    polaroid: 'assets/flores/ramo-polaroid.svg',
  },

  // ---- Confirmación de asistencia -----------------------------------------
  rsvp: {
    // URL de la aplicación web de Google Apps Script (ver apps-script/INSTRUCCIONES.md).
    // Mientras esté vacía, el formulario funciona en "modo de prueba" y no guarda nada.
    urlScript: '',
    fechaLimite: '2027-04-08',              // último día para confirmar (inclusive)
    fechaLimiteTexto: '8 de abril de 2027',
    maxAcompanantes: 4,
    mensajeSi: '¡Gracias! Nos vemos el 8 de mayo.',
    mensajeNo: 'Gracias por avisarnos, te vamos a extrañar.',
  },
};
