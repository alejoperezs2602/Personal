"use client";

import { motion } from "framer-motion";
import { Calendar, Check, Clock, MapPin, Sparkles } from "lucide-react";
import { DatePlanOption } from "@/config/invitation";

interface PlanCardProps {
  plan: DatePlanOption;
  selected: boolean;
  onSelect: () => void;
  index: number;
}

export function PlanCard({ plan, selected, onSelect, index }: PlanCardProps) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      className={`group relative flex h-full w-full cursor-pointer flex-col rounded-2xl p-6 text-left transition-all duration-300 focus:outline-none sm:p-7 ${
        selected
          ? "border-2 border-[#7A2634] bg-gradient-to-b from-[#FFFDF9] via-[#FDF7F0] to-[#F7EAE6] shadow-[0_24px_55px_-20px_rgba(122,38,52,0.34)] ring-4 ring-[#7A2634]/10"
          : "stationery-card hover:border-[#C5A059]/75 hover:shadow-[0_22px_48px_-22px_rgba(70,20,30,0.24)]"
      }`}
    >
      {/* Doble marco interno fino */}
      <div
        className={`pointer-events-none absolute inset-2.5 rounded-xl border transition-colors ${
          selected ? "border-[#C5A059]/55" : "border-[#C5A059]/22"
        }`}
      />

      {/* Cabecera: Número romano + sello de selección */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.3em] text-[#9A7A3C] uppercase">
            Opción {plan.roman} · {plan.vibe}
          </span>
          <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#C5A059]/35 bg-[#FAF4E8] px-3 py-1 text-xs font-medium text-[#5A242D]">
            <MapPin className="h-3.5 w-3.5 text-[#8E3B46]" />
            {plan.city}
          </div>
        </div>

        {/* Fecha destacada tipo sello editorial */}
        <div
          className={`flex flex-col items-center rounded-xl border px-3 py-2 text-center transition-colors ${
            selected
              ? "border-[#7A2634] bg-[#7A2634] text-[#FFFDF9]"
              : "border-[#C5A059]/40 bg-[#FFFDF9] text-[#46141E]"
          }`}
        >
          <span className="text-[9px] font-medium tracking-[0.2em] uppercase opacity-80">
            {plan.dayOfWeek}
          </span>
          <span className="font-serif-luxury text-lg leading-tight font-semibold">
            {plan.shortDate}
          </span>
          <span className="text-[9px] tracking-[0.15em] opacity-75">2026</span>
        </div>
      </div>

      {/* Título y descripción */}
      <div className="relative z-10 mt-5">
        <h3 className="font-serif-luxury text-2xl leading-snug font-semibold text-[#2A2120] sm:text-[26px]">
          {plan.title}
        </h3>
        <p className="font-serif-luxury mt-1 text-base italic text-[#7A2634]">
          {plan.subtitle}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#62524F]">
          {plan.description}
        </p>
      </div>

      {/* Divisor dorado */}
      <div className="relative z-10 my-5 h-px w-full bg-gradient-to-r from-transparent via-[#C5A059]/40 to-transparent" />

      {/* Detalles incluidos */}
      <ul className="relative z-10 space-y-2 text-xs text-[#4C3E3B]">
        {plan.highlights.map((item) => (
          <li key={item} className="flex items-center gap-2.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C5A059]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      {/* Pie con fecha completa y botón de estado */}
      <div className="relative z-10 mt-auto pt-6">
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#7D6863]">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#A48140]" />
            {plan.dateLabel}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#A48140]" />
            {plan.timeLabel}
          </span>
        </div>

        <div
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium tracking-[0.18em] uppercase transition-all ${
            selected
              ? "bg-[#7A2634] text-[#FFFDF9] shadow-md"
              : "border border-[#C5A059]/50 bg-[#FFFDF9] text-[#5B252E] group-hover:border-[#7A2634] group-hover:bg-[#7A2634]/5"
          }`}
        >
          {selected ? (
            <>
              <Check className="h-4 w-4 text-[#E7D3A7]" />
              Plan Elegido
            </>
          ) : (
            "Elegir esta cita"
          )}
        </div>
      </div>
    </motion.button>
  );
}
