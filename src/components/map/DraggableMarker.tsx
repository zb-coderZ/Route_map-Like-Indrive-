"use client";

import { useEffect, useMemo } from "react";
import { Marker, Popup, useMap } from "react-leaflet";

interface DraggableMarkerProps {
    position: [number, number];
    type: "start" | "stop" | "end";
    index?: number;
    name: string;
    onDragStart: (type: string, index?: number) => void;
    onDragEnd: (e: any, type: string, index?: number) => void;
    isDragging?: boolean;
}

const DraggableMarker: React.FC<DraggableMarkerProps> = ({
    position,
    type,
    index,
    name,
    onDragStart,
    onDragEnd,
    isDragging = false,
}) => {
    const map = useMap();

    // Create custom colored icon based on marker type
    const customIcon = useMemo(() => {
        if (typeof window === "undefined" || !window.L) {
            return undefined;
        }

        const markerColors = {
            start: "#22c55e", // green-500
            stop: "#3b82f6", // blue-500
            end: "#ef4444", // red-500
        };

        try {
            return new window.L.DivIcon({
                className: 'custom-marker',
                html: `<div style="
                    background-color: ${markerColors[type]};
                    width: 24px;
                    height: 24px;
                    border-radius: 50% 50% 50% 0;
                    border: 3px solid white;
                    box-shadow: 0 3px 8px rgba(0,0,0,0.4);
                    cursor: grab;
                    transform: rotate(-45deg);
                    position: relative;
                    transition: transform 0.2s ease, box-shadow 0.2s ease;
                " onmousedown="this.style.cursor='grabbing'; this.style.transform='rotate(-45deg) scale(1.1)'; this.style.boxShadow='0 4px 12px rgba(0,0,0,0.5)';" 
                   onmouseup="this.style.cursor='grab'; this.style.transform='rotate(-45deg) scale(1)'; this.style.boxShadow='0 3px 8px rgba(0,0,0,0.4)';"
                   onmouseleave="this.style.cursor='grab'; this.style.transform='rotate(-45deg) scale(1)'; this.style.boxShadow='0 3px 8px rgba(0,0,0,0.4)';">
                    <div style="
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%) rotate(45deg);
                        width: 8px;
                        height: 8px;
                        background-color: white;
                        border-radius: 50%;
                        box-shadow: inset 0 1px 2px rgba(0,0,0,0.2);
                    "></div>
                </div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 24],
                popupAnchor: [0, -24],
            });
        } catch (error) {
            console.error("Error creating custom marker icon:", error);
            return undefined;
        }
    }, [type]);

    useEffect(() => {
        console.log(`🔧 DraggableMarker useEffect - ${type} at`, position);
    }, [position, type]);

    const eventHandlers = {
        dragstart: (e: any) => {
            console.log(`🚀 DraggableMarker DRAGSTART: ${type}`, e.target.getLatLng());
            onDragStart(type, index);
        },
        dragend: (e: any) => {
            console.log(`🏁 DraggableMarker DRAGEND: ${type}`, e.target.getLatLng());
            onDragEnd(e, type, index);
        },
        drag: (e: any) => {
            console.log(`🎯 DraggableMarker DRAG: ${type}`, e.target.getLatLng());
        },
        click: (e: any) => {
            console.log(`👆 DraggableMarker CLICK: ${type} - draggable:`, e.target.options.draggable);
        },
        mousedown: (e: any) => {
            console.log(`⬇️ DraggableMarker MOUSEDOWN: ${type}`);
        },
        add: (e: any) => {
            console.log(`➕ DraggableMarker ADDED: ${type} with draggable:`, e.target.options.draggable);

            // Force enable dragging if it's not enabled
            if (!e.target.options.draggable) {
                console.log(`🔧 Manually enabling dragging for ${type} marker`);
                e.target.options.draggable = true;
                if (e.target.dragging) {
                    e.target.dragging.enable();
                }
            }
        }
    };

    return (
        <Marker
            position={position}
            draggable={true}
            riseOnHover={true}
            icon={customIcon}
            eventHandlers={eventHandlers}
        >
            <Popup>
                <div className="font-semibold capitalize text-gray-900">
                    {type} Point
                    {isDragging && (
                        <span className="text-blue-600 ml-2">(Dragging...)</span>
                    )}
                </div>
                <div className="text-sm text-gray-600">{name}</div>
                <div className="text-xs text-gray-500 mt-1">
                    🖱️ Click and drag to reposition this pin
                </div>
                <div className="text-xs text-green-600 mt-1">
                    ✅ Static component (not dynamic)
                </div>
            </Popup>
        </Marker>
    );
};

export default DraggableMarker;