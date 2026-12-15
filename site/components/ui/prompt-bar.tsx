/**
 * PromptBar: how an AI prompt box looks, for the scripted hero demo. It shows `value` (no typing),
 * grows with it up to `maxRows`, and the round send button lights up once there is text.
 * Started as Spectrum UI's MetalPromptBar, without its liquid-metal ring.
 *
 * @example
 * <PromptBar value={typedSoFar} />
 */

"use client";

import * as React from "react";
import { ArrowUp, Paperclip } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PromptBarProps {
  /** The text in the box, e.g. a scripted question being typed */
  value: string;
  /** Placeholder for the empty composer. Default "Build anything…" */
  placeholder?: string;
  /** Pills shown bottom-left. Default ["Agent", "Auto"] */
  chips?: string[];
  /** Max textarea rows before it scrolls. Default 6 */
  maxRows?: number;
  className?: string;
}

export function PromptBar({ value, placeholder = "Build anything…", chips = ["Agent", "Auto"], maxRows = 6, className }: PromptBarProps) {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Grow with the scripted text.
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
    el.style.height = `${Math.min(el.scrollHeight, line * maxRows)}px`;
  }, [value, maxRows]);

  return (
    <div
      className={cn(
        "w-full rounded-[22px] border border-black/8 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-neutral-900 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]",
        className,
      )}
    >
      <textarea
        ref={textareaRef}
        rows={1}
        readOnly
        value={value}
        placeholder={placeholder}
        aria-label="Prompt"
        className="block w-full resize-none bg-transparent px-1 pt-1 text-[15px] leading-6 text-neutral-900 outline-hidden placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          aria-label="Attach"
          className="flex size-9 items-center justify-center rounded-full border border-black/8 text-neutral-600 transition-colors hover:bg-black/4 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/6"
        >
          <Paperclip className="size-4" />
        </button>
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className="h-9 rounded-full border border-black/8 px-3.5 text-[13px] font-medium text-neutral-700 transition-colors hover:bg-black/4 dark:border-white/10 dark:text-neutral-200 dark:hover:bg-white/6"
          >
            {chip}
          </button>
        ))}
        <span className="ms-auto hidden text-xs text-neutral-400 sm:block dark:text-neutral-500">
          Enter to send
        </span>
        {/* ms-auto: keeps it at the right end on phones, where the hint above is hidden. */}
        <button
          type="button"
          aria-label="Send"
          disabled={!value.trim()}
          className="ms-auto flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white transition-[transform,opacity] active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 sm:ms-0 dark:bg-white dark:text-neutral-900"
        >
          <ArrowUp className="size-4" />
        </button>
      </div>
    </div>
  );
}
