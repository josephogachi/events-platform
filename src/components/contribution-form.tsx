"use client";

import { useActionState } from "react";
import { reportContribution } from "@/server/money-actions";

export function ContributionForm({ eventId }: { eventId: string }) {
  const [message, action, pending] = useActionState(reportContribution.bind(null, eventId), "");

  return (
    <form action={action} className="space-y-3">
      <p>After sending, tell the family:</p>
      <input className="field" name="name" placeholder="Your name" required />
      <input className="field" name="amount" type="number" min="1" max="1000000" placeholder="Amount (KSh)" required />
      <input className="field" name="code" placeholder="M-Pesa transaction code" required />
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn" disabled={pending}>{pending ? "Sending..." : "Record my contribution"}</button>
      {message && <p role="status" className="font-semibold">{message}</p>}
    </form>
  );
}