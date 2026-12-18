export const ANNIVERSARY_DATA = {
  brandTitle: "Nuestra Historia",
  brandDate: "Hoy y siempre juntos",
  editionBadge: "• TOMO CONMEMORATIVO · EDICIÓN ÚNICA •",
  coverTitle: "NUESTRA HISTORIA",
  coverSubtitle: "27 de Diciembre · Feliz Aniversario",
  coverChronicle: "CRÓNICA DE NUESTRO AMOR · MMXXVI",
  exLibrisYear: "MMXXVI",
  exLibrisShortDate: "27-DIC",
  exLibrisNames: ["NUESTRO", "AMOR"],
  exLibrisDate: "27 de Diciembre",
  exLibrisQuote:
    "Para la persona que convirtió mis días comunes en la aventura más hermosa de mi vida.",
  chapters: [
    {
      num: "I",
      title: "Cápsula del Tiempo",
      subtitle: "Nuestros recuerdos y secretos",
      tag: "ORIGEN",
      pageLabel: "Pág. 03",
      targetStep: 2,
    },
    {
      num: "II",
      title: "Galería de Recuerdos",
      subtitle: "Instantáneas que no se borran",
      tag: "FOTOS",
      pageLabel: "Pág. 03",
      targetStep: 2,
    },
    {
      num: "III",
      title: "Medidor de Amor",
      subtitle: "¿Cuánto late este corazón?",
      tag: "MÉTRICA",
      pageLabel: "Pág. 05",
      targetStep: 3,
    },
    {
      num: "IV",
      title: "Sorteo Romántico",
      subtitle: "Vales de amor para canjear",
      tag: "JUEGO",
      pageLabel: "Pág. 06",
      targetStep: 3,
    },
  ],
  memories: [
    {
      id: "inicio", // Identificador único (sin espacios ni tildes)
      title: "Nuestro inicio", // Nombre del recuerdo
      dateLabel: "5 AGO 2026", // Fecha corta debajo de la Polaroid
      momentTag: "5 AGOSTO 2026", // Fecha en la esquina superior derecha del reverso
      image: "/images/memories/crusifix_flaca_conociendose.jpeg", // Ruta sin /public
      note: "¿Recuerdas nuestro encuentro? Cuando por fin nos conocimos, aquel día se volvió el más hermoso de mi vida. Poder vernos cara a cara fue simplemente espectacular, aunque, siendo sincero, estuve tan nervioso que no sabía qué decir ni qué hacer. Pero en cuanto tomaste mi mano, todo el temor se disipó y la claridad se volvió mi realidad.",
      songTitle: "Sin Bandera - Entra En Mi Vida",
      songTime: "04:08",
      audioUrl: "/music/memories/Sin Bandera - Entra En Mi Vida (Letra).mp3",
    },
    {
      id: "risas",
      title: "Risas juntos",
      dateLabel: "6 AGO 2026",
      momentTag: "6 AGOSTO 2026",
      image: "/images/memories/crusi_flaca2.png",
      note: "Nuestra primera cita fuera de una pantalla, jejeje... ¿qué tal estuvo, amor? Confiesa, ¿te gustó tanto como a mí o te dejé sin palabras? Gracias por existir y por hacerme sentir tan feliz cada día.",
      songTitle: "Aunque no te pueda ver - Alex Ubago",
      songTime: "04:25",
      audioUrl: "/music/memories/Alex Ubago - Aunque No Te Pueda Ver (Letra).mp3",
    },
    {
      id: "familia",
      title: "Nuestra familia",
      dateLabel: "7 AGO 2026",
      momentTag: "7 AGOSTO 2026",
      image: "/images/memories/family-roblox.jpg",
      note: "Imaginar nuestra family, amor, me hace sonreír de solo pensarlo, jejeje... una princesita igualita a ti, con tu luz, y un principito igualito a mí. I love you so much.",
      songTitle: "Me voy enamorando - Chino y nacho",
      songTime: "03:41",
      audioUrl: "/music/memories/Chino & Nacho - Me Voy Enamorando (Lyric Video Remix) ft. Farruko.mp3",
    },
    {
      id: "fantasia",
      title: "Mundo fantástico",
      dateLabel: "7 AGO 2026",
      momentTag: "7 AGOSTO 2026",
      image: "/images/memories/crusi-roblox-fantasia.jpeg",
      note: "Nuestro viaje a través de aquel mundo fantástico... he de decir que fue hermoso, como un sueño compartido, y sobre todo mágico por haberlo vivido a tu lado.",
      songTitle: "Te vi venir - Sin Bandera",
      songTime: "03:13",
      audioUrl: "/music/memories/SIN BANDERA - Te vi venir Letra.mp3",
    },
    {
      id: "despertar",
      title: "Despertando juntos",
      dateLabel: "12 DIC 2026",
      momentTag: "12 DICIEMBRE 2026",
      image: "/images/memories/cruci-despert.jpeg",
      note: "Despertar abrazado a ti fue lo más sublime que he vivido, sentir el calor de tu piel y recorrerte con mis manos encendió una magia que aún me estremece.",
      songTitle: " High For This - The Weekend",
      songTime: "04:11",
      audioUrl: "/music/memories/The Weeknd - High For This (Sub. Español).mp3",
    },
    {
      id: "karaoke",
      title: "Karaoke juntos",
      dateLabel: "13 DIC 2026",
      momentTag: "13 DICIEMBRE 2026",
      image: "/images/memories/karaoke-crusi.jpg",
      note: "El karaoke, nuestro rincón especial, donde entre melodías y miradas cómplices nos dejamos llevar por el corazón y dimos ese hermoso paso juntos.",
      songTitle: "Regresa - Eva Ayllon",
      songTime: "04:36",
      audioUrl: "/music/memories/EVA AYLLON - Regresa LETRA.mp3",
    },
    {
      id: "parque",
      title: "Parque del Amor",
      dateLabel: "13 DIC 2026",
      momentTag: "13 DICIEMBRE 2026",
      image: "/images/memories/cruci-parque.jpeg",
      note: "El Parque del Amor, donde tu calidez me envolvió por completo y el mundo pareció detenerse a nuestro alrededor, un instante que quedó grabado para siempre en mi memoria",
      songTitle: "Flor Pálida - Marc Anthony",
      songTime: "04:36",
      audioUrl: "/music/memories/Marc Anthony - Flor Pálida (Letra Lyrics).mp3",
    }

  ],
  loveMeter: {
    overflowMessage: "«¡Mi corazón está completamente desbordado por ti!»",
    basePercent: 999999,
    stepIncrement: 123456,
  },
  vouchers: [
    "Cena romántica a la luz de las velas + masaje relajante sin prisa",
    "Desayuno en la cama con tu café o bebida favorita",
    "Noche de películas y mimos con palomitas ilimitadas",
    "Paseo al atardecer eligiendo tú el rumbo y la música",
    "Día libre de pendientes: yo me encargo de todo por ti",
    "Postre sorpresa + tarde de conversación sin celulares",
  ],
  epilogue: {
    greeting: "Mi amor,",
    paragraph1:
      "Mi amor... ¿Te acuerdas de ese momento en que todo cambió? Cuando por fin nos encontramos, el tiempo pareció bajar la voz solo para nosotros y ese día se quedó grabado bien hondo, como lo más luminoso que me ha pasado en la vida. Caminar a tu lado por ese mundo fantástico fue como estar dentro de un sueño despierto. Cada rincón brillaba distinto, pero lo más bonito de todo no estaba en el paisaje... era sentir tu mano apretando la mía y saber que eras tú. Y después llegó lo que tanto esperaba en silencio: verte de frente, sin pantallas ni distancias entre los dos. Fue increíble... aunque te lo digo bajito: estaba tan nervioso que se me olvidó qué decir y qué hacer. Bastó que tomaras mi mano para que se me quitara el temblor y entendiera, clarito, que mi lugar era ahí. Nuestra primera cita en persona, jejeje... dime la verdad al oído, amor: ¿te gustó tanto como a mí o sí te dejé sin palabras?",
    paragraph2:
      "Desde entonces, cada recuerdo contigo se ha vuelto un lugar al que siempre quiero volver. Me acuerdo de esa tarde en aquel parque , cuando tu calidez me envolvió por completo y el mundo entero pareció quedarse quieto para guardar ese instante solo para nosotros. Y del karaoke, nuestro rincón secreto, donde entre canciones, miradas que decían todo y el corazón latiendo fuerte, nos atrevimos a dar ese paso juntos. Y despertar teniéndote entre mis brazos... es tan suave y tan profundo que cuesta decirlo en voz alta. Sentir el calor de tu piel y recorrerte despacio encendió algo tan real que, cada vez que lo pienso, me vuelve a estremecer. Gracias por existir, por llegar así a mi vida y por hacerme tan feliz cada día.",
    highlightQuote: "“Te amo hoy, mañana y en cada aniversario por venir.”",
    signoffTop: "Con todo mi amor,",
    signoffBold: "Franccesco",
  },
  promises: [
    {
      num: "1",
      text: "Prometo jamás dejar de darte el beso de buenos días, sin importar cuán rápido corra la mañana.",
      footer: "SELLO DE AMANECER · DIARIO",
    },
    {
      num: "2",
      text: "Prometo viajar a donde sea mientras sea a tu lado, perdiéndonos en ciudades viejas y bajo cielos desconocidos.",
      footer: "BRÚJULA COMPARTIDA · SIEMPRE",
    },
    {
      num: "3",
      text: "Prometo reírnos incluso en los días nublados, abrazándote más fuerte cuando arrecie la tormenta.",
      footer: "REFUGIO INCONDICIONAL · ETERNO",
    },
    {
      num: "4",
      text: "Prometo reírnos incluso en los días nublados, abrazándote más fuerte cuando arrecie la tormenta.",
      footer: "REFUGIO INCONDICIONAL · ETERNO",
    }
  ],
  milestoneLabel: "2 meses más de amor celebrados",
  whatsappText:
    "Feliz aniversario este 27 de diciembre ❤️ Quise compartirte este recuerdo.",
};