"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  X,
} from "lucide-react";
import { LanguageCode, VoiceTurnResponse } from "@/types/api";
import { civicClient } from "@/api/client";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  sessionId: string;
  language: LanguageCode;
  disabled?: boolean;
  onVoiceTurnComplete: (transcript: string, result: VoiceTurnResponse) => void;
  onSendEditedTranscript: (transcript: string) => void;
}

type VoiceStage = "idle" | "recording" | "transcribing" | "confirm_transcript";

export function VoiceRecorder({
  sessionId,
  language,
  disabled = false,
  onVoiceTurnComplete,
  onSendEditedTranscript,
}: VoiceRecorderProps) {
  const [stage, setStage] = useState<VoiceStage>("idle");
  const [seconds, setSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [editableTranscript, setEditableTranscript] = useState("");
  const [originalTranscript, setOriginalTranscript] = useState("");
  const [pendingVoiceResult, setPendingVoiceResult] =
    useState<VoiceTurnResponse | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    setMicError(null);
    setPendingVoiceResult(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      const sample =
        language === "si"
          ? "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?"
          : "thaththa nathi una, grama sevaka lagata yanna onada?";
      setMicError(
        "Microphone unavailable in this browser. Using editable voice transcript preview."
      );
      setOriginalTranscript("");
      setEditableTranscript(sample);
      setStage("confirm_transcript");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setStage("transcribing");
        try {
          const turn = await civicClient.sendVoiceTurn(
            sessionId,
            blob,
            language
          );
          setPendingVoiceResult(turn);
          setOriginalTranscript(turn.transcript);
          setEditableTranscript(turn.transcript);
          setStage("confirm_transcript");
        } catch {
          setMicError("Could not transcribe audio. Please type your question.");
          setStage("idle");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setStage("recording");
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError(
        "Microphone permission denied — you can edit this voice sample or type directly."
      );
      setOriginalTranscript("");
      setEditableTranscript("thaththa nathi una, grama sevaka lagata yanna onada?");
      setStage("confirm_transcript");
    }
  };

  const stopRecording = () => {
    stopTimer();
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      setStage("idle");
    }
  };

  const confirmAndSend = () => {
    const text = editableTranscript.trim();
    if (!text) return;

    if (pendingVoiceResult && text === originalTranscript.trim()) {
      onVoiceTurnComplete(text, pendingVoiceResult);
    } else {
      onSendEditedTranscript(text);
    }

    setStage("idle");
    setPendingVoiceResult(null);
    setOriginalTranscript("");
    setEditableTranscript("");
  };

  const playTranscriptAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (isPlayingPreview) {
      window.speechSynthesis.cancel();
      setIsPlayingPreview(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(editableTranscript);
    u.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-US";
    u.rate = 0.92;
    u.onend = () => setIsPlayingPreview(false);
    u.onerror = () => setIsPlayingPreview(false);
    setIsPlayingPreview(true);
    window.speechSynthesis.speak(u);
  };

  const formattedTime = `0:${String(seconds).padStart(2, "0")}`;

  return (
    <div className="flex flex-col gap-2">
      {/* Editable Transcript Confirmation Strip */}
      {stage === "confirm_transcript" && (
        <div className="rounded-xl bg-primary-container/70 border border-secondary/30 p-3 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-primary flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
              <span>
                Edit transcript before sending (Sinhala / Tamil / SinGlish):
              </span>
            </span>
            <button
              type="button"
              onClick={() => {
                setStage("idle");
                setPendingVoiceResult(null);
                setEditableTranscript("");
              }}
              aria-label="Discard transcript"
              className="text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {micError && <p className="text-[11px] text-warning">{micError}</p>}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="text"
              value={editableTranscript}
              onChange={(e) => setEditableTranscript(e.target.value)}
              className="flex-1 rounded-lg border border-outline-variant bg-surface px-3 py-2 text-[16px] sm:text-xs text-on-surface focus:border-secondary focus:outline-none"
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={playTranscriptAudio}
                title={isPlayingPreview ? "Stop audio" : "Replay"}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container cursor-pointer"
              >
                {isPlayingPreview ? (
                  <Pause className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{isPlayingPreview ? "Stop" : "Replay"}</span>
              </button>
              <button
                type="button"
                onClick={confirmAndSend}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary text-on-primary hover:bg-secondary text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send Voice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mic Button */}
      <div className="inline-flex items-center gap-1.5">
        {stage === "recording" ? (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-error text-on-error text-xs font-semibold animate-pulse cursor-pointer"
          >
            <Square className="w-3 h-3 fill-current" aria-hidden="true" />
            <span>Stop ({formattedTime})</span>
          </button>
        ) : stage === "transcribing" ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container text-secondary text-xs font-semibold">
            <RotateCcw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Transcribing...</span>
          </span>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={startRecording}
            aria-label="Push-to-talk voice recorder"
            title="Push-to-talk voice input (EN / SI / TA / SinGlish)"
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface text-xs font-medium transition-colors cursor-pointer disabled:opacity-40"
            )}
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Voice</span>
          </button>
        )}
      </div>
    </div>
  );
}
