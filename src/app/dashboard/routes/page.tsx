"use client";

import React, { useState } from "react";
// import { useRouter } from "next/navigation";
import { Edit2, Trash2, X, Save } from "lucide-react";
import {
  useGetRoutesQuery,
  useUpdateRouteMutation,
  useDeleteRouteMutation,
} from "@/services/apiSlice";
import { ConfirmationDialog } from "@/components/ui";

interface Location {
  name: string;
  lat: number;
  long: number;
}

interface Stop {
  lat: number;
  long: number;
  name: string;
}

interface Route {
  id: number;
  routeName: string;
  description: string;
  driver: string | null;
  busProvider: string;
  startLocation: Location;
  stops: Stop[];
  endLocation: Location;
  createdAt: string;
  updatedAt: string;
}

export default function RoutesPage() {
  const { data } = useGetRoutesQuery(undefined);
  const [updateRoute] = useUpdateRouteMutation();
  const [deleteRoute] = useDeleteRouteMutation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [routeToDelete, setRouteToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState<Partial<Route>>({
    routeName: "",
    description: "",
    driver: "",
    busProvider: "",
    startLocation: { name: "", lat: 0, long: 0 },
    stops: [],
    endLocation: { name: "", lat: 0, long: 0 },
  });

  console.log("routes", data);

  const handleEdit = (route: Route) => {
    setEditingRoute(route);
    setFormData(route);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setRouteToDelete(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!routeToDelete) return;

    setIsDeleting(true);
    try {
      await deleteRoute(routeToDelete).unwrap();
      console.log("route deleted");
      setIsDeleteDialogOpen(false);
      setRouteToDelete(null);
    } catch (error) {
      console.error("Delete failed:", error);
      // alert("Failed to delete. Check backend logs.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setRouteToDelete(null);
  };

  const handleCloseError = () => {
    setErrorDialogOpen(false);
    setErrorMessage("");
  };

  const handleSave = async () => {
    try {
      if (editingRoute) {
        // Validate required fields
        if (
          !formData.startLocation?.name ||
          !formData.startLocation?.lat ||
          !formData.startLocation?.long
        ) {
          setErrorMessage(
            "Start location must include name, latitude, and longitude"
          );
          setErrorDialogOpen(true);
          return;
        }
        if (
          !formData.endLocation?.name ||
          !formData.endLocation?.lat ||
          !formData.endLocation?.long
        ) {
          setErrorMessage(
            "End location must include name, latitude, and longitude"
          );
          setErrorDialogOpen(true);
          return;
        }

        // UPDATE ROUTE
        const updateData = {
          id: editingRoute.id,
          routeName: formData.routeName || "",
          description: formData.description || "",
          driver: formData.driver || null,
          busProvider: formData.busProvider || "",
          startLocation: {
            name: formData.startLocation.name,
            lat: Number(formData.startLocation.lat),
            long: Number(formData.startLocation.long),
          },
          stops: formData.stops || [],
          endLocation: {
            name: formData.endLocation.name,
            lat: Number(formData.endLocation.lat),
            long: Number(formData.endLocation.long),
          },
        };
        console.log("Updating route with data:", updateData);
        const result = await updateRoute(updateData).unwrap();
        console.log("Update successful:", result);
      }

      setIsModalOpen(false);
    } catch (error: unknown) {
      console.error("Update failed:", error);
      const err = error as { data?: { message?: string }; message?: string };
      const errorMsg =
        err?.data?.message || err?.message || "Failed. Check backend logs.";
      setErrorMessage(errorMsg);
      setErrorDialogOpen(true);
    }
  };

  const handleChange = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen text-white">
      {/* Header */}
      <header className="border-b border-[#2d3748] sticky top-0 z-10 bg-[#1a1f2e] rounded-lg">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            {/* <button
                onClick={() => router.push("/dashboard")}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button> */}
            <div>
              <h1 className="text-2xl font-bold">Routes Management</h1>
              <p className="text-sm text-gray-400">
                View and manage routes information
              </p>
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
                    Route Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Driver
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Bus Provider
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Start Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Stops
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    End Location
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2d3748]">
                {data?.routes?.map((route: Route) => (
                  <tr
                    key={route.id}
                    className="hover:bg-[#1a1f2e]/50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold">{route.routeName}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.description}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.driver || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.busProvider || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.startLocation.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.stops.length > 0
                        ? route.stops.map((stop) => stop.name).join(", ")
                        : "No stops"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {route.endLocation.name}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(route)}
                          className="p-2 hover:bg-purple-500/10 text-purple-500 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(route.id)}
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
      </main>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1e2738] rounded-2xl border border-[#2d3748] w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-[#1e2738] border-b border-[#2d3748] px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Edit Route</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-[#2d3748] rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Route Name
                </label>
                <input
                  type="text"
                  value={formData.routeName}
                  onChange={(e) => handleChange("routeName", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter route name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Driver</label>
                <input
                  type="text"
                  value={formData.driver || ""}
                  onChange={(e) => handleChange("driver", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter driver ID or name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Bus Provider
                </label>
                <input
                  type="text"
                  value={formData.busProvider}
                  onChange={(e) => handleChange("busProvider", e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter bus provider"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Start Location
                </label>
                <input
                  type="text"
                  value={formData.startLocation?.name || ""}
                  onChange={(e) =>
                    handleChange("startLocation", {
                      ...formData.startLocation,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter start location"
                />
                <div className="flex gap-2 mt-2">
                  <input
                    type="number"
                    step="any"
                    value={formData.startLocation?.lat || ""}
                    onChange={(e) =>
                      handleChange("startLocation", {
                        ...formData.startLocation,
                        lat: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="flex-1 px-4 py-2 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    placeholder="Latitude"
                  />
                  <input
                    type="number"
                    step="any"
                    value={formData.startLocation?.long || ""}
                    onChange={(e) =>
                      handleChange("startLocation", {
                        ...formData.startLocation,
                        long: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="flex-1 px-4 py-2 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    placeholder="Longitude"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  End Location
                </label>
                <input
                  type="text"
                  value={formData.endLocation?.name || ""}
                  onChange={(e) =>
                    handleChange("endLocation", {
                      ...formData.endLocation,
                      name: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Enter end location"
                />
                <div className="flex gap-2 mt-2">
                  <input
                    type="number"
                    step="any"
                    value={formData.endLocation?.lat || ""}
                    onChange={(e) =>
                      handleChange("endLocation", {
                        ...formData.endLocation,
                        lat: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="flex-1 px-4 py-2 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    placeholder="Latitude"
                  />
                  <input
                    type="number"
                    step="any"
                    value={formData.endLocation?.long || ""}
                    onChange={(e) =>
                      handleChange("endLocation", {
                        ...formData.endLocation,
                        long: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="flex-1 px-4 py-2 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                    placeholder="Longitude"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Stops</label>
                <div className="bg-[#1a1f2e] rounded-xl border border-[#2d3748] p-4">
                  {formData.stops && formData.stops.length > 0 ? (
                    <div className="space-y-2">
                      {formData.stops.map((stop, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 p-2 bg-[#0f1419] rounded-lg"
                        >
                          <span className="text-sm text-gray-300">
                            {stop.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({stop.lat.toFixed(4)}, {stop.long.toFixed(4)})
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No stops available</p>
                  )}
                </div>
              </div>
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
                Update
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
        title="Delete Route"
        message="Are you sure you want to delete this route? This action cannot be undone."
        confirmText="Delete Route"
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
        cancelText="Cancel"
        variant="danger"
        isLoading={false}
      />
    </div>
  );
}
