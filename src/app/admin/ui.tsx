"use client";
// Thành phần form dùng chung cho admin (client).
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ActionState } from "./actions";

export function Submit({ children = "Lưu", className = "" }: { children?: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`btn btn-red !min-h-11 !px-5 !text-[15px] ${className}`}>
      {pending ? "Đang lưu…" : children}
    </button>
  );
}

export function ActionForm({
  action,
  children,
  className = "",
  submitLabel = "Lưu",
}: {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>;
  children: React.ReactNode;
  className?: string;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState(action, null);
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Submit>{submitLabel}</Submit>
        <p aria-live="polite" className={`text-[15px] ${state?.error ? "text-red-deep" : "text-blue-deep"}`}>
          {state?.error ?? state?.message ?? ""}
        </p>
      </div>
    </form>
  );
}

export const field =
  "mt-1 block min-h-11 w-full rounded-[12px] border-2 border-brown/15 bg-cream px-3 text-[15px] text-brown focus:border-blue";
export const label = "block font-label text-[15px] font-semibold text-brown";
