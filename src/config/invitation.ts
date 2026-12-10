export interface DatePlanOption {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  city: string;
  dateLabel: string;
  shortDate: string;
  dayOfWeek: string;
  timeLabel: string;
  vibe: string;
  dressCode: string;
  highlights: string[];
  description: string;
  calendarStart: string; // YYYYMMDDTHHmmss (America/Bogota)
  calendarEnd: string;   // YYYYMMDDTHHmmss (America/Bogota)
  accentTone: "burgundy" | "champagne" | "rose";
}

export interface PhotoMemoryItem {
  id: string;
  src: string | null; // Ej: "/fotos/foto-1.jpg" cuando se agreguen
  caption: string;
  tag: string;
  rotation: number;
  objectPosition?: string;
}

export interface SpiceLevel {
  id: "romantico" | "coqueto" | "atrevido";
  label: string;
  emoji: string;
  tagline: string;
}

export const INVITATION_CONFIG = {
  partnerName: "Mi Amor",
  senderName: "Tuyo siempre",
  monogram: "A & M",
  customMusicUrl: null as string | null, // Si luego subes un MP3 en /public/music/romance.mp3, cámbialo a "/music/romance.mp3"
  editionLabel: "INVITACIÓN PRIVADA · DICIEMBRE 2026",
  envelopeGreeting: "Para la mujer más hermosa",
  envelopeSubtext: "Toca el sello de lacre para descubrir tu invitación",
  letterTitle: "Tengo una propuesta para ti...",
  letterParagraphs: [
    "Quiero regalarnos un momento solo para los dos, lejos de la rutina, donde lo único importante seamos tú, yo y las ganas de disfrutarnos sin mirar el reloj.",
    "He preparado tres planes muy distintos para ese fin de semana de diciembre. Escoge el que más se acomode a tu antojo... y al final, déjame saber qué travesura especial quieres añadirle a nuestra cita.",
  ],
  plans: [
    {
      id: "medellin-cena-noche",
      roman: "I",
      title: "Cena Romántica & Noche Juntos",
      subtitle: "Luces de la ciudad, copas de vino y nosotros sin prisa",
      city: "Medellín",
      dateLabel: "Viernes, 18 de diciembre de 2026",
      shortDate: "18 DIC",
      dayOfWeek: "Viernes",
      timeLabel: "Desde las 7:30 PM",
      vibe: "Íntimo & Sofisticado",
      dressCode: "Elegante romántico",
      highlights: [
        "Cena romántica inolvidable",
        "Brindis y conversación sin afán",
        "Noche entera juntos",
      ],
      description:
        "Una velada pensada para mirarnos lento, cenar delicioso en Medellín y dejar que la noche nos pertenezca por completo.",
      calendarStart: "20261218T193000",
      calendarEnd: "20261219T110000",
      accentTone: "burgundy",
    },
    {
      id: "rionegro-cena-fiesta-noche",
      roman: "II",
      title: "Cena, Fiesta & Noche Juntos",
      subtitle: "Buena comida, música, baile y trasnocho pegaditos",
      city: "Rionegro",
      dateLabel: "Sábado, 19 de diciembre de 2026",
      shortDate: "19 DIC",
      dayOfWeek: "Sábado",
      timeLabel: "Desde las 7:00 PM",
      vibe: "Vibrante & Seductor",
      dressCode: "Chic de fiesta",
      highlights: [
        "Cena deliciosa para empezar",
        "Fiesta, música y baile juntos",
        "Noche intensa hasta el amanecer",
      ],
      description:
        "Empezamos con una gran cena en Rionegro, encendemos la noche con fiesta y copas, y la cerramos a puerta cerrada solo tú y yo.",
      calendarStart: "20261219T190000",
      calendarEnd: "20261220T113000",
      accentTone: "champagne",
    },
    {
      id: "rionegro-almuerzo-compras-tardeo",
      roman: "III",
      title: "Almuerzo, Compras & Tardeo Juntos",
      subtitle: "Un domingo para consentirte, caminar y brindar al atardecer",
      city: "Rionegro",
      dateLabel: "Domingo, 20 de diciembre de 2026",
      shortDate: "20 DIC",
      dayOfWeek: "Domingo",
      timeLabel: "Desde las 12:30 PM",
      vibe: "Chic & Consentido",
      dressCode: "Casual elegante de día",
      highlights: [
        "Almuerzo especial sin afán",
        "Compras y caprichos para ti",
        "Tardeo relajado con buena compañía",
      ],
      description:
        "Un domingo perfecto en Rionegro para almorzar rico, consentirte de compras y cerrar con un tardeo mágico disfrutando juntos.",
      calendarStart: "20261220T123000",
      calendarEnd: "20261220T200000",
      accentTone: "rose",
    },
  ] satisfies DatePlanOption[],

  photos: [
    {
      id: "recuerdo-1",
      src: "/fotos/foto-1.jpg",
      caption: "Mi lugar favorito siempre eres tú",
      tag: "A & M · 01",
      rotation: -2,
      objectPosition: "50% 22%",
    },
    {
      id: "recuerdo-2",
      src: "/fotos/foto-2.jpg",
      caption: "Esa mirada que me derrite",
      tag: "A & M · 02",
      rotation: 2,
      objectPosition: "50% 35%",
    },
  ] satisfies PhotoMemoryItem[],

  spiceLevels: [
    {
      id: "romantico",
      label: "Romántico & Dulce",
      emoji: "🌹",
      tagline: "Besos lentos, abrazos largos y miradas cómplices.",
    },
    {
      id: "coqueto",
      label: "Coqueto & Provocador",
      emoji: "🍷",
      tagline: "Tensión rica, susurros al oído y cero inocencia.",
    },
    {
      id: "atrevido",
      label: "Sin Frenos Esta Noche",
      emoji: "🔥",
      tagline: "No prometo portarme bien... y tú tampoco deberías.",
    },
  ] satisfies SpiceLevel[],

  playfulChips: [
    "Noche sin dormir 😏",
    "Masaje lento con final feliz ✨",
    "Tú mandas esta noche 🖤",
    "Lencería especial solo para ti 💋",
    "Jugar sin reglas + vino 🍷",
    "Sorpréndeme en la habitación 🕯️",
    "Sin prisa y sin ropa 🔥",
    "Te lo digo al oído cuando nos veamos 🤫",
  ],
};
