import React, { useMemo, useState } from 'react';
import { Note } from '../types/note';
import { MaterialIcon } from './MaterialIcon';
import { NoteCard } from './NoteCard';

interface FavoritesScreenProps {
  notes: Note[];
  onBack: () => void;
  onOpenNote: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  notes,
  onBack,
  onOpenNote,
  onToggleFavorite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const favoriteNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return notes
      .filter((n) => !n.trashed && n.favorited)
      .filter((n) => {
        if (!query) return true;
        return (
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes, searchQuery]);

  return (
    <div className="min-h-screen w-full max-w-[430px] md:max-w-3xl lg:max-w-5xl mx-auto flex flex-col">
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

        <div className="flex items-center gap-2">
          <h1 className="font-headline text-headline-md text-on-surface">
            Favorites
          </h1>
          <span
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-star-container text-on-star-container"
            aria-label="Starred notes"
          >
            <MaterialIcon name="star" filled className="text-[16px]" />
          </span>
        </div>
      </header>

      <main className="flex-1 px-page-margin md:px-6 pb-8 flex flex-col gap-section">
        {/* Search Bar */}
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-2.5 w-full bg-surface-card rounded-lg px-4 py-3 border border-outline/70 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-colors duration-150 ease-out"
        >
          <span className="inline-flex items-center justify-center text-on-surface-muted shrink-0">
            <MaterialIcon name="search" className="text-[20px]" />
          </span>
          <input
            id="favorites-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search favorite notes"
            placeholder="Search favorite notes..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-on-surface placeholder:text-on-surface-muted focus:ring-0 focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-on-surface-muted hover:bg-surface-muted hover:text-on-surface transition-colors shrink-0"
            >
              <MaterialIcon name="close" className="text-[16px]" />
            </button>
          )}
        </form>

        {/* 2-Column Masonry Grid of Favorited Notes */}
        {favoriteNotes.length > 0 ? (
          <section
            aria-label="Favorited notes"
            className="columns-2 md:columns-3 gap-gutter-md"
          >
            {favoriteNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onOpen={onOpenNote}
                onToggleFavorite={onToggleFavorite}
                masonry
                dateFormat="shortDate"
              />
            ))}
          </section>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-14 px-6 bg-surface-card rounded-lg border border-outline/60 gap-3">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-star-container text-on-star-container">
              <MaterialIcon name="star" className="text-[24px]" />
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {searchQuery.trim() ? 'No matching favorites' : 'No favorite notes yet'}
            </h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-xs">
              {searchQuery.trim()
                ? 'Try a different search term to find your starred notes.'
                : 'Tap the star icon on any note to keep it close at hand.'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
};
