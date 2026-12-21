import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./Card";
import { Container, Grid, Stack } from "./Layout";
import { PageHeader } from "./PageHeader";
import { Separator } from "./Separator";
import { Table } from "./Table";

describe("Card", () => {
  it.each(["flat", "raised", "outlined", "interactive"] as const)(
    "renders the %s variant",
    (variant) => {
      render(<Card variant={variant}>Lesson</Card>);
      expect(screen.getByText("Lesson")).toBeInTheDocument();
    },
  );

  it("makes the whole interactive card one link with asChild, and marks a selected card", () => {
    render(
      <Card variant="interactive" asChild selected>
        <a href="/app/learn/mind">Mind</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Mind" });
    expect(link).toHaveAttribute("data-selected", "true");
    expect(link).toHaveClass("border-accent");
  });
});

describe("layout helpers", () => {
  it("renders Container, Stack and Grid with token spacing and a chosen element", () => {
    render(
      <Container as="section" aria-label="Content">
        <Stack gap={6}>
          <Grid cols={3} gap={4} as="ul" aria-label="Cards">
            <li>One</li>
          </Grid>
        </Stack>
      </Container>,
    );
    expect(screen.getByRole("region", { name: "Content" })).toHaveClass("max-w-[75rem]", "px-4");
    expect(screen.getByRole("list", { name: "Cards" })).toHaveClass(
      "grid",
      "gap-4",
      "xl:grid-cols-3",
    );
  });

  it("Separator is decorative by default and can be semantic", () => {
    render(
      <>
        <Separator data-testid="decorative" />
        <Separator decorative={false} />
      </>,
    );
    expect(screen.getByTestId("decorative")).toHaveAttribute("role", "none");
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });
});

describe("PageHeader", () => {
  it("has one h1, a description, actions and a breadcrumb with the current page marked", () => {
    render(
      <PageHeader
        title="Habits"
        description="Small things, every day."
        actions={<button type="button">Add habit</button>}
        breadcrumb={[{ label: "Track", href: "/app/track" }, { label: "Habits" }]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Habits" })).toBeInTheDocument();
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav).toHaveTextContent("Track");
    expect(screen.getByText("Habits", { selector: "[aria-current]" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("button", { name: "Add habit" })).toBeInTheDocument();
  });
});

describe("Table", () => {
  it("is a captioned table in a keyboard-scrollable region", () => {
    render(
      <Table caption="Weekly totals">
        <tbody>
          <tr>
            <td>Pushups</td>
          </tr>
        </tbody>
      </Table>,
    );
    expect(screen.getByRole("table", { name: "Weekly totals" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Weekly totals" })).toHaveAttribute("tabindex", "0");
  });
});
