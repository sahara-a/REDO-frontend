import { useState } from "react";

import NewQuotations from "../features/quotations/components/NewQuotations";
import PendingQuotations from "../features/quotations/components/PendingQuotations";
import ApprovedQuotations from "../features/quotations/components/ApprovedQuotations";
import DeclinedQuotations from "../features/quotations/components/DeclinedQuotations";

export default function QuotationPage() {
  const [activeTab, setActiveTab] = useState("new");

  const tabs = [
    { id: "new", label: "New Signed Quotations" },
    { id: "pending", label: "Pending Approval" },
    { id: "approved", label: "Approved Quotations" },
    { id: "declined", label: "Declined Quotations" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "new":
        return <NewQuotations />;
      case "pending":
        return <PendingQuotations />;
      case "approved":
        return <ApprovedQuotations />;
      case "declined":
        return <DeclinedQuotations />;
      default:
        return null;
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Quotations</h1>

      {/* ✅ Responsive Tabs Section */}
      <div className="overflow-x-auto -mx-4 sm:mx-0">
        <div className="flex gap-3 sm:gap-6 border-b mb-4 pb-2 px-4 sm:px-0 min-w-max">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-2 text-sm sm:text-base whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? "border-b-2 border-orange-500 text-orange-600 font-semibold"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ✅ Content Section */}
      <div className="bg-white rounded-lg shadow p-3 sm:p-4">
        {renderContent()}
      </div>
    </div>
  );
}
