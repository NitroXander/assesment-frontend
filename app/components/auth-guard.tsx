"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearUserEmail, getUserEmail } from "@/lib/auth";
import { apiRequest } from "@/network";
import { BaseResponse } from "@/lib/resp-types";

const PROTECTED_ROUTES = ["/", "/rooms", "/bookings"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) =>
    route === "/" ? pathname === "/" : pathname === route || pathname.startsWith(`${route}/`)
  );
}

export default function AuthGuard({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const router = useRouter();
  const isProtected = isProtectedPath(pathname);

  const [authorized, setAuthorized] = useState(!isProtected);

  useEffect(() => {
    if (!isProtected) {
      setAuthorized(true);
      return;
    }

    const email = getUserEmail();
    if (!email) {
      setAuthorized(false);
      router.replace("/login");
      return;
    }

    let cancelled = false;
    apiRequest("get", "api/Auth/me", {}, (resp: unknown) => {
      if (cancelled) return;
      const response = resp as BaseResponse<{ user?: { email?: string } }>;
      if (response?.status_code === 200 && response.data?.user?.email) {
        setAuthorized(true);
      } else {
        clearUserEmail();
        setAuthorized(false);
        router.replace("/login");
      }
    }).catch(() => {
      if (cancelled) return;
      clearUserEmail();
      setAuthorized(false);
      router.replace("/login");
    });

    return () => {
      cancelled = true;
    };
  }, [isProtected, pathname, router]);

  return (
    <div className={isProtected && !authorized ? "hidden" : "contents"}>
      {children}
    </div>
  );
}
