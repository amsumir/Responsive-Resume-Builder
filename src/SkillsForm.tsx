import { useState, KeyboardEvent } from "react";
import { X, Plus } from "lucide-react";

interface SkillsFormProps {
  skills: string[];
  onChange: (skills: string[]) => void;
}

export function SkillsForm({ skills, onChange }: SkillsFormProps) {
  const [input, setInput] = useState("");

  function addSkill(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    // Case-insensitive dedup
    if (skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setInput("");
      return;
    }
    onChange([...skills, trimmed]);
    setInput("");
  }

  // Split on comma — handles paste like "React, TypeScript, Node.js"
  function addMany(raw: string) {
    const parts = raw.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 1) {
      const existing = new Set(skills.map((s) => s.toLowerCase()));
      const newOnes = parts.filter((p) => !existing.has(p.toLowerCase()));
      if (newOnes.length) onChange([...skills, ...newOnes]);
      setInput("");
    } else {
      addSkill(raw);
    }
  }

  function removeSkill(skill: string) {
    onChange(skills.filter((s) => s !== skill));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addMany(input);
    } else if (e.key === "Backspace" && !input && skills.length > 0) {
      onChange(skills.slice(0, -1));
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    if (text.includes(",")) {
      e.preventDefault();
      addMany(text);
    }
  }

  return (
    <div className="space-y-3">
      <div
        className="flex flex-wrap gap-1.5 min-h-[36px] p-2 rounded-md border border-border bg-input-background"
        aria-label="Added skills"
      >
        {skills.length === 0 && (
          <span className="text-xs text-muted-foreground self-center px-1">
            No skills added yet
          </span>
        )}
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              aria-label={`Remove ${skill}`}
              className="text-primary/60 hover:text-primary transition-colors"
            >
              <X size={10} aria-hidden="true" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          id="skills-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Type a skill, then press Enter or comma…"
          aria-label="Add a skill"
          className="flex-1 px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
        <button
          type="button"
          onClick={() => addMany(input)}
          aria-label="Add skill"
          className="flex items-center gap-1 px-3 py-2 rounded-md border border-border bg-accent text-sm text-foreground hover:bg-accent/80 transition-colors"
        >
          <Plus size={13} aria-hidden="true" /> Add
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Press Enter or comma to add. Paste a comma-separated list to add multiple. Backspace removes the last skill.
      </p>
    </div>
  );
}
