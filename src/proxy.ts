import { NextResponse, type NextRequest } from "next/server";

import { auth, type UserRole } from "@/lib/auth";

const ROLE_HOME: Record<UserRole, string> = {
  donor: "/dashboard/donor",
  volunteer: "/dashboard/volunteer",
  admin: "/dashboard/admin",
};

type RequiredAccess = "authenticated" | readonly UserRole[];

interface ProxyUser {
  role: UserRole;
  status: "active" | "blocked";
}

function normalizePathname(pathname: string) {
  if (pathname.length <= 1) return pathname;
  return pathname.replace(/\/+$/, "");
}

function isPathOrChild(pathname: string, basePath: string) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

function normalizeRole(value: unknown): UserRole {
  if (value === "admin" || value === "volunteer" || value === "donor") {
    return value;
  }

  return "donor";
}

function normalizeStatus(value: unknown): "active" | "blocked" {
  return typeof value === "string" && value.toLowerCase() === "blocked"
    ? "blocked"
    : "active";
}

function getRequiredAccess(pathname: string): RequiredAccess | null {
  // Admin-only routes, including the README route and the current role route.
  if (
    isPathOrChild(pathname, "/dashboard/admin") ||
    isPathOrChild(pathname, "/dashboard/all-users")
  ) {
    return ["admin"];
  }

  // Donor routes, including the README routes and the current role route.
  if (
    isPathOrChild(pathname, "/dashboard/donor") ||
    isPathOrChild(pathname, "/dashboard/my-donation-requests") ||
    isPathOrChild(pathname, "/dashboard/create-donation-request")
  ) {
    return ["donor"];
  }

  // Admin and volunteer routes.
  if (
    isPathOrChild(pathname, "/dashboard/volunteer") ||
    isPathOrChild(pathname, "/dashboard/all-blood-donation-request")
  ) {
    return ["admin", "volunteer"];
  }

  // Authenticated routes shared by all roles.
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/funding" ||
    pathname.startsWith("/funding/") ||
    pathname.startsWith("/donation-requests/")
  ) {
    return "authenticated";
  }

  return null;
}

async function getProxyUser(request: NextRequest): Promise<ProxyUser | null> {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) return null;

    const user = session.user as typeof session.user & {
      role?: string | null;
      status?: string | null;
    };

    return {
      role: normalizeRole(user.role),
      status: normalizeStatus(user.status),
    };
  } catch (error) {
    console.error("Proxy session lookup failed:", error);
    return null;
  }
}

function redirectToLogin(
  request: NextRequest,
  callbackUrl?: string,
  error?: string,
) {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";

  if (callbackUrl) {
    loginUrl.searchParams.set("callbackUrl", callbackUrl);
  }

  if (error) {
    loginUrl.searchParams.set("error", error);
  }

  return NextResponse.redirect(loginUrl);
}

function redirectToPath(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

function replacePathPrefix(
  pathname: string,
  oldBase: string,
  newBase: string,
) {
  return `${newBase}${pathname.slice(oldBase.length)}`;
}

function getLegacyRewritePath(pathname: string, role: UserRole): string | null {
  if (pathname === "/funding") {
    return "/dashboard/funding";
  }

  if (pathname === "/dashboard/profile") {
    return `/dashboard/${role}/profile`;
  }

  if (isPathOrChild(pathname, "/dashboard/my-donation-requests")) {
    return replacePathPrefix(
      pathname,
      "/dashboard/my-donation-requests",
      "/dashboard/donor/my-donation-requests",
    );
  }

  if (isPathOrChild(pathname, "/dashboard/create-donation-request")) {
    return replacePathPrefix(
      pathname,
      "/dashboard/create-donation-request",
      "/dashboard/donor/create-donation-request",
    );
  }

  if (isPathOrChild(pathname, "/dashboard/all-users")) {
    return replacePathPrefix(
      pathname,
      "/dashboard/all-users",
      "/dashboard/admin/all-users",
    );
  }

  if (isPathOrChild(pathname, "/dashboard/all-blood-donation-request")) {
    return replacePathPrefix(
      pathname,
      "/dashboard/all-blood-donation-request",
      role === "admin"
        ? "/dashboard/admin/all-blood-donation-requests"
        : "/dashboard/volunteer/all-blood-donation-requests",
    );
  }

  return null;
}

function isAllowedByRole(
  role: UserRole,
  requiredAccess: readonly UserRole[],
) {
  // Administrators have access to every dashboard route.
  if (role === "admin") return true;
  return requiredAccess.includes(role);
}

export async function proxy(request: NextRequest) {
  const pathname = normalizePathname(request.nextUrl.pathname);

  // Keep signed-in users away from login/register, except blocked users who
  // must be able to reach the login page for the existing blocked-user flow.
  if (pathname === "/login" || pathname === "/register") {
    const user = await getProxyUser(request);

    if (user && user.status !== "blocked") {
      return redirectToPath(request, "/dashboard");
    }

    return NextResponse.next();
  }

  const requiredAccess = getRequiredAccess(pathname);

  // Public routes continue to render without a session lookup.
  if (!requiredAccess) {
    return NextResponse.next();
  }

  const user = await getProxyUser(request);

  if (!user) {
    const callbackUrl = `${pathname}${request.nextUrl.search}`;
    return redirectToLogin(request, callbackUrl);
  }

  if (user.status === "blocked") {
    // Preserve the existing blocked-user destination.
    return redirectToLogin(request, undefined, "blocked");
  }

  if (
    requiredAccess !== "authenticated" &&
    !isAllowedByRole(user.role, requiredAccess)
  ) {
    return redirectToPath(request, ROLE_HOME[user.role]);
  }

  // Support the documented legacy paths without changing existing page files.
  const rewritePath = getLegacyRewritePath(pathname, user.role);

  if (rewritePath) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = rewritePath;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run on application routes only; skip API routes, Next internals, and
    // static files (including files with extensions).
    "/((?!api|_next/static|_next/image|_next|favicon.ico|robots.txt|sitemap.xml|.*\\.[^/]+$).*)",
  ],
};
