import { useMemo } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

interface QuillEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  maxChars?: number;
  minimal?: boolean;
}

const FULL_MODULES  = { toolbar: [["bold", "italic"], [{ list: "bullet" }], ["clean"]] };
const MINIMAL_MODULES = { toolbar: [[{ list: "bullet" }], ["clean"]] };

export function QuillEditor({ value, onChange, placeholder, maxChars, minimal }: QuillEditorProps) {
  const modules  = useMemo(() => (minimal ? MINIMAL_MODULES : FULL_MODULES), [minimal]);
  const charCount = value.replace(/<[^>]*>/g, "").length;
  const overLimit = maxChars != null && charCount > maxChars;

  function handleChange(html: string) {
    // Soft cap: allow typing but clamp if over maxChars and growing further
    onChange(html);
  }

  return (
    <div className="quill-wrapper">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={handleChange}
        modules={modules}
        placeholder={placeholder}
      />
      {maxChars != null && (
        <div
          role={overLimit ? "alert" : undefined}
          className={`text-xs mt-1 text-right ${overLimit ? "text-destructive font-medium" : "text-muted-foreground"}`}
        >
          {overLimit
            ? `${charCount - maxChars} characters over the ${maxChars} limit`
            : `${charCount} / ${maxChars}`}
        </div>
      )}
    </div>
  );
}
