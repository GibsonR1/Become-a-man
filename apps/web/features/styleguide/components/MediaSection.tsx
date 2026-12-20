"use client";

import { QuoteCard, ShareCard, Stepper, VideoPlayer, notify } from "@bam/ui";
import { Trophy } from "lucide-react";
import { useState } from "react";
import { Section } from "../Section";
import { Usage } from "./Usage";

const CAPTIONS = { src: "/styleguide/sample-lesson.en.vtt", srclang: "en", label: "English" };

export function MediaSection() {
  const [generating, setGenerating] = useState(false);
  return (
    <Section
      id="media"
      title="Media, steps and quotes"
      intro="Lesson video with captions, quiz steps, quotes and share images."
    >
      <h3 className="mb-2 text-h4">Video player</h3>
      <Usage
        use="The Learn part of a lesson. Captions are always on offer, and the transcript is one link away."
        avoid="Autoplay with sound, or a video without captions."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <VideoPlayer
          title="Win the first hour (sample clip)"
          src="/styleguide/sample-lesson.webm"
          poster="/styleguide/sample-poster.jpg"
          captions={CAPTIONS}
          transcriptHref="#media-title"
        />
        <VideoPlayer
          title="Loading"
          src="/styleguide/sample-lesson.webm"
          captions={CAPTIONS}
          status="loading"
        />
        <VideoPlayer title="Unavailable" captions={CAPTIONS} />
        <VideoPlayer
          title="Ended"
          src="/styleguide/sample-lesson.webm"
          poster="/styleguide/sample-poster.jpg"
          captions={CAPTIONS}
          status="ended"
        />
      </div>

      <h3 className="mb-2 text-h4">Stepper</h3>
      <Usage
        use="Multi-step flows: the Man Profile quiz, onboarding."
        avoid="Dots for more than 12 steps; use the bar."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <Stepper total={12} current={3} stepLabel="Your values" label="Man Profile quiz" />
        <Stepper total={6} current={4} stepLabel="Faith" label="Onboarding" variant="dots" />
      </div>

      <h3 className="mb-2 text-h4">Quotes</h3>
      <Usage
        use="The Daily Code (large) and quotes from his role models."
        avoid="Quotes without a real source."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-2">
        <QuoteCard
          quote="Waste no more time arguing what a good man should be. Be one."
          author="Marcus Aurelius"
          source="Meditations, book 10"
          variant="large"
        />
        <QuoteCard
          quote="We are what we repeatedly do."
          author="Will Durant"
          source="The Story of Philosophy"
        />
      </div>

      <h3 className="mb-2 text-h4">Share cards</h3>
      <Usage
        use="Rank-ups and badges he can post. Nothing is posted for him."
        avoid="Sharing anything private: journal, coach chats or scores he hasn't chosen to share."
      />
      <div className="flex flex-wrap gap-8">
        <ShareCard
          kind="rank-up"
          title="Warrior"
          name="Gibson"
          detail="1,500 XP in 41 days"
          rank="warrior"
          generating={generating}
          onDownload={() => {
            setGenerating(true);
            window.setTimeout(() => {
              setGenerating(false);
              notify.info("Image downloads arrive with share images in Part 32.");
            }, 1200);
          }}
        />
        <ShareCard
          kind="badge"
          title="30-Day Discipline"
          name="Gibson"
          detail="30 check-ins in a row"
          badgeIcon={Trophy}
          format="square"
          onDownload={() => notify.info("Image downloads arrive with share images in Part 32.")}
        />
      </div>
    </Section>
  );
}
