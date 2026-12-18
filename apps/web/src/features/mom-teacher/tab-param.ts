export const CLASS_TABS = ["students", "attendance", "evaluation", "report"] as const;
export type ClassTab = (typeof CLASS_TABS)[number];

export const PLANNER_TABS = ["calendar", "weekly", "lesson"] as const;
export type PlannerTab = (typeof PLANNER_TABS)[number];
