"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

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

  const inputClass =
    "w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base text-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";
  const buttonClass =
    "rounded-md border border-zinc-300 bg-white px-4 py-2 text-base font-medium text-black hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800";

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleAdd} className="flex flex-col gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New task"
          className={inputClass}
        />
        <div>
          <button type="submit" className={buttonClass}>
            Add task
          </button>
        </div>
        {formError && (
          <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
        )}
      </form>

      {rowError && (
        <p className="text-sm text-red-600 dark:text-red-400">{rowError}</p>
      )}

      {tasks.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          No tasks yet — add your first one above.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="rounded-md border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {editingId === task.id ? (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={inputClass}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(task.id)}
                      className={buttonClass}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className={buttonClass}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => handleToggleDone(task)}
                    aria-label={`Mark "${task.title}" as ${task.done ? "not done" : "done"}`}
                    className="h-5 w-5 shrink-0 accent-zinc-800"
                  />
                  <p
                    className={`flex-1 text-base text-black dark:text-zinc-50 ${
                      task.done ? "line-through opacity-60" : ""
                    }`}
                  >
                    {task.title}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setEditTitle(task.title);
                      setRowError("");
                    }}
                    className={buttonClass}
                  >
                    Edit
                  </button>
                  {confirmDeleteId === task.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(task.id)}
                        className="rounded-md border border-red-600 bg-red-600 px-4 py-2 text-base font-medium text-white hover:bg-red-700"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className={buttonClass}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(task.id)}
                      className={buttonClass}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
