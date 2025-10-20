import { useState, useEffect } from "react";
import Select from "react-select";
import Swal from "sweetalert2";
import { createUser, fetchRoles, assignRoles } from "../services/userManagementApi";

export default function AddUserModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    roles: []
  });
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchRoles().then((res) => setRoles(res.data || res));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleRoleChange = (selected) => {
    setForm({ ...form, roles: selected.map((s) => s.value) });
  };

  const handleClose = () => {
    setForm({ username: "", email: "", password: "", roles: [] });
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      // Step 1: create the user
      const userRes = await createUser({
        username: form.username,
        email: form.email,
        password: form.password,
      });

      const userId = userRes.data.id;

      // Step 2: assign roles if selected
      if (form.roles.length > 0) {
        await assignRoles(userId, form.roles);
      }

      Swal.fire({
        icon: "success",
        title: "User created successfully",
        timer: 1500,
        showConfirmButton: false,
      });

      handleClose();
    } catch (err) {
      if (err.response?.data?.errors) {
        const firstError =
          Object.values(err.response.data.errors)[0][0] ||
          "Validation failed";
        setError(firstError);
      } else {
        setError(err.response?.data?.message || "Something went wrong");
      }
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Add User</h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-2 mb-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="username"
            value={form.username}
            onChange={handleChange}
            placeholder="Username"
            className="border p-2 w-full rounded"
            required
          />
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="border p-2 w-full rounded"
            required
          />
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password"
            className="border p-2 w-full rounded"
            required
          />

          {/* Multi-select roles with search */}
          <Select
            isMulti
            isSearchable
            options={roles.map((r) => ({ value: r.id, label: r.name }))}
            onChange={handleRoleChange}
            placeholder="Select roles..."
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
              className="px-4 py-2 bg-orange-500 text-white rounded"
            >
              Save User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
