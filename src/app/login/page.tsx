import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand";
import { media } from "@/config/media";
import { loginAction } from "@/server/actions";

export const metadata = { title: "Staff sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo className="h-8 w-auto" />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate hover:text-ink">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Customer site
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-12">
          <form action={loginAction} className="animate-rise w-full max-w-sm">
            <h1 className="text-[32px] leading-tight">Welcome back</h1>
            <p className="mt-2 text-[15px] text-slate">
              Sign in to the office. Demo password is <span className="num rounded bg-mist px-1.5 py-0.5 text-ink">demo</span>.
            </p>
            {params.error && (
              <p className="mt-5 rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">That email or password did not match.</p>
            )}
            <input type="hidden" name="next" value={params.next || ""} />
            <div className="mt-7 space-y-4">
              <div>
                <label className="field-label" htmlFor="email">Email</label>
                <input id="email" name="email" type="email" autoComplete="username" required defaultValue="admin@hotwaterexperts.demo" className="field" />
              </div>
              <div>
                <label className="field-label" htmlFor="password">Password</label>
                <input id="password" name="password" type="password" autoComplete="current-password" required defaultValue="demo" className="field" />
              </div>
            </div>
            <button className="btn-pill btn-pill-blue mt-6 w-full" type="submit">Sign in</button>
            <div className="mt-8 rounded-2xl bg-mist p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Sample accounts</p>
              <ul className="mt-3 space-y-2 text-sm">
                {[
                  ["admin@hotwaterexperts.demo", "Owner"],
                  ["office@hotwaterexperts.demo", "Dispatcher"],
                  ["tech.a@hotwaterexperts.demo", "Technician"],
                ].map(([email, role]) => (
                  <li key={email} className="flex items-center justify-between gap-3">
                    <span className="num truncate text-[12.5px] text-graphite">{email}</span>
                    <span className="shrink-0 text-xs text-slate">{role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </form>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-night lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={media.techWall} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="eyebrow text-brand">Office</p>
          <p className="mt-3 max-w-md font-display text-3xl font-semibold leading-tight tracking-tight">
            Leads, jobs, permits, and techs in one place.
          </p>
        </div>
      </div>
    </main>
  );
}
