import { useFormContext } from "react-hook-form";
import { ResumeData } from "../types";

// Phone: accepts +1 (555) 000-0000 / 555-000-0000 / +44 7700 900000 etc.
const PHONE_RE = /^[\+]?[\d\s\-\(\)]{7,20}$/;
// LinkedIn: must contain linkedin.com/in/ or be blank
const LINKEDIN_RE = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[\w\-]+\/?$/i;
// URL: basic valid URL or empty
const URL_RE = /^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+([\/\w\-._~:?#[\]@!$&'()*+,;=%]*)?$/i;

export function PersonalInfoForm() {
  const { register, formState: { errors } } = useFormContext<ResumeData>();

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field
          id="pi-name"
          label="Full Name"
          placeholder="Jane Doe"
          required
          error={errors.personalInfo?.name?.message}
          {...register("personalInfo.name", {
            required: "Full name is required",
          })}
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
            validate: (v) =>
              !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter a valid email address",
          })}
        />
        <Field
          id="pi-phone"
          label="Phone"
          placeholder="+1 (555) 000-0000"
          type="tel"
          error={errors.personalInfo?.phone?.message}
          {...register("personalInfo.phone", {
            validate: (v) =>
              !v || PHONE_RE.test(v) || "Enter a valid phone number",
          })}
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
          label="LinkedIn URL"
          placeholder="linkedin.com/in/janedoe"
          error={errors.personalInfo?.linkedin?.message}
          {...register("personalInfo.linkedin", {
            validate: (v) =>
              !v || LINKEDIN_RE.test(v) || "Enter a valid LinkedIn URL (e.g. linkedin.com/in/yourname)",
          })}
        />
      </div>

      <Field
        id="pi-website"
        label="Website / Portfolio (optional)"
        placeholder="janedoe.dev"
        error={errors.personalInfo?.website?.message}
        {...register("personalInfo.website", {
          validate: (v) =>
            !v || URL_RE.test(v) || "Enter a valid URL (e.g. janedoe.dev)",
        })}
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
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="text-destructive ml-0.5" aria-hidden="true">*</span>}
      </label>
      <input
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        {...props}
        className={`w-full px-3 py-2 rounded-md border ${
          error ? "border-destructive ring-1 ring-destructive/30" : "border-border"
        } bg-input-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/50 transition-colors`}
      />
      {error && (
        <p id={`${id}-err`} role="alert" className="text-xs text-destructive flex items-center gap-1">
          <span aria-hidden="true">↑</span> {error}
        </p>
      )}
    </div>
  );
}
