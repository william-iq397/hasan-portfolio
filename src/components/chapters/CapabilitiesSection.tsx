import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { SceneConfig, SkillsData } from '../../types/portfolio';

interface CapabilitiesSectionProps {
  scene: SceneConfig;
  skills: SkillsData;
  reducedMotion: boolean;
  onNudgeCamera: (yawDelta: number) => void;
  onEnterHorizon: () => void;
}

export function CapabilitiesSection({
  scene,
  skills,
  reducedMotion,
  onNudgeCamera,
  onEnterHorizon,
}: CapabilitiesSectionProps) {
  const [activeId, setActiveId] = useState<string>(
    skills.categories[0]?.id ?? 'frontend'
  );

  return (
    <section
      id={scene.id}
      data-chapter-index="4"
      aria-label={scene.title}
      className="relative flex min-h-screen w-full items-center py-32 sm:py-44"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="font-mono text-[11px] tracking-[0.28em] text-[#D99B4E] uppercase">
            Section {scene.roman} · {scene.subtitle}
          </p>
          <h2 className="mt-4 font-display text-3xl font-medium tracking-[0.12em] text-[#EAE0D0] text-balance uppercase sm:text-5xl">
            {skills.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-base text-[#EAE0D0]/75 sm:text-lg">
            {skills.subheading}
          </p>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-x-12 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {skills.categories.map((category, idx) => {
            const isHighlighted = activeId === category.id;
            return (
              <motion.article
                key={category.id}
                onMouseEnter={() => setActiveId(category.id)}
                onClick={() => {
                  setActiveId(category.id);
                  onNudgeCamera((idx - 2) * 0.22);
                }}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="relative cursor-pointer"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -inset-6 bg-[radial-gradient(circle_at_25%_20%,rgba(75,156,211,0.14),rgba(217,155,78,0.12),transparent_70%)] transition-opacity duration-500 ${
                    isHighlighted ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                <div className="relative flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`text-xs transition-all duration-300 ${
                      isHighlighted
                        ? 'text-[#4B9CD3] drop-shadow-[0_0_12px_rgba(75,156,211,0.9)]'
                        : 'text-[#EAE0D0]/35'
                    }`}
                  >
                    ✦
                  </span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#D99B4E]/90 uppercase">
                    {category.duneNote}
                  </span>
                </div>

                <h3
                  className={`relative mt-2 font-display text-2xl font-medium tracking-[0.08em] uppercase transition-colors duration-300 sm:text-3xl ${
                    isHighlighted ? 'text-[#EAE0D0]' : 'text-[#EAE0D0]/80'
                  }`}
                >
                  {category.name}
                </h3>

                <p className="relative mt-2 text-sm leading-relaxed text-[#EAE0D0]/68">
                  {category.description}
                </p>

                <p className="relative mt-5 text-base font-medium leading-loose text-[#EAE0D0]/92">
                  {category.items.map((item, itemIdx) => (
                    <span key={item}>
                      {itemIdx > 0 && (
                        <span aria-hidden="true" className="mx-2.5 text-[#D99B4E]">
                          ·
                        </span>
                      )}
                      <span>{item}</span>
                    </span>
                  ))}
                </p>
              </motion.article>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onEnterHorizon}
          className="group mt-14 inline-flex min-h-[48px] items-center gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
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
              Get In Touch
            </span>
          </span>
        </button>
      </div>
    </section>
  );
}
