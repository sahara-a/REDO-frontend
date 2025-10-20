import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchQuotationById } from "../services/projectsApi";
import FinanceManagement from "../components/FinanceManagement";
import ProgressManagement from "../components/ProgressManagement";

export default function QuotationDetailPage() {
  const { id } = useParams(); // quotation ID
  const [quotation, setQuotation] = useState(null);
  const [activeTab, setActiveTab] = useState("finance");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotation();
  }, [id]);

  const loadQuotation = async () => {
    try {
      const res = await fetchQuotationById(id);
      setQuotation(res.data);
    } catch (err) {
      console.error("Failed to load quotation details", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 text-gray-600 text-center">
        Loading quotation details...
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="p-6 text-red-600 text-center">
        Quotation not found or inaccessible.
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">
          Quotation: {quotation.file_name}
        </h1>
        <p className="text-gray-600 text-sm">
          Project:{" "}
          <b>{quotation.project?.product_name || "N/A"}</b> | Client:{" "}
          <b>{quotation.project?.client?.client_name || "N/A"}</b>
        </p>
        <p className="text-gray-500 text-xs">
          Uploaded by: {quotation.uploaded_by?.username || "N/A"} |{" "}
          {new Date(quotation.created_at).toLocaleString()}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b mb-4">
        {[
          { id: "finance", label: "Finance Management" },
          { id: "procurement", label: "Procurement Management" },
          { id: "stock", label: "Stock Management" },
          { id: "progress", label: "Progress Management" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm md:text-base font-medium ${
              activeTab === tab.id
                ? "border-b-2 border-orange-500 text-orange-600"
                : "text-gray-700 hover:text-orange-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow p-4 min-h-[300px]">
        {activeTab === "finance" && (
          <FinanceTab quotation={quotation} />
        )}
        {activeTab === "procurement" && (
          <ProcurementTab quotation={quotation} />
        )}
        {activeTab === "stock" && (
          <StockTab quotation={quotation} />
        )}
        {activeTab === "progress" && (
          <ProgressTab quotation={quotation} />
        )}
      </div>
    </div>
  );
}

/* --- TAB COMPONENTS --- */

function FinanceTab({ quotation }) {
  return (
    <div>
      <FinanceManagement quotationId={quotation.id} />
    </div>
  );
}


function ProcurementTab({ quotation }) {
  return (
    <div>
      <h2 className="font-semibold text-lg mb-2">Procurement Overview</h2>
      <p className="text-gray-600 text-sm">
        Manage purchase orders, vendor details, and delivery tracking here.
      </p>
      <div className="mt-4 border rounded p-3 bg-gray-50 text-sm text-gray-700">
        <p>🛒 Procurement module coming soon.</p>
      </div>
    </div>
  );
}

function StockTab({ quotation }) {
  return (
    <div>
      <h2 className="font-semibold text-lg mb-2">Stock Overview</h2>
      <p className="text-gray-600 text-sm">
        Manage inventory allocations and material dispatches here.
      </p>
      <div className="mt-4 border rounded p-3 bg-gray-50 text-sm text-gray-700">
        <p>📦 Stock management module coming soon.</p>
      </div>
    </div>
  );
}

function ProgressTab({ quotation }) {
  return (
    <div>
      <ProgressManagement quotationId={quotation.id} />
    </div>
  );
}
