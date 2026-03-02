import { List, CaretDown } from "@phosphor-icons/react";

interface HeaderBarProps {
  onMenuClick: () => void;
}

export default function HeaderBar({ onMenuClick }: HeaderBarProps) {
  return (
    <div className="absolute top-0 left-0 w-full p-4 z-50">
      <div className="glass-panel flex items-center justify-between px-4 py-3">
        <button onClick={onMenuClick} className="p-1 hover:bg-black/5 rounded-md transition-colors text-inmaps-concrete">
          <List size={24} weight="bold" />
        </button>
        <div className="font-bold text-lg text-inmaps-concrete">
          Just Scanned
        </div>
        <button className="flex items-center gap-1 bg-black/5 px-3 py-1.5 rounded-full text-sm font-medium hover:bg-black/10 transition-colors text-inmaps-concrete">
          Ground Floor
          <CaretDown size={14} weight="bold" />
        </button>
      </div>
    </div>
  );
}