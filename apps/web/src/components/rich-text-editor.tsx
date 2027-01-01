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
import { useEffect, useRef, useState, type ChangeEvent } from "react";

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
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: "noreferrer", target: "_blank" } }),
      Placeholder.configure({ placeholder: placeholder || "Start with what you know." }),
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
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor: current }) => onChange(current.getHTML())
  });

  useEffect(() => {
    if (!editor || editor.getHTML() === value) return;
    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) return <div className="rich-text-loading">Opening the writing surface…</div>;
  const activeEditor: NonNullable<typeof editor> = editor;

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

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" role="toolbar" aria-label="Article formatting">
        <button type="button" onClick={() => editor.chain().focus().setParagraph().run()} aria-label="Paragraph">P</button>
        {[1, 2, 3, 4].map((level) => (
          <button key={level} type="button" onClick={() => editor.chain().focus().toggleHeading({ level: level as 1 | 2 | 3 | 4 }).run()} aria-label={`Heading ${level}`}>H{level}</button>
        ))}
        <span className="toolbar-sep" aria-hidden="true" />
        <select aria-label="Font family" defaultValue="" onChange={(event) => {
          if (!event.target.value) return;
          activeEditor.chain().focus().setMark("textStyle", { fontFamily: event.target.value }).run();
        }}>
          <option value="">Font</option>
          <option value="Georgia, serif">Serif</option>
          <option value="Inter, sans-serif">Sans</option>
          <option value="IBM Plex Mono, monospace">Mono</option>
        </select>
        <select aria-label="Font size" defaultValue="" onChange={(event) => {
          if (!event.target.value) {
            activeEditor.chain().focus().unsetMark("fontSize").run();
            return;
          }
          activeEditor.chain().focus().setMark("fontSize", { size: event.target.value }).run();
        }}>
          <option value="">Size</option>
          <option value="14px">14</option>
          <option value="16px">16</option>
          <option value="18px">18</option>
          <option value="20px">20</option>
          <option value="24px">24</option>
          <option value="32px">32</option>
        </select>
        <button type="button" disabled={!editor.can().chain().focus().toggleBold().run()} onClick={() => editor.chain().focus().toggleBold().run()} aria-label="Bold"><b>B</b></button>
        <button type="button" disabled={!editor.can().chain().focus().toggleItalic().run()} onClick={() => editor.chain().focus().toggleItalic().run()} aria-label="Italic"><i>I</i></button>
        <button type="button" onClick={() => editor.chain().focus().toggleUnderline().run()} aria-label="Underline"><u>U</u></button>
        <button type="button" onClick={() => editor.chain().focus().toggleStrike().run()} aria-label="Strikethrough"><s>S</s></button>
        <label className="rich-text-color-control" aria-label="Text color">
          <input type="color" defaultValue="#263e52" onChange={(event) => activeEditor.chain().focus().setMark("textStyle", { color: event.target.value }).run()} />
        </label>
        <label className="rich-text-color-control" aria-label="Highlight">
          <input type="color" defaultValue="#f4d9a8" onChange={(event) => activeEditor.chain().focus().setMark("highlight", { color: event.target.value }).run()} />
        </label>
        <button type="button" onClick={() => editor.chain().focus().toggleCode().run()} aria-label="Inline code" title="Inline code"><code>`c`</code></button>
        <span className="toolbar-sep" aria-hidden="true" />
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} aria-label="Bulleted list" title="Bulleted list">• List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} aria-label="Numbered list" title="Numbered list">1. List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleTaskList().run()} aria-label="Task list" title="Task list">☑ Tasks</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} aria-label="Block quote" title="Block quote">Quote</button>
        <button type="button" onClick={() => editor.chain().focus().toggleCodeBlock().run()} aria-label="Code block" title="Code block">{"</>"}</button>
        <button type="button" onClick={() => editor.chain().focus().setHorizontalRule().run()} aria-label="Horizontal divider">Divider</button>
        <span className="toolbar-sep" aria-hidden="true" />
        <button type="button" onClick={() => editor.chain().focus().setTextAlign("left").run()} aria-label="Align left">Left</button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign("center").run()} aria-label="Align center">Center</button>
        <button type="button" onClick={() => editor.chain().focus().setTextAlign("right").run()} aria-label="Align right">Right</button>
        <button type="button" onClick={setLink} aria-label="Add link">Link</button>
        {onImageUpload && <>
          <button type="button" onClick={() => imageInput.current?.click()} disabled={disabled || uploadingImage} aria-label="Upload image">{uploadingImage ? "Uploading…" : "Upload image"}</button>
          <input ref={imageInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImage(event)} disabled={disabled || uploadingImage} />
        </>}
        <button type="button" onClick={() => activeEditor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} aria-label="Insert table">Table</button>
        <span className="toolbar-sep" aria-hidden="true" />
        <button type="button" onClick={() => activeEditor.chain().focus().undo().run()} disabled={!activeEditor.can().undo()} aria-label="Undo">Undo</button>
        <button type="button" onClick={() => activeEditor.chain().focus().redo().run()} disabled={!activeEditor.can().redo()} aria-label="Redo">Redo</button>
      </div>
      <EditorContent editor={editor} className="rich-text-canvas" />
    </div>
  );
}
