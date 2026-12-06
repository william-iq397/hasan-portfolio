import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, ArrowUpRight, Check, Download } from 'lucide-react';
import type {
  ContactData,
  ExperienceData,
  ProfileData,
  SceneConfig,
  SkillsData,
} from '../../types/portfolio';

interface CommissionSectionProps {
  scene: SceneConfig;
  contact: ContactData;
  profile: ProfileData;
  experience: ExperienceData;
  skills: SkillsData;
  reducedMotion: boolean;
  onReturnTop: () => void;
}

export function CommissionSection({
  scene,
  contact,
  profile,
  experience,
  skills,
  reducedMotion,
  onReturnTop,
}: CommissionSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard blocked; mailto remains active
    }
  };

  const handleDownloadCv = () => {
    const lines: string[] = [
      `${profile.name.toUpperCase()} — ${profile.role.toUpperCase()}`,
      `Email: ${contact.email} | Phone: ${contact.phone}`,
      `GitHub: ${contact.githubUrl}`,
      `LinkedIn: ${contact.linkedinUrl}`,
      '',
      'PROFILE',
      profile.headline,
      ...profile.biography,
      '',
      'EXPERIENCE',
      ...experience.stops.flatMap((stop) => [
        `${stop.position} — ${stop.company} (${stop.period})`,
        stop.summary,
        ...stop.highlights.map((h) => `  - ${h}`),
        `  Stack: ${stop.technologies.join(', ')}`,
        '',
      ]),
      'TECHNICAL SKILLS',
      ...skills.categories.map((cat) => `${cat.name}: ${cat.items.join(', ')}`),
      '',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = contact.cvFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id={scene.id}
      data-chapter-index="5"
      aria-label={scene.title}
      className="relative flex min-h-screen w-full items-center py-32 sm:py-44"
    >
      <div className="mx-auto w-full max-w-6xl px-6 sm:px-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          <p className="font-mono text-[11px] tracking-[0.28em] text-[#D99B4E] uppercase">
            Section {scene.roman} · {scene.subtitle}
          </p>

          <h2 className="mt-5 font-display text-4xl font-medium leading-[1.06] tracking-[0.1em] text-[#EAE0D0] text-balance uppercase sm:text-6xl">
            {contact.heading}
          </h2>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#EAE0D0]/80 sm:text-lg">
            {contact.subheading}
          </p>

          <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D99B4E] uppercase">
                Direct Mail
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-4">
                <a
                  href={`mailto:${contact.email}`}
                  className="font-display text-xl tracking-[0.04em] text-[#EAE0D0] underline decoration-[#D99B4E]/45 underline-offset-8 transition-colors hover:text-[#D99B4E] sm:text-2xl"
                >
                  {contact.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#EAE0D0]/65 transition-colors hover:text-[#D99B4E] cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#D99B4E]" aria-hidden="true" />
                      <span className="text-[#D99B4E]">Copied</span>
                    </>
                  ) : (
                    <span>Copy</span>
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D99B4E] uppercase">
                Telephone
              </p>
              <a
                href={`tel:${contact.phone}`}
                className="mt-2 inline-block font-display text-xl tabular-nums tracking-[0.06em] text-[#EAE0D0] underline decoration-[#D99B4E]/45 underline-offset-8 transition-colors hover:text-[#D99B4E] sm:text-2xl"
              >
                {contact.phone}
              </a>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D99B4E] uppercase">
                GitHub
              </p>
              <a
                href={contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 font-display text-xl tracking-[0.04em] text-[#EAE0D0] underline decoration-[#EAE0D0]/25 underline-offset-8 transition-colors hover:text-[#D99B4E] hover:decoration-[#D99B4E] sm:text-2xl"
              >
                <span>{contact.githubHandle}</span>
                <ArrowUpRight className="h-4 w-4 text-[#D99B4E]" aria-hidden="true" />
              </a>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-[#D99B4E] uppercase">
                LinkedIn
              </p>
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-2 font-display text-xl tracking-[0.04em] text-[#EAE0D0] underline decoration-[#EAE0D0]/25 underline-offset-8 transition-colors hover:text-[#D99B4E] hover:decoration-[#D99B4E] sm:text-2xl"
              >
                <span>{contact.linkedinHandle}</span>
                <ArrowUpRight className="h-4 w-4 text-[#D99B4E]" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-5">
            <button
              type="button"
              onClick={handleDownloadCv}
              className="group inline-flex min-h-[44px] items-center gap-2.5 font-display text-xs font-medium tracking-[0.22em] text-[#D99B4E] uppercase transition-colors hover:text-[#EAE0D0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="underline decoration-[#D99B4E]/65 underline-offset-8 group-hover:decoration-[#EAE0D0]">
                {contact.cvLabel}
              </span>
            </button>

            <button
              type="button"
              onClick={onReturnTop}
              className="group inline-flex min-h-[48px] items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D99B4E]/20 text-[#D99B4E] shadow-[0_0_20px_rgba(217,155,78,0.35)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#D99B4E] group-hover:text-[#0A0807]"
              >
                <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </span>
              <span className="font-display text-xs tracking-[0.22em] text-[#EAE0D0]/85 uppercase transition-colors group-hover:text-[#D99B4E]">
                Return to Top
              </span>
            </button>
          </div>

          <p className="mt-16 font-mono text-[11px] tracking-[0.16em] text-[#EAE0D0]/45">
            {contact.copyright}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
