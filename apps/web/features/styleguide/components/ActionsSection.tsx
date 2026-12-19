import { Button, IconButton, TextLink, type ButtonVariant } from "@bam/ui";
import { ArrowRight, Plus, Settings, Trash2 } from "lucide-react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

const VARIANTS: { variant: ButtonVariant; label: string }[] = [
  { variant: "primary", label: "Start today" },
  { variant: "secondary", label: "See the plan" },
  { variant: "ghost", label: "Skip for now" },
  { variant: "destructive", label: "Delete habit" },
  { variant: "link", label: "Read the code" },
];

const STATES = [
  { name: "default", props: {} },
  { name: "hover", props: { "data-force-state": "hover" } },
  { name: "focus", props: { "data-force-state": "focus" } },
  { name: "active", props: { "data-force-state": "active" } },
  { name: "disabled", props: { disabled: true } },
  { name: "loading", props: { loading: true } },
] as const;

export function ActionsSection() {
  return (
    <>
      <Section
        id="buttons"
        title="Buttons"
        intro="Bronze for the one main action on a screen; everything else steps down."
      >
        <Usage
          use="Primary for the single most important action. Secondary and ghost for the rest. Destructive only for deleting or leaving."
          avoid="Two primary buttons on one screen, or a button that only navigates (use a link)."
        />
        <div className="space-y-6" data-testid="button-matrix">
          {VARIANTS.map(({ variant, label }) => (
            <div key={variant}>
              <h3 className="mb-2 text-h4 capitalize">{variant}</h3>
              <div className="flex flex-wrap items-end gap-4">
                {STATES.map((state) => (
                  <Sample key={state.name} label={state.name}>
                    <Button variant={variant} {...state.props}>
                      {label}
                    </Button>
                  </Sample>
                ))}
              </div>
            </div>
          ))}
          <div>
            <h3 className="mb-2 text-h4">Sizes and icons</h3>
            <div className="flex flex-wrap items-end gap-4">
              <Sample label="sm · 36 px">
                <Button size="sm">Small</Button>
              </Sample>
              <Sample label="md · 44 px">
                <Button size="md" leftIcon={<Plus />}>
                  Add habit
                </Button>
              </Sample>
              <Sample label="lg · 52 px">
                <Button size="lg" rightIcon={<ArrowRight />}>
                  Join free
                </Button>
              </Sample>
            </div>
            <div className="mt-4 max-w-sm">
              <Sample label="full width">
                <Button fullWidth>Build my plan</Button>
              </Sample>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="icon-buttons"
        title="Icon buttons"
        intro="Always labelled; the label shows as a tooltip on hover and focus."
      >
        <Usage
          use="Compact, well-known actions (settings, close, delete) where the icon is clear."
          avoid="Actions people would not recognise from the icon alone: use a Button with text."
        />
        <div className="flex flex-wrap items-end gap-4">
          <Sample label="ghost">
            <IconButton label="Open settings" icon={<Settings />} />
          </Sample>
          <Sample label="secondary">
            <IconButton label="Add a habit" icon={<Plus />} variant="secondary" />
          </Sample>
          <Sample label="destructive · lg">
            <IconButton label="Delete entry" icon={<Trash2 />} variant="destructive" size="lg" />
          </Sample>
          <Sample label="focus">
            <IconButton label="Settings (focused)" icon={<Settings />} data-force-state="focus" />
          </Sample>
          <Sample label="disabled">
            <IconButton label="Delete (disabled)" icon={<Trash2 />} disabled />
          </Sample>
        </div>
      </Section>

      <Section id="links" title="Links" intro="Links go somewhere; buttons do something.">
        <Usage
          use="Inline links in text, nav links in menus, subtle links for less important destinations."
          avoid="Links that trigger actions, or vague text like “click here”."
        />
        <div className="space-y-3">
          <p>
            Inline: read the <TextLink href="#links-title">coach charter</TextLink> before your
            first session.
          </p>
          <p>
            Nav:{" "}
            <TextLink variant="nav" href="#links-title">
              The academy
            </TextLink>
          </p>
          <p>
            Subtle:{" "}
            <TextLink variant="subtle" href="#links-title">
              Terms of service
            </TextLink>
          </p>
          <p>
            External:{" "}
            <TextLink href="https://findahelpline.com" external>
              Find a helpline
            </TextLink>
          </p>
          <p>
            Focus:{" "}
            <TextLink href="#links-title" data-force-state="focus">
              A focused link
            </TextLink>
          </p>
        </div>
      </Section>
    </>
  );
}
