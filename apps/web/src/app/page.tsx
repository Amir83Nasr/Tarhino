import { cookies, headers } from "next/headers";

import { LoginForm } from "@/features/auth/login-form";
import { HubContent } from "@/features/hub/hub-content";
import { getProjects } from "@/features/hub/projects";
import { getAuthConfig, SESSION_COOKIE, verifySessionToken } from "@/lib/auth";

export default async function HubPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const { secret } = await getAuthConfig();
  const authorized = Boolean(secret && token && (await verifySessionToken(token, secret)));

  if (!authorized) {
    const params = await searchParams;
    return <LoginForm next={params.next} />;
  }

  const headerList = await headers();
  const host = headerList.get("host");
  const forwardedProto = headerList.get("x-forwarded-proto");
  let requestUrl: URL | undefined;
  if (host) {
    try {
      requestUrl = new URL(`${forwardedProto ?? "http"}://${host}`);
    } catch {
      requestUrl = undefined;
    }
  }

  return <HubContent projects={getProjects(process.env, requestUrl)} />;
}
