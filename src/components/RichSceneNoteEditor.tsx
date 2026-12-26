import React, { useEffect, useRef } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import { UnderlineMark } from '../editor/extensions/screenplayNodes';
import { useScriptStore } from '../store/useScriptStore';
import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  ImageInsertIcon,
  ListBulletIcon,
  ListOrderedIcon,
  RedoIcon,
  UndoIcon,
} from './Icons';

interface RichSceneNoteEditorProps {
  sceneId: string;
  sceneLabel: string;
  html: string;
  onChangeHtml: (nextHtml: string) => void;
  focusSignal?: number;
}

export const RichSceneNoteEditor: React.FC<RichSceneNoteEditorProps> = ({
  sceneId,
  sceneLabel,
  html,
  onChangeHtml,
  focusSignal = 0,
}) => {
  const spellcheck = useScriptStore((s) => s.spellcheck);
  const lastSceneIdRef = useRef<string>(sceneId);
  const lastHtmlRef = useRef<string>(html);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const noteEditor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
      }),
      UnderlineMark,
      TextAlign.configure({
        types: ['paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
      }),
      Image.configure({
        allowBase64: true,
        inline: false,
      }),
    ],
    content: html || '',
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': `Rich-text scene notes for ${sceneLabel}`,
        spellcheck: spellcheck ? 'true' : 'false',
        autocorrect: spellcheck ? 'on' : 'off',
      },
      handleKeyDown: (_view, event) => {
        const mod = event.ctrlKey || event.metaKey;
        if (!mod || !event.shiftKey) return false;
        const key = event.key.toLowerCase();
        if (key === 'l') {
          event.preventDefault();
          noteEditor?.chain().focus().setTextAlign('left').run();
          return true;
        }
        if (key === 'e') {
          event.preventDefault();
          noteEditor?.chain().focus().setTextAlign('center').run();
          return true;
        }
        if (key === 'r') {
          event.preventDefault();
          noteEditor?.chain().focus().setTextAlign('right').run();
          return true;
        }
        if (key === 'j') {
          event.preventDefault();
          noteEditor?.chain().focus().setTextAlign('justify').run();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      const next = editor.getHTML();
      lastHtmlRef.current = next;
      onChangeHtml(next);
    },
  });

  // Sync content when switching to a different scene or loading external sidecar metadata
  useEffect(() => {
    if (!noteEditor || noteEditor.isDestroyed) return;
    if (lastSceneIdRef.current !== sceneId || html !== lastHtmlRef.current) {
      lastSceneIdRef.current = sceneId;
      lastHtmlRef.current = html;
      noteEditor.commands.setContent(html || '', false);
    }
  }, [noteEditor, sceneId, html]);

  // Sync spellcheck setting cleanly
  useEffect(() => {
    if (!noteEditor || noteEditor.isDestroyed) return;
    const dom = noteEditor.view.dom as HTMLElement;
    dom.setAttribute('spellcheck', spellcheck ? 'true' : 'false');
    dom.setAttribute('autocorrect', spellcheck ? 'on' : 'off');
  }, [noteEditor, spellcheck]);

  // Focus when requested by Ribbon ScriptNote or Ctrl+Shift+N
  useEffect(() => {
    if (focusSignal > 0 && noteEditor && !noteEditor.isDestroyed) {
      window.setTimeout(() => noteEditor.commands.focus('end'), 30);
    }
  }, [focusSignal, noteEditor]);

  const handleImagePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !noteEditor) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (dataUrl) {
        noteEditor.chain().focus().setImage({ src: dataUrl, alt: file.name }).run();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!noteEditor) return null;

  return (
    <div className="rich-note-shell">
      <div className="rich-note-toolbar" role="toolbar" aria-label="Scene note formatting">
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('bold') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleBold().run()}
          title="Bold (Ctrl+B)"
          aria-label="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('italic') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleItalic().run()}
          title="Italic (Ctrl+I)"
          aria-label="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('underline') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleUnderline().run()}
          title="Underline (Ctrl+U)"
          aria-label="Underline"
        >
          <u>U</u>
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('strike') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleStrike().run()}
          title="Strikethrough (Ctrl+Shift+X)"
          aria-label="Strikethrough"
        >
          <s>S</s>
        </button>

        <span className="rich-note-sep" aria-hidden="true" />

        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('orderedList') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleOrderedList().run()}
          title="Numbered List (Ctrl+Shift+7)"
          aria-label="Numbered List"
        >
          <ListOrderedIcon />
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive('bulletList') ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().toggleBulletList().run()}
          title="Bullet List (Ctrl+Shift+8)"
          aria-label="Bullet List"
        >
          <ListBulletIcon />
        </button>

        <span className="rich-note-sep" aria-hidden="true" />

        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive({ textAlign: 'left' }) ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().setTextAlign('left').run()}
          title="Align Left (Ctrl+Shift+L)"
          aria-label="Align Left"
        >
          <AlignLeftIcon />
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive({ textAlign: 'center' }) ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().setTextAlign('center').run()}
          title="Align Center (Ctrl+Shift+E)"
          aria-label="Align Center"
        >
          <AlignCenterIcon />
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive({ textAlign: 'right' }) ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().setTextAlign('right').run()}
          title="Align Right (Ctrl+Shift+R)"
          aria-label="Align Right"
        >
          <AlignRightIcon />
        </button>
        <button
          type="button"
          className={`rich-note-btn ${noteEditor.isActive({ textAlign: 'justify' }) ? 'rich-note-btn-active' : ''}`}
          onClick={() => noteEditor.chain().focus().setTextAlign('justify').run()}
          title="Justify (Ctrl+Shift+J)"
          aria-label="Justify"
        >
          <AlignJustifyIcon />
        </button>

        <span className="rich-note-sep" aria-hidden="true" />

        <button
          type="button"
          className="rich-note-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Insert Reference Image"
          aria-label="Insert Reference Image into Note"
        >
          <ImageInsertIcon size={13} />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImagePicked}
        />

        <span className="rich-note-sep" aria-hidden="true" />

        <button
          type="button"
          className="rich-note-btn"
          disabled={!noteEditor.can().undo()}
          onClick={() => noteEditor.chain().focus().undo().run()}
          title="Undo Note Edit (Ctrl+Z)"
          aria-label="Undo Note Edit"
        >
          <UndoIcon size={13} />
        </button>
        <button
          type="button"
          className="rich-note-btn"
          disabled={!noteEditor.can().redo()}
          onClick={() => noteEditor.chain().focus().redo().run()}
          title="Redo Note Edit (Ctrl+Y)"
          aria-label="Redo Note Edit"
        >
          <RedoIcon size={13} />
        </button>
      </div>

      <div className="rich-note-editor">
        <EditorContent editor={noteEditor} />
      </div>
    </div>
  );
};
