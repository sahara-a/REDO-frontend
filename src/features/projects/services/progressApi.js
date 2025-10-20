import api from "../../../utils/api";

// progressApi.js

// ✅ correct (NO extra /api here)
export const listScopes = (qid, { page = 1, perPage = 10, status, stats = true } = {}) =>
  api.get(`/quotations/${qid}/progress/scopes`, {
    params: {
      paginate: 1,
      page,
      per_page: perPage,
      ...(status ? { status } : {}),
      stats: stats ? 1 : 0
    }
  });

export const createScope = (qid, payload) =>
  api.post(`/quotations/${qid}/progress/scopes`, payload);

export const updateScope = (qid, scopeId, payload) =>
  api.put(`/quotations/${qid}/progress/scopes/${scopeId}`, payload);

export const deleteScope = (qid, scopeId) =>
  api.delete(`/quotations/${qid}/progress/scopes/${scopeId}`);

export const listTasks = (qid, scopeId) =>
  api.get(`/quotations/${qid}/progress/scopes/${scopeId}/tasks`);

export const createTask = (qid, scopeId, payload) =>
  api.post(`/quotations/${qid}/progress/scopes/${scopeId}/tasks`, payload);

export const updateTask = (qid, scopeId, taskId, payload) =>
  api.put(`/quotations/${qid}/progress/scopes/${scopeId}/tasks/${taskId}`, payload);

export const deleteTask = (qid, scopeId, taskId) =>
  api.delete(`/quotations/${qid}/progress/scopes/${scopeId}/tasks/${taskId}`);

export const updateTaskStatus = (qid, scopeId, taskId, payload) =>
  api.patch(`/quotations/${qid}/progress/scopes/${scopeId}/tasks/${taskId}/status`, payload);
