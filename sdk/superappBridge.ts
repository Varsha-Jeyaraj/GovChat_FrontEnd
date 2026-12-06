import { ChecklistState, LanguageCode } from "@/types/api";

export interface CivicInitPayload {
  theme?: "light" | "dark";
  language?: LanguageCode;
  userToken?: string;
  initialDomain?: string;
}

export type PluginToHostEvent =
  | { type: "CIVIC_READY"; payload: { version: string } }
  | {
      type: "CIVIC_CHECKLIST_UPDATED";
      payload: {
        session_id: string;
        workflow_id: string;
        completed_count: number;
        total_count: number;
        steps: ChecklistState["steps"];
      };
    }
  | { type: "CIVIC_OPEN_EXTERNAL_URL"; payload: { url: string } };

export type HostToPluginEvent = {
  type: "CIVIC_INIT";
  payload: CivicInitPayload;
};

export function isEmbeddedInHost(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function postToSuperappHost(event: PluginToHostEvent): void {
  if (typeof window === "undefined") return;
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(event, "*");
  }
}

export function emitCivicReady(): void {
  postToSuperappHost({
    type: "CIVIC_READY",
    payload: { version: "1.0.0" },
  });
}

export function emitChecklistUpdated(
  sessionId: string,
  state: ChecklistState
): void {
  postToSuperappHost({
    type: "CIVIC_CHECKLIST_UPDATED",
    payload: {
      session_id: sessionId,
      workflow_id: state.workflow_id,
      completed_count: state.completed_count,
      total_count: state.total_count,
      steps: state.steps,
    },
  });
}

export function openOfficialExternalUrl(url: string): void {
  if (isEmbeddedInHost()) {
    postToSuperappHost({
      type: "CIVIC_OPEN_EXTERNAL_URL",
      payload: { url },
    });
  }
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

export function subscribeToSuperappInit(
  handler: (payload: CivicInitPayload) => void
): () => void {
  if (typeof window === "undefined") return () => {};
  const listener = (evt: MessageEvent) => {
    const data = evt.data as Partial<HostToPluginEvent> | undefined;
    if (data && data.type === "CIVIC_INIT" && data.payload) {
      handler(data.payload);
    }
  };
  window.addEventListener("message", listener);
  return () => window.removeEventListener("message", listener);
}
