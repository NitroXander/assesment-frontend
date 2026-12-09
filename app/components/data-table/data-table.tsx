"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type DataTableColumn<T> = {
  id: string;
  header: React.ReactNode | (() => React.ReactNode);
  accessorKey?: keyof T;
  cell?: (row: T) => React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
};

type DataTableProps<T> = {
  data: T[];
  columns: DataTableColumn<T>[];
  children?: React.ReactNode;
  loading?: boolean;
  defaultPageSize?: number;
};

function skeletonClass() {
  return "h-10 my-1 w-full rounded-md animate-pulse bg-gray-200 dark:bg-gray-800 text-muted-foreground text-xs font-medium flex items-center justify-center";
}

export default function DataTable<T>({
  data,
  columns,
  children,
  loading = false,
  defaultPageSize = 10,
}: Readonly<DataTableProps<T>>) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(defaultPageSize);

  const entryTotal = data.length;
  const lastPage = Math.max(1, Math.ceil(entryTotal / perPage));
  const safePage = Math.min(currentPage, lastPage);

  React.useEffect(() => {
    if (currentPage > lastPage) {
      setCurrentPage(1);
    }
  }, [currentPage, lastPage]);

  const startIndex = (safePage - 1) * perPage;
  const paginatedRows = data.slice(startIndex, startIndex + perPage);

  const entryFrom = entryTotal === 0 ? 0 : startIndex + 1;
  const entryTo =
    entryTotal === 0 ? 0 : Math.min(startIndex + paginatedRows.length, entryTotal);

  return (
    <div>
      <div className="w-full rounded-lg border p-1">
        {children && (
          <div className="flex items-center p-2">
            <div className="w-full">{children}</div>
          </div>
        )}

        <div className="overflow-hidden rounded-md m-2">
          <Table>
            <TableHeader className="bg-gray-100 dark:bg-gray-800">
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column.id} className={column.headerClassName}>
                    {typeof column.header === "function"
                      ? column.header()
                      : column.header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow className="w-full p-0">
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 w-full text-center p-2"
                  >
                    <div className={skeletonClass()}>Loading...</div>
                    <div className={skeletonClass()}>Loading...</div>
                    <div className={skeletonClass()}>Loading...</div>
                    <div className={skeletonClass()}>Loading...</div>
                    <div className={skeletonClass()}>Loading...</div>
                  </TableCell>
                </TableRow>
              ) : paginatedRows.length > 0 ? (
                paginatedRows.map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.cellClassName}>
                        {column.cell
                          ? column.cell(row)
                          : column.accessorKey
                            ? String(row[column.accessorKey] ?? "")
                            : null}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-4">
        <p className="text-sm text-muted-foreground">
          Showing {entryFrom} to {entryTo} of {entryTotal} entries
        </p>

        <div className="flex flex-wrap justify-center items-center gap-6">
          <div className="items-center flex text-sm gap-2">
            <p>Rows per page</p>
            <Select
              value={String(perPage)}
              onValueChange={(value) => {
                if (!value) return;
                const newPerPage = Number.parseInt(value, 10);
                if (!Number.isNaN(newPerPage)) {
                  setPerPage(newPerPage);
                  setCurrentPage(1);
                }
              }}
            >
              <SelectTrigger size="sm" className="w-18" id="rows-per-page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex text-sm">
            Page {safePage} of {lastPage}
          </div>

          <div className="space-x-2">
            <Button
              className="h-9 w-9"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(1)}
              disabled={safePage <= 1}
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            <Button
              className="h-9 w-9"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              className="h-9 w-9"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(lastPage, p + 1))}
              disabled={safePage >= lastPage}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              className="h-9 w-9"
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(lastPage)}
              disabled={safePage >= lastPage}
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
