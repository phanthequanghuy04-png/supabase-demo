"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Note = {
  id: string;
  title: string;
  content: string | null;
  created_at: string;
};

// CRUD notes qua supabase-js (PostgREST tự sinh từ bảng public.notes).
// Không có check quyền ở đây: mọi query đều chạy với JWT của user đang
// login, RLS ở database lọc/chặn — đoạn if so user_id ở client chỉ để
// UI gọn, không phải bảo mật (xem comment ở app/notes/page.tsx).
export default function NotesCrud({ initialNotes }: { initialNotes: Note[] }) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [formError, setFormError] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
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
      .from("notes")
      .insert({ title: title.trim(), content: content.trim() || null })
      .select("id, title, content, created_at")
      .single();
    if (error) {
      setFormError(error.message);
      return;
    }
    setNotes((prev) => [data, ...prev]);
    setTitle("");
    setContent("");
  }

  function startEdit(note: Note) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content ?? "");
    setRowError("");
  }

  async function handleSaveEdit(id: string) {
    setRowError("");
    if (!editTitle.trim()) {
      setRowError("Title is required.");
      return;
    }
    const supabase = createClient();
    const { data, error } = await supabase
      .from("notes")
      .update({ title: editTitle.trim(), content: editContent.trim() || null })
      .eq("id", id)
      .select("id, title, content, created_at")
      .single();
    if (error) {
      setRowError(error.message);
      return;
    }
    setNotes((prev) => prev.map((n) => (n.id === id ? data : n)));
    setEditingId(null);
  }

  async function handleDelete(id: string) {
    setRowError("");
    const supabase = createClient();
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) {
      setRowError(error.message);
      return;
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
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
          placeholder="Note title"
          className={inputClass}
        />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Content (optional)"
          rows={3}
          className={inputClass}
        />
        <div>
          <button type="submit" className={buttonClass}>
            Add note
          </button>
        </div>
        {formError && (
          <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
        )}
      </form>

      {rowError && (
        <p className="text-sm text-red-600 dark:text-red-400">{rowError}</p>
      )}

      {notes.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-500">
          No notes yet — add your first one above.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {notes.map((note) => (
            <li
              key={note.id}
              className="rounded-md border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900"
            >
              {editingId === note.id ? (
                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={inputClass}
                  />
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={3}
                    className={inputClass}
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEdit(note.id)}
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
                <div className="flex flex-col gap-2">
                  <p className="text-base font-medium text-black dark:text-zinc-50">
                    {note.title}
                  </p>
                  {note.content && (
                    <p className="text-sm whitespace-pre-wrap text-zinc-600 dark:text-zinc-400">
                      {note.content}
                    </p>
                  )}
                  <p className="text-xs text-zinc-500 dark:text-zinc-500">
                    {new Date(note.created_at).toLocaleString()}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(note)}
                      className={buttonClass}
                    >
                      Edit
                    </button>
                    {confirmDeleteId === note.id ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDelete(note.id)}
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
                        onClick={() => setConfirmDeleteId(note.id)}
                        className={buttonClass}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
