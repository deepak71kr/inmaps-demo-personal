import { 
  MapPin, MagnifyingGlass, Toilet, Coffee, Drop, 
  NavigationArrow, ArrowElbowRightUp, ArrowElbowLeftUp, CheckCircle 
} from "@phosphor-icons/react";
import { useMapStore } from "../../store/useMapStore";

export default function BottomSheet() {
  const { 
    activeRoute, directions, currentStepIndex, setCurrentStep, 
    clearRoute, searchQuery, searchResults, setSearchQuery, 
    selectRoom, setTransform, mapBounds
  } = useMapStore();

  // Helper to Auto-Pan the map when clicking a step
 // Helper to Auto-Pan the map when clicking a step
  const handleStepClick = (index: number) => {
    setCurrentStep(index);
    const step = directions[index];
    
    // Algebra to center the map on the clicked step
    if (mapBounds) {
      const BASE_SCALE = 14;
      const mapWidth = (mapBounds.mapMaxX - mapBounds.mapMinX) * BASE_SCALE;
      const mapHeight = (mapBounds.mapMaxY - mapBounds.mapMinY) * BASE_SCALE;
      
      // PERFECTED PANNING MATH:
      // Accounts for the map's bounding box offset and the inverted Y-axis
      const targetX = (mapWidth / 2) + (mapBounds.mapMinX * BASE_SCALE) - (step.x * BASE_SCALE);
      const targetY = (mapHeight / 2) - ((mapBounds.mapMaxY - step.y) * BASE_SCALE);
      
      setTransform(targetX, targetY);
    }
  };

  return (
    <div className="absolute bottom-0 left-0 w-full p-4 z-50 pointer-events-none">
      <div className="glass-panel p-5 flex flex-col gap-4 shadow-2xl transition-all duration-300 pointer-events-auto">
        
        {/* --- ROUTING HUD --- */}
        {activeRoute ? (
          <div className="flex flex-col gap-3 animate-fade-in">
            <div className="flex items-center justify-between border-b border-black/5 pb-3">
              <div className="flex items-center gap-3">
                <div className="bg-inmaps-active-route/10 p-2 rounded-full text-inmaps-active-route">
                  <NavigationArrow size={24} weight="fill" className="rotate-45" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-inmaps-concrete leading-tight">Navigation Preview</h3>
                  <p className="text-sm text-inmaps-glass font-medium">Click steps to preview route</p>
                </div>
              </div>
              <button onClick={clearRoute} className="bg-red-50 text-red-600 px-4 py-2 rounded-full font-bold text-sm hover:bg-red-100 transition-colors">
                End
              </button>
            </div>

            {/* INTERACTIVE TIMELINE */}
            <div className="max-h-56 overflow-y-auto no-scrollbar flex flex-col pt-2 relative">
              {/* The vertical connector line behind the icons */}
              <div className="absolute left-[15px] top-6 bottom-6 w-0.5 bg-black/10 z-0"></div>

              {directions.map((step, idx) => {
                const isPast = idx < currentStepIndex;
                const isActive = idx === currentStepIndex;
                
                return (
                  <button 
                    key={idx} 
                    onClick={() => handleStepClick(idx)}
                    className={`relative z-10 flex items-center gap-4 py-3 px-2 rounded-xl transition-all text-left
                      ${isActive ? 'bg-inmaps-active-route/5' : 'hover:bg-black/5'}
                    `}
                  >
                    {/* The Icon Node */}
                    <div className="bg-white rounded-full">
                      {isPast ? (
                        <CheckCircle size={22} weight="fill" className="text-gray-400" />
                      ) : isActive ? (
                        <div className="w-[22px] h-[22px] rounded-full border-4 border-inmaps-active-route bg-white shadow-md shadow-inmaps-active-route/30"></div>
                      ) : (
                        <div className="w-[22px] h-[22px] rounded-full border-2 border-gray-300 bg-white"></div>
                      )}
                    </div>

                    {/* The Instruction Text (Notice we use step.text here!) */}
                    <div className="flex-1">
                      <span className={`font-semibold block ${
                        isPast ? 'text-gray-400' : isActive ? 'text-inmaps-active-route text-lg' : 'text-inmaps-concrete'
                      }`}>
                        {step.text}
                      </span>
                    </div>

                    {/* Turn Icons (Also using step.text here) */}
                    {!isPast && step.text.includes("Left") && <ArrowElbowLeftUp size={20} className={isActive ? 'text-inmaps-active-route' : 'text-gray-400'} />}
                    {!isPast && step.text.includes("Right") && <ArrowElbowRightUp size={20} className={isActive ? 'text-inmaps-active-route' : 'text-gray-400'} />}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          
        /* --- SEARCH HUD --- */
          <>
            <div className="flex items-center gap-2 text-inmaps-concrete font-medium">
              <MapPin size={20} weight="fill" className="text-inmaps-active-route" />
              <span>You are at: <span className="font-bold">Main Entrance</span></span>
            </div>
            
            <div className="relative flex flex-col w-full">
              <div className="relative flex items-center w-full z-20">
                <MagnifyingGlass size={20} className="absolute left-3 text-inmaps-glass" weight="bold" />
                <input 
                  type="text" 
                  placeholder="Search for a room or category..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-inmaps-active-route/50 transition-all text-inmaps-concrete placeholder:text-inmaps-glass"
                />
              </div>

              {searchResults.length > 0 && (
                <div className="absolute bottom-full mb-2 left-0 w-full max-h-48 overflow-y-auto bg-white/95 backdrop-blur-md border border-black/10 rounded-xl shadow-lg z-10 no-scrollbar">
                  {searchResults.map((room) => (
                    <button
                      key={room.roomId}
                      onClick={() => { selectRoom(room); setSearchQuery(''); }}
                      className="w-full text-left px-4 py-3 border-b border-black/5 hover:bg-black/5 transition-colors flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-inmaps-concrete">{room.name}</p>
                        <p className="text-xs text-inmaps-glass capitalize">{room.type}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button onClick={() => setSearchQuery('office')} className="flex items-center gap-1.5 px-4 py-2 bg-inmaps-office/20 text-inmaps-office rounded-full text-sm font-semibold shrink-0 transition-transform active:scale-95">
                <Drop size={16} weight="bold" /> Offices
              </button>
              <button onClick={() => setSearchQuery('lab')} className="flex items-center gap-1.5 px-4 py-2 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold shrink-0 transition-transform active:scale-95">
                <Coffee size={16} weight="bold" /> Labs
              </button>
              <button onClick={() => setSearchQuery('storage')} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full text-sm font-semibold shrink-0 transition-transform active:scale-95">
                <Toilet size={16} weight="bold" /> Storage
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}