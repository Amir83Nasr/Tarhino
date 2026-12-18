import { redirect } from "next/navigation";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const target = params.next ? `/?next=${encodeURIComponent(params.next)}` : "/";
  redirect(target);
}
