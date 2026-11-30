'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import {
  ActionRow,
  ClearButton,
  DownloadButton,
  PanelCard,
  PrimaryButton,
  downloadTextFile,
  inputClass,
} from '@/components/ToolUI';
import { STORAGE_KEYS, readStorage, writeStorage } from '@/lib/storage';
import { useToolkit } from '@/components/ToolkitContext';
import { t } from '@/lib/i18n';

interface TodoItem {
  id: string;
  title: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High';
  completed: boolean;
}

type FilterMode = 'all' | 'active' | 'completed' | 'overdue';

export default function TodoListTool() {
  const { showToast } = useToolkit();
  const [todos, setTodos] = useState<TodoItem[]>(() =>
    readStorage<TodoItem[]>(STORAGE_KEYS.todos, [])
  );
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [filter, setFilter] = useState<FilterMode>('all');

  useEffect(() => {
    writeStorage(STORAGE_KEYS.todos, todos);
  }, [todos]);

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const isOverdue = (item: TodoItem) =>
    !item.completed && Boolean(item.dueDate) && item.dueDate < todayIso;

  const filteredTodos = useMemo(() => {
    return todos.filter((item) => {
      if (filter === 'active') return !item.completed;
      if (filter === 'completed') return item.completed;
      if (filter === 'overdue') {
        return !item.completed && Boolean(item.dueDate) && item.dueDate < todayIso;
      }
      return true;
    });
  }, [todos, filter, todayIso]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = title.trim();
    if (!cleaned) return;
    setTodos((prev) => [
      {
        id: `todo-${Date.now()}`,
        title: cleaned,
        dueDate,
        priority,
        completed: false,
      },
      ...prev,
    ]);
    setTitle('');
    setDueDate('');
    showToast(t('toast.saved'));
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  const activeCount = todos.filter((i) => !i.completed).length;

  return (
    <div className="space-y-4">
      <PanelCard title="Add task">
        <form onSubmit={addTodo} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <label htmlFor="todo-title" className="sr-only">
              Task description
            </label>
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title..."
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="todo-due" className="sr-only">
              Due date
            </label>
            <input
              id="todo-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="todo-priority" className="sr-only">
              Priority
            </label>
            <select
              id="todo-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')}
              className={inputClass}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <PrimaryButton type="submit" className="w-full">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">Add task</span>
            </PrimaryButton>
          </div>
        </form>
      </PanelCard>

      <PanelCard
        title="Tasks"
        meta={`${activeCount} remaining · ${todos.length} total`}
        headerRight={
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter tasks">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'active', label: 'Active' },
                { id: 'completed', label: 'Completed' },
                { id: 'overdue', label: 'Overdue' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  filter === f.id
                    ? 'bg-blue-600 text-white dark:bg-blue-500'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        {filteredTodos.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {todos.length === 0
              ? 'No tasks yet. Add your first task above.'
              : 'No tasks match the current filter.'}
          </p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
            {filteredTodos.map((item) => {
              const overdue = isOverdue(item);
              const dueToday = !item.completed && item.dueDate === todayIso;
              return (
                <li
                  key={item.id}
                  className={`flex items-center justify-between gap-3 px-4 py-3 transition-colors ${
                    overdue
                      ? 'border-l-4 border-l-red-500 bg-red-50/60 dark:border-l-red-500 dark:bg-red-950/25'
                      : ''
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTodo(item.id)}
                      aria-label={
                        item.completed ? `Mark "${item.title}" active` : `Mark "${item.title}" complete`
                      }
                      aria-pressed={item.completed}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        item.completed
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                          : 'border-slate-300 bg-white hover:border-blue-600 dark:border-slate-600 dark:bg-slate-900'
                      }`}
                    >
                      {item.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    </button>

                    <div className="min-w-0">
                      <div
                        className={`text-sm font-medium ${
                          item.completed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span>Priority: {item.priority}</span>
                        {item.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">Due {item.dueDate}</span>
                          </>
                        )}
                        {overdue && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center rounded bg-red-100 px-1.5 py-0.5 text-[11px] font-semibold text-red-800 dark:bg-red-900/60 dark:text-red-200">
                              Overdue
                            </span>
                          </>
                        )}
                        {dueToday && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-700 dark:text-amber-400">
                              Due today
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeTodo(item.id)}
                    aria-label={`Delete "${item.title}"`}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </PanelCard>

      <ActionRow>
        <DownloadButton
          disabled={todos.length === 0}
          label="Export CSV"
          onClick={() => {
            const csv = [
              'Title,Due Date,Priority,Completed',
              ...todos.map(
                (item) =>
                  `"${item.title.replace(/"/g, '""')}",${item.dueDate},${item.priority},${item.completed}`
              ),
            ].join('\n');
            downloadTextFile('todo-list.csv', csv, 'text/csv;charset=utf-8');
            showToast(t('toast.downloaded'));
          }}
        />
        <ClearButton
          label="Clear completed"
          onClick={() => setTodos((prev) => prev.filter((item) => !item.completed))}
        />
      </ActionRow>
    </div>
  );
}
