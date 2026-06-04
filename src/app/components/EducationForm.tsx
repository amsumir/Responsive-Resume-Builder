import { useFormContext, useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { ResumeData } from "../types";
import { DraggableItem } from "./DraggableItem";

const DRAG_TYPE = "education-entry";

export function EducationForm() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "education" });

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <DraggableItem key={field.id} id={field.id} index={index} type={DRAG_TYPE} onMove={move}>
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between pr-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Entry {index + 1}</span>
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(index)} className="text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 size={13} />
                </button>
              )}
            </div>
            <Field label="Degree" placeholder="Bachelor of Science in Computer Science" {...register(`education.${index}.degree`)} />
            <Field label="Institution" placeholder="MIT" {...register(`education.${index}.institution`)} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Location" placeholder="Cambridge, MA" {...register(`education.${index}.location`)} />
              <Field label="Graduation Date" placeholder="May 2022" {...register(`education.${index}.graduationDate`)} />
            </div>
            <Field label="GPA (optional)" placeholder="3.9 / 4.0" {...register(`education.${index}.gpa`)} />
          </div>
        </DraggableItem>
      ))}
      <button
        type="button"
        onClick={() => append({ id: `edu-${Date.now()}`, degree: "", institution: "", location: "", graduationDate: "", gpa: "" })}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <Plus size={13} /> Add Education
      </button>
    </div>
  );
}

function Field({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input
        {...props}
        className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
      />
    </div>
  );
}
