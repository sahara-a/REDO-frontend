import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import Select from "react-select";
import { fetchUsers, fetchRoles, assignRoles, updateUser, deleteUser } from "../services/userManagementApi";

export default function ModifyUserModal({ isOpen, onClose }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [editingUserId, setEditingUserId] = useState(null);
  const [form, setForm] = useState({ username: "", email: "", roles: [] });

  useEffect(() => {
    if (isOpen) {
      // load users
      fetchUsers().then((res) => {
        const users = res.data?.data || []; 
        setUsers(users);
      });

      // load roles
      fetchRoles().then((res) => {
        const roles = res.data?.data || res.data || []; 
        setRoles(roles);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEdit = (user) => {
    setEditingUserId(user.id);
    setForm({
      username: user.username,
      email: user.email,
      roles: user.roles?.map((r) => r.id) || [],
    });
  };

  const handleSave = async (id) => {
    try {
      // update user basic info
      await updateUser(id, {
        username: form.username,
        email: form.email,
      });

      // reassign roles
      await assignRoles(id, form.roles);

      Swal.fire("Updated!", "User updated successfully", "success");
      setEditingUserId(null);

      // refresh list
      fetchUsers().then((res) => {
        const users = res.data?.data || [];
        setUsers(users);
      });

    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Update failed", "error");
    }
  };

  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will delete the user permanently.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await deleteUser(id);
          setUsers(users.filter((u) => u.id !== id));
          Swal.fire("Deleted!", "User has been deleted.", "success");
        } catch (err) {
          Swal.fire("Error", "Failed to delete user", "error");
        }
      }
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
        <h2 className="text-xl font-bold mb-4">Modify Users</h2>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {users.map((user) => (
            <div key={user.id} className="flex justify-between items-center border-b pb-2">
              {editingUserId === user.id ? (
                <div className="flex-1 space-y-2">
                  <input
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="border p-2 rounded w-full"
                  />
                  <input
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="border p-2 rounded w-full"
                  />
                  <Select
                    isMulti
                    isSearchable
                    options={roles.map((r) => ({ value: r.id, label: r.name }))}
                    value={roles
                      .filter((r) => form.roles.includes(r.id))
                      .map((r) => ({ value: r.id, label: r.name }))}
                    onChange={(selected) =>
                      setForm({ ...form, roles: selected.map((s) => s.value) })
                    }
                  />
                </div>
              ) : (
                <div>
                  <p className="font-medium">{user.username}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              )}

              <div className="flex gap-2 ml-4">
                {editingUserId === user.id ? (
                  <button
                    onClick={() => handleSave(user.id)}
                    className="px-3 py-1 bg-green-500 text-white rounded"
                  >
                    Save
                  </button>
                ) : (
                  <button
                    onClick={() => handleEdit(user)}
                    className="px-3 py-1 bg-yellow-500 text-white rounded"
                  >
                    Edit
                  </button>
                )}
                <button
                  onClick={() => handleDelete(user.id)}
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
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
