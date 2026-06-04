import { useMemo } from "react";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

interface QuillEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  maxChars?: number;
  minimal?: boolean; // bullets-only toolbar
}

const FULL_MODULES = {
  toolbar: [["bold", "italic"], [{ list: "bullet" }], ["clean"]],
};

const MINIMAL_MODULES = {
  toolbar: [[{ list: "bullet" }], ["clean"]],
};

export function QuillEditor({ value, onChange, placeholder, maxChars, minimal }: QuillEditorProps) {
  const modules = useMemo(() => (minimal ? MINIMAL_MODULES : FULL_MODULES), [minimal]);
  const charCount = value.replace(/<[^>]*>/g, "").length;

  return (
    <div className="quill-wrapper">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        placeholder={placeholder}
      />
      {maxChars && (
        <div className={`text-xs mt-1 text-right ${charCount > maxChars ? "text-destructive" : "text-muted-foreground"}`}>
          {charCount} / {maxChars}
        </div>
      )}
    </div>
  );
}
