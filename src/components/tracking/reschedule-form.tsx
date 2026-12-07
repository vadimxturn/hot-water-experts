"use client";

import { useState } from "react";
import { rescheduleAction } from "@/server/actions";

export function RescheduleForm({ token }: { token: string }) {
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) return <p className="mt-4 rounded-xl bg-success/10 px-4 py-3 text-sm font-medium text-success">Request sent to the office. They will confirm a new window.</p>;
  return (
    <form
      className="card mt-4 p-4"
      onSubmit={async (event) => {
        event.preventDefault();
        await rescheduleAction(token, note);
        setSent(true);
      }}
    >
      <label className="field-label" htmlFor="note">Ask for a different window</label>
      <textarea id="note" required value={note} onChange={(event) => setNote(event.target.value)} className="field h-auto py-3 text-[15px]" rows={3} placeholder="A morning later in the week works better." />
      <button className="btn-pill btn-pill-outline mt-3 w-full" type="submit">Send request</button>
    </form>
  );
}
