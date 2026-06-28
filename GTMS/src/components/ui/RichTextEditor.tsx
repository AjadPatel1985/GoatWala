import { useMemo } from "react";
import ReactQuill from "react-quill";

import "react-quill/dist/quill.snow.css";

export interface RichTextEditorProps {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Minimum height of the editing area (px). */
  minEditorHeight?: number;
  className?: string;
}

export function RichTextEditor({
  id,
  value,
  onChange,
  placeholder = "",
  disabled = false,
  minEditorHeight = 200,
  className = "",
}: RichTextEditorProps) {
  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        [{ indent: "-1" }, { indent: "+1" }],
        ["blockquote", "code-block"],
        ["link"],
        ["clean"],
      ],
    }),
    [],
  );

  const formats = useMemo(
    () => [
      "header",
      "bold",
      "italic",
      "underline",
      "strike",
      "list",
      "bullet",
      "indent",
      "blockquote",
      "code-block",
      "link",
    ],
    [],
  );

  const minPx = `${Math.max(120, minEditorHeight)}px`;

  return (
    <div
      id={id}
      className={`rich-text-editor rounded-lg border border-border bg-rectangle [&_.ql-toolbar]:rounded-t-lg [&_.ql-toolbar]:border-border [&_.ql-toolbar]:bg-slate-50 [&_.ql-container]:rounded-b-lg [&_.ql-container]:border-border [&_.ql-editor]:min-h-[var(--rte-min)] [&_.ql-editor]:text-base [&_.ql-editor]:text-primary ${className}`}
      style={{ ["--rte-min" as string]: minPx } as React.CSSProperties}
    >
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        readOnly={disabled}
        className="[&_.ql-container]:font-sans"
      />
    </div>
  );
}
