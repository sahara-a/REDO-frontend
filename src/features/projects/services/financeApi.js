import api from "../../../utils/api";

export const getFinanceSummary = async (quotationId) => {
  return await api.get(`/quotations/${quotationId}/finance/summary`);
};

export const getFinanceList = async (quotationId, page = 1) => {
  return await api.get(`/quotations/${quotationId}/finance?page=${page}`);
};

export const updateExpectedBudget = async (quotationId, data) => {
  return await api.post(`/quotations/${quotationId}/finance/summary`, data);
};


export const createFinanceIncident = async (quotationId, data) => {
  return await api.post(`/quotations/${quotationId}/finance`, data);
};

