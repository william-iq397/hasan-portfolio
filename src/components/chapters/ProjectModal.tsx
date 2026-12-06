import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';

interface ProjectModalProps {
  project: ProjectItem | null;
  reducedMotion: boolean;
  onClose: () => void;
}

export function ProjectModal({
  project,
  reducedMotion,
  onClose,
}: ProjectModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="dune-scroll fixed inset-0 z-50 overflow-y-auto bg-[#0A0807]/96 px-6 py-12 sm:px-12 sm:py-16"
      onClick={onClose}
    >
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-xs tracking-[0.24em] text-[#D99B4E] uppercase">
            {project.code} · {project.category} ·{' '}
            <span className="tabular-nums">{project.year}</span>
          </p>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close work presentation"
            className="inline-flex min-h-[44px] items-center gap-2 font-display text-xs tracking-[0.22em] text-[#EAE0D0]/85 uppercase transition-colors hover:text-[#D99B4E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
          >
            <span>Close</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <h3
          id="project-modal-title"
          className="mt-8 font-display text-3xl font-medium tracking-[0.1em] text-[#EAE0D0] uppercase sm:text-5xl"
        >
          {project.title}
        </h3>
        <p className="mt-3 text-base text-[#D99B4E] sm:text-lg">{project.tagline}</p>

        <div className="soft-vignette-mask relative mt-10 aspect-[16/9] w-full overflow-hidden">
          {!imgFailed ? (
            <img
              src={project.screenshot}
              alt={project.screenshotAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#1C1714] p-8">
              <span className="font-display text-3xl text-[#EAE0D0]">
                {project.title}
              </span>
            </div>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.24em] text-[#D99B4E] uppercase">
              Narrative
            </p>
            <p className="mt-3 text-base leading-relaxed text-[#EAE0D0]/85 sm:text-lg">
              {project.description}
            </p>
          </div>

          <div className="sm:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.24em] text-[#D99B4E] uppercase">
              Architecture
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#EAE0D0]/78 sm:text-base">
              {project.architectureNote}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-[#EAE0D0]/70">
          {project.technologies.map((tech, idx) => (
            <span key={tech} className="inline-flex items-center gap-4">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[#D99B4E]">
                  ·
                </span>
              )}
              <span>{tech}</span>
            </span>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-10 pb-8">
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[44px] items-center gap-2 font-display text-xs font-medium tracking-[0.2em] text-[#D99B4E] uppercase transition-colors hover:text-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E]"
          >
            <span className="underline decoration-[#D99B4E]/60 underline-offset-8 group-hover:decoration-[#EAE0D0]">
              Visit Live Website
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[44px] items-center gap-2 font-display text-xs font-medium tracking-[0.2em] text-[#EAE0D0]/85 uppercase transition-colors hover:text-[#D99B4E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E]"
          >
            <span className="underline decoration-[#EAE0D0]/35 underline-offset-8 group-hover:decoration-[#D99B4E]">
              View on GitHub
            </span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </motion.div>
    </div>
  );
}
