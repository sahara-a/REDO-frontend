import React, { useEffect, useState } from "react";
import {
  getFinanceSummary,
  getFinanceList,
  updateExpectedBudget,
  createFinanceIncident,
} from "../services/financeApi";

export default function FinanceManagement({ quotationId }) {
  const [summary, setSummary] = useState({
    expected_budget: 0,
    total_in: 0,
    total_out: 0,
    balance: 0,
  });
  const [editingBudget, setEditingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState("");
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, last_page: 1 });
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadFinanceData(page);
  }, [page]);

  const loadFinanceData = async (page = 1) => {
    try {
      setLoading(true);
      const [summaryRes, listRes] = await Promise.all([
        getFinanceSummary(quotationId),
        getFinanceList(quotationId, page),
      ]);

      const data = summaryRes.data || {};
      setSummary({
        expected_budget: parseFloat(data.expected_budget || 0),
        total_in: parseFloat(data.total_in || 0),
        total_out: parseFloat(data.total_out || 0),
        balance:
            (parseFloat(data.total_in || 0) - parseFloat(data.total_out || 0)) || 0,
      });

      setIncidents(listRes.data.data || []);
      setPagination({
        page: listRes.data.current_page,
        last_page: listRes.data.last_page,
      });
    } catch (error) {
      console.error("Finance load error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBudgetSave = async () => {
    if (!newBudget || isNaN(newBudget)) {
      alert("Please enter a valid numeric budget amount.");
      return;
    }

    try {
      await updateExpectedBudget(quotationId, { expected_budget: newBudget });
      setEditingBudget(false);
      await loadFinanceData(page);
      alert("Expected budget updated successfully!");
    } catch (e) {
      console.error("Failed to update budget", e);
      alert("Error updating budget.");
    }
  };

  const handleAddIncident = async (formData) => {
    try {
      await createFinanceIncident(quotationId, formData);
      setShowModal(false);
      await loadFinanceData(page);
      alert("Finance incident added successfully!");
    } catch (e) {
      console.error("Failed to add finance incident", e);
      alert("Error adding incident. Check form data.");
    }
  };

  if (loading) return <p className="text-gray-600">Loading finance data...</p>;

  return (
    <div className="space-y-6">
      {/* 💰 Editable Expected Budget Section */}
      <div className="bg-white p-4 rounded shadow-sm border">
        <div className="flex justify-between items-center">
          <h3 className="font-semibold text-gray-800 text-lg">
            Total Expected Budget
          </h3>
          {!editingBudget ? (
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-blue-700">
                AED {summary.expected_budget.toLocaleString()}
              </span>
              <button
                onClick={() => {
                  setEditingBudget(true);
                  setNewBudget(summary.expected_budget);
                }}
                className="text-sm text-blue-600 hover:underline"
              >
                Edit
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="border rounded p-1 w-28 text-right"
              />
              <button
                onClick={handleBudgetSave}
                className="bg-blue-600 text-white px-2 py-1 rounded text-xs hover:bg-blue-700"
              >
                Save
              </button>
              <button
                onClick={() => setEditingBudget(false)}
                className="text-xs text-gray-600 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 text-sm">
          <SummaryItem label="Total In" value={`AED ${summary.total_in}`} />
          <SummaryItem label="Total Out" value={`AED ${summary.total_out}`} />
          <SummaryItem
            label="Remaining Balance"
            value={`AED ${summary.balance}`}
          />
        </div>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-gray-700">Finance Incidents</h3>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
        >
          + Add Invoice Incident
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded-md shadow-sm border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Invoice No</th>
              <th className="px-4 py-2 text-left">Purpose</th>
              <th className="px-4 py-2 text-left">Type</th>
              <th className="px-4 py-2 text-left">Amount</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Received At</th>
              <th className="px-4 py-2 text-left">Created By</th>
            </tr>
          </thead>
          <tbody>
            {incidents.length > 0 ? (
              incidents.map((item) => (
                <tr key={item.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{item.invoice_number}</td>
                  <td className="px-4 py-2">{item.purpose}</td>
                  <td className="px-4 py-2 capitalize">{item.type}</td>
                  <td className="px-4 py-2">AED {item.amount}</td>
                  <td className="px-4 py-2 capitalize">{item.status}</td>
                  <td className="px-4 py-2">{item.received_at || "—"}</td>
                  <td className="px-4 py-2">{item.creator?.username || "—"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-4 text-gray-500">
                  No finance incidents found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center gap-4 mt-4">
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className={`px-3 py-1 rounded ${
            page <= 1
              ? "bg-gray-300 text-gray-600"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          ← Prev
        </button>

        <div className="flex items-center gap-2 text-sm">
          Page{" "}
          <input
            type="number"
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
            onKeyDown={(e) => e.key === "Enter" && loadFinanceData(page)}
            min="1"
            max={pagination.last_page}
            className="w-12 border border-gray-300 rounded text-center text-sm"
          />{" "}
          of {pagination.last_page}
        </div>

        <button
          disabled={page >= pagination.last_page}
          onClick={() => setPage(page + 1)}
          className={`px-3 py-1 rounded ${
            page >= pagination.last_page
              ? "bg-gray-300 text-gray-600"
              : "bg-blue-500 text-white hover:bg-blue-600"
          }`}
        >
          Next →
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <AddFinanceModal
          onClose={() => setShowModal(false)}
          onSubmit={handleAddIncident}
        />
      )}
    </div>
  );
}

const SummaryItem = ({ label, value }) => (
  <div className="bg-gray-50 p-3 rounded border text-center">
    <p className="text-gray-500 text-xs">{label}</p>
    <p className="text-gray-800 font-semibold mt-1">{value}</p>
  </div>
);

function AddFinanceModal({ onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    invoice_number: "",
    purpose: "",
    type: "in",
    amount: "",
    status: "pending",
    received_at: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = () => {
    if (!formData.invoice_number || !formData.amount) {
      alert("Please fill invoice number and amount.");
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-md shadow-lg w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4">Add Invoice Incident</h2>

        <div className="space-y-3 text-sm">
          <input
            name="invoice_number"
            placeholder="Invoice Number"
            className="w-full border p-2 rounded"
            value={formData.invoice_number}
            onChange={handleChange}
          />
          <textarea
            name="purpose"
            placeholder="Purpose"
            className="w-full border p-2 rounded"
            value={formData.purpose}
            onChange={handleChange}
          />
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="in">Incoming</option>
            <option value="out">Outgoing</option>
          </select>
          <input
            type="number"
            name="amount"
            placeholder="Amount"
            className="w-full border p-2 rounded"
            value={formData.amount}
            onChange={handleChange}
          />
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
          </select>
          <input
            type="datetime-local"
            name="received_at"
            value={formData.received_at}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-3 py-1 border rounded text-gray-600 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
