"use client";

import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import { EditorContent, useEditor } from "@tiptap/react";
import { useRef, useState, type ChangeEvent } from "react";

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
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor: current }) => onChange(current.getHTML())
  });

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

  function addImage() {
    const url = window.prompt("Image URL");
    if (!url) return;
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return;
      activeEditor.chain().focus().setImage({ src: parsed.toString() }).run();
    } catch {
      return;
    }
  }

  async function uploadImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file || !onImageUpload) return;
    setUploadingImage(true);
    try {
      const src = await onImageUpload(file);
      if (src) activeEditor.chain().focus().setImage({ src, alt: file.name }).run();
    } catch (error) {
      onImageUploadError?.(error);
    } finally {
      setUploadingImage(false);
      event.currentTarget.value = "";
    }
  }

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" role="toolbar" aria-label="Article formatting">
        <button type="button" disabled={!editor.can().chain().focus().toggleBold().run()} onClick={() => editor.chain().focus().toggleBold().run()} aria-label="Bold"><b>B</b></button>
        <button type="button" disabled={!editor.can().chain().focus().toggleItalic().run()} onClick={() => editor.chain().focus().toggleItalic().run()} aria-label="Italic"><i>I</i></button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} aria-label="Heading 2">H2</button>
        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} aria-label="Heading 3">H3</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} aria-label="Bulleted list">• List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} aria-label="Numbered list">1. List</button>
        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} aria-label="Block quote">Quote</button>
        <button type="button" onClick={() => editor.chain().focus().toggleCodeBlock().run()} aria-label="Code block">Code</button>
        <button type="button" onClick={setLink} aria-label="Add link">Link</button>
        <button type="button" onClick={addImage} disabled={disabled} aria-label="Add image URL">Image URL</button>
        {onImageUpload && <>
          <button type="button" onClick={() => imageInput.current?.click()} disabled={disabled || uploadingImage} aria-label="Upload image">{uploadingImage ? "Uploading…" : "Upload image"}</button>
          <input ref={imageInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImage(event)} disabled={disabled || uploadingImage} />
        </>}
        <button type="button" onClick={() => activeEditor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} aria-label="Insert table">Table</button>
      </div>
      <EditorContent editor={editor} className="rich-text-canvas" />
    </div>
  );
}
