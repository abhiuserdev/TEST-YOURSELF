"use client";

import { useTimer } from "@/hooks/useTimer";
import { useEffect } from "react";
import { Clock, Pause, Play } from "lucide-react";

interface TimerProps {
  durationMinutes: number;
  onExpire: () => void;
  isPaused?: boolean;
}

export default function Timer({ durationMinutes, onExpire, isPaused = false }: TimerProps) {
  const { secondsLeft, isRunning, start, pause, formattedTime } = useTimer(
    durationMinutes * 60,
    onExpire
  );

  useEffect(() => {
    start();
  }, [start]);

  useEffect(() => {
    if (isPaused && isRunning) {
      pause();
    } else if (!isPaused && !isRunning && secondsLeft > 0) {
      start();
    }
  }, [isPaused, isRunning, pause, start, secondsLeft]);

  const totalSeconds = durationMinutes * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  const isUrgent = secondsLeft < 300; // less than 5 minutes
  const isWarning = secondsLeft < 900; // less than 15 minutes

  return (
    <div className="flex items-center gap-3 bg-white rounded-lg border border-slate-200 px-4 py-2 shadow-sm">
      <Clock className={`w-5 h-5 ${isUrgent ? "text-red-500" : isWarning ? "text-amber-500" : "text-slate-500"}`} />
      <div className="flex flex-col">
        <span
          className={`text-xl font-mono font-bold tabular-nums ${
            isUrgent ? "text-red-600" : isWarning ? "text-amber-600" : "text-slate-800"
          }`}
        >
          {formattedTime}
        </span>
        <div className="w-24 h-1 bg-slate-100 rounded-full overflow-hidden mt-1">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${
              isUrgent ? "bg-red-500" : isWarning ? "bg-amber-500" : "bg-emerald-500"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
