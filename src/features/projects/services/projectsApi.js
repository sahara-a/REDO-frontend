import api from "../../../utils/api";

// All Projects
// export const fetchAllProjects = () => api.get("/allprojects/overview");
export const fetchAllProjects = async (page = 1, perPage = 10) => {
  return await api.get(`/allprojects/overview?page=${page}&per_page=${perPage}`);
};
export const fetchQuotationById = (id) => api.get(`/quotation/${id}`);

