import { X, Info, Phone, ChatText, Moon } from "@phosphor-icons/react";

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SidebarDrawer({ isOpen, onClose }: SidebarDrawerProps) {
  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={onClose}
      />
      <div 
        className={`fixed top-0 left-0 h-full w-72 bg-inmaps-corridor shadow-2xl z-[70] transform transition-transform duration-300 flex flex-col ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-black/5">
          <h2 className="text-xl font-bold text-inmaps-concrete">InMaps</h2>
          <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full transition-colors">
            <X size={20} weight="bold" className="text-inmaps-concrete" />
          </button>
        </div>
        <div className="flex-1 p-4 flex flex-col gap-2">
          <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 text-left text-inmaps-concrete font-medium transition-colors">
            <Info size={20} className="text-inmaps-glass" /> About BIT
          </button>
          <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 text-left text-inmaps-concrete font-medium transition-colors">
            <Phone size={20} className="text-inmaps-glass" /> Contact BIT
          </button>
          <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 text-left text-inmaps-concrete font-medium transition-colors">
            <ChatText size={20} className="text-inmaps-glass" /> Send Feedback
          </button>
          <button className="flex items-center gap-3 p-3 rounded-xl hover:bg-black/5 text-left text-inmaps-concrete font-medium transition-colors">
            <Info size={20} className="text-inmaps-glass" /> About Us
          </button>
        </div>
        <div className="p-5 border-t border-black/5">
          <button className="flex items-center gap-3 w-full p-3 rounded-xl bg-black/5 hover:bg-black/10 text-left text-inmaps-concrete font-medium transition-colors">
            <Moon size={20} weight="fill" /> Dark Mode
          </button>
        </div>
      </div>
    </>
  );
}