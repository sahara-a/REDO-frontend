import React, { useEffect, useState } from "react";
import { fetchAllProjects } from "../services/projectsApi";

export default function ProjectManagementList() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedClient, setExpandedClient] = useState(null);
  const [expandedProject, setExpandedProject] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ current_page: 1, last_page: 1 });

  useEffect(() => {
    fetchClients(1);
  }, []);

  // ✅ Fetch clients with pagination
  const fetchClients = async (pageNumber = 1) => {
    try {
      setLoading(true);
      const res = await fetchAllProjects(pageNumber);
      const data = res.data || {};

      setClients(data.data || []); // handle paginated data array
      setPagination({
        current_page: data.current_page || 1,
        last_page: data.last_page || 1,
      });
      setPage(data.current_page || 1);
    } catch (err) {
      console.error("Failed to load clients", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleClient = (clientId) => {
    setExpandedClient(expandedClient === clientId ? null : clientId);
  };

  const toggleProject = (projectId) => {
    setExpandedProject(expandedProject === projectId ? null : projectId);
  };

  if (loading)
    return <p className="text-gray-600 text-center mt-6">Loading project data...</p>;

  if (clients.length === 0)
    return <p className="text-gray-500 text-center mt-6">No clients or projects available.</p>;

  return (
    <div className="space-y-6">
      {clients.map((client) => (
        <div key={client.id} className="border rounded-lg bg-white shadow-sm">
          {/* CLIENT HEADER */}
          <div
            className="p-4 bg-gray-100 cursor-pointer flex justify-between items-center hover:bg-gray-200"
            onClick={() => toggleClient(client.id)}
          >
            <h2 className="font-bold text-lg text-gray-800">
              {client.client_name}
            </h2>
            <span className="text-gray-600">
              {expandedClient === client.id ? "▲" : "▼"}
            </span>
          </div>

          {/* CLIENT PROJECTS */}
          {expandedClient === client.id && (
            <div className="p-4 space-y-4">
              {client.projects.length === 0 ? (
                <p className="text-gray-500 text-sm">No projects found.</p>
              ) : (
                client.projects.map((project) => (
                  <div key={project.id} className="border rounded-md overflow-hidden">
                    {/* PROJECT HEADER */}
                    <div
                      className="p-3 bg-gray-50 flex justify-between items-center cursor-pointer hover:bg-gray-100"
                      onClick={() => toggleProject(project.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-700">
                          {project.product_name}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            project.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : project.status === "pending"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-gray-200 text-gray-700"
                          }`}
                        >
                          {project.status.toUpperCase()}
                        </span>
                      </div>
                      <span className="text-gray-600 text-sm">
                        {expandedProject === project.id ? "▲" : "▼"}
                      </span>
                    </div>

                    {/* PROJECT QUOTATIONS */}
                    {expandedProject === project.id && (
                      <div className="p-4 bg-white text-sm space-y-3">
                        {project.quotations.length === 0 ? (
                          <p className="text-gray-500">No quotations yet.</p>
                        ) : (
                          <ul className="space-y-3">
                            {project.quotations.map((q) => {
                              const approvedBy = q.approvers
                                ?.filter((a) => a.status === "approved")
                                .map((a) => a.user?.username)
                                .join(", ");

                              return (
                                <li
                                  key={q.id}
                                  className="border rounded-md p-3 hover:shadow-sm transition"
                                >
                                  <div className="flex justify-between items-start flex-wrap">
                                    <div>
                                      <a
                                        href={`http://127.0.0.1:8000/storage/${q.file_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 font-medium hover:underline"
                                      >
                                        {q.file_name}
                                      </a>
                                      <span
                                        className={`ml-2 text-xs font-semibold ${
                                          q.status === "approved"
                                            ? "text-green-600"
                                            : q.status === "pending"
                                            ? "text-yellow-600"
                                            : "text-gray-500"
                                        }`}
                                      >
                                        ({q.status})
                                      </span>

                                      <p className="text-gray-500 text-xs mt-1">
                                        Uploaded by{" "}
                                        <b>{q.uploaded_by || "N/A"}</b> on{" "}
                                        {new Date(q.created_at).toLocaleString()}
                                      </p>

                                      {approvedBy && (
                                        <p className="text-gray-600 text-xs">
                                          Approved by <b>{approvedBy}</b>
                                        </p>
                                      )}
                                    </div>

                                    <button
                                      onClick={() =>
                                        (window.location.href = `/projects/quotation/${q.id}`)
                                      }
                                      className="bg-blue-500 text-white px-3 py-1 rounded text-xs hover:bg-blue-600 mt-2 sm:mt-0"
                                    >
                                      View Details
                                    </button>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      ))}

      {/* PAGINATION CONTROLS */}
{/* Pagination Controls */}
<div className="flex justify-center items-center gap-4 mt-6">
  {/* Previous Button */}
  <button
    disabled={page <= 1}
    onClick={() => fetchClients(page - 1)}
    className={`px-4 py-1.5 rounded-md text-sm transition ${
      page <= 1
        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
        : "bg-blue-500 text-white hover:bg-blue-600"
    }`}
  >
    ← Previous
  </button>

  {/* Page Info + Jump Input */}
  <div className="flex items-center gap-2 text-sm text-gray-700">
    Page
    <input
      type="number"
      value={page}
      onChange={(e) => {
        const newPage = Number(e.target.value);
        if (newPage >= 1 && newPage <= pagination.last_page) {
          setPage(newPage);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") fetchClients(page);
      }}
      className="w-12 text-center border border-gray-300 rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
      min="1"
      max={pagination.last_page}
    />
    of <span className="font-medium">{pagination.last_page}</span>
  </div>

  {/* Next Button */}
  <button
    disabled={page >= pagination.last_page}
    onClick={() => fetchClients(page + 1)}
    className={`px-4 py-1.5 rounded-md text-sm transition ${
      page >= pagination.last_page
        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
        : "bg-blue-500 text-white hover:bg-blue-600"
    }`}
  >
    Next →
  </button>
</div>

    </div>
  );
}
