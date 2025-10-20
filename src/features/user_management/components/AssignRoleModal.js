import { useState } from "react";

export default function AssignRoleModal({ isOpen, onClose }) {
  const [userId, setUserId] = useState("");
  const [roleId, setRoleId] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Assign Role:", { userId, roleId });
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Assign Role to User</h2>
        <form onSubmit={handleSubmit}>
          <input placeholder="User ID" value={userId} onChange={(e) => setUserId(e.target.value)} className="border p-2 w-full mb-3 rounded" />
          <input placeholder="Role ID" value={roleId} onChange={(e) => setRoleId(e.target.value)} className="border p-2 w-full mb-3 rounded" />
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-green-500 text-white rounded">Assign</button>
          </div>
        </form>
      </div>
    </div>
  );
}
