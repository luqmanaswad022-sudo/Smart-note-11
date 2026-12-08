import React, { useMemo, useState } from 'react';
import { Note } from '../types/note';
import { formatDeletedAgo } from '../utils/storage';
import { ConfirmDialog } from './ConfirmDialog';
import { MaterialIcon } from './MaterialIcon';

interface TrashScreenProps {
  notes: Note[];
  onBack: () => void;
  onRestore: (id: string) => void;
  onDeleteForever: (id: string) => void;
  onEmptyTrash: () => void;
}

export const TrashScreen: React.FC<TrashScreenProps> = ({
  notes,
  onBack,
  onRestore,
  onDeleteForever,
  onEmptyTrash,
}) => {
  const [confirmEmptyOpen, setConfirmEmptyOpen] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const trashedNotes = useMemo(
    () =>
      notes
        .filter((n) => n.trashed)
        .sort((a, b) => (b.deletedAt ?? b.updatedAt) - (a.deletedAt ?? a.updatedAt)),
    [notes]
  );

  const pendingNote = trashedNotes.find((n) => n.id === pendingDeleteId);

  return (
    <div className="min-h-screen w-full max-w-[430px] md:max-w-2xl mx-auto flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-10 bg-surface/95 backdrop-blur-sm px-page-margin md:px-6 pt-4 pb-3 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to home"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-card text-on-surface border border-outline/70 shadow-[0_2px_10px_rgba(26,29,31,0.04)] hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon name="arrow_back" className="text-[20px]" />
          </button>
          <h1 className="font-headline text-headline-md text-on-surface">
            Trash
          </h1>
        </div>

        <button
          type="button"
          disabled={trashedNotes.length === 0}
          onClick={() => setConfirmEmptyOpen(true)}
          className="px-3 py-1.5 rounded-md font-label text-label-lg text-danger hover:bg-danger-container disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
        >
          Empty Trash
        </button>
      </header>

      <main className="flex-1 px-page-margin md:px-6 pb-8 flex flex-col gap-gutter-lg">
        {/* Info Banner */}
        <div
          className="flex items-center gap-2.5 px-4 py-3 rounded-lg bg-surface-muted border border-outline/70 text-on-surface-muted"
          role="status"
        >
          <MaterialIcon name="info" className="text-[18px] shrink-0" />
          <p className="font-body text-body-sm text-pretty">
            Notes in Trash are automatically deleted after 30 days.
          </p>
        </div>

        {/* Deleted Notes List */}
        {trashedNotes.length > 0 ? (
          <section aria-label="Deleted notes" className="flex flex-col gap-gutter-md">
            {trashedNotes.map((note) => (
              <article
                key={note.id}
                className="w-full bg-surface-card/90 rounded-lg p-4 border border-outline/60 shadow-[0_2px_10px_rgba(26,29,31,0.03)] dark:shadow-none flex flex-col gap-3"
              >
                <header className="flex items-start justify-between gap-2">
                  <h2 className="font-title text-title-sm text-on-surface/90">
                    {note.title || 'Untitled Note'}
                  </h2>
                  <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums shrink-0">
                    {formatDeletedAgo(note.deletedAt)}
                  </span>
                </header>

                <p className="font-body text-body-sm text-on-surface-muted line-clamp-2 text-pretty">
                  {note.content.trim() || 'No note content'}
                </p>

                <footer className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onRestore(note.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:opacity-90 transition-opacity duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <MaterialIcon name="restore" className="text-[16px]" />
                    <span>Restore</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(note.id)}
                    aria-label="Delete Forever"
                    title="Delete Forever"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-danger-container text-on-danger-container hover:opacity-90 transition-opacity duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                  >
                    <MaterialIcon name="delete_forever" className="text-[18px]" />
                  </button>
                </footer>
              </article>
            ))}
          </section>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-14 px-6 bg-surface-card rounded-lg border border-outline/60 gap-3">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-muted text-on-surface-muted">
              <MaterialIcon name="delete_outline" className="text-[24px]" />
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Trash is empty
            </h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-xs">
              Deleted notes appear here for 30 days before being removed permanently.
            </p>
          </div>
        )}
      </main>

      <ConfirmDialog
        open={confirmEmptyOpen}
        title="Empty Trash?"
        description={`This will permanently delete all ${trashedNotes.length} note${
          trashedNotes.length === 1 ? '' : 's'
        } in Trash. This action cannot be undone.`}
        confirmLabel="Empty Trash"
        danger
        onConfirm={onEmptyTrash}
        onClose={() => setConfirmEmptyOpen(false)}
      />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Delete Forever?"
        description={`"${
          pendingNote?.title || 'Untitled Note'
        }" will be permanently removed and cannot be recovered.`}
        confirmLabel="Delete Forever"
        danger
        onConfirm={() => {
          if (pendingDeleteId) onDeleteForever(pendingDeleteId);
        }}
        onClose={() => setPendingDeleteId(null)}
      />
    </div>
  );
};
