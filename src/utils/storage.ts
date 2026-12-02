import { createDefaultTasks } from '../data/defaultTasks';
import { DocumentItem, StageId, StoredWorkflowData, TaskItem } from '../types/workflow';
import { isValidDateString } from './date';

export const STORAGE_KEY = 'beauty_flow_workflow_v1';
export const STORAGE_VERSION = 1;

const VALID_STAGE_IDS: ReadonlySet<StageId> = new Set<StageId>([
  'pre-check',
  'purchase',
  'receiving-storage',
  'outbound',
]);

export interface LoadWorkflowResult {
  tasks: TaskItem[];
  outboundTargetDate: string | null;
  storageError: string | null;
  corruptedError: string | null;
  hasCorruptedRawData: boolean;
}

export interface SaveWorkflowResult {
  ok: boolean;
  error: string | null;
}

function isValidDocument(doc: unknown): doc is DocumentItem {
  if (!doc || typeof doc !== 'object') return false;
  const candidate = doc as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    candidate.name.trim().length > 0 &&
    typeof candidate.checked === 'boolean'
  );
}

function isValidTask(task: unknown): task is TaskItem {
  if (!task || typeof task !== 'object') return false;
  const candidate = task as Record<string, unknown>;
  if (
    typeof candidate.id !== 'string' ||
    candidate.id.length === 0 ||
    typeof candidate.stageId !== 'string' ||
    !VALID_STAGE_IDS.has(candidate.stageId as StageId) ||
    typeof candidate.title !== 'string' ||
    candidate.title.trim().length === 0 ||
    typeof candidate.completed !== 'boolean' ||
    !Array.isArray(candidate.documents) ||
    !candidate.documents.every(isValidDocument)
  ) {
    return false;
  }

  if (candidate.dueDate !== null && candidate.dueDate !== undefined) {
    if (typeof candidate.dueDate !== 'string' || !isValidDateString(candidate.dueDate)) {
      return false;
    }
  }

  return true;
}

function normalizeTask(task: TaskItem): TaskItem {
  return {
    id: task.id,
    stageId: task.stageId,
    title: task.title,
    description: typeof task.description === 'string' ? task.description : '',
    checklistItems: Array.isArray(task.checklistItems)
      ? task.checklistItems.filter((item): item is string => typeof item === 'string')
      : [],
    recommendedTiming: typeof task.recommendedTiming === 'string' ? task.recommendedTiming : '',
    caution: typeof task.caution === 'string' ? task.caution : undefined,
    dueDate: isValidDateString(task.dueDate) ? task.dueDate : null,
    completed: Boolean(task.completed),
    documents: task.documents.map((doc) => ({
      id: doc.id,
      name: doc.name,
      checked: Boolean(doc.checked),
    })),
    isTemplate: Boolean(task.isTemplate),
  };
}

export function loadWorkflowData(): LoadWorkflowResult {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      tasks: createDefaultTasks(),
      outboundTargetDate: null,
      storageError: '저장할 수 없습니다. 브라우저 설정을 확인해 주세요.',
      corruptedError: null,
      hasCorruptedRawData: false,
    };
  }

  if (raw === null) {
    const initialTasks = createDefaultTasks();
    const saveResult = saveWorkflowData(initialTasks, null);
    return {
      tasks: initialTasks,
      outboundTargetDate: null,
      storageError: saveResult.ok ? null : saveResult.error,
      corruptedError: null,
      hasCorruptedRawData: false,
    };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid root object');
    }
    const data = parsed as Record<string, unknown>;
    if (
      data.version !== STORAGE_VERSION ||
      !Array.isArray(data.tasks) ||
      !data.tasks.every(isValidTask)
    ) {
      throw new Error('Invalid stored schema');
    }

    let outboundTargetDate: string | null = null;
    if (data.outboundTargetDate !== undefined && data.outboundTargetDate !== null) {
      if (typeof data.outboundTargetDate !== 'string' || !isValidDateString(data.outboundTargetDate)) {
        throw new Error('Invalid outboundTargetDate');
      }
      outboundTargetDate = data.outboundTargetDate;
    }

    return {
      tasks: data.tasks.map(normalizeTask),
      outboundTargetDate,
      storageError: null,
      corruptedError: null,
      hasCorruptedRawData: false,
    };
  } catch {
    return {
      tasks: createDefaultTasks(),
      outboundTargetDate: null,
      storageError: null,
      corruptedError:
        '저장된 데이터가 손상되어 불러올 수 없습니다. 기존 저장 데이터는 유지되며, 기본 실무 목록을 임시로 표시합니다.',
      hasCorruptedRawData: true,
    };
  }
}

export function saveWorkflowData(
  tasks: TaskItem[],
  outboundTargetDate: string | null = null
): SaveWorkflowResult {
  const payload: StoredWorkflowData = {
    version: STORAGE_VERSION,
    initialized: true,
    tasks,
    outboundTargetDate: isValidDateString(outboundTargetDate) ? outboundTargetDate : null,
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: '저장할 수 없습니다. 브라우저 설정을 확인해 주세요.',
    };
  }
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
