import { useState } from "react";
import Swal from "sweetalert2";
import { createRole } from "../services/userManagementApi";

export default function AddRoleModal({ isOpen, onClose, onSuccess }) {
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await createRole(form);

      if (res.data.success) {
        // ✅ SweetAlert ONLY for success
        Swal.fire({
          title: "Success!",
          text: res.data.message,
          icon: "success",
          confirmButtonColor: "#f97316", // orange theme
        });

        if (onSuccess) onSuccess(res.data.data);
        setForm({ name: "", description: "" });
        onClose();
      } else {
        // Inline message (should rarely happen if API always returns success flag properly)
        setError("Unexpected response. Please check backend.");
      }
    } catch (err) {
      console.error("Error creating role:", err);
      // ⚠️ Show error inline only, no popup
      const msg =
        err.response?.data?.message ||
        "Failed to create role. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

   const handleCancel = () => {
    setForm({ name: "", description: "" }); // ✅ reset form
    setError(""); // clear errors
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add Role</h2>

        {error && (
          <p className="text-red-600 mb-3 text-sm bg-red-100 p-2 rounded">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Role Name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="border p-2 w-full rounded mt-1"
              placeholder="e.g. Admin"
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              className="border p-2 w-full rounded mt-1"
              placeholder="e.g. Full system access"
              rows="3"
              disabled={loading}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="px-4 py-2 bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 text-white rounded ${
                loading ? "bg-gray-400" : "bg-orange-500 hover:bg-orange-600"
              }`}
            >
              {loading ? "Saving..." : "Save Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
