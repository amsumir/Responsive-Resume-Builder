import { useFormContext, useFieldArray, useController } from "react-hook-form";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { ResumeData } from "../types";
import { DraggableItem } from "./DraggableItem";
import { QuillEditor } from "./QuillEditor";
import { MonthYearPicker } from "./MonthYearPicker";

const DRAG_TYPE = "experience-entry";

export function ExperienceForm() {
  const { register, control } = useFormContext<ResumeData>();
  const { fields, append, remove, move } = useFieldArray({ control, name: "experience" });

  return (
    <div className="space-y-3">
      {fields.map((field, index) => (
        <DraggableItem key={field.id} id={field.id} index={index} type={DRAG_TYPE} onMove={move}>
          <div className="p-3 space-y-3">
            {/* Entry header row */}
            <div className="flex items-center justify-between pr-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Position {index + 1}
              </span>
              <div className="flex items-center gap-1">
                {/* Keyboard reorder: up / down */}
                <button
                  type="button"
                  onClick={() => index > 0 && move(index, index - 1)}
                  disabled={index === 0}
                  aria-label={`Move position ${index + 1} up`}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5"
                >
                  <ChevronUp size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => index < fields.length - 1 && move(index, index + 1)}
                  disabled={index === fields.length - 1}
                  aria-label={`Move position ${index + 1} down`}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-25 transition-colors p-0.5"
                >
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Delete position ${index + 1}`}
                  className="text-muted-foreground hover:text-destructive transition-colors p-0.5 ml-1"
                >
                  <Trash2 size={13} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Field
                id={`exp-${index}-title`}
                label="Job Title"
                placeholder="Software Engineer"
                {...register(`experience.${index}.jobTitle`)}
              />
              <Field
                id={`exp-${index}-company`}
                label="Company"
                placeholder="Acme Corp"
                {...register(`experience.${index}.company`)}
              />
            </div>

            <Field
              id={`exp-${index}-location`}
              label="Location"
              placeholder="Remote / New York, NY"
              {...register(`experience.${index}.location`)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <StartDatePicker index={index} />
              <EndDateSection index={index} />
            </div>

            <div>
              <label
                className="text-xs font-medium text-muted-foreground block mb-1"
                id={`exp-${index}-ach-label`}
              >
                Achievements
                <span className="ml-1.5 font-normal text-muted-foreground/70">(aim for 3–5 bullets)</span>
              </label>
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
        <Plus size={13} aria-hidden="true" /> Add position
      </button>
    </div>
  );
}

function StartDatePicker({ index }: { index: number }) {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ name: `experience.${index}.startDate`, control });
  return <MonthYearPicker id={`exp-${index}-start`} label="Start Date" value={field.value} onChange={field.onChange} />;
}

function EndDateSection({ index }: { index: number }) {
  const { control, watch, setValue } = useFormContext<ResumeData>();
  const { field } = useController({ name: `experience.${index}.endDate`, control });
  const isCurrent = watch(`experience.${index}.current`);

  return (
    <div className="flex flex-col gap-1">
      {isCurrent ? (
        <>
          <label className="text-xs font-medium text-muted-foreground">End Date</label>
          <div className="px-3 py-2 rounded-md border border-border bg-input-background text-sm text-muted-foreground">
            Present
          </div>
        </>
      ) : (
        <MonthYearPicker
          id={`exp-${index}-end`}
          label="End Date"
          value={field.value}
          onChange={field.onChange}
        />
      )}
      <label className="flex items-center gap-1.5 cursor-pointer mt-1">
        <input
          type="checkbox"
          id={`exp-${index}-current`}
          checked={isCurrent}
          onChange={(e) => {
            setValue(`experience.${index}.current`, e.target.checked);
            if (e.target.checked) setValue(`experience.${index}.endDate`, "");
          }}
          className="rounded border-border w-3.5 h-3.5 accent-primary"
        />
        <span className="text-xs text-muted-foreground">I currently work here</span>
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
      placeholder="• Describe your key achievements and impact…"
      minimal
      maxChars={600}
    />
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
}
function Field({ id, label, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">{label}</label>
      <input
        id={id}
        {...props}
        className="w-full px-3 py-2 rounded-md border border-border bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50"
      />
    </div>
  );
}
