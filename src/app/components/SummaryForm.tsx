import { useFormContext, useController } from "react-hook-form";
import { ResumeData } from "../types";
import { QuillEditor } from "./QuillEditor";

export function SummaryForm() {
  const { control } = useFormContext<ResumeData>();
  const { field } = useController({ name: "summary", control });

  return (
    <div>
      <QuillEditor
        value={field.value}
        onChange={field.onChange}
        placeholder="Results-driven engineer with 5+ years of experience..."
        maxChars={500}
      />
    </div>
  );
}
