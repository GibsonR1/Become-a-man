import type {
  CreateJournalEntryInput,
  CreateRoleModelInput,
  CreateVisionItemInput,
  FinishFocusSessionInput,
  FocusSession,
  JournalEntry,
  LifePlan,
  PersonalCode,
  PersonalValue,
  RoleModel,
  Routine,
  SaveLifePlanInput,
  SavePersonalCodeInput,
  SaveRoutineInput,
  SaveTemplateEntryInput,
  SetPersonalValuesInput,
  StartFocusSessionInput,
  TemplateEntry,
  UpdateJournalEntryInput,
  VisionItem,
} from "@bam/core";
import type { Page, PageRequest } from "../types";

export interface JournalRepository {
  /** Newest first. Journal entries are never readable by admins. */
  list(userId: string, page?: PageRequest): Promise<Page<JournalEntry>>;
  get(userId: string, id: string): Promise<JournalEntry>;
  create(userId: string, input: CreateJournalEntryInput): Promise<JournalEntry>;
  update(userId: string, id: string, input: UpdateJournalEntryInput): Promise<JournalEntry>;
  remove(userId: string, id: string): Promise<void>;
}

export interface ToolsRepository {
  visionItems(userId: string): Promise<VisionItem[]>;
  addVisionItem(userId: string, input: CreateVisionItemInput): Promise<VisionItem>;
  removeVisionItem(userId: string, id: string): Promise<void>;
  values(userId: string): Promise<PersonalValue[]>;
  setValues(userId: string, input: SetPersonalValuesInput): Promise<PersonalValue[]>;
  code(userId: string): Promise<PersonalCode | null>;
  saveCode(userId: string, input: SavePersonalCodeInput): Promise<PersonalCode>;
  /** Curated presets first, then his own. */
  roleModels(userId: string): Promise<RoleModel[]>;
  addRoleModel(userId: string, input: CreateRoleModelInput): Promise<RoleModel>;
  removeRoleModel(userId: string, id: string): Promise<void>;
  lifePlans(userId: string): Promise<LifePlan[]>;
  saveLifePlan(userId: string, input: SaveLifePlanInput): Promise<LifePlan>;
  routines(userId: string): Promise<Routine[]>;
  saveRoutine(userId: string, input: SaveRoutineInput, id?: string): Promise<Routine>;
  removeRoutine(userId: string, id: string): Promise<void>;
  focusSessions(userId: string): Promise<FocusSession[]>;
  startFocus(userId: string, input: StartFocusSessionInput): Promise<FocusSession>;
  finishFocus(userId: string, id: string, input: FinishFocusSessionInput): Promise<FocusSession>;
}

export interface TemplateRepository {
  entries(userId: string): Promise<TemplateEntry[]>;
  get(userId: string, templateSlug: string): Promise<TemplateEntry | null>;
  save(userId: string, input: SaveTemplateEntryInput): Promise<TemplateEntry>;
}
