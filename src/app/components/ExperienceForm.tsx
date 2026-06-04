import { useFormContext, useFieldArray, useController } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { ResumeData } from "../types";
import { DraggableItem } from "./DraggableItem";
import { QuillEditor } from "./QuillEditor";

const DRAG_TYPE = "experience-entry";

export function ExperienceForm() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "experience" });

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <DraggableItem key={field.id} id={field.id} index={index} type={DRAG_TYPE} onMove={move}>
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between pr-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Entry {index + 1}
              </span>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Job Title" placeholder="Software Engineer" {...register(`experience.${index}.jobTitle`)} />
              <Field label="Company" placeholder="Acme Corp" {...register(`experience.${index}.company`)} />
            </div>
            <Field label="Location" placeholder="Remote / New York, NY" {...register(`experience.${index}.location`)} />
            <div className="grid grid-cols-2 gap-2">
              <Field label="Start Date" placeholder="Jan 2022" {...register(`experience.${index}.startDate`)} />
              <CurrentEndDate index={index} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1">Achievements</label>
              <AchievementsEditor index={index} />
            </div>
          </div>
        </DraggableItem>
      ))}

      <button
        type="button"
        onClick={() =>
          append({
            id: `exp-${Date.now()}`,
            jobTitle: "",
            company: "",
            location: "",
            startDate: "",
            endDate: "",
            current: false,
            achievements: "",
          })
        }
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        <Plus size={13} /> Add Experience
      </button>
    </div>
  );
}

function CurrentEndDate({ index }: { index: number }) {
  const { register, watch, setValue } = useFormContext<ResumeData>();
  const isCurrent = watch(`experience.${index}.current`);

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-muted-foreground">End Date</label>
      {isCurrent ? (
        <div className="px-3 py-2 rounded-md border border-border bg-input-background text-sm text-muted-foreground">
          Present
        </div>
      ) : (
        <input
          {...register(`experience.${index}.endDate`)}
          placeholder="Present"
          className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      )}
      <label className="flex items-center gap-1.5 cursor-pointer mt-0.5">
        <input
          type="checkbox"
          {...register(`experience.${index}.current`)}
          onChange={(e) => {
            setValue(`experience.${index}.current`, e.target.checked);
            if (e.target.checked) setValue(`experience.${index}.endDate`, "");
          }}
          className="rounded border-border w-3.5 h-3.5 accent-primary"
        />
        <span className="text-xs text-muted-foreground">Current position</span>
      </label>
    </div>
  );
}

function AchievementsEditor({ index }: { index: number }) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ name: `experience.${index}.achievements`, control });
  return (
    <QuillEditor
      value={field.value}
      onChange={field.onChange}
      placeholder="• Describe your key achievements..."
      minimal
    />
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
