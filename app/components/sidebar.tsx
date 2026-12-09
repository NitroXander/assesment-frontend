"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/network";
import { clearUserEmail } from "@/lib/auth";

export default function SideBar() {
  const currentRoute = usePathname();
  const router = useRouter();

  if (currentRoute === "/login") {
    return null;
  }

  const handleLogout = async () => {
    try {
      await apiRequest("post", "api/Auth/logout", {}, () => {
        clearUserEmail();
        toast.success("Logged out");
        router.replace("/login");
      });
    } catch {
      clearUserEmail();
      router.replace("/login");
    }
  };

  return (
    <div className="w-64 border-r h-screen flex flex-col justify-between p-2 shrink-0">
      <div className="space-y-2">
        <div
          className={`p-2 border rounded-lg ${
            currentRoute == "/rooms" ? "bg-blue-100 ml-2" : ""
          }`}
        >
          <Link href="/rooms">
            <p>Rooms</p>
          </Link>
        </div>
        <div
          className={`p-2 border rounded-lg ${
            currentRoute == "/bookings" ? "bg-blue-100 ml-2" : ""
          }`}
        >
          <Link href="/bookings">
            <p>Bookings</p>
          </Link>
        </div>
      </div>

      <Button
        variant="outline"
        onClick={handleLogout}
        className="w-full justify-start gap-2"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </Button>
    </div>
  );
}
