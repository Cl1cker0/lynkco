// Datos de los modelos. Fuente única: fichas técnicas locales de General Automotors
// (Z20 AT ARMADO, LynkCo_08_Ficha_Tecnica_GA). No mezclar versiones ni ciclos.

export type Figure = { value: string; unit?: string; label: string; stars?: boolean }; // stars: muestra 5 estrellas en vez de un número
export type Feature = { title: string; body?: string; image: string; alt: string };
export type Paint = {
  slug: string;
  name: string;
  swatch: string; // color del botón
  glow: string; // tono del piso del estudio
  image: string;
  alt: string;
};
export type Version = {
  id: string;
  name: string;
  short: string;
  figures: Figure[];
  extras?: string[]; // lo que suma frente a la otra versión
  tagline?: { title: string; line: string };
};
export type SpecGroup = { title: string; rows: { label: string; values: [string, string] }[] };

// Resultado oficial Euro NCAP (euroncap.com), mostrado en la sección de seguridad.
export type EuroNcap = {
  year: string;
  tested: string; // modelo evaluado, p. ej. "Lynk & Co 02 (Europa)"
  adult: number;
  child: number;
  vru: number; // usuarios vulnerables de la vía
  assist: number; // asistencia a la seguridad
  resultsUrl: string;
  video: string;
  poster: string;
  videoUrl: string;
};

export type Model = {
  slug: "z20" | "08";
  name: string;
  powertrain: string;
  headline: string;
  sentence: string;
  homeFigure: Figure;
  hero: { video1080: string; video720: string; portrait: string; poster: string; posterPortrait: string; start: string; startPortrait: string };
  keyFigures: Figure[];
  versions: [Version, Version];
  versionsIntro?: { title: string; body: string };
  compare: { label: string; values: [string, string] }[];
  paints: Paint[];
  interiors: Paint[];
  exterior: { title: string; body: string; items: Feature[] };
  comfort: { title: string; body: string; items: Feature[]; note?: string };
  tech: { title: string; body: string; items: Feature[] };
  safety: { title: string; assistTitle?: string; body: string; items: Feature[]; ncap: boolean; list: string[]; euroNcap?: EuroNcap };
  charging: { title: string; body: string; image?: string; alt?: string };
  warranty: string[];
  gallery: { src: string; alt: string }[];
  galleryUniform?: boolean; // todas las fotos del mismo tamaño, en 16:9
  // Sesión de fotos completa por color, en el panel "Ver todos los ángulos".
  angles?: { slug: string; name: string; swatch: string; images: { src: string; alt: string }[] }[];
  specs: SpecGroup[];
  ficha: string;
  footnote: string;
};

const z20: Model = {
  slug: "z20",
  name: "Lynk & Co Z20",
  powertrain: "100 % eléctrico",
  headline: "Lynk & Co Z20",
  sentence: "SUV compacto 100 % eléctrico, con tracción trasera y hasta 530 km de autonomía.",
  homeFigure: { value: "530", unit: "km", label: "Hasta 530 km de autonomía" },
  hero: {
    video1080: "/media/z20/hero-1080-v4.mp4",
    video720: "/media/z20/hero-720-v4.mp4",
    portrait: "/media/z20/hero-portrait-v4.mp4",
    poster: "/media/z20/hero-poster.webp",
    posterPortrait: "/media/z20/hero-poster-portrait.webp",
    start: "/media/z20/hero-start-v4.webp",
    startPortrait: "/media/z20/hero-start-portrait-v4.webp",
  },
  keyFigures: [
    { value: "530", unit: "km", label: "Autonomía máxima" },
    { value: "335", unit: "HP", label: "Potencia máxima" },
    { value: "5", label: "Estrellas Euro NCAP", stars: true },
    { value: "100", unit: "%", label: "Eléctrico" },
  ],
  versions: [
    {
      id: "430-pro",
      name: "Z20 430 Pro",
      short: "430 Pro",
      tagline: { title: "Diseñado para tu día a día.", line: "El equilibrio entre eficiencia, confort y tecnología." },
      figures: [
        { value: "430", unit: "km", label: "Autonomía" },
        { value: "235", unit: "HP", label: "Potencia" },
        { value: "300", unit: "Nm", label: "Torque" },
        { value: "51", unit: "kWh", label: "Batería" },
      ],
    },
    {
      id: "530-pro",
      name: "Z20 530 Pro",
      short: "530 Pro",
      tagline: { title: "Lleva tu experiencia más lejos.", line: "Mayor autonomía, más potencia y un diseño que destaca." },
      figures: [
        { value: "530", unit: "km", label: "Autonomía" },
        { value: "335", unit: "HP", label: "Potencia" },
        { value: "373", unit: "Nm", label: "Torque" },
        { value: "61", unit: "kWh", label: "Batería" },
      ],
      extras: ["100 km más de autonomía", "100 HP más de potencia", "Aros de 19 pulgadas", "Apoyabrazos en la segunda fila"],
    },
  ],
  versionsIntro: {
    title: "Encuentra tu Z20 ideal.",
    body: "Dos versiones. Una misma esencia. Elige la que mejor se adapta a tu estilo de vida.",
  },
  compare: [
    { label: "Autonomía", values: ["430 km", "530 km"] },
    { label: "Potencia", values: ["235 HP", "335 HP"] },
    { label: "Torque", values: ["300 Nm", "373 Nm"] },
    { label: "Batería", values: ["51 kWh", "61 kWh"] },
    { label: "Motor eléctrico", values: ["175 kW", "250 kW"] },
    { label: "Carga rápida DC", values: ["150 kW", "150 kW"] },
    { label: "Carga AC", values: ["7,2 kW", "7,2 kW"] },
    { label: "Aros de aluminio", values: ["18 pulgadas", "19 pulgadas"] },
    { label: "Apoyabrazos segunda fila", values: ["No", "Sí"] },
  ],
  paints: [
    { slug: "beige", name: "Beige", swatch: "#cfc3ae", glow: "oklch(70% 0.04 80)", image: "/media/z20/colors/ext-beige.webp", alt: "Lynk & Co Z20 beige, vista lateral" },
    { slug: "plata", name: "Plata", swatch: "#c9ccd0", glow: "oklch(78% 0.01 250)", image: "/media/z20/colors/ext-plata-v2.webp", alt: "Lynk & Co Z20 plata, vista lateral" },
    { slug: "blanco", name: "Blanco", swatch: "#eeeeec", glow: "oklch(90% 0.005 90)", image: "/media/z20/colors/ext-blanco.webp", alt: "Lynk & Co Z20 blanco, vista lateral" },
    { slug: "gris", name: "Gris", swatch: "#6f7479", glow: "oklch(55% 0.01 250)", image: "/media/z20/colors/ext-gris.webp", alt: "Lynk & Co Z20 gris, vista lateral" },
  ],
  interiors: [
    { slug: "beige", name: "Beige", swatch: "#d8c7ad", glow: "oklch(70% 0.04 80)", image: "/media/z20/colors/int-beige.webp", alt: "Interior beige del Lynk & Co Z20" },
    { slug: "gris", name: "Gris", swatch: "#5d6166", glow: "oklch(50% 0.01 250)", image: "/media/z20/colors/int-gris.webp", alt: "Interior gris del Lynk & Co Z20" },
  ],
  exterior: {
    title: "Diseño sueco. Una clase aparte.",
    body: "Elegancia escandinava, carácter deportivo e innovación en cada detalle.",
    items: [
      { title: "Diseño con personalidad", body: "Una silueta deportiva con proporciones de coupé y una identidad inconfundible.", image: "/media/z20/features/design-front-hd.webp", alt: "Lynk & Co Z20 gris frente a un muro azul y un pórtico amarillo" },
      { title: "Iluminación LED distintiva", body: "Una firma luminosa que destaca de día y de noche.", image: "/media/z20/features/design-rear-led-hd.webp", alt: "Parte trasera del Lynk & Co Z20 con su barra de luz LED" },
      { title: "Techo panorámico", body: "Más luz natural y una mayor sensación de amplitud.", image: "/media/z20/features/design-top.webp", alt: "Lynk & Co Z20 visto desde arriba, entre un muro amarillo y uno azul" },
    ],
  },
  comfort: {
    title: "La excelencia está en cada detalle.",
    body: "Materiales cuidadosamente seleccionados y un confort excepcional que elevan cada viaje.",
    items: [
      { title: "Confort en cada viaje", body: "Asientos delanteros calefaccionados y ventilados, con memoria para el conductor.", image: "/media/z20/features/panoramic-roof.webp", alt: "Techo panorámico y asientos beige del Z20" },
      { title: "Versatilidad sin límites", body: "Transforma los asientos traseros en una superficie plana para relajarte y disfrutar de nuevas aventuras.", image: "/media/z20/features/seats-bed.webp", alt: "Asientos traseros abatidos del Z20" },
      { title: "Espacio para todos", body: "Una cabina amplia y acogedora, diseñada para el confort de todos los pasajeros.", image: "/media/z20/features/rear-seats.webp", alt: "Asiento trasero del Z20 con apoyabrazos" },
      { title: "Calidad que se siente", body: "Texturas refinadas, costuras precisas y materiales cuidadosamente seleccionados.", image: "/media/z20/features/seats-white.webp", alt: "Asientos delanteros beige del Z20 con costuras y perforado de detalle" },
    ],
  },
  tech: {
    title: "Tecnología que conecta contigo.",
    body: "Tecnología intuitiva, conectividad sin esfuerzo y una experiencia diseñada en torno a ti.",
    items: [
      { title: "Todo bajo tu control.", body: "Pantalla central de 15,4 pulgadas, cuadro digital de 10,2 pulgadas, Apple CarPlay y cámara de 360°. Todo al alcance de tu mano.", image: "/media/z20/features/screen.webp", alt: "Pantalla central táctil de 15,4 pulgadas del Z20" },
      { title: "Tu espacio. Tu ambiente.", body: "Personaliza la iluminación ambiental y crea la atmósfera perfecta para cada viaje.", image: "/media/z20/features/ambient-light.webp", alt: "Tablero del Z20 con iluminación ambiental" },
      { title: "Sonido que te envuelve.", body: "Sistema de audio premium Harman Kardon®. Claridad, profundidad y precisión en cada nota.", image: "/media/z20/features/sound-hk-beige.webp", alt: "Parlante Harman Kardon en la puerta del Z20 con tapizado beige" },
    ],
  },
  safety: {
    title: "Cinco estrellas Euro NCAP",
    assistTitle: "Seguridad inteligente. Protección integral.",
    body: "Tecnología avanzada que te ayuda a anticipar riesgos y conducir con mayor confianza.",
    items: [
      { title: "Seguridad que se anticipa.", body: "Cinco radares y una cámara de 360° que te ayudan a detectar riesgos en tu entorno.", image: "/media/z20/features/safety-active.webp", alt: "Radares de asistencia del Z20" },
      { title: "Ingeniería al servicio de tu seguridad.", body: "Una estructura de alta resistencia diseñada para absorber y distribuir la energía de un impacto.", image: "/media/z20/features/safety-body.webp", alt: "Estructura del Z20" },
    ],
    ncap: true,
    euroNcap: {
      year: "2025",
      tested: "Lynk & Co 02 (Europa)",
      adult: 90,
      child: 87,
      vru: 83,
      assist: 89,
      resultsUrl: "https://www.euroncap.com/en/results/lynk-%26-co/02/55585",
      video: "/media/ncap/z20-crash-full.mp4",
      poster: "/media/ncap/z20-crash-poster.webp",
      videoUrl: "https://www.youtube.com/watch?v=9zoWcJrplyQ",
    },
    list: [
      "Control de crucero adaptativo en todo el rango de velocidad",
      "Frenado automático de emergencia (AEB)",
      "Asistencia de mantenimiento de carril",
      "Detección de punto ciego y cambio de carril asistido",
      "Alerta de tráfico cruzado delantero y trasero",
      "Cámara de visión de 360°",
    ],
  },
  charging: {
    title: "Hasta 150 kW en carga rápida",
    body: "Carga rápida DC de hasta 150 kW en ruta y carga AC de 7,2 kW en casa, con precalentamiento de batería.",
    image: "/media/z20/features/battery.webp",
    alt: "Batería del Lynk & Co Z20",
  },
  warranty: [
    "Garantía de 5 años o 125.000 km",
    "Instalación gratuita del cargador en tu casa",
    "Servicio técnico de General Automotors en Santa Cruz, El Alto, La Paz y Cochabamba",
  ],
  galleryUniform: true,
  gallery: [
    { src: "/media/z20/gallery/s01.webp", alt: "Firma de luz trasera del Lynk & Co Z20 sobre fondo naranja" },
    { src: "/media/z20/gallery/s02.webp", alt: "Vista trasera superior del Lynk & Co Z20 con su barra de luz" },
    { src: "/media/z20/gallery/s03.webp", alt: "Lynk & Co Z20 blanco en estudio, vista frontal tres cuartos" },
    { src: "/media/z20/gallery/s04.webp", alt: "Luz trasera LED del Z20 en primer plano" },
    { src: "/media/z20/gallery/s05.webp", alt: "Rueda y costado del Lynk & Co Z20" },
    { src: "/media/z20/gallery/s06.webp", alt: "Lynk & Co Z20 gris en estudio con luz naranja" },
    { src: "/media/z20/gallery/s07.webp", alt: "Lynk & Co Z20 gris de perfil en estudio" },
  ],
  specs: [
    {
      title: "Motor y batería",
      rows: [
        { label: "Tipo", values: ["Eléctrico (BEV)", "Eléctrico (BEV)"] },
        { label: "Tracción", values: ["Trasera (RWD)", "Trasera (RWD)"] },
        { label: "Motor", values: ["E1 175 kW", "E2 250 kW"] },
        { label: "Potencia", values: ["235 HP", "335 HP"] },
        { label: "Torque", values: ["300 Nm", "373 Nm"] },
        { label: "Batería", values: ["51 kWh", "61 kWh"] },
        { label: "Autonomía", values: ["430 km", "530 km"] },
        { label: "Carga rápida DC", values: ["150 kW", "150 kW"] },
        { label: "Carga AC", values: ["7,2 kW", "7,2 kW"] },
      ],
    },
    {
      title: "Exterior",
      rows: [
        { label: "Aros de aluminio", values: ["18 pulgadas", "19 pulgadas"] },
        { label: "Rejilla frontal activa", values: ["Sí", "Sí"] },
        { label: "Manijas ocultas", values: ["Sí", "Sí"] },
        { label: "Techo panorámico fijo", values: ["Sí", "Sí"] },
        { label: "Maletero con apertura eléctrica", values: ["Sí", "Sí"] },
        { label: "Compartimiento de carga delantero", values: ["Sí", "Sí"] },
      ],
    },
    {
      title: "Interior y confort",
      rows: [
        { label: "Asientos", values: ["Ecocuero", "Ecocuero"] },
        { label: "Asientos delanteros calefaccionados y ventilados", values: ["Sí", "Sí"] },
        { label: "Asiento del conductor eléctrico con memoria", values: ["6 direcciones", "6 direcciones"] },
        { label: "Apoyabrazos segunda fila", values: ["No", "Sí"] },
        { label: "Climatizador automático bizona", values: ["Sí", "Sí"] },
        { label: "Iluminación ambiental ajustable", values: ["Sí", "Sí"] },
      ],
    },
    {
      title: "Tecnología",
      rows: [
        { label: "Pantalla central", values: ["15,4 pulgadas", "15,4 pulgadas"] },
        { label: "Cuadro de instrumentos", values: ["10,2 pulgadas", "10,2 pulgadas"] },
        { label: "Apple CarPlay y Carlink", values: ["Sí", "Sí"] },
        { label: "Wi-Fi y actualizaciones OTA", values: ["Sí", "Sí"] },
        { label: "Parlantes", values: ["8 + exteriores", "8 + exteriores"] },
        { label: "Cargador inalámbrico", values: ["Sí", "Sí"] },
      ],
    },
    {
      title: "Seguridad",
      rows: [
        { label: "Airbags frontales, laterales, de cortina y central", values: ["Sí", "Sí"] },
        { label: "Control crucero adaptativo", values: ["Sí", "Sí"] },
        { label: "Frenado automático de emergencia", values: ["Sí", "Sí"] },
        { label: "Cambio de carril asistido", values: ["Sí", "Sí"] },
        { label: "Cámara de 360°", values: ["Sí", "Sí"] },
        { label: "Radares de ondas milimétricas", values: ["5", "5"] },
      ],
    },
  ],
  ficha: "/fichas/lynk-co-z20-ficha-tecnica.pdf",
  footnote: "Cifras según la ficha técnica oficial de General Automotors. La autonomía real varía según el manejo, el clima y la ruta.",
};

const m08: Model = {
  slug: "08",
  name: "Lynk & Co 08",
  powertrain: "Híbrido enchufable",
  headline: "Lynk & Co 08",
  sentence: "SUV híbrido enchufable de 408 CV, hasta 230 km en modo eléctrico y 1.400 km en total.",
  homeFigure: { value: "1.400", unit: "km", label: "Hasta 1.400 km de autonomía total (CLTC)" },
  hero: {
    video1080: "/media/08/hero-1080.mp4",
    video720: "/media/08/hero-720.mp4",
    portrait: "/media/08/hero-portrait.mp4",
    poster: "/media/08/hero-poster.webp",
    posterPortrait: "/media/08/hero-poster-portrait.webp",
    start: "/media/08/hero-start.webp",
    startPortrait: "/media/08/hero-start-portrait.webp",
  },
  keyFigures: [
    { value: "408", unit: "CV", label: "Potencia combinada aprox." },
    { value: "1.400", unit: "km", label: "Autonomía total máxima (CLTC)" },
    { value: "5", label: "Estrellas Euro NCAP", stars: true },
    { value: "230", unit: "km", label: "En modo 100 % eléctrico (CLTC)" },
  ],
  versions: [
    {
      id: "160-max",
      name: "08 160 Max",
      tagline: { title: "El equilibrio perfecto.", line: "Eficiencia, potencia y confort premium para disfrutar cada día." },
      short: "160 Max",
      figures: [
        { value: "160", unit: "km", label: "Eléctrica CLTC" },
        { value: "1.300", unit: "km", label: "Total CLTC" },
        { value: "28,3", unit: "kWh", label: "Batería" },
        { value: "14", unit: "min", label: "DC 30 a 80 %" },
      ],
    },
    {
      id: "230-ultra",
      name: "08 230 Ultra",
      tagline: { title: "Eleva cada experiencia.", line: "Mayor autonomía eléctrica, tecnología avanzada y un nivel superior de confort." },
      short: "230 Ultra",
      figures: [
        { value: "230", unit: "km", label: "Eléctrica CLTC" },
        { value: "1.400", unit: "km", label: "Total CLTC" },
        { value: "38,2", unit: "kWh", label: "Batería" },
        { value: "15", unit: "min", label: "DC 30 a 80 %" },
      ],
      extras: [
        "70 km más en modo eléctrico",
        "Head-up display con realidad aumentada",
        "Masaje en asientos delanteros y traseros",
        "Asientos traseros calefaccionados y ventilados",
      ],
    },
  ],
  versionsIntro: {
    title: "Encuentra tu 08 ideal.",
    body: "Dos versiones. Una misma esencia. Elige la que mejor se adapta a tu estilo de vida.",
  },
  compare: [
    { label: "Autonomía eléctrica CLTC", values: ["160 km", "230 km"] },
    { label: "Autonomía eléctrica WLTC", values: ["130 km", "185 km"] },
    { label: "Autonomía total CLTC", values: ["1.300 km", "1.400 km"] },
    { label: "Batería", values: ["28,3 kWh", "38,2 kWh"] },
    { label: "Potencia combinada", values: ["300 kW (408 CV)", "300 kW (408 CV)"] },
    { label: "Torque combinado", values: ["615 Nm", "615 Nm"] },
    { label: "Carga DC del 30 al 80 %", values: ["14 min", "15 min"] },
    { label: "Head-up display AR de 9,5 pulgadas", values: ["No", "Sí"] },
    { label: "Masaje en asientos delanteros y traseros", values: ["No", "Sí"] },
    { label: "Asientos traseros calefaccionados y ventilados", values: ["No", "Sí"] },
  ],
  paints: [
    { slug: "negro", name: "Negro", swatch: "#1b1c1e", glow: "oklch(35% 0.005 250)", image: "/media/08/colors/ext-negro.webp", alt: "Lynk & Co 08 negro" },
    { slug: "blanco", name: "Blanco", swatch: "#ecebe8", glow: "oklch(90% 0.005 90)", image: "/media/08/colors/ext-blanco.webp", alt: "Lynk & Co 08 blanco con techo negro" },
    { slug: "gris", name: "Gris", swatch: "#5f6368", glow: "oklch(55% 0.01 250)", image: "/media/08/colors/ext-gris.webp", alt: "Lynk & Co 08 gris con techo negro" },
  ],
  interiors: [
    { slug: "gris", name: "Gris", swatch: "#3a3b3d", glow: "oklch(45% 0.01 250)", image: "/media/08/colors/int-gris-v2.webp", alt: "Interior gris del Lynk & Co 08" },
  ],
  exterior: {
    title: "Diseño sueco. Una clase aparte.",
    body: "Líneas precisas, proporciones equilibradas y una identidad que no pasa desapercibida.",
    items: [
      { title: "Una presencia inconfundible.", body: "Un frontal expresivo que combina carácter y sofisticación.", image: "/media/08/features/design-front.webp", alt: "Lynk & Co 08 blanco con techo negro, vista frontal tres cuartos" },
      { title: "Elegancia en cada línea.", body: "Una silueta fluida, con techo negro en contraste y detalles cuidadosamente integrados.", image: "/media/08/features/design-side.webp", alt: "Lynk & Co 08 blanco de perfil frente a una pared de madera" },
      { title: "Una firma luminosa propia.", body: "Luces traseras LED de extremo a extremo que acentúan el carácter del 08.", image: "/media/08/features/design-rear.webp", alt: "Vista trasera del Lynk & Co 08 con sus luces LED de extremo a extremo" },
    ],
  },

  comfort: {
    title: "La excelencia está en cada detalle.",
    body: "Materiales cuidadosamente seleccionados, acabados refinados y un confort que transforma cada viaje.",
    note: "Equipamiento según versión.",
    items: [
      { title: "Calidad que se siente.", body: "Cuero genuino, costuras de precisión y texturas que transmiten calidad desde el primer contacto.", image: "/media/08/features/seats-front.webp", alt: "Asientos delanteros de cuero del Lynk & Co 08 con detalles cobre" },
      { title: "Una nueva perspectiva.", body: "Techo panorámico con cortina eléctrica que aporta luz natural y realza la sensación de amplitud.", image: "/media/08/features/interior-roof.webp", alt: "Techo panorámico del Lynk & Co 08 visto desde el interior" },
      { title: "Diseño con propósito.", body: "Acabados metálicos y superficies cuidadosamente diseñadas que combinan elegancia y funcionalidad.", image: "/media/08/features/console.webp", alt: "Consola central del 08" },
      { title: "Confort sin compromisos.", body: "Amplitud y comodidad para todos los pasajeros, con calefacción y ventilación en los asientos traseros de la versión 230 Ultra.", image: "/media/08/features/rear-seats.webp", alt: "Asientos traseros del 08" },
    ],
  },
  tech: {
    title: "Lo extraordinario ha llegado.",
    body: "Innovación inteligente, conectividad avanzada y tecnología diseñada en torno a ti.",
    items: [
      { title: "Todo bajo tu control.", body: "Pantalla táctil de 15,4 pulgadas con Apple CarPlay y actualizaciones remotas (OTA). Conectividad y control al alcance de tu mano.", image: "/media/08/features/screen.webp", alt: "Pantalla central de 15,4 pulgadas del Lynk & Co 08" },
      { title: "La información, frente a tus ojos.", body: "Cuadro de instrumentos digital de 12,3 pulgadas y Head-Up Display con realidad aumentada en la versión 230 Ultra.", image: "/media/08/features/cockpit.webp", alt: "Puesto de conducción del 08 con cuadro digital" },
      { title: "Una experiencia sonora extraordinaria.", body: "Sistema de sonido premium Harman Kardon con 23 parlantes que envuelve cada rincón del habitáculo.", image: "/media/08/features/sound.webp", alt: "Parlante Harman Kardon en el tablero del Lynk & Co 08" },
    ],
  },
  safety: {
    title: "Cinco estrellas Euro NCAP",
    assistTitle: "Seguridad inteligente. Protección integral.",
    body: "Tecnología avanzada que te ayuda a anticipar riesgos y conducir con mayor confianza.",
    items: [
      { title: "Pensado para toda la familia.", body: "Una estructura de alta resistencia y sistemas de seguridad diseñados para proteger a todos los ocupantes.", image: "/media/08/features/ncap-family.webp", alt: "Familia junto al Lynk & Co 08" },
      { title: "Una visión sin límites.", body: "Cámara panorámica de 360° con vista del suelo bajo el vehículo para facilitar las maniobras con mayor precisión.", image: "/media/08/features/camera-360.webp", alt: "Pantalla del 08 mostrando la cámara de 360° y la cámara trasera" },
    ],
    ncap: true,
    euroNcap: {
      year: "2025",
      tested: "Lynk & Co 08",
      adult: 90,
      child: 87,
      vru: 78,
      assist: 81,
      resultsUrl: "https://www.euroncap.com/en/results/lynk-%26-co/08/56198",
      video: "/media/ncap/08-crash.mp4",
      poster: "/media/ncap/08-crash-poster.webp",
      videoUrl: "https://www.youtube.com/watch?v=HUpcQVc5IpE",
    },
    list: [
      "Control crucero adaptativo con asistente de tráfico",
      "Mitigación de colisión frontal y trasera",
      "Asistencia de mantenimiento y cambio de carril",
      "Alerta de punto ciego y de apertura de puertas",
      "Estacionamiento asistido y remoto",
      "Monitoreo del conductor",
    ],
  },
  charging: {
    title: "Eléctrico en la semana, sin límite el fin de semana",
    body: "Hasta 230 km solo con electricidad para el día a día, y el motor 1.5T para viajes largos. Además, entrega 6 kW para conectar lo que necesites.",
    image: "/media/08/features/exterior-grey.webp",
    alt: "Lynk & Co 08 gris con techo negro",
  },
  warranty: [
    "Garantía de 5 años o 125.000 km",
    "Servicio técnico de General Automotors en Santa Cruz, El Alto, La Paz y Cochabamba",
  ],
  galleryUniform: true,
  gallery: [
    { src: "/media/08/gallery/s01.webp", alt: "Lynk & Co 08 negro en estudio, vista trasera tres cuartos" },
    { src: "/media/08/gallery/s02.webp", alt: "Faro y llanta del Lynk & Co 08 negro" },
    { src: "/media/08/gallery/s03.webp", alt: "Lynk & Co 08 blanco con techo negro, vista trasera tres cuartos" },
    { src: "/media/08/gallery/s04.webp", alt: "Espejo y pilar del Lynk & Co 08 blanco" },
    { src: "/media/08/gallery/s05.webp", alt: "Lynk & Co 08 gris con techo negro y llantas de aleación" },
    { src: "/media/08/gallery/s06.webp", alt: "Cabina del 08 con luz ambiental vista a través del vidrio" },
    { src: "/media/08/gallery/s07.webp", alt: "Lynk & Co 08 blanco visto desde arriba con su techo panorámico" },
  ],
  angles: [
    {
      slug: "negro",
      name: "Negro",
      swatch: "#1b1c1e",
      images: [
        { src: "/media/08/angles/negro-01.webp", alt: "Lynk & Co 08 negro, vista trasera tres cuartos" },
        { src: "/media/08/angles/negro-02.webp", alt: "Lynk & Co 08 negro, vista trasera tres cuartos con llantas de aleación" },
        { src: "/media/08/angles/negro-03.webp", alt: "Lynk & Co 08 negro, vista trasera" },
        { src: "/media/08/angles/negro-04.webp", alt: "Lynk & Co 08 negro, vista trasera en estudio" },
        { src: "/media/08/angles/negro-05.webp", alt: "Lynk & Co 08 negro, faro y llanta en primer plano" },
        { src: "/media/08/angles/negro-06.webp", alt: "Lynk & Co 08 negro, espejo y pilar delantero" },
        { src: "/media/08/angles/negro-07.webp", alt: "Lynk & Co 08 negro, detalle del espejo" },
        { src: "/media/08/angles/negro-08.webp", alt: "Lynk & Co 08 negro, cabina vista a través del vidrio" },
        { src: "/media/08/angles/negro-09.webp", alt: "Lynk & Co 08 negro, vista superior" },
        { src: "/media/08/angles/negro-10.webp", alt: "Lynk & Co 08 negro, vista superior con techo panorámico" },
      ],
    },
    {
      slug: "blanco",
      name: "Blanco",
      swatch: "#ecebe8",
      images: [
        { src: "/media/08/angles/blanco-01.webp", alt: "Lynk & Co 08 blanco con techo negro, vista trasera tres cuartos" },
        { src: "/media/08/angles/blanco-02.webp", alt: "Lynk & Co 08 blanco con techo negro, vista trasera tres cuartos con llantas de aleación" },
        { src: "/media/08/angles/blanco-03.webp", alt: "Lynk & Co 08 blanco con techo negro, vista trasera" },
        { src: "/media/08/angles/blanco-04.webp", alt: "Lynk & Co 08 blanco con techo negro, vista trasera en estudio" },
        { src: "/media/08/angles/blanco-05.webp", alt: "Lynk & Co 08 blanco con techo negro, faro y llanta en primer plano" },
        { src: "/media/08/angles/blanco-06.webp", alt: "Lynk & Co 08 blanco con techo negro, espejo y pilar delantero" },
        { src: "/media/08/angles/blanco-07.webp", alt: "Lynk & Co 08 blanco con techo negro, detalle del espejo" },
        { src: "/media/08/angles/blanco-08.webp", alt: "Lynk & Co 08 blanco con techo negro, cabina vista a través del vidrio" },
        { src: "/media/08/angles/blanco-09.webp", alt: "Lynk & Co 08 blanco con techo negro, vista superior" },
        { src: "/media/08/angles/blanco-10.webp", alt: "Lynk & Co 08 blanco con techo negro, vista superior con techo panorámico" },
      ],
    },
    {
      slug: "gris",
      name: "Gris",
      swatch: "#5f6368",
      images: [
        { src: "/media/08/angles/gris-01.webp", alt: "Lynk & Co 08 gris con techo negro, vista trasera tres cuartos" },
        { src: "/media/08/angles/gris-02.webp", alt: "Lynk & Co 08 gris con techo negro, vista trasera tres cuartos con llantas de aleación" },
        { src: "/media/08/angles/gris-03.webp", alt: "Lynk & Co 08 gris con techo negro, vista trasera" },
        { src: "/media/08/angles/gris-04.webp", alt: "Lynk & Co 08 gris con techo negro, vista trasera en estudio" },
        { src: "/media/08/angles/gris-05.webp", alt: "Lynk & Co 08 gris con techo negro, faro y llanta en primer plano" },
        { src: "/media/08/angles/gris-06.webp", alt: "Lynk & Co 08 gris con techo negro, espejo y pilar delantero" },
        { src: "/media/08/angles/gris-07.webp", alt: "Lynk & Co 08 gris con techo negro, detalle del espejo" },
        { src: "/media/08/angles/gris-08.webp", alt: "Lynk & Co 08 gris con techo negro, cabina vista a través del vidrio" },
        { src: "/media/08/angles/gris-09.webp", alt: "Lynk & Co 08 gris con techo negro, vista superior" },
        { src: "/media/08/angles/gris-10.webp", alt: "Lynk & Co 08 gris con techo negro, vista superior con techo panorámico" },
      ],
    },
    {
      slug: "interior",
      name: "Interior",
      swatch: "#3a3b3d",
      images: [
        { src: "/media/08/angles/interior-01.webp", alt: "Interior del Lynk & Co 08, puesto de conducción" },
        { src: "/media/08/angles/interior-02.webp", alt: "Interior del Lynk & Co 08, pantalla central y luz ambiental" },
        { src: "/media/08/angles/interior-03.webp", alt: "Interior del Lynk & Co 08, volante" },
        { src: "/media/08/angles/interior-04.webp", alt: "Interior del Lynk & Co 08, asientos delanteros" },
        { src: "/media/08/angles/interior-05.webp", alt: "Interior del Lynk & Co 08, vista superior de la cabina" },
        { src: "/media/08/angles/interior-06.webp", alt: "Interior del Lynk & Co 08, asiento trasero" },
        { src: "/media/08/angles/interior-07.webp", alt: "Interior del Lynk & Co 08, consola central" },
        { src: "/media/08/angles/interior-08.webp", alt: "Interior del Lynk & Co 08, detalle del parlante" },
      ],
    },
  ],
  specs: [
    {
      title: "Motor y sistema híbrido",
      rows: [
        { label: "Tipo", values: ["Híbrido enchufable (PHEV)", "Híbrido enchufable (PHEV)"] },
        { label: "Motor a gasolina", values: ["1.5T Evo, 120 kW", "1.5T Evo, 120 kW"] },
        { label: "Motor eléctrico delantero", values: ["180 kW / 350 Nm", "180 kW / 350 Nm"] },
        { label: "Potencia combinada", values: ["300 kW (408 CV)", "300 kW (408 CV)"] },
        { label: "Torque combinado", values: ["615 Nm", "615 Nm"] },
        { label: "Transmisión", values: ["3DHT Evo", "3DHT Evo"] },
        { label: "Tracción", values: ["Delantera (eFWD)", "Delantera (eFWD)"] },
      ],
    },
    {
      title: "Batería y autonomía",
      rows: [
        { label: "Batería", values: ["28,3 kWh", "38,2 kWh"] },
        { label: "Autonomía eléctrica CLTC / WLTC", values: ["160 / 130 km", "230 / 185 km"] },
        { label: "Autonomía total CLTC / WLTC", values: ["1.300 / 1.130 km", "1.400 / 1.185 km"] },
        { label: "Consumo combinado WLTC", values: ["0,94 L/100 km", "0,55 L/100 km"] },
        { label: "Carga DC del 30 al 80 %", values: ["14 min", "15 min"] },
        { label: "Suministro de energía", values: ["6 kW", "6 kW"] },
      ],
    },
    {
      title: "Dimensiones",
      rows: [
        { label: "Largo × ancho × alto", values: ["4.825 × 1.915 × 1.660 mm", "4.825 × 1.915 × 1.660 mm"] },
        { label: "Distancia entre ejes", values: ["2.848 mm", "2.848 mm"] },
        { label: "Maletero", values: ["545 / 1.277 L", "545 / 1.277 L"] },
        { label: "Peso en vacío", values: ["2.050 kg", "2.120 kg"] },
        { label: "Neumáticos", values: ["235/55 R19", "235/55 R19"] },
      ],
    },
    {
      title: "Confort y tecnología",
      rows: [
        { label: "Tapicería", values: ["Cuero genuino", "Cuero genuino"] },
        { label: "Masaje en asientos", values: ["No", "Delanteros y traseros"] },
        { label: "Asientos traseros calefaccionados y ventilados", values: ["No", "Sí"] },
        { label: "Pantalla central / cuadro digital", values: ["15,4 / 12,3 pulgadas", "15,4 / 12,3 pulgadas"] },
        { label: "Head-up display AR", values: ["No", "9,5 pulgadas"] },
        { label: "Sistema de audio", values: ["23 parlantes", "23 parlantes"] },
      ],
    },
    {
      title: "Seguridad y asistencias",
      rows: [
        { label: "Cámara 360° con vista inferior 540°", values: ["Sí", "Sí"] },
        { label: "Control crucero adaptativo", values: ["Sí", "Sí"] },
        { label: "Mitigación de colisión frontal (AEB)", values: ["Sí", "Sí"] },
        { label: "Alerta de punto ciego", values: ["Sí", "Sí"] },
        { label: "Estacionamiento remoto", values: ["Sí", "Sí"] },
      ],
    },
  ],
  ficha: "/fichas/lynk-co-08-ficha-tecnica.pdf",
  footnote: "CLTC y WLTC son ciclos de ensayo distintos. La autonomía y el consumo reales varían. Cifras según la ficha técnica oficial de General Automotors. Algunas funciones conectadas y de asistencia están sujetas a validación local.",
};

export const models = { z20, "08": m08 } as const;
export const modelList = [z20, m08];

export function whatsappMessage(model: Model, version?: Version) {
  const v = version ? ` ${version.short}` : "";
  return `Hola, me interesa el ${model.name}${v}. ¿Me pueden dar más información?`;
}
