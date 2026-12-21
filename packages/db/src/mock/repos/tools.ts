import {
  CreateJournalEntryInput,
  CreateRoleModelInput,
  CreateVisionItemInput,
  FinishFocusSessionInput,
  SaveLifePlanInput,
  SavePersonalCodeInput,
  SaveRoutineInput,
  SaveTemplateEntryInput,
  SetPersonalValuesInput,
  StartFocusSessionInput,
  TEMPLATES,
  UpdateJournalEntryInput,
  type VisionItem,
} from "@bam/core";
import { DataError } from "../../errors";
import type { JournalRepository, TemplateRepository, ToolsRepository } from "../../repositories";
import {
  defined,
  found,
  newId,
  now,
  owned,
  paginate,
  parse,
  removeWhere,
  replace,
  type MockContext,
} from "../context";

export function journalRepository({ store }: MockContext): JournalRepository {
  return {
    list(userId, page = {}) {
      const rows = store.journal
        .filter((j) => j.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return Promise.resolve(paginate(rows, page.cursor, page.limit));
    },
    get(userId, id) {
      return Promise.resolve(
        owned(
          store.journal.find((j) => j.id === id),
          userId,
          "journal entry",
        ),
      );
    },
    create(userId, input) {
      const data = parse(CreateJournalEntryInput, input);
      const at = now(store);
      const entry = {
        id: newId(store, "journal"),
        userId,
        kind: data.kind,
        prompt: data.prompt ?? null,
        body: data.body,
        mood: data.mood ?? null,
        energy: data.energy ?? null,
        lessonId: data.lessonId ?? null,
        createdAt: at,
        updatedAt: at,
      };
      store.journal.push(entry);
      return Promise.resolve(entry);
    },
    update(userId, id, input) {
      const changes = defined(parse(UpdateJournalEntryInput, input));
      const row = owned(
        store.journal.find((j) => j.id === id),
        userId,
        "journal entry",
      );
      return Promise.resolve(
        replace(store.journal, row, { ...row, ...changes, updatedAt: now(store) }),
      );
    },
    remove(userId, id) {
      owned(
        store.journal.find((j) => j.id === id),
        userId,
        "journal entry",
      );
      removeWhere(store.journal, (j) => j.id === id);
      return Promise.resolve();
    },
  };
}

export function toolsRepository({ store }: MockContext): ToolsRepository {
  return {
    visionItems(userId) {
      return Promise.resolve(
        store.visionItems.filter((v) => v.userId === userId).sort((a, b) => a.sort - b.sort),
      );
    },
    addVisionItem(userId, input) {
      const data = parse(CreateVisionItemInput, input);
      const sort = store.visionItems.filter((v) => v.userId === userId).length;
      const base = { id: newId(store, "vision"), userId, pillar: data.pillar ?? null, sort };
      const item: VisionItem =
        data.kind === "image"
          ? { ...base, kind: "image", imagePath: data.imagePath, statement: data.statement ?? null }
          : { ...base, kind: "statement", imagePath: null, statement: data.statement };
      store.visionItems.push(item);
      return Promise.resolve(item);
    },
    removeVisionItem(userId, id) {
      owned(
        store.visionItems.find((v) => v.id === id),
        userId,
        "vision item",
      );
      removeWhere(store.visionItems, (v) => v.id === id);
      return Promise.resolve();
    },
    values(userId) {
      return Promise.resolve(
        store.values.filter((v) => v.userId === userId).sort((a, b) => a.rank - b.rank),
      );
    },
    setValues(userId, input) {
      const { values } = parse(SetPersonalValuesInput, input);
      if (new Set(values.map((v) => v.toLowerCase())).size !== values.length) {
        throw new DataError("invalid", "Each value can appear once.", {
          values: "Each value can appear once.",
        });
      }
      removeWhere(store.values, (v) => v.userId === userId);
      const rows = values.map((value, index) => ({
        id: newId(store, "value"),
        userId,
        value,
        rank: index + 1,
      }));
      store.values.push(...rows);
      return Promise.resolve(rows);
    },
    code(userId) {
      return Promise.resolve(store.codes.find((c) => c.userId === userId) ?? null);
    },
    saveCode(userId, input) {
      const { body } = parse(SavePersonalCodeInput, input);
      const next = { userId, body, updatedAt: now(store) };
      const existing = store.codes.find((c) => c.userId === userId);
      if (existing) return Promise.resolve(replace(store.codes, existing, next));
      store.codes.push(next);
      return Promise.resolve(next);
    },
    roleModels(userId) {
      return Promise.resolve([
        ...store.roleModels.filter((r) => r.userId === null),
        ...store.roleModels.filter((r) => r.userId === userId),
      ]);
    },
    addRoleModel(userId, input) {
      const data = parse(CreateRoleModelInput, input);
      const model = { id: newId(store, "role-model"), userId, ...data, libraryItemId: null };
      store.roleModels.push(model);
      return Promise.resolve(model);
    },
    removeRoleModel(userId, id) {
      owned(
        store.roleModels.find((r) => r.id === id),
        userId,
        "role model",
      );
      removeWhere(store.roleModels, (r) => r.id === id);
      return Promise.resolve();
    },
    lifePlans(userId) {
      return Promise.resolve(store.lifePlans.filter((p) => p.userId === userId));
    },
    saveLifePlan(userId, input) {
      const data = parse(SaveLifePlanInput, input);
      const existing = store.lifePlans.find(
        (p) => p.userId === userId && p.horizon === data.horizon && p.pillar === data.pillar,
      );
      if (existing)
        return Promise.resolve(
          replace(store.lifePlans, existing, { ...existing, vision: data.vision }),
        );
      const plan = { id: newId(store, "life-plan"), userId, ...data };
      store.lifePlans.push(plan);
      return Promise.resolve(plan);
    },
    routines(userId) {
      return Promise.resolve(store.routines.filter((r) => r.userId === userId));
    },
    saveRoutine(userId, input, id) {
      const data = parse(SaveRoutineInput, input);
      if (id) {
        const row = owned(
          store.routines.find((r) => r.id === id),
          userId,
          "routine",
        );
        return Promise.resolve(replace(store.routines, row, { ...row, ...data }));
      }
      const routine = { id: newId(store, "routine"), userId, ...data };
      store.routines.push(routine);
      return Promise.resolve(routine);
    },
    removeRoutine(userId, id) {
      owned(
        store.routines.find((r) => r.id === id),
        userId,
        "routine",
      );
      removeWhere(store.routines, (r) => r.id === id);
      return Promise.resolve();
    },
    focusSessions(userId) {
      return Promise.resolve(
        store.focusSessions
          .filter((f) => f.userId === userId)
          .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
      );
    },
    startFocus(userId, input) {
      const data = parse(StartFocusSessionInput, input);
      const session = {
        id: newId(store, "focus"),
        userId,
        startedAt: now(store),
        plannedMinutes: data.plannedMinutes,
        actualMinutes: null,
        completed: false,
        lockIn: data.lockIn,
      };
      store.focusSessions.push(session);
      return Promise.resolve(session);
    },
    finishFocus(userId, id, input) {
      const data = parse(FinishFocusSessionInput, input);
      const row = owned(
        store.focusSessions.find((f) => f.id === id),
        userId,
        "focus session",
      );
      return Promise.resolve(replace(store.focusSessions, row, { ...row, ...data }));
    },
  };
}

export function templateRepository({ store }: MockContext): TemplateRepository {
  return {
    entries(userId) {
      return Promise.resolve(
        store.templateEntries
          .filter((t) => t.userId === userId)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      );
    },
    get(userId, templateSlug) {
      return Promise.resolve(
        store.templateEntries.find((t) => t.userId === userId && t.templateSlug === templateSlug) ??
          null,
      );
    },
    save(userId, input) {
      const data = parse(SaveTemplateEntryInput, input);
      found(
        TEMPLATES.find((t) => t.slug === data.templateSlug),
        "template",
      );
      const existing = store.templateEntries.find(
        (t) => t.userId === userId && t.templateSlug === data.templateSlug,
      );
      if (existing)
        return Promise.resolve(
          replace(store.templateEntries, existing, {
            ...existing,
            data: data.data,
            updatedAt: now(store),
          }),
        );
      const entry = { id: newId(store, "template"), userId, ...data, updatedAt: now(store) };
      store.templateEntries.push(entry);
      return Promise.resolve(entry);
    },
  };
}
