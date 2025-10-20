import { useState } from "react";
import Swal from "sweetalert2";
import { createPermission } from "../services/userManagementApi";

export default function AddPermissionModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    name: "",
    module: "",
    section: "",
    action: ""
  });
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleClose = () => {
    setForm({ name: "", module: "", section: "", action: "" });
    setError(null);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createPermission(form);

      Swal.fire({
        icon: "success",
        title: "Permission created successfully",
        timer: 1500,
        showConfirmButton: false,
      });

      handleClose();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create permission"
      );
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add Permission</h2>

        {error && (
          <div className="bg-red-100 text-red-700 px-3 py-2 rounded mb-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Permission name (e.g. permissions.create)"
            className="border p-2 w-full rounded"
            required
          />
          <input
            name="module"
            value={form.module}
            onChange={handleChange}
            placeholder="Module (e.g. permissions)"
            className="border p-2 w-full rounded"
            required
          />
          <input
            name="section"
            value={form.section}
            onChange={handleChange}
            placeholder="Section (e.g. form, details, list)"
            className="border p-2 w-full rounded"
          />
          <input
            name="action"
            value={form.action}
            onChange={handleChange}
            placeholder="Action (e.g. create, edit, delete)"
            className="border p-2 w-full rounded"
          />

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-500 text-white rounded"
            >
              Save Permission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
