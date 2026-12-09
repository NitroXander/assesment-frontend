"use client";

import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import DataTable, {
  DataTableColumn,
} from "@/app/components/data-table/data-table";
import { makeRow } from "@/app/components/data-table/make-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/network";
import { Room, RoomsListResponse } from "@/lib/resp-types";

export default function RoomsPage() {
  const hasRun = useRef(false);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [minCapacity, setMinCapacity] = useState("");

  async function getRooms(nameVal = "", minCapacityVal = "") {
    setIsLoading(true);
    const params = new URLSearchParams();
    if (nameVal.trim()) {
      params.set("name", nameVal.trim());
    }
    if (minCapacityVal.trim()) {
      params.set("minCapacity", minCapacityVal.trim());
    }

    const queryString = params.toString();
    const url = queryString
      ? `api/Rooms/list?${queryString}`
      : "api/Rooms/list";

    await apiRequest("get", url, {}, (resp) => {
      setIsLoading(false);
      const response = resp as RoomsListResponse;
      if (response?.status_code === 200 && Array.isArray(response.data?.rooms)) {
        setRooms(response.data.rooms);
      } else {
        toast.error("Error!", {
          description:
            response?.data?.message ??
            response?.message ??
            "Failed to load rooms",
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
    getRooms("", "");
  }, []);

  const columns: DataTableColumn<Room>[] = [
    {
      id: "id",
      header: "ID",
      accessorKey: "id",
      cell: (row) => makeRow(row.id, "font-medium"),
    },
    {
      id: "name",
      header: "Room Name",
      accessorKey: "name",
      cell: (row) => makeRow(row.name, ""),
    },
    {
      id: "capacity",
      header: "Capacity",
      accessorKey: "capacity",
      cell: (row) => makeRow(`${row.capacity} people`, ""),
    },
  ];

  const handleFilter = () => {
    getRooms(searchValue, minCapacity);
  };

  const handleClear = () => {
    setSearchValue("");
    setMinCapacity("");
    getRooms("", "");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Rooms</h1>
          <p className="text-muted-foreground">
            Browse and filter available meeting rooms
          </p>
        </div>
      </div>

      <DataTable data={rooms} columns={columns} loading={isLoading}>
        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search room name..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleFilter();
            }}
            className="h-10 w-56 rounded-lg"
          />
          <Input
            type="number"
            min={1}
            placeholder="Min capacity"
            value={minCapacity}
            onChange={(e) => setMinCapacity(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleFilter();
            }}
            className="h-10 w-40 rounded-lg"
          />
          <Button
            onClick={handleFilter}
            className="h-10 w-24 bg-gray-200 dark:bg-neutral-200 hover:dark:bg-neutral-400 text-black hover:bg-gray-300"
          >
            Filter
          </Button>
          {searchValue || minCapacity ? (
            <Button
              onClick={handleClear}
              className="h-10 w-24 bg-red-200 dark:bg-red-300 text-black hover:bg-red-300"
            >
              Clear
            </Button>
          ) : null}
        </div>
      </DataTable>
    </div>
  );
}
