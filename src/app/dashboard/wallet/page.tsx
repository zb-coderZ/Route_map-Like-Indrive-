"use client";

import React, { useState } from "react";
// import { useRouter } from "next/navigation";
import { Edit2, X, Save } from "lucide-react";
import {
  useGetWalletUsersQuery,
  useUpdateWalletAmountMutation,
} from "@/services/apiSlice";
import { ConfirmationDialog } from "@/components/ui";

interface Route {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  amount: string;
  role: string;
}

export default function WalletPage() {
  const { data } = useGetWalletUsersQuery(undefined);

  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [all, setAll] = useState("All");
  const [updateWalletAmount] = useUpdateWalletAmountMutation();
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Route | null>(null);

  const [walletForm, setWalletForm] = useState({
    amount: "",
    description: "",
  });

  console.log("routes", data);

  const handleEdit = (user: Route) => {
    setSelectedUser(user);
    setWalletModalOpen(true);
  };

  const filteredUsers = data?.users?.filter((user: Route) => {
    if (all === "Drivers") return user.role?.toLowerCase() === "driver";
    if (all === "Customers") return user.role?.toLowerCase() === "user";
    return true;
  });

  const handleCloseError = () => {
    setErrorDialogOpen(false);
    setErrorMessage("");
  };

  const handleWalletSubmit = async () => {
    try {
      await updateWalletAmount({
        id: selectedUser?.id,
        data: {
          amount: Number(walletForm.amount),
          description: walletForm.description,
        },
      }).unwrap();
      console.log("updated", data);
      setWalletModalOpen(false);
      setWalletForm({ amount: "", description: "" });
    } catch (error) {
      console.error("Wallet update failed:", error);
    }
  };

  return (
    <div className="min-h-screen text-white">
      {/* Header */}
      <header className="border-b border-[#2d3748] sticky top-0 z-10 bg-[#1a1f2e] rounded-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Wallet Management</h1>
            </div>
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={() => setAll("All")}
                className={`flex items-center px-4 py-2 rounded-xl transition-colors ${
                  all === "All"
                    ? "bg-[#9ca3af]"
                    : "bg-purple-500 hover:bg-purple-60"
                }`}
              >
                All
              </button>
              <button
                onClick={() => setAll("Customers")}
                className={`flex items-center px-4 py-2 rounded-xl transition-colors ${
                  all === "Customers"
                    ? "bg-[#9ca3af]"
                    : "bg-purple-500 hover:bg-purple-60"
                }`}
              >
                Customers
              </button>
              <button
                onClick={() => setAll("Drivers")}
                className={`flex items-center px-4 py-2 rounded-xl transition-colors ${
                  all === "Drivers"
                    ? "bg-[#9ca3af]"
                    : "bg-purple-500 hover:bg-purple-60"
                }`}
              >
                Drivers
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Customers Table */}
        <div className=" rounded-2xl border border-[#2d3748] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1f2e] border-b border-[#2d3748]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Wallet
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d3748]">
                {filteredUsers?.map((user: Route) => (
                  <tr
                    key={user.id}
                    className="hover:bg-[#1a1f2e]/50 transition-colors"
                  >
                    <td className="px-6 py-4 font-semibold">
                      {user.firstName || user.lastName
                        ? `${user.firstName ?? ""} ${user.lastName ?? ""}`
                        : "Unknown"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.phone}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.role}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.amount}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="p-2 hover:bg-purple-500/10 text-purple-500 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {/* <button
                          onClick={() => handleDelete(user.id)}
                          className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal */}
      {walletModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e2738] rounded-2xl border border-[#2d3748] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#1e2738] border-b border-[#2d3748] px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit Route</h2>
              <button
                onClick={() => setWalletModalOpen(false)}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">Amount</label>
                <input
                  type="number"
                  value={walletForm.amount}
                  onChange={(e) =>
                    setWalletForm({ ...walletForm, amount: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter amount"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={walletForm.description}
                  onChange={(e) =>
                    setWalletForm({
                      ...walletForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter description"
                />
              </div>
            </div>

            <div className="sticky bottom-0 bg-[#1e2738] border-t border-[#2d3748] px-6 py-4 flex items-center justify-end gap-3">
              <button
                onClick={() => setWalletModalOpen(false)}
                className="px-6 py-2.5 rounded-xl border border-[#2d3748] hover:bg-[#2d3748] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleWalletSubmit}
                className="flex items-center gap-2 px-6 py-2.5 bg-purple-500 hover:bg-purple-600 rounded-xl transition-colors"
              >
                <Save className="w-4 h-4" />
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {/* <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Route"
        message="Are you sure you want to delete this route? This action cannot be undone."
        confirmText="Delete Route"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      /> */}

      {/* Error Dialog */}
      <ConfirmationDialog
        isOpen={errorDialogOpen}
        onClose={handleCloseError}
        onConfirm={handleCloseError}
        title="Error"
        message={errorMessage}
        confirmText="OK"
        cancelText="Cancel"
        variant="danger"
        isLoading={false}
      />
    </div>
  );
}
