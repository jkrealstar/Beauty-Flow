export type StageId = 'pre-check' | 'purchase' | 'receiving-storage' | 'outbound';

export interface StageDefinition {
  id: StageId;
  code: string;
  label: string;
  shortDescription: string;
}

export interface DocumentItem {
  id: string;
  name: string;
  checked: boolean;
}

export interface TaskItem {
  id: string;
  stageId: StageId;
  title: string;
  description: string;
  checklistItems: string[];
  recommendedTiming: string;
  caution?: string;
  dueDate: string | null;
  completed: boolean;
  documents: DocumentItem[];
  isTemplate: boolean;
}

export interface StoredWorkflowData {
  version: number;
  initialized: boolean;
  tasks: TaskItem[];
  outboundTargetDate?: string | null;
}

export type DueStatus = 'unset' | 'completed' | 'today' | 'overdue' | 'scheduled';

export interface TaskFormValues {
  title: string;
  stageId: StageId;
  description: string;
  dueDate: string;
  documentNames: string[];
}
