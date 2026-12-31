import { isLibraryEnabled } from "@/lib/features";

export type ProjectIcon = "teacher" | "planner" | "game" | "library";

export interface HubProject {
  id: string;
  title: string;
  badge: string;
  description: string;
  cta: string;
  href: string;
  icon: ProjectIcon;
  disabled?: boolean;
  disabledReason?: string;
}

export const TEACHER_PANEL_PATH = "/class";
export const TEACHER_PLANNER_PATH = "/planner";
export const LIBRARY_PATH = "/library";
export const DEFAULT_GAME_URL = "http://localhost:3002";

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Rewrites a loopback game URL to the request host so LAN devices can open it. */
export function resolveGameUrl(rawUrl: string, requestUrl?: URL): string {
  if (!requestUrl || LOOPBACK_HOSTS.has(requestUrl.hostname)) {
    return rawUrl;
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return rawUrl;
  }
  if (!LOOPBACK_HOSTS.has(url.hostname)) {
    return rawUrl;
  }
  url.hostname = requestUrl.hostname;
  const isRoot = url.pathname === "/" && url.search === "" && url.hash === "";
  return isRoot ? url.origin : url.toString();
}

export function withQueryParam(rawUrl: string, key: string, value: string): string {
  try {
    const url = new URL(rawUrl);
    url.searchParams.set(key, value);
    return url.toString();
  } catch {
    const sep = rawUrl.includes("?") ? "&" : "?";
    return `${rawUrl}${sep}${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
  }
}

export function getProjects(
  env: Record<string, string | undefined> = process.env,
  requestUrl?: URL,
): HubProject[] {
  const libraryEnabled = isLibraryEnabled(env);
  const gameBaseUrl = resolveGameUrl(env.SHAHRE_RIAZI_URL ?? DEFAULT_GAME_URL, requestUrl);
  const projects: HubProject[] = [
    {
      id: "teacher-panel",
      title: "کلاس معلم",
      badge: "دفتر کلاس",
      description:
        "دانش‌آموزان، حضور و غیاب، ارزشیابی توصیفی و کارنامه‌ی پایه‌ی سوم؛ ذخیره در سرور و همگام بین دستگاه‌ها.",
      cta: "ورود به کلاس معلم",
      href: TEACHER_PANEL_PATH,
      icon: "teacher",
    },
    {
      id: "teacher-planner",
      title: "برنامه‌ریز معلم",
      badge: "تقویم، برنامه و طرح‌درس",
      description:
        "تقویم جلالی، کارهای روزانه، برنامه‌ی هفتگی کلاس و طرح‌درس ۱۵ دقیقه‌ای؛ ذخیره در سرور و همگام بین دستگاه‌ها.",
      cta: "ورود به برنامه‌ریز",
      href: TEACHER_PLANNER_PATH,
      icon: "planner",
    },
    {
      id: "library",
      title: "کتابخانه معلم",
      badge: "آرشیو فایل",
      description:
        "ویدیوها، PDF آزمون‌ها و فایل‌های کلاس را یک‌جا آپلود، نگه‌داری و هر وقت خواستی ببین.",
      cta: "ورود به کتابخانه",
      href: LIBRARY_PATH,
      icon: "library",
      disabled: !libraryEnabled,
      disabledReason: libraryEnabled
        ? undefined
        : "برای فعال‌سازی کتابخانه، آبجکت استوریج (S3) را وصل کنید.",
    },
    {
      id: "shahre-riazi-1",
      title: "شهر ریاضی اول",
      badge: "بازی آموزشی • پایه اول",
      description:
        "بازی ریاضی اول ابتدایی همراه میلو؛ شمارش، جمع، تفریق، ده‌تایی، شکل‌ها و ساعت کامل.",
      cta: "شروع بازی اول",
      href: withQueryParam(gameBaseUrl, "grade", "1"),
      icon: "game",
    },
    {
      id: "shahre-riazi",
      title: "شهر ریاضی سوم",
      badge: "بازی آموزشی • پایه سوم",
      description: "بازی ریاضی سوم ابتدایی همراه میلو؛ سرزمین‌ها را بگرد و ستاره جمع کن.",
      cta: "شروع بازی سوم",
      href: withQueryParam(gameBaseUrl, "grade", "3"),
      icon: "game",
    },
  ];

  return projects;
}
