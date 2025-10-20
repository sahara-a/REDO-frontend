import { useState, useEffect } from "react";
import Select from "react-select";
import Swal from "sweetalert2";
import { fetchRoles, fetchPermissions, assignPermissions } from "../services/userManagementApi";

export default function SetPermissionsModal({ isOpen, onClose }) {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  // Load roles and all available permissions when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchPermissions().then((res) => {
        const perms = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setPermissions(perms);
      });

      fetchRoles().then((res) => {
        const roleList = Array.isArray(res.data) ? res.data : res.data?.data || [];
        setRoles(roleList);
      });
    }
  }, [isOpen]);

  // When a role is selected, also pre-fill its existing permissions
  useEffect(() => {
    if (selectedRole) {
      const role = roles.find((r) => r.id === selectedRole);
      if (role && role.permissions) {
        setSelectedPermissions(role.permissions.map((p) => p.id));
      } else {
        setSelectedPermissions([]);
      }
    }
  }, [selectedRole, roles]);

  if (!isOpen) return null;

  const handleSave = async () => {
    try {
      await assignPermissions(selectedRole, selectedPermissions);

      Swal.fire("Success", "Permissions assigned successfully", "success");
      onClose();
      setSelectedRole(null);
      setSelectedPermissions([]);
    } catch (err) {
      Swal.fire("Error", "Failed to assign permissions", "error");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg">
        <h2 className="text-xl font-bold mb-4">Set Permissions to Roles</h2>

        <div className="space-y-4">
          {/* Role Dropdown */}
          <Select
            options={roles.map((r) => ({ value: r.id, label: r.name }))}
            onChange={(opt) => setSelectedRole(opt.value)}
            value={
              selectedRole
                ? roles
                    .filter((r) => r.id === selectedRole)
                    .map((r) => ({ value: r.id, label: r.name }))[0]
                : null
            }
            placeholder="Select a role..."
          />

          {/* Permissions Multi-select */}
          <Select
            isMulti
            closeMenuOnSelect={false}
            isSearchable
            options={permissions.map((p) => ({
              value: p.id,
              label: `${p.module}.${p.action}`,
            }))}
            value={permissions
              .filter((p) => selectedPermissions.includes(p.id))
              .map((p) => ({
                value: p.id,
                label: `${p.module}.${p.action}`,
              }))}
            onChange={(selected) =>
              setSelectedPermissions(selected.map((s) => s.value))
            }
            placeholder="Select permissions..."
          />
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={() => {
              setSelectedRole(null);
              setSelectedPermissions([]);
              onClose();
            }}
            className="px-4 py-2 bg-gray-200 rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-orange-500 text-white rounded"
            disabled={!selectedRole || selectedPermissions.length === 0}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
