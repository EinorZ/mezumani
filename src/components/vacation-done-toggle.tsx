"use client";

import { useOptimistic, useTransition } from "react";
import { toggleVacationDoneAction } from "@/lib/actions";

interface VacationDoneToggleProps {
  sheetTitle: string;
  initialDone: boolean;
}

export function VacationDoneToggle({
  sheetTitle,
  initialDone,
}: VacationDoneToggleProps) {
  const [isPending, startTransition] = useTransition();
  const [optimisticDone, setOptimisticDone] = useOptimistic(initialDone);

  function handleClick() {
    const next = !optimisticDone;
    startTransition(async () => {
      setOptimisticDone(next);
      await toggleVacationDoneAction(sheetTitle, next);
    });
  }

  return (
    <button
      type="button"
      className={`btn btn-sm ${optimisticDone ? "btn-success" : "btn-outline-secondary"}`}
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={optimisticDone}
      title={optimisticDone ? "פתיחת הנסיעה מחדש" : "סימון הנסיעה כהסתיימה"}
    >
      {optimisticDone ? "הנסיעה הסתיימה \u2713" : "סיימתי"}
    </button>
  );
}
