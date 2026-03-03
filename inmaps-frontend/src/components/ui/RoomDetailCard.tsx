import { X, Users, Door, NavigationArrow } from "@phosphor-icons/react";
import { useMapStore } from "../../store/useMapStore";

export default function RoomDetailCard() {
  const { selectedRoom, selectRoom, x, y, scale, mapBounds, fetchRoute, userLocationNode } = useMapStore();

  if (!selectedRoom || !mapBounds) return null;

  let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
  selectedRoom.edges.forEach(edge => {
    rMinX = Math.min(rMinX, edge[0][0], edge[1][0]);
    rMaxX = Math.max(rMaxX, edge[0][0], edge[1][0]);
    rMinY = Math.min(rMinY, edge[0][1], edge[1][1]);
    rMaxY = Math.max(rMaxY, edge[0][1], edge[1][1]);
  });
  
  const mapGridX = (rMinX + rMaxX) / 2;
  const mapGridY = (rMinY + rMaxY) / 2;

  // --- MATH FIX: Forward Algebra for First Quadrant ---
  const BASE_SCALE = 14;
  const { mapMinX, mapMaxX, mapMinY, mapMaxY } = mapBounds;
  
  // Convert math Y back to visual Y for the UI
  const visualGridY = mapMaxY - mapGridY; 
  
  const canvasWidth = window.innerWidth;
  const canvasHeight = window.innerHeight;

  const mapWidth = (mapMaxX - mapMinX) * BASE_SCALE;
  const mapHeight = (mapMaxY - mapMinY) * BASE_SCALE;
  const baseOffsetX = (canvasWidth - mapWidth) / 2 - (mapMinX * BASE_SCALE);
  const baseOffsetY = (canvasHeight - mapHeight) / 2; // Offset fix for visual origin

  const screenX = baseOffsetX + x + mapWidth / 2 + (mapGridX * BASE_SCALE - mapWidth / 2) * scale;
  const screenY = baseOffsetY + y + mapHeight / 2 + (visualGridY * BASE_SCALE - mapHeight / 2) * scale;

  return (
    <div 
      className="absolute z-50 w-72 animate-fade-in pointer-events-auto"
      style={{
        left: `${screenX}px`,
        top: `${screenY}px`,
        transform: 'translate(-50%, -110%)' 
      }}
    >
      <div className="glass-panel p-5 flex flex-col gap-3 shadow-2xl">
        <div className="flex items-start justify-between border-b border-black/5 pb-3">
          <h3 className="font-bold text-lg text-inmaps-concrete leading-tight">{selectedRoom.name}</h3>
          <button onClick={() => selectRoom(null)} className="p-1 bg-black/5 hover:bg-black/10 rounded-full transition-colors text-inmaps-concrete">
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="flex flex-col gap-2 text-sm text-inmaps-concrete font-medium py-2">
          <div className="flex items-center gap-2">
            <Door size={18} className="text-inmaps-glass" />
            <span className="capitalize text-inmaps-glass">Type:</span> 
            <span className="capitalize">{selectedRoom.type.replace('_', ' ')}</span>
          </div>
          {selectedRoom.capacity && (
            <div className="flex items-center gap-2">
              <Users size={18} className="text-inmaps-glass" />
              <span className="text-inmaps-glass">Capacity:</span> 
              <span>{selectedRoom.capacity} People</span>
            </div>
          )}
        </div>

        <button 
          className={`mt-2 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all shadow-md 
            ${selectedRoom.entryNode 
              ? 'bg-inmaps-active-route text-white hover:opacity-90 active:scale-[0.98] shadow-inmaps-active-route/30' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
            }`}
          onClick={() => {
            if (selectedRoom.entryNode) {
              fetchRoute(userLocationNode, selectedRoom.entryNode);
            }
          }}
          disabled={!selectedRoom.entryNode}
        >
          <NavigationArrow size={20} weight={selectedRoom.entryNode ? "fill" : "regular"} />
          {selectedRoom.entryNode ? "Navigate Here" : "No Gate Assigned"}
        </button>

        <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white/90 backdrop-blur-md border-b border-r border-white/20 rotate-45"></div>
      </div>
    </div>
  );
}