import React, { useState } from 'react';
import { ThemeMode } from '../types/note';
import { ConfirmDialog } from './ConfirmDialog';
import { MaterialIcon } from './MaterialIcon';

interface SettingsScreenProps {
  themeMode: ThemeMode;
  trashCount: number;
  onChangeTheme: (mode: ThemeMode) => void;
  onExportNotes: () => void;
  onClearTrash: () => void;
  onBack: () => void;
  onNotify: (message: string) => void;
}

const THEME_OPTIONS: { id: ThemeMode; label: string; icon: string }[] = [
  { id: 'light', label: 'Light', icon: 'light_mode' },
  { id: 'dark', label: 'Dark', icon: 'dark_mode' },
  { id: 'system', label: 'System', icon: 'contrast' },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  themeMode,
  trashCount,
  onChangeTheme,
  onExportNotes,
  onClearTrash,
  onBack,
  onNotify,
}) => {
  const [confirmClearTrashOpen, setConfirmClearTrashOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'privacy' | 'terms' | null>(null);

  const themeLabel =
    themeMode === 'light'
      ? 'Light Mode'
      : themeMode === 'dark'
        ? 'Dark Mode'
        : 'System Default';

  return (
    <div className="min-h-screen w-full max-w-[430px] md:max-w-2xl mx-auto flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-10 bg-surface/95 backdrop-blur-sm px-page-margin md:px-6 pt-4 pb-3 flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-card text-on-surface border border-outline/70 shadow-[0_2px_10px_rgba(26,29,31,0.04)] hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
        </button>
        <h1 className="font-headline text-headline-md text-on-surface">
          Settings
        </h1>
      </header>

      <main className="flex-1 px-page-margin md:px-6 pb-10 flex flex-col gap-section">
        {/* Appearance Group */}
        <section aria-labelledby="appearance-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="appearance-heading"
            className="font-label text-label-md uppercase tracking-wider text-on-surface-muted px-1"
          >
            Appearance
          </h2>
          <div className="bg-surface-card rounded-lg p-4 border border-outline/60 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-sm text-on-surface">
                Theme Mode
              </span>
              <span className="font-body text-body-sm text-on-surface-muted">
                {themeLabel}
              </span>
            </div>

            {/* Segmented Selector */}
            <div
              className="grid grid-cols-3 gap-1.5 p-1 rounded-md bg-surface"
              role="radiogroup"
              aria-label="Theme Mode"
            >
              {THEME_OPTIONS.map((option) => {
                const isSelected = themeMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onChangeTheme(option.id)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-sm font-label text-label-md transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    <MaterialIcon name={option.icon} className="text-[16px]" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Storage & Data Group */}
        <section aria-labelledby="storage-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="storage-heading"
            className="font-label text-label-md uppercase tracking-wider text-on-surface-muted px-1"
          >
            Storage &amp; Data
          </h2>
          <div className="bg-surface-card rounded-lg border border-outline/60 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none divide-y divide-outline/50 overflow-hidden">
            <button
              type="button"
              onClick={onExportNotes}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-muted/50 transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-primary-container text-on-primary-container">
                  <MaterialIcon name="ios_share" className="text-[18px]" />
                </span>
                <span className="font-title text-title-sm text-on-surface">
                  Export All Notes
                </span>
              </div>
              <MaterialIcon
                name="chevron_right"
                className="text-[20px] text-on-surface-muted"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                if (trashCount === 0) {
                  onNotify('Trash is already empty');
                } else {
                  setConfirmClearTrashOpen(true);
                }
              }}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-danger-container/40 transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-danger"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-danger-container text-on-danger-container">
                  <MaterialIcon name="delete_sweep" className="text-[18px]" />
                </span>
                <span className="font-title text-title-sm text-danger">
                  Clear Trash
                </span>
              </div>
              <div className="flex items-center gap-2">
                {trashCount > 0 && (
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                    {trashCount}
                  </span>
                )}
                <MaterialIcon
                  name="chevron_right"
                  className="text-[20px] text-on-surface-muted"
                />
              </div>
            </button>
          </div>
        </section>

        {/* App Information Group */}
        <section aria-labelledby="app-info-heading" className="flex flex-col gap-gutter-sm">
          <h2
            id="app-info-heading"
            className="font-label text-label-md uppercase tracking-wider text-on-surface-muted px-1"
          >
            App Information
          </h2>
          <div className="bg-surface-card rounded-lg border border-outline/60 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none divide-y divide-outline/50 overflow-hidden">
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="font-body text-body-md text-on-surface">
                App Name
              </span>
              <span className="font-label text-label-lg text-on-surface-muted">
                Smart Notes
              </span>
            </div>
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <span className="font-body text-body-md text-on-surface">
                Version
              </span>
              <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
                1.0.0
              </span>
            </div>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-muted/50 transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <span className="font-body text-body-md text-on-surface">
                Privacy Policy
              </span>
              <MaterialIcon
                name="chevron_right"
                className="text-[20px] text-on-surface-muted"
              />
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('terms')}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-surface-muted/50 transition-colors duration-150 ease-out text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
            >
              <span className="font-body text-body-md text-on-surface">
                Terms of Service
              </span>
              <MaterialIcon
                name="chevron_right"
                className="text-[20px] text-on-surface-muted"
              />
            </button>
          </div>
        </section>
      </main>

      <ConfirmDialog
        open={confirmClearTrashOpen}
        title="Clear Trash?"
        description={`Permanently delete all ${trashCount} note${
          trashCount === 1 ? '' : 's'
        } in Trash? This cannot be undone.`}
        confirmLabel="Clear Trash"
        danger
        onConfirm={onClearTrash}
        onClose={() => setConfirmClearTrashOpen(false)}
      />

      <ConfirmDialog
        open={infoModal === 'privacy'}
        title="Privacy Policy"
        description={
          'Smart Notes stores your notes, categories, and appearance preferences locally in your browser storage on this device.\n\nNo personal notes are transmitted to external servers, and no tracking analytics are collected. You can export a full JSON backup or clear your deleted notes at any time.'
        }
        infoOnly
        onClose={() => setInfoModal(null)}
      />

      <ConfirmDialog
        open={infoModal === 'terms'}
        title="Terms of Service"
        description={
          'Smart Notes is provided as a personal note-taking workspace. Because notes are stored in your local browser storage, clearing browser site data will remove locally saved notes unless you export a backup first.\n\nNotes moved to Trash are retained for 30 days before automatic deletion.'
        }
        infoOnly
        onClose={() => setInfoModal(null)}
      />
    </div>
  );
};
