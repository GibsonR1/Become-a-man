import type { TrackerTemplate } from "@bam/core";

export interface LessonSeed {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly minutes: number;
  readonly mission: string;
  readonly tracker: TrackerTemplate | null;
  readonly reflect: string;
}

/**
 * Foundation lessons for the three MVP tracks (Q02) with every part filled in, and
 * metadata-only lessons for the other free tracks. Lesson bodies are MDX (Parts 20 and 45).
 */
export const FOUNDATION_LESSONS: Readonly<Record<string, readonly LessonSeed[]>> = {
  "discipline-and-responsibility": [
    {
      slug: "win-the-first-hour",
      title: "Win the first hour",
      summary: "The day is decided before seven. Own the first hour and the rest follows.",
      minutes: 8,
      mission:
        "For three days, get up at the same time, make your bed and do ten minutes of something hard before you touch your phone.",
      tracker: { kind: "habit", name: "Phone-free first hour" },
      reflect: "What changed on the days you won the first hour?",
    },
    {
      slug: "keep-small-promises",
      title: "Keep small promises",
      summary:
        "Discipline is keeping your word to yourself, starting with promises small enough to keep.",
      minutes: 7,
      mission: "Each morning for five days, write one small promise. Keep it before noon.",
      tracker: { kind: "checklist", items: ["Promise written", "Promise kept by noon"] },
      reflect: "Which promise was hardest to keep, and what got in the way?",
    },
    {
      slug: "own-your-mess",
      title: "Own your mess",
      summary:
        "Responsibility means no excuses, even when it isn't your fault. Ownership is where power starts.",
      minutes: 9,
      mission:
        "Pick one problem you've been blaming on someone else. Take one concrete step to fix it today.",
      tracker: { kind: "habit", name: "One owned action a day" },
      reflect: "What did taking ownership cost you, and what did it give you back?",
    },
    {
      slug: "do-it-anyway",
      title: "Do it anyway",
      summary:
        "Motivation comes and goes. Men who build things act on the days they don't feel like it.",
      minutes: 6,
      mission:
        "Choose the task you've avoided longest. Give it twenty minutes today, mood or no mood.",
      tracker: { kind: "metric", type: "discipline", metric: "urges_resisted", unit: "" },
      reflect: "How did you feel ten minutes in, compared with before you started?",
    },
    {
      slug: "set-your-standard",
      title: "Set your standard",
      summary:
        "A standard is the line you don't drop below. Write it down so you can't pretend you forgot.",
      minutes: 10,
      mission:
        "Write five lines: when you wake, how you train, what you eat, how you speak, when you sleep. Live it for seven days.",
      tracker: { kind: "checklist", items: ["Wake time", "Training", "Food", "Words", "Bedtime"] },
      reflect: "Which line of your standard slipped first, and why?",
    },
  ],
  "mindset-and-psychology": [
    {
      slug: "thoughts-are-not-orders",
      title: "Thoughts are not orders",
      summary: "Your mind will offer excuses all day. You don't have to obey them.",
      minutes: 7,
      mission: "Three times today, catch an excuse in your head, say it out loud, then act anyway.",
      tracker: { kind: "habit", name: "Name it, then act" },
      reflect: "What excuse showed up most, and what did you do instead?",
    },
    {
      slug: "control-what-you-can",
      title: "Control what you can",
      summary:
        "Split your worries into what you control and what you don't. Put your effort only into the first.",
      minutes: 8,
      mission:
        "List everything you're worried about. Mark each one: mine or not mine. Act on one 'mine' today.",
      tracker: { kind: "checklist", items: ["Worries listed", "Each one marked", "One acted on"] },
      reflect: "What did you let go of, and how did it feel?",
    },
    {
      slug: "fix-your-inputs",
      title: "Fix your inputs",
      summary: "What you watch and read shapes what you think. Guard the gate.",
      minutes: 6,
      mission:
        "Unfollow ten accounts that make you worse and keep your phone out of the bedroom for five nights.",
      tracker: { kind: "metric", type: "discipline", metric: "no_phone_hours", unit: "h" },
      reflect: "What did you notice with less noise in your head?",
    },
    {
      slug: "pressure-is-a-privilege",
      title: "Pressure is a privilege",
      summary: "Pressure means something is at stake. Train for it with small, chosen discomfort.",
      minutes: 7,
      mission:
        "Take a cold shower every morning for five days: thirty seconds the first day, a minute by the last.",
      tracker: { kind: "metric", type: "discipline", metric: "cold_showers", unit: "" },
      reflect: "How did you talk yourself into the cold water, and could you use that again?",
    },
    {
      slug: "coach-yourself",
      title: "Coach yourself",
      summary: "Talk to yourself the way a good coach would: honest, demanding and on your side.",
      minutes: 8,
      mission:
        "Write the three things you tell yourself when you fail. Rewrite each one the way a coach who believed in you would say it.",
      tracker: null,
      reflect: "Which rewrite will you use the next time you fall short?",
    },
  ],
  "fitness-and-training": [
    {
      slug: "train-three-times",
      title: "Train three times a week",
      summary: "You don't need a perfect plan. You need three sessions a week, every week.",
      minutes: 7,
      mission: "Put three 30-minute sessions in your calendar this week, then do all three.",
      tracker: { kind: "metric", type: "workout", metric: "session", unit: "" },
      reflect: "What made it easier to show up for the third session?",
    },
    {
      slug: "learn-the-big-movements",
      title: "Learn the big movements",
      summary: "Squat, push, pull, hinge and carry. Learn them well and you can train anywhere.",
      minutes: 12,
      mission:
        "Practise each of the five movements with your body weight, ten slow reps each, on two days this week.",
      tracker: { kind: "checklist", items: ["Squat", "Push", "Pull", "Hinge", "Carry"] },
      reflect: "Which movement felt weakest, and how will you train it?",
    },
    {
      slug: "walk-more-than-you-sit",
      title: "Walk more than you sit",
      summary: "Steps are the cheapest training there is. Walk every day.",
      minutes: 5,
      mission: "Hit 8,000 steps a day for five days. Take calls on your feet.",
      tracker: { kind: "metric", type: "body", metric: "steps", unit: "steps" },
      reflect: "Where did the extra steps come from?",
    },
    {
      slug: "sleep-is-training",
      title: "Sleep is training",
      summary: "Muscle, mood and willpower are rebuilt at night. Guard your sleep like a workout.",
      minutes: 8,
      mission: "Be in bed at the same time for five nights, with the phone out of the room.",
      tracker: { kind: "metric", type: "body", metric: "sleep", unit: "h" },
      reflect: "How did your training and temper change with steady sleep?",
    },
    {
      slug: "eat-like-it-matters",
      title: "Eat like it matters",
      summary: "Protein at every meal, water before coffee and real food most of the time.",
      minutes: 9,
      mission:
        "Eat protein at every meal for five days and drink a glass of water before your first coffee.",
      tracker: { kind: "habit", name: "Protein at every meal" },
      reflect: "What was the hardest meal to fix, and how did you fix it?",
    },
  ],
  "social-intelligence": [
    {
      slug: "read-the-room",
      title: "Read the room",
      summary: "Notice before you speak: who is tense, who is left out, what the mood needs.",
      minutes: 7,
      mission:
        "In your next three group conversations, notice one person who's quiet and bring them in.",
      tracker: { kind: "metric", type: "social", metric: "conversations", unit: "" },
      reflect: "What did you notice that you would have missed before?",
    },
    {
      slug: "start-the-conversation",
      title: "Start the conversation",
      summary: "Someone has to go first. Let it be you.",
      minutes: 6,
      mission: "Start one conversation a day with someone you don't know for five days.",
      tracker: { kind: "metric", type: "social", metric: "conversations", unit: "" },
      reflect: "Which opener worked best for you?",
    },
    {
      slug: "listen-to-understand",
      title: "Listen to understand",
      summary: "Most people listen to reply. Listen to understand and people will trust you.",
      minutes: 8,
      mission:
        "In one important conversation, ask two follow-up questions before giving your view.",
      tracker: null,
      reflect: "What did you learn by asking instead of telling?",
    },
  ],
  "career-building": [
    {
      slug: "know-your-value",
      title: "Know your value",
      summary: "Write down what you deliver. If you can't name it, nobody else will.",
      minutes: 8,
      mission: "List five results you delivered in the last year, with numbers where you can.",
      tracker: null,
      reflect: "Which result are you proudest of, and why?",
    },
    {
      slug: "one-skill-that-pays",
      title: "One skill that pays",
      summary: "Pick one skill that raises your income and practise it every week.",
      minutes: 7,
      mission: "Choose one paid skill and book three 30-minute practice blocks this week.",
      tracker: { kind: "habit", name: "Skill practice block" },
      reflect: "What did you get better at this week?",
    },
    {
      slug: "show-up-early",
      title: "Show up early",
      summary: "Reliability is rare. Be the man who's there before he's needed.",
      minutes: 5,
      mission: "Arrive ten minutes early to everything for a week.",
      tracker: { kind: "habit", name: "Ten minutes early" },
      reflect: "How did people respond to you being early?",
    },
  ],
  "purpose-and-legacy": [
    {
      slug: "write-your-eulogy",
      title: "Write your eulogy",
      summary: "Decide what you want said about you, then live so it's true.",
      minutes: 10,
      mission: "Write the five sentences you want spoken at your funeral.",
      tracker: null,
      reflect: "Which sentence isn't true yet?",
    },
    {
      slug: "who-depends-on-you",
      title: "Who depends on you",
      summary: "Purpose often starts with the people who need you to be strong.",
      minutes: 7,
      mission: "Name three people who depend on you and do one thing for each this week.",
      tracker: { kind: "checklist", items: ["First person", "Second person", "Third person"] },
      reflect: "What did serving them teach you about yourself?",
    },
    {
      slug: "build-something-that-lasts",
      title: "Build something that lasts",
      summary: "A legacy is built in small acts repeated for years.",
      minutes: 8,
      mission: "Choose one thing you'll build over ten years and take its first step today.",
      tracker: null,
      reflect: "What will this look like in ten years if you keep going?",
    },
  ],
};
