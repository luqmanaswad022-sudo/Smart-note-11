import React, { useMemo, useState } from 'react';
import { CategoryFilter, NOTE_CATEGORIES, Note } from '../types/note';
import { MaterialIcon } from './MaterialIcon';
import { NoteCard } from './NoteCard';

interface HomeScreenProps {
  notes: Note[];
  onOpenNote: (id: string) => void;
  onCreateNote: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenMenu: () => void;
}

const FILTER_TABS: CategoryFilter[] = ['All', ...NOTE_CATEGORIES];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  notes,
  onOpenNote,
  onCreateNote,
  onToggleFavorite,
  onOpenMenu,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All');

  const activeNotes = useMemo(
    () =>
      notes
        .filter((n) => !n.trashed)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );

  const filteredNotes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activeNotes.filter((note) => {
      const matchesCategory =
        selectedCategory === 'All' || note.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    });
  }, [activeNotes, searchQuery, selectedCategory]);

  const pinnedNotes = useMemo(
    () => filteredNotes.filter((n) => n.pinned),
    [filteredNotes]
  );
  const regularNotes = useMemo(
    () => filteredNotes.filter((n) => !n.pinned),
    [filteredNotes]
  );

  const hasFilters = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  return (
    <div className="min-h-screen w-full max-w-[430px] md:max-w-3xl lg:max-w-5xl mx-auto flex flex-col relative">
      {/* Top App Bar */}
      <header className="sticky top-0 z-10 bg-surface/95 backdrop-blur-sm px-page-margin md:px-6 pt-4 pb-3 flex items-center justify-between gap-gutter-md">
        <h1 className="font-headline text-headline-md text-on-surface">
          Smart Notes
        </h1>
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-card text-on-surface border border-outline/70 shadow-[0_2px_10px_rgba(26,29,31,0.04)] hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <MaterialIcon name="menu" className="text-[20px]" />
        </button>
      </header>

      <main className="flex-1 px-page-margin md:px-6 pb-24 flex flex-col gap-section">
        {/* Search & Category Filter Group */}
        <section aria-label="Search and filter notes" className="flex flex-col gap-gutter-md">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 w-full bg-surface-card rounded-lg px-4 py-3 border border-outline/70 shadow-[0_2px_10px_rgba(26,29,31,0.04)] dark:shadow-none focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-colors duration-150 ease-out"
          >
            <span className="inline-flex items-center justify-center text-on-surface-muted shrink-0">
              <MaterialIcon name="search" className="text-[20px]" />
            </span>
            <input
              id="home-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search notes by title or content"
              placeholder="Search notes by title or content..."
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

          {/* Horizontal Scrollable Category Chips */}
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar py-0.5"
            role="tablist"
            aria-label="Note categories"
          >
            {FILTER_TABS.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 inline-flex items-center min-h-[36px] px-4 py-2 rounded-full transition-colors duration-150 ease-out whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-card text-on-surface-muted border border-outline/70 hover:bg-surface-muted'
                  }`}
                >
                  <span className="font-label text-label-md">{category}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Pinned Section */}
        {pinnedNotes.length > 0 && (
          <section aria-labelledby="pinned-heading" className="flex flex-col gap-gutter-md">
            <div className="flex items-center gap-1.5">
              <MaterialIcon name="push_pin" className="text-[16px] text-primary" />
              <h2
                id="pinned-heading"
                className="font-label text-label-md uppercase tracking-wider text-on-surface-muted"
              >
                Pinned
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-md items-stretch">
              {pinnedNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onOpen={onOpenNote}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
            </div>
          </section>
        )}

        {/* All Notes Masonry Grid */}
        {regularNotes.length > 0 && (
          <section aria-labelledby="all-notes-heading" className="flex flex-col gap-gutter-md">
            <h2
              id="all-notes-heading"
              className="font-label text-label-md uppercase tracking-wider text-on-surface-muted"
            >
              All Notes
            </h2>

            <div className="columns-2 md:columns-3 gap-gutter-md">
              {regularNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onOpen={onOpenNote}
                  onToggleFavorite={onToggleFavorite}
                  masonry
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {filteredNotes.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-14 px-6 bg-surface-card rounded-lg border border-outline/60 gap-3">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-container text-primary">
              <MaterialIcon name={hasFilters ? 'search_off' : 'note_add'} className="text-[24px]" />
            </span>
            <h2 className="font-headline text-headline-sm text-on-surface">
              {hasFilters ? 'No matching notes' : 'No notes yet'}
            </h2>
            <p className="font-body text-body-md text-on-surface-muted max-w-xs">
              {hasFilters
                ? 'Try clearing your search or switching category filters.'
                : 'Capture your first idea, lecture summary, or checklist.'}
            </p>
            <div className="pt-1">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                  }}
                  className="px-4 py-2 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg hover:opacity-90 transition-opacity"
                >
                  Reset Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onCreateNote}
                  className="px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-lg hover:opacity-95 transition-opacity"
                >
                  Create Note
                </button>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={onCreateNote}
        aria-label="Create new note"
        className="fixed bottom-6 right-5 lg:right-8 z-20 w-14 h-14 rounded-full bg-primary text-on-primary shadow-[0_6px_18px_rgba(94,106,210,0.32)] flex items-center justify-center hover:opacity-95 active:scale-95 transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <MaterialIcon name="add" className="text-[26px]" />
      </button>
    </div>
  );
};
