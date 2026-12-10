"use client";

import { motion } from "framer-motion";
import { Camera, Heart } from "lucide-react";
import { INVITATION_CONFIG } from "@/config/invitation";

export function PhotoMemories() {
  const photos = INVITATION_CONFIG.photos;
  const isDuo = photos.length === 2;

  return (
    <section
      className={`mx-auto my-12 w-full px-4 ${
        isDuo ? "max-w-2xl" : "max-w-4xl"
      }`}
    >
      <div className="mb-8 text-center">
        <p className="text-[11px] font-medium tracking-[0.3em] text-[#9A7A3C] uppercase">
          Pequeños Tesoros · {INVITATION_CONFIG.monogram}
        </p>
        <h2 className="font-serif-luxury mt-1.5 text-3xl font-medium text-[#2A2120] sm:text-4xl">
          Nuestros Momentos Favoritos
        </h2>
        <div className="mx-auto mt-3 flex items-center justify-center gap-3">
          <span className="h-px w-10 bg-[#C5A059]/45" />
          <Heart className="h-3.5 w-3.5 fill-[#8E3B46] text-[#8E3B46]" />
          <span className="h-px w-10 bg-[#C5A059]/45" />
        </div>
      </div>

      <div
        className={
          isDuo
            ? "grid grid-cols-1 gap-7 sm:grid-cols-2 sm:gap-8"
            : "grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5"
        }
      >
        {photos.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.65, delay: index * 0.1 }}
            whileHover={{ y: -6, rotate: 0 }}
            style={{ rotate: `${photo.rotation}deg` }}
            className="stationery-card group mx-auto w-full max-w-[310px] rounded-sm p-3 pb-5 transition-shadow duration-300 hover:shadow-[0_26px_55px_-20px_rgba(70,20,30,0.32)]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden border border-[#C5A059]/35 bg-gradient-to-br from-[#F4EBE0] via-[#EFE3D5] to-[#E6D4C2]">
              {photo.src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo.src}
                  alt={photo.caption}
                  style={{
                    objectPosition: photo.objectPosition || "50% 35%",
                  }}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#FFFDF9]/80 text-[#8E3B46]">
                    <Camera className="h-4 w-4" />
                  </div>
                  <span className="mt-3 text-[10px] tracking-[0.22em] text-[#8D6F39] uppercase">
                    {photo.tag}
                  </span>
                </div>
              )}

              {/* Viñeta editorial muy suave */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2A1418]/18 via-transparent to-transparent ring-1 ring-inset ring-white/45" />
            </div>

            <div className="mt-3.5 text-center">
              <p className="text-[9px] font-medium tracking-[0.26em] text-[#A28143] uppercase">
                {photo.tag}
              </p>
              <p className="font-script-luxury mt-1 text-2xl leading-tight text-[#46141E] sm:text-[26px]">
                {photo.caption}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
