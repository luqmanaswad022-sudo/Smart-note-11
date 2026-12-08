import React from 'react';
import { CATEGORY_STYLES, Note } from '../types/note';
import { formatCardTimestamp } from '../utils/storage';
import { MaterialIcon } from './MaterialIcon';

interface NoteCardProps {
  note: Note;
  onOpen: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  masonry?: boolean;
  dateFormat?: 'smart' | 'shortDate';
}

function formatPreviewText(content: string): string {
  return content
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .trim();
}

export const NoteCard: React.FC<NoteCardProps> = ({
  note,
  onOpen,
  onToggleFavorite,
  masonry = false,
  dateFormat = 'smart',
}) => {
  const categoryStyle = CATEGORY_STYLES[note.category];
  const preview = formatPreviewText(note.content);

  const dateText =
    dateFormat === 'shortDate'
      ? new Date(note.updatedAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })
      : formatCardTimestamp(note.updatedAt);

  return (
    <article
      onClick={() => onOpen(note.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(note.id);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Open note ${note.title || 'Untitled'}`}
      className={`${
        masonry ? 'break-inside-avoid mb-gutter-md' : 'h-full justify-between'
      } bg-surface-card rounded-lg p-4 border border-outline/60 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none flex flex-col gap-3 cursor-pointer hover:border-primary/45 transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
    >
      <div className="flex flex-col gap-2">
        <header className="flex items-start justify-between gap-2">
          <h3 className="font-title text-title-sm text-on-surface text-balance leading-snug">
            {note.title || 'Untitled Note'}
          </h3>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(note.id);
            }}
            aria-label={note.favorited ? 'Remove from favorites' : 'Add to favorites'}
            aria-pressed={note.favorited}
            className="inline-flex items-center justify-center w-8 h-8 -mr-1.5 -mt-1.5 rounded-md hover:bg-surface-muted transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon
              name="star"
              filled={note.favorited}
              className={`text-[18px] ${
                note.favorited ? 'text-star' : 'text-on-surface-muted'
              }`}
            />
          </button>
        </header>

        <p className="font-body text-body-sm text-on-surface-muted line-clamp-3 text-pretty">
          {preview || 'No additional text'}
        </p>
      </div>

      <footer className="flex items-center justify-between gap-1.5 pt-1">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${categoryStyle.container} ${categoryStyle.text}`}
        >
          {note.category}
        </span>
        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums whitespace-nowrap shrink-0">
          {dateText}
        </span>
      </footer>
    </article>
  );
};
