"use client";

import React, { useState, useEffect } from "react";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useRouter } from "next/navigation";
import { Plus, Edit2, Trash2, X, Save } from "lucide-react";
import {
  useGetDriversQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useRegisterDriverMutation,
} from "@/services/apiSlice";
import { ConfirmationDialog, FieldError, PhonePicker } from "@/components/ui";

interface Driver {
  id: number;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  vehicle: string;
  password: string;
  username: string;
  driver_status: string;
  vehicle_number: string;
  vehicle_seats: string;
  status: "Active" | "Inactive";
  totalDeliveries: number;
  amount: number;
}
interface ApiDriver {
  id: number;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  driver_cnic?: string;
  vehicle_name?: string;
  driver_status?: string;
  totalDeliveries?: number;
  amount: number;
}

export default function DriversPage() {
  const router = useRouter();
  const { data } = useGetDriversQuery(undefined);
  const [updateUser] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [registerDriver] = useRegisterDriverMutation();

  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [driverToDelete, setDriverToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState<Partial<Driver>>({
    name: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    vehicle: "",
    username: "",
    password: "",
    status: "Active",
    vehicle_number: "",
    vehicle_seats: "",
    totalDeliveries: 0,
  });

  // Validation states
  const [validationErrors, setValidationErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    username: "",
    password: "",
    vehicle: "",
    vehicle_number: "",
    vehicle_seats: "",
  });

  useEffect(() => {
    if (data?.users) {
      const apiDrivers: Driver[] = data.users.map((d: ApiDriver) => ({
        id: d.id,
        name: `${d.firstName} ${d.lastName}`,
        email: d.email || `${d.driver_cnic}`,
        phone: d.phone || "N/A",
        vehicle: d.vehicle_name || "Not Assigned",
        status: d.driver_status === "enabled" ? "Active" : "Inactive",
        totalDeliveries: d.totalDeliveries || 0,
        amount: d.amount || 0,
      }));

      setDrivers(apiDrivers);
    }
  }, [data]);

  console.log("drivers", data);

  const handleAdd = () => {
    setEditingDriver(null);
    setFormData({
      name: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      vehicle: "",
      username: "",
      status: "Active",
      password: "",
      driver_status: "",
      totalDeliveries: 0,
    });
    setValidationErrors({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      vehicle: "",
      vehicle_number: "",
      vehicle_seats: "",
    });
    setIsModalOpen(true);
  };

  const handleEdit = (driver: Driver) => {
    setEditingDriver(driver);
    const [firstName = "", lastName = ""] = driver.name?.split(" ") || [];
    setFormData({
      ...driver,
      firstName,
      lastName,
    });
    setValidationErrors({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      vehicle: "",
      vehicle_number: "",
      vehicle_seats: "",
    });
    setIsModalOpen(true);
  };

  // Validation function
  const validateForm = () => {
    const errors = {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      username: "",
      password: "",
      vehicle: "",
      vehicle_number: "",
      vehicle_seats: "",
    };

    // Required field validations
    if (!formData.firstName?.trim()) {
      errors.firstName = "First name is required";
    }

    if (!formData.lastName?.trim()) {
      errors.lastName = "Last name is required";
    }

    if (!formData.email?.trim()) {
      errors.email = "CNIC is required";
    } else if (!/^\d{5}-\d{7}-\d{1}$/.test(formData.email.trim())) {
      errors.email = "CNIC must be in format: 12345-1234567-1";
    }

    if (!formData.phone?.trim()) {
      errors.phone = "Phone number is required";
    } else {
      // Check if phone has country code and number
      const phoneRegex = /^\+\d{1,4}\s*[\d\s-()]{6,15}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        errors.phone = "Please enter a valid phone number";
      }
    }

    if (!editingDriver) {
      if (!formData.username?.trim()) {
        errors.username = "Username is required";
      } else if (!/^[a-zA-Z0-9_]{3,20}$/.test(formData.username.trim())) {
        errors.username = "Username must be 3-20 characters, letters, numbers and underscore only";
      }

      if (!formData.password?.trim()) {
        errors.password = "Password is required";
      } else if (formData.password.length < 6) {
        errors.password = "Password must be at least 6 characters";
      }
    }

    if (!formData.vehicle?.trim()) {
      errors.vehicle = "Vehicle information is required";
    }

    if (!formData.vehicle_number?.trim()) {
      errors.vehicle_number = "Vehicle number is required";
    } else if (!/^[A-Z]{2,3}-\d{3,4}$/.test(formData.vehicle_number.trim())) {
      errors.vehicle_number = "Vehicle number must be in format: ABC-1234";
    }

    if (!formData.vehicle_seats?.toString().trim()) {
      errors.vehicle_seats = "Vehicle seats is required";
    } else if (isNaN(Number(formData.vehicle_seats)) || Number(formData.vehicle_seats) < 1) {
      errors.vehicle_seats = "Vehicle seats must be a valid number greater than 0";
    }

    setValidationErrors(errors);
    return !Object.values(errors).some(error => error !== "");
  };

  // Check if form is valid for button state
  const isFormValid = () => {
    if (editingDriver) {
      // For editing, only check required fields that are editable
      return formData.firstName?.trim() &&
        formData.lastName?.trim() &&
        formData.email?.trim() &&
        formData.phone?.trim() &&
        formData.vehicle?.trim() &&
        formData.vehicle_number?.trim() &&
        formData.vehicle_seats?.toString().trim();
    } else {
      // For new driver, check all required fields
      return formData.firstName?.trim() &&
        formData.lastName?.trim() &&
        formData.email?.trim() &&
        formData.phone?.trim() &&
        formData.username?.trim() &&
        formData.password?.trim() &&
        formData.vehicle?.trim() &&
        formData.vehicle_number?.trim() &&
        formData.vehicle_seats?.toString().trim();
    }
  }; const handleDelete = (id: number) => {
    setDriverToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!driverToDelete) return;

    setIsDeleting(true);
    try {
      await deleteUser(driverToDelete).unwrap(); // ✅ call backend delete API

      // ✅ Remove from UI list
      setDrivers((prev) =>
        prev.filter((driver) => driver.id !== driverToDelete)
      );
      console.log("user deleted");
      setIsDeleteDialogOpen(false);
      setDriverToDelete(null);
      setSuccessMessage("Driver deleted successfully!");
      setSuccessDialogOpen(true);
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
      setDriverToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setDriverToDelete(null);
  };

  const handleCloseSuccess = () => {
    setSuccessDialogOpen(false);
    setSuccessMessage("");
  };

  const handleCloseError = () => {
    setErrorDialogOpen(false);
    setErrorMessage("");
  };

  const handleSave = async () => {
    // Validate form before saving
    if (!validateForm()) {
      return;
    }

    if (editingDriver) {
      try {
        await updateUser({
          id: editingDriver.id,
          firstName: formData.firstName || "",
          lastName: formData.lastName || "",
          phone: formData.phone || "",
          driver_status: formData.status === "Active" ? "enabled" : "disabled",
        }).unwrap();

        setDrivers((prev) =>
          prev.map((d) =>
            d.id === editingDriver.id
              ? { ...d, ...formData, name: `${formData.firstName} ${formData.lastName}`, id: editingDriver.id }
              : d
          )
        );
        console.log("user updated");
        setSuccessMessage("Driver updated successfully!");
        setSuccessDialogOpen(true);
      } catch (error) {
        console.error("Update Failed:", error);
        const err = error as FetchBaseQueryError & {
          data?: { errors?: string[]; message?: string };
        };

        setErrorMessage(
          err.data?.errors?.[0] || err.data?.message || "Something went wrong."
        );
        setErrorDialogOpen(true);
      }
    } else {
      try {
        await registerDriver({
          firstName: formData.firstName || "",
          lastName: formData.lastName || "",
          username: formData.username?.replace(/[^a-zA-Z0-9_]/g, ""),
          password: formData.password,
          phone: formData.phone,
          driver_cnic: formData.email,
          vehicle_name: formData.vehicle,
          vehicle_number: formData.vehicle_number || "",
          vehicle_seats: formData.vehicle_seats || "",
        }).unwrap();
        console.log("user registered");
        setSuccessMessage("Driver Registered Successfully ✅");
        setSuccessDialogOpen(true);
      } catch (error) {
        console.error("Register Failed:", error);
        console.log("user not registered");
        const err = error as FetchBaseQueryError & {
          data?: { errors?: string[]; message?: string };
        };

        setErrorMessage(
          err.data?.errors?.[0] || err.data?.message || "Something went wrong."
        );
        setErrorDialogOpen(true);
      }
    }

    setIsModalOpen(false);
  };

  const handleChange = (field: keyof Driver, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Clear validation error for this field when user types
    if (validationErrors[field as keyof typeof validationErrors]) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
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
                <h1 className="text-2xl font-bold">Drivers Management</h1>
                <p className="text-sm text-gray-400">
                  Manage driver profiles and assignments
                </p>
              </div>
            </div>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded-xl transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span className="font-medium">Add Driver</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Drivers Table */}
        <div className="rounded-2xl border border-[#2d3748] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#1a1f2e] border-b border-[#2d3748]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Vehicle
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Wallet
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  {/* <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Deliveries
                  </th> */}
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d3748]">
                {drivers.map((driver) => (
                  <tr
                    key={driver.id}
                    className="hover:bg-[#1a1f2e]/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold">{driver.name}</div>
                        <div className="text-sm text-gray-400">
                          {driver.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {driver.phone}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {driver.vehicle}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {driver.amount}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${driver.status === "Active"
                          ? "bg-green-500/10 text-green-500 border border-green-500/20"
                          : "bg-gray-500/10 text-gray-500 border border-gray-500/20"
                          }`}
                      >
                        {driver.status}
                      </span>
                    </td>
                    {/* <td className="px-6 py-4 text-sm font-semibold text-blue-400">
                      {driver.totalDeliveries}
                    </td> */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(driver)}
                          className="p-2 hover:bg-blue-500/10 text-blue-500 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(driver.id)}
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

        {/* Build Route Button */}
        <div className="mt-8 text-center">
          <button
            onClick={() => router.push("/dashboard/route-map")}
            className="inline-flex items-center gap-3 px-8 py-4 bg-blue-500 hover:bg-blue-600 rounded-2xl font-semibold text-lg transition-all cursor-pointer shadow-lg hover:shadow-blue-500/50 active:scale-[0.98]"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
              />
            </svg>
            Build Route
          </button>
          <p className="text-xs text-gray-500 mt-3">
            Create delivery route for drivers
          </p>
        </div>
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e2738] rounded-2xl border border-[#2d3748] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#1e2738] border-b border-[#2d3748] px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingDriver ? "Edit Driver" : "Add New Driver"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    First Name *
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.firstName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="Enter first name"
                  />
                  <FieldError show={!!validationErrors.firstName} message={validationErrors.firstName} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.lastName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="Enter last name"
                  />
                  <FieldError show={!!validationErrors.lastName} message={validationErrors.lastName} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Username {!editingDriver && "*"}
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleChange("username", e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.username
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  placeholder="Enter username"
                  disabled={!!editingDriver}
                />
                <FieldError show={!!validationErrors.username} message={validationErrors.username} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">CNIC *</label>
                <input
                  type="text"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.email
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  placeholder="12345-1234567-1"
                />
                <FieldError show={!!validationErrors.email} message={validationErrors.email} />
              </div>

              {!editingDriver && (
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.password
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                      }`}
                    placeholder="Enter Password"
                  />
                  <FieldError show={!!validationErrors.password} message={validationErrors.password} />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number *
                </label>
                <PhonePicker
                  value={formData.phone || ""}
                  onChange={(value) => handleChange("phone", value)}
                  placeholder="Enter phone number"
                  error={!!validationErrors.phone}
                />
                <FieldError show={!!validationErrors.phone} message={validationErrors.phone} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Vehicle *
                </label>
                <input
                  type="text"
                  value={formData.vehicle}
                  onChange={(e) => handleChange("vehicle", e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.vehicle
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  placeholder="Toyota Corolla"
                />
                <FieldError show={!!validationErrors.vehicle} message={validationErrors.vehicle} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Vehicle Number *
                </label>
                <input
                  type="text"
                  value={formData.vehicle_number}
                  onChange={(e) =>
                    handleChange("vehicle_number", e.target.value)
                  }
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.vehicle_number
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  placeholder="e.g., ABC-1234"
                />
                <FieldError show={!!validationErrors.vehicle_number} message={validationErrors.vehicle_number} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Vehicle Seats *
                </label>
                <input
                  type="number"
                  value={formData.vehicle_seats}
                  onChange={(e) =>
                    handleChange("vehicle_seats", e.target.value)
                  }
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:ring-2 ${validationErrors.vehicle_seats
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-[#2d3748] focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  placeholder="e.g., 4"
                  min="1"
                />
                <FieldError show={!!validationErrors.vehicle_seats} message={validationErrors.vehicle_seats} />
              </div>

              {/* <div>
                <label className="block text-sm font-medium mb-2">
                  Total Deliveries
                </label>
                <input
                  type="number"
                  value={formData.totalDeliveries}
                  onChange={(e) =>
                    handleChange(
                      "totalDeliveries",
                      parseInt(e.target.value) || 0
                    )
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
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
                disabled={!isFormValid()}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-colors ${isFormValid()
                  ? "bg-blue-500 hover:bg-blue-600 cursor-pointer"
                  : "bg-gray-500 cursor-not-allowed opacity-50"
                  }`}
              >
                <Save className="w-4 h-4" />
                {editingDriver ? "Update" : "Save"}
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
        title="Delete Driver"
        message="Are you sure you want to delete this driver? This action cannot be undone."
        confirmText="Delete Driver"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Success Dialog */}
      <ConfirmationDialog
        isOpen={successDialogOpen}
        onClose={handleCloseSuccess}
        onConfirm={handleCloseSuccess}
        title="Success"
        message={successMessage}
        confirmText="OK"
        cancelText="Cancel"
        variant="info"
        isLoading={false}
      />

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
