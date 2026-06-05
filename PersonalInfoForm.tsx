import { useFormContext } from "react-hook-form";
import { ResumeData } from "../types";

export function PersonalInfoForm() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ResumeData>();

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field
          id="pi-name"
          label="Full Name"
          placeholder="Jane Doe"
          required
          error={errors.personalInfo?.name?.message}
          {...register("personalInfo.name", { required: "Name is required" })}
        />
        <Field
          id="pi-title"
          label="Professional Title"
          placeholder="Software Engineer"
          {...register("personalInfo.title")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field
          id="pi-email"
          label="Email"
          placeholder="jane@email.com"
          type="email"
          error={errors.personalInfo?.email?.message}
          {...register("personalInfo.email", {
            pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email address" },
          })}
        />
        <Field
          id="pi-phone"
          label="Phone"
          placeholder="+1 (555) 000-0000"
          type="tel"
          {...register("personalInfo.phone")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field
          id="pi-location"
          label="Location"
          placeholder="San Francisco, CA"
          {...register("personalInfo.location")}
        />
        <Field
          id="pi-linkedin"
          label="LinkedIn"
          placeholder="linkedin.com/in/janedoe"
          {...register("personalInfo.linkedin")}
        />
      </div>

      <Field
        id="pi-website"
        label="Website / Portfolio (optional)"
        placeholder="janedoe.dev or github.com/janedoe"
        {...register("personalInfo.website")}
      />
    </div>
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

function Field({ id, label, error, required, ...props }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="text-xs font-medium text-muted-foreground"
      >
        {label}
        {required && <span className="text-destructive ml-0.5" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
        className={`w-full px-3 py-2 rounded-md border ${
          error ? "border-destructive" : "border-border"
        } bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50`}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
