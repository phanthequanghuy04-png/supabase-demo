"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  btnDanger,
  btnPrimary,
  btnSecondary,
  btnSmall,
  cardClass,
  errorClass,
  inputClass,
  labelClass,
} from "../components/ui";

type Task = {
  id: string;
  title: string;
  done: boolean;
  created_at: string;
};

// CRUD tasks qua supabase-js (PostgREST tự sinh từ bảng public.tasks).
// Không có check quyền ở đây: mọi query đều chạy với JWT của user đang
// login, RLS ở database lọc/chặn — đoạn if so user_id ở client chỉ để
// UI gọn, không phải bảo mật (xem comment ở app/tasks/page.tsx).
export default function TasksCrud({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [title, setTitle] = useState("");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [rowError, setRowError] = useState("");

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!title.trim()) {
      setFormError("Title is required.");
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .insert({ title: title.trim() })
      .select("id, title, done, created_at")
      .single();
    if (error) {
      setFormError(error.message);
      return;
    }
    setTasks((prev) => [data, ...prev]);
    setTitle("");
  }

  async function handleToggleDone(task: Task) {
    setRowError("");
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .update({ done: !task.done })
      .eq("id", task.id)
      .select("id, title, done, created_at")
      .single();
    if (error) {
      setRowError(error.message);
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === task.id ? data : t)));
  }

  async function handleSaveEdit(id: string) {
    setRowError("");
    if (!editTitle.trim()) {
      setRowError("Title is required.");
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .update({ title: editTitle.trim() })
      .eq("id", id)
      .select("id, title, done, created_at")
      .single();
    if (error) {
      setRowError(error.message);
      return;
    }
    setTasks((prev) => prev.map((t) => (t.id === id ? data : t)));
    setEditingId(null);
  }

  async function handleDelete(id: string) {
    setRowError("");
    const supabase = createClient();
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) {
      setRowError(error.message);
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== id));
    setConfirmDeleteId(null);
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleAdd}
        className={`${cardClass} flex flex-col gap-4 p-5 sm:p-6`}
      >
        <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          New task
        </h2>
        <label className={labelClass} htmlFor="task-title">
          Task
          <input
            id="task-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New task"
            className={inputClass}
          />
        </label>
        <div>
          <button type="submit" className={btnPrimary}>
            Add task
          </button>
        </div>
        {formError && (
          <p role="alert" className={errorClass}>
            {formError}
          </p>
        )}
      </form>

      {rowError && (
        <p role="alert" className={errorClass}>
          {rowError}
        </p>
      )}

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-2xl border border-dashed border-zinc-300 px-6 py-12 text-center dark:border-zinc-700">
          <p className="text-base font-medium text-zinc-900 dark:text-zinc-50">
            No tasks yet
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Add your first task above — it&apos;s private to your account.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li key={task.id} className={`${cardClass} p-4 sm:p-5`}>
              {editingId === task.id ? (
                <div className="flex flex-col gap-4">
                  <label
                    className={labelClass}
                    htmlFor={`edit-task-${task.id}`}
                  >
                    Task
                    <input
                      id={`edit-task-${task.id}`}
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className={inputClass}
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(task.id)}
                      className={btnPrimary}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className={btnSecondary}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => handleToggleDone(task)}
                    aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
                    className="h-6 w-6 shrink-0 cursor-pointer accent-emerald-700"
                  />
                  <p
                    className={`min-w-0 flex-1 text-base break-words text-zinc-900 dark:text-zinc-50 ${
                      task.done ? "line-through opacity-60" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <span className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(task.id);
                        setEditTitle(task.title);
                        setRowError("");
                      }}
                      className={btnSmall}
                    >
                      Edit
                    </button>
                    {confirmDeleteId === task.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDelete(task.id)}
                          className={btnDanger}
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className={btnSmall}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(task.id)}
                        className={btnSmall}
                      >
                        Delete
                      </button>
                    )}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
