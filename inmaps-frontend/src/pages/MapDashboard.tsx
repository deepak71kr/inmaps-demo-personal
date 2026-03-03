import { useState, useEffect } from "react";
import HeaderBar from "../components/layout/HeaderBar";
import SidebarDrawer from "../components/layout/SidebarDrawer";
import BottomSheet from "../components/ui/BottomSheet";
import MapControls from "../components/map/MapControls";
import CanvasMapEngine from "../components/map/CanvasMapEngine";
import RoomDetailCard from "../components/ui/RoomDetailCard"; 
import { useMapStore } from "../store/useMapStore";

export default function MapDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { setUserLocationNode } = useMapStore();

  // --- THE QR CODE SIMULATOR ---
  useEffect(() => {
    // Read the URL parameters
    const params = new URLSearchParams(window.location.search);
    const scannedNode = params.get('scan');
    
    // If a QR code was scanned, update our global location!
    if (scannedNode) {
      setUserLocationNode(scannedNode);
      console.log(`📍 QR Scan Detected! You are now at: ${scannedNode}`);
    }
  }, []);

  return (
    <div className="relative w-full h-[100dvh] bg-inmaps-corridor overflow-hidden font-sans">
      <HeaderBar onMenuClick={() => setIsSidebarOpen(true)} />
      <SidebarDrawer isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="absolute inset-0 z-0">
        <CanvasMapEngine />
      </div>

      <MapControls />
      <RoomDetailCard />
      <BottomSheet />
    </div>
  );
}