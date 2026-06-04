import { useRef, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { parseResumeFile } from "../utils/parseResume";
import { ResumeData } from "../types";

interface UploadResumeProps {
  onParsed: (data: Partial<ResumeData>) => void;
}

export function UploadResume({ onParsed }: UploadResumeProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File) {
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !["pdf", "docx"].includes(ext)) {
      setError("Only PDF or DOCX files are supported.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const parsed = await parseResumeFile(file);
      onParsed(parsed);
    } catch (e) {
      setError("Failed to parse file. Please try a different file.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={handleChange}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={loading}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50"
        title="Upload PDF or DOCX to auto-populate fields"
      >
        {loading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
        {loading ? "Parsing…" : "Upload Resume"}
      </button>
      {error && <p className="text-xs text-destructive mt-1 max-w-[200px]">{error}</p>}
    </div>
  );
}
