"use client";

import { useEffect, useState } from "react";

interface LiveClockProps {
  cityCode: string;
  timeZone: string;
}

export function LiveClock({ cityCode, timeZone }: LiveClockProps) {
  const [timeStr, setTimeStr] = useState<string>("--:--");

  useEffect(() => {
    const formatTime = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTimeStr(formatted);
      } catch {
        const now = new Date();
        setTimeStr(
          `${String(now.getHours()).padStart(2, "0")}:${String(
            now.getMinutes()
          ).padStart(2, "0")}`
        );
      }
    };

    formatTime();
    const id = window.setInterval(formatTime, 15_000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return (
    <span>
      {cityCode} {timeStr}
    </span>
  );
}
