import React from "react";

export default function Card({ title, description, actions }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <p className="text-sm text-gray-600 mb-4">{description}</p>

      <div className="space-y-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="block w-full text-left px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
