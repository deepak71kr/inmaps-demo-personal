import { create } from 'zustand';

export type Point = [number, number];
export type Edge = [Point, Point];
export interface Room {
  roomId: number;
  name: string;
  color: string;
  type: string;
  capacity?: number;
  edges: Edge[];
  glassEdges?: Edge[];
}

interface MapState {
  x: number;
  y: number;
  scale: number;
  
  mapData: Room[] | null;
  isLoading: boolean;
  error: string | null;
  
  // --- NEW STATE FOR PHASE 3 ---
  selectedRoom: Room | null;
  userLocationNode: string; // Hardcoded start point for now
  
  setTransform: (x: number, y: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  
  fetchMapData: () => Promise<void>;
  
  // --- NEW ACTIONS ---
  selectRoom: (room: Room | null) => void;
}

export const useMapStore = create<MapState>((set) => ({
  x: 0,
  y: 0,
  scale: 1,
  
  mapData: null,
  isLoading: true,
  error: null,

  // Defaulting user location to the front door node (from our seed data)
  selectedRoom: null,
  userLocationNode: "node_5_15", 
  
  setTransform: (x, y) => set({ x, y }),
  zoomIn: () => set((state) => ({ scale: Math.min(state.scale * 1.3, 5) })),
  zoomOut: () => set((state) => ({ scale: Math.max(state.scale / 1.3, 0.3) })),
  reset: () => set({ x: 0, y: 0, scale: 1, selectedRoom: null }), // Clear selection on reset

  fetchMapData: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('http://localhost:5000/api/map');
      if (!response.ok) throw new Error('Failed to fetch map data');
      const floorData = await response.json();
      set({ mapData: floorData.rooms, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      console.error(error);
    }
  },

  selectRoom: (room) => set({ selectedRoom: room }),
}));