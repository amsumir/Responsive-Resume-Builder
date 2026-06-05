import { useFormContext, useFieldArray, useController } from "react-hook-form";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { ResumeData } from "../types";
import { DraggableItem } from "./DraggableItem";
import { MonthYearPicker } from "./MonthYearPicker";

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
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Degree {index + 1}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => index > 0 && move(index, index - 1)} disabled={index === 0}
                  aria-label={`Move degree ${index + 1} up`} className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5">
                  <ChevronUp size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => index < fields.length - 1 && move(index, index + 1)} disabled={index === fields.length - 1}
                  aria-label={`Move degree ${index + 1} down`} className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5">
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => remove(index)} aria-label={`Delete degree ${index + 1}`}
                  className="text-muted-foreground hover:text-destructive transition-colors p-0.5 ml-1">
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            </div>

            <Field id={`edu-${index}-degree`} label="Degree" placeholder="Bachelor of Science in Computer Science"
              {...register(`education.${index}.degree`)} />
            <Field id={`edu-${index}-institution`} label="Institution" placeholder="MIT"
              {...register(`education.${index}.institution`)} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Field id={`edu-${index}-location`} label="Location" placeholder="Cambridge, MA"
                {...register(`education.${index}.location`)} />
              <GraduationDatePicker index={index} />
            </div>

            <Field id={`edu-${index}-gpa`} label="GPA (optional)" placeholder="3.9 / 4.0"
              {...register(`education.${index}.gpa`)} />
          </div>
        </DraggableItem>
      ))}

      <button type="button"
        onClick={() => append({ id: `edu-${Date.now()}`, degree: "", institution: "", location: "", graduationDate: "", gpa: "" })}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
        <Plus size={13} aria-hidden="true" /> Add education
      </button>
    </div>
  );
}

function GraduationDatePicker({ index }: { index: number }) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ name: `education.${index}.graduationDate`, control });
  return <MonthYearPicker id={`edu-${index}-grad`} label="Graduation Date" value={field.value} onChange={field.onChange} />;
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
