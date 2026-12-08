import React, { useEffect } from 'react';
import { AppScreen } from '../types/note';
import { MaterialIcon } from './MaterialIcon';

interface NavigationDrawerProps {
  open: boolean;
  activeScreen: AppScreen;
  counts: {
    all: number;
    favorites: number;
    trash: number;
  };
  onNavigate: (screen: Exclude<AppScreen, 'editor'>) => void;
  onCreateNote: () => void;
  onClose: () => void;
}

interface NavItem {
  id: Exclude<AppScreen, 'editor'>;
  label: string;
  icon: string;
  count?: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  open,
  activeScreen,
  counts,
  onNavigate,
  onCreateNote,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const navItems: NavItem[] = [
    { id: 'home', label: 'All Notes', icon: 'description', count: counts.all },
    { id: 'favorites', label: 'Favorites', icon: 'star', count: counts.favorites },
    { id: 'trash', label: 'Trash', icon: 'delete', count: counts.trash },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ];

  const renderNavLinks = (isMobile: boolean) => (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
      {navItems.map((item) => {
        const isActive =
          activeScreen === item.id ||
          (activeScreen === 'editor' && item.id === 'home');
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onNavigate(item.id);
              if (isMobile) onClose();
            }}
            className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-md flex items-center justify-between gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isActive
                ? 'bg-primary-container text-on-primary-container font-semibold'
                : 'text-on-surface hover:bg-surface-muted/80'
            }`}
          >
            <span className="flex items-center gap-3 min-w-0">
              <MaterialIcon
                name={item.icon}
                filled={isActive}
                className={`text-[20px] shrink-0 ${
                  isActive
                    ? 'text-primary'
                    : item.id === 'favorites'
                      ? 'text-star'
                      : 'text-on-surface-muted'
                }`}
              />
              <span className="font-label text-label-lg truncate whitespace-nowrap">
                {item.label}
              </span>
            </span>
            {typeof item.count === 'number' && (
              <span
                className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                  isActive ? 'text-on-primary-container' : 'text-on-surface-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Persistent Desktop Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:border-r lg:border-outline/70 lg:bg-surface-card lg:sticky lg:top-0 lg:h-screen lg:p-5 lg:justify-between">
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-1 pt-1">
            <span className="font-headline text-headline-md text-on-surface whitespace-nowrap">
              Smart Notes
            </span>
          </div>

          <button
            type="button"
            onClick={onCreateNote}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(94,106,210,0.28)] hover:opacity-95 active:scale-[0.98] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <MaterialIcon name="add" className="text-[20px]" />
            <span>New Note</span>
          </button>

          {renderNavLinks(false)}
        </div>

        <div className="pt-4 border-t border-outline/60 px-2 flex items-center justify-between text-on-surface-muted">
          <span className="font-body text-body-sm">Local Workspace</span>
          <span className="font-mono text-mono-sm tabular-nums">v1.0.0</span>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex justify-end bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          onClick={onClose}
        >
          <div
            className="w-72 max-w-[82vw] h-full bg-surface-card border-l border-outline shadow-2xl p-5 flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between">
                <span className="font-headline text-headline-sm text-on-surface">
                  Smart Notes
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface text-on-surface border border-outline/70 hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <MaterialIcon name="close" className="text-[20px]" />
                </button>
              </div>

              {renderNavLinks(true)}
            </div>

            <div className="pt-4 border-t border-outline/60 flex items-center justify-between text-on-surface-muted">
              <span className="font-body text-body-sm">Smart Notes</span>
              <span className="font-mono text-mono-sm tabular-nums">1.0.0</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
