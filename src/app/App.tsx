import { useEffect, useState, useCallback, useRef } from "react";
import { useForm, FormProvider, useWatch } from "react-hook-form";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Download, RotateCcw, FileText, Upload as UploadIcon,
  GripVertical, Eye, PenLine, ChevronDown, ChevronUp,
} from "lucide-react";

import { ResumeData, SectionKey, DEFAULT_SECTION_ORDER } from "./types";
import { loadFromStorage, saveToStorage, clearStorage, DEMO_DATA } from "./utils/storage";
import { PersonalInfoForm } from "./components/PersonalInfoForm";
import { SummaryForm } from "./components/SummaryForm";
import { ExperienceForm } from "./components/ExperienceForm";
import { EducationForm } from "./components/EducationForm";
import { SkillsForm } from "./components/SkillsForm";
import { CertificationsForm } from "./components/CertificationsForm";
import { ProjectsForm } from "./components/ProjectsForm";
import { ResumePreview } from "./components/ResumePreview";
import { ClearModal } from "./components/ClearModal";
import { UploadResume } from "./components/UploadResume";

/* ─── Quill global styles ─────────────────────────────────────────────────── */
const quillStyles = `
  .quill-wrapper .ql-container { font-size: 13px; border-radius: 0 0 6px 6px; }
  .quill-wrapper .ql-toolbar { border-radius: 6px 6px 0 0; background: #f8f8f9; }
  .quill-wrapper .ql-editor { min-height: 80px; max-height: 200px; overflow-y: auto; }
  .quill-preview ul { list-style: none; margin: 0; padding: 0; }
  .quill-preview li { margin-bottom: 2px; }
  .quill-preview p { margin: 0 0 2px 0; }
`;

/* ─── Section meta ────────────────────────────────────────────────────────── */
const SECTION_LABELS: Record<SectionKey, string> = {
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  certifications: "Certifications",
  projects: "Projects",
};

const SECTION_DRAG_TYPE = "resume-section";

/* ─── Draggable section wrapper ───────────────────────────────────────────── */
interface SectionBlockProps {
  sectionKey: SectionKey;
  index: number;
  onMove: (from: number, to: number) => void;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function SectionBlock({ sectionKey, index, onMove, children, defaultOpen = true }: SectionBlockProps) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag, preview] = useDrag({
    type: SECTION_DRAG_TYPE,
    item: { index },
    collect: (m) => ({ isDragging: m.isDragging() }),
  });

  const [, drop] = useDrop<{ index: number }>({
    accept: SECTION_DRAG_TYPE,
    hover(item) {
      if (item.index === index) return;
      onMove(item.index, index);
      item.index = index;
    },
  });

  preview(drop(ref));

  return (
    <div
      ref={ref}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      className="border border-border rounded-lg overflow-hidden bg-background"
    >
      {/* Section header */}
      <div className="flex items-center gap-2 px-3 py-2.5 bg-accent/40 hover:bg-accent/60 transition-colors">
        <div ref={drag as any} className="cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-muted-foreground transition-colors" title="Drag to reorder section">
          <GripVertical size={14} />
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex-1 flex items-center justify-between"
        >
          <span className="text-xs font-semibold text-foreground tracking-wide uppercase">
            {SECTION_LABELS[sectionKey]}
          </span>
          {open ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
        </button>
      </div>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

/* ─── Personal + Summary collapsible ─────────────────────────────────────── */
function SimpleSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-lg overflow-hidden bg-background">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-accent/40 hover:bg-accent/60 transition-colors"
      >
        <span className="text-xs font-semibold text-foreground tracking-wide uppercase">{title}</span>
        {open ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
      </button>
      {open && <div className="p-4">{children}</div>}
    </div>
  );
}

/* ─── PDF oklch override ──────────────────────────────────────────────────── */
const PDF_OVERRIDE_CSS = `
:root, * {
  --background: #ffffff !important; --foreground: #111111 !important;
  --card: #ffffff !important; --muted: #ececf0 !important;
  --muted-foreground: #717182 !important; --border: rgba(0,0,0,0.1) !important;
  --primary: #030213 !important; --primary-foreground: #ffffff !important;
  --secondary: #f0f0f5 !important; --accent: #e9ebef !important;
  --destructive: #d4183d !important; --ring: #aaaaaa !important;
  color: #111111 !important; background-color: #ffffff !important;
}
`;

/* ─── Main App ────────────────────────────────────────────────────────────── */
export default function App() {
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [showClearModal, setShowClearModal] = useState(false);
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(() => loadFromStorage().sectionOrder ?? [...DEFAULT_SECTION_ORDER]);

  const methods = useForm<ResumeData>({ defaultValues: loadFromStorage() });
  const { reset, setValue, getValues } = methods;
  const watchedData = useWatch({ control: methods.control }) as ResumeData;

  // Sync skills separately (not in react-hook-form array since it's string[])
  const [skills, setSkillsState] = useState<string[]>(() => loadFromStorage().skills ?? []);

  // Persist on every change
  useEffect(() => {
    const data: ResumeData = { ...watchedData, skills, sectionOrder };
    saveToStorage(data);
  }, [watchedData, skills, sectionOrder]);

  // Move section in order
  const moveSection = useCallback((from: number, to: number) => {
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  // Download PDF
  const handleDownloadPDF = useCallback(async () => {
    const element = document.getElementById("resume-preview");
    if (!element) return;
    // @ts-ignore
    const html2pdf = (await import("html2pdf.js")).default;
    const name = getValues("personalInfo.name");
    const opt = {
      margin: 0,
      filename: `${name?.replace(/\s+/g, "_") || "resume"}.pdf`,
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        onclone: (doc: Document) => {
          const s = doc.createElement("style");
          s.textContent = PDF_OVERRIDE_CSS;
          doc.head.appendChild(s);
        },
      },
      jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
    };
    html2pdf().set(opt).from(element).save();
  }, [getValues]);

  // Clear resume
  const handleClear = useCallback(() => {
    clearStorage();
    reset(DEMO_DATA);
    setSkillsState(DEMO_DATA.skills);
    setSectionOrder([...DEFAULT_SECTION_ORDER]);
    setShowClearModal(false);
  }, [reset]);

  // Upload parsed resume
  const handleParsed = useCallback((parsed: Partial<ResumeData>) => {
    const current = getValues();
    const merged: ResumeData = {
      ...current,
      ...parsed,
      personalInfo: { ...current.personalInfo, ...parsed.personalInfo },
      sectionOrder: sectionOrder,
    };
    reset(merged);
    if (parsed.skills) setSkillsState(parsed.skills);
  }, [getValues, reset, sectionOrder]);

  const previewData: ResumeData = { ...watchedData, skills, sectionOrder };

  return (
    <DndProvider backend={HTML5Backend}>
      <FormProvider {...methods}>
        <style>{quillStyles}</style>

        <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>

          {/* ── Top bar ────────────────────────────────────────────────── */}
          <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
            <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-primary" />
                <span className="font-semibold tracking-tight text-foreground">ResumeBuilder</span>
                <span className="hidden sm:inline text-xs text-muted-foreground bg-accent px-2 py-0.5 rounded-full">ATS-Friendly</span>
              </div>

              <div className="flex items-center gap-2">
                <UploadResume onParsed={handleParsed} />
                <button
                  type="button"
                  onClick={() => setShowClearModal(true)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                >
                  <RotateCcw size={14} /> Clear
                </button>
                <button
                  onClick={handleDownloadPDF}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm hover:opacity-90 transition-opacity"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">PDF</span>
                </button>
              </div>
            </div>
          </header>

          {/* ── Main two-column layout ─────────────────────────────────── */}
          <main className="flex-1 flex flex-col lg:flex-row max-w-screen-2xl mx-auto w-full">

            {/* Left: Editor (40%) */}
            <aside className={`
              w-full lg:w-[40%] xl:w-[38%] shrink-0 border-r border-border
              lg:h-[calc(100vh-56px)] lg:sticky lg:top-14 lg:overflow-y-auto
              ${mobileTab === "preview" ? "hidden lg:block" : "block"}
            `}>
              <form className="p-4 space-y-3 pb-24 lg:pb-6">
                <SimpleSection title="Personal Information">
                  <PersonalInfoForm />
                </SimpleSection>

                <SimpleSection title="Professional Summary">
                  <SummaryForm />
                </SimpleSection>

                {/* Draggable sections */}
                {sectionOrder.map((key, i) => (
                  <SectionBlock
                    key={key}
                    sectionKey={key}
                    index={i}
                    onMove={moveSection}
                    defaultOpen={i === 0}
                  >
                    {key === "experience" && <ExperienceForm />}
                    {key === "education" && <EducationForm />}
                    {key === "skills" && <SkillsForm skills={skills} onChange={setSkillsState} />}
                    {key === "certifications" && <CertificationsForm />}
                    {key === "projects" && <ProjectsForm />}
                  </SectionBlock>
                ))}

                {/* Mobile clear */}
                <div className="lg:hidden">
                  <button
                    type="button"
                    onClick={() => setShowClearModal(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw size={14} /> Clear Resume
                  </button>
                </div>
              </form>
            </aside>

            {/* Right: Preview (60%) */}
            <section className={`
              flex-1 bg-muted/20 overflow-y-auto
              ${mobileTab === "editor" ? "hidden lg:block" : "block"}
            `}>
              <div className="p-4 lg:p-8 min-h-full">
                <div className="mb-3 flex items-center justify-between max-w-[816px]">
                  <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Live Preview</span>
                  <span className="text-xs text-muted-foreground">US Letter · ATS-Friendly</span>
                </div>
                <div className="shadow-xl bg-white rounded-sm overflow-hidden max-w-[816px]">
                  <ResumePreview data={previewData} />
                </div>
              </div>
            </section>
          </main>

          {/* ── Mobile bottom nav ─────────────────────────────────────── */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-border bg-background flex">
            <button
              onClick={() => setMobileTab("editor")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                mobileTab === "editor" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <PenLine size={18} />
              Editor
            </button>
            <button
              onClick={() => setMobileTab("preview")}
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                mobileTab === "preview" ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Eye size={18} />
              Preview
            </button>
          </nav>
        </div>

        {showClearModal && (
          <ClearModal onConfirm={handleClear} onCancel={() => setShowClearModal(false)} />
        )}
      </FormProvider>
    </DndProvider>
  );
}
