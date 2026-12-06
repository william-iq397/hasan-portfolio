import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { DuneTransitionKind } from '../types/portfolio';

interface DuneClickTransitionsProps {
  active: boolean;
  kind: DuneTransitionKind;
  cueTitle: string;
  cueSubtitle: string;
  reducedMotion: boolean;
}

/**
 * Transparent atmospheric HUD displayed during the 3D camera desert flight.
 * Deliberately keeps the center open so the 3D Arrakis dunes, monoliths,
 * ornithopter, and eclipse remain completely visible while orbiting.
 */
export function DuneClickTransitions({
  active,
  kind,
  cueTitle,
  cueSubtitle,
  reducedMotion,
}: DuneClickTransitionsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const streak1Ref = useRef<HTMLDivElement>(null);
  const streak2Ref = useRef<HTMLDivElement>(null);
  const flareRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active) {
      if (rootRef.current) {
        gsap.set(rootRef.current, { autoAlpha: 0 });
      }
      return;
    }

    if (reducedMotion) {
      const ctx = gsap.context(() => {
        gsap.set(rootRef.current, { autoAlpha: 1 });
        gsap.fromTo(
          cueRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.15 }
        );
      }, rootRef);
      return () => ctx.revert();
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.set(rootRef.current, { autoAlpha: 1 });
      tl.set([streak1Ref.current, streak2Ref.current, flareRef.current, cueRef.current], {
        clearProps: 'all',
        opacity: 0,
      });

      // Subtle atmospheric wind-dust streaks rushing past camera perimeter
      tl.fromTo(
        streak1Ref.current,
        { xPercent: -110, opacity: 0 },
        { xPercent: 120, opacity: 0.42, duration: 1.55, ease: 'power2.inOut' },
        0
      )
        .fromTo(
          streak2Ref.current,
          { xPercent: -120, opacity: 0 },
          { xPercent: 115, opacity: 0.34, duration: 1.65, ease: 'power1.inOut' },
          0.1
        )
        .fromTo(
          flareRef.current,
          { scale: 0.75, opacity: 0 },
          { scale: 1.25, opacity: 0.55, duration: 0.85, ease: 'power2.out' },
          0.15
        )
        .to(flareRef.current, { opacity: 0, duration: 0.75, ease: 'power2.in' }, 0.95)
        .fromTo(
          cueRef.current,
          { opacity: 0, y: 14, letterSpacing: '0.42em' },
          {
            opacity: 1,
            y: 0,
            letterSpacing: '0.26em',
            duration: 0.48,
            ease: 'power3.out',
          },
          0.2
        )
        .to(cueRef.current, { opacity: 0, y: -8, duration: 0.42 }, 1.22);
    }, rootRef);

    return () => ctx.revert();
  }, [active, kind, reducedMotion]);

  const accentHex =
    kind === 'wormsign-wave' || kind === 'spice-tunnel' ? '#4B9CD3' : '#D99B4E';

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 invisible overflow-hidden"
    >
      {/* Translucent wind-swept spice haze bands (never blocks 3D desert view) */}
      <div
        ref={streak1Ref}
        className="absolute inset-y-0 left-0 w-[90vw] bg-gradient-to-r from-transparent via-[#D99B4E]/18 to-transparent blur-3xl opacity-0"
      />
      <div
        ref={streak2Ref}
        className="absolute inset-y-0 left-0 w-[85vw] bg-gradient-to-r from-transparent via-[#4B9CD3]/12 to-transparent blur-3xl opacity-0"
      />

      {/* Soft orbital halo ring */}
      <div
        ref={flareRef}
        className="absolute inset-0 flex items-center justify-center opacity-0"
      >
        <div
          className="h-[64vmin] w-[64vmin] rounded-full opacity-35 blur-2xl"
          style={{
            background: `radial-gradient(circle, transparent 54%, ${accentHex} 66%, transparent 78%)`,
          }}
        />
      </div>

      {/* Lower-third IMAX flight destination caption so center desert remains panoramic */}
      <div
        ref={cueRef}
        className="absolute inset-x-0 bottom-14 flex flex-col items-center justify-center px-6 text-center opacity-0 sm:bottom-20"
      >
        {cueSubtitle && (
          <p className="font-mono text-[11px] tracking-[0.32em] text-[#D99B4E] uppercase drop-shadow-[0_2px_12px_rgba(10,8,7,0.9)]">
            {cueSubtitle}
          </p>
        )}
        {cueTitle && (
          <p className="mt-2 font-display text-2xl font-medium tracking-[0.26em] text-[#EAE0D0] uppercase drop-shadow-[0_4px_22px_rgba(10,8,7,0.95)] sm:text-4xl">
            {cueTitle}
          </p>
        )}
      </div>
    </div>
  );
}
