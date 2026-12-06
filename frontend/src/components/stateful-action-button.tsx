"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, Send } from "lucide-react";
import styles from "./stateful-action-button.module.css";

type ActionOutcome = "success" | "error";
type ActionState = "idle" | "loading" | "success" | "error";

interface StatefulActionButtonProps {
  outcome: ActionOutcome;
  label?: string;
  disabled?: boolean;
}

const statusLabels: Record<ActionState, string> = {
  idle: "",
  loading: "Sending...",
  success: "Sent",
  error: "Try again",
};

const announcements: Record<ActionState, string> = {
  idle: "",
  loading: "Action in progress.",
  success: "Action completed successfully.",
  error: "Action failed. You can try again.",
};

export function StatefulActionButton({
  outcome,
  label = "Send message",
  disabled = false,
}: StatefulActionButtonProps) {
  const [status, setStatus] = useState<ActionState>("idle");
  const inFlightRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  function handleClick() {
    if (disabled || inFlightRef.current) return;

    inFlightRef.current = true;
    setStatus("loading");

    // Simulates a network request with a variable response time.
    const delay = 750 + Math.floor(Math.random() * 550);

    const requestTimer = window.setTimeout(() => {
      const nextStatus: ActionState =
        outcome === "success" ? "success" : "error";

      setStatus(nextStatus);

      // Keep errors visible and allow an immediate retry.
      if (nextStatus === "error") {
        inFlightRef.current = false;
        return;
      }

      // Keep success visible before returning to idle.
      const resetTimer = window.setTimeout(() => {
        setStatus("idle");
        inFlightRef.current = false;
      }, 1550);

      timersRef.current.push(resetTimer);
    }, delay);

    timersRef.current.push(requestTimer);
  }

  const visibleLabel =
    status === "idle" ? label : statusLabels[status];

  return (
    <>
      <button
        type="button"
        className={styles.button}
        data-status={status}
        onClick={handleClick}
        disabled={disabled}
        aria-disabled={disabled || status === "loading" || status === "success"}
        aria-busy={status === "loading"}
      >
        <span className={styles.buttonContent}>
          <span className={styles.iconWrap} key={`icon-${status}`} aria-hidden="true">
            {status === "loading" ? (
              <span className={styles.spinner} />
            ) : status === "success" ? (
              <Check size={18} strokeWidth={2.6} />
            ) : status === "error" ? (
              <AlertCircle size={18} strokeWidth={2.4} />
            ) : (
              <Send size={17} strokeWidth={2.3} />
            )}
          </span>

          <span className={styles.buttonLabel} key={`label-${status}`}>
            {visibleLabel}
          </span>
        </span>
      </button>

      <span className={styles.srOnly} role="status" aria-live="polite" aria-atomic="true">
        {announcements[status]}
      </span>
    </>
  );
}