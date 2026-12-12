// Contenido editable del sitio. Fuente: brief de Lynk & Co Bolivia (dic. 2026).
// Todo lo que el equipo de marketing cambie (WhatsApp, pop-up, redes, sucursales)
// vive aquí para pasar luego a un CMS sin tocar componentes.

export const site = {
  name: "Lynk & Co Bolivia",
  url: "https://lynkco.bo",
  description:
    "Sitio oficial de Lynk & Co en Bolivia. Z20 100 % eléctrico y 08 híbrido enchufable, con el respaldo de General Automotors.",
  // Número nacional de WhatsApp Business: pendiente (Harrison lo envía la próxima semana).
  // Formato internacional sin "+" ni espacios, p. ej. "59170000000".
  whatsappNumber: "",
  email: "contacto@lynkco.bo",
  social: [
    { name: "Facebook", href: "https://www.facebook.com/lynkcobolivia" },
    { name: "Instagram", href: "https://www.instagram.com/lynkcobolivia/" },
    { name: "TikTok", href: "https://www.tiktok.com/@lynkcobolivia" },
    { name: "YouTube", href: "https://www.youtube.com/@LynkCoBolivia" },
  ] as { name: string; href: string }[],
  popup: {
    enabled: true,
    eyebrow: "Test drive · Z20 y 08",
    title: "Siente la diferencia",
    titleAccent: "al volante.",
    body: "Maneja el Z20 o el 08 en Santa Cruz, La Paz, El Alto o Cochabamba.",
    facts: ["Sin costo", "Sin compromiso", "Confirmación por WhatsApp"],
    cta: { label: "Agendar test drive", href: "/test-drive" },
    image: "/media/home/testdrive-duo.webp",
    imageMobile: "/media/home/testdrive-duo-m.webp",
  },
  showPrices: false, // precios ocultos en el lanzamiento (brief)
} as const;

export const nav = [
  { label: "Inicio", href: "/" },
  {
    label: "Modelos",
    href: "/z20",
    children: [
      { label: "Lynk & Co Z20", note: "100 % eléctrico", href: "/z20", img: "/media/home/z20-card-blanco.webp", w: 1116, h: 390 },
      { label: "Lynk & Co 08", note: "Híbrido enchufable", href: "/08", img: "/media/home/08-card.webp", w: 1504, h: 533 },
    ],
  },
  { label: "Test Drive", href: "/test-drive" },
  { label: "Showrooms y Servicio", href: "/showrooms" },
] as const;

export type Pillar = {
  id: string;
  title: string;
  line: string;
  video: string;
  // Primer cuadro exacto del video: se ve mientras carga, sin salto al empezar.
  start: string;
  // Foto representativa para la versión sin movimiento.
  poster: string;
};

// Los cinco pilares de marketing, con los títulos exactos del brief.
export const pillars: Pillar[] = [
  {
    id: "marca",
    title: "Lo extraordinario ha llegado.",
    line: "Una nueva forma de vivir la movilidad. Innovación y personalidad que desafían lo convencional.",
    video: "/media/pillars/marca-v5.mp4",
    start: "/media/pillars/marca-v5-start.webp",
    poster: "/media/pillars/marca-v3-poster.webp",
  },
  {
    id: "calidad",
    title: "La excelencia está en cada detalle.",
    line: "Materiales cuidadosamente seleccionados, acabados refinados y una calidad que se siente desde el primer contacto.",
    video: "/media/pillars/calidad-v5.mp4",
    start: "/media/pillars/calidad-v5-start.webp",
    poster: "/media/pillars/calidad-v3-poster.webp",
  },
  {
    id: "seguridad",
    title: "Diseñado para proteger lo que más importa.",
    line: "Tecnología avanzada de seguridad para que tú y tu familia disfruten cada viaje con mayor tranquilidad.",
    video: "/media/pillars/seguridad-v5.mp4",
    start: "/media/pillars/seguridad-v5-start.webp",
    poster: "/media/pillars/seguridad-v4-poster.webp",
  },
  {
    id: "diseno",
    title: "Diseño sueco. Una clase aparte.",
    line: "La esencia del diseño escandinavo: líneas precisas, elegancia funcional y una identidad inconfundible.",
    video: "/media/pillars/diseno-v3.mp4",
    start: "/media/pillars/diseno-v3-start.webp",
    poster: "/media/pillars/diseno-v3-poster.webp",
  },
  {
    id: "eficiencia",
    title: "Conduce más. Ahorra más.",
    line: "Tecnología eléctrica e híbrida enchufable para reducir el consumo de combustible sin renunciar al placer de conducir.",
    video: "/media/pillars/eficiencia-v4.mp4",
    start: "/media/pillars/eficiencia-v4-start.webp",
    poster: "/media/pillars/eficiencia-v3-poster.webp",
  },
];

export type Location = {
  id: string;
  name: string;
  city: string;
  address?: string;
  kind: "ventas" | "servicio";
  mapsUrl?: string;
  embedQuery?: string; // lat,lng o texto para el mapa embebido
  soon?: string;
};

export const cities = ["Santa Cruz", "El Alto", "La Paz", "Cochabamba", "Potosí"] as const;
// "Santa Cruz" -> "santa-cruz": ancla de cada ciudad en /showrooms.
export const citySlug = (c: string) => c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-");

export const locations: Location[] = [
  // Showrooms
  { id: "cordecruz", name: "Cordecruz", city: "Santa Cruz", kind: "ventas", address: "4to Anillo, Barrio Cordecruz", mapsUrl: "https://goo.gl/maps/jFfdVmSwAUMuLCTq7", embedQuery: "-17.7532132,-63.1593249" },
  { id: "alemana", name: "Alemana", city: "Santa Cruz", kind: "ventas", address: "Av. Alemana y Mutualista, esquina Gral. Román", mapsUrl: "https://maps.app.goo.gl/AHFHic5ZBiT7kEHJ6", embedQuery: "AG Norte General Automotors, Santa Cruz de la Sierra" },
  { id: "equipetrol", name: "Equipetrol", city: "Santa Cruz", kind: "ventas", address: "Barrio Equipetrol", mapsUrl: "https://maps.app.goo.gl/6k3so7ZPMCsCmEJv9", embedQuery: "-17.7611417,-63.1924608" },
  { id: "ventura-sur", name: "Ventura Sur", city: "Santa Cruz", kind: "ventas", address: "Ventura Sur Mall", soon: "Próximamente – principios de 2027" },
  { id: "juan-pablo-ii", name: "Juan Pablo II", city: "El Alto", kind: "ventas", address: "Av. Juan Pablo II N.º 2877", mapsUrl: "https://maps.app.goo.gl/trctRQHJDFkguHVZ9", embedQuery: "-16.501139,-68.171083" },
  { id: "6-de-marzo", name: "6 de Marzo", city: "El Alto", kind: "ventas", address: "Av. 6 de Marzo, zona Molino Andino", mapsUrl: "https://maps.app.goo.gl/1aKXpz4F1w2C2ggt6", embedQuery: "-16.5510979,-68.1784744" },
  { id: "calacoto", name: "Calacoto", city: "La Paz", kind: "ventas", address: "Av. Ballivián N.º 1111, entre calles 17 y 18 de Calacoto, frente a Green Tower", mapsUrl: "https://maps.app.goo.gl/oE29KkwgDwnhGeB77", embedQuery: "-16.5389048,-68.0817674" },
  { id: "cochabamba", name: "Cochabamba", city: "Cochabamba", kind: "ventas", address: "Av. Beijing, esquina Batallón Colorados", mapsUrl: "https://goo.gl/maps/kvZoqpCSZuojs9o38", embedQuery: "-17.3770679,-66.1807964" },
  { id: "potosi", name: "Potosí", city: "Potosí", kind: "ventas", address: "Entre Av. Las Banderas y Clemente", mapsUrl: "https://maps.app.goo.gl/iEysTuNdJZTzmPjD9", embedQuery: "-19.5703526,-65.7544632" },
  // Servicio técnico autorizado
  { id: "st-santa-cruz", name: "Servicio Técnico Santa Cruz", city: "Santa Cruz", kind: "servicio", address: "Av. Banzer, entre 7mo y 8vo Anillo, calle Santa Gema", mapsUrl: "https://maps.google.com/?q=-17.721996,-63.158653", embedQuery: "-17.721996,-63.158653" },
  { id: "st-el-alto", name: "Servicio Técnico El Alto", city: "El Alto", kind: "servicio", mapsUrl: "https://maps.app.goo.gl/a2VkYW1b77RAJVfv8", embedQuery: "-16.5513,-68.1782" },
  { id: "st-la-paz", name: "Servicio Técnico La Paz", city: "La Paz", kind: "servicio", address: "Zona Sur, La Paz", mapsUrl: "https://maps.google.com/?q=-16.521456,-68.165176", embedQuery: "-16.521456,-68.165176" },
  { id: "st-cochabamba", name: "Servicio Técnico Cochabamba", city: "Cochabamba", kind: "servicio", mapsUrl: "https://maps.google.com/?q=-17.357893,-66.186554", embedQuery: "-17.357893,-66.186554" },
];

// "Cómo llegar": abre la ruta en Google Maps hacia el punto exacto de la sucursal.
export const directionsHref = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

export const supportMessage = {
  title: "Respaldo nacional. Siempre cerca de ti.",
  body: "8 showrooms y 4 centros de servicio técnico, con el respaldo de General Automotors, representante oficial de Lynk & Co en Bolivia.",
};

export function whatsappHref(message: string) {
  const text = encodeURIComponent(message);
  return site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function mapEmbedSrc(q: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
}
