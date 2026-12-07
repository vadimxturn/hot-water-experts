import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/server/actions";
import { TechNav } from "@/components/tech/tech-nav";

export const dynamic = "force-dynamic";

export default async function TechLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login?next=/tech");
  return (
    <div className="office-scope min-h-dvh bg-canvas text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-canvas sm:border-x sm:border-line">
        <div className="flex-1 pb-4">{children}</div>
        <TechNav />
        <form action={logoutAction} className="sr-only"><button type="submit">Sign out</button></form>
      </div>
    </div>
  );
}
