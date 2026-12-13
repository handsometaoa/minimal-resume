import type { Language } from "../types";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const formatRelativeTime = (timestamp: number, language: Language): string => {
  const diff = Math.max(0, Date.now() - timestamp);

  if (diff < MINUTE) {
    return language === "zh" ? "刚刚" : "Just now";
  }

  if (diff < HOUR) {
    const value = Math.floor(diff / MINUTE);
    return language === "zh" ? `${value} 分钟前` : `${value} min ago`;
  }

  if (diff < DAY) {
    const value = Math.floor(diff / HOUR);
    return language === "zh" ? `${value} 小时前` : `${value} hr ago`;
  }

  if (diff < 2 * DAY) {
    return language === "zh" ? "昨天" : "Yesterday";
  }

  if (diff < 7 * DAY) {
    const value = Math.floor(diff / DAY);
    return language === "zh" ? `${value} 天前` : `${value} days ago`;
  }

  return new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
};
