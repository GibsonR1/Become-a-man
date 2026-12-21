import { Card, Container, Grid, PageHeader, Separator, Stack } from "@bam/ui";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

export function SurfacesSection() {
  return (
    <Section
      id="surfaces"
      title="Surfaces and layout"
      intro="Cards hold related content; layout helpers keep spacing on the token scale."
    >
      <Usage
        use="Card for a group of related content; an interactive card when the whole card goes to one place."
        avoid="Nested cards, or a card with several separate links and an asChild link around them."
      />
      <Grid cols={4} gap={4} className="mb-8">
        <Sample label="flat">
          <Card variant="flat" className="w-full">
            Flat on the page
          </Card>
        </Sample>
        <Sample label="raised">
          <Card variant="raised" className="w-full">
            Raised
          </Card>
        </Sample>
        <Sample label="outlined">
          <Card variant="outlined" className="w-full">
            Outlined
          </Card>
        </Sample>
        <Sample label="interactive and selected">
          <Stack gap={2} className="w-full">
            <Card variant="interactive" asChild>
              <a href="#surfaces-title">Mind: 4 tracks</a>
            </Card>
            <Card variant="interactive" asChild selected>
              <a href="#surfaces-title">Strength: chosen</a>
            </Card>
          </Stack>
        </Sample>
      </Grid>
      <h3 className="mb-2 text-h4">Page header</h3>
      <Card variant="outlined" className="mb-8">
        <PageHeader
          title="Habits"
          description="Small things, done every day."
          breadcrumb={[{ label: "Track", href: "#surfaces-title" }, { label: "Habits" }]}
          actions={null}
          variant="compact"
          level={2}
        />
      </Card>
      <h3 className="mb-2 text-h4">Container, stack, grid and separator</h3>
      <Container
        className="rounded-md border border-dashed border-border-input py-4"
        aria-label="Container example"
        as="section"
      >
        <Stack gap={3}>
          <p className="text-body-sm text-text-muted">
            Container: 1200 px max, gutters 16 / 24 / 32 px.
          </p>
          <Separator />
          <Grid cols={3} gap={3}>
            {["One", "Two", "Three"].map((label) => (
              <div key={label} className="rounded-sm bg-surface-raised p-3 text-center">
                {label}
              </div>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Section>
  );
}
