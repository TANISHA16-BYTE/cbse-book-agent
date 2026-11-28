import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { globalRateLimiter, sensitiveRateLimiter } from "@/lib/rate-limiter";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isAccountRoute = pathname.startsWith("/account");
  const isAdminRoute = pathname.startsWith("/admin");
  const isApiRoute = pathname.startsWith("/api");
  const hasDemoOrder = Boolean(request.cookies.get("book_agent_demo_order")?.value);

  // 1. High-traffic surge protection (15,000 users protection)
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const limiter = (isAccountRoute || isAdminRoute || pathname.startsWith("/api/checkout") || pathname.startsWith("/login"))
    ? sensitiveRateLimiter
    : globalRateLimiter;

  const rateCheck = limiter.check(ip);
  if (!rateCheck.allowed) {
    return new NextResponse(
      JSON.stringify({ error: "High traffic detected. Please wait 10 seconds before retrying." }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": "10",
        },
      }
    );
  }

  // Fast path for non-auth APIs (health check, public books)
  if (isApiRoute && !isAccountRoute && !isAdminRoute) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.redirect(new URL("/login?error=configuration", request.url));
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });

        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.getUser();

  if (isAdminRoute) {
    if (error || !data.user) {
      const destination = new URL("/login", request.url);
      destination.searchParams.set("next", pathname);
      return NextResponse.redirect(destination);
    }

    if (data.user.app_metadata?.role !== "admin") {
      return NextResponse.redirect(new URL("/account", request.url));
    }
  }

  if (isAccountRoute) {
    if ((error || !data.user) && !hasDemoOrder) {
      const destination = new URL("/login", request.url);
      destination.searchParams.set("next", pathname);
      return NextResponse.redirect(destination);
    }
  }

  return response;
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*", "/api/:path*"],
};
