import { describe, expect, it } from "vitest";
import { paginateItems } from "./paginate";

describe("paginateItems", () => {
  it("slices a page and clamps overflow", () => {
    const items = Array.from({ length: 25 }, (_, index) => index + 1);
    expect(paginateItems(items, 2)).toMatchObject({
      page: 2,
      totalPages: 2,
      totalResults: 25,
      items: [21, 22, 23, 24, 25],
    });
    expect(paginateItems(items, 9).page).toBe(2);
    expect(paginateItems([], 3)).toMatchObject({ page: 1, totalPages: 1, items: [] });
  });
});
