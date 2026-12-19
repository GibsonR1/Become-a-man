import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Pagination, pageWindow } from "./Pagination";

const href = (p: number) => `/blog?page=${String(p)}`;

describe("pageWindow", () => {
  it("shows the ends and the neighbours of the current page, with gaps as 0", () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(5, 10)).toEqual([1, 0, 4, 5, 6, 0, 10]);
    expect(pageWindow(2, 10)).toEqual([1, 2, 3, 0, 10]);
  });
});

describe("Pagination", () => {
  it("marks the current page and links the others", () => {
    render(<Pagination page={2} pageCount={4} hrefFor={href} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Page 3" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: /Previous/ })).toHaveAttribute("href", "/blog?page=1");
    expect(screen.getByRole("link", { name: /Next/ })).toHaveAttribute("href", "/blog?page=3");
  });

  it("disables Previous on the first page and Next on the last", () => {
    const { rerender } = render(<Pagination page={1} pageCount={4} hrefFor={href} />);
    expect(screen.queryByRole("link", { name: /Previous/ })).not.toBeInTheDocument();
    expect(screen.getByText("Previous").closest("[aria-disabled]")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    rerender(<Pagination page={4} pageCount={4} hrefFor={href} />);
    expect(screen.queryByRole("link", { name: /Next/ })).not.toBeInTheDocument();
    expect(screen.getByText("Next").closest("[aria-disabled]")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("renders nothing for a single page", () => {
    const { container } = render(<Pagination page={1} pageCount={1} hrefFor={href} />);
    expect(container).toBeEmptyDOMElement();
  });
});
