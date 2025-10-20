import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { createQuotation } from "../services/quotationApi";
import { fetchQuotationUsers } from "../services/quotationApi"


export default function NewQuotations() {
  const [isOpen, setIsOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [form, setForm] = useState({
    products: "",
    clientName: "",
    billingAddress: "",
    files: [],
  });
  const [approvers, setApprovers] = useState([]);
  const [notifiers, setNotifiers] = useState([]);
  const [selectedApprovers, setSelectedApprovers] = useState([]);
  const [selectedNotifiers, setSelectedNotifiers] = useState([]);

  useEffect(() => {
  async function loadUsers() {
    try {
      const res = await fetchQuotationUsers();
      setApprovers(res.data.approvers || []);
      setNotifiers(res.data.notifiers || []);
    } catch (err) {
      console.error("Failed to load approvers/notifiers:", err);
    }
  }
  loadUsers();
}, []);


  const toggleApprover = (id) => {
    setSelectedApprovers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleNotifier = (id) => {
    setSelectedNotifiers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
  setForm({
    products: "",
    clientName: "",
    billingAddress: "",
    files: [],
  });
  setUploadedFiles([]);
};


const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append("client_name", form.clientName);
  formData.append("billing_address", form.billingAddress);
  formData.append("product_name", form.products);
  uploadedFiles.forEach((file) => formData.append("files[]", file));
  formData.append("approvers", JSON.stringify(selectedApprovers));
  formData.append("notifiers", JSON.stringify(selectedNotifiers));


  try {
    await createQuotation(formData);
    Swal.fire("Success", "Quotation created successfully!", "success");
    resetForm();
    setIsOpen(false);
  } catch (err) {
    Swal.fire("Error", "Failed to save quotation", "error");
  }
};



  return (
    <div className="relative">
      {/* Button */}
      <div className="flex justify-end mb-4">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          + Add Quotation
        </button>
      </div>

      {/* Modal */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-lg">
            <h2 className="text-xl font-bold mb-4">New Quotation</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Product / Project Name</label>
                <input
                  type="text"
                  value={form.products}
                  onChange={(e) =>
                    setForm({ ...form, products: e.target.value })
                  }
                  className="border rounded w-full p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Client Name</label>
                <input
                  type="text"
                  value={form.clientName}
                  onChange={(e) =>
                    setForm({ ...form, clientName: e.target.value })
                  }
                  className="border rounded w-full p-2"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Billing Address
                </label>
                <textarea
                  value={form.billingAddress}
                  onChange={(e) =>
                    setForm({ ...form, billingAddress: e.target.value })
                  }
                  className="border rounded w-full p-2"
                  rows="3"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Upload Files</label>
                  {/* Upload Files */}
                  <div>

                    <input
                      type="file"
                      multiple
                      onChange={(e) => {
                        const newFiles = Array.from(e.target.files);
                        setUploadedFiles((prev) => [...prev, ...newFiles]);
                        e.target.value = ""; // ✅ clears native input so it doesn’t show file names
                      }}
                      className="block w-full text-sm text-gray-700 border border-gray-300 rounded p-2"
                    />

                    <div className="mt-2">
                      {uploadedFiles.length > 0 && (
                        <div className="border rounded p-2 bg-gray-50">
                          {uploadedFiles.map((file, idx) => (
                            <div
                              key={idx}
                              className="flex items-center justify-between border-b py-1 last:border-none"
                            >
                              <a
                                href={URL.createObjectURL(file)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline text-sm truncate"
                              >
                                {file.name}
                              </a>
                              <button
                                onClick={() => {
                                  const newList = uploadedFiles.filter((_, i) => i !== idx);
                                  setUploadedFiles(newList);
                                }}
                                className="text-red-500 hover:text-red-700 text-sm ml-2"
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>


                {/* Uploaded file list */}
                {form.files.length > 0 && (
                  <ul className="mt-3 space-y-2 max-h-40 overflow-y-auto border p-2 rounded bg-gray-50">
                    {form.files.map((file, index) => (
                      <li
                        key={index}
                        className="flex justify-between items-center text-sm bg-white border rounded p-2 shadow-sm hover:bg-gray-100"
                      >
                        {/* Clickable name */}
                        <a
                          href={URL.createObjectURL(file)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline truncate max-w-[80%]"
                        >
                          {file.name}
                        </a>

                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => {
                            const updatedFiles = form.files.filter((_, i) => i !== index);
                            setForm({ ...form, files: updatedFiles });
                          }}
                          className="text-red-500 hover:text-red-700 text-lg font-bold ml-2"
                          title="Remove file"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Approvers Section */}
              <div>
                <label className="block text-sm font-medium mb-2">Select Approvers</label>
                <div className="border rounded p-3 bg-gray-50 max-h-40 overflow-y-auto">
                  {approvers.map((user) => (
                    <label key={user.id} className="flex items-center mb-1">
                      <input
                        type="checkbox"
                        checked={selectedApprovers.includes(user.id)}
                        onChange={() => toggleApprover(user.id)}
                        className="mr-2"
                      />
                      <span>{user.username}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Notifiers Section */}
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Select Notifiers</label>
                <div className="border rounded p-3 bg-gray-50 max-h-40 overflow-y-auto">
                  {notifiers.map((user) => (
                    <label key={user.id} className="flex items-center mb-1">
                      <input
                        type="checkbox"
                        checked={selectedNotifiers.includes(user.id)}
                        onChange={() => toggleNotifier(user.id)}
                        className="mr-2"
                      />
                      <span>{user.username}</span>
                    </label>
                  ))}
                </div>
              </div>



              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsOpen(false);
                  }}
                  className="px-4 py-2 bg-gray-200 rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
