import { createSeedNotes } from '../data/seedNotes';
import { Note, ThemeMode } from '../types/note';

const NOTES_STORAGE_KEY = 'smart_notes_items_v1';
const THEME_STORAGE_KEY = 'smart_notes_theme_v1';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(NOTES_STORAGE_KEY);
    const now = Date.now();
    if (!raw) {
      const seeded = createSeedNotes();
      saveNotes(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw) as Note[];
    if (!Array.isArray(parsed)) {
      const seeded = createSeedNotes();
      saveNotes(seeded);
      return seeded;
    }
    // Auto-purge notes in Trash older than 30 days
    const purged = parsed.filter((note) => {
      if (!note.trashed || note.deletedAt == null) return true;
      return now - note.deletedAt < THIRTY_DAYS_MS;
    });
    if (purged.length !== parsed.length) {
      saveNotes(purged);
    }
    return purged;
  } catch {
    return createSeedNotes();
  }
}

export function saveNotes(notes: Note[]): void {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota issues gracefully
  }
}

export function loadThemeMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemeMode(mode: ThemeMode): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore
  }
}

export function formatCardTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const isSameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isSameDay) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatEditorTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `Edited ${datePart}, ${timePart}`;
}

export function formatDeletedAgo(deletedAt: number | null): string {
  if (!deletedAt) return 'Deleted recently';
  const diffMs = Math.max(0, Date.now() - deletedAt);
  const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (diffHours < 1) return 'Deleted just now';
  if (diffDays < 1) return 'Deleted today';
  if (diffDays === 1) return 'Deleted 1 day ago';
  return `Deleted ${diffDays} days ago`;
}

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned
    .split(/\s+/)
    .filter((token) => /[a-zA-Z0-9\u00C0-\u024F]/.test(token) || token.length > 1 || /^[a-zA-Z0-9]$/.test(token))
    .length;
}

export function exportNotesAsJson(notes: Note[]): void {
  const activeNotes = notes.filter((n) => !n.trashed);
  const payload = {
    app: 'Smart Notes',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    count: activeNotes.length,
    notes: activeNotes,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `smart-notes-backup-${dateStamp}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
