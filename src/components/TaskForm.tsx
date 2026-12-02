import React, { useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { STAGES } from '../data/defaultTasks';
import { DocumentItem, StageId } from '../types/workflow';
import { generateId } from '../utils/storage';

export interface TaskFormSubmitData {
  title: string;
  stageId: StageId;
  description: string;
  dueDate: string | null;
  documents: DocumentItem[];
}

interface TaskFormProps {
  mode: 'create' | 'edit';
  initialTitle?: string;
  initialStageId: StageId;
  initialDescription?: string;
  initialDueDate?: string | null;
  initialDocuments?: DocumentItem[];
  onSubmit: (data: TaskFormSubmitData) => void;
  onCancel: () => void;
}

export function TaskForm({
  mode,
  initialTitle = '',
  initialStageId,
  initialDescription = '',
  initialDueDate = null,
  initialDocuments = [],
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [stageId, setStageId] = useState<StageId>(initialStageId);
  const [description, setDescription] = useState(initialDescription);
  const [dueDate, setDueDate] = useState(initialDueDate ?? '');
  const [documents, setDocuments] = useState<DocumentItem[]>(initialDocuments);
  const [newDocName, setNewDocName] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const titleInputRef = useRef<HTMLInputElement>(null);

  const handleAddDocument = () => {
    const trimmed = newDocName.trim();
    if (!trimmed) {
      setDocError('문서명을 입력해 주세요.');
      return;
    }
    setDocuments((prev) => [
      ...prev,
      {
        id: generateId('doc'),
        name: trimmed,
        checked: false,
      },
    ]);
    setNewDocName('');
    setDocError(null);
  };

  const handleRemoveDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((doc) => doc.id !== docId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('업무명을 입력해 주세요.');
      titleInputRef.current?.focus();
      return;
    }

    const finalDocuments = [...documents];
    const pendingDoc = newDocName.trim();
    if (pendingDoc) {
      finalDocuments.push({
        id: generateId('doc'),
        name: pendingDoc,
        checked: false,
      });
    }

    onSubmit({
      title: trimmedTitle,
      stageId,
      description: description.trim(),
      dueDate: dueDate.trim() ? dueDate.trim() : null,
      documents: finalDocuments,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <h2 className="text-base font-semibold text-slate-900">
          {mode === 'create' ? '새 할 일 추가' : '업무 수정'}
        </h2>
        <span className="text-xs text-slate-500">* 필수 입력</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor={`task-title-${mode}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            업무명 <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id={`task-title-${mode}`}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError && e.target.value.trim()) {
                setTitleError(null);
              }
            }}
            placeholder="예: 브랜드사 견적 및 공급조건 재확인"
            className="w-full min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus:border-blue-500"
            aria-invalid={titleError ? 'true' : 'false'}
            aria-describedby={titleError ? `task-title-error-${mode}` : undefined}
          />
          {titleError && (
            <p
              id={`task-title-error-${mode}`}
              role="alert"
              className="mt-1.5 text-sm font-medium text-red-600"
            >
              {titleError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`task-stage-${mode}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            업무 단계 <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <select
            id={`task-stage-${mode}`}
            value={stageId}
            onChange={(e) => setStageId(e.target.value as StageId)}
            className="w-full min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus:border-blue-500"
          >
            {STAGES.map((stage) => (
              <option key={stage.id} value={stage.id}>
                {stage.code}. {stage.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`task-due-${mode}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            마감일 <span className="text-xs font-normal text-slate-500">(선택)</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`task-due-${mode}`}
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus:border-blue-500 tabular-nums"
            />
            {dueDate && (
              <button
                type="button"
                onClick={() => setDueDate('')}
                className="min-h-[44px] px-3 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                비우기
              </button>
            )}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`task-desc-${mode}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            업무 설명 <span className="text-xs font-normal text-slate-500">(선택)</span>
          </label>
          <textarea
            id={`task-desc-${mode}`}
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="무엇을 확인하고 처리해야 하는지 간단히 적어 주세요."
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor={`task-doc-input-${mode}`} className="block text-sm font-medium text-slate-800 mb-1.5">
            관련 문서 <span className="text-xs font-normal text-slate-500">(선택)</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              id={`task-doc-input-${mode}`}
              type="text"
              value={newDocName}
              onChange={(e) => {
                setNewDocName(e.target.value);
                if (docError && e.target.value.trim()) {
                  setDocError(null);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddDocument();
                }
              }}
              placeholder="문서명 입력 (예: 거래명세서)"
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleAddDocument}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>문서 추가</span>
            </button>
          </div>
          {docError && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{docError}</p>
          )}

          {documents.length > 0 && (
            <ul className="mt-2.5 divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
              {documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-slate-800"
                >
                  <span className="truncate">{doc.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDocument(doc.id)}
                    aria-label={`${doc.name} 문서 제거`}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-500 hover:text-red-600 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>제거</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          취소
        </button>
        <button
          type="submit"
          className="min-h-[44px] px-5 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
        >
          저장
        </button>
      </div>
    </form>
  );
}
