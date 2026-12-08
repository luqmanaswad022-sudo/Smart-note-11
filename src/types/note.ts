export type NoteCategory = 'Work' | 'Personal' | 'Ideas' | 'School';

export type CategoryFilter = 'All' | NoteCategory;

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppScreen = 'home' | 'editor' | 'favorites' | 'trash' | 'settings';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  favorited: boolean;
  trashed: boolean;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export const NOTE_CATEGORIES: NoteCategory[] = ['School', 'Personal', 'Work', 'Ideas'];

export const CATEGORY_STYLES: Record<
  NoteCategory,
  { container: string; text: string }
> = {
  Work: {
    container: 'bg-work-container',
    text: 'text-on-work-container',
  },
  Personal: {
    container: 'bg-personal-container',
    text: 'text-on-personal-container',
  },
  Ideas: {
    container: 'bg-ideas-container',
    text: 'text-on-ideas-container',
  },
  School: {
    container: 'bg-school-container',
    text: 'text-on-school-container',
  },
};
