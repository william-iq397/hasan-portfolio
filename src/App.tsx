import { useCallback, useEffect, useRef, useState } from 'react';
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

const scenes = scenesRaw as SceneConfig[];
const profile = profileRaw as ProfileData;
const experience = experienceRaw as ExperienceData;
const projects = projectsRaw as ProjectsData;
const skills = skillsRaw as SkillsData;
const contact = contactRaw as ContactData;

export default function App() {
  const reducedMotion = useReducedMotion();
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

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
  const maxScrollRef = useRef(1);

  // Zero-re-render pointer tracking directly into mutable ref for 3D camera sway
  useEffect(() => {
    if (reducedMotion) return;
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerOffsetRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerOffsetRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [reducedMotion]);

  // Lightweight scroll progress & IntersectionObserver active section tracking
  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    const recalcBounds = () => {
      maxScrollRef.current = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScrollRef.current)
      );
    };

    const handleScroll = () => {
      scrollProgressRef.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScrollRef.current)
      );
    };

    recalcBounds();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', recalcBounds, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idxAttr = entry.target.getAttribute('data-chapter-index');
            if (idxAttr !== null) {
              setActiveSceneIndex(Number(idxAttr));
            }
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );

    const sectionNodes = mainEl.querySelectorAll<HTMLElement>('[data-chapter-index]');
    sectionNodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', recalcBounds);
    };
  }, []);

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
          maxScrollRef.current = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          scrollProgressRef.current = Math.min(
            1,
            Math.max(0, window.scrollY / maxScrollRef.current)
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
