"use client";

import React, { useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2Icon, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/network";
import { CreateBookingResponse, Room } from "@/lib/resp-types";
import {
  createBookingSchema,
  CreateBookingForm,
} from "@/app/schema/create-booking-schema";

type Props = {
  readonly rooms: Room[];
  readonly onClose: () => void;
  readonly refreshTable: () => void;
};

export default function CreateBookingModal({
  rooms,
  onClose,
  refreshTable,
}: Props) {
  const [loading, setLoading] = useState(false);

  const form = useForm<CreateBookingForm>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      roomId: 0,
      title: "",
      bookedBy: "",
      date: "",
      startTime: "",
      endTime: "",
      attendeeCount: 1,
    },
  });

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = form;

  const selectedRoomId = watch("roomId");
  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId),
    [rooms, selectedRoomId]
  );

  async function onSubmit(data: CreateBookingForm) {
    if (selectedRoom && data.attendeeCount > selectedRoom.capacity) {
      setError("attendeeCount", {
        type: "manual",
        message: `Attendee count exceeds room capacity (${selectedRoom.capacity})`,
      });
      return;
    }

    const startDateTime = `${data.date}T${data.startTime}:00`;
    const endDateTime = `${data.date}T${data.endTime}:00`;

    try {
      setLoading(true);
      await apiRequest(
        "post",
        "api/Booking/create",
        {
          id: 0,
          roomId: data.roomId,
          title: data.title.trim(),
          bookedBy: data.bookedBy.trim(),
          startTime: startDateTime,
          endTime: endDateTime,
          attendeeCount: data.attendeeCount,
        },
        (resp: unknown) => {
          setLoading(false);
          const response = resp as CreateBookingResponse;
          if (response?.status_code === 201 || response?.status_code === 200) {
            toast.success("Success!", {
              description:
                response.data?.message ?? "Booking created successfully",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
            onClose();
            refreshTable();
          } else {
            toast.error("Failed to create booking", {
              description:
                response?.data?.message ??
                response?.message ??
                "Something went wrong",
              action: {
                label: "Close",
                onClick: () => toast.dismiss(),
              },
            });
          }
        }
      );
    } catch (err) {
      setLoading(false);
      console.error(err);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col relative shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Create Booking
          </h2>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            onClick={onClose}
          >
            <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4"
          noValidate
        >
          {/* Room Dropdown */}
          <Field>
            <FieldLabel htmlFor="roomId">Room</FieldLabel>
            <Controller
              control={control}
              name="roomId"
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : ""}
                  onValueChange={(val) => field.onChange(Number(val))}
                >
                  <SelectTrigger
                    id="roomId"
                    className={`w-full h-10 ${
                      errors.roomId ? "border-red-500 focus:ring-red-500" : ""
                    }`}
                  >
                    <SelectValue placeholder="Select a room" />
                  </SelectTrigger>
                  <SelectContent>
                    {rooms.map((room) => (
                      <SelectItem key={room.id} value={String(room.id)}>
                        {room.name} (Capacity: {room.capacity})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.roomId && (
              <FieldError>{errors.roomId.message}</FieldError>
            )}
          </Field>

          {/* Title */}
          <Field>
            <FieldLabel htmlFor="title">Booking Title</FieldLabel>
            <Input
              id="title"
              type="text"
              placeholder="e.g. Sprint Planning"
              className={`h-10 ${
                errors.title ? "border-red-500 focus:ring-red-500" : ""
              }`}
              {...register("title")}
            />
            {errors.title && <FieldError>{errors.title.message}</FieldError>}
          </Field>

          {/* Booked By */}
          <Field>
            <FieldLabel htmlFor="bookedBy">Booked By</FieldLabel>
            <Input
              id="bookedBy"
              type="text"
              placeholder="Enter your name"
              className={`h-10 ${
                errors.bookedBy ? "border-red-500 focus:ring-red-500" : ""
              }`}
              {...register("bookedBy")}
            />
            {errors.bookedBy && (
              <FieldError>{errors.bookedBy.message}</FieldError>
            )}
          </Field>

          {/* Date, Start Time, End Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field>
              <FieldLabel htmlFor="date">Date</FieldLabel>
              <Input
                id="date"
                type="date"
                className={`h-10 ${
                  errors.date ? "border-red-500 focus:ring-red-500" : ""
                }`}
                {...register("date")}
              />
              {errors.date && <FieldError>{errors.date.message}</FieldError>}
            </Field>

            <Field>
              <FieldLabel htmlFor="startTime">Start Time</FieldLabel>
              <Input
                id="startTime"
                type="time"
                className={`h-10 ${
                  errors.startTime ? "border-red-500 focus:ring-red-500" : ""
                }`}
                {...register("startTime")}
              />
              {errors.startTime && (
                <FieldError>{errors.startTime.message}</FieldError>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="endTime">End Time</FieldLabel>
              <Input
                id="endTime"
                type="time"
                className={`h-10 ${
                  errors.endTime ? "border-red-500 focus:ring-red-500" : ""
                }`}
                {...register("endTime")}
              />
              {errors.endTime && (
                <FieldError>{errors.endTime.message}</FieldError>
              )}
            </Field>
          </div>

          {/* Attendee Count */}
          <Field>
            <FieldLabel htmlFor="attendeeCount">
              Attendee Count
              {selectedRoom ? ` (Max: ${selectedRoom.capacity})` : ""}
            </FieldLabel>
            <Input
              id="attendeeCount"
              type="number"
              min={1}
              max={selectedRoom?.capacity}
              placeholder="Enter attendee count"
              className={`h-10 ${
                errors.attendeeCount ? "border-red-500 focus:ring-red-500" : ""
              }`}
              {...register("attendeeCount", { valueAsNumber: true })}
            />
            {errors.attendeeCount && (
              <FieldError>{errors.attendeeCount.message}</FieldError>
            )}
          </Field>

          {/* Footer */}
          <div className="pt-4 mt-2 border-t dark:border-gray-700 flex justify-end gap-3">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="px-6"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="px-6 flex items-center justify-center gap-2"
            >
              {loading && <Loader2Icon className="h-4 w-4 animate-spin" />}
              Create Booking
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
