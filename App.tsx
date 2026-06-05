import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { useForm, FormProvider, useWatch } from "react-hook-form";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Download, RotateCcw, FileText, Eye, PenLine,
  GripVertical, ChevronDown, ChevronUp, Loader2,
  CheckCircle2, AlertCircle, Plus,
} from "lucide-react";

import { ResumeData, SectionKey, DEFAULT_SECTION_ORDER, EMPTY_RESUME } from "./types";
import { loadFromStorage, saveToStorage, clearStorage, isStorageAvailable, DEMO_DATA } from "./utils/storage";
import { PersonalInfoForm }  from "./components/PersonalInfoForm";
import { SummaryForm }       from "./components/SummaryForm";
import { ExperienceForm }    from "./components/ExperienceForm";
import { EducationForm }     from "./components/EducationForm";
import { SkillsForm }        from "./components/SkillsForm";
import { CertificationsForm } from "./components/CertificationsForm";
import { ProjectsForm }      from "./components/ProjectsForm";
import { ResumePreview }     from "./components/ResumePreview";
import { ClearModal }        from "./components/ClearModal";
import { UploadResume }      from "./components/UploadResume";
import { ToastContainer, toast } from "./components/Toast";
import { ErrorBoundary }     from "./components/ErrorBoundary";

// ── Quill styles scoped to the editor wrapper ────────────────────────────────
const quillStyles = `
  .quill-wrapper .ql-container { font-size: 13px; border-radius: 0 0 6px 6px; }
  .quill-wrapper .ql-toolbar  { border-radius: 6px 6px 0 0; background: #f8f8f9; }
  .quill-wrapper .ql-editor   { min-height: 80px; max-height: 200px; overflow-y: auto; }
  .quill-preview ul { list-style: none; margin: 0; padding: 0; }
  .quill-preview li { margin-bottom: 2px; }
  .quill-preview p  { margin: 0 0 2px 0; }
  /* Mobile preview scaling */
  @media (max-width: 1023px) {
    .mobile-preview-scaler #resume-preview {
      transform-origin: top left;
      transform: scale(var(--preview-scale, 0.45));
      width: calc(100% / var(--preview-scale, 0.45));
    }
  }
`;

// ── Section labels ───────────────────────────────────────────────────────────
const SECTION_LABELS: Record<SectionKey, string> = {
  experience: "Experience", education: "Education", skills: "Skills",
  certifications: "Certifications", projects: "Projects",
};
const SECTION_DRAG_TYPE = "resume-section";

// ── PDF override (oklch → hex fallback) ─────────────────────────────────────
const PDF_OVERRIDE_CSS = `
:root, * {
  --background:#ffffff!important; --foreground:#111111!important;
  --card:#ffffff!important; --muted:#ececf0!important;
  --muted-foreground:#5a5a6e!important; --border:rgba(0,0,0,0.1)!important;
  --primary:#030213!important; --primary-foreground:#ffffff!important;
  --secondary:#f0f0f5!important; --accent:#e9ebef!important;
  --destructive:#d4183d!important; --ring:#aaaaaa!important;
  --input-background:#f3f3f5!important;
  color:#111111!important; background-color:#ffffff!important;
}`;

// ── Draggable section block ──────────────────────────────────────────────────
interface SectionBlockProps {
  sectionKey: SectionKey; index: number;
  onMove: (from: number, to: number) => void;
  children: React.ReactNode; defaultOpen?: boolean;
}

function SectionBlock({ sectionKey, index, onMove, children, defaultOpen = true }: SectionBlockProps) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag, preview] = useDrag({
    type: SECTION_DRAG_TYPE, item: { index },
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
    <div ref={ref} style={{ opacity: isDragging ? 0.4 : 1 }}
      className="border border-border rounded-lg overflow-hidden bg-background">
      <div className="flex items-center gap-2 px-3 py-2.5 bg-accent/40 hover:bg-accent/60 transition-colors">
        <div ref={drag as any}
          className="cursor-grab active:cursor-grabbing text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          aria-hidden="true" title="Drag to reorder">
          <GripVertical size={14} />
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)}
          className="flex-1 flex items-center justify-between"
          aria-expanded={open} aria-controls={`section-body-${sectionKey}`}>
          <span className="text-xs font-semibold text-foreground tracking-wide uppercase">
            {SECTION_LABELS[sectionKey]}
          </span>
          {open
            ? <ChevronUp size={14} className="text-muted-foreground" aria-hidden="true" />
            : <ChevronDown size={14} className="text-muted-foreground" aria-hidden="true" />}
        </button>
      </div>
      {open && <div id={`section-body-${sectionKey}`} className="p-4">{children}</div>}
    </div>
  );
}

function SimpleSection({ title, id, children, defaultOpen = true }:
  { title: string; id: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-border rounded-lg overflow-hidden bg-background">
      <button type="button" onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-2.5 bg-accent/40 hover:bg-accent/60 transition-colors"
        aria-expanded={open} aria-controls={`section-body-${id}`}>
        <span className="text-xs font-semibold text-foreground tracking-wide uppercase">{title}</span>
        {open
          ? <ChevronUp size={14} className="text-muted-foreground" aria-hidden="true" />
          : <ChevronDown size={14} className="text-muted-foreground" aria-hidden="true" />}
      </button>
      {open && <div id={`section-body-${id}`} className="p-4">{children}</div>}
    </div>
  );
}

// ── Autosave indicator ───────────────────────────────────────────────────────
type SaveState = "idle" | "saving" | "saved" | "error";

function SaveIndicator({ state }: { state: SaveState }) {
  if (state === "idle") return null;
  return (
    <span className="flex items-center gap-1 text-xs" aria-live="polite" aria-atomic="true">
      {state === "saving" && (
        <><Loader2 size={11} className="animate-spin text-muted-foreground" aria-hidden="true" />
          <span className="text-muted-foreground hidden sm:inline">Saving…</span></>
      )}
      {state === "saved" && (
        <><CheckCircle2 size={11} className="text-green-600" aria-hidden="true" />
          <span className="text-green-600 hidden sm:inline">Saved</span></>
      )}
      {state === "error" && (
        <><AlertCircle size={11} className="text-destructive" aria-hidden="true" />
          <span className="text-destructive hidden sm:inline">Not saved</span></>
      )}
    </span>
  );
}

// ── Storage warning banner ───────────────────────────────────────────────────
function StorageBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div role="alert"
      className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-800 flex items-center gap-2">
      <AlertCircle size={13} aria-hidden="true" />
      Storage is unavailable or full. Changes will not be saved between sessions.
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mobileTab, setMobileTab]       = useState<"editor" | "preview">("editor");
  const [showClearModal, setShowClearModal] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [saveState, setSaveState]       = useState<SaveState>("idle");
  const [storageWarning, setStorageWarning] = useState(false);

  // ── Data initialisation (single localStorage read) ──────────────────────
  const [initialData] = useState(() => loadFromStorage());
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(
    () => initialData.sectionOrder ?? [...DEFAULT_SECTION_ORDER]
  );
  const [skills, setSkillsState] = useState<string[]>(() => initialData.skills ?? []);

  const methods = useForm<ResumeData>({ defaultValues: initialData });
  const { reset, getValues, formState: { errors } } = methods;

  // ── Live preview data ────────────────────────────────────────────────────
  const watchedRaw = useWatch({ control: methods.control });
  const watchedData: ResumeData = useMemo(
    () => ({ ...initialData, ...(watchedRaw as Partial<ResumeData>) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [watchedRaw]
  );
  const previewData: ResumeData = useMemo(
    () => ({ ...watchedData, skills, sectionOrder }),
    [watchedData, skills, sectionOrder]
  );

  // ── Check storage availability on mount ─────────────────────────────────
  useEffect(() => {
    if (!isStorageAvailable()) setStorageWarning(true);

    function onQuota() { setStorageWarning(true); }
    window.addEventListener("storage-quota-exceeded", onQuota);
    return () => window.removeEventListener("storage-quota-exceeded", onQuota);
  }, []);

  // ── Autosave with visual feedback ────────────────────────────────────────
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedFlashRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSaveState("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      try {
        saveToStorage({ ...watchedData, skills, sectionOrder });
        setSaveState("saved");
        if (savedFlashRef.current) clearTimeout(savedFlashRef.current);
        savedFlashRef.current = setTimeout(() => setSaveState("idle"), 2000);
      } catch {
        setSaveState("error");
      }
    }, 400);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [watchedData, skills, sectionOrder]);

  // ── Section drag ─────────────────────────────────────────────────────────
  const moveSection = useCallback((from: number, to: number) => {
    setSectionOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  // ── PDF download ─────────────────────────────────────────────────────────
  const handleDownloadPDF = useCallback(async () => {
    if (isPdfGenerating) return;
    const element = document.getElementById("resume-preview");
    if (!element) return;

    setIsPdfGenerating(true);
    try {
      // Ensure fonts are loaded before capture
      await document.fonts.ready;

      // @ts-ignore
      const html2pdf = (await import("html2pdf.js")).default;
      const name = getValues("personalInfo.name");
      await html2pdf()
        .set({
          margin: 0,
          filename: `${(name || "resume").replace(/[^a-z0-9_\- ]/gi, "").replace(/\s+/g, "_")}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: {
            scale: 2, useCORS: true,
            onclone: (doc: Document) => {
              const s = doc.createElement("style");
              s.textContent = PDF_OVERRIDE_CSS;
              doc.head.appendChild(s);
            },
          },
          jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
        })
        .from(element)
        .save();
      toast("PDF downloaded successfully!", "success");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast("Failed to generate PDF. Please try again.", "error");
    } finally {
      setIsPdfGenerating(false);
    }
  }, [getValues, isPdfGenerating]);

  // ── Clear resume (→ blank, not demo) ────────────────────────────────────
  const handleClear = useCallback(() => {
    clearStorage();
    reset(EMPTY_RESUME);
    setSkillsState([]);
    setSectionOrder([...DEFAULT_SECTION_ORDER]);
    setShowClearModal(false);
    toast("Resume cleared — starting fresh.", "info");
  }, [reset]);

  // ── Load demo data ───────────────────────────────────────────────────────
  const handleLoadDemo = useCallback(() => {
    reset(DEMO_DATA);
    setSkillsState(DEMO_DATA.skills);
    setSectionOrder([...DEFAULT_SECTION_ORDER]);
    toast("Example resume loaded.", "info");
  }, [reset]);

  // ── Upload parsed resume ─────────────────────────────────────────────────
  const handleParsed = useCallback(
    (parsed: Partial<ResumeData>) => {
      const current = getValues();
      const merged: ResumeData = {
        ...current, ...parsed,
        personalInfo: { ...current.personalInfo, ...parsed.personalInfo },
        sectionOrder,
      };
      reset(merged);
      if (parsed.skills) setSkillsState(parsed.skills);
      toast("Resume imported — please review all fields.", "success");
    },
    [getValues, reset, sectionOrder]
  );

  // ── Mobile preview scale ─────────────────────────────────────────────────
  const previewContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function updateScale() {
      if (!previewContainerRef.current) return;
      const w = previewContainerRef.current.offsetWidth;
      const scale = Math.min(1, (w - 32) / 816);
      previewContainerRef.current.style.setProperty("--preview-scale", String(scale));
    }
    updateScale();
    const ro = new ResizeObserver(updateScale);
    if (previewContainerRef.current) ro.observe(previewContainerRef.current);
    return () => ro.disconnect();
  }, []);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <DndProvider backend={HTML5Backend}>
      <FormProvider {...methods}>
        <style>{quillStyles}</style>
        <ToastContainer />

        <div className="min-h-screen bg-background flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>

          {/* Storage warning */}
          <StorageBanner show={storageWarning} />

          {/* ── Header ── */}
          <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
            <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileText size={18} className="text-primary" aria-hidden="true" />
                <span className="font-semibold tracking-tight text-foreground">ResumeBuilder</span>
                <span className="hidden sm:inline text-xs text-muted-foreground bg-accent px-2 py-0.5 rounded-full">
                  ATS-Friendly
                </span>
              </div>

              <div className="flex items-center gap-2">
                <SaveIndicator state={saveState} />
                <UploadResume onParsed={handleParsed} />

                {/* Load example (hidden on mobile) */}
                <button type="button" onClick={handleLoadDemo}
                  className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <Plus size={14} aria-hidden="true" /> Example
                </button>

                {/* Clear */}
                <button type="button" onClick={() => setShowClearModal(true)}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                  <RotateCcw size={14} aria-hidden="true" />
                  <span className="hidden md:inline">Clear</span>
                </button>

                {/* Download PDF */}
                <button
                  onClick={handleDownloadPDF}
                  disabled={isPdfGenerating}
                  aria-label={isPdfGenerating ? "Generating PDF…" : "Download resume as PDF"}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isPdfGenerating
                    ? <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    : <Download size={14} aria-hidden="true" />}
                  <span className="hidden sm:inline">{isPdfGenerating ? "Generating…" : "Download PDF"}</span>
                  <span className="sm:hidden">PDF</span>
                </button>
              </div>
            </div>
          </header>

          {/* ── Two-column layout ── */}
          <main className="flex-1 flex flex-col lg:flex-row max-w-screen-2xl mx-auto w-full">

            {/* Left: Editor */}
            <aside
              className={`w-full lg:w-[40%] xl:w-[38%] shrink-0 border-r border-border lg:h-[calc(100vh-56px)] lg:sticky lg:top-14 lg:overflow-y-auto ${mobileTab === "preview" ? "hidden lg:block" : "block"}`}
              aria-label="Resume editor"
            >
              <form className="p-4 space-y-3 pb-24 lg:pb-6" noValidate>
                <SimpleSection title="Personal Information" id="personal">
                  <ErrorBoundary fallbackLabel="Error in Personal Information form">
                    <PersonalInfoForm />
                  </ErrorBoundary>
                </SimpleSection>

                <SimpleSection title="Professional Summary" id="summary">
                  <ErrorBoundary fallbackLabel="Error in Summary form">
                    <SummaryForm />
                  </ErrorBoundary>
                </SimpleSection>

                {sectionOrder.map((key, i) => (
                  <SectionBlock key={key} sectionKey={key} index={i} onMove={moveSection} defaultOpen={i === 0}>
                    <ErrorBoundary fallbackLabel={`Error in ${SECTION_LABELS[key]} form`}>
                      {key === "experience"    && <ExperienceForm />}
                      {key === "education"     && <EducationForm />}
                      {key === "skills"        && <SkillsForm skills={skills} onChange={setSkillsState} />}
                      {key === "certifications"&& <CertificationsForm />}
                      {key === "projects"      && <ProjectsForm />}
                    </ErrorBoundary>
                  </SectionBlock>
                ))}

                {/* Mobile-only actions */}
                <div className="lg:hidden flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={handleLoadDemo}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <Plus size={14} aria-hidden="true" /> Load example
                  </button>
                  <button type="button" onClick={() => setShowClearModal(true)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <RotateCcw size={14} aria-hidden="true" /> Clear
                  </button>
                </div>
              </form>
            </aside>

            {/* Right: Preview */}
            <section
              className={`flex-1 bg-muted/20 overflow-y-auto ${mobileTab === "editor" ? "hidden lg:block" : "block"}`}
              aria-label="Resume preview"
            >
              <div className="p-4 lg:p-8 min-h-full">
                <div className="mb-3 flex items-center justify-between max-w-[816px]">
                  <span className="text-xs text-muted-foreground uppercase tracking-wide font-medium">Live Preview</span>
                  <span className="text-xs text-muted-foreground">US Letter · ATS-Friendly</span>
                </div>
                <div
                  ref={previewContainerRef}
                  className="shadow-xl bg-white rounded-sm overflow-hidden max-w-[816px]"
                >
                  <ErrorBoundary fallbackLabel="Preview encountered an error. Your data is safe — try editing a field.">
                    <ResumePreview data={previewData} mobileScale />
                  </ErrorBoundary>
                </div>
              </div>
            </section>
          </main>

          {/* ── Mobile bottom nav ── */}
          <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-20 border-t border-border bg-background flex"
            aria-label="Editor / Preview tabs">
            <button onClick={() => setMobileTab("editor")}
              aria-selected={mobileTab === "editor"} role="tab"
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${mobileTab === "editor" ? "text-primary" : "text-muted-foreground"}`}>
              <PenLine size={18} aria-hidden="true" /> Editor
            </button>
            <button onClick={() => setMobileTab("preview")}
              aria-selected={mobileTab === "preview"} role="tab"
              className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${mobileTab === "preview" ? "text-primary" : "text-muted-foreground"}`}>
              <Eye size={18} aria-hidden="true" /> Preview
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
