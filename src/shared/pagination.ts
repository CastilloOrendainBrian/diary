import { z } from "zod";

// Shared between the API and the browser.

export const DEFAULT_PAGE_SIZE = 20;

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(DEFAULT_PAGE_SIZE),
});

export type PageQuery = z.infer<typeof pageQuerySchema>;

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function paginationOf(total: number, page: number, pageSize: number): Pagination {
  return { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) };
}
