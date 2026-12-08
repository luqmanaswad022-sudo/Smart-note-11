import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORY_STYLES,
  NOTE_CATEGORIES,
  Note,
  NoteCategory,
} from '../types/note';
import { countWords, formatEditorTimestamp } from '../utils/storage';
import { MaterialIcon } from './MaterialIcon';

interface NoteEditorScreenProps {
  note: Note;
  isNew?: boolean;
  onUpdate: (id: string, patch: Partial<Note>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onBack: () => void;
  onNotify: (message: string) => void;
}

export const NoteEditorScreen: React.FC<NoteEditorScreenProps> = ({
  note,
  isNew = false,
  onUpdate,
  onDelete,
  onDuplicate,
  onBack,
  onNotify,
}) => {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState(0);

  const titleInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const categoryMenuRef = useRef<HTMLDivElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Sync local draft when switching to a different note ID
  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
    setSaveState('saved');
  }, [note.id]);

  // Autofocus title for brand-new notes
  useEffect(() => {
    if (isNew && titleInputRef.current) {
      titleInputRef.current.focus();
    }
  }, [isNew, note.id]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        categoryMenuRef.current &&
        !categoryMenuRef.current.contains(e.target as Node)
      ) {
        setCategoryMenuOpen(false);
      }
      if (
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const latestDraftRef = useRef({ title, content, noteTitle: note.title, noteContent: note.content, noteId: note.id });
  latestDraftRef.current = {
    title,
    content,
    noteTitle: note.title,
    noteContent: note.content,
    noteId: note.id,
  };

  // Debounced auto-save
  useEffect(() => {
    if (title === note.title && content === note.content) {
      return;
    }
    setSaveState('saving');
    const timer = window.setTimeout(() => {
      onUpdate(note.id, {
        title,
        content,
        updatedAt: Date.now(),
      });
      setSaveState('saved');
    }, 220);

    return () => window.clearTimeout(timer);
  }, [title, content, note.id, note.title, note.content, onUpdate]);

  // Flush any pending unsaved edits when navigating away via sidebar
  useEffect(() => {
    return () => {
      const latest = latestDraftRef.current;
      if (
        latest.title !== latest.noteTitle ||
        latest.content !== latest.noteContent
      ) {
        onUpdate(latest.noteId, {
          title: latest.title,
          content: latest.content,
          updatedAt: Date.now(),
        });
      }
    };
  }, [onUpdate]);

  const handleBack = () => {
    if (title !== note.title || content !== note.content) {
      onUpdate(note.id, {
        title,
        content,
        updatedAt: Date.now(),
      });
    }
    onBack();
  };

  const wordCount = useMemo(
    () => countWords(`${title} ${content}`),
    [title, content]
  );

  // Detect active line type for toolbar highlight
  const activeLineType = useMemo(() => {
    const textBefore = content.slice(0, cursorPos);
    const lineStart = textBefore.lastIndexOf('\n') + 1;
    const lineEndIdx = content.indexOf('\n', cursorPos);
    const line = content.slice(
      lineStart,
      lineEndIdx === -1 ? content.length : lineEndIdx
    );
    if (/^\s*\[( |x|X)\]\s/.test(line)) return 'checklist';
    if (/^\s*[•\-*]\s/.test(line)) return 'bullet';
    return null;
  }, [content, cursorPos]);

  const updateCursorTracking = () => {
    if (textareaRef.current) {
      setCursorPos(textareaRef.current.selectionStart);
    }
  };

  const wrapSelection = (marker: string, placeholder: string) => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);

    let nextContent: string;
    let nextStart: number;
    let nextEnd: number;

    if (selected.length > 0) {
      if (
        selected.startsWith(marker) &&
        selected.endsWith(marker) &&
        selected.length >= marker.length * 2
      ) {
        const unwrapped = selected.slice(marker.length, -marker.length);
        nextContent =
          content.slice(0, start) + unwrapped + content.slice(end);
        nextStart = start;
        nextEnd = start + unwrapped.length;
      } else {
        const wrapped = `${marker}${selected}${marker}`;
        nextContent = content.slice(0, start) + wrapped + content.slice(end);
        nextStart = start + marker.length;
        nextEnd = end + marker.length;
      }
    } else {
      const inserted = `${marker}${placeholder}${marker}`;
      nextContent = content.slice(0, start) + inserted + content.slice(end);
      nextStart = start + marker.length;
      nextEnd = start + marker.length + placeholder.length;
    }

    setContent(nextContent);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextStart, nextEnd);
      setCursorPos(nextEnd);
    });
  };

  const toggleLinePrefix = (mode: 'bullet' | 'checklist') => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;

    const lineStart = content.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const rawLineEnd = content.indexOf('\n', end);
    const lineEnd = rawLineEnd === -1 ? content.length : rawLineEnd;

    const block = content.slice(lineStart, lineEnd);
    const lines = block.split('\n');

    const isAllMode =
      mode === 'bullet'
        ? lines.every((l) => /^\s*•\s/.test(l))
        : lines.every((l) => /^\s*\[( |x|X)\]\s/.test(l));

    const updatedLines = lines.map((line) => {
      const stripped = line
        .replace(/^\s*\[( |x|X)\]\s*/, '')
        .replace(/^\s*[•\-*]\s*/, '');
      if (isAllMode) {
        return stripped;
      }
      return mode === 'bullet' ? `• ${stripped}` : `[ ] ${stripped}`;
    });

    const replacement = updatedLines.join('\n');
    const nextContent =
      content.slice(0, lineStart) + replacement + content.slice(lineEnd);
    const nextCursor = lineStart + replacement.length;

    setContent(nextContent);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextCursor, nextCursor);
      setCursorPos(nextCursor);
    });
  };

  const handleTextareaKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key !== 'Enter') return;
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart;
    const end = el.selectionEnd;
    if (start !== end) return;

    const lineStart = content.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const currentLine = content.slice(lineStart, start);

    const bulletMatch = currentLine.match(/^(\s*•\s)(.*)$/);
    const checkMatch = currentLine.match(/^(\s*\[(?: |x|X)\]\s)(.*)$/);

    if (bulletMatch || checkMatch) {
      e.preventDefault();
      const prefix = bulletMatch ? bulletMatch[1] : '[ ] ';
      const body = bulletMatch ? bulletMatch[2] : checkMatch![2];

      if (body.trim().length === 0) {
        // Exit list if pressing Enter on an empty list item
        const nextContent =
          content.slice(0, lineStart) + content.slice(start);
        setContent(nextContent);
        requestAnimationFrame(() => {
          el.setSelectionRange(lineStart, lineStart);
          setCursorPos(lineStart);
        });
      } else {
        const insertion = `\n${prefix}`;
        const nextContent =
          content.slice(0, start) + insertion + content.slice(end);
        const nextPos = start + insertion.length;
        setContent(nextContent);
        requestAnimationFrame(() => {
          el.setSelectionRange(nextPos, nextPos);
          setCursorPos(nextPos);
        });
      }
    }
  };

  const handleShare = async () => {
    const shareText = `${title || 'Untitled Note'}\n\n${content}`.trim();
    if (navigator.share) {
      try {
        await navigator.share({
          title: title || 'Smart Note',
          text: shareText,
        });
        return;
      } catch {
        // Fall through to clipboard if cancelled or unsupported in iframe
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      onNotify('Note copied to clipboard');
    } catch {
      onNotify('Ready to copy from editor');
    }
  };

  const categoryStyle = CATEGORY_STYLES[note.category];

  return (
    <div className="min-h-screen w-full max-w-[430px] md:max-w-3xl mx-auto bg-surface-card md:border-x md:border-outline/50 flex flex-col justify-between">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-surface-card/95 backdrop-blur-sm px-page-margin md:px-6 pt-4 pb-3 flex items-center justify-between gap-gutter-sm border-b border-outline/50">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back to notes"
          className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-surface-card text-on-surface border border-outline/70 hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <MaterialIcon name="arrow_back" className="text-[20px]" />
        </button>

        {/* Auto-save Status Badge */}
        <div
          role="status"
          aria-live="polite"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container"
        >
          <MaterialIcon
            name={saveState === 'saving' ? 'sync' : 'check_circle'}
            className="text-[14px]"
          />
          <span className="font-label text-label-sm">
            {saveState === 'saving' ? 'Saving...' : 'Saved'}
          </span>
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onUpdate(note.id, { pinned: !note.pinned, updatedAt: Date.now() })
            }
            aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={note.pinned}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-md transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              note.pinned
                ? 'text-primary bg-primary-container/70 hover:bg-primary-container'
                : 'text-on-surface-muted hover:bg-surface-muted'
            }`}
          >
            <MaterialIcon
              name="push_pin"
              filled={note.pinned}
              className="text-[20px]"
            />
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdate(note.id, {
                favorited: !note.favorited,
                updatedAt: Date.now(),
              })
            }
            aria-label={
              note.favorited ? 'Remove from favorites' : 'Favorite note'
            }
            aria-pressed={note.favorited}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-md hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              note.favorited ? 'text-star' : 'text-on-surface-muted'
            }`}
          >
            <MaterialIcon
              name="star"
              filled={note.favorited}
              className="text-[20px]"
            />
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share note"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-muted hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon name="share" className="text-[20px]" />
          </button>

          {/* More options menu */}
          <div className="relative" ref={moreMenuRef}>
            <button
              type="button"
              onClick={() => setMoreMenuOpen((prev) => !prev)}
              aria-label="More options including Delete"
              aria-expanded={moreMenuOpen}
              aria-haspopup="menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-muted hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <MaterialIcon name="more_vert" className="text-[20px]" />
            </button>

            {moreMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-48 bg-surface-card rounded-md border border-outline shadow-lg py-1.5 z-30"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onDuplicate(note.id);
                  }}
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-on-surface hover:bg-surface-muted transition-colors font-body text-body-md"
                >
                  <MaterialIcon name="content_copy" className="text-[18px] text-on-surface-muted" />
                  <span>Duplicate Note</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onDelete(note.id);
                  }}
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-danger hover:bg-danger-container/50 transition-colors font-body text-body-md"
                >
                  <MaterialIcon name="delete" className="text-[18px]" />
                  <span>Move to Trash</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Editor Area */}
      <main className="flex-1 px-page-margin md:px-8 pt-4 pb-24 flex flex-col gap-gutter-lg bg-surface-card">
        {/* Metadata Row */}
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="relative" ref={categoryMenuRef}>
            <button
              type="button"
              onClick={() => setCategoryMenuOpen((prev) => !prev)}
              aria-label="Select note category"
              aria-expanded={categoryMenuOpen}
              aria-haspopup="listbox"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-opacity duration-150 ease-out hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${categoryStyle.container} ${categoryStyle.text}`}
            >
              <span className="font-label text-label-md">{note.category}</span>
              <MaterialIcon name="expand_more" className="text-[16px]" />
            </button>

            {categoryMenuOpen && (
              <div
                role="listbox"
                aria-label="Choose category"
                className="absolute left-0 mt-1.5 w-44 bg-surface-card rounded-md border border-outline shadow-lg p-1.5 z-30 flex flex-col gap-0.5"
              >
                {NOTE_CATEGORIES.map((cat: NoteCategory) => {
                  const style = CATEGORY_STYLES[cat];
                  const active = note.category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onUpdate(note.id, {
                          category: cat,
                          updatedAt: Date.now(),
                        });
                        setCategoryMenuOpen(false);
                      }}
                      className={`w-full px-3 py-2 rounded-sm flex items-center justify-between text-left transition-colors ${
                        active ? 'bg-surface-muted' : 'hover:bg-surface-muted/60'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${style.container} ${style.text}`}
                      >
                        {cat}
                      </span>
                      {active && (
                        <MaterialIcon
                          name="check"
                          className="text-[16px] text-primary"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
            {formatEditorTimestamp(note.updatedAt)}
          </span>
        </div>

        {/* Note Title Input */}
        <div>
          <label htmlFor="note-title-input" className="sr-only">
            Note title
          </label>
          <input
            ref={titleInputRef}
            id="note-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title..."
            className="w-full bg-transparent border-0 p-0 font-headline text-headline-md text-on-surface placeholder:text-on-surface-muted focus:ring-0 focus:outline-none"
          />
        </div>

        {/* Distraction-Free Body Area */}
        <div className="flex-1 flex flex-col">
          <label htmlFor="note-body-textarea" className="sr-only">
            Note content
          </label>
          <textarea
            ref={textareaRef}
            id="note-body-textarea"
            rows={16}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setCursorPos(e.target.selectionStart);
            }}
            onClick={updateCursorTracking}
            onKeyUp={updateCursorTracking}
            onKeyDown={handleTextareaKeyDown}
            placeholder="Start writing..."
            className="w-full flex-1 bg-transparent border-0 p-0 font-body text-body-lg text-on-surface leading-relaxed placeholder:text-on-surface-muted resize-none focus:ring-0 focus:outline-none"
          />
        </div>
      </main>

      {/* Bottom Minimal Formatting Toolbar */}
      <footer className="sticky bottom-0 z-10 bg-surface-card border-t border-outline/70 px-page-margin md:px-6 py-2.5 flex items-center justify-between">
        <div
          className="flex items-center gap-gutter-sm"
          role="toolbar"
          aria-label="Text formatting"
        >
          <button
            type="button"
            onClick={() => wrapSelection('**', 'bold text')}
            aria-label="Bold"
            title="Bold"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon name="format_bold" className="text-[20px]" />
          </button>

          <button
            type="button"
            onClick={() => wrapSelection('*', 'italic text')}
            aria-label="Italic"
            title="Italic"
            className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface hover:bg-surface-muted transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <MaterialIcon name="format_italic" className="text-[20px]" />
          </button>

          <button
            type="button"
            onClick={() => toggleLinePrefix('bullet')}
            aria-label="Bullet list"
            aria-pressed={activeLineType === 'bullet'}
            title="Bullet list"
            className={`inline-flex items-center justify-center w-10 h-10 rounded-md transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeLineType === 'bullet'
                ? 'text-primary bg-primary-container/70'
                : 'text-on-surface hover:bg-surface-muted'
            }`}
          >
            <MaterialIcon name="format_list_bulleted" className="text-[20px]" />
          </button>

          <button
            type="button"
            onClick={() => toggleLinePrefix('checklist')}
            aria-label="Checklist"
            aria-pressed={activeLineType === 'checklist'}
            title="Checklist"
            className={`inline-flex items-center justify-center w-10 h-10 rounded-md transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeLineType === 'checklist'
                ? 'text-primary bg-primary-container/70'
                : 'text-on-surface hover:bg-surface-muted'
            }`}
          >
            <MaterialIcon name="checklist" className="text-[20px]" />
          </button>
        </div>

        <span className="font-mono text-mono-sm text-on-surface-muted tabular-nums">
          {wordCount} {wordCount === 1 ? 'word' : 'words'}
        </span>
      </footer>
    </div>
  );
};
