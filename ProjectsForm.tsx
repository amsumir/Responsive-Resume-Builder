import { useFormContext, useFieldArray, useController } from "react-hook-form";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { ResumeData } from "../types";
import { DraggableItem } from "./DraggableItem";
import { QuillEditor } from "./QuillEditor";

const DRAG_TYPE = "project-entry";

export function ProjectsForm() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "projects" });

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <DraggableItem key={field.id} id={field.id} index={index} type={DRAG_TYPE} onMove={move}>
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between pr-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Project {index + 1}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => index > 0 && move(index, index - 1)} disabled={index === 0}
                  aria-label={`Move project ${index + 1} up`} className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5">
                  <ChevronUp size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => index < fields.length - 1 && move(index, index + 1)} disabled={index === fields.length - 1}
                  aria-label={`Move project ${index + 1} down`} className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5">
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => remove(index)} aria-label={`Delete project ${index + 1}`}
                  className="text-muted-foreground hover:text-destructive transition-colors p-0.5 ml-1">
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Field id={`proj-${index}-name`} label="Project Name" placeholder="OpenTrace"
                {...register(`projects.${index}.name`)} />
              <Field id={`proj-${index}-tech`} label="Technologies" placeholder="React, Go, PostgreSQL"
                {...register(`projects.${index}.technologies`)} />
            </div>

            <Field id={`proj-${index}-url`} label="URL (optional)" placeholder="github.com/you/project"
              {...register(`projects.${index}.url`)} />

            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1" id={`proj-${index}-desc-label`}>
                Description
                <span className="ml-1.5 font-normal text-muted-foreground/70">(aim for 2–3 bullets)</span>
              </label>
              <ProjectDescEditor index={index} />
            </div>
          </div>
        </DraggableItem>
      ))}

      <button type="button"
        onClick={() => append({ id: `proj-${Date.now()}`, name: "", technologies: "", url: "", description: "" })}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <Plus size={13} aria-hidden="true" /> Add project
      </button>
    </div>
  );
}

function ProjectDescEditor({ index }: { index: number }) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ name: `projects.${index}.description`, control });
  return (
    <QuillEditor value={field.value} onChange={field.onChange}
      placeholder="• Describe what you built and its impact…" minimal maxChars={400} />
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { id: string; label: string; }
function Field({ id, label, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">{label}</label>
      <input id={id} {...props} className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50" />
    </div>
  );
}
