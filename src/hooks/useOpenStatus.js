import { useEffect, useState } from 'react';
import { siteConfig } from '@/data/siteConfig';

function getISTTimeParts(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: siteConfig.timezone,
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23',
    }).formatToParts(date);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value);
    if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
      return { istHour: hour % 24, istMinute: minute };
    }
  } catch {
    // Fallback if timezone formatting is unavailable
  }
  return { istHour: date.getHours(), istMinute: date.getMinutes() };
}

function formatCountdown(totalMinutes) {
  const safeMinutes = Math.max(1, totalMinutes);
  const h = Math.floor(safeMinutes / 60);
  const m = safeMinutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function computeOpenStatus(date = new Date()) {
  const { istHour, istMinute } = getISTTimeParts(date);
  const isOpen = istHour >= siteConfig.openHour || istHour < siteConfig.closeHour;

  let countdownText = '';
  if (isOpen) {
    const remainingMinutes =
      istHour >= siteConfig.openHour
        ? (26 - istHour) * 60 - istMinute
        : (siteConfig.closeHour - istHour) * 60 - istMinute;
    countdownText = `Closes in ${formatCountdown(remainingMinutes)}`;
  } else {
    const remainingMinutes = (siteConfig.openHour - istHour) * 60 - istMinute;
    countdownText = `Opens in ${formatCountdown(remainingMinutes)}`;
  }

  return {
    isOpen,
    istHour,
    istMinute,
    label: isOpen ? 'Open Now' : 'Opens at 2 PM',
    countdownText,
    hours: siteConfig.hoursShort,
    fullHours: siteConfig.hoursDisplay,
  };
}

export function useOpenStatus() {
  const [status, setStatus] = useState(() => computeOpenStatus());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setStatus(computeOpenStatus());
    }, 30_000);
    return () => clearInterval(intervalId);
  }, []);

  return status;
}
