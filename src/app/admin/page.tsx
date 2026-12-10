"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Bell,
  BellRing,
  Calendar,
  CalendarPlus,
  Check,
  Clock,
  Download,
  Eye,
  Flame,
  Lock,
  MapPin,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";
import {
  buildGoogleCalendarUrl,
  downloadIcsCalendarFile,
} from "@/lib/calendar";
import { playAdminNotificationChime } from "@/lib/ambientMusic";
import type { DateResponseRecord, VisitEvent } from "@/lib/storage";

interface AdminApiData {
  responses: DateResponseRecord[];
  visits: VisitEvent[];
  unreadCount: number;
  storageMode?: "cloud" | "local";
  isVercel?: boolean;
  serverTime: string;
}

function formatBogotaDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-CO", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "America/Bogota",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminDashboardPage() {
  const [pinInput, setPinInput] = useState("");
  const [activePin, setActivePin] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const [data, setData] = useState<AdminApiData | null>(null);
  const [loading, setLoading] = useState(false);
  const [toastAlert, setToastAlert] = useState<string | null>(null);
  const [browserNotifPermission, setBrowserNotifPermission] =
    useState<NotificationPermission>("default");
  const [includeSecretInMyCalendar, setIncludeSecretInMyCalendar] =
    useState(false);

  const knownResponseIds = useRef<Set<string>>(new Set());
  const firstFetchDone = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setBrowserNotifPermission(Notification.permission);
    }
    const savedPin = sessionStorage.getItem("propuesta_admin_pin");
    if (savedPin) {
      setActivePin(savedPin);
    }
  }, []);

  const fetchData = useCallback(
    async (pinToUse: string, isManual = false) => {
      if (isManual) setLoading(true);
      try {
        const res = await fetch("/api/responses", {
          headers: { "x-admin-pin": pinToUse },
          cache: "no-store",
        });

        if (res.status === 401) {
          setAuthError("PIN incorrecto. Intenta nuevamente.");
          setActivePin(null);
          sessionStorage.removeItem("propuesta_admin_pin");
          return false;
        }

        if (!res.ok) throw new Error("Error al consultar respuestas");

        const json = (await res.json()) as AdminApiData;
        setData(json);
        setAuthError(null);

        // Detectar nuevas respuestas en tiempo real
        const incomingNew = json.responses.filter(
          (r) => !knownResponseIds.current.has(r.id)
        );

        if (firstFetchDone.current && incomingNew.length > 0) {
          const newest = incomingNew[0];
          const alertText = `¡${newest.guestSignature} confirmó "${newest.planTitle}" en ${newest.planCity}! 💌`;
          setToastAlert(alertText);
          playAdminNotificationChime();

          if (
            typeof window !== "undefined" &&
            "Notification" in window &&
            Notification.permission === "granted"
          ) {
            new Notification("💌 ¡Ella respondió tu invitación!", {
              body: `${newest.planTitle} · ${newest.planDateLabel} (${newest.planCity})`,
            });
          }
        }

        json.responses.forEach((r) => knownResponseIds.current.add(r.id));
        firstFetchDone.current = true;
        return true;
      } catch (err) {
        console.error(err);
        return false;
      } finally {
        if (isManual) setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!activePin) return;
    fetchData(activePin, true);
    const interval = window.setInterval(() => {
      fetchData(activePin, false);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [activePin, fetchData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setLoading(true);
    const ok = await fetchData(pinInput.trim(), true);
    if (ok) {
      setActivePin(pinInput.trim());
      sessionStorage.setItem("propuesta_admin_pin", pinInput.trim());
    }
    setLoading(false);
  };

  const handleEnableNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserNotifPermission(perm);
    if (perm === "granted") {
      playAdminNotificationChime();
      new Notification("Notificaciones activadas ✨", {
        body: "Te avisaré apenas ella confirme su cita.",
      });
    }
  };

  const handleMarkSeen = async (id: string) => {
    if (!activePin) return;
    await fetch(`/api/responses/${id}`, {
      method: "PATCH",
      headers: { "x-admin-pin": activePin },
    });
    fetchData(activePin, false);
  };

  const handleDelete = async (id: string) => {
    if (!activePin) return;
    await fetch(`/api/responses/${id}`, {
      method: "DELETE",
      headers: { "x-admin-pin": activePin },
    });
    knownResponseIds.current.delete(id);
    fetchData(activePin, false);
  };

  // Pantalla de acceso con PIN
  if (!activePin) {
    return (
      <main className="paper-grain flex min-h-screen items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="stationery-card gold-double-frame w-full max-w-md rounded-3xl p-8 text-center sm:p-10"
        >
          <div className="wax-seal mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E7D3A7]/50">
            <Lock className="h-5 w-5 text-[#F4E3C1]" />
          </div>

          <p className="mt-5 text-[10px] font-semibold tracking-[0.3em] text-[#9A7A3C] uppercase">
            Acceso Reservado
          </p>
          <h1 className="font-serif-luxury mt-1 text-3xl font-medium text-[#2A2120]">
            Resumen de Tu Invitación
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#6F5D59]">
            Ingresa tu PIN privado para ver en tiempo real lo que ella escogió y
            su nota secreta.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Ingresa tu PIN (ej. 1812)"
              className="w-full rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-4 py-3 text-center text-base tracking-[0.35em] text-[#2A2120] focus:border-[#7A2634] focus:outline-none focus:ring-2 focus:ring-[#7A2634]/15"
            />
            {authError && (
              <p className="text-xs font-medium text-[#8E3B46]">{authError}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full cursor-pointer rounded-xl bg-[#7A2634] py-3.5 text-xs font-medium tracking-[0.2em] text-[#FFFDF9] uppercase shadow-md transition-all hover:bg-[#641E2A] disabled:opacity-60"
            >
              {loading ? "Verificando..." : "Entrar al Panel"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-[#8A7570] hover:text-[#7A2634]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la invitación
          </Link>
        </motion.div>
      </main>
    );
  }

  const latestResponse = data?.responses[0] || null;
  const lastVisit = data?.visits[0] || null;

  return (
    <main className="paper-grain min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Barra superior */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#C5A059]/30 pb-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] text-[#8D7670] uppercase hover:text-[#7A2634]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ver invitación
            </Link>
            <h1 className="font-serif-luxury mt-1 text-3xl font-medium text-[#2A2120] sm:text-4xl">
              Panel de Notificaciones & Resumen
            </h1>
            <p className="mt-1 text-xs text-[#6E5C58]">
              Actualización automática en vivo cada 5 segundos
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {browserNotifPermission !== "granted" && (
              <button
                type="button"
                onClick={handleEnableNotifications}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#7A2634]/35 bg-[#7A2634] px-4 py-2.5 text-xs font-medium text-[#FFFDF9] shadow-sm transition-all hover:bg-[#641E2A]"
              >
                <Bell className="h-3.5 w-3.5 text-[#F1D59B]" />
                Activar alerta web
              </button>
            )}

            {browserNotifPermission === "granted" && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-medium text-[#5A242D]">
                <BellRing className="h-3.5 w-3.5 text-[#C5A059]" />
                Alertas activas
              </span>
            )}

            <button
              type="button"
              onClick={() => fetchData(activePin, true)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C5A059]/45 bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-medium text-[#46141E] transition-colors hover:bg-[#FAF4EA]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#9A7A3C] ${
                  loading ? "animate-spin" : ""
                }`}
              />
              Actualizar
            </button>
          </div>
        </div>

        {/* Aviso si está en Vercel sin base de datos en la nube conectada */}
        {data?.isVercel && data?.storageMode === "local" && (
          <div className="mt-6 rounded-2xl border border-[#C5A059] bg-[#FFF8E8] px-5 py-4 text-xs leading-relaxed text-[#5C3A16]">
            <strong>Falta conectar almacenamiento en la nube:</strong> En tu
            proyecto de Vercel ve a <strong>Storage → Create Database → Upstash Redis</strong>{" "}
            y haz <strong>Redeploy</strong> para que las respuestas desde el
            celular de ella queden guardadas permanentemente aquí.
          </div>
        )}

        {/* Banner de notificación en vivo cuando entra una nueva respuesta */}
        <AnimatePresence>
          {toastAlert && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#C5A059] bg-gradient-to-r from-[#7A2634] to-[#561722] px-5 py-4 text-sm text-[#FFFDF9] shadow-lg"
            >
              <div className="flex items-center gap-3">
                <BellRing className="h-5 w-5 shrink-0 animate-bounce text-[#F1D59B]" />
                <span className="font-medium">{toastAlert}</span>
              </div>
              <button
                type="button"
                onClick={() => setToastAlert(null)}
                className="cursor-pointer rounded-lg bg-white/10 px-2.5 py-1 text-xs hover:bg-white/20"
              >
                Cerrar
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tarjetas de estado en vivo */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="stationery-card rounded-2xl p-5">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#9A7A3C] uppercase">
              Estado Actual
            </span>
            <p className="font-serif-luxury mt-2 text-2xl font-semibold text-[#2A2120]">
              {latestResponse
                ? "¡Cita Confirmada! 💌"
                : lastVisit
                  ? "Abrió el sobre 👀"
                  : "Esperando apertura..."}
            </p>
            <p className="mt-1 text-xs text-[#796561]">
              {latestResponse
                ? `Respondido: ${formatBogotaDate(latestResponse.createdAt)}`
                : lastVisit
                  ? `Última visita: ${formatBogotaDate(lastVisit.timestamp)}`
                  : "Aún no ha abierto el sobre digital."}
            </p>
          </div>

          <div className="stationery-card rounded-2xl p-5">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#9A7A3C] uppercase">
              Notificaciones Nuevas
            </span>
            <p className="font-serif-luxury mt-2 text-2xl font-semibold text-[#7A2634]">
              {data?.unreadCount ?? 0} sin leer
            </p>
            <p className="mt-1 text-xs text-[#796561]">
              Total respuestas recibidas: {data?.responses.length ?? 0}
            </p>
          </div>

          <div className="stationery-card rounded-2xl p-5">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-[#9A7A3C] uppercase">
              Aperturas del Sobre
            </span>
            <p className="font-serif-luxury mt-2 text-2xl font-semibold text-[#2A2120]">
              {data?.visits.length ?? 0} {data?.visits.length === 1 ? "vez" : "veces"}
            </p>
            <p className="mt-1 text-xs text-[#796561]">
              {lastVisit
                ? `Última: ${formatBogotaDate(lastVisit.timestamp)}`
                : "Sin aperturas registradas aún"}
            </p>
          </div>
        </div>

        {/* Lista / Resumen detallado de elecciones */}
        <section className="mt-8 space-y-6">
          {!data || data.responses.length === 0 ? (
            <div className="stationery-card rounded-3xl p-10 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-[#C5A059]" />
              <h2 className="font-serif-luxury mt-3 text-2xl font-medium text-[#2A2120]">
                Aún no ha confirmado su plan
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#74615D]">
                Deja esta pestaña abierta (o vuelve cuando quieras). En cuanto
                ella presione “Confirmar Nuestra Cita”, aparecerá aquí el
                resumen completo con alerta visual y sonora.
              </p>
            </div>
          ) : (
            data.responses.map((item, idx) => {
              const planObj = INVITATION_CONFIG.plans.find(
                (p) => p.id === item.planId
              );
              const secretSummaryParts = [
                ...item.selectedTemptations,
                item.customSecretWish.trim(),
              ].filter(Boolean);

              const calendarPayload = planObj
                ? {
                    plan: planObj,
                    spiceLevelLabel: item.spiceLevelLabel,
                    hasSecretWish: secretSummaryParts.length > 0,
                    includePrivateNote: includeSecretInMyCalendar,
                    secretNoteSummary: secretSummaryParts.join(" · "),
                  }
                : null;

              return (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`stationery-card relative overflow-hidden rounded-3xl p-6 sm:p-8 ${
                    !item.seen ? "ring-2 ring-[#7A2634]" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C5A059]/30 pb-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-semibold tracking-[0.26em] text-[#9A7A3C] uppercase">
                          {idx === 0 ? "Elección Más Reciente" : `Respuesta #${data.responses.length - idx}`}
                        </span>
                        {!item.seen && (
                          <span className="rounded-full bg-[#7A2634] px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#FFFDF9] uppercase">
                            Nueva
                          </span>
                        )}
                      </div>
                      <h2 className="font-serif-luxury mt-1.5 text-3xl font-semibold text-[#2A2120]">
                        {item.planTitle}
                      </h2>
                      <p className="mt-1 text-xs text-[#796561]">
                        Confirmado por <strong>{item.guestSignature}</strong> el{" "}
                        {formatBogotaDate(item.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {!item.seen && (
                        <button
                          type="button"
                          onClick={() => handleMarkSeen(item.id)}
                          className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-3 py-2 text-xs font-medium text-[#46141E] hover:bg-[#FAF4EA]"
                        >
                          <Check className="h-3.5 w-3.5 text-[#7A2634]" />
                          Marcar visto
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Eliminar registro"
                        className="flex cursor-pointer items-center justify-center rounded-xl border border-[#C5A059]/35 bg-[#FFFDF9] p-2 text-[#8C7470] hover:border-[#8E3B46] hover:text-[#8E3B46]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Datos principales de la cita */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-[#C5A059]/25 bg-[#FFFDF9] p-3.5">
                      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-[#9A7A3C] uppercase">
                        <Calendar className="h-3.5 w-3.5" />
                        Fecha
                      </span>
                      <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#2A2120]">
                        {item.planDateLabel}
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#C5A059]/25 bg-[#FFFDF9] p-3.5">
                      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-[#9A7A3C] uppercase">
                        <MapPin className="h-3.5 w-3.5" />
                        Lugar
                      </span>
                      <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#2A2120]">
                        {item.planCity}, Antioquia
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#C5A059]/25 bg-[#FFFDF9] p-3.5">
                      <span className="flex items-center gap-1.5 text-[10px] tracking-[0.2em] text-[#9A7A3C] uppercase">
                        <Clock className="h-3.5 w-3.5" />
                        Horario
                      </span>
                      <p className="font-serif-luxury mt-1 text-lg font-semibold text-[#2A2120]">
                        {item.planTimeLabel}
                      </p>
                    </div>
                  </div>

                  {/* Tarjeta privada con su confesión atrevida */}
                  <div className="velvet-secret-card mt-5 rounded-2xl p-5 text-[#FAF3EC]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.24em] text-[#F1D59B] uppercase">
                        <Flame className="h-3.5 w-3.5" />
                        Confesión Secreta & Picardía
                      </span>
                      <span className="rounded-full border border-[#E7D3A7]/35 bg-white/10 px-3 py-1 text-xs font-medium text-[#FFF8F0]">
                        {item.spiceLevelLabel}
                      </span>
                    </div>

                    {item.selectedTemptations.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.selectedTemptations.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full bg-[#F1D59B] px-3 py-1 text-xs font-medium text-[#3A0E17]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-3.5 rounded-xl border border-white/12 bg-black/20 p-3.5">
                      {item.customSecretWish.trim() ? (
                        <p className="font-serif-luxury text-lg italic text-[#FFF8F0]">
                          “{item.customSecretWish.trim()}”
                        </p>
                      ) : (
                        <p className="text-xs italic text-[#DFC8C3]/80">
                          No escribió texto adicional en la casilla libre.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Acciones de Google Calendar para ti */}
                  {calendarPayload && (
                    <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-[#C5A059]/30 bg-[#FAF5EC] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-[#5D4B47]">
                        <input
                          type="checkbox"
                          checked={includeSecretInMyCalendar}
                          onChange={(e) =>
                            setIncludeSecretInMyCalendar(e.target.checked)
                          }
                          className="h-4 w-4 rounded border-[#C5A059] accent-[#7A2634]"
                        />
                        <Eye className="h-3.5 w-3.5 text-[#9A7A3C]" />
                        Incluir su confesión secreta en mi evento de Calendar
                      </label>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={buildGoogleCalendarUrl(calendarPayload)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#7A2634] px-4 py-2.5 text-xs font-medium tracking-[0.12em] text-[#FFFDF9] uppercase shadow-sm transition-all hover:bg-[#641E2A]"
                        >
                          <CalendarPlus className="h-3.5 w-3.5 text-[#F1D59B]" />
                          Añadir a mi Google Calendar
                        </a>
                        <button
                          type="button"
                          onClick={() => downloadIcsCalendarFile(calendarPayload)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#C5A059]/50 bg-[#FFFDF9] px-3.5 py-2.5 text-xs font-medium text-[#46141E] hover:bg-[#FAF4EA]"
                        >
                          <Download className="h-3.5 w-3.5 text-[#9A7A3C]" />
                          .ics
                        </button>
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
