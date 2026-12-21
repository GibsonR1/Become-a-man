// Explicit exports. Each primitive is also importable on its own: @bam/ui/primitives/<Name>.
export { Emblem, type EmblemProps } from "./brand/Emblem";
export { EMBLEM_SHIELD_PATH, EMBLEM_STROKE_WIDTH, EMBLEM_VIEWBOX } from "./brand/emblem-geometry";
export { PILLAR_ICONS } from "./brand/pillar-icons";
export { Wordmark, type WordmarkProps } from "./brand/Wordmark";
export { useMediaQuery } from "./hooks/use-media-query";
export { REDUCED_MOTION_QUERY, useReducedMotion } from "./hooks/use-reduced-motion";
export { cn } from "./lib/cn";
export { Avatar, initialsOf, type AvatarProps } from "./primitives/Avatar";
export { Badge, type BadgeAppearance, type BadgeProps, type BadgeTone } from "./primitives/Badge";
export { Button, type ButtonProps } from "./primitives/Button";
export { buttonVariants, type ButtonSize, type ButtonVariant } from "./primitives/button-variants";
export { Checkbox, type CheckboxProps } from "./primitives/Checkbox";
export { Combobox, type ComboboxOption, type ComboboxProps } from "./primitives/Combobox";
export { FormField, type FormFieldProps } from "./primitives/FormField";
export { IconButton, type IconButtonProps } from "./primitives/IconButton";
export { Input, type InputProps, type InputType } from "./primitives/Input";
export { Kbd, type KbdProps } from "./primitives/Kbd";
export { Label, type LabelProps } from "./primitives/Label";
export { RadioGroup, type RadioGroupProps, type RadioOption } from "./primitives/RadioGroup";
export { RatingScale, type RatingScaleProps } from "./primitives/RatingScale";
export { Select, type SelectOption, type SelectProps } from "./primitives/Select";
export { Skeleton, type SkeletonProps } from "./primitives/Skeleton";
export { SkipLink, type SkipLinkProps } from "./primitives/SkipLink";
export { Slider, type SliderMark, type SliderProps } from "./primitives/Slider";
export { Spinner, type SpinnerProps } from "./primitives/Spinner";
export { Switch, type SwitchProps } from "./primitives/Switch";
export { Textarea, type TextareaProps } from "./primitives/Textarea";
export { TextLink, type TextLinkProps } from "./primitives/TextLink";
export { ThemeProvider, type ThemeProviderProps } from "./primitives/ThemeProvider";
export { ThemeToggle, type ThemeToggleProps } from "./primitives/ThemeToggle";
export { Tooltip, type TooltipProps } from "./primitives/Tooltip";
export { VisuallyHidden, type VisuallyHiddenProps } from "./primitives/VisuallyHidden";
export { Accordion, type AccordionItem, type AccordionProps } from "./primitives/Accordion";
export { Alert, type AlertProps, type AlertTone } from "./primitives/Alert";
export { Card, type CardProps } from "./primitives/Card";
export { DataTable, type DataColumn, type DataTableProps } from "./primitives/DataTable";
export {
  ConfirmDialog,
  Dialog,
  type ConfirmDialogProps,
  type DialogProps,
} from "./primitives/Dialog";
export {
  DropdownMenu,
  type DropdownMenuProps,
  type MenuAction,
  type MenuEntry,
  type MenuGroup,
  type MenuSeparator,
} from "./primitives/DropdownMenu";
export {
  Container,
  Grid,
  Stack,
  type ContainerProps,
  type GapStep,
  type GridProps,
  type StackProps,
} from "./primitives/Layout";
export { PageHeader, type Crumb, type PageHeaderProps } from "./primitives/PageHeader";
export { Pagination, pageWindow, type PaginationProps } from "./primitives/Pagination";
export { Popover, type PopoverProps } from "./primitives/Popover";
export { ProgressBar, type ProgressBarProps } from "./primitives/ProgressBar";
export { Separator, type SeparatorProps } from "./primitives/Separator";
export { Sheet, type SheetProps } from "./primitives/Sheet";
export {
  DEFAULT_ERROR_BODY,
  EmptyState,
  ErrorState,
  LoadingState,
  type EmptyStateProps,
  type ErrorStateProps,
  type LoadingStateProps,
} from "./primitives/States";
export { Table, type TableProps } from "./primitives/Table";
export { Tabs, type TabItem, type TabsProps } from "./primitives/Tabs";
export { notify, Toasts, type NotifyOptions } from "./primitives/Toasts";

// Progress and gamification patterns (Part 06). MetricChart (Recharts) is imported from
// "@bam/ui/patterns/MetricChart" so pages without a chart never load the chart library.
export { BadgeMedal, type BadgeMedalProps } from "./patterns/BadgeMedal";
export { CHART_COLOR } from "./patterns/chart-colors";
export {
  HEXAGON_EMPTY_TEXT,
  HexagonChart,
  describeScores,
  strongestPillars,
  weakestPillars,
  type HexagonChartProps,
  type HexagonSize,
  type PillarScores,
} from "./patterns/HexagonChart";
export { PillarChip, type PillarChipProps } from "./patterns/PillarChip";
export { ProgressRing, type ProgressRingProps } from "./patterns/ProgressRing";
export {
  RankBadge,
  rankInsignia,
  type RankBadgeProps,
  type RankBadgeState,
} from "./patterns/RankBadge";
export { StatTile, type StatDelta, type StatTileProps } from "./patterns/StatTile";
export {
  StreakFlame,
  streakState,
  type StreakFlameProps,
  type StreakState,
} from "./patterns/StreakFlame";
export {
  XPBar,
  xpProgress,
  type RankThreshold,
  type XPBarProps,
  type XPProgress,
} from "./patterns/XPBar";

// Content and interaction patterns (Part 07).
export { AppLink, LinkProvider, type AppLinkComponentProps } from "./primitives/AppLink";
export {
  CalculatorResult,
  type CalculatorResultItem,
  type CalculatorResultProps,
} from "./patterns/CalculatorResult";
export { ChatBubble, type ChatBubbleProps } from "./patterns/ChatBubble";
export { Composer, type ComposerProps } from "./patterns/Composer";
export { CrisisPanel, type CrisisPanelProps, type CrisisResource } from "./patterns/CrisisPanel";
export {
  HabitGrid,
  type HabitGridDay,
  type HabitGridHabit,
  type HabitGridProps,
} from "./patterns/HabitGrid";
export { HabitTick, type HabitTickProps } from "./patterns/HabitTick";
export { LessonCard, type LessonCardProps, type LessonState } from "./patterns/LessonCard";
export { LockedOverlay, type LockedOverlayProps } from "./patterns/LockedOverlay";
export {
  MissionCard,
  type Mission,
  type MissionCardProps,
  type MissionStatus,
} from "./patterns/MissionCard";
export { NextActionCard, type NextActionCardProps } from "./patterns/NextActionCard";
export { PricingCard, type BillingInterval, type PricingCardProps } from "./patterns/PricingCard";
export { ProgramCard, type ProgramCardProps } from "./patterns/ProgramCard";
export { QuoteCard, type QuoteCardProps } from "./patterns/QuoteCard";
export { ShareCard, type ShareCardProps } from "./patterns/ShareCard";
export { Stepper, type StepperProps } from "./patterns/Stepper";
export {
  formatClock,
  TimerDisplay,
  timerPhase,
  type TimerDisplayProps,
  type TimerPhase,
} from "./patterns/TimerDisplay";
export { TrackCard, type TrackCardProps } from "./patterns/TrackCard";
export { TrackerRow, type TrackerRowProps } from "./patterns/TrackerRow";
export { UpgradePrompt, type UpgradePromptProps } from "./patterns/UpgradePrompt";
export { UsageMeter, type UsageMeterProps } from "./patterns/UsageMeter";
export {
  VIDEO_UNAVAILABLE,
  VideoPlayer,
  type VideoCaptions,
  type VideoPlayerProps,
  type VideoStatus,
} from "./patterns/VideoPlayer";

// Page sections (Part 07). SiteHeader and SiteFooter are app shells (Part 09).
export { BillingToggle, type BillingToggleProps } from "./sections/BillingToggle";
export {
  ComparisonTable,
  type ComparisonGroup,
  type ComparisonRow,
  type ComparisonTableProps,
} from "./sections/ComparisonTable";
export { CTASection, type CTASectionProps } from "./sections/CTASection";
export {
  EmailCaptureForm,
  type EmailCaptureData,
  type EmailCaptureFormProps,
  type EmailCaptureResult,
} from "./sections/EmailCaptureForm";
export { FAQ, type FAQItem, type FAQProps } from "./sections/FAQ";
export { Hero, type HeroProps, type SectionCta } from "./sections/Hero";
export { HowItWorks, type HowItWorksProps, type HowItWorksStep } from "./sections/HowItWorks";
export { LegalLayout, type LegalLayoutProps } from "./sections/LegalLayout";
export { LongformSection, type LongformSectionProps } from "./sections/LongformSection";
export { PillarGrid, type PillarGridItem, type PillarGridProps } from "./sections/PillarGrid";
export { PricingTable, type PricingTableProps } from "./sections/PricingTable";
export {
  PricingTeaser,
  type PricingTeaserProps,
  type PricingTeaserTier,
} from "./sections/PricingTeaser";
export { Prose, type ProseProps } from "./sections/Prose";
export { StoryBlock, type StoryBlockProps } from "./sections/StoryBlock";
export {
  TestimonialStrip,
  type Testimonial,
  type TestimonialStripProps,
} from "./sections/TestimonialStrip";
export {
  CommandPalette,
  type CommandItem,
  type CommandPaletteProps,
} from "./primitives/CommandPalette";
