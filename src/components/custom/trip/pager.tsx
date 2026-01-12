"use client";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useTripFilter } from "@/lib/contexts/TripFilterContext";

const Pager = () => {
  const filter = useTripFilter();
  // Helper to get compact page numbers with ellipsis
  const getPageNumbers = (current: number, total: number) => {
    const delta = 2;
    const range: (number | string)[] = [];
    const left = Math.max(1, current - delta);
    const right = Math.min(total, current + delta + 1);
    let l: number;
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= left && i < right)) {
        range.push(i);
      } else if (range[range.length - 1] !== "...") {
        range.push("...");
      }
    }
    return range;
  };

  const totalPages = filter.pager?.totalPages || 0;
  const currentPage = filter.page + 1; // 1-based
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <Pagination className="justify-center mt-4">
      <PaginationContent>
        <PaginationItem className="cursor-pointer">
          <PaginationPrevious
            onClick={() => {
              if (filter.page > 0) {
                filter.handlePageChange(filter.page - 1);
              }
            }}
          />
        </PaginationItem>
        {pageNumbers.map((page, idx) =>
          page === "..." ? (
            <PaginationItem key={"ellipsis-" + idx}>
              <span className="px-2">...</span>
            </PaginationItem>
          ) : (
            <PaginationItem key={page} className="cursor-pointer">
              <PaginationLink
                isActive={currentPage === page}
                onClick={() => filter.handlePageChange(Number(page) - 1)}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          )
        )}
        <PaginationItem className="cursor-pointer">
          <PaginationNext
            onClick={() => {
              if (filter.pager && filter.page < filter.pager.totalPages - 1) {
                filter.handlePageChange(filter.page + 1);
              }
            }}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
};

export default Pager;
