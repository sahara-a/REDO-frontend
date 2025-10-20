import api from "../../../utils/api";

// 🧾 Clients
export const fetchClients = () => api.get("/clients");
export const createClient = (data) => api.post("/clients", data);

// 🧱 Projects (Products per client)
export const fetchClientProjects = (clientId) => api.get(`/clients/${clientId}/projects`);
export const createClientProject = (data) => api.post("/client-projects", data);

// 📄 Quotations
export const fetchQuotations = () => api.get("/quotations");
export const fetchQuotation = (id) => api.get(`/quotations/${id}`);
export const createQuotation = (formData) =>
  api.post("/quotations", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateQuotationStatus = (id, data) =>
  api.post(`/quotations/${id}/action`, data);

export const deleteQuotation = (id) => api.delete(`/quotations/${id}`);
export const fetchQuotationUsers = () => api.get("/quotation/users");
// ✅ Fetch all pending quotations for approver
export const fetchPendingQuotations = () => api.get("/quotations/pending");
export const fetchApprovedQuotations = () => api.get("/quotations/approved");
export const fetchDeclinedQuotations = () => api.get("/quotations/declined");

