import { ResumeData, DEFAULT_SECTION_ORDER } from "../types";
import { DEMO_DATA } from "./storage";

// Strip HTML tags to get plain text
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

// Convert bullet text lines to Quill HTML
function linesToQuillHtml(lines: string[]): string {
  const items = lines.filter(Boolean).map((l) => `<li>${l.replace(/^[-•·▪▸]\s*/, "").trim()}</li>`).join("");
  return items ? `<ul>${items}</ul>` : "";
}

// Simple email/phone/linkedin regex extractors
const EMAIL_RE = /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
const PHONE_RE = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const LINKEDIN_RE = /linkedin\.com\/in\/[\w-]+/i;

// Section header patterns
const SECTION_PATTERNS: Record<string, RegExp> = {
  experience: /^(WORK\s+)?EXPERIENCE[S]?$/i,
  education: /^EDUCATION[S]?$/i,
  skills: /^(TECHNICAL\s+)?SKILLS?$/i,
  certifications: /^CERTIFICATIONS?$/i,
  projects: /^PROJECTS?$/i,
  summary: /^(PROFESSIONAL\s+)?(SUMMARY|PROFILE|OBJECTIVE)$/i,
};

function detectSection(line: string): string | null {
  const trimmed = line.trim().toUpperCase();
  for (const [key, pattern] of Object.entries(SECTION_PATTERNS)) {
    if (pattern.test(trimmed)) return key;
  }
  return null;
}

export async function parseResumeFile(file: File): Promise<Partial<ResumeData>> {
  const text = await extractText(file);
  return parseText(text);
}

async function extractText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "pdf") {
    return extractPdfText(file);
  } else if (ext === "docx") {
    return extractDocxText(file);
  }
  return "";
}

async function extractPdfText(file: File): Promise<string> {
  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const texts: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item: any) => ("str" in item ? item.str : ""))
        .join(" ");
      texts.push(pageText);
    }
    return texts.join("\n");
  } catch (e) {
    console.error("PDF parse error:", e);
    return "";
  }
}

async function extractDocxText(file: File): Promise<string> {
  try {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (e) {
    console.error("DOCX parse error:", e);
    return "";
  }
}

function parseText(text: string): Partial<ResumeData> {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const result: Partial<ResumeData> = {
    personalInfo: { name: "", title: "", email: "", phone: "", location: "", linkedin: "" },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    projects: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
  };

  // Extract contact info from first ~10 lines
  const headerLines = lines.slice(0, 10);
  const fullText = text;

  const emailMatch = fullText.match(EMAIL_RE);
  if (emailMatch) result.personalInfo!.email = emailMatch[0];

  const phoneMatch = fullText.match(PHONE_RE);
  if (phoneMatch) result.personalInfo!.phone = phoneMatch[0];

  const linkedinMatch = fullText.match(LINKEDIN_RE);
  if (linkedinMatch) result.personalInfo!.linkedin = linkedinMatch[0];

  // Name is usually first non-empty line before any section
  if (headerLines[0] && !EMAIL_RE.test(headerLines[0]) && !PHONE_RE.test(headerLines[0])) {
    result.personalInfo!.name = headerLines[0];
  }
  // Title is often the second line
  if (
    headerLines[1] &&
    !EMAIL_RE.test(headerLines[1]) &&
    !PHONE_RE.test(headerLines[1]) &&
    !LINKEDIN_RE.test(headerLines[1]) &&
    !detectSection(headerLines[1])
  ) {
    result.personalInfo!.title = headerLines[1];
  }

  // Parse sections
  type Section = { name: string; lines: string[] };
  const sections: Section[] = [];
  let currentSection: Section | null = null;

  for (const line of lines) {
    const sectionName = detectSection(line);
    if (sectionName) {
      currentSection = { name: sectionName, lines: [] };
      sections.push(currentSection);
    } else if (currentSection) {
      currentSection.lines.push(line);
    }
  }

  // Process each section
  for (const section of sections) {
    switch (section.name) {
      case "summary":
        result.summary = `<p>${section.lines.join(" ")}</p>`;
        break;

      case "skills": {
        const raw = section.lines.join(" ");
        const skills = raw
          .split(/[,•|·]/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0 && s.length < 40);
        result.skills = skills.slice(0, 30);
        break;
      }

      case "experience": {
        const entries = splitIntoEntries(section.lines);
        result.experience = entries.map((entry, i) => {
          const firstLine = entry[0] || "";
          const secondLine = entry[1] || "";
          const bulletLines = entry.slice(2).filter((l) => /^[-•·]/.test(l));

          // Try to parse date range from first or second line
          const dateMatch = (firstLine + " " + secondLine).match(
            /(\w+\s+\d{4}|\d{4})\s*[-–—to]+\s*(\w+\s+\d{4}|\d{4}|Present|Current)/i
          );

          return {
            id: `exp-import-${i}`,
            jobTitle: firstLine.replace(/\s+\d{4}.*/, "").trim(),
            company: secondLine.split(/[,|]/)[0].trim(),
            location: secondLine.includes(",") ? secondLine.split(",").slice(1).join(",").trim() : "",
            startDate: dateMatch ? dateMatch[1] : "",
            endDate: dateMatch ? (/(Present|Current)/i.test(dateMatch[2]) ? "" : dateMatch[2]) : "",
            current: dateMatch ? /(Present|Current)/i.test(dateMatch[2]) : false,
            achievements: linesToQuillHtml(bulletLines),
          };
        });
        break;
      }

      case "education": {
        const entries = splitIntoEntries(section.lines);
        result.education = entries.map((entry, i) => {
          const firstLine = entry[0] || "";
          const secondLine = entry[1] || "";
          const dateMatch = (firstLine + " " + secondLine).match(/\b(19|20)\d{2}\b/);
          const gpaMatch = (entry.join(" ")).match(/GPA[:\s]+([0-9.]+\s*\/\s*[0-9.]+|[0-9.]+)/i);

          return {
            id: `edu-import-${i}`,
            degree: firstLine.trim(),
            institution: secondLine.split(/[,|]/)[0].trim(),
            location: secondLine.includes(",") ? secondLine.split(",").slice(1).join(",").trim() : "",
            graduationDate: dateMatch ? dateMatch[0] : "",
            gpa: gpaMatch ? gpaMatch[1] : "",
          };
        });
        break;
      }

      case "certifications": {
        const entries = splitIntoEntries(section.lines);
        result.certifications = entries.map((entry, i) => {
          const dateMatch = entry.join(" ").match(/(\w+\s+)?\b(19|20)\d{2}\b/);
          return {
            id: `cert-import-${i}`,
            name: entry[0] || "",
            issuer: entry[1] || "",
            date: dateMatch ? dateMatch[0].trim() : "",
          };
        });
        break;
      }

      case "projects": {
        const entries = splitIntoEntries(section.lines);
        result.projects = entries.map((entry, i) => {
          const bulletLines = entry.filter((l) => /^[-•·]/.test(l));
          const techMatch = entry.join(" ").match(/(?:Tech(?:nologies)?|Stack|Built with)[:\s]+([^\n]+)/i);
          return {
            id: `proj-import-${i}`,
            name: entry[0] || "",
            technologies: techMatch ? techMatch[1].trim() : "",
            description: linesToQuillHtml(bulletLines),
          };
        });
        break;
      }
    }
  }

  return result;
}

// Split a section's lines into logical sub-entries (by blank-like separators or patterns)
function splitIntoEntries(lines: string[]): string[][] {
  const entries: string[][] = [];
  let current: string[] = [];

  for (const line of lines) {
    // A line that looks like a header (title case, no bullet, relatively short) starts a new entry
    const isHeader =
      !line.startsWith("-") &&
      !line.startsWith("•") &&
      line.length < 80 &&
      /[A-Z]/.test(line[0] || "");

    if (isHeader && current.length > 0 && current.some((l) => /^[-•·]/.test(l))) {
      entries.push(current);
      current = [line];
    } else {
      current.push(line);
    }
  }

  if (current.length > 0) entries.push(current);
  return entries.filter((e) => e.length > 0);
}
