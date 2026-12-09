import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-1">Meeting Room Booking Manager</h1>
        <p className="text-muted-foreground">
          View available meeting rooms and manage bookings.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/rooms">
          <Button variant="outline">View Rooms</Button>
        </Link>
        <Link href="/bookings">
          <Button>Manage Bookings</Button>
        </Link>
      </div>
    </div>
  );
}
