import { useFormContext } from "react-hook-form";
import { ResumeData } from "../types";

export function PersonalInfoForm() {
  const { register } = useFormContext<ResumeData>();
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Full Name" placeholder="Jane Doe" {...register("personalInfo.name")} />
        <Field label="Professional Title" placeholder="Software Engineer" {...register("personalInfo.title")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Email" placeholder="jane@email.com" type="email" {...register("personalInfo.email")} />
        <Field label="Phone" placeholder="+1 (555) 000-0000" {...register("personalInfo.phone")} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Location" placeholder="San Francisco, CA" {...register("personalInfo.location")} />
        <Field label="LinkedIn URL" placeholder="linkedin.com/in/janedoe" {...register("personalInfo.linkedin")} />
      </div>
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
