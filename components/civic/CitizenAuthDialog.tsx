"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { civicClient } from "@/api/client";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";

export type AuthMode = "signin" | "register";

interface CitizenAuthDialogProps {
  open: boolean;
  mode: AuthMode;
  onOpenChange: (open: boolean) => void;
  onModeChange: (mode: AuthMode) => void;
  onSuccess?: () => void;
}

const SMOOTH_EASE = [0.22, 1, 0.36, 1] as const;

/** Clean ChatGPT-style centered sign-in and account registration modal with smooth grow/shrink transitions. */
export function CitizenAuthDialog({
  open,
  mode,
  onOpenChange,
  onModeChange,
  onSuccess,
}: CitizenAuthDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setError(null);
    setSubmitting(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const handleModeSwitch = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    setError(null);
    onModeChange(nextMode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === "register") {
      if (!trimmedName) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters long.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        await civicClient.citizenRegister({
          name: trimmedName,
          email: trimmedEmail,
          password,
        });
        toast.success("Account created — welcome to GovCompass LK!");
      } else {
        await civicClient.citizenLogin({
          email: trimmedEmail,
          password,
        });
        toast.success("Signed in successfully");
      }
      resetForm();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not authenticate. Please check your details and try again."
      );
      setSubmitting(false);
    }
  };

  const hasMinLength = password.length >= 8;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[400px] rounded-3xl p-0 border-outline-variant bg-surface shadow-[0_24px_64px_-16px_rgba(23,37,84,0.26)] overflow-hidden">
        <motion.div
          layout
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.28,
            ease: SMOOTH_EASE,
            layout: { duration: 0.34, ease: SMOOTH_EASE },
          }}
          className="p-6 sm:p-7"
        >
          {/* Centered Brand & Headline */}
          <DialogHeader className="items-center text-center gap-2 pt-1">
            <BrandLogo size="lg" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18, ease: SMOOTH_EASE }}
                className="flex flex-col gap-1 items-center"
              >
                <DialogTitle className="font-headline text-xl font-bold text-primary text-center">
                  {mode === "signin" ? "Welcome back" : "Create your account"}
                </DialogTitle>
                <DialogDescription className="text-xs text-on-surface-variant text-center max-w-[290px]">
                  {mode === "signin"
                    ? "Sign in to access your saved chats & checklists."
                    : "Your current browser chats will move into your account."}
                </DialogDescription>
              </motion.div>
            </AnimatePresence>
          </DialogHeader>

          {/* Form Body — padding is inside animated wrappers so flex gap never jumps */}
          <form onSubmit={handleSubmit} className="flex flex-col mt-5">
            <AnimatePresence initial={false}>
              {error && (
                <motion.div
                  key="auth-error"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{
                    height: { duration: 0.26, ease: SMOOTH_EASE },
                    opacity: { duration: 0.2, ease: "easeOut" },
                  }}
                  className="overflow-hidden"
                >
                  <div className="pb-3.5">
                    <div
                      role="alert"
                      className="flex items-start gap-2 px-3.5 py-2.5 rounded-2xl bg-error-container text-on-error-container border border-error/20 text-xs font-medium"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{error}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0, y: -4 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -4 }}
                  transition={{
                    height: { duration: 0.34, ease: SMOOTH_EASE },
                    opacity: { duration: 0.22, ease: "easeOut" },
                    y: { duration: 0.28, ease: SMOOTH_EASE },
                  }}
                  className="overflow-hidden"
                >
                  <div className="pb-3.5">
                    <div className="relative flex items-center">
                      <User
                        className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none"
                        aria-hidden="true"
                      />
                      <Input
                        type="text"
                        required
                        autoComplete="name"
                        aria-label="Full name"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="h-12 pl-11 rounded-2xl bg-surface-container-low/80 text-[16px] sm:text-sm"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="pb-3.5">
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type="email"
                  required
                  autoComplete="email"
                  aria-label="Email address"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 pl-11 rounded-2xl bg-surface-container-low/80 text-[16px] sm:text-sm"
                />
              </div>
            </div>

            <div className="pb-4">
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 text-on-surface-variant absolute left-4 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={mode === "register" ? 8 : undefined}
                  autoComplete={
                    mode === "register" ? "new-password" : "current-password"
                  }
                  aria-label="Password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 pl-11 pr-11 rounded-2xl bg-surface-container-low/80 text-[16px] sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {mode === "register" && (
                  <motion.div
                    key="pw-hint"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{
                      height: { duration: 0.28, ease: SMOOTH_EASE },
                      opacity: { duration: 0.2, ease: "easeOut" },
                    }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-1.5 px-1 pt-2 text-[11.5px]">
                      <CheckCircle2
                        className={cn(
                          "w-3.5 h-3.5 transition-colors",
                          hasMinLength
                            ? "text-success"
                            : "text-on-surface-variant/45"
                        )}
                        aria-hidden="true"
                      />
                      <span
                        className={cn(
                          "transition-colors",
                          hasMinLength
                            ? "text-success font-medium"
                            : "text-on-surface-variant"
                        )}
                      >
                        At least 8 characters
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full text-sm font-semibold shadow-xs"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {submitting
                  ? mode === "signin"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "signin"
                    ? "Continue"
                    : "Create account"}
              </span>
            </Button>
          </form>

          {/* Divider + Google Login UI */}
          <div className="relative my-4 flex items-center">
            <span className="flex-1 border-t border-outline-variant/80" />
            <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
              or
            </span>
            <span className="flex-1 border-t border-outline-variant/80" />
          </div>

          <button
            type="button"
            onClick={() =>
              toast.info("Google sign-in is a UI preview — please use email above.")
            }
            className="w-full h-11 rounded-full bg-surface border border-outline-variant hover:bg-surface-container-low hover:border-outline text-on-surface text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Bottom Mode Switch */}
          <div className="mt-4 pt-4 border-t border-outline-variant/70 text-center text-xs text-on-surface-variant">
            {mode === "signin" ? (
              <span>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => handleModeSwitch("register")}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Sign up
                </button>
              </span>
            ) : (
              <span>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => handleModeSwitch("signin")}
                  className="font-semibold text-primary hover:underline cursor-pointer"
                >
                  Log in
                </button>
              </span>
            )}
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
