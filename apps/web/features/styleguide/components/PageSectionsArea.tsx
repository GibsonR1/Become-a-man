"use client";

import {
  ComparisonTable,
  CTASection,
  EmailCaptureForm,
  FAQ,
  Hero,
  HowItWorks,
  LegalLayout,
  LongformSection,
  PillarGrid,
  PricingTable,
  PricingTeaser,
  StoryBlock,
  TestimonialStrip,
  type BillingInterval,
  type EmailCaptureResult,
} from "@bam/ui";
import { useState, type ReactNode } from "react";
import { Section } from "../Section";
import { Usage } from "./Usage";

const PILLARS = [
  {
    key: "mind",
    description: "Think clearly and hold steady under pressure.",
    topics: ["Mindset", "Self-control", "Planning your life"],
  },
  {
    key: "strength",
    description: "Build a body that works hard and lasts.",
    topics: ["Training", "Sleep and nutrition", "Self-defence"],
  },
  {
    key: "character",
    description: "Keep your word, starting with the small promises.",
    topics: ["Discipline", "Values", "Role models"],
  },
  {
    key: "connection",
    description: "Lead in friendship, dating and marriage with respect.",
    topics: ["Social skills", "Relationships", "Spotting manipulation"],
  },
  {
    key: "mission",
    description: "Build a career and the skills that pay.",
    topics: ["Career", "Sales", "Leadership"],
  },
  {
    key: "spirit",
    description: "Know what you live for and why.",
    topics: ["Faith", "Purpose", "Legacy"],
  },
] as const;

const TIERS = [
  {
    tier: "free",
    tagline: "Start with the basics.",
    price: { monthly: 0, yearly: 0 },
    features: [
      "Foundation level of 6 tracks",
      "Habit tracker and journal",
      "10 coach messages a week",
    ],
    cta: { label: "Join free", href: "#sections-title" },
  },
  {
    tier: "core",
    tagline: "Train every pillar.",
    price: { monthly: 19, yearly: 190 },
    highlighted: true,
    note: "7-day free trial, card needed",
    features: [
      "All tracks, all levels",
      "Every tracker, tool and template",
      "300 coach messages a month",
    ],
    cta: { label: "Start 7-day trial", href: "#sections-title" },
  },
  {
    tier: "pro",
    tagline: "Train with brothers.",
    price: { monthly: 49, yearly: 490 },
    features: ["Everything in Core", "Squads and a partner", "Scenario Simulator"],
    cta: { label: "Go Pro", href: "#sections-title" },
  },
  {
    tier: "forge",
    tagline: "Twelve weeks, coached.",
    price: null,
    features: ["A program written for you", "Weekly calls", "Direct messages with Gibson"],
    cta: { label: "Apply", href: "#sections-title" },
  },
] as const;

function Area({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="border-t border-dashed border-border pt-4">
      <p className="text-caption text-text-muted">{label}</p>
      {children}
    </div>
  );
}

export function PageSectionsArea() {
  const [interval, setInterval] = useState<BillingInterval>("month");
  return (
    <Section
      id="sections"
      title="Page sections"
      intro="The marketing sections at full width, with sample copy in the brand voice."
    >
      <Usage
        use="Public pages are assembled from these sections."
        avoid="Testimonials that aren't real and consented; with none, TestimonialStrip renders nothing."
      />
      <div className="flex flex-col gap-6">
        <Area label="Hero (h2 here; h1 on a page)">
          <Hero
            headingLevel={2}
            eyebrow="The academy for men"
            title="Become the man they can count on"
            subtitle="Six pillars, one daily plan and a coach who tells you the truth. Start free."
            primaryCta={{ label: "Join free", href: "#sections-title" }}
            secondaryCta={{ label: "Take the Man Score quiz", href: "#sections-title" }}
          />
        </Area>
        <Area label="PillarGrid">
          <PillarGrid
            title="Six pillars"
            intro="Every part of a man's life has a home here."
            pillars={PILLARS}
            hrefBase="#sections-title"
          />
        </Area>
        <Area label="HowItWorks">
          <HowItWorks
            title="How it works"
            steps={[
              {
                title: "Take the quiz",
                body: "Ten honest minutes. You get your Man Score across six pillars.",
              },
              {
                title: "Get your plan",
                body: "Built around your weakest pillar, not someone else's.",
              },
              {
                title: "Do one mission a day",
                body: "Small, real actions. Tick them off and watch the score move.",
              },
              {
                title: "Review every week",
                body: "Your coach looks back with you and sets the next week.",
              },
            ]}
          />
        </Area>
        <Area label="StoryBlock">
          <StoryBlock eyebrow="Member zero" title="Why I built this">
            <p>
              I knew what a good man looked like. I just wasn&apos;t living it, and nobody around me
              was asking.
            </p>
            <p>
              So I built the place I needed: one plan, one standard, and brothers who notice when
              you slip. I use it every day.
            </p>
          </StoryBlock>
        </Area>
        <Area label="TestimonialStrip (sample data, labelled)">
          <TestimonialStrip
            sample
            items={[
              {
                quote: "I train before work now. Three weeks in, I haven't missed one.",
                name: "Sample member",
                detail: "Core",
              },
              {
                quote: "The weekly review is the first time anyone has held me to my word.",
                name: "Sample member",
                detail: "Pro",
              },
            ]}
          />
        </Area>
        <Area label="PricingTeaser">
          <PricingTeaser
            title="Start free. Upgrade when you're ready."
            tiers={[
              { tier: "free", price: "$0", summary: "Foundation lessons, habits and journal." },
              { tier: "core", price: "$19 / month", summary: "Every track, tracker and tool." },
              {
                tier: "pro",
                price: "$49 / month",
                summary: "Squads, a partner and the simulator.",
              },
              { tier: "forge", price: "By application", summary: "Twelve weeks of coaching." },
            ]}
            cta={{ label: "See all plans", href: "#sections-title" }}
          />
        </Area>
        <Area label="PricingTable with BillingToggle">
          <PricingTable
            title="Plans"
            tiers={TIERS}
            interval={interval}
            onIntervalChange={setInterval}
          />
        </Area>
        <Area label="ComparisonTable (scrolls in its own box on phones)">
          <div className="py-8" data-testid="comparison-sample">
            <ComparisonTable
              caption="Compare plans"
              tiers={["free", "core", "pro", "forge"]}
              groups={[
                {
                  title: "Learn",
                  rows: [
                    {
                      feature: "Lessons",
                      values: {
                        free: "Foundation, 6 tracks",
                        core: "All tracks",
                        pro: "All, plus Master bonus",
                        forge: "Everything",
                      },
                    },
                    {
                      feature: "Programs",
                      values: {
                        free: "7-Day Reset",
                        core: true,
                        pro: "Early access",
                        forge: "Written for you",
                      },
                    },
                  ],
                },
                {
                  title: "Coach",
                  rows: [
                    {
                      feature: "AI coach messages",
                      values: {
                        free: "10 a week",
                        core: "300 a month",
                        pro: "Higher limit",
                        forge: "Unlimited",
                      },
                    },
                    {
                      feature: "Scenario Simulator",
                      values: { free: false, core: false, pro: true, forge: true },
                    },
                  ],
                },
                {
                  title: "Brotherhood",
                  rows: [
                    {
                      feature: "Squads and a partner",
                      values: { free: false, core: false, pro: true, forge: true },
                    },
                    {
                      feature: "Data export",
                      values: { free: false, core: false, pro: true, forge: true },
                    },
                  ],
                },
              ]}
            />
          </div>
        </Area>
        <Area label="FAQ">
          <FAQ
            items={[
              {
                question: "Can I cancel any time?",
                answer: "Yes. Cancel in Settings in two clicks. No calls, no forms.",
              },
              {
                question: "Is this religious?",
                answer:
                  "The academy is faith-neutral at its core. If faith matters to you, turn on faith content and the coach speaks to your tradition.",
              },
              {
                question: "Who is it for?",
                answer:
                  "Men 18 and over who want to be stronger in body, mind, character, relationships, work and faith.",
              },
            ]}
          />
        </Area>
        <Area label="LongformSection">
          <LongformSection eyebrow="Forge" title="Twelve weeks. One standard. No excuses.">
            <p>Forge is for the man who has done the work alone and wants someone in his corner.</p>
            <ul>
              <li>A program written for your life, not a template.</li>
              <li>A weekly group call and a one-to-one every other week.</li>
            </ul>
          </LongformSection>
        </Area>
        <Area label="EmailCaptureForm">
          <div className="py-8">
            <EmailCaptureForm
              source="styleguide"
              title="Get the weekly letter"
              description="One lesson, one mission, one win. Every Sunday."
              ctaLabel="Send it to me"
              onSubmit={(data) =>
                new Promise<EmailCaptureResult>((resolve) => {
                  window.setTimeout(() => {
                    resolve(
                      data.email.endsWith("@example.com")
                        ? { ok: false, message: "That address is already on the list." }
                        : { ok: true },
                    );
                  }, 800);
                })
              }
            />
          </div>
        </Area>
        <Area label="CTASection">
          <CTASection
            title="Start today. It's free."
            body="Take the quiz, get your plan, do the first mission tonight."
            cta={{ label: "Join free", href: "#sections-title" }}
            secondaryCta={{ label: "See plans", href: "#sections-title" }}
          />
        </Area>
        <Area label="LegalLayout and Prose (draft banner)">
          <LegalLayout title="Privacy policy" updated="2026-12-20" draft headingLevel={2}>
            <h3>What we collect</h3>
            <p>
              Only what the academy needs to work for you: your account, your Man Profile, and what
              you log.
            </p>
            <h3>What we never do</h3>
            <ul>
              <li>We never sell your data.</li>
              <li>We never show your journal or coach chats to anyone, including us.</li>
            </ul>
          </LegalLayout>
        </Area>
      </div>
    </Section>
  );
}
