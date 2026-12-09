"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { Loader2Icon, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import DataTable, {
  DataTableColumn,
} from "@/app/components/data-table/data-table";
import { makeRow } from "@/app/components/data-table/make-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/network";
import {
  Booking,
  BookingsListResponse,
  DeleteBookingResponse,
  Room,
  RoomsListResponse,
} from "@/lib/resp-types";
import CreateBookingModal from "./CreateBookingModal";

function formatDateTime(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return format(parsed, "yyyy-MM-dd hh:mm a");
}

export default function BookingsPage() {
  const hasRun = useRef(false);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [selectedRoomId, setSelectedRoomId] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");
  const [searchValue, setSearchValue] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);


  const [confirmOpen, setConfirmOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<Booking | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const roomMap = useMemo(() => {
    const map = new Map<number, Room>();
    rooms.forEach((r) => map.set(r.id, r));
    return map;
  }, [rooms]);

  async function fetchRooms() {
    await apiRequest("get", "api/Rooms/list", {}, (resp) => {
      const response = resp as RoomsListResponse;
      if (response?.status_code === 200 && Array.isArray(response.data?.rooms)) {
        setRooms(response.data.rooms);
      }
    });
  }

  async function getTableData(roomIdVal = "all", dateVal = "") {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (roomIdVal && roomIdVal !== "all") {
      params.set("roomId", roomIdVal);
    }
    if (dateVal) {
      params.set("date", dateVal);
    }

    const queryString = params.toString();
    const url = queryString
      ? `api/Booking/list?${queryString}`
      : "api/Booking/list";

    await apiRequest("get", url, {}, (resp) => {
      setIsLoading(false);
      const response = resp as BookingsListResponse;
      if (
        response?.status_code === 200 &&
        Array.isArray(response.data?.bookings)
      ) {
        setBookings(response.data.bookings);
      } else {
        toast.error("Error!", {
          description:
            response?.data?.message ??
            response?.message ??
            "Failed to load bookings",
          action: {
            label: "Close",
            onClick: () => toast.dismiss(),
          },
        });
      }
    });
  }

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    fetchRooms();
    getTableData("all", "");
  }, []);

  const filteredBookings = useMemo(() => {
    if (!appliedSearch.trim()) return bookings;
    const term = appliedSearch.trim().toLowerCase();
    return bookings.filter(
      (b) =>
        b.title.toLowerCase().includes(term) ||
        b.bookedBy.toLowerCase().includes(term)
    );
  }, [bookings, appliedSearch]);

  const handleFilter = () => {
    setAppliedSearch(searchValue);
    getTableData(selectedRoomId, dateFilter);
  };

  const handleClear = () => {
    setSelectedRoomId("all");
    setDateFilter("");
    setSearchValue("");
    setAppliedSearch("");
    getTableData("all", "");
  };

  const handleDeleteRequest = (booking: Booking) => {
    setBookingToDelete(booking);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!bookingToDelete) return;
    try {
      setDeleteLoading(true);
      await apiRequest(
        "delete",
        `api/Booking/delete/${bookingToDelete.id}`,
        {},
        (resp) => {
          setDeleteLoading(false);
          const response = resp as DeleteBookingResponse;
          if (response?.status_code === 200) {
            toast.success("Success!", {
              description:
                response.data?.message ?? "Booking deleted successfully",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
            getTableData(selectedRoomId, dateFilter);
          } else {
            toast.error("Error!", {
              description:
                response?.data?.message ??
                response?.message ??
                "Failed to delete booking",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
          }
        }
      );
    } catch (err) {
      setDeleteLoading(false);
      console.error(err);
    } finally {
      setConfirmOpen(false);
      setBookingToDelete(null);
    }
  };

  const bookingsColumns: DataTableColumn<Booking>[] = [
    {
      id: "title",
      header: "Title",
      accessorKey: "title",
      cell: (row) => makeRow(row.title, "font-medium"),
    },
    {
      id: "roomId",
      header: "Room",
      cell: (row) =>
        makeRow(roomMap.get(row.roomId)?.name ?? `Room #${row.roomId}`, ""),
    },
    {
      id: "bookedBy",
      header: "Booked By",
      accessorKey: "bookedBy",
      cell: (row) => makeRow(row.bookedBy, ""),
    },
    {
      id: "startTime",
      header: "Start Time",
      cell: (row) => makeRow(formatDateTime(row.startTime), ""),
    },
    {
      id: "endTime",
      header: "End Time",
      cell: (row) => makeRow(formatDateTime(row.endTime), ""),
    },
    {
      id: "attendeeCount",
      header: "Attendees",
      accessorKey: "attendeeCount",
      cell: (row) => makeRow(row.attendeeCount, ""),
    },
    {
      id: "actions",
      header: () => <div className="text-right">Action</div>,
      cell: (row) => (
        <div className="flex justify-end">
          <Button
            variant="destructive"
            size="icon"
            className="h-8 w-8"
            onClick={() => handleDeleteRequest(row)}
            title="Delete booking"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Delete Booking</span>
          </Button>
        </div>
      ),
    },
  ];

  const hasActiveFilters =
    selectedRoomId !== "all" || Boolean(dateFilter) || Boolean(searchValue) || Boolean(appliedSearch);

  return (
    <div className="p-6">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Bookings</h1>
          <p className="text-muted-foreground">
            Track and manage your meeting room bookings
          </p>
        </div>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          className="h-10 px-4 flex items-center justify-center gap-1"
        >
          <Plus className="h-4 w-4" />
          Create Booking
        </Button>
      </div>

      <DataTable
        data={filteredBookings}
        columns={bookingsColumns}
        loading={isLoading}
      >
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search title or booked by..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleFilter();
            }}
            className="h-10 w-56 rounded-lg"
          />

          <Select
            value={selectedRoomId}
            onValueChange={(val) => setSelectedRoomId(val ?? "all")}
          >
            <SelectTrigger className="h-10 min-w-44 rounded-lg">
              <SelectValue placeholder="All Rooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Rooms</SelectItem>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={String(room.id)}>
                  {room.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-10 w-44 rounded-lg"
          />

          <Button
            onClick={handleFilter}
            className="h-10 w-24 bg-gray-200 dark:bg-neutral-200 hover:dark:bg-neutral-400 text-black hover:bg-gray-300"
          >
            Filter
          </Button>

          {hasActiveFilters ? (
            <Button
              onClick={handleClear}
              className="h-10 w-24 bg-red-200 dark:bg-red-300 text-black hover:bg-red-300"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </DataTable>

      {isCreateModalOpen && (
        <CreateBookingModal
          rooms={rooms}
          onClose={() => setIsCreateModalOpen(false)}
          refreshTable={() => getTableData(selectedRoomId, dateFilter)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Booking</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete the booking &ldquo;
            {bookingToDelete?.title}&rdquo;?
          </p>
          <DialogFooter className="mt-4">
            <Button
              variant="outline"
              onClick={() => setConfirmOpen(false)}
              disabled={deleteLoading}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
            >
              {deleteLoading && (
                <Loader2Icon className="h-4 w-4 animate-spin mr-1" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
