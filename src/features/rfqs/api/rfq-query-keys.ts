import type { RfqFilters } from "../schemas/rfq.schema";

export const rfqKeys = {
  all: ["session", "rfqs"] as const,
  lists: ["session", "rfqs", "list"] as const,
  list: (filters: RfqFilters) => [...rfqKeys.lists, filters] as const,
  detail: (id: string) => [...rfqKeys.all, "detail", id] as const,
};
