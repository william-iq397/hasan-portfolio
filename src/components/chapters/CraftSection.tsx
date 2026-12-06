import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ProfileData, SceneConfig } from '../../types/portfolio';

interface CraftSectionProps {
  scene: SceneConfig;
  profile: ProfileData;
  reducedMotion: boolean;
  onEnterSietch: () => void;
}

export function CraftSection({
  scene,
  profile,
  reducedMotion,
  onEnterSietch,
}: CraftSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id={scene.id}
      data-chapter-index="1"
      aria-label={scene.title}
      className="relative flex min-h-screen w-full items-center py-32 sm:py-44"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative lg:col-span-5"
          >
            <div className="soft-vignette-mask relative aspect-[3/4] w-full overflow-hidden">
              {!imgFailed ? (
                <img
                  src={profile.photo}
                  alt={profile.photoAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1C1714]">
                  <span className="font-display text-4xl tracking-[0.2em] text-[#D99B4E]">
                    HM
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tracking-[0.2em] text-[#D99B4E] uppercase">
              <span>{profile.location}</span>
              <span aria-hidden="true" className="text-[#EAE0D0]/35">
                ·
              </span>
              <span className="text-[#EAE0D0]/70">{profile.availability}</span>
            </div>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.85, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:-ml-6 lg:col-span-7"
          >
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#D99B4E] uppercase">
              Section {scene.roman} · {scene.subtitle}
            </p>

            <h2 className="mt-4 font-display text-3xl font-medium leading-[1.15] tracking-[0.06em] text-[#EAE0D0] text-balance uppercase sm:text-5xl">
              {profile.headline}
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 text-sm leading-relaxed text-[#EAE0D0]/84 sm:grid-cols-2 sm:text-base">
              {profile.biography.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <blockquote className="mt-10 font-display text-xl leading-relaxed tracking-[0.04em] text-[#D99B4E] sm:text-2xl">
              “{profile.editorialNote}”
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs tracking-wider text-[#EAE0D0]/80">
              {profile.focusAreas.map((area, idx) => (
                <span key={area} className="inline-flex items-center gap-6">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#D99B4E]">
                      /
                    </span>
                  )}
                  <span>{area}</span>
                </span>
              ))}
            </div>

            <button
              type="button"
              onClick={onEnterSietch}
              className="group mt-10 inline-flex min-h-[48px] items-center gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D99B4E] text-[#0A0807] shadow-[0_0_24px_4px_rgba(217,155,78,0.45)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#EAE0D0] group-hover:shadow-[0_0_32px_8px_rgba(217,155,78,0.75)]"
              >
                <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </span>
              <span>
                <span className="block font-mono text-[10px] tracking-[0.26em] text-[#4B9CD3] uppercase">
                  Next Section · 3D Flight
                </span>
                <span className="mt-0.5 block font-display text-sm tracking-[0.22em] text-[#D99B4E] uppercase underline decoration-[#D99B4E]/55 underline-offset-6 transition-colors group-hover:text-[#EAE0D0]">
                  View Experience
                </span>
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
