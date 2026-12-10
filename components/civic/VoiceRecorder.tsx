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
import { LanguageCode } from "@/types/api";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  language: LanguageCode;
  disabled?: boolean;
  /** Transcribe only (no answer is generated or saved until the user confirms). */
  onTranscribe: (audio: Blob, language: LanguageCode) => Promise<string>;
  /** Send the confirmed (possibly edited) transcript once, as a voice turn. */
  onSendTranscript: (transcript: string) => void;
}

type VoiceStage = "idle" | "recording" | "transcribing" | "confirm_transcript";

export function VoiceRecorder({
  language,
  disabled = false,
  onTranscribe,
  onSendTranscript,
}: VoiceRecorderProps) {
  const [stage, setStage] = useState<VoiceStage>("idle");
  const [seconds, setSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [editableTranscript, setEditableTranscript] = useState("");
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      previewAudioRef.current?.pause();
    };
  }, []);

  // Release the previous recording's object URL whenever it is replaced or cleared.
  useEffect(() => {
    return () => {
      if (recordingUrl) URL.revokeObjectURL(recordingUrl);
    };
  }, [recordingUrl]);

  const stopPreview = () => {
    previewAudioRef.current?.pause();
    previewAudioRef.current = null;
    setIsPlayingPreview(false);
  };

  const resetTranscript = () => {
    stopPreview();
    setStage("idle");
    setEditableTranscript("");
    setRecordingUrl(null);
  };

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const startRecording = async () => {
    setMicError(null);
    stopPreview();
    setRecordingUrl(null);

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
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setRecordingUrl(URL.createObjectURL(blob));
        setStage("transcribing");
        try {
          const transcript = await onTranscribe(blob, language);
          setEditableTranscript(transcript);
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
    onSendTranscript(text);
    resetTranscript();
  };

  // Replay the citizen's own recording so they can compare it with the transcript.
  const playRecording = () => {
    if (isPlayingPreview) {
      stopPreview();
      return;
    }
    if (!recordingUrl) return;
    const audio = new Audio(recordingUrl);
    previewAudioRef.current = audio;
    audio.onended = () => setIsPlayingPreview(false);
    audio.onerror = () => setIsPlayingPreview(false);
    setIsPlayingPreview(true);
    audio.play().catch(() => setIsPlayingPreview(false));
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
              onClick={resetTranscript}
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
              {recordingUrl && (
              <button
                type="button"
                onClick={playRecording}
                title={isPlayingPreview ? "Stop audio" : "Replay your recording"}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface border border-outline-variant text-xs font-medium text-on-surface hover:bg-surface-container cursor-pointer"
              >
                {isPlayingPreview ? (
                  <Pause className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Play className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{isPlayingPreview ? "Stop" : "Replay"}</span>
              </button>
              )}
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
