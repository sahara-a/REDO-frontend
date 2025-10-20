import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  fetchPendingQuotations,
  updateQuotationStatus,
} from "../services/quotationApi";

export default function PendingQuotations() {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch all pending quotations
  const loadPendingQuotations = async () => {
    try {
      setLoading(true);
      const res = await fetchPendingQuotations();
      setQuotations(res.data || []);
    } catch (err) {
      console.error("Failed to load pending quotations", err);
      Swal.fire("Error", "Failed to load pending quotations.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingQuotations();
  }, []);

  // ✅ Approve / Reject Action Handler
  const handleAction = async (id, action) => {
    const { value: remarks } = await Swal.fire({
      title: `Are you sure you want to ${action} this quotation?`,
      input: "textarea",
      inputPlaceholder: "Add remarks (optional)",
      showCancelButton: true,
      confirmButtonText: `Yes, ${action}`,
      confirmButtonColor: action === "approve" ? "#16a34a" : "#dc2626",
    });

    if (remarks !== undefined) {
      try {
        await updateQuotationStatus(id, { action, remarks });
        Swal.fire("Success", `Quotation ${action}d successfully!`, "success");
        loadPendingQuotations();
      } catch (err) {
        console.error("Error updating quotation", err);
        Swal.fire("Error", "Failed to update quotation.", "error");
      }
    }
  };

  if (loading)
    return <p className="text-gray-600 p-6 text-center">Loading quotations...</p>;

  return (
    <div className="p-4 sm:p-6">
      <h2 className="text-xl font-bold mb-4 text-gray-800">
        Pending Quotations
      </h2>

      {/* ✅ If no quotations */}
      {quotations.length === 0 ? (
        <p className="text-gray-500 text-center">
          No pending quotations available.
        </p>
      ) : (
        <div className="overflow-x-auto">
          {/* ✅ Desktop Table */}
          <table className="hidden md:table min-w-full border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left font-semibold">Client</th>
                <th className="px-4 py-2 text-left font-semibold">Product</th>
                <th className="px-4 py-2 text-left font-semibold">File</th>
                <th className="px-4 py-2 text-left font-semibold">Created By</th>
                <th className="px-4 py-2 text-left font-semibold">Created At</th>
                <th className="px-4 py-2 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody>
              {quotations.map((q) => (
                <React.Fragment key={q.id}>
                  {/* Main row */}
                  <tr className="border-b hover:bg-gray-50">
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
                    <td className="p-3">
                      {new Date(q.created_at).toLocaleString()}
                    </td>

                    {/* ✅ Only approvers can see buttons */}
                    <td className="p-3 text-center">
                      {q.can_act ? (
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleAction(q.id, "approve")}
                            className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleAction(q.id, "reject")}
                            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic text-sm">
                          No action allowed
                        </span>
                      )}
                    </td>
                  </tr>

                  {/* Approvers & Notifiers Row */}
                  <tr className="bg-gray-50">
                    <td colSpan="6" className="text-xs text-gray-600 pl-6 py-2">
                      <b>Approvers:</b>{" "}
                      {q.approvers?.length
                        ? q.approvers.map((a) => a.user.username).join(", ")
                        : "None"}
                      <br />
                      <b>Notifiers:</b>{" "}
                      {q.notifiers?.length
                        ? q.notifiers.map((n) => n.user.username).join(", ")
                        : "None"}
                    </td>
                  </tr>
                </React.Fragment>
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
                <p>
                  <b>Client:</b> {q.project?.client?.client_name || "-"}
                </p>
                <p>
                  <b>Product:</b> {q.project?.product_name || "-"}
                </p>
                <p className="break-all">
                  <b>File:</b>{" "}
                  <a
                    href={`http://127.0.0.1:8000/storage/${q.file_path}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {q.file_name}
                  </a>
                </p>
                <p>
                  <b>Created By:</b> {q.uploaded_by?.username || "N/A"}
                </p>
                <p>
                  <b>Created At:</b> {new Date(q.created_at).toLocaleString()}
                </p>

                <div className="mt-2">
                  <b>Approvers:</b>{" "}
                  {q.approvers?.length
                    ? q.approvers.map((a) => a.user.username).join(", ")
                    : "None"}
                  <br />
                  <b>Notifiers:</b>{" "}
                  {q.notifiers?.length
                    ? q.notifiers.map((n) => n.user.username).join(", ")
                    : "None"}
                </div>

                {/* ✅ Only approvers can act */}
                {q.can_act ? (
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleAction(q.id, "approve")}
                      className="flex-1 bg-green-500 text-white py-1 rounded hover:bg-green-600"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction(q.id, "reject")}
                      className="flex-1 bg-red-500 text-white py-1 rounded hover:bg-red-600"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <p className="text-gray-400 italic mt-2 text-center">
                    No action allowed
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
