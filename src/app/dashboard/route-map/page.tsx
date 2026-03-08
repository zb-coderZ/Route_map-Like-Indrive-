"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, MapPin, Navigation } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { getRouteWaypoints } from "@/services/routingService";

// Custom styles for draggable markers
const markerStyles = `
  .custom-marker {
    cursor: grab !important;
    user-select: none;
  }
  
  .custom-marker:active {
    cursor: grabbing !important;
  }
  
  .leaflet-marker-draggable {
    cursor: grab !important;
  }
  
  .leaflet-marker-draggable:active {
    cursor: grabbing !important;
  }
  
  .leaflet-dragging .leaflet-marker-draggable {
    cursor: grabbing !important;
  }
`;
import DynamicMap, {
  DynamicTileLayer,
  DynamicMarker,
  DynamicPopup,
  DynamicPolyline,
  DynamicDraggableMarker,
} from "@/components/map/DynamicMap";
import {
  useGetDriversQuery,
  useCreateRouteMutation,
} from "@/services/apiSlice";
import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { ConfirmationDialog, FieldError } from "@/components/ui";

// Using pre-made dynamic components from DynamicMap.tsx

// Type declaration for global Leaflet
declare global {
  interface Window {
    L: any;
  }
}

interface Location {
  lat: number;
  lng: number;
  name: string;
  type: "start" | "stop" | "end";
}

interface RouteWaypoints {
  coordinates: { lat: number; lng: number }[];
  loading: boolean;
}

export default function RoutePanelPage() {
  const router = useRouter();
  const { data: drivers } = useGetDriversQuery(undefined);
  const [createRoute] = useCreateRouteMutation();
  const [routeData, setRouteData] = useState({
    routeName: "",
    description: "",
    driver: "",
    busProvider: "",
    startLocation: "",
    stops: [""],
    endLocation: "",
  });

  const [locations, setLocations] = useState<Location[]>([]);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [locationSuggestions, setLocationSuggestions] = useState<string[]>([]);
  const [activeField, setActiveField] = useState<
    "start" | "stop" | "end" | null
  >(null);
  const [startLocationCountry, setStartLocationCountry] = useState<string>("");



  const [mapCenter, setMapCenter] = useState<[number, number]>([
    33.8547, 35.8623,
  ]);
  const [routeWaypoints, setRouteWaypoints] = useState<RouteWaypoints>({
    coordinates: [],
    loading: false,
  });
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    routeName: "",
    description: "",
    driver: "",
    startLocation: "",
    stops: "",
    endLocation: "",
  });
  const [showErrors, setShowErrors] = useState(false);

  // Draggable marker states
  const [isDragging, setIsDragging] = useState(false);
  const [draggedMarker, setDraggedMarker] = useState<{ type: string; index?: number } | null>(null);
  const [isUpdatingFromDrag, setIsUpdatingFromDrag] = useState(false);
  const draggedLocationsRef = useRef<{ [key: string]: { lat: number; lng: number; name: string } }>({});

  const geocodeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const startLocationRef = useRef<HTMLDivElement>(null);
  const endLocationRef = useRef<HTMLDivElement>(null);
  const stopsRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Debounced search functionality (using timeout refs for better performance)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounced search function to reduce API calls
  const debouncedSearch = (query: string, fieldType: string) => {
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      if (query.trim()) {
        fetchLocationSuggestions(query, fieldType);
      } else {
        setLocationSuggestions([]);
      }
    }, 300);
  };

  // Optimized location suggestions with server-side API routes
  const fetchLocationSuggestions = async (query: string, fieldType?: string) => {
    if (!query.trim()) {
      setLocationSuggestions([]);
      return;
    }

    try {
      // Use our Next.js API route instead of CORS proxy for faster responses
      let apiUrl = `/api/places/autocomplete?input=${encodeURIComponent(query)}&types=geocode`;

      // If we have a start location country and this is not the start field, restrict to that country
      if (startLocationCountry && fieldType !== "start") {
        apiUrl += `&components=country:${startLocationCountry}`;
      }

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // Fallback to OpenStreetMap if Google API fails
        let osmUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&addressdetails=1&limit=5`;

        // Add country restriction for OSM if we have it and this is not the start field
        if (startLocationCountry && fieldType !== "start") {
          osmUrl += `&countrycodes=${startLocationCountry}`;
        }

        const osmResponse = await fetch(osmUrl, {
          headers: {
            "User-Agent": "Route-Map-App",
          },
        });

        const osmData = await osmResponse.json();
        const suggestions = osmData
          .map((item: any) => {
            const address = item.address || {};
            const place =
              address.city ||
              address.town ||
              address.village ||
              address.hamlet ||
              item.name;
            const district =
              address.county || address.suburb || address.state_district || null;
            return district ? `${place}, ${district}` : place;
          })
          .filter(Boolean);

        setLocationSuggestions(Array.from(new Set(suggestions)));
        return;
      }

      const data = await response.json();

      if (data.status === "OK" && data.predictions) {
        const suggestions = data.predictions.map((prediction: any) =>
          prediction.description
        );

        setLocationSuggestions(suggestions);
      } else {
        setLocationSuggestions([]);
      }
    } catch (error) {
      console.error("Suggestion error:", error);

      // Fallback to OpenStreetMap on any error
      try {
        let osmUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&addressdetails=1&limit=5`;

        // Add country restriction for OSM if we have it and this is not the start field
        if (startLocationCountry && fieldType !== "start") {
          osmUrl += `&countrycodes=${startLocationCountry}`;
        }

        const osmResponse = await fetch(osmUrl, {
          headers: {
            "User-Agent": "Route-Map-App",
          },
        });

        const osmData = await osmResponse.json();
        const suggestions = osmData
          .map((item: any) => {
            const address = item.address || {};
            const place =
              address.city ||
              address.town ||
              address.village ||
              address.hamlet ||
              item.name;
            const district =
              address.county || address.suburb || address.state_district || null;
            return district ? `${place}, ${district}` : place;
          })
          .filter(Boolean);

        setLocationSuggestions(Array.from(new Set(suggestions)));
      } catch (fallbackError) {
        console.error("Fallback suggestion error:", fallbackError);
        setLocationSuggestions([]);
      }
    }
  };



  // Create custom markers for different location types
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  const createCustomMarker = (type: "start" | "stop" | "end") => {
    // Only create custom icons if Leaflet is loaded and we're in browser
    if (typeof window === "undefined" || !leafletLoaded) {
      return undefined;
    }

    const markerColors = {
      start: "#22c55e", // green-500
      stop: "#3b82f6", // blue-500
      end: "#ef4444", // red-500
    };

    try {
      // Use DivIcon which should work better with dragging
      return new window.L.DivIcon({
        className: 'custom-marker',
        html: `<div style="
          background-color: ${markerColors[type]};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          cursor: grab;
          transition: transform 0.2s ease;
        " onmousedown="this.style.cursor='grabbing';" onmouseup="this.style.cursor='grab';"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
        popupAnchor: [0, -12],
      });
    } catch (error) {
      console.error("Error creating custom marker:", error);
      return undefined;
    }
  };

  // Reverse geocoding function to get address from coordinates
  const reverseGeocode = async (lat: number, lng: number): Promise<string | null> => {
    try {
      // Use local API route which calls Nominatim (FREE)
      const response = await fetch(`/api/geocode?latlng=${lat},${lng}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === "OK" && data.results && data.results.length > 0) {
          return data.results[0].formatted_address;
        }
      }

      return null;
    } catch (error) {
      console.error("Reverse geocoding error:", error);
      return null;
    }
  };

  // Function to extract country code from location
  const extractCountryFromLocation = async (locationName: string) => {
    if (!locationName.trim()) return "";

    try {
      // Use local API route which calls Nominatim (FREE)
      const response = await fetch(`/api/geocode?address=${encodeURIComponent(locationName)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === "OK" && data.results && data.results.length > 0) {
          const addressComponents = data.results[0].address_components;
          const countryComponent = addressComponents.find((component: { types: string[] }) =>
            component.types.includes("country")
          );
          return countryComponent?.short_name?.toLowerCase() || "";
        }
      }
    } catch (error) {
      console.error("Country extraction error:", error);
    }
    return "";
  };

  // Handle marker drag events
  const handleMarkerDragStart = (type: string, index?: number) => {
    console.log(`Drag started for ${type} marker`, { type, index });
    setIsDragging(true);
    setDraggedMarker({ type, index });
  };

  const handleMarkerDragEnd = async (e: any, type: string, index?: number) => {
    const newLat = e.target.getLatLng().lat;
    const newLng = e.target.getLatLng().lng;

    console.log(`🎯 Dragged ${type} marker to:`, newLat, newLng);

    // Create a unique key for this marker
    const markerKey = type === "stop" ? `${type}-${index}` : type;

    // Store the dragged position in ref to prevent it from being overwritten
    draggedLocationsRef.current[markerKey] = {
      lat: newLat,
      lng: newLng,
      name: `Dragged ${type}` // Temporary name
    };

    console.log(`💾 Stored dragged location for ${markerKey}:`, draggedLocationsRef.current[markerKey]);

    // Immediately update locations with the dragged position
    setLocations(prevLocations => {
      const updatedLocations = prevLocations.map((loc) => {
        const locKey = loc.type === "stop" ?
          `${loc.type}-${prevLocations.filter((l, i) => l.type === "stop" && prevLocations.indexOf(l) <= prevLocations.indexOf(loc)).length - 1}` :
          loc.type;

        if (locKey === markerKey) {
          console.log(`🔄 Updating location ${locKey} with dragged coordinates`);
          return { ...loc, lat: newLat, lng: newLng };
        }
        return loc;
      });
      console.log(`📍 Updated locations array:`, updatedLocations);
      return updatedLocations;
    });

    // Get new address from coordinates (async)
    try {
      const newAddress = await reverseGeocode(newLat, newLng);
      console.log(`🏠 Reverse geocoded address: ${newAddress}`);

      if (newAddress) {
        // Update the dragged location name in ref
        draggedLocationsRef.current[markerKey].name = newAddress;

        // Update input field without triggering geocoding
        setIsUpdatingFromDrag(true);

        if (type === "start") {
          setRouteData(prev => ({ ...prev, startLocation: newAddress }));
        } else if (type === "end") {
          setRouteData(prev => ({ ...prev, endLocation: newAddress }));
        } else if (type === "stop" && index !== undefined) {
          setRouteData(prev => {
            const newStops = [...prev.stops];
            newStops[index] = newAddress;
            return { ...prev, stops: newStops };
          });
        }

        // Update the name in locations array
        setLocations(prevLocations =>
          prevLocations.map((loc) => {
            const locKey = loc.type === "stop" ?
              `${loc.type}-${prevLocations.filter((l, i) => l.type === "stop" && prevLocations.indexOf(l) <= prevLocations.indexOf(loc)).length - 1}` :
              loc.type;

            if (locKey === markerKey) {
              return { ...loc, name: newAddress };
            }
            return loc;
          })
        );

        // Clear the drag update flag after state updates
        setTimeout(() => {
          setIsUpdatingFromDrag(false);
          // Clean up the stored dragged location
          delete draggedLocationsRef.current[markerKey];
          console.log(`🧹 Cleaned up dragged location for ${markerKey}`);
        }, 500); // Longer delay to ensure all updates complete
      }
    } catch (error) {
      console.error("❌ Error in reverse geocoding:", error);
      setIsUpdatingFromDrag(false);
    }

    setIsDragging(false);
    setDraggedMarker(null);
  };

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      // Check if click is outside all location input fields and their dropdowns
      const isOutsideStart = startLocationRef.current && !startLocationRef.current.contains(target);
      const isOutsideEnd = endLocationRef.current && !endLocationRef.current.contains(target);
      const isOutsideStops = stopsRefs.current.every(ref => !ref || !ref.contains(target));

      if (isOutsideStart && isOutsideEnd && isOutsideStops) {
        setActiveField(null);
        setLocationSuggestions([]);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fix Leaflet icon issue in Next.js
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Fix for Leaflet marker icons
      import("leaflet").then((L) => {
        console.log("🗺️ Initializing Leaflet icons...");

        // Make L available globally for marker creation
        window.L = L;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
          iconUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
          shadowUrl:
            "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
        });

        setLeafletLoaded(true);
        console.log("✅ Leaflet icons configured successfully and loaded state set");
      });
    }
  }, []);

  // Geocoding function using local API route (Nominatim - FREE OpenStreetMap)
  const geocodeLocation = async (
    address: string
  ): Promise<{ lat: number; lng: number } | null> => {
    if (!address.trim()) return null;

    try {
      // Use local API route which calls Nominatim (FREE)
      const response = await fetch(
        `/api/geocode?address=${encodeURIComponent(address)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();

      if (data.status === "OK" && data.results && data.results.length > 0) {
        const location = data.results[0].geometry.location;
        return {
          lat: location.lat,
          lng: location.lng,
        };
      }

      return null;
    } catch (error) {
      console.error("Geocoding error:", error);
      return null;
    }
  };

  // Update map markers when form data changes (excluding drag updates)
  useEffect(() => {
    // Skip geocoding if we're currently updating from a drag operation
    if (isUpdatingFromDrag) {
      console.log("🚫 Skipping geocoding effect - updating from drag");
      return;
    }

    const updateMarkers = async () => {
      console.log("🔍 Starting geocoding effect with data:", {
        start: routeData.startLocation,
        stops: routeData.stops,
        end: routeData.endLocation,
        isDragging,
        isUpdatingFromDrag
      });

      setIsGeocoding(true);
      const newLocations: Location[] = [];

      // Geocode start location
      if (routeData.startLocation) {
        const coords = await geocodeLocation(routeData.startLocation);
        if (coords) {
          newLocations.push({
            ...coords,
            name: routeData.startLocation,
            type: "start",
          });
        }
      }

      // Geocode stops
      if (routeData.stops.length > 0 && routeData.stops[0]) {
        for (const stop of routeData.stops) {
          if (stop.trim()) {
            const coords = await geocodeLocation(stop);
            if (coords) {
              newLocations.push({
                ...coords,
                name: stop,
                type: "stop",
              });
            }
          }
        }
      }

      // Geocode end location
      if (routeData.endLocation) {
        const coords = await geocodeLocation(routeData.endLocation);
        if (coords) {
          newLocations.push({
            ...coords,
            name: routeData.endLocation,
            type: "end",
          });
        }
      }

      // Merge with any dragged locations to preserve their positions
      const finalLocations = newLocations.map((loc, idx) => {
        const markerKey = loc.type === "stop" ?
          `${loc.type}-${newLocations.filter((l, i) => i <= idx && l.type === "stop").length - 1}` :
          loc.type;

        if (draggedLocationsRef.current[markerKey]) {
          console.log(`🔄 Preserving dragged location for ${markerKey}:`, draggedLocationsRef.current[markerKey]);
          return {
            ...loc,
            lat: draggedLocationsRef.current[markerKey].lat,
            lng: draggedLocationsRef.current[markerKey].lng,
            name: draggedLocationsRef.current[markerKey].name
          };
        }
        return loc;
      });

      console.log("📍 Geocoding complete, setting locations:", finalLocations);
      setLocations(finalLocations);

      // Update map center to show all markers
      if (finalLocations.length > 0) {
        const avgLat =
          finalLocations.reduce((sum, loc) => sum + loc.lat, 0) /
          finalLocations.length;
        const avgLng =
          finalLocations.reduce((sum, loc) => sum + loc.lng, 0) /
          finalLocations.length;
        setMapCenter([avgLat, avgLng]);
      }

      // Note: Route waypoints will be calculated by the separate locations effect

      setIsGeocoding(false);
    };

    // Debounce geocoding to avoid too many API calls
    if (geocodeTimeoutRef.current) {
      clearTimeout(geocodeTimeoutRef.current);
    }

    geocodeTimeoutRef.current = setTimeout(() => {
      updateMarkers();
    }, 1000); // Wait 1 second after user stops typing

    return () => {
      if (geocodeTimeoutRef.current) {
        clearTimeout(geocodeTimeoutRef.current);
      }
    };
  }, [routeData.startLocation, routeData.stops, routeData.endLocation]);

  // Separate effect to update route waypoints when locations change (including from dragging)
  useEffect(() => {
    console.log("🛣️ Locations changed, checking if route needs update:", locations);

    if (locations.length >= 2) {
      console.log("🔄 Recalculating route waypoints for locations:", locations);
      setRouteWaypoints(prev => ({ ...prev, loading: true }));

      getRouteWaypoints(locations).then((waypoints) => {
        console.log("✅ Route waypoints updated:", waypoints);
        setRouteWaypoints({
          coordinates: waypoints,
          loading: false,
        });
      }).catch((error) => {
        console.error("❌ Error calculating route waypoints:", error);
        setRouteWaypoints(prev => ({ ...prev, loading: false }));
      });
    } else {
      console.log("📍 Not enough locations for route, clearing waypoints");
      setRouteWaypoints({ coordinates: [], loading: false });
    }
  }, [locations]); // This will trigger whenever locations array changes

  const handleAddStop = () => {
    setRouteData({
      ...routeData,
      stops: [...routeData.stops, ""],
    });
  };

  const handleStopChange = (index: number, value: string) => {
    const newStops = [...routeData.stops];
    newStops[index] = value;
    setRouteData({
      ...routeData,
      stops: newStops,
    });
  };

  const handleRemoveStop = (index: number) => {
    const newStops = routeData.stops.filter((_, i) => i !== index);
    setRouteData({
      ...routeData,
      stops: newStops,
    });
  };

  const validateForm = () => {
    const errors = {
      routeName: "",
      description: "",
      driver: "",
      startLocation: "",
      stops: "",
      endLocation: "",
    };

    if (!routeData.routeName.trim()) {
      errors.routeName = "Route name is required";
    }
    if (!routeData.description.trim()) {
      errors.description = "Description is required";
    }
    if (!routeData.driver.trim()) {
      errors.driver = "Driver selection is required";
    }
    if (!routeData.startLocation.trim()) {
      errors.startLocation = "Start location is required";
    } else {
      // Check if we have coordinates for start location
      const startLoc = locations.find((loc) => loc.type === "start");
      if (!startLoc || !startLoc.lat || !startLoc.lng) {
        errors.startLocation = "Please wait for location to be found or try a different address";
      }
    }
    if (!routeData.endLocation.trim()) {
      errors.endLocation = "End location is required";
    } else {
      // Check if we have coordinates for end location
      const endLoc = locations.find((loc) => loc.type === "end");
      if (!endLoc || !endLoc.lat || !endLoc.lng) {
        errors.endLocation = "Please wait for location to be found or try a different address";
      }
    }
    if (!routeData.stops[0] || !routeData.stops[0].trim()) {
      errors.stops = "At least one stop is required";
    } else {
      // Check if we have coordinates for at least one stop
      const stopLocs = locations.filter((loc) => loc.type === "stop");
      if (stopLocs.length === 0 || !stopLocs[0]?.lat || !stopLocs[0]?.lng) {
        errors.stops = "Please wait for stop location to be found or try a different address";
      }
    }

    setFieldErrors(errors);
    return Object.values(errors).every((error) => error === "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowErrors(true);

    if (!validateForm()) {
      return;
    }

    const start = locations.find((loc) => loc.type === "start");
    const end = locations.find((loc) => loc.type === "end");
    const stopsOnly = locations.filter((loc) => loc.type === "stop");

    const payload = {
      routeName: routeData.routeName,
      description: routeData.description,
      driver: routeData.driver || null,
      busProvider: routeData.busProvider || null,
      startLocation: {
        name: start?.name,
        lat: start?.lat,
        long: start?.lng,
      },
      stops: stopsOnly.map((stop) => ({
        name: stop.name,
        lat: stop.lat,
        long: stop.lng,
      })),
      endLocation: {
        name: end?.name,
        lat: end?.lat,
        long: end?.lng,
      },
    };

    try {
      await createRoute(payload).unwrap();
      setSuccessMessage("✅ Route Created Successfully!");
      setSuccessDialogOpen(true);
      setRouteData({
        routeName: "",
        description: "",
        driver: "",
        busProvider: "",
        startLocation: "",
        stops: [""], // reset stops list
        endLocation: "",
      });
      console.log("Route Created");
    } catch (error) {
      console.error("❌ Route creation failed:", error);
      const err = error as FetchBaseQueryError & {
        data?: { errors?: string[]; message?: string };
      };

      setErrorMessage(
        err.data?.errors?.[0] || err.data?.message || "Something went wrong."
      );
      setErrorDialogOpen(true);
    }
  };

  const handleCancel = () => {
    router.push("/dashboard");
  };

  const handleCloseSuccess = () => {
    setSuccessDialogOpen(false);
    setSuccessMessage("");
  };

  const handleCloseError = () => {
    setErrorDialogOpen(false);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen text-white">
      {/* Inject custom marker styles */}
      <style dangerouslySetInnerHTML={{ __html: markerStyles }} />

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
                <h1 className="text-2xl font-bold">Build Route</h1>
                <p className="text-sm text-gray-400">
                  Create and manage delivery routes
                </p>
              </div>
            </div>
            <Navigation className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row h-[calc(100vh-88px)] w-full">
        {/* Left Panel: Route Creation Form */}
        <div className="w-full lg:w-1/3 p-2 overflow-y-auto border-r border-[#2d3748]">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Route Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Route Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={routeData.routeName}
                onChange={(e) =>
                  setRouteData({ ...routeData, routeName: e.target.value })
                }
                className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${showErrors && fieldErrors.routeName
                  ? "border-red-500"
                  : "border-[#2d3748]"
                  }`}
                placeholder="Enter route name"
              />
              <FieldError message={fieldErrors.routeName} show={showErrors} />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                value={routeData.description}
                onChange={(e) =>
                  setRouteData({
                    ...routeData,
                    description: e.target.value,
                  })
                }
                className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none ${showErrors && fieldErrors.description
                  ? "border-red-500"
                  : "border-[#2d3748]"
                  }`}
                rows={3}
                placeholder="Enter route description"
              />
              <FieldError message={fieldErrors.description} show={showErrors} />
            </div>

            {/* Driver */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Driver <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <select
                  required
                  value={routeData.driver}
                  onChange={(e) =>
                    setRouteData({ ...routeData, driver: e.target.value })
                  }
                  className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 pr-10 appearance-none ${showErrors && fieldErrors.driver
                    ? "border-red-500"
                    : "border-[#2d3748]"
                    }`}
                >
                  {/* Placeholder */}
                  <option
                    value=""
                    disabled
                    className="text-gray-500 bg-[#1a1f2e]"
                  >
                    Select Driver
                  </option>

                  {/* Map drivers from backend */}
                  {drivers?.users
                    ?.filter(
                      (driver: any) =>
                        driver.firstName &&
                        driver.lastName &&
                        driver.firstName.trim() !== "" &&
                        driver.lastName.trim() !== ""
                    )
                    .map((driver: any) => (
                      <option
                        key={driver.id}
                        value={driver.firstName + " " + driver.lastName}
                        className="text-white bg-[#1a1f2e]"
                      >
                        {driver.firstName} {driver.lastName}
                      </option>
                    ))}
                </select>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  role="img"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"
                >
                  <path
                    d="M6 9l6 6 6-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <FieldError message={fieldErrors.driver} show={showErrors} />
            </div>

            {/* Bus Provider (Optional) */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Bus Provider{" "}
                <span className="text-gray-500 text-xs">(Optional)</span>
              </label>
              <input
                type="text"
                value={routeData.busProvider}
                onChange={(e) =>
                  setRouteData({
                    ...routeData,
                    busProvider: e.target.value,
                  })
                }
                className="w-full px-4 py-3 rounded-xl border border-[#2d3748] bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                placeholder="Enter bus provider"
              />
            </div>

            {/* Start Location */}
            <div className="relative" ref={startLocationRef}>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <MapPin className="w-4 h-4 text-green-500" />
                Start Location <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                required
                value={routeData.startLocation}
                onFocus={() => setActiveField("start")}
                onChange={(e) => {
                  setRouteData({ ...routeData, startLocation: e.target.value });
                  if (!e.target.value.trim()) {
                    setLocationSuggestions([]);
                    setStartLocationCountry(""); // Reset country when start location is cleared
                  } else {
                    debouncedSearch(e.target.value, "start");
                  }
                }}
                className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${showErrors && fieldErrors.startLocation
                  ? "border-red-500"
                  : "border-[#2d3748]"
                  }`}
                placeholder="e.g., Tripoli, Lebanon"
              />

              {/* ✅ Suggestions dropdown */}
              {activeField === "start" && locationSuggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-[#1a1f2e] border border-[#2d3748] rounded-xl shadow-lg max-h-40 overflow-y-auto">
                  {locationSuggestions.map((item, index) => (
                    <li
                      key={index}
                      onClick={async () => {
                        setRouteData({ ...routeData, startLocation: item });
                        setLocationSuggestions([]);
                        setActiveField(null);

                        // Extract and set country for start location to restrict other fields
                        const country = await extractCountryFromLocation(item);
                        if (country) {
                          setStartLocationCountry(country);
                        }
                      }}
                      className="px-4 py-2 text-gray-300 hover:bg-[#2d3748] cursor-pointer"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              <FieldError
                message={fieldErrors.startLocation}
                show={showErrors}
              />
            </div>

            {/* Stops */}
            {/* Stops */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium">
                  Stops <span className="text-red-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddStop}
                  className="flex items-center gap-1 text-sm text-blue-500 hover:text-blue-400 font-medium transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Stop
                </button>
              </div>

              {routeData.stops.map((stop, index) => (
                <div
                  key={index}
                  className="mb-2 relative"
                  ref={(el) => {
                    stopsRefs.current[index] = el;
                  }}
                >
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={stop}
                      onFocus={() => setActiveField(`stop-${index}` as any)}
                      onChange={(e) => {
                        handleStopChange(index, e.target.value);
                        if (!e.target.value.trim()) {
                          setLocationSuggestions([]);
                        } else {
                          debouncedSearch(e.target.value, "stop");
                        }
                      }}
                      className={`flex-1 px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${showErrors && fieldErrors.stops && index === 0
                        ? "border-red-500"
                        : "border-[#2d3748]"
                        }`}
                      placeholder={`Stop ${index + 1}`}
                    />

                    {routeData.stops.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveStop(index)}
                        className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors"
                        title="Remove stop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* ✅ Suggestions Dropdown for each stop */}
                  {activeField === `stop-${index}` &&
                    locationSuggestions.length > 0 && (
                      <ul className="absolute z-50 mt-1 w-full bg-[#1a1f2e] border border-[#2d3748] rounded-xl shadow-lg max-h-40 overflow-y-auto">
                        {locationSuggestions.map((item, sIndex) => (
                          <li
                            key={sIndex}
                            onClick={() => {
                              handleStopChange(index, item);
                              setLocationSuggestions([]);
                              setActiveField(null);
                            }}
                            className="px-4 py-2 text-gray-300 hover:bg-[#2d3748] cursor-pointer"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                  {index === 0 && (
                    <FieldError message={fieldErrors.stops} show={showErrors} />
                  )}
                </div>
              ))}
            </div>

            {/* End Location */}
            <div className="relative" ref={endLocationRef}>
              <label className="flex items-center gap-2 text-sm font-medium mb-2">
                <MapPin className="w-4 h-4 text-red-500" />
                End Location <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                required
                value={routeData.endLocation}
                onFocus={() => setActiveField("end")}
                onChange={(e) => {
                  setRouteData({
                    ...routeData,
                    endLocation: e.target.value,
                  });
                  if (!e.target.value.trim()) {
                    setLocationSuggestions([]);
                  } else {
                    debouncedSearch(e.target.value, "end");
                  }
                }}
                className={`w-full px-4 py-3 rounded-xl border bg-[#1a1f2e] text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${showErrors && fieldErrors.endLocation
                  ? "border-red-500"
                  : "border-[#2d3748]"
                  }`}
                placeholder="e.g., Tripoli, Lebanon"
              />

              {/* ✅ Suggestions dropdown */}
              {activeField === "end" && locationSuggestions.length > 0 && (
                <ul className="absolute z-50 w-full mt-1 bg-[#1a1f2e] border border-[#2d3748] rounded-xl shadow-lg max-h-40 overflow-y-auto">
                  {locationSuggestions.map((item, index) => (
                    <li
                      key={index}
                      onClick={() => {
                        setRouteData({ ...routeData, endLocation: item });
                        setLocationSuggestions([]);
                        setActiveField(null);
                      }}
                      className="px-4 py-2 text-gray-300 hover:bg-[#2d3748] cursor-pointer"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              <FieldError message={fieldErrors.endLocation} show={showErrors} />
            </div>

            {isGeocoding && (
              <div className="flex items-center gap-2 text-sm text-blue-500 bg-blue-500/10 px-4 py-3 rounded-xl border border-blue-500/20">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                Searching locations on map...
              </div>
            )}

            {/* Draggable Pins Info */}
            {locations.length > 0 && (
              <div className="flex items-center gap-2 text-sm text-green-600 bg-green-500/10 px-4 py-3 rounded-xl border border-green-500/20">
                <MapPin className="w-4 h-4" />
                <span className="text-xs">
                  💡 <strong>Tip:</strong> Click and drag any map pin to reposition it. The location will update automatically!
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg hover:shadow-blue-500/50"
              >
                Create Route
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-3 border border-[#2d3748] hover:bg-[#2d3748] text-gray-400 rounded-xl transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>

        {/* Right Panel: Map */}
        <div className="w-full lg:w-2/3 bg-[#1a1f2e] relative h-full">
          {/* Drag Mode Indicator */}
          {isDragging && (
            <div className="absolute top-4 left-4 z-50 bg-blue-500/90 text-white px-4 py-2 rounded-xl shadow-lg flex items-center gap-2">
              <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
              <span className="text-sm font-medium">
                Dragging {draggedMarker?.type} pin - Drop to update location
              </span>
            </div>
          )}

          {/* Debug Indicator */}
          {locations.length > 0 && (
            <div className="absolute top-4 right-4 z-50 bg-green-500/90 text-white px-4 py-2 rounded-xl shadow-lg">
              <span className="text-sm font-medium">
                📍 {locations.length} marker{locations.length !== 1 ? 's' : ''} on map
                {leafletLoaded ? ' ✅ Leaflet ready' : ' ⏳ Loading...'}
              </span>
            </div>
          )}

          <DynamicMap
            center={mapCenter}
            zoom={8}
            scrollWheelZoom={true}
            style={{
              height: "100%",
              width: "100%",
              zIndex: 0,
              cursor: isDragging ? "grabbing" : "default"
            }}
            key={JSON.stringify(mapCenter)}
          >
            <DynamicTileLayer
              url="https://mt1.google.com/vt/lyrs=r&x={x}&y={y}&z={z}"
              attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
            />

            {/* Render markers with custom draggable functionality */}
            {locations.map((location, index) => {
              const stopIndex = location.type === "stop" ?
                locations.filter((loc, i) => i <= index && loc.type === "stop").length - 1 :
                undefined;

              console.log(`🎯 Rendering DraggableMarker for ${location.type} at`, [location.lat, location.lng]);

              return (
                <DynamicDraggableMarker
                  key={`${location.type}-${index}`}
                  position={[location.lat, location.lng]}
                  type={location.type}
                  index={stopIndex}
                  name={location.name}
                  onDragStart={handleMarkerDragStart}
                  onDragEnd={handleMarkerDragEnd}
                  isDragging={isDragging && draggedMarker?.type === location.type && draggedMarker?.index === stopIndex}
                />
              );
            })}

            {/* Draw route line following streets */}
            {routeWaypoints.coordinates.length > 0 && (
              <DynamicPolyline
                positions={routeWaypoints.coordinates.map((loc) => [
                  loc.lat,
                  loc.lng,
                ])}
                pathOptions={{ color: "#3b82f6", weight: 4, opacity: 0.7 }}
              />
            )}

            {/* Loading indicator for route calculation */}
            {routeWaypoints.loading && locations.length >= 2 && (
              <div className="absolute bottom-4 right-4 z-50 bg-blue-500/10 text-blue-500 px-4 py-2 rounded-xl border border-blue-500/20 flex items-center gap-2">
                <div className="animate-spin h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full"></div>
                Calculating route...
              </div>
            )}
          </DynamicMap>
        </div>
      </div>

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
