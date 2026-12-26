import type { ActiveView, GameState } from '../../shared/types.ts';

interface HeaderProps {
  activeView: ActiveView;
  gameState: GameState;
  onNavigate: (view: ActiveView) => void;
  onPrimaryAction: () => void;
}

export function Header({ activeView, gameState, onNavigate, onPrimaryAction }: HeaderProps) {
  const primaryLabel = gameState === 'GAME_OVER' && activeView === 'home' ? 'Play Again' : 'Play Round';

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'home', label: 'Play' },
    { id: 'crowd', label: 'Today’s Crowd' },
    { id: 'rules', label: 'How to Play' },
    { id: 'stats', label: 'My Stats' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-5 py-4 md:px-8">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-bold tracking-[-0.02em] text-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          Which One Blew Up?
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 pb-0.5 border-b ${
                  isActive
                    ? 'text-ink border-ink'
                    : 'text-ink-muted border-transparent hover:text-ink hover:border-hairline-strong'
                } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {primaryLabel}
        </button>
      </div>
    </header>
  );
}
