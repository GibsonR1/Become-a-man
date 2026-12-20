"use client";

import { Button, LockedOverlay, PricingCard, UpgradePrompt, UsageMeter } from "@bam/ui";
import { Section } from "../Section";
import { Usage } from "./Usage";

const GAINS = [
  "Every tracker, tool and template",
  "All tracks, every level",
  "300 coach messages a month",
];

export function CommerceSection() {
  return (
    <Section
      id="commerce"
      title="Pricing and gating"
      intro="Honest prices, plain features, and locks that say exactly what unlocks them."
    >
      <h3 className="mb-2 text-h4">Pricing cards</h3>
      <Usage
        use="Pricing and upgrade pages. Core is highlighted."
        avoid="Fake urgency, crossed-out prices or countdowns."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-3">
        <PricingCard
          tier="free"
          tagline="Start with the basics."
          price={{ monthly: 0, yearly: 0 }}
          interval="month"
          features={[
            "Foundation level of 6 tracks",
            "Habit tracker and journal",
            "10 coach messages a week",
          ]}
          cta={{ label: "Join free", href: "#commerce-title" }}
          current
        />
        <PricingCard
          tier="core"
          tagline="Train every pillar."
          price={{ monthly: 19, yearly: 190 }}
          interval="month"
          highlighted
          note="7-day free trial, card needed"
          features={[
            "All tracks, all levels",
            "Every tracker, tool and template",
            "300 coach messages a month",
            "Monthly challenges",
          ]}
          cta={{ label: "Start 7-day trial", href: "#commerce-title" }}
        />
        <PricingCard
          tier="pro"
          tagline="Train with brothers."
          price={{ monthly: 49, yearly: 490 }}
          interval="year"
          features={[
            "Everything in Core",
            "Squads and an accountability partner",
            "Scenario Simulator and Journal Insights",
            "Monthly live Q&A",
          ]}
          cta={{ label: "Go Pro", href: "#commerce-title" }}
        />
      </div>

      <h3 className="mb-2 text-h4">Upgrade prompts</h3>
      <Usage
        use="Where a member meets a gated feature: card in place, inline in lists, dialog from an action."
        avoid="More than three gains, or vague ones."
      />
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <UpgradePrompt
          requiredTier="core"
          feature="The workout log"
          gains={GAINS}
          href="#commerce-title"
        />
        <div className="flex flex-col gap-4">
          <UpgradePrompt
            requiredTier="core"
            feature="The workout log"
            gains={GAINS}
            href="#commerce-title"
            variant="inline"
          />
          <UpgradePrompt
            requiredTier="pro"
            feature="The Scenario Simulator"
            gains={[
              "Rehearse hard conversations first",
              "Honest feedback on every attempt",
              "Squads and an accountability partner",
            ]}
            href="#commerce-title"
            variant="dialog"
            trigger={<Button variant="secondary">Practise a conversation</Button>}
          />
        </div>
      </div>

      <h3 className="mb-2 text-h4">Locked overlay</h3>
      <Usage
        use="A preview of gated content behind a clear lock. The preview can't be focused."
        avoid="Locking content without saying which tier opens it."
      />
      <div className="mb-10" data-testid="locked-sample">
        <LockedOverlay
          requiredTier="pro"
          reason="Practise the conversation before you have it."
          upgrade={{
            feature: "The Scenario Simulator",
            gains: ["Rehearse hard conversations first"],
            href: "#commerce-title",
          }}
        >
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-5">
            <p className="text-h4">Scenario: asking for a raise</p>
            <p className="text-text-muted">
              You have ten minutes with your manager. Open with the result you delivered.
            </p>
            <Button>Start the scenario</Button>
          </div>
        </LockedOverlay>
      </div>

      <h3 className="mb-2 text-h4">Usage meter</h3>
      <Usage
        use="AI messages used of the allowance, in the coach and Settings."
        avoid="Warning by colour alone; it says Running low."
      />
      <div className="grid gap-6 md:grid-cols-3">
        <UsageMeter used={120} limit={300} period="this month" />
        <UsageMeter used={252} limit={300} period="this month" />
        <UsageMeter
          used={10}
          limit={10}
          period="this week"
          resetsOn="2026-12-21"
          variant="compact"
        />
      </div>
    </Section>
  );
}
