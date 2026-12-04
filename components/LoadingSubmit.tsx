"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Submit button for plain (non-action) forms on the public site, e.g. the hero search.
 * Shows a spinner from submit until the next page loads; resets if the user comes back
 * with the browser's Back button (bfcache).
 */
export function LoadingSubmit({
  children,
  loadingText,
  className = "btn btn-primary",
}: {
  children: React.ReactNode;
  loadingText?: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    const onSubmit = (e: SubmitEvent) => {
      if (!e.defaultPrevented) setLoading(true);
    };
    const reset = () => setLoading(false);
    form.addEventListener("submit", onSubmit);
    window.addEventListener("pageshow", reset);
    return () => {
      form.removeEventListener("submit", onSubmit);
      window.removeEventListener("pageshow", reset);
    };
  }, []);

  return (
    <button ref={ref} type="submit" className={className} disabled={loading} aria-busy={loading || undefined}>
      {loading && <span className="kw-spinner" aria-hidden />}
      {loading && loadingText ? loadingText : children}
    </button>
  );
}
