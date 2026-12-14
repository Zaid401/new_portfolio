"use client";
import { useEffect, useState } from "react";
import { CircleCheck, AlertCircle, X } from "lucide-react";
import { createPortal } from "react-dom";
export default function Toast({
  message,
  error = false,
}: {
  message: string;
  error?: boolean;
}) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(true);
    const timer = setTimeout(() => setShow(false), 4800);
    return () => clearTimeout(timer);
  }, [message]);
  return show
    ? createPortal(
        <div className="glass notice" role="status">
          {error ? <AlertCircle /> : <CircleCheck />}
          {message}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => setShow(false)}
          >
            <X size={17} />
          </button>
        </div>,
        document.body,
      )
    : null;
}
