/* Configuración de cada rubro de la demo.
   Para sumar uno nuevo: copiar un bloque, cambiar textos, precios, horarios,
   colores (demo.css, [data-rubro="..."]) y las fotos de demo/img/. */
window.RUBROS = {
  taller: {
    etiqueta: 'Taller',
    negocio: 'Barro Taller',
    codigo: 'BAR',
    titular: 'Vení a ensuciarte las manos.',
    bajada: 'Clases de cerámica para arrancar de cero. Elegí la clase, mirá qué días hay lugar y dejá tu banco reservado.',
    hero: 'hero-taller.jpg',
    unidad: 'clase', unidades: 'clases', primera: 'la primera clase',
    servicios: [
      { id: 'torno', nombre: 'Clase de torno', min: 120, precio: 1600, foto: 'torno.jpg', alt: 'Pieza de barro sobre el torno', texto: 'Centrás, levantás y te llevás tu primera pieza. Con acompañamiento todo el tiempo.' },
      { id: 'taza', nombre: 'Pintá tu taza', min: 90, precio: 1200, foto: 'esmaltes.jpg', alt: 'Cuatro tazas de cerámica de colores', texto: 'La taza ya está hecha: vos elegís los esmaltes y el diseño. Se hornea y la retirás.' },
      { id: 'dos', nombre: 'Clase para dos', min: 120, precio: 2800, foto: 'dos.jpg', alt: 'Jarrón de terracota y jarra azul', texto: 'Una clase de modelado para venir con alguien. El precio es por los dos.' }
    ],
    pack: { cantidad: 4, descuento: 0.1 },
    extras: [
      { id: 'horno', nombre: 'Segunda pieza', precio: 350, texto: 'Barro y horneado incluidos' },
      { id: 'merienda', nombre: 'Merienda', precio: 280, texto: 'Café o té y algo dulce' }
    ],
    pregunta: { etiqueta: '¿Ya hiciste cerámica antes?', ejemplo: 'Ej.: nunca, es mi primera vez' },
    horarios: ['10:00', '12:30', '15:00', '17:30', '20:00'],
    cerrado: [0, 1],
    dudas: [
      ['¿Tengo que saber algo?', 'No. Las clases están pensadas para quien nunca tocó barro.'],
      ['¿Cuándo me llevo la pieza?', 'La retirás después del horneado. Te contamos la fecha en la clase.']
    ]
  },
  barberia: {
    etiqueta: 'Barbería',
    negocio: 'La Esquina Barbería',
    codigo: 'ESQ',
    titular: 'Tu corte, a tu hora.',
    bajada: 'Corte, barba y afeitado clásico con turno. Elegí el servicio, el horario y pagá online. Llegás y te sentás.',
    hero: 'hero-barberia.jpg',
    unidad: 'turno', unidades: 'turnos', primera: 'el primer turno',
    servicios: [
      { id: 'corte', nombre: 'Corte', min: 40, precio: 750, foto: 'corte.jpg', alt: 'Peines y productos de barbería sobre la mesada', texto: 'Tijera o máquina, terminación con navaja y peinado.' },
      { id: 'afeitado', nombre: 'Afeitado clásico', min: 40, precio: 690, foto: 'afeitado.jpg', alt: 'Brocha y bol con espuma de afeitar', texto: 'Toalla caliente, espuma batida a mano y navaja.' },
      { id: 'completo', nombre: 'Corte y barba', min: 60, precio: 1250, foto: 'completo.jpg', alt: 'Poste de barbería y brocha', texto: 'El servicio completo en un solo turno, con perfilado de barba.' }
    ],
    pack: { cantidad: 4, descuento: 0.1 },
    extras: [
      { id: 'lavado', nombre: 'Lavado', precio: 150, texto: 'Antes del corte' },
      { id: 'diseno', nombre: 'Diseño', precio: 200, texto: 'Líneas o detalles a máquina' }
    ],
    pregunta: { etiqueta: '¿Cómo lo querés?', ejemplo: 'Ej.: degradé bajo, largo arriba' },
    horarios: ['10:00', '11:00', '12:00', '13:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
    cerrado: [0, 1],
    dudas: [
      ['¿Puedo elegir barbero?', 'Escribilo en el formulario y lo vemos en la agenda.'],
      ['¿Cortan a niños?', 'Sí, desde los 4 años, con el mismo turno de corte.']
    ]
  },
  entrenamiento: {
    etiqueta: 'Entrenamiento',
    negocio: 'Impulso Entrenamiento',
    codigo: 'IMP',
    titular: 'Reservá la clase. Después, a moverse.',
    bajada: 'Entrenamiento personalizado, de a uno o de a dos. Elegí la clase, el horario y armá tu semana sin mandar un solo mensaje.',
    hero: 'hero-entrenamiento.jpg',
    unidad: 'clase', unidades: 'clases', primera: 'la primera clase',
    servicios: [
      { id: 'individual', nombre: 'Clase individual', min: 60, precio: 1100, foto: 'pesas.jpg', alt: 'Mancuernas y pesa rusa', texto: 'Una hora con rutina armada para vos y corrección en cada ejercicio.' },
      { id: 'duo', nombre: 'Clase en dúo', min: 60, precio: 1600, foto: 'mat.jpg', alt: 'Colchoneta enrollada, botella y mancuerna', texto: 'Vení con alguien. El precio es por los dos y entrenan juntos.' },
      { id: 'evaluacion', nombre: 'Evaluación y plan', min: 75, precio: 1800, foto: 'evaluacion.jpg', alt: 'Pesas rusas en el piso del gimnasio', texto: 'Medimos punto de partida y te llevás un plan de cuatro semanas.' }
    ],
    pack: { cantidad: 8, descuento: 0.15 },
    extras: [
      { id: 'rutina', nombre: 'Rutina para casa', precio: 500, texto: 'Para los días sin clase' },
      { id: 'casa', nombre: 'Clase en tu casa', precio: 400, texto: 'Llevamos el equipo', direccion: true }
    ],
    pregunta: { etiqueta: '¿Cuál es tu objetivo?', ejemplo: 'Ej.: volver a entrenar después de un año' },
    horarios: ['07:00', '08:30', '10:00', '11:30', '16:00', '17:30', '19:00', '20:30'],
    cerrado: [0],
    dudas: [
      ['Nunca entrené, ¿puedo empezar?', 'Sí. Reservá primero la evaluación y armamos el plan desde ahí.'],
      ['¿Qué llevo?', 'Ropa cómoda, agua y una toalla.']
    ]
  },
  masajes: {
    etiqueta: 'Masajes',
    negocio: 'Serena Masajes',
    codigo: 'SER',
    titular: 'Aflojá el cuerpo. El turno ya lo tenés.',
    bajada: 'Masajes descontracturantes, relajantes y con piedras calientes. Elegí el tuyo, mirá los horarios libres y reservá en un par de minutos.',
    hero: 'hero-masajes.jpg',
    unidad: 'sesión', unidades: 'sesiones', primera: 'la primera sesión',
    servicios: [
      { id: 'descontracturante', nombre: 'Descontracturante', min: 60, precio: 2200, foto: 'toallas.jpg', alt: 'Toallas enrolladas y velas encendidas', texto: 'Presión media a firme en espalda, cuello y hombros. Para tensión acumulada y muchas horas sentado.' },
      { id: 'piedras', nombre: 'Piedras calientes', min: 75, precio: 2800, foto: 'piedras.jpg', alt: 'Piedras de basalto sobre madera', texto: 'Piedras de basalto tibias combinadas con maniobras lentas. La sesión más larga de la carta.' },
      { id: 'relajante', nombre: 'Relajante con aceites', min: 60, precio: 2000, foto: 'aceites.jpg', alt: 'Frascos de aceite color ámbar y eucalipto', texto: 'Movimientos suaves de cuerpo completo con aceites tibios. Ideal para bajar un cambio.' }
    ],
    pack: { cantidad: 4, descuento: 0.1 },
    extras: [
      { id: 'aroma', nombre: 'Aromaterapia', precio: 250, texto: 'Elegís el aroma al llegar' },
      { id: 'domicilio', nombre: 'A domicilio en Montevideo', precio: 600, texto: 'Llevamos la camilla', direccion: true }
    ],
    pregunta: { etiqueta: '¿Alguna zona para trabajar o evitar?', ejemplo: 'Ej.: contractura en el hombro derecho' },
    horarios: ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00', '18:30'],
    cerrado: [0],
    dudas: [
      ['¿Qué tengo que llevar?', 'Nada. Las toallas, los aceites y la música los ponemos nosotros.'],
      ['¿Puedo regalar una sesión?', 'Sí. Reservá con los datos de la persona que la va a recibir y mandale el código.']
    ]
  }
};
