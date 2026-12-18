export type ProjectIcon = "teacher" | "game" | "library";

export interface HubProject {
  id: string;
  title: string;
  badge: string;
  description: string;
  cta: string;
  href: string;
  icon: ProjectIcon;
}

export const DEFAULT_TEACHER_PANEL_URL = "http://localhost:3001";
export const DEFAULT_GAME_URL = "http://localhost:3002";
export const DEFAULT_LIBRARY_URL = "http://localhost:3003";

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function withRequestHost(projects: HubProject[], requestUrl: URL): HubProject[] {
  if (LOOPBACK_HOSTS.has(requestUrl.hostname)) {
    return projects;
  }

  return projects.map((project) => {
    let url: URL;
    try {
      url = new URL(project.href);
    } catch {
      return project;
    }
    if (!LOOPBACK_HOSTS.has(url.hostname)) {
      return project;
    }
    url.hostname = requestUrl.hostname;
    const isRoot = url.pathname === "/" && url.search === "" && url.hash === "";
    return { ...project, href: isRoot ? url.origin : url.toString() };
  });
}

export function getProjects(env: Record<string, string | undefined> = process.env): HubProject[] {
  return [
    {
      id: "teacher-panel",
      title: "مامان‌معلم",
      badge: "دفتر و برنامه‌ریز",
      description:
        "دفتر معلم، حضور و غیاب، ارزشیابی توصیفی، برنامه‌ریز جلالی و طرح‌درس پایهٔ سوم؛ آفلاین و روی همین دستگاه.",
      cta: "ورود به مامان‌معلم",
      href: env.TEACHER_PANEL_URL ?? DEFAULT_TEACHER_PANEL_URL,
      icon: "teacher",
    },
    {
      id: "library",
      title: "کتابخانه معلم",
      badge: "آرشیو فایل",
      description:
        "ویدیوها، PDF آزمون‌ها و فایل‌های کلاس را یک‌جا آپلود، نگه‌داری و هر وقت خواستی ببین.",
      cta: "ورود به کتابخانه",
      href: env.TEACHER_LIBRARY_URL ?? DEFAULT_LIBRARY_URL,
      icon: "library",
    },
    {
      id: "shahre-riazi",
      title: "شهر ریاضی",
      badge: "بازی آموزشی",
      description: "بازی ریاضی سوم ابتدایی همراه میلو؛ سرزمین‌ها را بگرد و ستاره جمع کن.",
      cta: "شروع بازی",
      href: env.SHAHRE_RIAZI_URL ?? DEFAULT_GAME_URL,
      icon: "game",
    },
  ];
}
