import { DatePlanOption, INVITATION_CONFIG } from "@/config/invitation";

export interface CalendarPayload {
  plan: DatePlanOption;
  spiceLevelLabel?: string;
  hasSecretWish?: boolean;
  includePrivateNote?: boolean;
  secretNoteSummary?: string;
}

const TIMEZONE = "America/Bogota";

function buildEventDetails(payload: CalendarPayload): {
  title: string;
  location: string;
  description: string;
} {
  const { plan, spiceLevelLabel, hasSecretWish, includePrivateNote, secretNoteSummary } = payload;

  const title = `Cita Especial: ${plan.title} ✨`;
  const location = `${plan.city}, Antioquia, Colombia`;

  const lines = [
    `💌 NUESTRA CITA CONFIRMADA`,
    `────────────────────────`,
    `✨ Plan: ${plan.title}`,
    `📍 Lugar: ${plan.city}`,
    `📅 Fecha: ${plan.dateLabel}`,
    `🕰️ Hora: ${plan.timeLabel}`,
    `👗 Dress code sugerido: ${plan.dressCode}`,
    ``,
    `Lo que nos espera:`,
    ...plan.highlights.map((h) => `• ${h}`),
  ];

  if (spiceLevelLabel) {
    lines.push(``, `🔥 Mood elegido: ${spiceLevelLabel}`);
  }

  if (includePrivateNote && secretNoteSummary) {
    lines.push(``, `💋 Confesión secreta: ${secretNoteSummary}`);
  } else if (hasSecretWish) {
    lines.push(``, `🔒 Incluye deseo secreto confirmado (solo entre tú y yo 😉)`);
  }

  lines.push(``, `Con todo mi amor — ${INVITATION_CONFIG.senderName} ♥`);

  return {
    title,
    location,
    description: lines.join("\n"),
  };
}

export function buildGoogleCalendarUrl(payload: CalendarPayload): string {
  const { title, location, description } = buildEventDetails(payload);
  const { plan } = payload;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${plan.calendarStart}/${plan.calendarEnd}`,
    ctz: TIMEZONE,
    details: description,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function downloadIcsCalendarFile(payload: CalendarPayload): void {
  const { title, location, description } = buildEventDetails(payload);
  const { plan } = payload;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Propuesta de Cita//Papeleria de Lujo//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:cita-${plan.id}-${Date.now()}@nuestra-cita`,
    `DTSTAMP:${stamp}`,
    `DTSTART;TZID=${TIMEZONE}:${plan.calendarStart}`,
    `DTEND;TZID=${TIMEZONE}:${plan.calendarEnd}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Nuestra-Cita-${plan.shortDate.replace(/\s+/g, "-")}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
