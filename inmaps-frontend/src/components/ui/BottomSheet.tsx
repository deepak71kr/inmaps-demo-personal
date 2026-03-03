import { MapPin, MagnifyingGlass, Toilet, Coffee, Drop, X, PersonSimpleWalk } from "@phosphor-icons/react";
import { useMapStore } from "../../store/useMapStore";

export default function BottomSheet() {
  const { activeRoute, clearRoute } = useMapStore();

  return (
    <div className="absolute bottom-0 left-0 w-full p-4 z-50">
      <div className="glass-panel p-5 flex flex-col gap-4 shadow-2xl transition-all duration-300">
        
        {/* IF WE HAVE AN ACTIVE ROUTE: SHOW NAVIGATION HUD */}
        {activeRoute ? (
          <div className="flex flex-col gap-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-inmaps-active-route/10 p-2 rounded-full text-inmaps-active-route">
                  <PersonSimpleWalk size={24} weight="fill" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-inmaps-concrete leading-tight">Follow the blue line</h3>
                  <p className="text-sm text-inmaps-glass font-medium">Estimated time: 2 mins</p>
                </div>
              </div>
              <button 
                onClick={clearRoute}
                className="bg-red-50 text-red-600 px-4 py-2 rounded-full font-bold text-sm hover:bg-red-100 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          
        /* OTHERWISE: SHOW DEFAULT SEARCH UI */
          <>
            <div className="flex items-center gap-2 text-inmaps-concrete font-medium">
              <MapPin size={20} weight="fill" className="text-inmaps-active-route" />
              <span>You are at: <span className="font-bold">Main Lobby</span></span>
            </div>
            
            <div className="relative flex items-center w-full">
              <MagnifyingGlass size={20} className="absolute left-3 text-inmaps-glass" weight="bold" />
              <input 
                type="text" 
                placeholder="Where to?" 
                className="w-full bg-black/5 border border-black/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-inmaps-active-route/50 transition-all text-inmaps-concrete placeholder:text-inmaps-glass"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button className="flex items-center gap-1.5 px-4 py-2 bg-inmaps-washroom text-emerald-800 rounded-full text-sm font-semibold shrink-0">
                <Toilet size={16} weight="bold" /> Restroom
              </button>
              <button className="flex items-center gap-1.5 px-4 py-2 bg-inmaps-classroom text-amber-800 rounded-full text-sm font-semibold shrink-0">
                <Coffee size={16} weight="bold" /> Cafe
              </button>
              <button className="flex items-center gap-1.5 px-4 py-2 bg-inmaps-office text-blue-800 rounded-full text-sm font-semibold shrink-0">
                <Drop size={16} weight="bold" /> Water
              </button>
            </div>
          </>
        )}
        
      </div>
    </div>
  );
}