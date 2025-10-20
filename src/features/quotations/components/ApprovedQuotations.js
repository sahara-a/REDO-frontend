import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { fetchApprovedQuotations } from "../services/quotationApi";

export default function ApprovedQuotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadApproved = async () => {
    try {
      setLoading(true);
      const res = await fetchApprovedQuotations();
      setQuotations(res.data || []);
    } catch (err) {
      console.error("Error loading approved quotations", err);
      Swal.fire("Error", "Failed to load approved quotations.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApproved();
  }, []);

  if (loading) return <p className="p-6 text-gray-600">Loading...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4 text-green-700">Approved Quotations</h2>

      {quotations.length === 0 ? (
        <p className="text-gray-500">No approved quotations found.</p>
      ) : (
        <div className="overflow-x-auto">
          {/* ✅ Desktop Table View */}
          <table className="min-w-full hidden md:table border border-gray-200 rounded">
            <thead className="bg-green-50">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">Client</th>
                <th className="px-4 py-2 text-left font-semibold">Product</th>
                <th className="px-4 py-2 text-left font-semibold">File</th>
                <th className="px-4 py-2 text-left font-semibold">Created By</th>
                <th className="px-4 py-2 text-left font-semibold">Created At</th>
                <th className="px-4 py-2 text-left font-semibold">Approved By</th>
                <th className="px-4 py-2 text-left font-semibold">Approved At</th>
              </tr>
            </thead>
            <tbody>
              {quotations.map((q) => (
                <tr key={q.id} className="border-b">
                  <td className="p-3">{q.project?.client?.client_name || "-"}</td>
                  <td className="p-3">{q.project?.product_name || "-"}</td>
                  <td className="p-3">
                    <a
                      href={`http://127.0.0.1:8000/storage/${q.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline break-all"
                    >
                      {q.file_name}
                    </a>
                  </td>
                  <td className="p-3">{q.uploaded_by?.username || "N/A"}</td>
                  <td className="p-3">{new Date(q.created_at).toLocaleString()}</td>
                  <td className="p-3">
                    {q.approvers?.map((a) => a.user.username).join(", ") || "N/A"}
                  </td>
                  <td className="p-3 text-green-600 font-medium">
                    {q.approved_at
                      ? new Date(q.approved_at).toLocaleString()
                      : new Date(q.updated_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* ✅ Mobile Card View */}
          <div className="md:hidden space-y-4">
            {quotations.map((q) => (
              <div
                key={q.id}
                className="border rounded-lg p-4 bg-white shadow-sm text-sm"
              >
                <p><b>Client:</b> {q.project?.client?.client_name || "-"}</p>
                <p><b>Product:</b> {q.project?.product_name || "-"}</p>
                <p>
                  <b>File:</b>{" "}
                  <a
                    href={`http://127.0.0.1:8000/storage/${q.file_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {q.file_name}
                  </a>
                </p>
                <p><b>Created By:</b> {q.uploaded_by?.username || "N/A"}</p>
                <p><b>Created At:</b> {new Date(q.created_at).toLocaleString()}</p>
                <p><b>Approved By:</b> {q.approvers?.map((a) => a.user.username).join(", ") || "N/A"}</p>
                <p><b>Approved At:</b> {q.approved_at
                  ? new Date(q.approved_at).toLocaleString()
                  : new Date(q.updated_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
