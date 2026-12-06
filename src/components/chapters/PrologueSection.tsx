import { motion } from 'motion/react';
import { Compass } from 'lucide-react';
import type { ChapterId, ProfileData, SceneConfig } from '../../types/portfolio';

interface PrologueSectionProps {
  scene: SceneConfig;
  scenes: SceneConfig[];
  profile: ProfileData;
  reducedMotion: boolean;
  onEnterArrakeen: () => void;
  onSelectChapter: (id: ChapterId) => void;
}

export function PrologueSection({
  scene,
  scenes,
  profile,
  reducedMotion,
  onEnterArrakeen,
  onSelectChapter,
}: PrologueSectionProps) {
  const destinationChapters = scenes.slice(1);

  return (
    <section
      id={scene.id}
      data-chapter-index="0"
      aria-label={scene.title}
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-clip pb-16 pt-24 sm:pb-12 sm:pt-32"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-12">
        <p className="font-mono text-[11px] tracking-[0.28em] text-[#D99B4E] uppercase">
          {profile.heroEyebrow}
        </p>
      </div>

      <div className="mx-auto my-auto w-full max-w-6xl px-6 py-8 sm:px-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="font-display leading-[0.98] text-[#EAE0D0]">
            <span className="block text-[clamp(2.35rem,7.8vw,6.8rem)] font-medium tracking-[0.2em] uppercase sm:tracking-[0.24em]">
              {profile.heroTitleTop}
            </span>
            <span className="mt-2 block text-[clamp(1.7rem,5.4vw,4.9rem)] font-normal tracking-[0.15em] text-[#D99B4E] uppercase sm:pl-12 sm:tracking-[0.2em]">
              {profile.heroTitleBottom}
            </span>
          </h1>

          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:mt-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-display text-lg tracking-[0.2em] text-[#EAE0D0] uppercase sm:text-xl">
                {profile.role}
              </p>
              <p className="mt-1.5 font-mono text-[11px] tracking-[0.22em] text-[#4B9CD3] uppercase">
                {scene.subtitle}
              </p>

              <p className="mt-5 max-w-lg text-sm leading-relaxed text-[#EAE0D0]/86 sm:text-base">
                {profile.heroSubtitle}
              </p>
            </div>

            {/* Unmistakable interactive launch trigger */}
            <div className="flex flex-col items-start lg:col-span-6 lg:items-end">
              <button
                type="button"
                onClick={onEnterArrakeen}
                className="group relative flex items-center gap-5 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#D99B4E] cursor-pointer"
              >
                <span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(217,155,78,0.28)_0%,rgba(217,155,78,0.06)_58%,transparent_76%)] transition-transform duration-500 group-hover:scale-110 sm:h-24 sm:w-24">
                  <svg
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                    className={`absolute inset-0 h-full w-full ${
                      reducedMotion ? '' : 'dune-orbit-spin'
                    }`}
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="#D99B4E"
                      strokeOpacity="0.55"
                      strokeWidth="1"
                      strokeDasharray="12 10 42 10"
                    />
                    <circle cx="50" cy="6" r="2.6" fill="#D99B4E" />
                  </svg>

                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#D99B4E] text-[#0A0807] shadow-[0_0_32px_8px_rgba(217,155,78,0.52)] transition-all duration-300 group-hover:bg-[#EAE0D0] group-hover:shadow-[0_0_44px_12px_rgba(217,155,78,0.75)]">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </span>
                </span>

                <div>
                  <span className="block font-mono text-[10px] tracking-[0.28em] text-[#4B9CD3] uppercase">
                    Click to Begin Journey
                  </span>
                  <span className="mt-1 block font-display text-lg font-medium tracking-[0.2em] text-[#D99B4E] uppercase transition-colors group-hover:text-[#EAE0D0] sm:text-xl">
                    {profile.ctaLabel}
                  </span>
                  <span className="mt-1 block font-mono text-[11px] tracking-wider text-[#EAE0D0]/65">
                    3D camera flight to Section II · About Me
                  </span>
                </div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Direct portfolio section links */}
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-12">
        <p className="mb-3 font-mono text-[10px] tracking-[0.28em] text-[#EAE0D0]/60 uppercase">
          Jump Directly To Any Section
        </p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          {destinationChapters.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelectChapter(dest.id)}
              className="group inline-flex min-h-[38px] items-center gap-2.5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#D99B4E]/65 transition-all duration-300 group-hover:scale-125 group-hover:bg-[#D99B4E] group-hover:shadow-[0_0_12px_3px_rgba(217,155,78,0.75)]"
              />
              <span className="font-display text-xs tracking-[0.2em] text-[#EAE0D0]/85 uppercase underline decoration-[#D99B4E]/35 underline-offset-6 transition-colors group-hover:text-[#D99B4E] group-hover:decoration-[#D99B4E]">
                {dest.roman} · {dest.navLabel}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
