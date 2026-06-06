import { memo } from "react";
import { ResumeData, SectionKey } from "../types";

interface ResumePreviewProps {
  data: ResumeData;
  mobileScale?: boolean;
}

// ── HTML sanitise + convert ───────────────────────────────────────────────────
function sanitizeAndConvert(html: string): string {
  if (!html) return "";
  return html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/<ul[^>]*>/gi, "")
    .replace(/<\/ul>/gi, "")
    .replace(/<ol[^>]*>/gi, "")
    .replace(/<\/ol>/gi, "")
    .replace(
      /<li[^>]*>/gi,
      '<div style="display:flex;align-items:baseline;margin-bottom:3px">' +
        '<span style="flex-shrink:0;width:14px;font-size:10.5px;line-height:1.5">•</span>' +
        '<span style="flex:1;text-align:justify;line-height:1.5">'
    )
    .replace(/<\/li>/gi, "</span></div>")
    .replace(/<p><br><\/p>/gi, "")
    .replace(/<p>/gi, '<p style="margin:0 0 4px 0;text-align:justify;line-height:1.5">')
    .replace(/<strong>/gi, '<strong style="font-weight:700">');
}

function displayUrl(raw: string): string {
  return raw.replace(/^https?:\/\/(www\.)?/i, "");
}
function hrefUrl(raw: string): string {
  if (!raw) return "";
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

// ── Inline styles ─────────────────────────────────────────────────────────────
const S: Record<string, React.CSSProperties> = {
  page: {
    fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif",
    fontSize: "10.5px",
    lineHeight: "1.5",
    color: "#111111",
    background: "#ffffff",
    padding: "40px 52px",
    width: "100%",
    maxWidth: "816px",
    boxSizing: "border-box",
    margin: "0 auto",
  },
  header: {
    marginBottom: "16px",
    textAlign: "center" as const,
    paddingBottom: "12px",
    borderBottom: "1px solid #e0e0e0",
  },
  name: {
    fontSize: "22px", fontWeight: "700", letterSpacing: "0.4px",
    marginBottom: "3px", color: "#000", textAlign: "center" as const,
  },
  jobTitle: {
    fontSize: "12px", fontWeight: "500", color: "#444",
    marginBottom: "8px", textAlign: "center" as const,
  },
  contact: {
    fontSize: "10px", color: "#444",
    display: "flex" as const, flexWrap: "wrap" as const,
    gap: "4px 8px", alignItems: "center", justifyContent: "center" as const,
  },
  contactLink: { color: "#444", textDecoration: "none" as const },
  sep: { color: "#bbb", userSelect: "none" as const, margin: "0 2px" },
  sectionWrap: { marginBottom: "14px" },
  sectionTitle: {
    fontSize: "10px", fontWeight: "700", letterSpacing: "1.4px",
    color: "#000", marginBottom: "6px", paddingBottom: "3px",
    borderBottom: "1.5px solid #111",
  },
  entryHeader: {
    display: "flex" as const, justifyContent: "space-between" as const,
    alignItems: "baseline" as const, marginBottom: "1px", gap: "8px",
  },
  entryTitle: { fontWeight: "700", fontSize: "10.5px" },
  entryMeta: { fontSize: "10px", color: "#555", whiteSpace: "nowrap" as const, flexShrink: 0 },
  entrySubtitle: { fontSize: "10px", color: "#555", marginBottom: "4px" },
  entryDivider: { borderTop: "0.5px solid #ebebeb", margin: "10px 0" },
  // Summary section body: justified with horizontal breathing room
  summaryBody: {
    textAlign: "justify" as const,
    lineHeight: "1.6",
    fontSize: "10.5px",
    color: "#222",
    padding: "0 4px",
  },
};

// ── Component (NOT memoised at export — let React decide when to re-render) ──
function ResumePreviewInner({ data, mobileScale }: ResumePreviewProps) {
  // Safe defaults for every array/object — guards against the brief window
  // where useWatch returns undefined before RHF hydrates.
  const pi       = data?.personalInfo ?? { name:"",title:"",email:"",phone:"",location:"",linkedin:"",website:"" };
  const summary  = data?.summary ?? "";
  const exp      = data?.experience ?? [];
  const edu      = data?.education ?? [];
  const skills   = data?.skills ?? [];
  const certs    = data?.certifications ?? [];
  const projs    = data?.projects ?? [];
  const secOrder = data?.sectionOrder ?? ["experience","education","skills","certifications","projects"];

  // Contact row items
  const contactItems: Array<{ text: string; href: string | null }> = [];
  if (pi.email)    contactItems.push({ text: pi.email,               href: `mailto:${pi.email}` });
  if (pi.phone)    contactItems.push({ text: pi.phone,               href: null });
  if (pi.location) contactItems.push({ text: pi.location,            href: null });
  if (pi.linkedin) contactItems.push({ text: displayUrl(pi.linkedin),href: hrefUrl(pi.linkedin) });
  if (pi.website)  contactItems.push({ text: displayUrl(pi.website), href: hrefUrl(pi.website) });

  // ── Section renderers — computed fresh every render (no useMemo suppression)
  const RENDERERS: Record<SectionKey, React.ReactNode> = {
    experience: exp.filter((e) => e.jobTitle || e.company).length > 0 ? (
      <Section title="EXPERIENCE">
        {exp.filter((e) => e.jobTitle || e.company).map((e, i, arr) => (
          <div key={e.id ?? i}>
            <div style={S.entryHeader}>
              <span style={S.entryTitle}>{e.jobTitle}</span>
              <span style={S.entryMeta}>
                {e.startDate}{e.current ? " – Present" : e.endDate ? ` – ${e.endDate}` : ""}
              </span>
            </div>
            {(e.company || e.location) && (
              <div style={S.entrySubtitle}>
                {e.company}{e.company && e.location ? ", " : ""}{e.location}
              </div>
            )}
            {e.achievements && (
              <div className="quill-preview" style={{ marginTop: "4px" }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(e.achievements) }} />
            )}
            {i < arr.length - 1 && <div style={S.entryDivider} />}
          </div>
        ))}
      </Section>
    ) : null,

    education: edu.filter((e) => e.degree || e.institution).length > 0 ? (
      <Section title="EDUCATION">
        {edu.filter((e) => e.degree || e.institution).map((e, i, arr) => (
          <div key={e.id ?? i} style={{ marginBottom: i < arr.length - 1 ? "8px" : 0 }}>
            <div style={S.entryHeader}>
              <span style={S.entryTitle}>{e.degree}</span>
              <span style={S.entryMeta}>{e.graduationDate}</span>
            </div>
            <div style={S.entrySubtitle}>
              {e.institution}{e.location ? `, ${e.location}` : ""}{e.gpa ? ` · GPA: ${e.gpa}` : ""}
            </div>
          </div>
        ))}
      </Section>
    ) : null,

    skills: skills.length > 0 ? (
      <Section title="SKILLS">
        <div style={{ fontSize: "10.5px", lineHeight: "1.7", color: "#222" }}>
          {skills.join(" · ")}
        </div>
      </Section>
    ) : null,

    certifications: certs.filter((c) => c.name).length > 0 ? (
      <Section title="CERTIFICATIONS">
        {certs.filter((c) => c.name).map((c, i) => (
          <div key={c.id ?? i} style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", gap:"8px", marginBottom:"4px" }}>
            <div>
              <span style={{ fontWeight: "700" }}>{c.name}</span>
              {c.issuer && <span style={{ color: "#555" }}> · {c.issuer}</span>}
            </div>
            {c.date && <span style={S.entryMeta}>{c.date}</span>}
          </div>
        ))}
      </Section>
    ) : null,

    projects: projs.filter((p) => p.name).length > 0 ? (
      <Section title="PROJECTS">
        {projs.filter((p) => p.name).map((p, i, arr) => (
          <div key={p.id ?? i} style={{ marginBottom: i < arr.length - 1 ? "9px" : 0 }}>
            <div style={S.entryHeader}>
              <div style={{ display:"flex", alignItems:"baseline", gap:"6px", flexWrap:"wrap" as const }}>
                <span style={S.entryTitle}>{p.name}</span>
                {p.technologies && <span style={{ fontSize:"10px", color:"#555" }}>{p.technologies}</span>}
              </div>
              {p.url && (
                <a href={hrefUrl(p.url)} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize:"9.5px", color:"#555", textDecoration:"none", whiteSpace:"nowrap" as const }}>
                  {displayUrl(p.url)}
                </a>
              )}
            </div>
            {p.description && (
              <div className="quill-preview" style={{ marginTop:"4px" }}
                dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(p.description) }} />
            )}
          </div>
        ))}
      </Section>
    ) : null,
  };

  const content = (
    <div id="resume-preview" style={S.page}>
      {/* Header */}
      <div style={S.header}>
        {pi.name  && <div style={S.name}>{pi.name}</div>}
        {pi.title && <div style={S.jobTitle}>{pi.title}</div>}
        {contactItems.length > 0 && (
          <div style={S.contact}>
            {contactItems.map((item, i) => (
              <span key={i} style={{ display:"flex", alignItems:"center" }}>
                {item.href
                  ? <a href={item.href} target={item.href.startsWith("mailto") ? undefined : "_blank"}
                      rel="noopener noreferrer" style={S.contactLink}>{item.text}</a>
                  : item.text}
                {i < contactItems.length - 1 && <span style={S.sep} aria-hidden="true">·</span>}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Summary — justified text with padding */}
      {summary && summary !== "<p><br></p>" && (
        <Section title="PROFESSIONAL SUMMARY">
          <div
            className="quill-preview"
            style={S.summaryBody}
            dangerouslySetInnerHTML={{ __html: sanitizeAndConvert(summary) }}
          />
        </Section>
      )}

      {/* Ordered sections */}
      {secOrder.map((key) => RENDERERS[key as SectionKey] ?? null)}
    </div>
  );

  if (mobileScale) {
    return (
      <div style={{ width: "100%", overflowX: "hidden" }} className="mobile-preview-scaler">
        {content}
      </div>
    );
  }
  return content;
}

// Export without memo so every previewData change always propagates.
// The per-field useWatch in App.tsx already limits how often previewData changes.
export const ResumePreview = ResumePreviewInner;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={S.sectionWrap}>
      <div style={S.sectionTitle}>{title}</div>
      {children}
    </div>
  );
}
