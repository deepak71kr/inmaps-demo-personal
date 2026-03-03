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

export interface RouteInstruction {
  text: string;
  nodeIndex: number; // Where this step occurs in the activeRoute array
  x: number;
  y: number;
}

export interface MapBounds {
  mapMinX: number; 
  mapMaxX: number; 
  mapMinY: number; 
  mapMaxY: number;
}

export interface RouteStep {
  id: string;
  x: number;
  y: number;
}

interface MapState {
  // --- Core Map Transforms ---
  x: number;
  y: number;
  scale: number;
  
  // --- Map Data ---
  mapData: Room[] | null;
  mapBounds: MapBounds | null;
  isLoading: boolean;
  error: string | null;
  
  // --- Interaction State ---
  selectedRoom: Room | null;
  userLocationNode: string; 
  
  // --- Search State ---
  searchQuery: string;
  searchResults: Room[];
  
  // --- Routing State ---
  activeRoute: RouteStep[] | null;
  isRouting: boolean;
  directions: RouteInstruction[]; // FIXED: Now uses the rich objects
  currentStepIndex: number; 
  
  // --- Actions ---
  setCurrentStep: (index: number) => void;
  setTransform: (x: number, y: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  fetchMapData: () => Promise<void>;
  selectRoom: (room: Room | null) => void;
  setSearchQuery: (query: string) => void;
  fetchRoute: (startNode: string, endNode: string) => Promise<void>;
  clearRoute: () => void;
  setUserLocationNode: (nodeId: string) => void;
}

// FIXED: Added `get` to the Zustand creator arguments
export const useMapStore = create<MapState>((set, get) => ({
  // --- Initial State ---
  x: 0,
  y: 0,
  scale: 1,
  
  mapData: null,
  mapBounds: null,
  isLoading: true,
  error: null,
  
  selectedRoom: null,
  userLocationNode: "node_12_0", 
  
  searchQuery: "",
  searchResults: [],
  
  activeRoute: null,
  isRouting: false,
  directions: [], 
  currentStepIndex: 0,
  
  // --- Transform Actions ---
  setCurrentStep: (index) => set({ currentStepIndex: index }),
  setTransform: (x, y) => set({ x, y }),
  zoomIn: () => set((state) => ({ scale: Math.min(state.scale * 1.3, 5) })),
  zoomOut: () => set((state) => ({ scale: Math.max(state.scale / 1.3, 0.3) })),
  setUserLocationNode: (nodeId) => set({ userLocationNode: nodeId }),
  reset: () => set({ 
    x: 0, 
    y: 0, 
    scale: 1, 
    selectedRoom: null,
    searchQuery: "",
    searchResults: [],
    activeRoute: null,
    directions: [],
    currentStepIndex: 0
  }),

  // --- Map Data Action ---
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

      set({ 
        mapData: floorData.rooms, 
        mapBounds: { mapMinX, mapMaxX, mapMinY, mapMaxY }, 
        isLoading: false 
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  // --- Interaction & Search Actions ---
  selectRoom: (room) => set({ selectedRoom: room }),
  setSearchQuery: (query) => set((state) => {
    if (!query.trim() || !state.mapData) {
      return { searchQuery: query, searchResults: [] };
    }
    const lowerQuery = query.toLowerCase();
    const results = state.mapData.filter(room => 
      room.name.toLowerCase().includes(lowerQuery) || 
      room.type.toLowerCase().includes(lowerQuery)
    );
    return { searchQuery: query, searchResults: results };
  }),

  // --- Routing Actions ---
  fetchRoute: async (startNode, endNode) => {
    set({ isRouting: true });
    try {
      const response = await fetch(`http://localhost:5000/api/map/route?start=${startNode}&end=${endNode}`);
      if (!response.ok) throw new Error('Route not found');
      
      const data = await response.json();
      if (data.success) {
        const path = data.path;
        const currentMapData = get().mapData; // Now valid because we added `get`
        
        const MAJOR_CORNER_NODES = ["node_5_15", "node_38_15", "node_5_45", "node_38_45"];

        const getNearestRoomName = (px: number, py: number) => {
          if (!currentMapData) return "the corner";
          let closestName = "the corner";
          let minDist = Infinity;
          currentMapData.forEach(room => {
            if (!room.edges || room.edges.length === 0) return;
            let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
            room.edges.forEach(edge => {
              rMinX = Math.min(rMinX, edge[0][0], edge[1][0]); rMaxX = Math.max(rMaxX, edge[0][0], edge[1][0]);
              rMinY = Math.min(rMinY, edge[0][1], edge[1][1]); rMaxY = Math.max(rMaxY, edge[0][1], edge[1][1]);
            });
            const cx = (rMinX + rMaxX) / 2; const cy = (rMinY + rMaxY) / 2;
            const dist = Math.sqrt(Math.pow(cx - px, 2) + Math.pow(cy - py, 2));
            if (dist < minDist) { minDist = dist; closestName = room.name; }
          });
          return closestName;
        };

        const dirs: RouteInstruction[] = [];
        
        dirs.push({ text: "Start from your location", nodeIndex: 0, x: path[0].x, y: path[0].y });
        
        for (let i = 0; i < path.length - 2; i++) {
          const p1 = path[i]; const p2 = path[i+1]; const p3 = path[i+2];

          if (MAJOR_CORNER_NODES.includes(p2.id)) {
            const crossProduct = ((p2.x - p1.x) * (p3.y - p2.y)) - ((p2.y - p1.y) * (p3.x - p2.x));
            if (crossProduct !== 0) {
              const turnDir = crossProduct > 0 ? "Left" : "Right";
              const landmarkRoom = getNearestRoomName(p2.x, p2.y);
              dirs.push({ text: `Turn ${turnDir} at ${landmarkRoom}`, nodeIndex: i + 1, x: p2.x, y: p2.y });
            }
          }
        }
        
        const dest = path[path.length - 1];
        dirs.push({ text: "Arrive at destination", nodeIndex: path.length - 1, x: dest.x, y: dest.y });

        set({ activeRoute: path, directions: dirs, currentStepIndex: 0, isRouting: false, selectedRoom: null });
      }
    } catch (error) {
      console.error("Routing error:", error);
      set({ isRouting: false, activeRoute: null, directions: [], currentStepIndex: 0 });
    }
  },

  clearRoute: () => set({ activeRoute: null, directions: [], currentStepIndex: 0 })
}));