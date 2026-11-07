"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, Underline as U, Heading2, Heading3, List, ListOrdered, Quote, Link2, Image as Img, Undo2, Redo2, Minus, Unlink } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { MediaPicker } from "./MediaPicker";

export function RichTextEditor({ value, onChange, placeholder, minHeight = 220 }: { value: string; onChange: (html: string) => void; placeholder?: string; minHeight?: number }) {
  const [picker, setPicker] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      Underline,
      LinkExt.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer" } }),
      ImageExt,
      Placeholder.configure({ placeholder: placeholder || "Start writing…" }),
    ],
    content: value,
    editorProps: { attributes: { class: "prose prose-sm max-w-none px-4 py-3 focus:outline-none", style: `min-height:${minHeight}px` } },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  if (!editor) return <div className="input" style={{ minHeight }} />;
  const btn = (active: boolean, onClick: () => void, label: string, Icon: typeof Bold) => (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={cn("rounded p-1.5 transition", active ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100")}><Icon className="h-4 w-4" /></button>
  );
  return (
    <div className="overflow-hidden rounded-lg border border-ink-200 bg-white focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15">
      <div className="flex flex-wrap gap-0.5 border-b border-ink-100 bg-ink-50 p-1.5">
        {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "Bold", Bold)}
        {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "Italic", Italic)}
        {btn(editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), "Underline", U)}
        <span className="mx-1 w-px bg-ink-200" />
        {btn(editor.isActive("heading", { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), "Heading 2", Heading2)}
        {btn(editor.isActive("heading", { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), "Heading 3", Heading3)}
        {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), "Bullet list", List)}
        {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), "Numbered list", ListOrdered)}
        {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), "Quote", Quote)}
        {btn(false, () => editor.chain().focus().setHorizontalRule().run(), "Divider", Minus)}
        <span className="mx-1 w-px bg-ink-200" />
        {btn(editor.isActive("link"), () => {
          const prev = editor.getAttributes("link").href || "";
          const url = window.prompt("Link URL (https://… or /products/…)", prev);
          if (url === null) return;
          if (!url) editor.chain().focus().unsetLink().run();
          else if (/^(https?:\/\/|\/|mailto:|tel:)/.test(url)) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        }, "Link", Link2)}
        {editor.isActive("link") && btn(false, () => editor.chain().focus().unsetLink().run(), "Remove link", Unlink)}
        {btn(false, () => setPicker(true), "Insert image", Img)}
        <span className="mx-1 w-px bg-ink-200" />
        {btn(false, () => editor.chain().focus().undo().run(), "Undo", Undo2)}
        {btn(false, () => editor.chain().focus().redo().run(), "Redo", Redo2)}
      </div>
      <EditorContent editor={editor} />
      {picker && <MediaPicker kind="image" onClose={() => setPicker(false)} onSelect={(m) => { editor.chain().focus().setImage({ src: m.url, alt: m.alt }).run(); setPicker(false); }} />}
    </div>
  );
}
