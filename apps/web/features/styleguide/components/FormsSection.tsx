"use client";

import {
  Checkbox,
  Combobox,
  FormField,
  Input,
  RadioGroup,
  RatingScale,
  Select,
  Slider,
  Switch,
  Textarea,
  type ComboboxOption,
} from "@bam/ui";
import { Search } from "lucide-react";
import { useState } from "react";
import { Section } from "../Section";
import { Sample, Usage } from "./Usage";

const CAREERS = [
  { value: "trade", label: "Trade" },
  { value: "corporate", label: "Corporate" },
  { value: "entrepreneur", label: "Entrepreneur" },
  { value: "military", label: "Military" },
  { value: "creative", label: "Creative" },
  { value: "athlete", label: "Athlete" },
];

const ROLE_MODELS: ComboboxOption[] = [
  { value: "marcus-aurelius", label: "Marcus Aurelius" },
  { value: "theodore-roosevelt", label: "Theodore Roosevelt" },
  { value: "frederick-douglass", label: "Frederick Douglass" },
  { value: "booker-t-washington", label: "Booker T. Washington" },
  { value: "seneca", label: "Seneca" },
];

const STYLES = [
  { value: "drill", label: "Drill sergeant", description: "Short, hard, no excuses." },
  { value: "brother", label: "Older brother", description: "Straight talk with warmth." },
  { value: "mentor", label: "Mentor", description: "Questions that make you think." },
  { value: "stoic", label: "Stoic", description: "Calm and principled." },
];

const FOCUS_RING = "outline-2 outline-offset-2 outline-focus-ring";

export function FormsSection() {
  const [name, setName] = useState("");
  const [models, setModels] = useState<string[]>(["marcus-aurelius"]);
  const [mind, setMind] = useState<number | null>(null);
  const nameError =
    name.length > 0 && name.trim().length < 2 ? "Use at least 2 letters." : undefined;

  return (
    <>
      <Section
        id="inputs"
        title="Text inputs"
        intro="Every field sits in a FormField: the label names it, the hint and error describe it, and errors are announced."
      >
        <Usage
          use="Short answers (names, email, numbers) with Input; longer answers (journal, notes) with Textarea."
          avoid="Placeholder text as the only label, or errors that do not say how to fix them."
        />
        <div className="grid gap-6 md:grid-cols-2" data-testid="forms-inputs">
          <FormField
            label="First name"
            hint="How the coach will address you."
            error={nameError}
            required
          >
            <Input
              autoComplete="given-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
              }}
            />
          </FormField>
          <FormField label="Email" hint="We never share it.">
            <Input type="email" autoComplete="email" placeholder="you@example.com" />
          </FormField>
          <FormField label="Password">
            <Input type="password" autoComplete="new-password" defaultValue="discipline" />
          </FormField>
          <FormField label="Search the library">
            <Input
              type="search"
              prefix={<Search aria-hidden="true" className="size-5" />}
              defaultValue="sleep"
            />
          </FormField>
          <FormField label="Body weight">
            <Input type="number" inputMode="decimal" suffix="kg" defaultValue="82" />
          </FormField>
          <FormField label="Daily steps (invalid)" error="Enter a number of steps, like 8000.">
            <Input type="number" defaultValue="-3" />
          </FormField>
          <Sample label="focus">
            <FormField label="Focused field" className="w-full">
              <Input className={FOCUS_RING} defaultValue="Forced focus ring" />
            </FormField>
          </Sample>
          <Sample label="disabled and read-only">
            <div className="grid w-full gap-4">
              <FormField label="Member since (disabled)">
                <Input disabled defaultValue="18 Dec 2026" />
              </FormField>
              <FormField label="Member ID (read-only)">
                <Input readOnly defaultValue="BAM-000001" />
              </FormField>
            </div>
          </Sample>
          <FormField
            label="Morning intention"
            hint="Up to 140 characters."
            className="md:col-span-2"
          >
            <Textarea
              maxLength={140}
              showCount
              autoGrow
              defaultValue="Train before work, read 20 pages, call my father."
            />
          </FormField>
        </div>
      </Section>

      <Section
        id="choices"
        title="Choices"
        intro="Select and Combobox for lists, Checkbox and Switch for yes or no, RadioGroup, Slider and RatingScale for one value."
      >
        <Usage
          use="Select for a short fixed list; Combobox when there are many options or the member may add their own; RatingScale for the 1 to 10 self-ratings."
          avoid="A Switch inside a form that is submitted later (use a Checkbox), or a Select for two options (use a RadioGroup)."
        />
        <div className="grid gap-8 md:grid-cols-2" data-testid="forms-choices">
          <FormField label="Career path">
            <Select options={CAREERS} placeholder="Choose your path…" />
          </FormField>
          <FormField label="Career path (invalid)" error="Choose a career path.">
            <Select options={CAREERS} />
          </FormField>
          <FormField label="Career path (disabled)">
            <Select options={CAREERS} defaultValue="trade" disabled />
          </FormField>
          <FormField label="Main skill" hint="Search or pick.">
            <Combobox
              options={ROLE_MODELS.slice(0, 2)}
              placeholder="Pick one…"
              emptyText="No skills match."
            />
          </FormField>
          <FormField
            label="Role models"
            hint="Pick several, or add your own."
            className="md:col-span-2"
          >
            <Combobox
              multiple
              options={ROLE_MODELS}
              value={models}
              onValueChange={setModels}
              onCreate={() => undefined}
              placeholder="Add a role model…"
            />
          </FormField>
          <FormField label="Role models (loading)">
            <Combobox options={[]} loading placeholder="Search role models…" />
          </FormField>
          <div className="space-y-4">
            <FormField label="Send me the weekly letter" layout="inline">
              <Checkbox defaultChecked />
            </FormField>
            <FormField label="All of this week's habits" layout="inline">
              <Checkbox checked="indeterminate" />
            </FormField>
            <FormField
              label="I agree to the terms (invalid)"
              layout="inline"
              error="You need to agree to continue."
            >
              <Checkbox />
            </FormField>
            <FormField label="Share my streaks (disabled)" layout="inline">
              <Checkbox disabled />
            </FormField>
          </div>
          <div className="space-y-4">
            <FormField
              label="Streak reminders"
              layout="inline"
              hint="A nudge at 8 pm if today is not done."
            >
              <Switch defaultChecked />
            </FormField>
            <FormField label="Weekly review email" layout="inline">
              <Switch />
            </FormField>
            <FormField label="Faith content (disabled)" layout="inline">
              <Switch disabled />
            </FormField>
          </div>
          <FormField label="Coaching style" asGroupLabel>
            <RadioGroup options={STYLES} defaultValue="brother" />
          </FormField>
          <FormField label="Coaching style (cards)" asGroupLabel>
            <RadioGroup variant="card" options={STYLES} defaultValue="stoic" />
          </FormField>
          <FormField
            label="Time per day"
            hint="Sets the size of your daily plan."
            className="md:col-span-2"
          >
            <Slider
              min={10}
              max={60}
              step={5}
              defaultValue={20}
              formatValue={(v) => `${String(v)} minutes`}
              marks={[
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 45, label: "45" },
                { value: 60, label: "60+" },
              ]}
            />
          </FormField>
          <FormField
            label="Rate your Mind pillar"
            asGroupLabel
            className="md:col-span-2"
            hint="1 is weak, 10 is strong."
          >
            <RatingScale
              value={mind}
              onValueChange={setMind}
              labels={{ min: "Weak", max: "Strong" }}
            />
          </FormField>
          <FormField
            label="Rate your Strength pillar (compact)"
            asGroupLabel
            className="md:col-span-2"
          >
            <RatingScale size="compact" defaultValue={6} labels={{ min: "Weak", max: "Strong" }} />
          </FormField>
        </div>
      </Section>
    </>
  );
}
