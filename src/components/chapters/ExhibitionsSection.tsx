import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Eye } from 'lucide-react';
import type { ProjectItem, ProjectsData, SceneConfig } from '../../types/portfolio';
import { ProjectModal } from './ProjectModal';

interface ExhibitionsSectionProps {
  scene: SceneConfig;
  projects: ProjectsData;
  reducedMotion: boolean;
  onTriggerSpiceTunnel: (openCallback: () => void) => void;
  onReturnFromVision: () => void;
  onEnterEclipse: () => void;
}

export function ExhibitionsSection({
  scene,
  projects,
  reducedMotion,
  onTriggerSpiceTunnel,
  onReturnFromVision,
  onEnterEclipse,
}: ExhibitionsSectionProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [focusedProject, setFocusedProject] = useState<ProjectItem | null>(
    projects.items[0] ?? null
  );

  const openWithTransition = (project: ProjectItem) => {
    setFocusedProject(project);
    onTriggerSpiceTunnel(() => setSelectedProject(project));
  };

  const handleCloseModal = () => {
    setSelectedProject(null);
    onReturnFromVision();
  };

  return (
    <section
      id={scene.id}
      data-chapter-index="3"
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
            {projects.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-base text-[#EAE0D0]/78 sm:text-lg">
            {projects.subheading}
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#4B9CD3] uppercase">
              Select a Project Below · Click to Open Full Case Study
            </p>

            {projects.items.map((project, idx) => {
              const isFocused = focusedProject?.id === project.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={project.id}
                  type="button"
                  onMouseEnter={() => setFocusedProject(project)}
                  onFocus={() => setFocusedProject(project)}
                  onClick={() => openWithTransition(project)}
                  className="group flex w-full items-start gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
                >
                  {/* Luminous circular project number indicator */}
                  <span
                    aria-hidden="true"
                    className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-semibold transition-all duration-300 ${
                      isFocused
                        ? 'scale-110 bg-[#D99B4E] text-[#0A0807] shadow-[0_0_24px_5px_rgba(217,155,78,0.58)]'
                        : 'bg-[#EAE0D0]/12 text-[#EAE0D0]/75 group-hover:scale-110 group-hover:bg-[#D99B4E]/80 group-hover:text-[#0A0807]'
                    }`}
                  >
                    {numLabel}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2.5 font-mono text-[11px] tracking-widest uppercase">
                      <span className="text-[#D99B4E]">{project.category}</span>
                      <span aria-hidden="true" className="text-[#EAE0D0]/30">
                        ·
                      </span>
                      <span className="tabular-nums text-[#EAE0D0]/65">{project.year}</span>
                    </div>

                    <div className="mt-1 flex items-baseline justify-between gap-4">
                      <h3
                        className={`font-display text-2xl font-medium tracking-[0.06em] uppercase transition-all duration-300 sm:text-3xl ${
                          isFocused
                            ? 'translate-x-1.5 text-[#D99B4E]'
                            : 'text-[#EAE0D0] group-hover:translate-x-1.5 group-hover:text-[#D99B4E]'
                        }`}
                      >
                        {project.title}
                      </h3>

                      <ArrowUpRight
                        className={`h-5 w-5 shrink-0 transition-all duration-300 ${
                          isFocused
                            ? 'translate-x-0.5 -translate-y-0.5 text-[#D99B4E] opacity-100'
                            : 'text-[#EAE0D0]/45 opacity-70 group-hover:text-[#D99B4E] group-hover:opacity-100'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <p className="mt-1 text-sm text-[#EAE0D0]/75">{project.tagline}</p>

                    <p
                      className={`mt-1.5 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                        isFocused
                          ? 'text-[#D99B4E]'
                          : 'text-[#EAE0D0]/45 group-hover:text-[#D99B4E]'
                      }`}
                    >
                      {isFocused
                        ? 'Previewing · Click to Open Full Project ↗'
                        : 'Click to Preview & Open ↗'}
                    </p>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onEnterEclipse}
              className="group pt-4 inline-flex min-h-[48px] items-center gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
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
                  View Technical Skills
                </span>
              </span>
            </button>
          </div>

          <div className="lg:col-span-6">
            {/* Quick circular project switcher above preview so switching & selecting are effortless */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-[10px] tracking-[0.24em] text-[#EAE0D0]/65 uppercase">
                Live Preview
              </span>
              <div className="flex items-center gap-3" role="group" aria-label="Switch previewed project">
                {projects.items.map((p, idx) => {
                  const active = focusedProject?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFocusedProject(p)}
                      aria-label={`Preview ${p.title}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-[11px] font-semibold transition-all duration-200 cursor-pointer ${
                        active
                          ? 'scale-110 bg-[#D99B4E] text-[#0A0807] shadow-[0_0_16px_rgba(217,155,78,0.65)]'
                          : 'bg-[#EAE0D0]/12 text-[#EAE0D0]/70 hover:bg-[#D99B4E]/45 hover:text-[#EAE0D0]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
            </div>

            {focusedProject && (
              <motion.div
                key={focusedProject.id}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => openWithTransition(focusedProject)}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        transform: 'perspective(1200px) rotateY(-7deg) rotateX(2deg)',
                      }
                }
                className="group relative cursor-pointer transition-transform duration-500 ease-out hover:scale-[1.02]"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 bg-[radial-gradient(ellipse_at_center,rgba(217,155,78,0.22),transparent_70%)] blur-2xl"
                />

                <div className="soft-vignette-mask relative aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={focusedProject.screenshot}
                    alt={focusedProject.screenshotAlt}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#EAE0D0]/75">
                    {focusedProject.technologies.map((tech, idx) => (
                      <span key={tech} className="inline-flex items-center gap-3">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-[#D99B4E]">
                            ·
                          </span>
                        )}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-2 font-display text-xs tracking-[0.18em] text-[#D99B4E] uppercase underline decoration-[#D99B4E]/60 underline-offset-6 group-hover:text-[#EAE0D0]">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Case Study</span>
                  </span>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        reducedMotion={reducedMotion}
        onClose={handleCloseModal}
      />
    </section>
  );
}
