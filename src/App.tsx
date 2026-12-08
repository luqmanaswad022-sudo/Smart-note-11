import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FavoritesScreen } from './components/FavoritesScreen';
import { HomeScreen } from './components/HomeScreen';
import { MaterialIcon } from './components/MaterialIcon';
import { NavigationDrawer } from './components/NavigationDrawer';
import { NoteEditorScreen } from './components/NoteEditorScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { TrashScreen } from './components/TrashScreen';
import { AppScreen, Note, ThemeMode } from './types/note';
import {
  exportNotesAsJson,
  loadNotes,
  loadThemeMode,
  saveNotes,
  saveThemeMode,
} from './utils/storage';

interface ToastState {
  message: string;
  undoNoteId?: string;
}

export default function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [activeScreen, setActiveScreen] = useState<AppScreen>('home');
  const [returnScreen, setReturnScreen] = useState<'home' | 'favorites'>('home');
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [isNewNote, setIsNewNote] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync notes to localStorage
  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  // Apply theme mode to <html> element and respond to system preference changes
  useEffect(() => {
    saveThemeMode(themeMode);
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        themeMode === 'dark' || (themeMode === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [themeMode]);

  const showToast = useCallback((message: string, undoNoteId?: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, undoNoteId });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3600);
  }, []);

  const counts = useMemo(() => {
    let all = 0;
    let favorites = 0;
    let trash = 0;
    for (const n of notes) {
      if (n.trashed) {
        trash += 1;
      } else {
        all += 1;
        if (n.favorited) favorites += 1;
      }
    }
    return { all, favorites, trash };
  }, [notes]);

  const editingNote = useMemo(
    () => notes.find((n) => n.id === editingNoteId) ?? null,
    [notes, editingNoteId]
  );

  const handleOpenNote = useCallback(
    (id: string) => {
      if (activeScreen === 'favorites' || activeScreen === 'home') {
        setReturnScreen(activeScreen);
      }
      setEditingNoteId(id);
      setIsNewNote(false);
      setActiveScreen('editor');
    },
    [activeScreen]
  );

  const handleCreateNote = useCallback(() => {
    const now = Date.now();
    const id = `note-${now}-${Math.random().toString(36).slice(2, 7)}`;
    const newNote: Note = {
      id,
      title: '',
      content: '',
      category: 'Personal',
      pinned: false,
      favorited: activeScreen === 'favorites',
      trashed: false,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    setNotes((prev) => [newNote, ...prev]);
    setReturnScreen(activeScreen === 'favorites' ? 'favorites' : 'home');
    setEditingNoteId(id);
    setIsNewNote(true);
    setActiveScreen('editor');
  }, [activeScreen]);

  const handleUpdateNote = useCallback((id: string, patch: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...patch } : n))
    );
  }, []);

  const handleToggleFavorite = useCallback((id: string) => {
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, favorited: !n.favorited } : n
      )
    );
  }, []);

  const handleMoveToTrash = useCallback(
    (id: string) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id
            ? { ...n, trashed: true, pinned: false, deletedAt: Date.now() }
            : n
        )
      );
      setEditingNoteId(null);
      setActiveScreen(returnScreen);
      showToast('Note moved to Trash', id);
    },
    [returnScreen, showToast]
  );

  const handleRestoreNote = useCallback(
    (id: string) => {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, trashed: false, deletedAt: null } : n
        )
      );
      setToast(null);
      showToast('Note restored');
    },
    [showToast]
  );

  const handleDeleteForever = useCallback(
    (id: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== id));
      showToast('Note deleted permanently');
    },
    [showToast]
  );

  const handleEmptyTrash = useCallback(() => {
    setNotes((prev) => prev.filter((n) => !n.trashed));
    showToast('Trash emptied');
  }, [showToast]);

  const handleDuplicateNote = useCallback(
    (id: string) => {
      const source = notes.find((n) => n.id === id);
      if (!source) return;
      const now = Date.now();
      const copy: Note = {
        ...source,
        id: `note-${now}-${Math.random().toString(36).slice(2, 7)}`,
        title: source.title ? `${source.title} (Copy)` : 'Untitled Note (Copy)',
        pinned: false,
        createdAt: now,
        updatedAt: now,
      };
      setNotes((prev) => [copy, ...prev]);
      setEditingNoteId(copy.id);
      setIsNewNote(false);
      showToast('Note duplicated');
    },
    [notes, showToast]
  );

  const handleExitEditor = useCallback(() => {
    // Discard completely empty newly created notes on back
    if (editingNoteId) {
      setNotes((prev) =>
        prev.filter((n) => {
          if (n.id !== editingNoteId) return true;
          return n.title.trim().length > 0 || n.content.trim().length > 0;
        })
      );
    }
    setEditingNoteId(null);
    setIsNewNote(false);
    setActiveScreen(returnScreen);
  }, [editingNoteId, returnScreen]);

  const handleExportNotes = useCallback(() => {
    exportNotesAsJson(notes);
    showToast('Exported all notes as JSON');
  }, [notes, showToast]);

  return (
    <div className="min-h-screen bg-surface text-on-surface flex">
      <NavigationDrawer
        open={drawerOpen}
        activeScreen={activeScreen}
        counts={counts}
        onNavigate={(screen) => {
          if (activeScreen === 'editor') {
            handleExitEditor();
          }
          setActiveScreen(screen);
        }}
        onCreateNote={handleCreateNote}
        onClose={() => setDrawerOpen(false)}
      />

      <div className="flex-1 min-w-0">
        {activeScreen === 'home' && (
          <HomeScreen
            notes={notes}
            onOpenNote={handleOpenNote}
            onCreateNote={handleCreateNote}
            onToggleFavorite={handleToggleFavorite}
            onOpenMenu={() => setDrawerOpen(true)}
          />
        )}

        {activeScreen === 'favorites' && (
          <FavoritesScreen
            notes={notes}
            onBack={() => setActiveScreen('home')}
            onOpenNote={handleOpenNote}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {activeScreen === 'editor' && editingNote && (
          <NoteEditorScreen
            note={editingNote}
            isNew={isNewNote}
            onUpdate={handleUpdateNote}
            onDelete={handleMoveToTrash}
            onDuplicate={handleDuplicateNote}
            onBack={handleExitEditor}
            onNotify={(msg) => showToast(msg)}
          />
        )}

        {activeScreen === 'trash' && (
          <TrashScreen
            notes={notes}
            onBack={() => setActiveScreen('home')}
            onRestore={handleRestoreNote}
            onDeleteForever={handleDeleteForever}
            onEmptyTrash={handleEmptyTrash}
          />
        )}

        {activeScreen === 'settings' && (
          <SettingsScreen
            themeMode={themeMode}
            trashCount={counts.trash}
            onChangeTheme={setThemeMode}
            onExportNotes={handleExportNotes}
            onClearTrash={handleEmptyTrash}
            onBack={() => setActiveScreen('home')}
            onNotify={(msg) => showToast(msg)}
          />
        )}
      </div>

      {/* Lightweight Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-md bg-on-surface text-surface shadow-lg flex items-center gap-3 whitespace-nowrap"
        >
          <MaterialIcon name="check_circle" className="text-[18px] text-emerald-400 dark:text-emerald-600" />
          <span className="font-body text-body-sm font-medium">{toast.message}</span>
          {toast.undoNoteId && (
            <button
              type="button"
              onClick={() => handleRestoreNote(toast.undoNoteId!)}
              className="font-label text-label-md text-primary-container hover:underline focus-visible:outline-none focus-visible:underline"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
