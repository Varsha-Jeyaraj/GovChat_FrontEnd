export type Language = "en" | "si" | "ta";

export type TopicId =
  | "government"
  | "laws"
  | "health"
  | "education"
  | "economy"
  | "agriculture"
  | "transport"
  | "heritage";

export type SourceType =
  | "Gazette"
  | "Circular"
  | "Official Website"
  | "PDF"
  | "Statistical Report"
  | "Act / Regulation";

export type SourceStatus = "verified" | "outdated" | "unavailable";

export interface DocumentPreviewPage {
  pageNumber: number;
  heading: string;
  paragraphs: string[];
}

export interface OfficialSource {
  id: string;
  title: Record<Language, string>;
  institution: Record<Language, string>;
  sourceType: SourceType;
  publishedDate: string;
  lastVerifiedDate: string;
  originalLanguage: Language;
  availableLanguages: Language[];
  domain: string;
  url: string;
  status: SourceStatus;
  statusNote?: Record<Language, string>;
  documentCode?: string;
  fileSize?: string;
  pageCount?: number;
  previewContent: Record<Language, DocumentPreviewPage[]>;
}

export interface StructuredTable {
  headers: string[];
  rows: string[][];
}

export interface StructuredSection {
  heading: string;
  paragraphs?: string[];
  orderedSteps?: { title?: string; text: string }[];
  bullets?: { label?: string; text: string }[];
  table?: StructuredTable;
}

export interface NoticeBanner {
  type: "info" | "warning" | "outdated" | "unavailable";
  title: string;
  message: string;
}

export interface AssistantMessageData {
  state: "verified" | "outdated" | "no_reliable_info";
  translatedFrom?: Language;
  summary: string;
  sections: StructuredSection[];
  notice?: NoticeBanner;
  sources: OfficialSource[];
  followUps: string[];
  ttsText: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  timestamp: string;
  userText?: Record<Language, string>;
  rawUserText?: string;
  attachmentName?: string;
  assistantContent?: Record<Language, AssistantMessageData>;
}

export interface Conversation {
  id: string;
  title: Record<Language, string>;
  dateGroup: "Today" | "Yesterday" | "Previous 7 Days";
  saved: boolean;
  topic?: TopicId;
  preferredLanguage: Language;
  messages: ChatMessage[];
  updatedLabel: string;
}

export interface SuggestedQuestionCard {
  id: string;
  topic: TopicId;
  iconName:
    | "id-card"
    | "graduation-cap"
    | "hospital"
    | "scale"
    | "sprout"
    | "car"
    | "bar-chart-3"
    | "landmark";
  categoryLabel: Record<Language, string>;
  question: Record<Language, string>;
  responseKey: string;
}

export interface TopicInfo {
  id: TopicId;
  iconName:
    | "building-2"
    | "scale"
    | "heart-pulse"
    | "graduation-cap"
    | "trending-up"
    | "sprout"
    | "train-front"
    | "compass";
  label: Record<Language, string>;
  description: Record<Language, string>;
  officialPortals: string[];
  starterQuestions: Record<Language, string[]>;
}

export interface PublicNotice {
  id: string;
  title: Record<Language, string>;
  institution: Record<Language, string>;
  date: string;
  type: "Gazette" | "Circular" | "Notice";
  sourceId: string;
  askQuestion: Record<Language, string>;
}

export interface TrendingQuestion {
  id: string;
  topic: TopicId;
  question: Record<Language, string>;
  responseKey: string;
}
