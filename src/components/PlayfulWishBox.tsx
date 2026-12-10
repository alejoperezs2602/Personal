"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Lock, Sparkles } from "lucide-react";
import { INVITATION_CONFIG, SpiceLevel } from "@/config/invitation";

interface PlayfulWishBoxProps {
  spiceLevelId: SpiceLevel["id"];
  onSpiceChange: (id: SpiceLevel["id"]) => void;
  selectedTemptations: string[];
  onToggleTemptation: (chip: string) => void;
  customSecretWish: string;
  onCustomWishChange: (value: string) => void;
}

const FLIRTY_PROMPTS = [
  "Cuéntame ese antojo atrevido que tienes en mente... promete que no te vas a portar bien 😈",
  "¿Qué te gustaría que te haga apenas cerremos la puerta? Escríbelo sin pena... 💋",
  "Confiesa tu fantasía o petición especial para esa noche... queda solo entre tú y yo 🔥",
];

export function PlayfulWishBox({
  spiceLevelId,
  onSpiceChange,
  selectedTemptations,
  onToggleTemptation,
  customSecretWish,
  onCustomWishChange,
}: PlayfulWishBoxProps) {
  const [unfilteredMode, setUnfilteredMode] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);

  const activeSpice =
    INVITATION_CONFIG.spiceLevels.find((s) => s.id === spiceLevelId) ||
    INVITATION_CONFIG.spiceLevels[1];

  const handleToggleUnfiltered = () => {
    const next = !unfilteredMode;
    setUnfilteredMode(next);
    if (next) {
      onSpiceChange("atrevido");
      setPromptIndex((prev) => (prev + 1) % FLIRTY_PROMPTS.length);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7 }}
      className="mx-auto my-12 w-full max-w-3xl px-4"
    >
      <div className="velvet-secret-card relative overflow-hidden rounded-3xl p-6 text-[#FAF3EC] sm:p-9">
        {/* Marco interior champán */}
        <div className="pointer-events-none absolute inset-3 rounded-2xl border border-[#E7D3A7]/25" />

        {/* Brillo cálido cuando se activa el modo atrevido */}
        <AnimatePresence>
          {(unfilteredMode || spiceLevelId === "atrevido") && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#D94E67]/25 blur-3xl"
            />
          )}
        </AnimatePresence>

        <div className="relative z-10">
          {/* Etiqueta superior */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7D3A7]/35 bg-[#FFFDF9]/10 px-3.5 py-1 text-[10px] font-medium tracking-[0.26em] text-[#EED9AE] uppercase">
              <Lock className="h-3 w-3 text-[#E7D3A7]" />
              Solo Para Nosotros · Confidencial
            </span>

            {/* Botón juguetón "Modo sin filtros" */}
            <button
              type="button"
              onClick={handleToggleUnfiltered}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium transition-all ${
                unfilteredMode
                  ? "border-[#F3C677] bg-gradient-to-r from-[#C83E56] to-[#9E243B] text-white shadow-[0_0_24px_rgba(217,78,103,0.48)]"
                  : "border-[#E7D3A7]/35 bg-white/5 text-[#F2DFBA] hover:bg-white/10"
              }`}
            >
              <Flame
                className={`h-3.5 w-3.5 ${
                  unfilteredMode ? "animate-pulse text-[#FFE3A3]" : "text-[#E7D3A7]"
                }`}
              />
              {unfilteredMode ? "Modo sin filtros ON 😈" : "Activar modo atrevido 🔥"}
            </button>
          </div>

          {/* Título y copy coqueto */}
          <div className="mt-5">
            <h2 className="font-serif-luxury text-3xl leading-tight font-medium text-[#FFF8F0] sm:text-4xl">
              ¿Y cuando estemos solos... qué travesura se te antoja?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E9D7D2]/90">
              Esta tarjeta es tu pase libre para pedir lo que quieras sin pena.
              Escoge el nivel de picardía, toca los antojos que te provoquen o
              escríbeme tu deseo más travieso...{" "}
              <span className="font-serif-luxury italic text-[#F4D9A3]">
                prometo cumplirlo.
              </span>
            </p>
          </div>

          {/* Selector de Nivel de Picardía */}
          <div className="mt-6">
            <label className="mb-2.5 block text-[11px] font-medium tracking-[0.22em] text-[#E7D3A7] uppercase">
              1. Elige la temperatura de la cita
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {INVITATION_CONFIG.spiceLevels.map((level) => {
                const isActive = level.id === spiceLevelId;
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onSpiceChange(level.id)}
                    className={`cursor-pointer rounded-xl border p-3.5 text-left transition-all ${
                      isActive
                        ? "border-[#E7D3A7] bg-[#FFFDF9]/15 shadow-[0_10px_28px_-10px_rgba(231,211,167,0.38)]"
                        : "border-white/12 bg-black/15 hover:border-[#E7D3A7]/40 hover:bg-white/8"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{level.emoji}</span>
                      <span className="text-xs font-semibold tracking-wide text-[#FFF8F0]">
                        {level.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-[#DFC8C3]/85">
                      {level.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chips tentadores (multi-selección) */}
          <div className="mt-6">
            <label className="mb-2.5 block text-[11px] font-medium tracking-[0.22em] text-[#E7D3A7] uppercase">
              2. Toca tus antojos secretos (puedes elegir varios)
            </label>
            <div className="flex flex-wrap gap-2">
              {INVITATION_CONFIG.playfulChips.map((chip) => {
                const active = selectedTemptations.includes(chip);
                return (
                  <motion.button
                    key={chip}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => onToggleTemptation(chip)}
                    className={`cursor-pointer rounded-full border px-3.5 py-2 text-xs transition-all ${
                      active
                        ? "border-[#F1D59B] bg-[#F1D59B] font-medium text-[#3A0E17] shadow-[0_6px_18px_-4px_rgba(241,213,155,0.55)]"
                        : "border-[#E7D3A7]/28 bg-white/6 text-[#F7EAE5] hover:border-[#E7D3A7]/65 hover:bg-white/12"
                    }`}
                  >
                    {chip}
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Caja de texto para su confesión personalizada */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="secret-wish-input"
                className="text-[11px] font-medium tracking-[0.22em] text-[#E7D3A7] uppercase"
              >
                3. Tu petición especial o fantasía para esa noche
              </label>
              <span className="text-[11px] italic text-[#E7D3A7]/80">
                {activeSpice.emoji} {activeSpice.label}
              </span>
            </div>

            <div className="relative">
              <textarea
                id="secret-wish-input"
                rows={3}
                value={customSecretWish}
                onChange={(e) => onCustomWishChange(e.target.value)}
                placeholder={FLIRTY_PROMPTS[promptIndex]}
                className="w-full resize-none rounded-2xl border border-[#E7D3A7]/35 bg-[#1B060B]/55 px-4 py-3.5 text-sm text-[#FFF9F2] placeholder-[#D4B3AE]/65 backdrop-blur-sm transition-all focus:border-[#F1D59B] focus:bg-[#1B060B]/75 focus:outline-none focus:ring-2 focus:ring-[#F1D59B]/25"
              />
              <Sparkles className="pointer-events-none absolute right-3.5 bottom-3.5 h-4 w-4 text-[#E7D3A7]/50" />
            </div>

            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#DFC4BE]/75">
              <Lock className="h-3 w-3 shrink-0 text-[#E7D3A7]/70" />
              Solo llegará a mi resumen privado. En Google Calendar quedará discreto 😉
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
