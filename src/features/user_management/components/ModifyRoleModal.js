import { useEffect, useState } from "react";
import { fetchRoles, updateRole, deleteRole } from "../services/userManagementApi";
import Swal from "sweetalert2";

export default function ModifyRoleModal({ isOpen, onClose }) {
  const [roles, setRoles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);

  // Load roles when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchRoles()
        .then((res) => {
          // if backend uses wrapped {data: []}, adjust accordingly
          setRoles(res.data || res);
        })
        .catch((err) => console.error("Failed to fetch roles", err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEdit = (role) => {
    setEditingId(role.id);
    setForm({ name: role.name, description: role.description });
  };

  const handleSave = async (id) => {
    setLoading(true);
    try {
      const res = await updateRole(id, form);
      setRoles((prev) =>
        prev.map((r) => (r.id === id ? res.data || res : r))
      );
      setEditingId(null);
    } catch (err) {
      console.error("Update failed", err);
    } finally {
      setLoading(false);
    }
  };

const handleDelete = (id) => {
  Swal.fire({
    title: "Are you sure?",
    text: "This role will be permanently deleted!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await deleteRole(id);
        setRoles((prev) => prev.filter((r) => r.id !== id));

        Swal.fire({
          icon: "success",
          title: "Deleted!",
          text: "The role has been removed.",
          timer: 1500,
          showConfirmButton: false,
        });
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: "Delete Failed",
          text: err.response?.data?.message || "Something went wrong",
        });
      }
    }
  });
};


  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
        <h2 className="text-xl font-bold mb-4">Modify Roles</h2>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {roles.map((role) => (
            <div
              key={role.id}
              className="flex items-start justify-between border-b pb-2"
            >
              {editingId === role.id ? (
                <div className="flex-1 pr-4">
                  <input
                    className="border p-2 w-full mb-2 rounded"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                  />
                  <textarea
                    className="border p-2 w-full rounded"
                    rows="2"
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  />
                </div>
              ) : (
                <div className="flex-1 pr-4">
                  <p className="font-semibold">{role.name}</p>
                  <p className="text-sm text-gray-600">
                    {role.description || "—"}
                  </p>
                </div>
              )}

              <div className="flex gap-2">
                {editingId === role.id ? (
                  <button
                    onClick={() => handleSave(role.id)}
                    disabled={loading}
                    className="px-3 py-1 bg-blue-500 text-white rounded"
                  >
                    {loading ? "Saving..." : "Save"}
                  </button>
                ) : (
                  <button
                    onClick={() => handleEdit(role)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={() => handleDelete(role.id)}
                  className="px-3 py-1 bg-red-500 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
