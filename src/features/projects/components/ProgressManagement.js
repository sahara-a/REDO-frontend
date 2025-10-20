import React, { useEffect, useMemo, useState } from "react";
import {
  listScopes,
  createScope,
  updateScope,
  deleteScope,
  listTasks,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
} from "../../projects/services/progressApi";
import Swal from "sweetalert2";

const toApiStatus = (ui) => {
  const map = { todo: 'pending', in_progress: 'in_progress', done: 'completed', blocked: 'delayed' };
  return map[ui] ?? 'pending';
};

const fromApiStatus = (api) => {
  const map = { pending: 'todo', in_progress: 'in_progress', completed: 'done', delayed: 'blocked' };
  return map[api] ?? 'todo';
};

/**
 * Props:
 *   quotationId: number (REQUIRED)
 */
export default function ProgressManagement({ quotationId, canEdit = true }) {
    const [loading, setLoading] = useState(true);
    const [scopes, setScopes] = useState([]); // each includes tasks[]
    const [expandedScopeId, setExpandedScopeId] = useState(null);

    // modal state
    const [showScopeModal, setShowScopeModal] = useState(false);
    const [editingScope, setEditingScope] = useState(null);

    const [showTaskModal, setShowTaskModal] = useState(false);
    const [taskParentScope, setTaskParentScope] = useState(null);
    const [editingTask, setEditingTask] = useState(null);

    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [meta, setMeta] = useState({ current_page: 1, per_page: 10, total: 0, last_page: 1 });
    const [pageInput, setPageInput] = useState(page); // buffer for the number box
    useEffect(() => setPageInput(page), [page]); 

    useEffect(() => {
    if (!quotationId) return;
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quotationId, page, perPage]);

    const reload = async () => {
    try {
        setLoading(true);
        const res = await listScopes(quotationId, { page, perPage });

        // Support both shapes from the backend
        const body = res.data || {};
        const container = body.data;

        const isPaginated =
        container && typeof container === "object" && Array.isArray(container.data);

        const apiScopes = isPaginated
        ? container.data
        : Array.isArray(container)
        ? container
        : [];

        // set pagination meta if present
        setMeta(
        isPaginated
            ? {
                current_page: container.current_page,
                per_page: container.per_page,
                total: container.total,
                last_page: container.last_page,
            }
            : { current_page: 1, per_page: perPage, total: apiScopes.length, last_page: 1 }
        );

        // normalize field names expected by UI
        const normalized = apiScopes.map((s) => ({
        ...s,
        title: s.title ?? s.scope_name ?? "",
        description: s.description ?? s.scope_description ?? "",
        }));

        // load tasks for each scope (and map task fields)
        const withTasks = await Promise.all(
        normalized.map(async (s) => {
            try {
            const tRes = await listTasks(quotationId, s.id);
            const raw = tRes.data?.data || tRes.data || [];
            const tasks = raw.map((t) => ({
                ...t,
                title: t.title ?? t.task_name ?? "",
                description: t.description ?? t.task_description ?? "",
                due_date: t.due_date ?? t.expected_completion_date ?? null,
                assignee: { username: String(t.assigned_to ?? "") },
                status: fromApiStatus(t.status),
            }));
            return { ...s, tasks };
            } catch {
            return { ...s, tasks: [] };
            }
        })
        );

        setScopes(withTasks);
        if (withTasks.length && !expandedScopeId) setExpandedScopeId(withTasks[0].id);
    } catch (e) {
        console.error("Progress load error:", e);
        setScopes([]);
    } finally {
        setLoading(false);
    }
    };

  const progressPct = useMemo(() => {
    // average of all task statuses where done=100, in_progress=50, todo=0
    const flat = scopes.flatMap((s) => s.tasks || []);
    if (!flat.length) return 0;
    const map = { done: 100, in_progress: 50, todo: 0, blocked: 0 };
    const sum = flat.reduce((acc, t) => acc + (map[t.status] ?? 0), 0);
    return Math.round(sum / flat.length);
  }, [scopes]);

  // -------- Scope handlers ----------
  const onSaveScope = async (payload, scopeId) => {
    try {
        console.log("Saving scope", { payload, scopeId });
        console.log(quotationId);

        const dto = {
        scope_name: payload.title,
        scope_description: payload.description,
        start_date: payload.start_date || null,
        end_date: payload.end_date || null,
        owner_id: payload.owner_id || null,
        priority: payload.priority || "medium",
        };

        if (scopeId) {
        await updateScope(quotationId, scopeId, dto);
        await Swal.fire({
            icon: "success",
            title: "Scope Updated",
            text: "The scope has been successfully updated.",
            timer: 1500,
            showConfirmButton: false,
        });
        } else {
        await createScope(quotationId, dto);
        await Swal.fire({
            icon: "success",
            title: "Scope Added",
            text: "A new scope has been successfully created.",
            timer: 1500,
            showConfirmButton: false,
        });
        }

        setShowScopeModal(false);
        setEditingScope(null);
        await reload();
    } catch (e) {
        console.error(e);
        Swal.fire({
        icon: "error",
        title: "Failed to Save Scope",
        text: e?.response?.data?.message || "Something went wrong while saving.",
        });
    }
    };


  const onDeleteScope = async (scopeId) => {
    const ok = await Swal.fire({
      icon: "warning",
      title: "Delete scope?",
      text: "This will also remove its tasks.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });
    if (!ok.isConfirmed) return;
    try {
      await deleteScope(quotationId, scopeId);
      await reload();
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Failed to delete scope", "error");
    }
  };

  // -------- Task handlers ----------
    const onSaveTask = async (payload, scopeId, taskId) => {
    try {
       // UI -> API mapping for tasks
       const dto = {
         task_name: payload.title?.trim(),
         task_description: payload.description?.trim() || null,
         expected_completion_date: payload.due_date || null,          // 'YYYY-MM-DD'
         assigned_to: payload.assignee_id ? String(payload.assignee_id) : null,
         status: toApiStatus(payload.status || 'todo'),
         // optional fields if you ever add them to UI:
         // progress_percentage: payload.progress_percentage ?? null,
         // remarks: payload.remarks ?? null,
       };

       if (taskId) await updateTask(quotationId, scopeId, taskId, dto);
       else await createTask(quotationId, scopeId, dto);

        setShowTaskModal(false);
        setEditingTask(null);
        setTaskParentScope(null);
        await reload();
    } catch (e) {
        console.error(e);
        Swal.fire("Error", "Failed to save task", "error");
    }
    };


  const onDeleteTask = async (scopeId, taskId) => {
    const ok = await Swal.fire({
      icon: "warning",
      title: "Delete task?",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });
    if (!ok.isConfirmed) return;
    try {
      await deleteTask(quotationId, scopeId, taskId);
      await reload();
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Failed to delete task", "error");
    }
  };

  const onChangeTaskStatus = async (scopeId, task) => {
    try {
      const next =
        task.status === "todo"
          ? "in_progress"
          : task.status === "in_progress"
          ? "done"
          : "todo";
      await updateTaskStatus(quotationId, scopeId, task.id, { status: toApiStatus(next) });
      await reload();
    } catch (e) {
      console.error(e);
      Swal.fire("Error", "Failed to update status", "error");
    }
  };

  if (loading) return <p className="text-gray-600">Loading progress…</p>;

  return (
    <div className="space-y-5">
      {/* Header / actions */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">Project Progress</h3>
          <p className="text-sm text-gray-500">
            Track scopes and tasks for this quotation.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setEditingScope(null);
              setShowScopeModal(true);
            }}
            className="bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600"
          >
            + Add Scope
          </button>
        )}
      </div>

      {/* overall progress */}
      <div className="bg-white border rounded p-4">
        <p className="text-sm text-gray-600 mb-2">
          Overall completion: <b>{progressPct}%</b>
        </p>
        <div className="h-2 bg-gray-200 rounded">
          <div
            className="h-2 bg-green-500 rounded"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Scopes list */}
      {scopes.length === 0 ? (
        <div className="border rounded bg-white p-4 text-sm text-gray-500">
          No scopes yet.
        </div>
      ) : (
        <div className="space-y-3">
          {scopes.map((s) => {
            const expanded = expandedScopeId === s.id;
            return (
              <div key={s.id} className="border bg-white rounded">
                <div
                  className="px-4 py-3 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                  onClick={() =>
                    setExpandedScopeId(expanded ? null : s.id)
                  }
                >
                  <div className="flex-1">
                    <div className="font-medium">{s.title || s.scope_name}</div>
                    {(s.description || s.scope_description) ? (
                      <div className="text-xs text-gray-500 mt-0.5">
                        {s.description || s.scope_description}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <>
                        <button
                          className="text-xs px-2 py-1 rounded border hover:bg-gray-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingScope(s);
                            setShowScopeModal(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="text-xs px-2 py-1 rounded border text-red-600 hover:bg-red-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteScope(s.id);
                          }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                    <span className="text-gray-400 ml-2">
                      {expanded ? "▲" : "▼"}
                    </span>
                  </div>
                </div>

                {expanded && (
                  <div className="px-4 pb-4">
                    {/* scope meta */}
                    <div className="text-xs text-gray-500 mb-2">
                      Start: {fmt(s.start_date)} • End: {fmt(s.end_date)} •
                      Owner: {s.owner?.username || "N/A"}
                    </div>

                    {/* tasks header */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium text-sm">Tasks</div>
                      {canEdit && (
                        <button
                          onClick={() => {
                            setTaskParentScope(s);
                            setEditingTask(null);
                            setShowTaskModal(true);
                          }}
                          className="text-xs px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                        >
                          + Add Task
                        </button>
                      )}
                    </div>

                    {/* tasks table (stacked on mobile) */}
                    <div className="overflow-x-auto">
                      <table className="min-w-full text-sm">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="text-left px-3 py-2">Title</th>
                            <th className="text-left px-3 py-2">Assignee</th>
                            <th className="text-left px-3 py-2">Due</th>
                            <th className="text-left px-3 py-2">Status</th>
                            <th className="text-right px-3 py-2">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(s.tasks || []).map((t) => (
                            <tr key={t.id} className="border-t">
                              <td className="px-3 py-2">{t.title}</td>
                              <td className="px-3 py-2">
                                {t.assignee?.username || "—"}
                              </td>
                              <td className="px-3 py-2">{fmt(t.due_date)}</td>
                              <td className="px-3 py-2 capitalize">
                                {badge(t.status)}
                              </td>
                              <td className="px-3 py-2 text-right">
                                {canEdit && (
                                  <div className="flex gap-2 justify-end">
                                    <button
                                      className="text-xs px-2 py-1 rounded border hover:bg-gray-100"
                                      onClick={() => onChangeTaskStatus(s.id, t)}
                                      title="Toggle status"
                                    >
                                      Advance
                                    </button>
                                    <button
                                      className="text-xs px-2 py-1 rounded border hover:bg-gray-100"
                                      onClick={() => {
                                        setTaskParentScope(s);
                                        setEditingTask(t);
                                        setShowTaskModal(true);
                                      }}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      className="text-xs px-2 py-1 rounded border text-red-600 hover:bg-red-50"
                                      onClick={() => onDeleteTask(s.id, t.id)}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                          {(!s.tasks || !s.tasks.length) && (
                            <tr>
                              <td
                                colSpan={5}
                                className="px-3 py-3 text-center text-gray-500"
                              >
                                No tasks in this scope.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {scopes.length > 0 && (
                <div className="flex justify-center items-center gap-4 mt-4">
                <button
                    disabled={page <= 1}
                    onClick={() => { const p = Math.max(1, page - 1); setPage(p); setPageInput(p); }}
                    className={`px-3 py-1 rounded ${
                    page <= 1 ? "bg-gray-300 text-gray-600" : "bg-blue-500 text-white hover:bg-blue-600"
                    }`}
                >
                    ← Prev
                </button>

                <div className="flex items-center gap-2 text-sm">
                    Page{" "}
                    <input
                    type="number"
                    value={pageInput}                    // ← buffer, not page
                    onChange={(e) => {
                        const v = e.target.value;
                        setPageInput(v === "" ? "" : v);   // allow empty while typing
                    }}
                    onBlur={() => {
                        const n = parseInt(pageInput, 10);
                        if (!isNaN(n)) {
                        const p = Math.max(1, Math.min(n, meta.last_page || 1));
                        if (p !== page) setPage(p);
                        else setPageInput(page);         // normalize
                        } else {
                        setPageInput(page);              // reset if invalid/empty
                        }
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                        const n = parseInt(pageInput, 10);
                        if (!isNaN(n)) {
                            const p = Math.max(1, Math.min(n, meta.last_page || 1));
                            if (p !== page) setPage(p);
                            else setPageInput(page);
                        } else {
                            setPageInput(page);
                        }
                        }
                    }}
                    min="1"
                    max={meta.last_page || 1}
                    className="w-12 border border-gray-300 rounded text-center text-sm"
                    />{" "}
                    of {meta.last_page || 1}
                </div>

                <button
                    disabled={page >= (meta.last_page || 1)}
                    onClick={() => { const p = Math.min((meta.last_page || 1), page + 1); setPage(p); setPageInput(p); }}
                    className={`px-3 py-1 rounded ${
                    page >= (meta.last_page || 1) ? "bg-gray-300 text-gray-600" : "bg-blue-500 text-white hover:bg-blue-600"
                    }`}
                >
                    Next →
                </button>
                </div>

            )}

        </div>
      )}

      {/* Modals */}
      {showScopeModal && (
        <ScopeModal
          initial={editingScope}
          onClose={() => {
            setShowScopeModal(false);
            setEditingScope(null);
          }}
          onSave={(payload) => onSaveScope(payload, editingScope?.id)}
        />
      )}

      {showTaskModal && (
        <TaskModal
          scope={taskParentScope}
          initial={editingTask}
          onClose={() => {
            setShowTaskModal(false);
            setTaskParentScope(null);
            setEditingTask(null);
          }}
          onSave={(payload) =>
            onSaveTask(payload, taskParentScope.id, editingTask?.id)
          }
        />
      )}
    </div>
  );
}

/* ---------- Modals ---------- */

function ScopeModal({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    start_date: initial?.start_date || "",
    end_date: initial?.end_date || "",
    owner_id: initial?.owner_id || "",
    priority: initial?.priority || "medium",
  });

  return (
    <Modal title={initial ? "Edit Scope" : "New Scope"} onClose={onClose}>
      <div className="space-y-3">
        <Input
          label="Title"
          value={form.title}
          onChange={(v) => setForm({ ...form, title: v })}
        />
        <Textarea
          label="Description"
          value={form.description}
          onChange={(v) => setForm({ ...form, description: v })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            type="date"
            label="Start"
            value={form.start_date}
            onChange={(v) => setForm({ ...form, start_date: v })}
          />
          <Input
            type="date"
            label="End"
            value={form.end_date}
            onChange={(v) => setForm({ ...form, end_date: v })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Priority"
            value={form.priority}
            onChange={(v) => setForm({ ...form, priority: v })}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />
          <Input
            label="Owner (User ID)"
            value={form.owner_id}
            onChange={(v) => setForm({ ...form, owner_id: v })}
            placeholder="e.g. 9"
          />
        </div>
      </div>

      <ModalActions
        onCancel={onClose}
        onSave={() => onSave(form)}
        saveLabel={initial ? "Update" : "Create"}
      />
    </Modal>
  );
}

function TaskModal({ scope, initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    due_date: initial?.due_date || "",
    assignee_id: initial?.assignee_id || "",
    status: initial?.status || "todo",
    effort_hours: initial?.effort_hours || "",
  });

  return (
    <Modal
      title={`${initial ? "Edit" : "New"} Task • ${scope?.title || scope?.scope_name || ""}`}
      onClose={onClose}
    >
      <div className="space-y-3">
        <Input
          label="Title"
          value={form.title}
          onChange={(v) => setForm({ ...form, title: v })}
        />
        <Textarea
          label="Description"
          value={form.description}
          onChange={(v) => setForm({ ...form, description: v })}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            type="date"
            label="Due Date"
            value={form.due_date}
            onChange={(v) => setForm({ ...form, due_date: v })}
          />
          <Input
            label="Assignee (User ID)"
            value={form.assignee_id}
            onChange={(v) => setForm({ ...form, assignee_id: v })}
            placeholder="e.g. 10"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Status"
            value={form.status}
            onChange={(v) => setForm({ ...form, status: v })}
            options={[
              { value: "todo", label: "To-Do" },
              { value: "in_progress", label: "In Progress" },
              { value: "blocked", label: "Blocked" },
              { value: "done", label: "Done" },
            ]}
          />
          <Input
            type="number"
            label="Effort (hours)"
            value={form.effort_hours}
            onChange={(v) => setForm({ ...form, effort_hours: v })}
            placeholder="e.g. 8"
          />
        </div>
      </div>

      <ModalActions
        onCancel={onClose}
        onSave={() => onSave(form)}
        saveLabel={initial ? "Update" : "Create"}
      />
    </Modal>
  );
}

/* ---------- Small UI helpers ---------- */

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-md shadow-lg w-full max-w-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ModalActions({ onCancel, onSave, saveLabel = "Save" }) {
  return (
    <div className="mt-5 flex justify-end gap-2">
      <button
        onClick={onCancel}
        className="px-3 py-1 border rounded text-gray-700 hover:bg-gray-50"
      >
        Cancel
      </button>
      <button
        onClick={onSave}
        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        {saveLabel}
      </button>
    </div>
  );
}

function Input({ label, value, onChange, type = "text", placeholder }) {
  return (
    <label className="block">
      <span className="text-xs text-gray-600">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full border rounded p-2 text-sm"
      />
    </label>
  );
}

function Textarea({ label, value, onChange, placeholder }) {
  return (
    <label className="block">
      <span className="text-xs text-gray-600">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full border rounded p-2 text-sm"
        rows={3}
      />
    </label>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="text-xs text-gray-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full border rounded p-2 text-sm"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function badge(status) {
  const map = {
    todo: "bg-gray-100 text-gray-700",
    in_progress: "bg-blue-100 text-blue-700",
    blocked: "bg-yellow-100 text-yellow-700",
    done: "bg-green-100 text-green-700",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs ${map[status] || ""}`}>
      {status?.replace("_", " ")}
    </span>
  );
}

function fmt(d) {
  if (!d) return "—";
  try {
    return new Date(d).toLocaleDateString();
  } catch {
    return d;
  }
}
