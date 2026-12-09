export type GenericErrorResponse = {
  code?: string | number;
  status_code?: number;
  message?: string;
  data?: {
    message?: string;
  };
};

export type BaseResponse<T = unknown> = {
  status_code: number;
  data: T;
  message?: string;
};

export type Room = {
  id: number;
  name: string;
  capacity: number;
};

export type Booking = {
  id: number;
  roomId: number;
  title: string;
  bookedBy: string;
  startTime: string;
  endTime: string;
  attendeeCount: number;
};

export type RoomsListResponse = BaseResponse<{
  rooms?: Room[];
  message?: string;
}>;

export type BookingsListResponse = BaseResponse<{
  bookings?: Booking[];
  message?: string;
}>;

export type CreateBookingResponse = BaseResponse<{
  message?: string;
  booking?: Booking;
}>;

export type DeleteBookingResponse = BaseResponse<{
  message?: string;
}>;
