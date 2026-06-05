import { ResumeData, DEFAULT_SECTION_ORDER, EMPTY_RESUME } from "../types";

export const STORAGE_KEY = "resume-builder-v2";

export const DEMO_DATA: ResumeData = {
  personalInfo: {
    name: "Alex Morgan",
    title: "Senior Software Engineer",
    email: "alex.morgan@email.com",
    phone: "+1 (415) 555-0192",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/alexmorgan",
    website: "alexmorgan.dev",
  },
  summary:
    "<p>Full-stack software engineer with <strong>6+ years of experience</strong> building scalable web applications and distributed systems. Proven track record of leading cross-functional teams, reducing infrastructure costs, and shipping products used by millions.</p>",
  experience: [
    {
      id: "exp-1",
      jobTitle: "Senior Software Engineer",
      company: "Stripe",
      location: "San Francisco, CA",
      startDate: "Mar 2022",
      endDate: "",
      current: true,
      achievements:
        "<ul><li>Architected a real-time payment reconciliation pipeline processing $2B+ in daily transactions with 99.99% uptime</li><li>Reduced API p99 latency by 38% by migrating critical services from Rails to Go microservices</li><li>Led a team of 6 engineers to deliver Stripe's fraud detection v3, cutting false positives by 22%</li></ul>",
    },
    {
      id: "exp-2",
      jobTitle: "Software Engineer II",
      company: "Airbnb",
      location: "San Francisco, CA",
      startDate: "Jun 2019",
      endDate: "Feb 2022",
      current: false,
      achievements:
        "<ul><li>Built the host onboarding flow serving 500K+ new hosts per year using React and GraphQL</li><li>Optimized database query plans across 12 high-traffic endpoints, reducing load by 45%</li><li>Collaborated with design and product to ship the redesigned search experience, improving conversion by 17%</li></ul>",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "Bachelor of Science in Computer Science",
      institution: "University of California, Berkeley",
      location: "Berkeley, CA",
      graduationDate: "May 2017",
      gpa: "3.87 / 4.0",
    },
  ],
  skills: ["Go", "TypeScript", "Python", "React", "Node.js", "GraphQL", "AWS", "Kubernetes", "Docker", "PostgreSQL", "Redis"],
  certifications: [
    { id: "cert-1", name: "AWS Certified Solutions Architect – Professional", issuer: "Amazon Web Services", date: "Jan 2024" },
  ],
  projects: [
    {
      id: "proj-1",
      name: "OpenTrace",
      technologies: "Go, React, PostgreSQL, Docker",
      url: "github.com/alexmorgan/opentrace",
      description:
        "<ul><li>Open-source distributed tracing tool with 2.4K GitHub stars and 180+ contributors worldwide</li><li>Supports OpenTelemetry-compatible spans with a real-time flamegraph UI</li></ul>",
    },
  ],
  sectionOrder: [...DEFAULT_SECTION_ORDER],
};

// ── Storage availability check ───────────────────────────────────────────────
export function isStorageAvailable(): boolean {
  try {
    const test = "__storage_test__";
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

export function loadFromStorage(): ResumeData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as ResumeData;
      if (!parsed.sectionOrder) parsed.sectionOrder = [...DEFAULT_SECTION_ORDER];
      // Migrate: add website to personalInfo if missing
      if (!("website" in parsed.personalInfo)) {
        (parsed.personalInfo as any).website = "";
      }
      // Migrate: add url to each project if missing
      if (Array.isArray(parsed.projects)) {
        parsed.projects = parsed.projects.map((p) =>
          "url" in p ? p : { ...p, url: "" }
        );
      }
      return parsed;
    }
  } catch {
    // JSON parse error or storage unavailable — fall through to default
  }
  return DEMO_DATA;
}

// Debounce timer handle
let _saveTimer: ReturnType<typeof setTimeout> | null = null;

export function saveToStorage(data: ResumeData) {
  if (_saveTimer) clearTimeout(_saveTimer);
  _saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e: any) {
      // QuotaExceededError — nothing we can do silently; caller handles the banner
      if (e?.name === "QuotaExceededError" || e?.code === 22) {
        window.dispatchEvent(new CustomEvent("storage-quota-exceeded"));
      }
    }
  }, 400);
}

export function clearStorage() {
  if (_saveTimer) clearTimeout(_saveTimer);
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
