import { create } from 'zustand';

export type Point = [number, number];
export type Edge = [Point, Point];
export interface Room {
  roomId: number;
  name: string;
  color: string;
  type: string;
  capacity?: number;
  entryNode?: string;
  edges: Edge[];
  glassEdges?: Edge[];
}

export interface MapBounds {
  mapMinX: number; mapMaxX: number; mapMinY: number; mapMaxY: number;
}

// New type for our route steps
export interface RouteStep {
  id: string;
  x: number;
  y: number;
}

interface MapState {
  x: number; y: number; scale: number;
  mapData: Room[] | null; mapBounds: MapBounds | null; isLoading: boolean; error: string | null;
  selectedRoom: Room | null; userLocationNode: string; 
  
  // --- NEW: Routing State ---
  activeRoute: RouteStep[] | null;
  isRouting: boolean;
  
  setTransform: (x: number, y: number) => void;
  zoomIn: () => void; zoomOut: () => void; reset: () => void;
  fetchMapData: () => Promise<void>;
  selectRoom: (room: Room | null) => void;
  
  // --- NEW: Routing Actions ---
  fetchRoute: (startNode: string, endNode: string) => Promise<void>;
  clearRoute: () => void;
}

export const useMapStore = create<MapState>((set) => ({
  x: 0, y: 0, scale: 1,
  mapData: null, mapBounds: null, isLoading: true, error: null,
  selectedRoom: null, 
  userLocationNode: "node_12_0", // Our simulated user position
  
  activeRoute: null,
  isRouting: false,
  
  setTransform: (x, y) => set({ x, y }),
  zoomIn: () => set((state) => ({ scale: Math.min(state.scale * 1.3, 5) })),
  zoomOut: () => set((state) => ({ scale: Math.max(state.scale / 1.3, 0.3) })),
  reset: () => set({ x: 0, y: 0, scale: 1, selectedRoom: null }),

  fetchMapData: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('http://localhost:5000/api/map');
      if (!response.ok) throw new Error('Failed to fetch map data');
      const floorData = await response.json();
      
      let mapMinX = Infinity, mapMaxX = -Infinity, mapMinY = Infinity, mapMaxY = -Infinity;
      floorData.rooms.forEach((room: Room) => {
        room.edges.forEach(edge => {
          mapMinX = Math.min(mapMinX, edge[0][0], edge[1][0]);
          mapMaxX = Math.max(mapMaxX, edge[0][0], edge[1][0]);
          mapMinY = Math.min(mapMinY, edge[0][1], edge[1][1]);
          mapMaxY = Math.max(mapMaxY, edge[0][1], edge[1][1]);
        });
      });

      set({ mapData: floorData.rooms, mapBounds: { mapMinX, mapMaxX, mapMinY, mapMaxY }, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  selectRoom: (room) => set({ selectedRoom: room }),

  // --- NEW: Fetch the Route ---
  fetchRoute: async (startNode, endNode) => {
    set({ isRouting: true });
    try {
      const response = await fetch(`http://localhost:5000/api/map/route?start=${startNode}&end=${endNode}`);
      if (!response.ok) throw new Error('Route not found');
      
      const data = await response.json();
      if (data.success) {
        set({ activeRoute: data.path, isRouting: false, selectedRoom: null }); // Clear selection when routing starts
      }
    } catch (error) {
      console.error("Routing error:", error);
      set({ isRouting: false, activeRoute: null });
    }
  },

  clearRoute: () => set({ activeRoute: null })
}));