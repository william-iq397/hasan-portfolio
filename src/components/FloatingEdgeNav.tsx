import type { ChapterId, SceneConfig } from '../types/portfolio';

interface FloatingEdgeNavProps {
  brandName: string;
  scenes: SceneConfig[];
  activeSceneIndex: number;
  disabled: boolean;
  onClickChapter: (id: ChapterId) => void;
}

export function FloatingEdgeNav({
  brandName,
  scenes,
  activeSceneIndex,
  disabled,
  onClickChapter,
}: FloatingEdgeNavProps) {
  const activeScene = scenes[activeSceneIndex] ?? scenes[0];

  return (
    <>
      {/* Unboxed floating wordmark — zero navbar bar, zero borders */}
      <div className="pointer-events-none fixed left-6 top-6 z-40 flex items-baseline gap-4 sm:left-12 sm:top-8">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onClickChapter('arrakis')}
          className="pointer-events-auto font-display text-sm font-medium tracking-[0.26em] text-[#EAE0D0] uppercase transition-colors duration-200 hover:text-[#D99B4E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] sm:text-base cursor-pointer"
        >
          {brandName}
        </button>
        <span className="hidden font-mono text-[10px] tracking-[0.26em] text-[#D99B4E] uppercase sm:inline">
          {activeScene.chapter} · {activeScene.title}
        </span>
      </div>

      {/* Right-edge interactive section list (no boxes, no borders) */}
      <nav
        aria-label="Portfolio Sections"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-3.5 md:flex lg:right-10"
      >
        <span className="mb-1 font-mono text-[9px] tracking-[0.28em] text-[#D99B4E]/80 uppercase">
          Sections
        </span>
        {scenes.map((scene, index) => {
          const isActive = index === activeSceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              disabled={disabled}
              onClick={() => onClickChapter(scene.id)}
              aria-label={`Fly camera to ${scene.title}`}
              aria-current={isActive ? 'location' : undefined}
              className="group flex min-h-[32px] items-center gap-3 py-0.5 text-right transition-transform duration-200 hover:-translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D99B4E] cursor-pointer"
            >
              <span
                className={`font-mono text-[10px] tracking-[0.22em] uppercase transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-[#D99B4E]'
                    : 'text-[#EAE0D0]/65 group-hover:text-[#EAE0D0]'
                }`}
              >
                {scene.navLabel}
              </span>

              <span
                className={`font-display text-sm tracking-[0.14em] transition-colors duration-200 ${
                  isActive
                    ? 'font-semibold text-[#EAE0D0]'
                    : 'text-[#EAE0D0]/55 group-hover:text-[#D99B4E]'
                }`}
              >
                {scene.roman}
              </span>

              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                  isActive
                    ? 'scale-125 bg-[#D99B4E] shadow-[0_0_16px_4px_rgba(217,155,78,0.8)]'
                    : 'bg-[#EAE0D0]/30 group-hover:scale-125 group-hover:bg-[#D99B4E] group-hover:shadow-[0_0_12px_2px_rgba(217,155,78,0.6)]'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Mobile bottom floating section waypoints */}
      <nav
        aria-label="Mobile Portfolio Sections"
        className="fixed inset-x-0 bottom-4 z-40 flex items-center justify-center gap-4 md:hidden"
      >
        {scenes.map((scene, index) => {
          const isActive = index === activeSceneIndex;
          return (
            <button
              key={scene.id}
              type="button"
              disabled={disabled}
              onClick={() => onClickChapter(scene.id)}
              aria-label={`Fly camera to ${scene.title}`}
              aria-current={isActive ? 'location' : undefined}
              className="flex min-h-[38px] min-w-[34px] flex-col items-center justify-center gap-1 cursor-pointer"
            >
              <span
                className={`font-display text-xs tracking-[0.12em] transition-colors ${
                  isActive ? 'font-semibold text-[#D99B4E]' : 'text-[#EAE0D0]/65'
                }`}
              >
                {scene.roman}
              </span>
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full transition-all ${
                  isActive
                    ? 'scale-125 bg-[#D99B4E] shadow-[0_0_10px_2px_rgba(217,155,78,0.8)]'
                    : 'bg-[#EAE0D0]/30'
                }`}
              />
            </button>
          );
        })}
      </nav>
    </>
  );
}
