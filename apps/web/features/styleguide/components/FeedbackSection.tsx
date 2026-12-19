"use client";

import { Alert, Button, ProgressBar, notify } from "@bam/ui";
import { Section } from "../Section";
import { Usage } from "./Usage";

export function FeedbackSection() {
  return (
    <Section
      id="feedback"
      title="Feedback"
      intro="Toasts confirm what just happened; alerts stay in the page; progress shows how far."
    >
      <h3 className="mb-2 text-h4">Toasts</h3>
      <Usage
        use="A toast after an action (saved, deleted, XP earned). Errors stay until dismissed."
        avoid="Toasts for anything the member must act on later; use an alert in the page."
      />
      <div className="mb-10 flex flex-wrap gap-3">
        <Button
          variant="secondary"
          onClick={() => notify.success("Habit saved", { description: "You'll see it on Today." })}
        >
          Show success toast
        </Button>
        <Button variant="secondary" onClick={() => notify.info("Your weekly review is ready")}>
          Show info toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            notify.error("We couldn't save that. Try again.", {
              action: { label: "Retry", onClick: () => notify.success("Saved") },
            })
          }
        >
          Show error toast
        </Button>
        <Button variant="secondary" onClick={() => notify.xp(20, "Lesson complete")}>
          Show XP toast
        </Button>
      </div>

      <h3 className="mb-2 text-h4">Alerts</h3>
      <Usage
        use="Messages that belong to the page: a warning about a streak, an error in a form section, crisis resources."
        avoid="Alerts for routine confirmations (use a toast). Never make crisis resources dismissible."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-2">
        <Alert tone="info" title="New this week" dismissible>
          Two new lessons in the Discipline track.
        </Alert>
        <Alert tone="success" title="Streak kept">
          Seven days in a row. Keep going.
        </Alert>
        <Alert tone="warning" title="Your streak is at risk">
          You haven’t checked in today. There’s still time.
        </Alert>
        <Alert tone="danger" title="Payment failed">
          Update your card to keep Core features.
        </Alert>
        <Alert tone="crisis" title="You don’t have to carry this alone" className="md:col-span-2">
          If you’re thinking about harming yourself, call or text <a href="tel:988">988</a> in the
          US, or find a local line at <a href="https://findahelpline.com">findahelpline.com</a>. You
          can talk to someone right now.
        </Alert>
      </div>

      <h3 className="mb-2 text-h4">Progress</h3>
      <Usage
        use="How far through a track, program or upload."
        avoid="A progress bar with no label."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <ProgressBar label="Discipline track" value={3} max={5} valueText="3 of 5 lessons" />
        <ProgressBar
          label="30-Day Reset"
          value={12}
          max={30}
          valueText="Day 12 of 30"
          tone="steel"
        />
        <ProgressBar label="Water today" value={90} tone="success" />
        <ProgressBar label="Uploading video" />
      </div>
    </Section>
  );
}
