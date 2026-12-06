import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { ExperienceData, SceneConfig } from '../../types/portfolio';

interface TrajectorySectionProps {
  scene: SceneConfig;
  experience: ExperienceData;
  reducedMotion: boolean;
  onNudgeCamera: (yawDelta: number) => void;
  onLaunchOrnithopter: () => void;
}

export function TrajectorySection({
  scene,
  experience,
  reducedMotion,
  onNudgeCamera,
  onLaunchOrnithopter,
}: TrajectorySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(
    Math.max(0, experience.stops.length - 1)
  );

  const activeStop = experience.stops[activeIndex] ?? experience.stops[0];
  const progressPercent =
    experience.stops.length > 1
      ? (activeIndex / (experience.stops.length - 1)) * 100
      : 0;

  return (
    <section
      id={scene.id}
      data-chapter-index="2"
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
            Section {scene.roman} · {experience.eyebrow}
          </p>
          <h2 className="mt-4 font-display text-3xl font-medium tracking-[0.12em] text-[#EAE0D0] text-balance uppercase sm:text-5xl">
            {experience.routeTitle}
          </h2>
          <p className="mt-3 font-mono text-[11px] tracking-[0.22em] text-[#4B9CD3] uppercase">
            Select any milestone below to view role details
          </p>
        </motion.div>

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="relative hidden h-[1px] w-full bg-[#EAE0D0]/18 sm:block"
          >
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#D99B4E] via-[#8C3B2B] to-[#4B9CD3] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div
            role="tablist"
            aria-label="Career Trials"
            className="mt-6 grid grid-cols-1 gap-6 sm:-mt-5 sm:grid-cols-3 sm:gap-8"
          >
            {experience.stops.map((stop, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={stop.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveIndex(idx);
                    onNudgeCamera((idx - 1) * 0.28);
                  }}
                  className="group flex items-start gap-4 text-left sm:flex-col sm:gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
                >
                  <span
                    style={{
                      backgroundColor: isSelected ? stop.accentColor : '#1C1714',
                      color: isSelected ? '#0A0807' : '#EAE0D0',
                    }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-xs font-semibold transition-transform duration-300 ${
                      isSelected
                        ? 'scale-125 shadow-[0_0_24px_rgba(217,155,78,0.52)]'
                        : 'opacity-65 group-hover:scale-110 group-hover:opacity-100'
                    }`}
                  >
                    {stop.mark}
                  </span>

                  <div>
                    <span
                      className={`block font-display text-xl tracking-[0.08em] uppercase transition-colors duration-300 sm:text-2xl ${
                        isSelected
                          ? 'text-[#EAE0D0]'
                          : 'text-[#EAE0D0]/45 group-hover:text-[#EAE0D0]/85'
                      }`}
                    >
                      {stop.discipline}
                    </span>
                    <span
                      className={`mt-1 block font-mono text-xs tabular-nums transition-colors duration-300 ${
                        isSelected ? 'text-[#D99B4E]' : 'text-[#EAE0D0]/40'
                      }`}
                    >
                      {stop.company} · {stop.period}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {activeStop && (
          <motion.div
            key={activeStop.id}
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.2em] text-[#D99B4E] uppercase">
                {activeStop.chapterLabel} ·{' '}
                <span className="tabular-nums">{activeStop.period}</span>
              </p>
              <h3 className="mt-2 font-display text-3xl font-medium tracking-[0.06em] text-[#EAE0D0] uppercase sm:text-4xl">
                {activeStop.position}
              </h3>
              <p className="mt-2 text-base text-[#EAE0D0]/75">{activeStop.company}</p>
            </div>

            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-[#EAE0D0]/86 sm:text-lg">
                {activeStop.summary}
              </p>

              <ul className="mt-6 space-y-2.5 text-sm leading-relaxed text-[#EAE0D0]/78 sm:text-base">
                {activeStop.highlights.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span aria-hidden="true" className="text-[#D99B4E]">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#D99B4E]">
                {activeStop.technologies.map((tech, idx) => (
                  <span key={tech} className="inline-flex items-center gap-3">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-[#EAE0D0]/30">
                        ·
                      </span>
                    )}
                    <span>{tech}</span>
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={onLaunchOrnithopter}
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
                    Explore Projects
                  </span>
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
