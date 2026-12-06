import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import scenesRaw from './data/scenes.json';
import profileRaw from './data/profile.json';
import experienceRaw from './data/experience.json';
import projectsRaw from './data/projects.json';
import skillsRaw from './data/skills.json';
import contactRaw from './data/contact.json';
import type {
  ChapterId,
  ContactData,
  DuneTransitionKind,
  ExperienceData,
  ProfileData,
  ProjectsData,
  SceneConfig,
  SkillsData,
} from './types/portfolio';
import { useReducedMotion } from './hooks/useReducedMotion';
import {
  DuneDesertWorldStage,
  type DuneDesertStageHandle,
} from './components/DuneDesertWorldStage';
import { DuneClickTransitions } from './components/DuneClickTransitions';
import { FloatingEdgeNav } from './components/FloatingEdgeNav';
import { PrologueSection } from './components/chapters/PrologueSection';
import { CraftSection } from './components/chapters/CraftSection';
import { TrajectorySection } from './components/chapters/TrajectorySection';
import { ExhibitionsSection } from './components/chapters/ExhibitionsSection';
import { CapabilitiesSection } from './components/chapters/CapabilitiesSection';
import { CommissionSection } from './components/chapters/CommissionSection';

gsap.registerPlugin(ScrollTrigger);

const scenes = scenesRaw as SceneConfig[];
const profile = profileRaw as ProfileData;
const experience = experienceRaw as ExperienceData;
const projects = projectsRaw as ProjectsData;
const skills = skillsRaw as SkillsData;
const contact = contactRaw as ContactData;

export default function App() {
  const reducedMotion = useReducedMotion();
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [pointerViewport, setPointerViewport] = useState({ x: 50, y: 50 });

  const [clickTransition, setClickTransition] = useState<{
    active: boolean;
    kind: DuneTransitionKind;
    cueTitle: string;
    cueSubtitle: string;
  }>({
    active: false,
    kind: 'sandstorm',
    cueTitle: '',
    cueSubtitle: '',
  });

  const mainRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<DuneDesertStageHandle>(null);
  const scrollProgressRef = useRef(0);
  const pointerOffsetRef = useRef({ x: 0, y: 0 });

  // Pointer tracking for subtle 3D camera sway and warm cursor spice aura
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      pointerOffsetRef.current = { x: nx, y: ny };

      const vx = (e.clientX / window.innerWidth) * 100;
      const vy = (e.clientY / window.innerHeight) * 100;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setPointerViewport({ x: vx, y: vy });
      });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [reducedMotion]);

  // Continuous normalized scroll progress + active chapter sync
  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    const ctx = gsap.context(() => {
      const sectionNodes = Array.from(
        mainEl.querySelectorAll<HTMLElement>('[data-chapter-index]')
      );

      sectionNodes.forEach((section, idx) => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top 55%',
          end: 'bottom 55%',
          onEnter: () => setActiveSceneIndex(idx),
          onEnterBack: () => setActiveSceneIndex(idx),
        });
      });
    }, mainRef);

    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      ctx.revert();
    };
  }, []);

  // Click-triggered real 3D camera orbit flight around the desert
  const triggerClickChapter = useCallback(
    (id: ChapterId) => {
      if (clickTransition.active) return;
      const targetIndex = scenes.findIndex((s) => s.id === id);
      if (targetIndex === -1) return;
      const targetScene = scenes[targetIndex];

      setClickTransition({
        active: true,
        kind: targetScene.transitionType,
        cueTitle: targetScene.title,
        cueSubtitle: `Section ${targetScene.roman} · ${targetScene.subtitle}`,
      });

      const syncScrollToTarget = () => {
        const targetEl = document.getElementById(id);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          scrollProgressRef.current = Math.min(
            1,
            Math.max(0, window.scrollY / maxScroll)
          );
        }
        setActiveSceneIndex(targetIndex);
      };

      if (stageRef.current) {
        stageRef.current.flyToChapter(
          targetIndex,
          syncScrollToTarget,
          () => setClickTransition((prev) => ({ ...prev, active: false }))
        );
      } else {
        syncScrollToTarget();
        setClickTransition((prev) => ({ ...prev, active: false }));
      }
    },
    [clickTransition.active]
  );

  const triggerSpiceTunnel = useCallback((onOpen: () => void) => {
    if (stageRef.current) {
      stageRef.current.diveIntoVision(onOpen);
    } else {
      onOpen();
    }
  }, []);

  const handleReturnFromVision = useCallback(() => {
    stageRef.current?.returnFromVision();
  }, []);

  const handleNudgeCamera = useCallback((yawAngle: number) => {
    stageRef.current?.nudgeOrbit(yawAngle);
  }, []);

  return (
    <div
      ref={mainRef}
      className="relative min-h-screen w-full overflow-x-clip bg-[#0A0807] text-[#EAE0D0]"
    >
      <DuneDesertWorldStage
        ref={stageRef}
        scenes={scenes}
        scrollProgressRef={scrollProgressRef}
        pointerOffsetRef={pointerOffsetRef}
        pointerViewport={pointerViewport}
        activeSceneIndex={activeSceneIndex}
        reducedMotion={reducedMotion}
      />

      <FloatingEdgeNav
        brandName={profile.name}
        scenes={scenes}
        activeSceneIndex={activeSceneIndex}
        disabled={clickTransition.active}
        onClickChapter={triggerClickChapter}
      />

      <DuneClickTransitions
        active={clickTransition.active}
        kind={clickTransition.kind}
        cueTitle={clickTransition.cueTitle}
        cueSubtitle={clickTransition.cueSubtitle}
        reducedMotion={reducedMotion}
      />

      {/* During active 3D desert camera flight, fade copy cleanly out so user has a full unobstructed movie view of Arrakis */}
      <main
        id="main-content"
        className={`relative z-10 transition-all duration-500 ease-out ${
          clickTransition.active
            ? 'pointer-events-none scale-[0.985] opacity-0'
            : 'scale-100 opacity-100'
        }`}
      >
        <PrologueSection
          scene={scenes[0]}
          scenes={scenes}
          profile={profile}
          reducedMotion={reducedMotion}
          onEnterArrakeen={() => triggerClickChapter('sanctuary')}
          onSelectChapter={triggerClickChapter}
        />

        <CraftSection
          scene={scenes[1]}
          profile={profile}
          reducedMotion={reducedMotion}
          onEnterSietch={() => triggerClickChapter('sietch')}
        />

        <TrajectorySection
          scene={scenes[2]}
          experience={experience}
          reducedMotion={reducedMotion}
          onNudgeCamera={handleNudgeCamera}
          onLaunchOrnithopter={() => triggerClickChapter('ornithopter')}
        />

        <ExhibitionsSection
          scene={scenes[3]}
          projects={projects}
          reducedMotion={reducedMotion}
          onTriggerSpiceTunnel={triggerSpiceTunnel}
          onReturnFromVision={handleReturnFromVision}
          onEnterEclipse={() => triggerClickChapter('eclipse')}
        />

        <CapabilitiesSection
          scene={scenes[4]}
          skills={skills}
          reducedMotion={reducedMotion}
          onNudgeCamera={handleNudgeCamera}
          onEnterHorizon={() => triggerClickChapter('horizon')}
        />

        <CommissionSection
          scene={scenes[5]}
          contact={contact}
          profile={profile}
          experience={experience}
          skills={skills}
          reducedMotion={reducedMotion}
          onReturnTop={() => triggerClickChapter('arrakis')}
        />
      </main>
    </div>
  );
}
