"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Heart, Send, Sparkles } from "lucide-react";
import { INVITATION_CONFIG, SpiceLevel } from "@/config/invitation";
import { ambientMusic } from "@/lib/ambientMusic";
import { EnvelopeIntro } from "./EnvelopeIntro";
import { MusicControl } from "./MusicControl";
import { PhotoMemories } from "./PhotoMemories";
import { PlanCard } from "./PlanCard";
import { PlayfulWishBox } from "./PlayfulWishBox";
import { InvitationPass } from "./InvitationPass";

type Stage = "envelope" | "invitation" | "confirmed";

export function InvitationFlow() {
  const [stage, setStage] = useState<Stage>("envelope");
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [spiceLevelId, setSpiceLevelId] =
    useState<SpiceLevel["id"]>("coqueto");
  const [selectedTemptations, setSelectedTemptations] = useState<string[]>([]);
  const [customSecretWish, setCustomSecretWish] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const plansSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    return () => {
      ambientMusic.stop();
    };
  }, []);

  const handleOpenEnvelope = async () => {
    setStage("invitation");
    window.scrollTo({ top: 0, behavior: "smooth" });

    // Iniciar música suave al gesto de abrir el sobre
    const started = await ambientMusic.start();
    setIsMusicPlaying(started);

    // Notificar silenciosamente al panel privado que ella abrió la invitación
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage: "opened_envelope" }),
    }).catch(() => {});
  };

  const handleToggleMusic = async () => {
    const nextState = await ambientMusic.toggle();
    setIsMusicPlaying(nextState);
  };

  const handleToggleTemptation = (chip: string) => {
    setSelectedTemptations((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const selectedPlan = INVITATION_CONFIG.plans.find(
    (p) => p.id === selectedPlanId
  );

  const selectedSpice =
    INVITATION_CONFIG.spiceLevels.find((s) => s.id === spiceLevelId) ||
    INVITATION_CONFIG.spiceLevels[1];

  const handleConfirm = async () => {
    if (!selectedPlan) {
      setErrorMessage("Primero elige cuál de los 3 planes te provoca más ♥");
      plansSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          spiceLevelId,
          selectedTemptations,
          customSecretWish,
          guestSignature: INVITATION_CONFIG.partnerName,
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "No se pudo enviar tu elección.");
      }

      // Confeti elegante en tonos dorado, crema y borgoña
      confetti({
        particleCount: 75,
        spread: 72,
        origin: { y: 0.65 },
        colors: ["#C5A059", "#E7D3A7", "#7A2634", "#D8B2B6", "#FFFDF9"],
      });

      setStage("confirmed");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Ocurrió un error al confirmar."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="paper-grain relative min-h-screen pb-16">
      {stage !== "envelope" && (
        <MusicControl isPlaying={isMusicPlaying} onToggle={handleToggleMusic} />
      )}

      <AnimatePresence mode="wait">
        {stage === "envelope" && (
          <EnvelopeIntro key="envelope" onOpen={handleOpenEnvelope} />
        )}

        {stage === "invitation" && (
          <motion.div
            key="invitation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
            className="pt-10 sm:pt-14"
          >
            {/* Carta de Bienvenida estilo Papelería de Lujo */}
            <section className="mx-auto max-w-2xl px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75 }}
                className="stationery-card gold-double-frame rounded-3xl px-6 py-10 text-center sm:px-12 sm:py-14"
              >
                <p className="text-[10px] font-semibold tracking-[0.34em] text-[#9A7A3C] uppercase">
                  {INVITATION_CONFIG.editionLabel}
                </p>

                <p className="font-script-luxury mt-3 text-4xl text-[#7A2634] sm:text-5xl">
                  Para {INVITATION_CONFIG.partnerName}
                </p>

                <h1 className="font-serif-luxury mt-2 text-3xl font-medium text-[#2A2120] sm:text-5xl">
                  {INVITATION_CONFIG.letterTitle}
                </h1>

                <div className="mx-auto my-6 flex items-center justify-center gap-3">
                  <span className="h-px w-14 bg-[#C5A059]/45" />
                  <Sparkles className="h-4 w-4 text-[#C5A059]" />
                  <span className="h-px w-14 bg-[#C5A059]/45" />
                </div>

                <div className="space-y-4 text-sm leading-relaxed text-[#5C4C49] sm:text-base">
                  {INVITATION_CONFIG.letterParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>

                <p className="font-script-luxury mt-7 text-3xl text-[#7A2634]">
                  — {INVITATION_CONFIG.senderName}
                </p>
              </motion.div>
            </section>

            {/* Galería Editorial de Fotos Juntos */}
            <PhotoMemories />

            {/* Sección de las 3 Opciones de Cita */}
            <section
              ref={plansSectionRef}
              className="mx-auto mt-14 max-w-6xl px-4"
            >
              <div className="mb-8 text-center">
                <span className="text-[11px] font-medium tracking-[0.3em] text-[#9A7A3C] uppercase">
                  Paso 01 · Escoge Tu Favorita
                </span>
                <h2 className="font-serif-luxury mt-2 text-3xl font-medium text-[#2A2120] sm:text-5xl">
                  Tres Formas de Disfrutarnos
                </h2>
                <p className="mx-auto mt-2.5 max-w-lg text-sm text-[#6B5A56]">
                  Toca la opción que más te haga sonreír. Cada una tiene su
                  propia fecha, lugar y magia.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {INVITATION_CONFIG.plans.map((plan, index) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    index={index}
                    selected={selectedPlanId === plan.id}
                    onSelect={() => {
                      setSelectedPlanId(plan.id);
                      setErrorMessage(null);
                    }}
                  />
                ))}
              </div>
            </section>

            {/* Extra Juguetón & Atrevido */}
            <div className="mt-14">
              <div className="mb-2 text-center">
                <span className="text-[11px] font-medium tracking-[0.3em] text-[#9A7A3C] uppercase">
                  Paso 02 · El Toque Secreto
                </span>
              </div>
              <PlayfulWishBox
                spiceLevelId={spiceLevelId}
                onSpiceChange={setSpiceLevelId}
                selectedTemptations={selectedTemptations}
                onToggleTemptation={handleToggleTemptation}
                customSecretWish={customSecretWish}
                onCustomWishChange={setCustomSecretWish}
              />
            </div>

            {/* Botón de Confirmación Final */}
            <section className="mx-auto mt-10 max-w-xl px-4 text-center">
              {selectedPlan && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-5 rounded-2xl border border-[#C5A059]/40 bg-[#FFFDF9]/90 px-5 py-3.5 text-xs text-[#594643] shadow-sm"
                >
                  <span className="text-[#9A7A3C] uppercase tracking-[0.18em]">
                    Tu elección actual:
                  </span>
                  <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#46141E]">
                    {selectedPlan.title} · {selectedPlan.city} ({selectedPlan.shortDate})
                  </p>
                </motion.div>
              )}

              {errorMessage && (
                <p className="mb-4 rounded-xl border border-[#8E3B46]/30 bg-[#8E3B46]/10 px-4 py-2.5 text-xs font-medium text-[#7A2634]">
                  {errorMessage}
                </p>
              )}

              <motion.button
                type="button"
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                disabled={submitting}
                onClick={handleConfirm}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#7A2634] via-[#8E3141] to-[#631C28] px-8 py-4.5 text-sm font-medium tracking-[0.2em] text-[#FFFDF9] uppercase shadow-[0_20px_45px_-14px_rgba(122,38,52,0.58)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submitting ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin text-[#F1D59B]" />
                    Sellando nuestra cita...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 text-[#F1D59B]" />
                    Confirmar Nuestra Cita
                  </>
                )}
              </motion.button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#8E7A75]">
                <Heart className="h-3 w-3 fill-[#8E3B46] text-[#8E3B46]" />
                Al confirmar recibirás tu pase dorado y el enlace para Google Calendar
              </p>
            </section>
          </motion.div>
        )}

        {stage === "confirmed" && selectedPlan && (
          <InvitationPass
            key="confirmed"
            plan={selectedPlan}
            spiceLevelLabel={`${selectedSpice.emoji} ${selectedSpice.label}`}
            selectedTemptations={selectedTemptations}
            customSecretWish={customSecretWish}
            onChangeChoice={() => setStage("invitation")}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
