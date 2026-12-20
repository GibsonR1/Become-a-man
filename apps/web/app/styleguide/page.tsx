import { ThemeToggle, Wordmark } from "@bam/ui";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isStyleguideEnabled } from "@/features/styleguide/access";
import { ColorSection } from "@/features/styleguide/ColorSection";
import { ActionsSection } from "@/features/styleguide/components/ActionsSection";
import { ChartsSection } from "@/features/styleguide/components/ChartsSection";
import { ChatSection } from "@/features/styleguide/components/ChatSection";
import { CommerceSection } from "@/features/styleguide/components/CommerceSection";
import { DailySection } from "@/features/styleguide/components/DailySection";
import { LearningSection } from "@/features/styleguide/components/LearningSection";
import { MediaSection } from "@/features/styleguide/components/MediaSection";
import { PageSectionsArea } from "@/features/styleguide/components/PageSectionsArea";
import { ToolsSection } from "@/features/styleguide/components/ToolsSection";
import { DisplaySection } from "@/features/styleguide/components/DisplaySection";
import { FeedbackSection } from "@/features/styleguide/components/FeedbackSection";
import { FormsSection } from "@/features/styleguide/components/FormsSection";
import { OverlaysSection } from "@/features/styleguide/components/OverlaysSection";
import { ProgressSection } from "@/features/styleguide/components/ProgressSection";
import { RanksSection } from "@/features/styleguide/components/RanksSection";
import { StatesSection } from "@/features/styleguide/components/StatesSection";
import { SurfacesSection } from "@/features/styleguide/components/SurfacesSection";
import { MotionDemo } from "@/features/styleguide/MotionDemo";
import {
  BrandSection,
  BreakpointSection,
  IconSection,
  RadiusSection,
  ShadowSection,
  SpacingSection,
} from "@/features/styleguide/ScaleSections";
import { Section } from "@/features/styleguide/Section";
import { TypeSection } from "@/features/styleguide/TypeSection";

export const metadata: Metadata = {
  title: "Styleguide",
  robots: { index: false, follow: false },
};

const CONTENTS = [
  { id: "colours", label: "Colours" },
  { id: "typography", label: "Typography" },
  { id: "spacing", label: "Spacing" },
  { id: "radius", label: "Radius" },
  { id: "shadows", label: "Shadows" },
  { id: "motion", label: "Motion" },
  { id: "breakpoints", label: "Breakpoints" },
  { id: "icons", label: "Icons" },
  { id: "brand", label: "Brand" },
  { id: "buttons", label: "Buttons" },
  { id: "icon-buttons", label: "Icon buttons" },
  { id: "links", label: "Links" },
  { id: "inputs", label: "Text inputs" },
  { id: "choices", label: "Choices" },
  { id: "display", label: "Display" },
  { id: "surfaces", label: "Surfaces" },
  { id: "overlays", label: "Overlays" },
  { id: "in-place", label: "Tabs and more" },
  { id: "feedback", label: "Feedback" },
  { id: "states", label: "States" },
  { id: "progress", label: "Progress" },
  { id: "ranks", label: "Ranks and streaks" },
  { id: "charts", label: "Charts" },
  { id: "learning", label: "Learning cards" },
  { id: "daily", label: "Missions and habits" },
  { id: "tools", label: "Trackers and tools" },
  { id: "chat", label: "Chat" },
  { id: "commerce", label: "Pricing and gating" },
  { id: "media", label: "Media and quotes" },
  { id: "sections", label: "Page sections" },
] as const;

export default async function StyleguidePage() {
  // Read the flag per request, not at build time.
  await connection();
  if (!isStyleguideEnabled(process.env)) notFound();

  return (
    <div className="mx-auto max-w-[75rem] px-4 py-8 md:px-6 xl:px-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <Wordmark size={32} />
          <h1 className="mt-4">Styleguide</h1>
          <p className="mt-2 max-w-prose text-text-muted">
            Every design token in one place. Components use these and nothing else.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <nav aria-label="Styleguide sections" className="mt-8">
        <ul className="flex flex-wrap gap-x-4 gap-y-2">
          {CONTENTS.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}-title`} className="inline-flex min-h-11 items-center">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main id="main" className="mt-6 space-y-12">
        <ColorSection />
        <TypeSection />
        <SpacingSection />
        <RadiusSection />
        <ShadowSection />
        <Section
          id="motion"
          title="Motion"
          intro="Fast 120 ms for hover and press, base 200 ms for open and close, slow 320 ms for sections. With reduced motion on, nothing slides."
        >
          <MotionDemo />
        </Section>
        <BreakpointSection />
        <IconSection />
        <BrandSection />
        <ActionsSection />
        <FormsSection />
        <DisplaySection />
        <SurfacesSection />
        <OverlaysSection />
        <FeedbackSection />
        <StatesSection />
        <ProgressSection />
        <RanksSection />
        <ChartsSection />
        <LearningSection />
        <DailySection />
        <ToolsSection />
        <ChatSection />
        <CommerceSection />
        <MediaSection />
        <PageSectionsArea />
      </main>
    </div>
  );
}
