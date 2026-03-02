import { Plus, Minus, NavigationArrow } from "@phosphor-icons/react";
import { useMapStore } from "../../store/useMapStore"; // Import the store

export default function MapControls() {
  // Grab the functions we need
  const { zoomIn, zoomOut, reset } = useMapStore();

  return (
    <div className="absolute right-4 bottom-[220px] flex flex-col gap-3 z-40">
      
      <div className="glass-panel flex flex-col overflow-hidden !rounded-xl !p-0">
        <button 
          onClick={zoomIn} // Attach Zoom In
          className="p-3 hover:bg-black/5 active:bg-black/10 transition-colors border-b border-black/5 flex items-center justify-center"
        >
          <Plus size={20} weight="bold" className="text-inmaps-concrete" />
        </button>
        <button 
          onClick={zoomOut} // Attach Zoom Out
          className="p-3 hover:bg-black/5 active:bg-black/10 transition-colors flex items-center justify-center"
        >
          <Minus size={20} weight="bold" className="text-inmaps-concrete" />
        </button>
      </div>
      
      <button 
        onClick={reset} // Attach Recenter
        className="glass-panel !p-3 flex items-center justify-center hover:bg-black/5 active:bg-black/10 transition-colors !rounded-xl"
      >
        <NavigationArrow size={20} weight="fill" className="text-inmaps-active-route" />
      </button>

    </div>
  );
}