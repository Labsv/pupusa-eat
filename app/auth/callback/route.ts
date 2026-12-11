import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

// Supabase redirects here after Google/Apple sign-in with a one-time `code`.
// We exchange it for a session (stored in cookies) and send the user on.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  // Only allow relative paths to avoid open redirects.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (code) {
    const supabase = createClient(await cookies());
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocal = process.env.NODE_ENV === "development";

      if (isLocal || !forwardedHost) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }
      // Behind a load balancer (e.g. Vercel) use the original host.
      return NextResponse.redirect(`https://${forwardedHost}${safeNext}`);
    }
  }

  const message = searchParams.get("error_description") ?? "No se pudo completar el inicio de sesión";
  return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(message)}`);
}
