import { ResumeData, SectionKey } from "../types";

interface ResumePreviewProps {
  data: ResumeData;
}

// Strip HTML tags, convert <li> to bullet lines
function quillToPlainLines(html: string): string[] {
  if (!html) return [];
  return html
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<\/li>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function quillToHtmlContent(html: string): string {
  // Convert Quill ul/li to a simpler bullet representation for preview
  return html
    .replace(/<ul[^>]*>/gi, "")
    .replace(/<\/ul>/gi, "")
    .replace(/<ol[^>]*>/gi, "")
    .replace(/<\/ol>/gi, "")
    .replace(/<li[^>]*>/gi, '<div style="display:flex;gap:6px;margin-bottom:2px"><span style="flex-shrink:0">•</span><span>')
    .replace(/<\/li>/gi, "</span></div>")
    .replace(/<p><br><\/p>/gi, "")
    .replace(/<p>/gi, '<p style="margin:0 0 2px 0">')
    .replace(/<strong>/gi, '<strong style="font-weight:700">');
}

const S: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    fontSize: "10.5px",
    lineHeight: "1.45",
    color: "#111111",
    background: "#ffffff",
    padding: "40px 48px",
    width: "100%",
    maxWidth: "816px", // US Letter at 96dpi
    boxSizing: "border-box",
    margin: "0 auto",
  },
  name: {
    fontSize: "22px",
    fontWeight: "700",
    letterSpacing: "0.5px",
    marginBottom: "2px",
    color: "#000",
  },
  title: {
    fontSize: "12px",
    fontWeight: "500",
    color: "#444",
    marginBottom: "6px",
  },
  contact: {
    fontSize: "10px",
    color: "#444",
    display: "flex" as const,
    flexWrap: "wrap" as const,
    gap: "6px",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: "10.5px",
    fontWeight: "700",
    letterSpacing: "1px",
    textTransform: "uppercase" as const,
    color: "#000",
    marginBottom: "4px",
    paddingBottom: "3px",
    borderBottom: "1.5px solid #111",
  },
  sectionWrap: {
    marginBottom: "14px",
  },
  entryHeader: {
    display: "flex" as const,
    justifyContent: "space-between" as const,
    alignItems: "baseline" as const,
    marginBottom: "1px",
  },
  entryTitle: { fontWeight: "700", fontSize: "10.5px" },
  entryMeta: { fontSize: "10px", color: "#555", whiteSpace: "nowrap" as const, marginLeft: "8px" },
  entrySubtitle: { fontSize: "10px", color: "#444", marginBottom: "3px" },
  divider: { borderBottom: "1px solid #ddd", margin: "10px 0" },
};

export function ResumePreview({ data }: ResumePreviewProps) {
  const { personalInfo, summary, experience, education, skills, certifications, projects, sectionOrder } = data;

  const SECTION_RENDERERS: Record<SectionKey, React.ReactNode> = {
    experience: experience.filter((e) => e.jobTitle || e.company).length > 0 ? (
      <Section key="experience" title="Experience">
        {experience.filter((e) => e.jobTitle || e.company).map((exp, i) => (
          <div key={i} style={{ marginBottom: i < experience.length - 1 ? "10px" : 0 }}>
            <div style={S.entryHeader}>
              <div>
                <span style={S.entryTitle}>{exp.jobTitle}</span>
                {exp.company && <span style={{ fontSize: "10.5px" }}> — {exp.company}</span>}
              </div>
              <span style={S.entryMeta}>
                {exp.startDate}{exp.current ? " – Present" : exp.endDate ? ` – ${exp.endDate}` : ""}
              </span>
            </div>
            {exp.location && <div style={S.entrySubtitle}>{exp.location}</div>}
            {exp.achievements && (
              <div
                className="quill-preview"
                dangerouslySetInnerHTML={{ __html: quillToHtmlContent(exp.achievements) }}
              />
            )}
          </div>
        ))}
      </Section>
    ) : null,

    education: education.filter((e) => e.degree || e.institution).length > 0 ? (
      <Section key="education" title="Education">
        {education.filter((e) => e.degree || e.institution).map((edu, i) => (
          <div key={i} style={{ marginBottom: i < education.length - 1 ? "8px" : 0 }}>
            <div style={S.entryHeader}>
              <span style={S.entryTitle}>{edu.degree}</span>
              <span style={S.entryMeta}>{edu.graduationDate}</span>
            </div>
            <div style={S.entrySubtitle}>
              {edu.institution}{edu.location ? `, ${edu.location}` : ""}
              {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
            </div>
          </div>
        ))}
      </Section>
    ) : null,

    skills: skills.length > 0 ? (
      <Section key="skills" title="Skills">
        <div style={{ fontSize: "10.5px", lineHeight: "1.6" }}>
          {skills.join(" • ")}
        </div>
      </Section>
    ) : null,

    certifications: certifications.filter((c) => c.name).length > 0 ? (
      <Section key="certifications" title="Certifications">
        {certifications.filter((c) => c.name).map((cert, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
            <div>
              <span style={{ fontWeight: "700" }}>{cert.name}</span>
              {cert.issuer && <span style={{ color: "#555" }}> · {cert.issuer}</span>}
            </div>
            {cert.date && <span style={S.entryMeta}>{cert.date}</span>}
          </div>
        ))}
      </Section>
    ) : null,

    projects: projects.filter((p) => p.name).length > 0 ? (
      <Section key="projects" title="Projects">
        {projects.filter((p) => p.name).map((proj, i) => (
          <div key={i} style={{ marginBottom: i < projects.length - 1 ? "8px" : 0 }}>
            <div style={S.entryHeader}>
              <div>
                <span style={S.entryTitle}>{proj.name}</span>
                {proj.technologies && (
                  <span style={{ fontSize: "10px", color: "#555" }}> · {proj.technologies}</span>
                )}
              </div>
            </div>
            {proj.description && (
              <div
                className="quill-preview"
                dangerouslySetInnerHTML={{ __html: quillToHtmlContent(proj.description) }}
              />
            )}
          </div>
        ))}
      </Section>
    ) : null,
  };

  return (
    <div id="resume-preview" style={S.page}>
      {/* Header */}
      <div style={{ marginBottom: "14px" }}>
        {personalInfo.name && <div style={S.name}>{personalInfo.name}</div>}
        {personalInfo.title && <div style={S.title}>{personalInfo.title}</div>}
        <div style={S.contact}>
          {[
            personalInfo.email,
            personalInfo.phone,
            personalInfo.location,
            personalInfo.linkedin,
          ]
            .filter(Boolean)
            .map((item, i, arr) => (
              <span key={i} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                {item}
                {i < arr.length - 1 && <span style={{ color: "#aaa" }}>|</span>}
              </span>
            ))}
        </div>
      </div>

      {/* Summary */}
      {summary && summary !== "<p><br></p>" && (
        <Section title="Professional Summary">
          <div
            className="quill-preview"
            dangerouslySetInnerHTML={{ __html: quillToHtmlContent(summary) }}
          />
        </Section>
      )}

      {/* Sections in user-defined order */}
      {(sectionOrder || ["experience", "education", "skills", "certifications", "projects"]).map(
        (key) => SECTION_RENDERERS[key as SectionKey] ?? null
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={S.sectionWrap}>
      <div style={S.sectionTitle}>{title.toUpperCase()}</div>
      {children}
    </div>
  );
}
