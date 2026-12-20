import { LessonCard, ProgramCard, TrackCard } from "@bam/ui";
import { Section } from "../Section";
import { Usage } from "./Usage";

const LESSON = {
  href: "#learning-title",
  title: "Win the first hour",
  durationMinutes: 8,
  level: "foundation",
  pillar: "character",
} as const;

export function LearningSection() {
  return (
    <Section
      id="learning"
      title="Learning cards"
      intro="Lessons, tracks and programs. Each card is one link; its state is said in words, not only shown."
    >
      <h3 className="mb-2 text-h4">Lesson cards</h3>
      <Usage
        use="Lesson lists on track pages (row), featured lessons (card) and Continue learning (compact)."
        avoid="Buttons inside the card; the whole card is the link."
      />
      <div className="mb-6 flex flex-col gap-3">
        <LessonCard {...LESSON} number={1} state="complete" />
        <LessonCard
          {...LESSON}
          number={2}
          title="One alarm, no snooze"
          state="in-progress"
          progress={45}
        />
        <LessonCard
          {...LESSON}
          number={3}
          title="Make your bed like it matters"
          state="not-started"
        />
        <LessonCard
          {...LESSON}
          number={1}
          level="builder"
          title="The 5 a.m. standard"
          durationMinutes={11}
          state="locked"
          requiredTier="core"
        />
      </div>
      <div className="mb-10 grid gap-4 md:grid-cols-2">
        <LessonCard
          {...LESSON}
          number={4}
          title="Keep your word to yourself"
          state="not-started"
          variant="card"
        />
        <div className="flex flex-col gap-2">
          <LessonCard
            {...LESSON}
            number={2}
            title="One alarm, no snooze"
            state="in-progress"
            progress={45}
            variant="compact"
          />
          <LessonCard
            {...LESSON}
            pillar="mind"
            number={5}
            title="Name the thought, then act"
            state="not-started"
            variant="compact"
          />
        </div>
      </div>

      <h3 className="mb-2 text-h4">Track cards</h3>
      <Usage
        use="Track lists on pillar pages and Learn."
        avoid="Hiding a locked track; show it and say what unlocks it."
      />
      <div className="mb-10 grid gap-4 md:grid-cols-3">
        <TrackCard
          href="#learning-title"
          title="Discipline and responsibility"
          description="Keep your word, starting with the small promises."
          pillar="character"
          lessonCount={12}
          completedCount={3}
          free
        />
        <TrackCard
          href="#learning-title"
          title="Fitness and training"
          description="Train three times a week, for life."
          pillar="strength"
          lessonCount={10}
          completedCount={10}
        />
        <TrackCard
          href="#learning-title"
          title="Sales and influence"
          description="Persuade honestly. Spot it when others don't."
          pillar="mission"
          lessonCount={14}
          lockedTier="core"
        />
      </div>

      <h3 className="mb-2 text-h4">Program cards</h3>
      <Usage
        use="Programs in the academy and on Programs."
        avoid="More than one primary program call to action per screen."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <ProgramCard
          href="#learning-title"
          title="7-Day Reset"
          description="Seven days to take back your mornings, your body and your word."
          days={7}
          enrolledDay={3}
        />
        <ProgramCard
          href="#learning-title"
          title="Discipline Bootcamp"
          description="Twenty-one days of hard, simple standards."
          days={21}
        />
        <ProgramCard
          href="#learning-title"
          title="Career Launch"
          description="Thirty days to a CV, a pitch and three real conversations."
          days={30}
          lockedTier="core"
        />
      </div>
    </Section>
  );
}
