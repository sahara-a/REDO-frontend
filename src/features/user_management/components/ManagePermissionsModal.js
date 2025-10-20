import { useState } from "react";

export default function ManagePermissionsModal({ isOpen, onClose }) {
  const [permissions, setPermissions] = useState([]);

  if (!isOpen) return null;

  const togglePermission = (perm) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Updated Permissions:", permissions);
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Manage Permissions</h2>
        <form onSubmit={handleSubmit}>
          {["View Dashboard", "Manage Users", "Manage Roles", "Quotation Access"].map((perm) => (
            <label key={perm} className="flex items-center mb-2">
              <input
                type="checkbox"
                checked={permissions.includes(perm)}
                onChange={() => togglePermission(perm)}
                className="mr-2"
              />
              {perm}
            </label>
          ))}
          <div className="flex justify-end gap-3 mt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-500 text-white rounded">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
