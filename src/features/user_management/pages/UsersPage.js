import { useState, useEffect } from "react";
import AddUserModal from "../components/AddUserModal";
import ModifyUserModal from "../components/ModifyUserModal";
import AddRoleModal from "../components/AddRoleModal";
import ModifyRoleModal from "../components/ModifyRoleModal";
import AddPermissionModal from "../components/AddPermissionModal";
import SetPermissionsModal from "../components/SetPermissionsModal";
import { useAuth } from "../../../context/AuthContext";

export default function UsersPage() {
  const [showAddUser, setShowAddUser] = useState(false);
  const [showModifyUser, setShowModifyUser] = useState(false);
  const [showAddRole, setShowAddRole] = useState(false);
  const [showModifyRole, setShowModifyRole] = useState(false);
  const { user, permissions } = useAuth();


  // permissions states
  const [showAddPermission, setShowAddPermission] = useState(false);
  const [showSetPermissions, setShowSetPermissions] = useState(false);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">User Management</h1>
      <p className="text-gray-600 mb-8">Manage system users, roles and permissions here.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Users */}
        <div className="bg-white shadow-md p-5 rounded-lg hover:shadow-lg transition">
          <h2 className="text-lg font-semibold mb-3">Manage Users</h2>
          <p className="text-sm text-gray-500 mb-4">Create or edit system users.</p>

          {permissions.includes("users.manage") ? (
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowAddUser(true)}
                className="bg-orange-100 text-orange-700 px-4 py-2 rounded"
              >
                + Add User
              </button>
              <button
                onClick={() => setShowModifyUser(true)}
                className="bg-blue-100 text-blue-700 px-4 py-2 rounded"
              >
                Modify User
              </button>
            </div>
          ) : (
            <p className="text-sm text-red-500 mt-2">
              You don’t have permission to manage users.
            </p>
          )}
        </div>


        {/* Roles */}
        <div className="bg-white shadow-md p-5 rounded-lg hover:shadow-lg transition">
          <h2 className="text-lg font-semibold mb-3">Manage Roles</h2>
          <p className="text-sm text-gray-500 mb-4">Define roles and assign permissions.</p>

          {permissions.includes("roles.manage") ? (
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setShowAddRole(true)}
              className="bg-orange-100 text-orange-700 px-4 py-2 rounded"
            >
              + Add Role
            </button>
            <button
              onClick={() => setShowModifyRole(true)}
              className="bg-blue-100 text-blue-700 px-4 py-2 rounded"
            >
              Modify Role
            </button>
          </div>
          ) : (
            <p className="text-sm text-red-500 mt-2">
              You don’t have permission to manage roles.
            </p>
          )}
        </div>

        {/* Permissions */}
        <div className="bg-white shadow-md p-5 rounded-lg hover:shadow-lg transition">
          <h2 className="text-lg font-semibold mb-3">Permissions</h2>
          <p className="text-sm text-gray-500 mb-4">
            Create permissions and assign them to roles.
          </p>
          {permissions.includes("permissions.manage") ? (
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setShowAddPermission(true)}
              className="bg-green-100 text-green-700 px-4 py-2 rounded"
            >
              + Add Permission
            </button>
            <button
              onClick={() => setShowSetPermissions(true)}
              className="bg-purple-100 text-purple-700 px-4 py-2 rounded"
            >
              Set Permissions to Roles
            </button>
          </div>
          ) : (
            <p className="text-sm text-red-500 mt-2">
              You don’t have permission to manage permissions.
            </p>
          )}
        </div>
      </div>

      {/* Modals */}
      <AddUserModal
        isOpen={showAddUser}
        onClose={() => setShowAddUser(false)}
      />
      <ModifyUserModal
        isOpen={showModifyUser}
        onClose={() => setShowModifyUser(false)}
      />
      <AddRoleModal
        isOpen={showAddRole}
        onClose={() => setShowAddRole(false)}
      />
      <ModifyRoleModal
        isOpen={showModifyRole}
        onClose={() => setShowModifyRole(false)}
      />
      <AddPermissionModal
        isOpen={showAddPermission}
        onClose={() => setShowAddPermission(false)}
      />
      <SetPermissionsModal
        isOpen={showSetPermissions}
        onClose={() => setShowSetPermissions(false)}
      />
    </div>
  );
}
