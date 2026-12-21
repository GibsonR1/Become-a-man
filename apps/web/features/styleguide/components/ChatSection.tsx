"use client";

import { CRISIS_RESOURCES } from "@bam/core";
import { Badge, ChatBubble, Composer, CrisisPanel, NextActionCard, notify } from "@bam/ui";
import { useState } from "react";
import { Section } from "../Section";
import { CRISIS_DRAFT } from "./crisis-draft";
import { Usage } from "./Usage";

export function ChatSection() {
  const [added, setAdded] = useState(false);
  return (
    <Section
      id="chat"
      title="Chat"
      intro="The coach conversation. Messages render a safe markdown subset; HTML always shows as plain text."
    >
      <h3 className="mb-2 text-h4">Messages</h3>
      <Usage
        use="The coach chat, member right and coach left; notices in the middle."
        avoid="Rendering message HTML. Use the safe renderer only."
      />
      <div
        className="mb-10 flex flex-col gap-4 rounded-lg border border-border bg-bg p-4"
        data-testid="chat-samples"
      >
        <ChatBubble
          author="member"
          content="I keep skipping training after work. By 18:00 I'm done."
          timestamp="2026-12-18T18:42:00Z"
        />
        <ChatBubble
          author="coach"
          content={
            "Then stop asking the tired man to decide. Two changes:\n\n- **Train before work** three days this week: Monday, Wednesday, Friday.\n- Pack the bag tonight and put it by the door.\n\nWhich day goes first?"
          }
          timestamp="2026-12-18T18:42:30Z"
        />
        <ChatBubble author="member" content={'Is this <b>bold</b>? <script>alert("hi")</script>'} />
        <ChatBubble
          author="coach"
          content="Fair question. Here's how I'd set up Monday"
          streaming
        />
        <ChatBubble
          author="coach"
          content=""
          error="That reply didn't come through."
          onRetry={() => notify.info("This is the styleguide, so nothing is resent.")}
        />
        <ChatBubble
          author="system"
          content="**Limit reached.** You've used this week's 10 messages. They reset on Monday."
        />
      </div>

      <h3 className="mb-2 text-h4">Composer</h3>
      <Usage
        use="The chat input. Enter sends, Shift+Enter adds a line."
        avoid="Hiding why it is disabled; the reason replaces the help text."
      />
      <div className="mb-10 grid gap-6 md:grid-cols-2">
        <Composer
          onSend={(message) => notify.success("Sent", { description: message })}
          remaining={{ count: 12, period: "this month" }}
        />
        <Composer
          onSend={() => undefined}
          disabledReason="You've used this week's 10 messages. Upgrade to Core for 300 a month."
        />
      </div>

      <h3 className="mb-2 text-h4">Next action</h3>
      <Usage
        use="The coach's one concrete next step at the end of a reply."
        avoid="More than one next action per reply."
      />
      <div className="mb-10 flex flex-col gap-3">
        <NextActionCard
          action="Pack your gym bag tonight and put it by the door."
          added={added}
          onAddToToday={() => {
            setAdded(true);
          }}
        />
        <NextActionCard
          action="Book the 7:00 class for Wednesday."
          onAddToToday={() => undefined}
          added
        />
      </div>

      <h3 className="mb-2 flex flex-wrap items-center gap-2 text-h4">
        Crisis panel{" "}
        <Badge tone="warning" appearance="soft">
          Draft — Gibson to review
        </Badge>
      </h3>
      <Usage
        use="Only when crisis signs are detected. Human-written text from content/charter/crisis-message.md. Helplines come from @bam/core (Q25) and are verified in Part 62."
        avoid="Animation, a close button, or AI-written words here."
      />
      <CrisisPanel
        title={CRISIS_DRAFT.title}
        message={CRISIS_DRAFT.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        resources={CRISIS_RESOURCES}
      />
    </Section>
  );
}
