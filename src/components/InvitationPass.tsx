"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { toPng } from "html-to-image";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  Download,
  Heart,
  ImageDown,
  MapPin,
  Sparkles,
} from "lucide-react";
import { DatePlanOption, INVITATION_CONFIG } from "@/config/invitation";
import {
  buildGoogleCalendarUrl,
  downloadIcsCalendarFile,
} from "@/lib/calendar";

interface InvitationPassProps {
  plan: DatePlanOption;
  spiceLevelLabel: string;
  selectedTemptations: string[];
  customSecretWish: string;
  onChangeChoice: () => void;
}

export function InvitationPass({
  plan,
  spiceLevelLabel,
  selectedTemptations,
  customSecretWish,
  onChangeChoice,
}: InvitationPassProps) {
  const passRef = useRef<HTMLDivElement>(null);
  const [savingImage, setSavingImage] = useState(false);

  const hasSecretWish =
    selectedTemptations.length > 0 || customSecretWish.trim().length > 0;

  const calendarPayload = {
    plan,
    spiceLevelLabel,
    hasSecretWish,
    includePrivateNote: false,
  };

  const googleCalendarHref = buildGoogleCalendarUrl(calendarPayload);

  const handleSavePassImage = async () => {
    if (!passRef.current || savingImage) return;
    setSavingImage(true);
    try {
      const dataUrl = await toPng(passRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#FAF7F2",
      });
      const link = document.createElement("a");
      link.download = `Pase-Nuestra-Cita-${plan.shortDate.replace(/\s+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Error guardando pase:", err);
    } finally {
      setSavingImage(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto w-full max-w-xl px-4 py-10 sm:py-14"
    >
      <div className="mb-6 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/45 bg-[#FFFDF9] px-4 py-1.5 text-[11px] font-medium tracking-[0.22em] text-[#7A2634] uppercase shadow-sm">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A059]" />
          Cita Confirmada · Ya me llegó tu elección
        </span>
        <h2 className="font-serif-luxury mt-4 text-4xl font-medium text-[#2A2120] sm:text-5xl">
          ¡Es oficial, {INVITATION_CONFIG.partnerName}!
        </h2>
        <p className="mt-2 text-sm text-[#6B5A56]">
          Guarda nuestra cita en tu Google Calendar para que no se nos escape ni
          un segundo.
        </p>
      </div>

      {/* Pase Dorado Imprimible / Descargable */}
      <div
        ref={passRef}
        className="stationery-card gold-double-frame relative overflow-hidden rounded-3xl p-7 sm:p-10"
      >
        {/* Cabecera del pase */}
        <div className="flex items-center justify-between border-b border-[#C5A059]/30 pb-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.3em] text-[#9A7A3C] uppercase">
              Pase Oficial de Invitación
            </p>
            <p className="font-script-luxury mt-1 text-3xl text-[#7A2634]">
              Solo tú & yo
            </p>
          </div>
          <div className="wax-seal flex h-14 w-14 items-center justify-center rounded-full border border-[#E7D3A7]/50">
            <span className="font-serif-luxury whitespace-nowrap text-xs font-semibold tracking-[0.08em] text-[#F4E3C1]">
              {INVITATION_CONFIG.monogram}
            </span>
          </div>
        </div>

        {/* Plan elegido */}
        <div className="py-6 text-center">
          <span className="text-[10px] font-semibold tracking-[0.28em] text-[#9A7A3C] uppercase">
            Opción {plan.roman} · {plan.vibe}
          </span>
          <h3 className="font-serif-luxury mt-2 text-3xl leading-tight font-semibold text-[#2A2120] sm:text-4xl">
            {plan.title}
          </h3>
          <p className="font-serif-luxury mt-1.5 text-base italic text-[#7A2634]">
            {plan.subtitle}
          </p>
        </div>

        {/* Grid de fecha, hora, ciudad */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#C5A059]/30 bg-[#FFFDF9]/80 p-4 sm:grid-cols-3">
          <div className="text-center sm:border-r sm:border-[#C5A059]/25 sm:pr-2">
            <span className="text-[10px] tracking-[0.22em] text-[#9A7A3C] uppercase">
              Fecha
            </span>
            <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#2A2120]">
              {plan.shortDate} 2026
            </p>
            <p className="text-[11px] text-[#7A6662]">{plan.dayOfWeek}</p>
          </div>
          <div className="text-center sm:border-r sm:border-[#C5A059]/25 sm:px-2">
            <span className="text-[10px] tracking-[0.22em] text-[#9A7A3C] uppercase">
              Lugar
            </span>
            <p className="font-serif-luxury mt-1 flex items-center justify-center gap-1 text-lg font-semibold text-[#2A2120]">
              <MapPin className="h-4 w-4 text-[#8E3B46]" />
              {plan.city}
            </p>
            <p className="text-[11px] text-[#7A6662]">Antioquia</p>
          </div>
          <div className="text-center sm:pl-2">
            <span className="text-[10px] tracking-[0.22em] text-[#9A7A3C] uppercase">
              Inicio
            </span>
            <p className="font-serif-luxury mt-1 flex items-center justify-center gap-1 text-lg font-semibold text-[#2A2120]">
              <Clock className="h-4 w-4 text-[#C5A059]" />
              {plan.timeLabel.replace("Desde las ", "")}
            </p>
            <p className="text-[11px] text-[#7A6662]">{plan.dressCode}</p>
          </div>
        </div>

        {/* Resumen de su deseo secreto */}
        <div className="mt-5 rounded-2xl border border-[#7A2634]/20 bg-[#7A2634]/[0.04] p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#7A2634] uppercase">
              Mood & Confesión Privada
            </span>
            <span className="text-xs font-medium text-[#7A2634]">
              {spiceLevelLabel}
            </span>
          </div>

          {selectedTemptations.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {selectedTemptations.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[#7A2634]/25 bg-[#FFFDF9] px-2.5 py-1 text-[11px] text-[#5B1F2A]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}

          {customSecretWish.trim() ? (
            <p className="font-serif-luxury mt-2.5 text-base italic text-[#46141E]">
              “{customSecretWish.trim()}”
            </p>
          ) : (
            selectedTemptations.length === 0 && (
              <p className="mt-2 text-xs italic text-[#7A6662]">
                Sorpresa reservada para cuando estemos juntos 😉
              </p>
            )
          )}
        </div>

        {/* Firma */}
        <div className="mt-6 flex items-center justify-between border-t border-dashed border-[#C5A059]/45 pt-4 text-xs text-[#7D6863]">
          <span className="flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 fill-[#8E3B46] text-[#8E3B46]" />
            Con todo mi amor, {INVITATION_CONFIG.senderName}
          </span>
          <span className="flex items-center gap-1 text-[10px] tracking-[0.2em] text-[#9A7A3C] uppercase">
            <Sparkles className="h-3 w-3" />
            VIP
          </span>
        </div>
      </div>

      {/* Botones de acción: Google Calendar + .ics + Guardar Imagen */}
      <div className="mt-6 flex flex-col gap-3">
        <a
          href={googleCalendarHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#7A2634] via-[#8E3141] to-[#6B1F2C] px-6 py-4 text-sm font-medium tracking-[0.14em] text-[#FFFDF9] uppercase shadow-[0_16px_36px_-12px_rgba(122,38,52,0.55)] transition-all hover:brightness-110"
        >
          <CalendarPlus className="h-4 w-4 text-[#F1D59B]" />
          Agregar a mi Google Calendar
        </a>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => downloadIcsCalendarFile(calendarPayload)}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-4 py-3 text-xs font-medium tracking-[0.14em] text-[#46141E] uppercase transition-all hover:border-[#7A2634] hover:bg-[#FAF4EA]"
          >
            <Download className="h-3.5 w-3.5 text-[#9A7A3C]" />
            Apple / Otro Calendario (.ics)
          </button>

          <button
            type="button"
            onClick={handleSavePassImage}
            disabled={savingImage}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-4 py-3 text-xs font-medium tracking-[0.14em] text-[#46141E] uppercase transition-all hover:border-[#7A2634] hover:bg-[#FAF4EA] disabled:opacity-60"
          >
            <ImageDown className="h-3.5 w-3.5 text-[#9A7A3C]" />
            {savingImage ? "Guardando..." : "Guardar Pase en Imagen"}
          </button>
        </div>

        <button
          type="button"
          onClick={onChangeChoice}
          className="mt-2 cursor-pointer text-center text-xs text-[#8A7570] underline decoration-[#C5A059]/60 underline-offset-4 transition-colors hover:text-[#7A2634]"
        >
          ¿Cambiaste de antojo? Volver a ver las opciones
        </button>
      </div>
    </motion.div>
  );
}
