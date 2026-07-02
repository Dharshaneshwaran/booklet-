// Thin HTTP client for the NestJS backend at NEXT_PUBLIC_API_URL.
// Every dashboard action goes through here so we can wire real persistence.

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ------------------------ Cover / Project shapes ------------------------

export interface CoverData {
  title?: string;
  subtitle?: string;
  author?: string;
  institution?: string;
  style?: string;
  color?: string;
  font?: string;
  align?: string;
  glow?: boolean;
  blur?: boolean;
  overlay?: boolean;
  shadow?: boolean;
  bgEnhance?: boolean;
  bgGrad?: string;
  customImage?: string;
  customTextColor?: string;
  titleFontSize?: number;
  titleYPos?: number;
  blurIntensity?: number;
  overlayOpacity?: number;
}

export interface ProjectSummary {
  id: string;
  name: string;
  articleTitle: string;
  currentStep: number;
  currentStage: number;
  wordCount: number;
  sizeKb: number;
  createdAt: string;
  updatedAt: string;
}

export interface Project extends ProjectSummary {
  articleText: string;
  images: string[];
  coverData: CoverData | null;
  layout?: LayoutDoc | null;
}

export interface CreateProjectInput {
  name: string;
  articleTitle?: string;
  articleText?: string;
  images?: string[];
  coverData?: CoverData | null;
  currentStep?: number;
  currentStage?: number;
  wordCount?: number;
  sizeKb?: number;
}

export type UpdateProjectInput = Partial<CreateProjectInput>;

// ------------------------ AI Layout shapes ------------------------

export type LayoutBlockType =
  | "title"
  | "subtitle"
  | "byline"
  | "lead"
  | "heading"
  | "subheading"
  | "body"
  | "list"
  | "table"
  | "quote"
  | "callout"
  | "image"
  | "stat"
  | "stat-group"
  | "divider"
  | "toc"
  | "toc-item";

export interface LayoutBlock {
  type: LayoutBlockType;
  text?: string;
  imageIndex?: number;
  caption?: string;
  label?: string;
  value?: string;
  items?: Array<{ page: number; label: string }>;
  listItems?: string[];
  tableHeader?: string[];
  tableRows?: string[][];
  badge?: string;
  emphasis?: "primary" | "secondary" | "accent";
  align?: "left" | "center" | "right";
}

export type MediaLayout = "image-left" | "image-right" | "full-bleed" | "grid" | "standard";

export interface LayoutPage {
  role: "cover" | "toc" | "content" | "gallery" | "references";
  columns: 1 | 2;
  background?: "light";
  mediaLayout?: MediaLayout;
  blocks: LayoutBlock[];
}

export interface LayoutDoc {
  articleTitle: string;
  articleSubtitle?: string;
  author?: string;
  institution?: string;
  theme: { primary: string; secondary: string; accent: string; background: "light" };
  pages: LayoutPage[];
  generatedBy: string;
  generatedAt: string;
}

export interface GenerateLayoutInput {
  articleTitle: string;
  articleText: string;
  imageCount?: number;
  imageHints?: string[];
  projectId?: string;
}

// ------------------------ Insights / Grammar / Chat ------------------------

export interface KeywordStat {
  phrase: string;
  count: number;
  densityPct: number;
}

export interface InsightsResult {
  wordCount: number;
  charCount: number;
  sentenceCount: number;
  paragraphCount: number;
  readingTimeMin: number;
  readabilityScore: number;
  gunningFog: number;
  grammarScore: number;
  grammarIssueCount: number;
  academicScore: number;
  seoScore: number;
  aiAuthorshipRiskPct: number;
  plagiarismRiskPct: number;
  keywords: KeywordStat[];
  titles: string[];
  citations: string[];
}

export interface GrammarIssue {
  id: string;
  line: number;
  offset: number;
  original: string;
  suggested: string;
  type: "grammar" | "style" | "vocabulary" | "flow";
  reason: string;
  explanation: string;
}

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatReply {
  reply: string;
  model: string;
  error?: string;
}

// ------------------------ Templates ------------------------

export interface Template {
  id: string;
  title: string;
  description: string;
  body: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTemplateInput {
  title: string;
  description?: string;
  body?: string;
  sortOrder?: number;
}

export type UpdateTemplateInput = Partial<CreateTemplateInput>;

// ------------------------ HTTP core ------------------------

export class ApiError extends Error {
  status: number;
  offline: boolean;
  constructor(message: string, status: number, offline = false) {
    super(message);
    this.status = status;
    this.offline = offline;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new ApiError(
      `Backend unreachable at ${API_URL}. Start it with \`npm run start:dev\` in /backend. (${msg})`,
      0,
      true,
    );
  }
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      if (body?.message)
        msg = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    } catch {
      /* ignore */
    }
    throw new ApiError(`API ${path}: ${msg}`, res.status, false);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ------------------------ Public APIs ------------------------

export const projectsApi = {
  list(): Promise<ProjectSummary[]> {
    return request<ProjectSummary[]>("/projects");
  },
  get(id: string): Promise<Project> {
    return request<Project>(`/projects/${id}`);
  },
  create(input: CreateProjectInput): Promise<Project> {
    return request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: UpdateProjectInput): Promise<Project> {
    return request<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return request<{ id: string; deleted: boolean }>(`/projects/${id}`, {
      method: "DELETE",
    });
  },
};

export const templatesApi = {
  list(): Promise<Template[]> {
    return request<Template[]>("/templates");
  },
  get(id: string): Promise<Template> {
    return request<Template>(`/templates/${id}`);
  },
  create(input: CreateTemplateInput): Promise<Template> {
    return request<Template>("/templates", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  update(id: string, input: UpdateTemplateInput): Promise<Template> {
    return request<Template>(`/templates/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return request<{ id: string; deleted: boolean }>(`/templates/${id}`, {
      method: "DELETE",
    });
  },
};

export const aiApi = {
  generateLayout(input: GenerateLayoutInput): Promise<LayoutDoc> {
    return request<LayoutDoc>("/ai/layout", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  insights(articleText: string): Promise<InsightsResult> {
    return request<InsightsResult>("/ai/insights", {
      method: "POST",
      body: JSON.stringify({ articleText }),
    });
  },
  grammar(articleText: string): Promise<{ issues: GrammarIssue[] }> {
    return request<{ issues: GrammarIssue[] }>("/ai/grammar", {
      method: "POST",
      body: JSON.stringify({ articleText }),
    });
  },
  chat(messages: ChatMessage[], articleText?: string): Promise<ChatReply> {
    return request<ChatReply>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ messages, articleText }),
    });
  },
};
