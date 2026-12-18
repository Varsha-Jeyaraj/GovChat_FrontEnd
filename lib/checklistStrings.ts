import type { ChecklistState } from "@/types/api";

type ChecklistLanguage = "en" | "si" | "ta";

const STRINGS = {
  en: {
    todo: "To-Do",
    openTodo: "Open To-Do",
    hideTodo: "Hide To-Do",
    pathway: "Pathway",
    requiredDocsSummary: "Required Documents Summary",
    shareCopy: "Share / Copy Checklist",
    copied: "Copied for WhatsApp",
    docs: "Docs",
    allDone: "All steps completed",
    checkedByUser: "Manually checked by user",
    close: "Close To-Do checklist",
    print: "Print checklist",
    progress: (done: number, total: number) => `Progress: ${done} / ${total} completed`,
    markStep: (title: string, complete: boolean) =>
      `Mark ${title} as ${complete ? "complete" : "incomplete"}`,
  },
  si: {
    todo: "කළ යුතු දේ",
    openTodo: "ලැයිස්තුව විවෘත කරන්න",
    hideTodo: "ලැයිස්තුව සඟවන්න",
    pathway: "ක්‍රමය",
    requiredDocsSummary: "අවශ්‍ය ලේඛන සාරාංශය",
    shareCopy: "ලැයිස්තුව බෙදාගන්න / පිටපත් කරන්න",
    copied: "WhatsApp සඳහා පිටපත් කළා",
    docs: "ලේඛන",
    allDone: "සියලු පියවර සම්පූර්ණයි",
    checkedByUser: "ඔබ විසින් සලකුණු කළා",
    close: "ලැයිස්තුව වසන්න",
    print: "ලැයිස්තුව මුද්‍රණය කරන්න",
    progress: (done: number, total: number) => `ප්‍රගතිය: ${total} න් ${done}ක් සම්පූර්ණයි`,
    markStep: (title: string, complete: boolean) =>
      `${title} ${complete ? "සම්පූර්ණ" : "අසම්පූර්ණ"} ලෙස සලකුණු කරන්න`,
  },
  ta: {
    todo: "செய்ய வேண்டியவை",
    openTodo: "பட்டியலைத் திற",
    hideTodo: "பட்டியலை மறை",
    pathway: "வழிமுறை",
    requiredDocsSummary: "தேவையான ஆவணங்களின் சுருக்கம்",
    shareCopy: "பட்டியலைப் பகிர் / நகலெடு",
    copied: "WhatsApp-க்கு நகலெடுக்கப்பட்டது",
    docs: "ஆவணங்கள்",
    allDone: "அனைத்துப் படிகளும் முடிந்தன",
    checkedByUser: "நீங்கள் குறித்தது",
    close: "பட்டியலை மூடு",
    print: "பட்டியலை அச்சிடு",
    progress: (done: number, total: number) => `முன்னேற்றம்: ${total} இல் ${done} முடிந்தது`,
    markStep: (title: string, complete: boolean) =>
      `${title} ${complete ? "முடிந்ததாக" : "முடியாததாக"}க் குறி`,
  },
} satisfies Record<ChecklistLanguage, unknown>;

/** Identifies a list on the client (the mock API sends no checklist_id). */
export function checklistKey(
  checklist?: Pick<ChecklistState, "checklist_id" | "workflow_id"> | null
): string | undefined {
  return checklist ? checklist.checklist_id ?? checklist.workflow_id : undefined;
}

/** Fixed To-Do labels in the checklist's language (the backend sends the steps already translated). */
export function checklistStrings(checklist?: Pick<ChecklistState, "language"> | null) {
  return STRINGS[checklist?.language ?? "en"] ?? STRINGS.en;
}
