import api from "../../../utils/api";

export const fetchUsers = () => api.get("/users");
export const createUser = (data) => api.post("/users", data);
export const assignRoles = (userId, roles) =>
  api.post(`/users/${userId}/roles`, { roles });
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);


// Create a new role
export const createRole = (data) => api.post("/roles", data);
// Get all roles
export const fetchRoles = async () => {
  const res = await api.get("/roles");
  return res.data;
};
// Update a role
export const updateRole = async (id, data) => {
  const res = await api.put(`/roles/${id}`, data);
  return res.data;
};

// Delete a role
export const deleteRole = async (id) => {
  const res = await api.delete(`/roles/${id}`);
  return res.data;
};

export const fetchRole = (id) => api.get(`/roles/${id}`);


export const createPermission = (data) => api.post("/permissions", data);
export const fetchPermissions = () => api.get("/permissions");
// Assign permissions to a role
export const assignPermissions = (roleId, permissions) =>
  api.post(`/roles/${roleId}/permissions`, { permissions });

export const fetchCurrentUser = () => api.get("/user");

