import { useMemo, memo } from "react";
import { ResumeData, SectionKey } from "../types";

interface ResumePreviewProps {
  data: ResumeData;
  /** If true, wraps in a mobile-scaled container */
  mobileScale?: boolean;
}

// ── HTML helpers ─────────────────────────────────────────────────────────────

function sanitizeAndConvert(html: string): string {
  if (!html) return "";
  // Strip dangerous tags while preserving safe formatting
  const safe = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/javascript:/gi, "");

  return safe
    .replace(/<ul[^>]*>/gi, "")
    .replace(/<\/ul>/gi, "")
    .replace(/<ol[^>]*>/gi, "")
    .replace(/<\/ol>/gi, "")
    .replace(
      /<li[^>]*>/gi,
      '<div style="display:flex;align-items:baseline;gap:0;margin-bottom:3px">'
      + '<span style="flex-shrink:0;width:14px;font-size:10.5px;line-height:1.45">•</span>'
      + '<span style="flex:1;text-align:justify">'
    )
    .replace(/<\/li>/gi, "</span></div>")
    .replace(/<p><br><\/p>/gi, "")
    .replace(/<p>/gi, '<p style="margin:0 0 3px 0;text-align:justify">')
    .replace(/<strong>/gi, '<strong style="font-weight:700">');
}

// Normalise a URL for display: strip protocol prefix
function displayUrl(raw: string): string {
  return raw.replace(/^https?:\/\/(www\.)?/i, "");
}

// Normalise a URL for href: ensure it has a protocol
function hrefUrl(raw: string): string {
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

// ── Styles ───────────────────────────────────────────────────────────────────

const S: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    fontSize: "10.5px",
    lineHeight: "1.45",
    color: "#111111",
    background: "#ffffff",
    padding: "40px 48px",
    width: "100%",
    maxWidth: "816px",
    boxSizing: "border-box",
    margin: "0 auto",
  },
  header: { marginBottom: "16px", textAlign: "center" as const },
  name: { fontSize: "22px", fontWeight: "700", letterSpacing: "0.5px", marginBottom: "3px", color: "#000", textAlign: "center" as const },
  jobTitle: { fontSize: "12px", fontWeight: "500", color: "#444", marginBottom: "7px", textAlign: "center" as const },
  contact: {
    fontSize: "10px", color: "#444",
    display: "flex" as const, flexWrap: "wrap" as const,
    gap: "4px 8px", alignItems: "center", justifyContent: "center" as const,
  },
  contactLink: { color: "#444", textDecoration: "none" as const },
  sep: { color: "#ccc", userSelect: "none" as const },
  sectionWrap: { marginBottom: "14px" },
  sectionTitle: {
    // Real uppercase text — not CSS transform — for ATS compatibility
    fontSize: "10.5px", fontWeight: "700", letterSpacing: "1.2px",
    color: "#000", marginBottom: "5px", paddingBottom: "3px",
    borderBottom: "1.5px solid #111",
  },
  entryHeader: { display: "flex" as const, justifyContent: "space-between" as const, alignItems: "baseline" as const, marginBottom: "1px", gap: "8px" },
  entryTitle: { fontWeight: "700", fontSize: "10.5px" },
  entryMeta: { fontSize: "10px", color: "#555", whiteSpace: "nowrap" as const, flexShrink: 0 },
  entrySubtitle: { fontSize: "10px", color: "#444", marginBottom: "4px" },
  entryDivider: { borderTop: "0.5px solid #e5e5e5", marginTop: "10px", marginBottom: "10px" },
};

// ── Component ─────────────────────────────────────────────────────────────────

function ResumePreviewInner({ data, mobileScale }: ResumePreviewProps) {
  const personalInfo = data?.personalInfo ?? { name: "", title: "", email: "", phone: "", location: "", linkedin: "", website: "" };
  const summary      = data?.summary ?? "";
  const experience   = data?.experience ?? [];
  const education    = data?.education ?? [];
  const skills       = data?.skills ?? [];
  const certs        = data?.certifications ?? [];
  const projects     = data?.projects ?? [];
  const sectionOrder = data?.sectionOrder ?? ["experience","education","skills","certifications","projects"];

  // Build contact items: label → href (null = plain text)
  const contactItems = useMemo(() => {
    const items: Array<{ text: string; href: string | null }> = [];
    if (personalInfo.email)   items.push({ text: personalInfo.email,               href: `mailto:${personalInfo.email}` });
    if (personalInfo.phone)   items.push({ text: personalInfo.phone,               href: null });
    if (personalInfo.location)items.push({ text: personalInfo.location,            href: null });
    if (personalInfo.linkedin)items.push({ text: displayUrl(personalInfo.linkedin),href: hrefUrl(personalInfo.linkedin) });
    if (personalInfo.website) items.push({ text: displayUrl(personalInfo.website), href: hrefUrl(personalInfo.website) });
    return items;
  }, [personalInfo]);

  const SECTION_RENDERERS: Record<SectionKey, React.ReactNode> = useMemo(() => ({
    experience: experience.filter((e) => e.jobTitle || e.company).length > 0 ? (
      <Section title="EXPERIENCE">
        {experience.filter((e) => e.jobTitle || e.company).map((exp, i, arr) => (
          <div key={exp.id ?? i}>
            <div style={S.entryHeader}>
              <span style={S.entryTitle}>{exp.jobTitle}</span>
              <span style={S.entryMeta}>
                {exp.startDate}{exp.current ? " – Present" : exp.endDate ? ` – ${exp.endDate}` : ""}
              </span>
            </div>
            {(exp.company || exp.location) && (
              <div style={S.entrySubtitle}>
                {exp.company}{exp.company && exp.location ? ", " : ""}{exp.location}
              </div>
            )}
            {exp.achievements && (
              <div className="quill-preview" style={{ marginTop: "3px" }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(exp.achievements) }} />
            )}
            {i < arr.length - 1 && <div style={S.entryDivider} />}
          </div>
        ))}
      </Section>
    ) : null,

    education: education.filter((e) => e.degree || e.institution).length > 0 ? (
      <Section title="EDUCATION">
        {education.filter((e) => e.degree || e.institution).map((edu, i, arr) => (
          <div key={edu.id ?? i} style={{ marginBottom: i < arr.length - 1 ? "8px" : 0 }}>
            <div style={S.entryHeader}>
              <span style={S.entryTitle}>{edu.degree}</span>
              <span style={S.entryMeta}>{edu.graduationDate}</span>
            </div>
            <div style={S.entrySubtitle}>
              {edu.institution}{edu.location ? `, ${edu.location}` : ""}{edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
            </div>
          </div>
        ))}
      </Section>
    ) : null,

    skills: skills.length > 0 ? (
      <Section title="SKILLS">
        <div style={{ fontSize: "10.5px", lineHeight: "1.7" }}>
          {skills.join(" · ")}
        </div>
      </Section>
    ) : null,

    certifications: certs.filter((c) => c.name).length > 0 ? (
      <Section title="CERTIFICATIONS">
        {certs.filter((c) => c.name).map((cert, i) => (
          <div key={cert.id ?? i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "8px", marginBottom: "3px" }}>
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
      <Section title="PROJECTS">
        {projects.filter((p) => p.name).map((proj, i, arr) => (
          <div key={proj.id ?? i} style={{ marginBottom: i < arr.length - 1 ? "9px" : 0 }}>
            <div style={S.entryHeader}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "6px", flexWrap: "wrap" as const }}>
                <span style={S.entryTitle}>{proj.name}</span>
                {proj.technologies && (
                  <span style={{ fontSize: "10px", color: "#555" }}>{proj.technologies}</span>
                )}
              </div>
              {proj.url && (
                <a href={hrefUrl(proj.url)} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: "9.5px", color: "#555", textDecoration: "none", whiteSpace: "nowrap" as const }}>
                  {displayUrl(proj.url)}
                </a>
              )}
            </div>
            {proj.description && (
              <div className="quill-preview" style={{ marginTop: "3px" }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(proj.description) }} />
            )}
          </div>
        ))}
      </Section>
    ) : null,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [experience, education, skills, certs, projects]);

  const previewContent = (
    <div id="resume-preview" style={S.page}>
      {/* ── Header ── */}
      <div style={S.header}>
        {personalInfo.name && <div style={S.name}>{personalInfo.name}</div>}
        {personalInfo.title && <div style={S.jobTitle}>{personalInfo.title}</div>}
        {contactItems.length > 0 && (
          <div style={S.contact}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {item.href ? (
                  <a href={item.href} target={item.href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer" style={S.contactLink}>
                    {item.text}
                  </a>
                ) : (
                  item.text
                )}
                {i < contactItems.length - 1 && <span style={S.sep} aria-hidden="true">·</span>}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── Summary ── */}
      {summary && summary !== "<p><br></p>" && (
        <Section title="PROFESSIONAL SUMMARY">
          <div className="quill-preview"
            dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(summary) }} />
        </Section>
      )}

      {/* ── Ordered sections ── */}
      {sectionOrder.map((key) => SECTION_RENDERERS[key as SectionKey] ?? null)}
    </div>
  );

  if (mobileScale) {
    return (
      <div
        style={{ width: "100%", overflowX: "hidden" }}
        className="mobile-preview-scaler"
      >
        {previewContent}
      </div>
    );
  }

  return previewContent;
}

export const ResumePreview = memo(ResumePreviewInner);

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={S.sectionWrap}>
      <div style={S.sectionTitle}>{title}</div>
      {children}
    </div>
  );
}
