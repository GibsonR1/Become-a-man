import {
  Avatar,
  Badge,
  Button,
  Kbd,
  Skeleton,
  SkipLink,
  Spinner,
  Tooltip,
  VisuallyHidden,
  type BadgeTone,
} from "@bam/ui";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

const TONES: BadgeTone[] = ["neutral", "accent", "success", "warning", "danger", "steel"];

export function DisplaySection() {
  return (
    <Section
      id="display"
      title="Display"
      intro="Small pieces that label, show who someone is, or show that something is loading."
    >
      <h3 className="mb-2 text-h4">Badges</h3>
      <Usage
        use="Short status labels (Done, At risk, Pro). Pair status colours with words."
        avoid="Long text, or colour as the only signal."
      />
      <div className="mb-10 space-y-3">
        {(["solid", "soft"] as const).map((appearance) => (
          <div key={appearance} className="flex flex-wrap gap-2">
            {TONES.map((tone) => (
              <Badge key={tone} tone={tone} appearance={appearance}>
                {tone} {appearance}
              </Badge>
            ))}
          </div>
        ))}
      </div>

      <h3 className="mb-2 text-h4">Avatars</h3>
      <Usage
        use="A member's photo or initials beside their name."
        avoid="Decorative people images (use real photography)."
      />
      <div className="mb-10 flex flex-wrap items-end gap-4">
        {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
          <Sample key={size} label={size}>
            <Avatar name="Marcus Aurelius" size={size} />
          </Sample>
        ))}
        <Sample label="rank ring">
          <Avatar name="Gibson" size="lg" ring="accent" />
        </Sample>
        <Sample label="steel ring">
          <Avatar name="Theodore Roosevelt" size="lg" ring="steel" />
        </Sample>
      </div>

      <h3 className="mb-2 text-h4">Tooltip</h3>
      <Usage
        use="A short extra label on hover and focus."
        avoid="Anything essential: tooltips are easy to miss."
      />
      <div className="mb-10">
        <Tooltip content="Days in a row you kept every habit">
          <Button variant="secondary">What is a streak?</Button>
        </Tooltip>
      </div>

      <h3 className="mb-2 text-h4">Loading</h3>
      <Usage
        use="Skeletons where content will appear; a spinner for a short action."
        avoid="A spinner for a whole page (use skeletons), or loading states without a label."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <div
          role="group"
          className="space-y-3"
          aria-busy="true"
          aria-label="Example: lesson card loading"
        >
          <Skeleton shape="text" className="w-2/3" />
          <Skeleton shape="text" />
          <div className="flex items-center gap-3">
            <Skeleton shape="circle" />
            <Skeleton shape="rect" className="h-10" />
          </div>
          <Skeleton shape="card" />
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Sample label="sm">
            <Spinner size="sm" label="Loading small" />
          </Sample>
          <Sample label="md">
            <Spinner size="md" label="Loading medium" />
          </Sample>
          <Sample label="lg">
            <Spinner size="lg" label="Loading large" />
          </Sample>
        </div>
      </div>

      <h3 className="mb-2 text-h4">Keyboard, hidden text and skip link</h3>
      <div className="space-y-3">
        <p>
          Search the library with <Kbd keys={["Ctrl", "K"]} />.
        </p>
        <p>
          Hidden text: this sentence ends with a note only screen readers hear.
          <VisuallyHidden>
            {" "}
            Screen-reader note: VisuallyHidden keeps text for assistive technology.
          </VisuallyHidden>
        </p>
        <p className="text-body-sm text-text-muted">
          The skip link below is hidden until it has keyboard focus, then appears at the top left of
          the screen.
        </p>
        <SkipLink href="#display-title">Skip to the display section</SkipLink>
      </div>
    </Section>
  );
}
