import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Plus,
} from 'lucide-react';
import { TaskCard } from './components/TaskCard';
import { TaskForm, TaskFormSubmitData } from './components/TaskForm';
import { createDefaultTasks, STAGES } from './data/defaultTasks';
import { StageId, TaskItem } from './types/workflow';
import { getDaysRemaining, isTaskOverdue } from './utils/date';
import {
  generateId,
  loadWorkflowData,
  saveWorkflowData,
} from './utils/storage';

export default function App() {
  const [initialLoad] = useState(() => loadWorkflowData());
  const [tasks, setTasks] = useState<TaskItem[]>(initialLoad.tasks);
  const [outboundTargetDate, setOutboundTargetDate] = useState<string | null>(
    initialLoad.outboundTargetDate
  );
  const [storageError, setStorageError] = useState<string | null>(initialLoad.storageError);
  const [corruptedError, setCorruptedError] = useState<string | null>(initialLoad.corruptedError);
  const [hasCorruptedRawData, setHasCorruptedRawData] = useState<boolean>(
    initialLoad.hasCorruptedRawData
  );

  const [activeStage, setActiveStage] = useState<StageId>('pre-check');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const currentUrl = window.location.origin + window.location.pathname;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = currentUrl;

    let ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.content = currentUrl;
  }, []);

  const persistTasks = (nextTasks: TaskItem[], nextOutboundDate: string | null = outboundTargetDate) => {
    setTasks(nextTasks);
    setOutboundTargetDate(nextOutboundDate);
    if (hasCorruptedRawData) {
      // Do not overwrite corrupted storage automatically unless user resets or explicitly saves
      return;
    }
    const result = saveWorkflowData(nextTasks, nextOutboundDate);
    setStorageError(result.ok ? null : result.error);
  };

  const handleOutboundDateChange = (nextDateValue: string) => {
    const normalized = nextDateValue.trim() ? nextDateValue.trim() : null;
    if (hasCorruptedRawData) {
      setHasCorruptedRawData(false);
      setCorruptedError(null);
    }
    const result = saveWorkflowData(tasks, normalized);
    setOutboundTargetDate(normalized);
    setStorageError(result.ok ? null : result.error);
  };

  const handleResetCorruptedToDefault = () => {
    const freshTasks = createDefaultTasks();
    const result = saveWorkflowData(freshTasks, null);
    setTasks(freshTasks);
    setOutboundTargetDate(null);
    setHasCorruptedRawData(false);
    setCorruptedError(null);
    setStorageError(result.ok ? null : result.error);
  };

  const handleToggleExpand = (taskId: string) => {
    setExpandedTaskIds((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const handleCreateTask = (data: TaskFormSubmitData) => {
    const newTask: TaskItem = {
      id: generateId('task'),
      stageId: data.stageId,
      title: data.title,
      description: data.description,
      checklistItems: [],
      recommendedTiming: '',
      dueDate: data.dueDate,
      completed: false,
      documents: data.documents,
      isTemplate: false,
    };

    const nextTasks = [...tasks, newTask];
    if (hasCorruptedRawData) {
      setHasCorruptedRawData(false);
      setCorruptedError(null);
    }
    const result = saveWorkflowData(nextTasks, outboundTargetDate);
    setTasks(nextTasks);
    setStorageError(result.ok ? null : result.error);
    setActiveStage(data.stageId);
    setIsAddingTask(false);
  };

  const handleUpdateTask = (taskId: string, data: TaskFormSubmitData) => {
    const nextTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        title: data.title,
        stageId: data.stageId,
        description: data.description,
        dueDate: data.dueDate,
        documents: data.documents,
      };
    });

    if (hasCorruptedRawData) {
      setHasCorruptedRawData(false);
      setCorruptedError(null);
    }
    const result = saveWorkflowData(nextTasks, outboundTargetDate);
    setTasks(nextTasks);
    setStorageError(result.ok ? null : result.error);
    setActiveStage(data.stageId);
  };

  const handleDeleteTask = (taskId: string) => {
    const nextTasks = tasks.filter((task) => task.id !== taskId);
    if (hasCorruptedRawData) {
      setHasCorruptedRawData(false);
      setCorruptedError(null);
    }
    const result = saveWorkflowData(nextTasks, outboundTargetDate);
    setTasks(nextTasks);
    setStorageError(result.ok ? null : result.error);
  };

  const handleToggleComplete = (taskId: string) => {
    const nextTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    persistTasks(nextTasks);
  };

  const handleToggleDocument = (taskId: string, docId: string) => {
    const nextTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        documents: task.documents.map((doc) =>
          doc.id === docId ? { ...doc, checked: !doc.checked } : doc
        ),
      };
    });
    persistTasks(nextTasks);
  };

  const handleAddDocument = (taskId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const nextTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        documents: [
          ...task.documents,
          {
            id: generateId('doc'),
            name: trimmed,
            checked: false,
          },
        ],
      };
    });
    persistTasks(nextTasks);
  };

  const handleUpdateDocument = (taskId: string, docId: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const nextTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        documents: task.documents.map((doc) =>
          doc.id === docId ? { ...doc, name: trimmed } : doc
        ),
      };
    });
    persistTasks(nextTasks);
  };

  const handleDeleteDocument = (taskId: string, docId: string) => {
    const nextTasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return {
        ...task,
        documents: task.documents.filter((doc) => doc.id !== docId),
      };
    });
    persistTasks(nextTasks);
  };

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const overdueCount = tasks.filter((t) => isTaskOverdue(t.dueDate, t.completed)).length;

  const currentStage = STAGES.find((s) => s.id === activeStage) ?? STAGES[0];
  const stageTasks = tasks.filter((task) => task.stageId === activeStage);

  const outboundTasks = tasks.filter((task) => task.stageId === 'outbound');
  const outboundCompletedCount = outboundTasks.filter((task) => task.completed).length;
  const nearestOutboundTask = outboundTasks
    .filter((task) => !task.completed && task.dueDate)
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))[0];

  const effectiveOutboundDate = outboundTargetDate ?? nearestOutboundTask?.dueDate ?? null;
  const daysRemaining = getDaysRemaining(effectiveOutboundDate);

  let dDayBadgeText = '미설정';
  let dDaySubText = '출고 예정일을 선택하면 잔여일이 표시됩니다.';
  let dDayColorClass = 'text-slate-500';

  if (daysRemaining !== null) {
    if (daysRemaining > 0) {
      dDayBadgeText = `D-${daysRemaining}`;
      dDaySubText = `${daysRemaining}일 남음`;
      dDayColorClass = 'text-blue-700';
    } else if (daysRemaining === 0) {
      dDayBadgeText = 'D-Day';
      dDaySubText = '오늘 출고 예정';
      dDayColorClass = 'text-amber-700';
    } else {
      dDayBadgeText = `D+${Math.abs(daysRemaining)}`;
      dDaySubText = `${Math.abs(daysRemaining)}일 경과 (지연)`;
      dDayColorClass = 'text-red-600';
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Navy Header (#172B4D) */}
      <header className="bg-[#172B4D] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-7">
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight">Beauty Flow</h1>
          <p className="mt-1 text-sm sm:text-base text-slate-200">
            매입부터 출고까지, 놓치는 업무 없이.
          </p>
        </div>
      </header>

      {/* Main Single-Screen Dashboard */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Storage / Corruption Alerts */}
        {storageError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800"
          >
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold">저장 오류</p>
              <p className="mt-0.5">{storageError}</p>
            </div>
          </div>
        )}

        {corruptedError && (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-900"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{corruptedError}</p>
            </div>
            <button
              type="button"
              onClick={handleResetCorruptedToDefault}
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold text-amber-900 bg-white border border-amber-300 rounded-lg hover:bg-amber-100 whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              기본 목록으로 초기화
            </button>
          </div>
        )}

        {/* Summary Status Strip */}
        <section aria-label="업무 현황" className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="border border-slate-200 rounded-xl bg-white p-3.5 sm:p-4">
            <div className="flex items-start sm:items-center gap-1.5 text-xs font-medium text-slate-500">
              <ClipboardList className="w-4 h-4 text-slate-400 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="whitespace-normal break-keep leading-snug">전체 업무</span>
            </div>
            <p className="mt-1.5 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
              {totalCount}
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl bg-white p-3.5 sm:p-4">
            <div className="flex items-start sm:items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <span className="whitespace-normal break-keep leading-snug">완료 업무</span>
            </div>
            <p className="mt-1.5 text-xl sm:text-2xl font-bold text-emerald-700 tabular-nums">
              {completedCount}
            </p>
          </div>

          <div className="border border-red-200 rounded-xl bg-red-50/30 p-3.5 sm:p-4">
            <div className="flex items-start sm:items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertTriangle
                className="w-4 h-4 shrink-0 text-red-600 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <span className="whitespace-normal break-keep leading-snug">지연 업무</span>
            </div>
            <p className="mt-1.5 text-xl sm:text-2xl font-bold tabular-nums text-red-700">
              {overdueCount}
            </p>
          </div>
        </section>

        {/* Action Toolbar & Practical Guide Note */}
        <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-600 italic">
            기본 업무는 실무 참고용이며 거래 조건에 따라 달라질 수 있습니다.
          </p>
          <button
            type="button"
            onClick={() => setIsAddingTask((prev) => !prev)}
            aria-expanded={isAddingTask}
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-semibold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>할 일 추가</span>
          </button>
        </section>

        {/* Inline Add Task Form */}
        {isAddingTask && (
          <section aria-label="할 일 추가 입력 폼">
            <TaskForm
              mode="create"
              initialStageId={activeStage}
              onSubmit={handleCreateTask}
              onCancel={() => setIsAddingTask(false)}
            />
          </section>
        )}

        {/* Stage Tabs */}
        <section aria-label="유통 업무 단계" className="space-y-4">
          <div
            role="tablist"
            aria-label="유통 업무 단계 탭"
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 bg-slate-100 rounded-xl"
          >
            {STAGES.map((stage) => {
              const stageItems = tasks.filter((t) => t.stageId === stage.id);
              const stageCompleted = stageItems.filter((t) => t.completed).length;
              const isSelected = activeStage === stage.id;

              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveStage(stage.id)}
                  className={`min-h-[48px] px-3 py-2 rounded-lg text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs sm:text-sm font-semibold whitespace-nowrap truncate">
                      {stage.label}
                    </span>
                    <span
                      className={`text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                        isSelected ? 'text-[#3B82F6]' : 'text-slate-500'
                      }`}
                    >
                      {stageCompleted}/{stageItems.length}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Stage Header */}
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pt-1">
            <h2 className="text-base sm:text-lg font-bold text-blue-900">
              {currentStage.code}. {currentStage.label}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">{currentStage.shortDescription}</p>
          </div>

          {/* Task List */}
          {stageTasks.length > 0 ? (
            <div role="tabpanel" className="space-y-2">
              {stageTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isExpanded={Boolean(expandedTaskIds[task.id])}
                  onToggleExpand={handleToggleExpand}
                  onToggleComplete={handleToggleComplete}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                  onToggleDocument={handleToggleDocument}
                  onAddDocument={handleAddDocument}
                  onUpdateDocument={handleUpdateDocument}
                  onDeleteDocument={handleDeleteDocument}
                />
              ))}
            </div>
          ) : (
            <div
              role="tabpanel"
              className="border border-dashed border-slate-300 rounded-xl py-12 px-4 text-center bg-slate-50/50"
            >
              <p className="text-sm font-medium text-slate-700">등록된 업무가 없습니다.</p>
              <p className="mt-1 text-sm text-slate-500">할 일을 추가해 주세요.</p>
            </div>
          )}
        </section>

        {/* Bottom Highlighted Outbound Schedule & D-Day Summary */}
        <section
          aria-label="출고 일정 및 잔여일 요약"
          className="bg-blue-50/50 border border-blue-200 text-slate-900 rounded-xl p-4 sm:p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                <Calendar className="w-4 h-4 text-[#3B82F6] shrink-0" aria-hidden="true" />
                <span>출고 일정 요약</span>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="text-sm font-medium text-slate-600">출고 예정일</span>
                <span className="text-lg sm:text-xl font-bold text-[#172B4D] tabular-nums">
                  {effectiveOutboundDate ?? '마감일 미설정'}
                </span>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {outboundTargetDate
                  ? '직접 설정한 출고 예정일 기준'
                  : nearestOutboundTask
                  ? `기준 업무: ${nearestOutboundTask.title}`
                  : '유통사 출고 마감일 또는 아래에서 예정일을 지정할 수 있습니다.'}{' '}
                · 유통사 출고 완료 {outboundCompletedCount}/{outboundTasks.length}
              </p>
            </div>

            <div className="flex sm:flex-col sm:items-end justify-between sm:justify-center gap-1 pt-3 sm:pt-0 border-t sm:border-t-0 border-blue-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-600">잔여일</span>
              <div className="text-right">
                <p
                  className={`text-xl sm:text-2xl font-bold tracking-tight tabular-nums leading-tight ${dDayColorClass}`}
                >
                  {dDayBadgeText}
                </p>
                <p className="mt-0.5 text-xs font-medium text-slate-600 tabular-nums">
                  {dDaySubText}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-blue-200/80 flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="outbound-target-date"
              className="text-xs font-medium text-slate-700"
            >
              출고 예정일 설정
            </label>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <input
                id="outbound-target-date"
                type="date"
                value={outboundTargetDate ?? ''}
                onChange={(e) => handleOutboundDateChange(e.target.value)}
                className="flex-1 sm:flex-none min-h-[40px] px-3 py-1.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-lg tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              />
              {outboundTargetDate && (
                <button
                  type="button"
                  onClick={() => handleOutboundDateChange('')}
                  className="min-h-[40px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  지우기
                </button>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50/70 mt-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <p>입력한 내용은 현재 브라우저에 저장됩니다.</p>
          <p className="font-medium text-slate-600">연습용 예시 페이지</p>
        </div>
      </footer>
    </div>
  );
}
