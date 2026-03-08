"use client";

import React, { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { Plus, Edit2, Trash2, X, Save } from "lucide-react";
import {
  useGetUsersQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useRegisterUserMutation,
} from "@/services/apiSlice";
import { ConfirmationDialog } from "@/components/ui";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  amount: number;
  status: "Active" | "Inactive";
  totalOrders: number;
}
interface ApiUser {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  driver_cnic?: string;
  amount: number;
}

export default function CustomersPage() {
  // const router = useRouter();
  const { data } = useGetUsersQuery(undefined);
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [registerUser] = useRegisterUserMutation();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState<Partial<Customer>>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    amount: 0,
    status: "Active",
    totalOrders: 0,
  });

  // ✅ Convert API data → UI data
  useEffect(() => {
    if (data?.users) {
      const mappedCustomers: Customer[] = data.users.map((u: ApiUser) => ({
        id: u.id,
        name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Unknown",
        email: u.driver_cnic || "N/A",
        phone: u.phone || "N/A",
        address: "-", // because API does not provide address
        city: "-", // because API does not provide city
        status: "Active",
        amount: u.amount,
        totalOrders: 0,
      }));
      setCustomers(mappedCustomers);
    }
  }, [data]);

  console.log("user", data);
  const handleAdd = () => {
    setEditingCustomer(null);
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      status: "Active",
      totalOrders: 0,
      amount: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData(customer);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setCustomerToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!customerToDelete) return;

    setIsDeleting(true);
    try {
      await deleteUser(customerToDelete).unwrap();
      setCustomers(customers.filter((c) => c.id !== customerToDelete));
      console.log("user deleted");
      setIsDeleteDialogOpen(false);
      setCustomerToDelete(null);
    } catch (error) {
      console.error("Delete failed:", error);
      const err = error as FetchBaseQueryError & {
        data?: { errors?: string[]; message?: string };
      };

      setErrorMessage(
        err.data?.errors?.[0] || err.data?.message || "Something went wrong."
      );
      setErrorDialogOpen(true);
      setIsDeleteDialogOpen(false);
      setCustomerToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setCustomerToDelete(null);
  };

  const handleCloseError = () => {
    setErrorDialogOpen(false);
    setErrorMessage("");
  };

  const handleSave = async () => {
    try {
      if (editingCustomer) {
        // UPDATE USER
        const [firstName = "", lastName = ""] = (formData.name || "").split(
          " "
        );
        await updateUser({
          id: editingCustomer.id,
          firstName,
          lastName,
          phone: formData.phone || "",
          driver_status: "enabled",
          // amount: Number(formData.amount),
        }).unwrap();
        console.log("user updated", formData);
      } else {
        await registerUser({
          phone: formData.phone,
          role: "user",
          // amount: Number(formData.amount),
        }).unwrap();
        console.log("user registered", formData);
      }

      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      const err = error as FetchBaseQueryError & {
        data?: { errors?: string[]; message?: string };
      };

      setErrorMessage(
        err.data?.errors?.[0] || err.data?.message || "Something went wrong."
      );
      setErrorDialogOpen(true);
    }
  };

  const handleChange = (field: keyof Customer, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen text-white">
      {/* Header */}
      <header className="border-b border-[#2d3748] sticky top-0 z-10 bg-[#1a1f2e] rounded-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* <button
                onClick={() => router.push("/dashboard")}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button> */}
              <div>
                <h1 className="text-2xl font-bold">Customers Management</h1>
                <p className="text-sm text-gray-400">
                  View and manage customer information
                </p>
              </div>
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2  bg-blue-500 hover:bg-blue-600 rounded-xl transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium">Add Customer</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Customers Table */}
        <div className="rounded-2xl border border-[#2d3748] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1f2e] border-b border-[#2d3748]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Wallet
                  </th>
                  {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    City
                  </th> */}
                  {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Status
                  </th> */}
                  {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Orders
                  </th> */}
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d3748]">
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-[#1a1f2e]/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold">{customer.name}</div>
                        <div className="text-sm text-gray-400">
                          {/* {customer.email} */}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {customer.phone}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {customer.amount}
                    </td>
                    {/* <td className="px-6 py-4 text-sm text-gray-300">
                      {customer.address}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {customer.city}
                    </td> */}
                    {/* <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          customer.status === "Active"
                            ? "bg-green-500/10 text-green-500 border border-green-500/20"
                            : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </td> */}
                    {/* <td className="px-6 py-4 text-sm font-semibold text-purple-400">
                      {customer.totalOrders}
                    </td> */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="p-2 hover:bg-purple-500/10 text-purple-500 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(customer.id)}
                          className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stats Summary */}
        {/* <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#1e2738] rounded-xl p-6 border border-[#2d3748]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Customers</p>
                <p className="text-3xl font-bold mt-1">{customers.length}</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-purple-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-[#1e2738] rounded-xl p-6 border border-[#2d3748]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Customers</p>
                <p className="text-3xl font-bold mt-1">
                  {customers.filter((c) => c.status === "Active").length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-[#1e2738] rounded-xl p-6 border border-[#2d3748]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Orders</p>
                <p className="text-3xl font-bold mt-1">
                  {customers.reduce((sum, c) => sum + c.totalOrders, 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-blue-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div> */}
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e2738] rounded-2xl border border-[#2d3748] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#1e2738] border-b border-[#2d3748] px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingCustomer ? "Edit Customer" : "Add New Customer"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Full Name - show only when updating */}
              {editingCustomer && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    placeholder="Enter customer name"
                  />
                </div>
              )}

              {/* <div>
                <label className="block text-sm font-medium mb-2">
                  Total Orders
                </label>
                <input
                  type="number"
                  value={formData.totalOrders}
                  onChange={(e) =>
                    handleChange("totalOrders", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="0"
                />
              </div> */}

              {/* <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="customer@email.com"
                />
              </div> */}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="+961 XX XXX XXX"
                />
              </div>
              {/* <div>
                <label className="block text-sm font-medium mb-2">Wallet</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) =>
                    handleChange("amount", parseFloat(e.target.value))
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="0.00"
                />
              </div> */}

              {/* <div>
                <label className="block text-sm font-medium mb-2">
                  Address
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Street, Building, Apartment"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Beirut, Tripoli, etc."
                />
              </div> */}
              {/* 
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 cursor-pointer"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div> */}

              {/* <div>
                <label className="block text-sm font-medium mb-2">
                  Total Orders
                </label>
                <input
                  type="number"
                  value={formData.totalOrders}
                  onChange={(e) =>
                    handleChange("totalOrders", parseInt(e.target.value) || 0)
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="0"
                />
              </div> */}
            </div>

            <div className="sticky bottom-0 bg-[#1e2738] border-t border-[#2d3748] px-6 py-4 flex items-center justify-end gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2.5 rounded-xl border border-[#2d3748] hover:bg-[#2d3748] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-6 py-2.5 bg-purple-500 hover:bg-purple-600 rounded-xl transition-colors"
              >
                <Save className="w-4 h-4" />
                {editingCustomer ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? This action cannot be undone."
        confirmText="Delete Customer"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Error Dialog */}
      <ConfirmationDialog
        isOpen={errorDialogOpen}
        onClose={handleCloseError}
        onConfirm={handleCloseError}
        title="Error"
        message={errorMessage}
        confirmText="OK"
        cancelText=""
        variant="danger"
        isLoading={false}
      />
    </div>
  );
}
