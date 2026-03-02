import { MapPin, MagnifyingGlass, Toilet, Coffee, Drop } from "@phosphor-icons/react";

export default function BottomSheet() {
  return (
    <div className="absolute bottom-0 left-0 w-full p-4 z-50">
      <div className="glass-panel p-5 flex flex-col gap-4">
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
      </div>
    </div>
  );
}