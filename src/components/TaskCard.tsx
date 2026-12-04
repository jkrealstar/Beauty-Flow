import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileCheck2,
  FileText,
  Info,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { TaskItem } from '../types/workflow';
import { formatDisplayDate, getDueStatus } from '../utils/date';
import { TaskForm, TaskFormSubmitData } from './TaskForm';

interface TaskCardProps {
  task: TaskItem;
  isExpanded: boolean;
  onToggleExpand: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
  onUpdateTask: (taskId: string, data: TaskFormSubmitData) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleDocument: (taskId: string, docId: string) => void;
  onAddDocument: (taskId: string, name: string) => void;
  onUpdateDocument: (taskId: string, docId: string, newName: string) => void;
  onDeleteDocument: (taskId: string, docId: string) => void;
}

export function TaskCard({
  task,
  isExpanded,
  onToggleExpand,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
  onToggleDocument,
  onAddDocument,
  onUpdateDocument,
  onDeleteDocument,
}: TaskCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocError, setNewDocError] = useState<string | null>(null);
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [editingDocName, setEditingDocName] = useState('');
  const [editingDocError, setEditingDocError] = useState<string | null>(null);

  const dueStatus = getDueStatus(task.dueDate, task.completed);
  const totalDocs = task.documents.length;
  const checkedDocs = task.documents.filter((doc) => doc.checked).length;
  const allDocsChecked = totalDocs > 0 && checkedDocs === totalDocs;

  const handleSaveEdit = (data: TaskFormSubmitData) => {
    onUpdateTask(task.id, data);
    setIsEditing(false);
  };

  const handleAddDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newDocName.trim();
    if (!trimmed) {
      setNewDocError('문서명을 입력해 주세요.');
      return;
    }
    onAddDocument(task.id, trimmed);
    setNewDocName('');
    setNewDocError(null);
  };

  const startEditingDoc = (docId: string, currentName: string) => {
    setEditingDocId(docId);
    setEditingDocName(currentName);
    setEditingDocError(null);
  };

  const saveEditingDoc = (docId: string) => {
    const trimmed = editingDocName.trim();
    if (!trimmed) {
      setEditingDocError('문서명을 입력해 주세요.');
      return;
    }
    onUpdateDocument(task.id, docId, trimmed);
    setEditingDocId(null);
    setEditingDocName('');
    setEditingDocError(null);
  };

  if (isEditing) {
    return (
      <article className="rounded-xl">
        <TaskForm
          mode="edit"
          initialTitle={task.title}
          initialStageId={task.stageId}
          initialDescription={task.description}
          initialDueDate={task.dueDate}
          initialDocuments={task.documents}
          onSubmit={handleSaveEdit}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  const isOverdue = !task.completed && dueStatus === 'overdue';

  const cardToneClasses = task.completed
    ? 'bg-emerald-50/80 border-emerald-200 hover:border-emerald-300'
    : isOverdue
    ? 'bg-rose-50/80 border-rose-200 hover:border-rose-300'
    : 'bg-slate-100/80 border-slate-200 hover:border-slate-300';

  const expandedDividerClass = task.completed
    ? 'border-emerald-200/80'
    : isOverdue
    ? 'border-rose-200/80'
    : 'border-slate-200';

  const panelId = `task-panel-${task.id}`;

  return (
    <article
      className={`border rounded-lg transition-colors overflow-hidden ${cardToneClasses}`}
    >
      <div
        onClick={() => onToggleExpand(task.id)}
        className="px-4 py-3.5 sm:px-5 sm:py-4 cursor-pointer"
      >
        <div className="flex items-start gap-2.5 sm:gap-3">
          {/* Completion Checkbox */}
          <button
            type="button"
            role="checkbox"
            aria-checked={task.completed}
            aria-label={`${task.title} ${task.completed ? '완료됨, 해제하기' : '미완료, 완료 처리하기'}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleComplete(task.id);
            }}
            className="-ml-1 mt-0.5 flex items-center justify-center w-10 h-10 shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span
              className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                task.completed
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : isOverdue
                  ? 'bg-white border-rose-300 hover:border-rose-500'
                  : 'bg-white border-slate-300 hover:border-blue-500'
              }`}
            >
              {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
            </span>
          </button>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand(task.id);
                }}
                aria-expanded={isExpanded}
                aria-controls={panelId}
                className="flex-1 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md py-0.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3
                    className={`text-[17px] sm:text-lg font-bold leading-snug break-words transition-colors ${
                      task.completed
                        ? 'text-emerald-950/65 line-through'
                        : isOverdue
                        ? 'text-slate-900 group-hover:text-rose-800'
                        : 'text-slate-900 group-hover:text-blue-700'
                    }`}
                  >
                    {task.title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 group-hover:text-slate-900 whitespace-nowrap shrink-0">
                    <span>{isExpanded ? '가이드 접기' : '상세 가이드'}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-[400ms] ease-out motion-reduce:transition-none ${
                        isExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>

              {/* Edit / Delete Action Controls */}
              <div
                className="flex items-center gap-0.5 shrink-0 self-start sm:self-auto -ml-2 sm:ml-0"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingDelete(false);
                    setIsEditing(true);
                  }}
                  aria-label={`${task.title} 수정`}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-white/70 rounded-md whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>수정</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete((prev) => !prev)}
                  aria-label={`${task.title} 삭제`}
                  className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-rose-100/70 rounded-md whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>삭제</span>
                </button>
              </div>
            </div>

            {/* Unboxed Metadata Line (Zero-Pill, Color + Icon + Explicit Text) */}
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] tabular-nums">
              {/* Completion State */}
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  task.completed ? 'text-emerald-800' : 'text-slate-600'
                }`}
              >
                {task.completed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{task.completed ? '완료' : '미완료'}</span>
              </span>

              <span className="text-slate-300" aria-hidden="true">·</span>

              {/* Due Date & Schedule Status */}
              {dueStatus === 'unset' && (
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>마감일 미설정</span>
                </span>
              )}
              {dueStatus === 'scheduled' && (
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{formatDisplayDate(task.dueDate)}</span>
                </span>
              )}
              {dueStatus === 'completed' && (
                <span className="inline-flex items-center gap-1 text-emerald-800/80">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{formatDisplayDate(task.dueDate)}</span>
                </span>
              )}
              {dueStatus === 'today' && (
                <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{formatDisplayDate(task.dueDate)}</span>
                  <span aria-hidden="true">/</span>
                  <span>오늘 마감</span>
                </span>
              )}
              {dueStatus === 'overdue' && (
                <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{formatDisplayDate(task.dueDate)}</span>
                  <span aria-hidden="true">/</span>
                  <span>지연</span>
                </span>
              )}

              <span className="text-slate-300" aria-hidden="true">·</span>

              {/* Document Verification Status */}
              <span
                className={`inline-flex items-center gap-1 font-medium ${
                  allDocsChecked ? 'text-emerald-800' : 'text-slate-600'
                }`}
              >
                {allDocsChecked ? (
                  <FileCheck2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>문서 {allDocsChecked ? '확인 완료' : '미확인'}</span>
                <span className="text-slate-600 font-normal">
                  ({checkedDocs}/{totalDocs})
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Inline Delete Confirmation */}
        {confirmingDelete && (
          <div
            role="alertdialog"
            aria-label="업무 삭제 확인"
            onClick={(e) => e.stopPropagation()}
            className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 cursor-default"
          >
            <p className="text-sm text-slate-800 font-medium">
              이 업무와 연결된 관련 문서도 함께 삭제됩니다. 삭제하시겠습니까?
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => onDeleteTask(task.id)}
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                삭제 확인
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Expanded Detail Guide (Pure CSS 0.4s Smooth Accordion) */}
      <div
        id={panelId}
        aria-hidden={!isExpanded}
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-[400ms] ease-out motion-reduce:transition-none ${
          isExpanded ? 'grid-rows-[1fr] opacity-100 visible' : 'grid-rows-[0fr] opacity-0 invisible'
        }`}
      >
        <div className="overflow-hidden">
          <div className={`px-4 sm:px-5 pb-5 pt-4 border-t ${expandedDividerClass} bg-white/85 space-y-5`}>
            {/* 무엇을 하나요? */}
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-1.5">무엇을 하나요?</h4>
              <p className="text-[15px] text-slate-800 leading-relaxed">
                {task.description ? task.description : '등록된 업무 설명이 없습니다.'}
              </p>
            </div>

          {/* 확인할 사항 */}
          {task.checklistItems.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-2">확인할 사항</h4>
              <ul className="space-y-1.5 text-sm text-slate-800">
                {task.checklistItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-slate-400 select-none" aria-hidden="true">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 관련 문서 */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="text-xs font-semibold text-slate-500">관련 문서</h4>
              <span className="text-xs text-slate-500 tabular-nums">
                {allDocsChecked ? '확인 완료' : '미확인'} ({checkedDocs}/{totalDocs})
              </span>
            </div>

            {task.documents.length > 0 ? (
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-slate-50/50">
                {task.documents.map((doc) => (
                  <li key={doc.id} className="px-3 py-2">
                    {editingDocId === doc.id ? (
                      <div className="space-y-2">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                          <input
                            type="text"
                            value={editingDocName}
                            onChange={(e) => {
                              setEditingDocName(e.target.value);
                              if (editingDocError && e.target.value.trim()) {
                                setEditingDocError(null);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                saveEditingDoc(doc.id);
                              } else if (e.key === 'Escape') {
                                setEditingDocId(null);
                              }
                            }}
                            aria-label="문서명 수정"
                            className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => saveEditingDoc(doc.id)}
                              className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-lg whitespace-nowrap"
                            >
                              저장
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDocId(null);
                                setEditingDocError(null);
                              }}
                              className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg whitespace-nowrap"
                            >
                              취소
                            </button>
                          </div>
                        </div>
                        {editingDocError && (
                          <p className="text-xs font-medium text-red-600">{editingDocError}</p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer py-1">
                          <input
                            type="checkbox"
                            checked={doc.checked}
                            onChange={() => onToggleDocument(task.id, doc.id)}
                            className="w-5 h-5 rounded border-slate-300 text-[#3B82F6] focus:ring-blue-500 shrink-0 cursor-pointer"
                          />
                          <span
                            className={`text-sm break-words ${
                              doc.checked ? 'text-slate-500 line-through' : 'text-slate-800'
                            }`}
                          >
                            {doc.name}
                          </span>
                        </label>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`hidden sm:inline text-xs font-medium mr-1 ${
                              doc.checked ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {doc.checked ? '확인 완료' : '미확인'}
                          </span>
                          <button
                            type="button"
                            onClick={() => startEditingDoc(doc.id, doc.name)}
                            aria-label={`${doc.name} 수정`}
                            className="min-h-[36px] px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDocument(task.id, doc.id)}
                            aria-label={`${doc.name} 삭제`}
                            className="min-h-[36px] px-2 py-1 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            삭제
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 py-2">
                등록된 관련 문서가 없습니다. 필요 시 아래에서 문서를 추가해 주세요.
              </p>
            )}

            {/* Add Document Form */}
            <form onSubmit={handleAddDocSubmit} className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={newDocName}
                onChange={(e) => {
                  setNewDocName(e.target.value);
                  if (newDocError && e.target.value.trim()) {
                    setNewDocError(null);
                  }
                }}
                placeholder="관련 문서명 추가 (예: 거래명세서)"
                aria-label={`${task.title} 관련 문서 추가`}
                className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-lg whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>추가</span>
              </button>
            </form>
            {newDocError && (
              <p className="mt-1 text-xs font-medium text-red-600">{newDocError}</p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              관련 문서는 실무상 권장 확인 자료이며 거래 조건에 따라 달라질 수 있습니다.
            </p>
          </div>

          {/* 권장 처리 시점 */}
          {task.recommendedTiming && (
            <div>
              <h4 className="text-xs font-semibold text-slate-500 mb-1">권장 처리 시점</h4>
              <p className="text-sm text-slate-800">{task.recommendedTiming}</p>
            </div>
          )}

            {/* 주의 사항 (if present in template) */}
            {task.caution && (
              <div className="flex items-start gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{task.caution}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
