"use client";

import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import Underline from "@tiptap/extension-underline";
import { Mark } from "@tiptap/core";
import { TextStyle } from "@tiptap/extension-text-style";
import { FontFamily } from "@tiptap/extension-font-family";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { EditorContent, useEditor } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";

const FontSize = Mark.create({
  name: "fontSize",
  addOptions() {
    return { HTMLAttributes: {} };
  },
  addAttributes() {
    return {
      size: {
        default: null,
        parseHTML: (element) => element.style.fontSize || null,
        renderHTML: (attributes) => attributes.size
          ? { style: `font-size: ${attributes.size}` }
          : {}
      }
    };
  },
  parseHTML() {
    return [{ style: "font-size" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["span", HTMLAttributes, 0];
  }
});

export function RichTextEditor({
  value,
  onChange,
  onImageUpload,
  onImageUploadError,
  disabled,
  placeholder
}: {
  value: string;
  onChange: (value: string) => void;
  onImageUpload?: (file: File) => Promise<string | null>;
  onImageUploadError?: (error: unknown) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const imageInput = useRef<HTMLInputElement>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const extensions = useMemo(() => [
    StarterKit,
    Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noreferrer", target: "_blank" } }),
    Placeholder.configure({ placeholder: placeholder || "Start writing your document…" }),
    Image.configure({ allowBase64: false, HTMLAttributes: { loading: "lazy" } }),
    Underline,
    TaskList,
    TaskItem.configure({ nested: true }),
    TextAlign.configure({ types: ["heading", "paragraph"] }),
    TextStyle,
    FontFamily,
    FontSize,
    Color,
    Highlight.configure({ multicolor: true }),
    Table.configure({ resizable: false }),
    TableRow,
    TableHeader,
    TableCell
  ], [placeholder]);

  const editor = useEditor({
    immediatelyRender: false,
    extensions,
    content: value,
    editable: !disabled,
    onUpdate: ({ editor: current }) => onChange(current.getHTML())
  });

  useEffect(() => {
    if (!editor || editor.getHTML() === value) return;
    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) {
    return <div className="rich-text-loading">Opening the writing surface…</div>;
  }

  const activeEditor = editor;

  function setLink() {
    const previous = activeEditor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", previous || "https://");
    if (url === null) return;
    if (!url.trim()) {
      activeEditor.chain().focus().unsetLink().run();
      return;
    }
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;
      activeEditor.chain().focus().extendMarkRange("link").setLink({ href: parsed.toString() }).run();
    } catch {
      return;
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || !onImageUpload) return;
    setUploadingImage(true);
    try {
      const src = await onImageUpload(file);
      if (src) activeEditor.chain().focus().setImage({ src, alt: file.name }).run();
    } catch (error) {
      onImageUploadError?.(error);
    } finally {
      setUploadingImage(false);
      input.value = "";
    }
  }

  const currentBlock = activeEditor.isActive("heading", { level: 1 })
    ? "h1"
    : activeEditor.isActive("heading", { level: 2 })
      ? "h2"
      : activeEditor.isActive("heading", { level: 3 })
        ? "h3"
        : activeEditor.isActive("heading", { level: 4 })
          ? "h4"
          : "p";

  function applyBlock(val: string) {
    if (val === "p") activeEditor.chain().focus().setParagraph().run();
    else activeEditor.chain().focus().toggleHeading({ level: Number(val.slice(1)) as 1 | 2 | 3 | 4 }).run();
  }

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" role="toolbar" aria-label="Document formatting">
        <select aria-label="Block type" value={currentBlock} onChange={(e) => applyBlock(e.target.value)}>
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
        </select>

        <span className="toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className={activeEditor.isActive("bold") ? "is-active" : undefined}
          disabled={!activeEditor.can().chain().focus().toggleBold().run()}
          onClick={() => activeEditor.chain().focus().toggleBold().run()}
          aria-label="Bold"
          title="Bold (Cmd/Ctrl+B)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h8a4 4 0 0 1 0 8H6z" /><path d="M6 12h9a4 4 0 0 1 0 8H6z" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("italic") ? "is-active" : undefined}
          disabled={!activeEditor.can().chain().focus().toggleItalic().run()}
          onClick={() => activeEditor.chain().focus().toggleItalic().run()}
          aria-label="Italic"
          title="Italic (Cmd/Ctrl+I)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="19" y1="4" x2="10" y2="4" /><line x1="14" y1="20" x2="5" y2="20" /><line x1="15" y1="4" x2="9" y2="20" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("underline") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleUnderline().run()}
          aria-label="Underline"
          title="Underline (Cmd/Ctrl+U)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v6a6 6 0 0 0 12 0V4" /><line x1="4" y1="20" x2="20" y2="20" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("strike") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleStrike().run()}
          aria-label="Strikethrough"
          title="Strikethrough"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 4H9a3 3 0 0 0-1 5.83" /><path d="M14 12a4 4 0 0 1 0 8H6" /><line x1="4" y1="12" x2="20" y2="12" /></svg>
        </button>

        <span className="toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className={activeEditor.isActive("bulletList") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleBulletList().run()}
          aria-label="Bulleted list"
          title="Bulleted list"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="9" y1="6" x2="20" y2="6" /><line x1="9" y1="12" x2="20" y2="12" /><line x1="9" y1="18" x2="20" y2="18" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("orderedList") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleOrderedList().run()}
          aria-label="Numbered list"
          title="Numbered list"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="10" y1="6" x2="21" y2="6" /><line x1="10" y1="12" x2="21" y2="12" /><line x1="10" y1="18" x2="21" y2="18" /><path d="M4 6h1v4" /><path d="M4 10h2" /><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("taskList") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleTaskList().run()}
          aria-label="Task list"
          title="Task list"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="6" height="6" rx="1" /><path d="m4.5 8 1 1 2-2" /><line x1="12" y1="8" x2="21" y2="8" /><rect x="3" y="13" width="6" height="6" rx="1" /><line x1="12" y1="16" x2="21" y2="16" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("blockquote") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleBlockquote().run()}
          aria-label="Block quote"
          title="Block quote"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h4v5a4 4 0 0 1-4 4" /><path d="M15 7h4v5a4 4 0 0 1-4 4" /></svg>
        </button>

        <span className="toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className={activeEditor.isActive("code") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleCode().run()}
          aria-label="Inline code"
          title="Inline code"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="8 7 3 12 8 17" /><polyline points="16 7 21 12 16 17" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("codeBlock") ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().toggleCodeBlock().run()}
          aria-label="Code block"
          title="Code block"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><polyline points="9 9 6 12 9 15" /><polyline points="15 9 18 12 15 15" /></svg>
        </button>
        <button
          type="button"
          onClick={() => activeEditor.chain().focus().setHorizontalRule().run()}
          aria-label="Horizontal divider"
          title="Horizontal divider"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="12" x2="20" y2="12" /></svg>
        </button>

        <span className="toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          className={activeEditor.isActive({ textAlign: "left" }) ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().setTextAlign("left").run()}
          aria-label="Align left"
          title="Align left"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="14" y2="12" /><line x1="4" y1="18" x2="18" y2="18" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive({ textAlign: "center" }) ? "is-active" : undefined}
          onClick={() => activeEditor.chain().focus().setTextAlign("center").run()}
          aria-label="Align center"
          title="Align center"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="5" y1="18" x2="19" y2="18" /></svg>
        </button>
        <button
          type="button"
          className={activeEditor.isActive("link") ? "is-active" : undefined}
          onClick={setLink}
          aria-label="Insert link"
          title="Insert link"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11 4.93" /><path d="M14 11a5 5 0 0 0-7.07 0L4.1 13.83a5 5 0 0 0 7.07 7.07L13 19.07" /></svg>
        </button>
        {onImageUpload && (
          <>
            <button
              type="button"
              onClick={() => imageInput.current?.click()}
              disabled={disabled || uploadingImage}
              aria-label="Upload image"
              title={uploadingImage ? "Uploading image…" : "Upload image"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9.5" r="1.5" /><path d="m21 15-5-5L5 20" /></svg>
            </button>
            <input ref={imageInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImage(event)} disabled={disabled || uploadingImage} />
          </>
        )}
        <button
          type="button"
          onClick={() => activeEditor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
          aria-label="Insert table"
          title="Insert 3×3 table"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="9" y1="4" x2="9" y2="20" /></svg>
        </button>

        <span className="toolbar-sep" aria-hidden="true" />

        <button
          type="button"
          onClick={() => activeEditor.chain().focus().undo().run()}
          disabled={!activeEditor.can().undo()}
          aria-label="Undo"
          title="Undo (Cmd/Ctrl+Z)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 14 4 9 9 4" /><path d="M20 20v-7a4 4 0 0 0-4-4H4" /></svg>
        </button>
        <button
          type="button"
          onClick={() => activeEditor.chain().focus().redo().run()}
          disabled={!activeEditor.can().redo()}
          aria-label="Redo"
          title="Redo (Cmd/Ctrl+Shift+Z)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="15 14 20 9 15 4" /><path d="M4 20v-7a4 4 0 0 1 4-4h12" /></svg>
        </button>
      </div>
      <EditorContent editor={editor} className="rich-text-canvas" />
    </div>
  );
}
