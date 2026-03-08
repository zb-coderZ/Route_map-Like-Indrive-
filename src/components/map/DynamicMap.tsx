"use client";

import dynamic from "next/dynamic";
import type { MapContainerProps } from "react-leaflet";

interface DynamicMapProps extends MapContainerProps {
  className?: string;
}

const DynamicMap = dynamic(
  async () => {
    const { MapContainer } = await import("react-leaflet");
    return function Map({ center, zoom, children, ...props }: DynamicMapProps) {
      return (
        <MapContainer center={center} zoom={zoom} {...props}>
          {children}
        </MapContainer>
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center bg-[#1a1f2e]">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Loading map...</p>
        </div>
      </div>
    ),
  }
);

// Export dynamic versions of all required components
export const DynamicTileLayer = dynamic(
  () => import("react-leaflet").then((mod) => mod.TileLayer),
  { ssr: false }
);

export const DynamicMarker = dynamic(
  () => import("react-leaflet").then((mod) => mod.Marker),
  { ssr: false }
);

export const DynamicPopup = dynamic(
  () => import("react-leaflet").then((mod) => mod.Popup),
  { ssr: false }
);

export const DynamicPolyline = dynamic(
  () => import("react-leaflet").then((mod) => mod.Polyline),
  { ssr: false }
);

export const DynamicDraggableMarker = dynamic(
  () => import("./DraggableMarker"),
  { ssr: false }
);

export default DynamicMap;
