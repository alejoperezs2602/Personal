"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";

interface EnvelopeIntroProps {
  onOpen: () => void;
}

export function EnvelopeIntro({ onOpen }: EnvelopeIntroProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    setTimeout(() => {
      onOpen();
    }, 950);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03, transition: { duration: 0.6 } }}
      className="relative flex min-h-screen flex-col items-center justify-center px-5 py-12"
    >
      {/* Marco decorativo sutil de esquina */}
      <div className="pointer-events-none fixed inset-4 rounded-2xl border border-[#C5A059]/25 sm:inset-7" />
      <div className="pointer-events-none fixed inset-6 rounded-xl border border-[#C5A059]/12 sm:inset-9" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="mb-3 text-[11px] font-medium tracking-[0.32em] text-[#8E6F36] uppercase"
        >
          {INVITATION_CONFIG.editionLabel}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.28 }}
          className="font-serif-luxury text-4xl font-medium tracking-tight text-[#2A2120] sm:text-5xl"
        >
          {INVITATION_CONFIG.envelopeGreeting}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.45 }}
          className="font-script-luxury mt-1 text-3xl text-[#7A2634] sm:text-4xl"
        >
          {INVITATION_CONFIG.partnerName}
        </motion.p>

        {/* Sobre de papelería de lujo */}
        <motion.button
          type="button"
          onClick={handleOpen}
          aria-label="Abrir invitación"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.55 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.985 }}
          className="group relative mt-10 w-full max-w-[360px] cursor-pointer focus:outline-none"
        >
          {/* Sombra ambiente */}
          <div className="absolute -inset-4 rounded-3xl bg-[#7A2634]/8 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

          {/* Cuerpo del sobre */}
          <div className="relative aspect-[1.48/1] w-full overflow-hidden rounded-xl border border-[#C5A059]/45 bg-gradient-to-b from-[#FFFDF9] via-[#FAF4EA] to-[#F2E8D8] shadow-[0_24px_55px_-22px_rgba(70,20,30,0.34)]">
            {/* Carta interior que asoma al abrir */}
            <motion.div
              animate={opening ? { y: -62, opacity: 1 } : { y: 18, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-5 top-5 bottom-4 flex flex-col items-center justify-start rounded-lg border border-[#C5A059]/35 bg-[#FFFDF9] px-5 pt-5 shadow-sm"
            >
              <span className="text-[9px] tracking-[0.28em] text-[#A27F3E] uppercase">
                Reserva Privada
              </span>
              <p className="font-serif-luxury mt-1.5 text-lg italic text-[#46141E]">
                Tres planes para enamorarnos más...
              </p>
              <div className="mt-2.5 h-px w-14 bg-[#C5A059]/50" />
            </motion.div>

            {/* Solapa izquierda */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(135deg, rgba(244,234,218,0.95) 0%, rgba(251,246,238,0.92) 50%, transparent 50.3%)",
              }}
            />
            {/* Solapa derecha */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(225deg, rgba(242,232,216,0.95) 0%, rgba(250,245,237,0.92) 50%, transparent 50.3%)",
              }}
            />
            {/* Solapa inferior */}
            <svg
              viewBox="0 0 360 243"
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <polygon
                points="0,243 180,115 360,243"
                fill="#F7EFE2"
                stroke="rgba(197,160,89,0.38)"
                strokeWidth="1"
              />
            </svg>

            {/* Solapa superior animada */}
            <motion.div
              animate={
                opening
                  ? { rotateX: 165, opacity: 0.25 }
                  : { rotateX: 0, opacity: 1 }
              }
              transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "top center" }}
              className="pointer-events-none absolute inset-x-0 top-0 h-[56%]"
            >
              <svg
                viewBox="0 0 360 136"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(70,20,30,0.12)]"
                preserveAspectRatio="none"
              >
                <polygon
                  points="0,0 360,0 180,132"
                  fill="#FDF9F2"
                  stroke="rgba(197,160,89,0.48)"
                  strokeWidth="1.2"
                />
              </svg>
            </motion.div>

            {/* Sello de lacre borgoña en el centro */}
            <motion.div
              animate={
                opening
                  ? { scale: 0.65, opacity: 0, y: -12 }
                  : { scale: 1, opacity: 1, y: 0 }
              }
              transition={{ duration: 0.45 }}
              className="absolute top-[52%] left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <div className="wax-seal relative flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 border-[#C5A059]/55 transition-transform duration-300 group-hover:scale-105">
                <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full border border-[#E7D3A7]/45">
                  <span className="font-serif-luxury whitespace-nowrap text-sm font-semibold tracking-[0.1em] text-[#F4E3C1]">
                    {INVITATION_CONFIG.monogram}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.button>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="mt-7 flex flex-col items-center gap-2"
        >
          <p className="max-w-xs text-center text-xs leading-relaxed tracking-[0.16em] text-[#7A635E] uppercase">
            <Sparkles className="mr-1.5 inline-block h-3.5 w-3.5 align-[-2px] text-[#C5A059]" />
            {INVITATION_CONFIG.envelopeSubtext}
          </p>
          <p className="text-[11px] text-[#9A8580]">
            Activa el sonido para una experiencia más especial ♪
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}
