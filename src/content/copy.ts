/**
 * Textos del sitio.
 *
 * - Los marcados como APROBADO están copiados textualmente del brief
 *   (Glasspot_Lab_Brief_Claude_Code.md). No modificarlos sin aprobación.
 * - Los marcados como SUGERIDO son textos de interfaz (botones, ayudas, errores)
 *   que el brief no define. Están listados en 02_Contenido/contenido_pendiente.md
 *   para revisión.
 */

export const copy = {
  marca: "Glasspot Lab",

  inicio: {
    // APROBADO (Martín, 19/11/2026) — gancho nuevo
    titulo: "¿Y si el espacio que te falta ya estuviera en tu casa?",
    complemento:
      "En Glasspot Lab diseñamos soluciones para aprovechar espacios que hoy pasan desapercibidos. Probalas en tu casa y ayudanos a decidir cuáles hacemos realidad.",
    institucional:
      "Somos un equipo argentino que aplica diseño e ingeniería a problemas reales.",
    pregunta: "¿Qué espacio te gustaría transformar?",
  },

  concepto: {
    // APROBADO
    titulo: "Descubrí una nueva forma de aprovechar tu espacio.",
    // SUGERIDO
    cta: "Ver cómo quedaría en mi espacio",
    // APROBADO (Martín, 18/11/2026) — acceso directo al precio
    ctaPrecio: "Ver precio de lanzamiento",
    // SUGERIDO
    volver: "Volver",
    // SUGERIDO
    etiquetaImagen: "Imagen conceptual",
  },

  foto: {
    // APROBADO
    // 01/12/2026 — reposicionamiento (salud y hábitos)
    titulo: "Mostranos la ventana donde trabajarías un rato de pie.",
    parrafos: [
      "Sacale una foto a la ventana, cerca de donde trabajás.",
      "No hace falta mostrar toda la habitación ni preparar nada: alcanza con ver la ventana y lo que la rodea.",
    ],
    // APROBADO (texto del botón)
    botonCamara: "Sacar una foto",
    // SUGERIDO
    botonGaleria: "Elegir una foto de la galería",
    // SUGERIDO
    ejemplo: "Ejemplo de qué mostrar",
    // SUGERIDO
    repetir: "Sacar otra",
    // SUGERIDO
    confirmar: "Usar esta foto",
    // SUGERIDO — consentimiento previo al procesamiento (brief, sección 7)
    consentimiento:
      "Acepto que Glasspot Lab use esta foto únicamente para generar la visualización.",
    // SUGERIDO
    errorFormato:
      "No pudimos abrir esa imagen. Probá con otra foto o sacá una nueva.",
    // SUGERIDO
    privacidadBreve:
      "Antes de usarla, quitamos de la foto los datos de ubicación y del dispositivo.",
  },

  procesando: {
    // APROBADO
    titulo: "Estamos preparando tu imagen.",
    // APROBADO (Martín, 21/11/2026) — frases que rotan debajo de la burbuja mientras se genera.
    // La primera es fija; el resto (estas + las de cada producto en products.ts → frasesEspera)
    // salen mezcladas al azar, sin repetir hasta agotarlas. "Ya casi." aparece recién a los 45 s.
    // 01/12/2026 — reposicionamiento: datos del problema (con fuente, verificados en el
    // original) intercalados con frases de propósito. Formato de dato: "texto|fuente".
    fraseInicial: "No cambies tu escritorio. Cambiá tu rutina.",
    frases: [
      // Datos (verificados el 01/12/2026)
      "1.800 millones de adultos no se mueven lo suficiente.|OMS, 2024",
      "Casi 1 de cada 3 adultos no llega a la actividad física recomendada.|OMS, 2024",
      "La OMS recomienda 150 minutos de actividad por semana. Son unos 21 por día.|OMS",
      "Si nada cambia, en 2030 serían el 35%.|OMS, 2024",
      "Cualquier movimiento suma. Hasta levantarte un rato.|Guías de la OMS",
      "En la oficina pasamos sentados cerca de tres cuartos de la jornada.|NIHR, 2022",
      "Con pausas y un escritorio para estar de pie, oficinistas se sentaron 64 minutos menos por día.|BMJ, 2022",
      "Pausas de hasta 10 minutos: un poco más de energía, un poco menos de fatiga.|PLOS ONE, 2022",
      // Propósito
      "Pequeños cambios. Grandes impactos.",
      "Que trabajar no signifique dejar de moverte.",
      "Sentate. Levantate. Movete. A tu ritmo.",
      "También nos pasa.",
      "Cuidarte no debería ser un lujo.",
      "Diseñado en Argentina.",
    ],
    fraseFinal: "Ya casi.",
    tiempo: "Tarda alrededor de un minuto.",
    // SUGERIDO
    demora: "Está tardando un poco más de lo habitual.",
    // SUGERIDO
    error: "No pudimos preparar la visualización esta vez.",
    // SUGERIDO
    reintentar: "Intentar de nuevo",
    // SUGERIDO
    otraFoto: "Usar otra foto",
    // SUGERIDO
    salir: "Salir",
  },

  ar: {
    boton: "Verlo con realidad aumentada",
    ayuda: "Apuntá el celular a la pared o al marco, al lado del vidrio, y movelo despacio hasta que aparezca. El vidrio solo cuesta detectarlo.",
    fallo: "Tu celular no pudo abrir la realidad aumentada. Probá desde el navegador del teléfono (Chrome o Safari).",
  },

  compartir: {
    boton: "Mandáselo a ese que vive atornillado a la silla",
    // {producto} se reemplaza por el nombre del producto en minúsculas
    texto: "Vos, que vivís atornillado a la silla 👀 Mirá cómo quedó mi ventana… ¿te animás a ver cómo quedaría la tuya?",
    preparando: "Preparando imagen…",
    descargada: "Listo: la imagen se descargó.",
    copiado: "Link copiado. Mantené apretada la imagen para guardarla.",
  },

  resultado: {
    // APROBADO
    aviso:
      "Imagen ilustrativa: el resultado real puede variar.",
    // APROBADO
    pregunta: "¿Te sorprendió esta solución o ya habías visto algo parecido?",
    // APROBADO
    opciones: {
      nueva: "Sí, es la primera vez que veo algo así.",
      conocida: "No, ya había visto alguna solución parecida.",
    },
    // SUGERIDO
    graciasRespuesta: "¡Gracias por contarnos!",
    // SUGERIDO
    continuar: "Continuar",
    // SUGERIDO
    omitir: "Prefiero no responder",
  },

  usos: {
    // SUGERIDO
    titulo: "Más formas de usarlo",
    // 08/12/2026: cuando la primera imagen ya trae un uso aplicado
    subtituloAplicado: "Tu imagen ya muestra cómo trabajar de pie. Probá los otros usos en tu ventana.",
    // SUGERIDO
    verEnMiEspacio: "Ver este uso en mi espacio",
    // SUGERIDO
    preparando: "Preparando este uso en tu espacio…",
    // SUGERIDO
    enTuEspacio: "En tu espacio",
    // SUGERIDO
    error: "No pudimos preparar este uso. Probá con otro o intentá más tarde.",
    // SUGERIDO
    reintentar: "Intentar de nuevo",
  },

  // Versión corta (Martín pidió textos más concisos, 19/11/2026)
  precio: {
    etiqueta: "Precio de lanzamiento",
    // APROBADO (Martín, 21/11/2026)
    bajada: "¿Te gustaría tenerlo a este precio?",
    parrafos: [],
    destacado: "Reservalo gratis: si lo lanzamos, te respetamos este precio.",
    anotarse: "",
    sinPagos: "Sin pagos ni compromiso de compra.",
    sinFecha: "Todavía sin fecha de lanzamiento.",
    reservar: "Reservar mi precio",
    ahoraNo: "Ahora no, gracias",
    // Preventa (07/12/2026). {cupo}, {descuento}, {dias}, {quedan} se completan en el componente.
    preventa: {
      etiqueta: "Precio de preventa",
      beneficio: "{descuento}% menos que el precio de lanzamiento, solo para los primeros {cupo}.",
      quedan: "Quedan {quedan} de {cupo} lugares.",
      destacado: "Sin pago y sin compromiso. Cuando salga al mercado te avisamos y tenés {dias} días para comprarlo a este precio.",
      condiciones: "Una reserva por persona.",
      reservar: "Reservar mi lugar gratis",
    },
  },

  reserva: {
    titulo: "¡Ayudanos a hacerlo realidad!",
    parrafos: ["Si lo comprarías a este precio, dejanos tu contacto."],
    destacado: "Tu interés decide si lo lanzamos.",
    cierreTexto: ["No pagás nada ni te comprometés a comprar."],
    precioReservado: "Tu precio",
    nombre: "Nombre",
    opcional: "(opcional)",
    email: "Correo electrónico",
    telefono: "Teléfono",
    placeholderEmail: "tu@email.com",
    placeholderTelefono: "351 123 4567",
    ayudaContacto: "Completá al menos uno.",
    // 08/12/2026: redactadas como beneficio, para que se entiendan de un vistazo
    consentimientoProducto: "Quiero que me avisen cuando salga a la venta para comprarlo al precio que reservé.",
    consentimientoPromociones: "También quiero enterarme de futuros productos de Glasspot.",
    // 10/12/2026: validación de tamaños sin dar medidas
    tamano: {
      pregunta: "¿Lo necesitarías más grande?",
      actual: "Así me sirve",
      masGrande: "Más grande (notebook de 15\" o mouse)",
    },
    boton: "Confirmar mi reserva",
    aclaracion:
      "Reserva gratuita. No garantiza disponibilidad ni fecha de entrega. Si lanzamos el producto, te avisamos y respetamos este precio durante el plazo indicado. Una reserva por persona.",
    errorFaltaContacto: "Dejanos tu correo o tu teléfono.",
    errorEmail: "Revisá el correo electrónico.",
    errorGuardado: "No pudimos guardar tus datos. Revisá tu conexión y probá de nuevo.",
    errorTelefono: "Revisá el teléfono: código de área y número.",
    errorConsentimiento: "Para reservar, aceptá que te contactemos sobre este producto.",
    volver: "Volver",
  },

  parteDelLab: {
    titulo: "¡Ya sos parte de Glasspot Lab!",
    parrafos: ["Gracias: tu interés nos ayuda a decidir si lo lanzamos."],
    destacado: "Si lo lanzamos, te avisamos y respetamos tu precio.",
    numero: "Sos el #{numero} de los primeros {cupo}.",
    tuPrecio: "Tu precio reservado: {precio}. Cuando lancemos, tenés {dias} días para comprarlo.",
    repetida: "Ya tenías una reserva con estos datos: la mantenemos.",
    gracias: "",
    otras: "Ver otras soluciones",
    compartir: "Mandáselo a ese que vive atornillado a la silla",
    textoCompartir: "Me acordé de vos 👀 Un escritorio de ventana para trabajar un rato de pie.",
  },

  contacto: {
    // APROBADO
    titulo: "¿Querés ser de los primeros en conocer su lanzamiento?",
    // APROBADO
    subtitulo:
      "Suscribite y recibí novedades y descuentos exclusivos para nuestra comunidad.",
    // SUGERIDO (el brief pide "Correo electrónico o teléfono")
    etiquetaCampo: "Correo electrónico o teléfono",
    // SUGERIDO
    placeholder: "tu@email.com o 351 123 4567",
    // APROBADO
    boton: "QUIERO RECIBIR BENEFICIOS",
    // APROBADO
    aclaracion:
      "Tu suscripción es voluntaria. Podés darte de baja cuando quieras.",
    // SUGERIDO — consentimiento comercial (brief, pantalla 6)
    consentimiento:
      "Acepto recibir novedades y promociones de Glasspot Lab por este medio.",
    // SUGERIDO
    omitir: "Prefiero no dejar mis datos",
    // SUGERIDO
    errorFormato: "Revisá el dato: ingresá un email o un teléfono válido.",
    // SUGERIDO
    errorConsentimiento:
      "Para suscribirte, necesitamos que aceptes recibir comunicaciones.",
  },

  cierre: {
    // APROBADO
    titulo: "¡Gracias por descubrir Glasspot Lab!",
    // APROBADO
    parrafos: [
      "Estamos trabajando para transformar espacios desaprovechados en nuevas posibilidades.",
      "Muy pronto vas a conocer nuestras novedades.",
    ],
    // SUGERIDO
    volverInicio: "Volver al inicio",
  },

  pie: {
    // SUGERIDO — principio fundamental del brief
    lema: "Glasspot · Un proyecto de Córdoba, Argentina",
    instagram: "@glasspot.store",
    instagramUrl: "https://www.instagram.com/glasspot.store/",
    privacidad: "Privacidad",
  },
} as const;
