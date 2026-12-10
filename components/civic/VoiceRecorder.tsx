"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2, Mic, X } from "lucide-react";
import { toast } from "sonner";
import { LanguageCode } from "@/types/api";
import { cn } from "@/lib/utils";

interface VoiceRecorderProps {
  language: LanguageCode;
  disabled?: boolean;
  /** Transcribe audio into text placed straight into the main chat input. */
  onTranscribe: (audio: Blob, language: LanguageCode) => Promise<string>;
  /** Called with the transcribed text so the parent inserts it into the main input box. */
  onTranscriptReady: (transcript: string) => void;
  /** Notifies ChatPane when recording starts/stops so it can swap to inline dictation UI. */
  onRecordingStateChange?: (isRecording: boolean) => void;
}

type VoiceStage = "idle" | "recording" | "transcribing";

const WAVE_BARS = [0.45, 0.85, 0.6, 1, 0.7, 0.9, 0.5, 0.8, 0.55];

export function VoiceRecorder({
  language,
  disabled = false,
  onTranscribe,
  onTranscriptReady,
  onRecordingStateChange,
}: VoiceRecorderProps) {
  const [stage, setStage] = useState<VoiceStage>("idle");
  const [seconds, setSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const cancelledRef = useRef(false);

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

  const setRecordingStage = (next: VoiceStage) => {
    setStage(next);
    onRecordingStateChange?.(next === "recording");
  };

  const startRecording = async () => {
    if (disabled || stage !== "idle") return;
    cancelledRef.current = false;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      const sample =
        language === "si"
          ? "තාත්තා නිවසේදී නැති වුණා, ග්‍රාම නිලධාරී ළඟට යන්න ඕනෑද?"
          : "thaththa nathi una, grama sevaka lagata yanna onada?";
      toast.info("Microphone unavailable — sample text placed in input.");
      onTranscriptReady(sample);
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
        if (cancelledRef.current) {
          setRecordingStage("idle");
          return;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setRecordingStage("transcribing");
        try {
          const transcript = await onTranscribe(blob, language);
          if (transcript.trim()) {
            onTranscriptReady(transcript.trim());
          } else {
            toast.info("No speech detected. Try speaking clearly.");
          }
        } catch {
          toast.error("Could not transcribe audio. Please type your question.");
        } finally {
          setRecordingStage("idle");
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setSeconds(0);
      setRecordingStage("recording");
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      toast.warning("Microphone access denied — sample placed in input.");
      onTranscriptReady(
        "thaththa nathi una, grama sevaka lagata yanna onada?"
      );
    }
  };

  const cancelRecording = () => {
    cancelledRef.current = true;
    stopTimer();
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      streamRef.current?.getTracks().forEach((tr) => tr.stop());
      setRecordingStage("idle");
    }
  };

  const confirmRecording = () => {
    cancelledRef.current = false;
    stopTimer();
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      setRecordingStage("idle");
    }
  };

  const formattedTime = `0:${String(seconds).padStart(2, "0")}`;

  if (stage === "recording") {
    return (
      <div className="w-full flex items-center justify-between gap-3 px-2 py-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-error" />
          </span>
          <span className="text-xs font-semibold text-primary">Listening</span>
          <span className="font-mono text-xs tabular-nums text-on-surface-variant">
            {formattedTime}
          </span>
        </div>

        {/* Subtle animated audio waveform */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center gap-1 h-6 flex-1 justify-center max-w-[180px]"
        >
          {WAVE_BARS.map((heightRatio, idx) => (
            <motion.span
              key={idx}
              className="w-1 rounded-full bg-secondary/75"
              animate={{
                height: [6, Math.round(heightRatio * 20), 8],
              }}
              transition={{
                duration: 0.9,
                repeat: Infinity,
                ease: "easeInOut",
                delay: idx * 0.08,
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={cancelRecording}
            aria-label="Cancel voice recording"
            title="Cancel"
            className="w-9 h-9 rounded-full border border-outline-variant bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={confirmRecording}
            aria-label="Transcribe voice to input"
            title="Done speaking"
            className="w-9 h-9 rounded-full bg-primary text-on-primary hover:bg-secondary flex items-center justify-center transition-colors cursor-pointer shadow-xs"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled || stage === "transcribing"}
      onClick={startRecording}
      aria-label={
        stage === "transcribing" ? "Transcribing voice..." : "Dictate voice"
      }
      title={
        stage === "transcribing"
          ? "Transcribing voice..."
          : "Voice dictation (EN / SI / TA / SinGlish)"
      }
      className={cn(
        "w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-45 shrink-0",
        stage === "transcribing"
          ? "bg-primary-container text-primary"
          : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
      )}
    >
      {stage === "transcribing" ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : (
        <Mic className="w-[18px] h-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
