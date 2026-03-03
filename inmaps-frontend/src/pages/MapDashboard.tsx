import { useState } from "react";
import HeaderBar from "../components/layout/HeaderBar";
import SidebarDrawer from "../components/layout/SidebarDrawer";
import BottomSheet from "../components/ui/BottomSheet";
import MapControls from "../components/map/MapControls";
import CanvasMapEngine from "../components/map/CanvasMapEngine";
import RoomDetailCard from "../components/ui/RoomDetailCard"; // <-- Import it

export default function MapDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="relative w-full h-[100dvh] bg-inmaps-corridor overflow-hidden font-sans">
      <HeaderBar onMenuClick={() => setIsSidebarOpen(true)} />
      
      <SidebarDrawer 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      <div className="absolute inset-0 z-0">
        <CanvasMapEngine />
      </div>

      <MapControls />
      
      {/* --- ADD THE CARD HERE --- */}
      <RoomDetailCard />

      <BottomSheet />
    </div>
  );
}