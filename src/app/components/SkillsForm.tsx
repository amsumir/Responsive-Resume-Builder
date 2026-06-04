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
    if (!trimmed || skills.includes(trimmed)) return;
    onChange([...skills, trimmed]);
    setInput("");
  }

  function removeSkill(skill: string) {
    onChange(skills.filter((s) => s !== skill));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(input);
    } else if (e.key === "Backspace" && !input && skills.length > 0) {
      onChange(skills.slice(0, -1));
    }
  }

  return (
    <div className="space-y-3">
      {/* Tag cloud */}
      <div className="flex flex-wrap gap-1.5 min-h-[36px] p-2 rounded-md border border-border bg-input-background">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium"
          >
            {skill}
            <button
              type="button"
              onClick={() => removeSkill(skill)}
              className="text-primary/60 hover:text-primary transition-colors"
            >
              <X size={10} />
            </button>
          </span>
        ))}
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a skill and press Enter or comma..."
          className="flex-1 px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
        <button
          type="button"
          onClick={() => addSkill(input)}
          className="flex items-center gap-1 px-3 py-2 rounded-md border border-border bg-accent text-sm text-foreground hover:bg-accent/80 transition-colors"
        >
          <Plus size={13} /> Add
        </button>
      </div>
      <p className="text-xs text-muted-foreground">Press Enter or comma to add. Backspace to remove last.</p>
    </div>
  );
}
