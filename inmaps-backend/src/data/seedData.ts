// src/data/seedData.ts

// The robust room data from Phase 2
export const roomsData = [
  { roomId: 0, name: "Room 0", color: "#00ffcc", type: "office", capacity: 4, entryNode: "node_8_10", edges: [[[0,0],[0,10]],[[0,10],[10,10]],[[10,0],[0,0]],[[10,10],[10,0]]], glassEdges: [[[0,10],[10,10]]] },
  { roomId: 1, name: "North Staircase", color: "#aaaaaa", type: "staircase", capacity: 10, entryNode: null, edges: [[[10,0],[10,10]],[[10,10],[15,10]],[[15,10],[15,0]],[[15,0],[10,0]]], glassEdges: [] },
  { roomId: 2, name: "Room 2", color: "#a747eb", type: "office", capacity: 6, entryNode: "node_21_10", edges: [[[15,0],[15,10]],[[15,10],[25,10]],[[25,10],[25,0]],[[25,0],[15,0]]], glassEdges: [] },
  { roomId: 3, name: "Room 3", color: "#ebd847", type: "office", capacity: 6, entryNode: "node_27_10", edges: [[[25,10],[25,0]],[[25,0],[35,0]],[[35,10],[25,10]],[[35,0],[35,10]]], glassEdges: [] },
  { roomId: 5, name: "Room 5", color: "#eb479e", type: "office", capacity: 3, entryNode: "node_46_10", edges: [[[40,0],[50,0]],[[50,0],[50,10]],[[50,10],[40,10]],[[40,10],[40,0]]], glassEdges: [] },
  { roomId: 10, name: "Room 10", color: "#dd47eb", type: "office", capacity: 2, entryNode: "node_12_0", edges: [[[10,0],[15,0]]], glassEdges: [] },
  { roomId: 11, name: "Room 11", color: "#c7eb47", type: "office", capacity: 2, entryNode: "node_38_0", edges: [[[35,0],[40,0]]], glassEdges: [] },
  { roomId: 12, name: "Room 12", color: "#4799eb", type: "storage", capacity: 1, entryNode: "node_50_13", edges: [[[50,10],[50,15]]], glassEdges: [] },
  { roomId: 13, name: "Room 13", color: "#eb4768", type: "office", capacity: 8, entryNode: "node_40_17", edges: [[[50,15],[40,15]],[[40,15],[40,25]],[[40,25],[50,25]],[[50,25],[50,15]]], glassEdges: [] },
  { roomId: 14, name: "Room 14", color: "#47eb55", type: "office", capacity: 8, entryNode: "node_40_33", edges: [[[40,25],[40,35]],[[50,35],[50,25]],[[50,25],[40,25]],[[40,35],[50,35]]], glassEdges: [] },
  { roomId: 17, name: "Room 17", color: "#47ebe5", type: "office", capacity: 4, entryNode: "node_40_42", edges: [[[50,35],[40,35]],[[40,35],[40,45]],[[40,45],[50,45]],[[50,45],[50,35]]], glassEdges: [] },
  { roomId: 18, name: "Room 18", color: "#eb47c2", type: "storage", capacity: 1, entryNode: "node_50_48", edges: [[[50,45],[50,50]]], glassEdges: [] },
  { roomId: 19, name: "Room 19", color: "#91eb47", type: "office", capacity: 6, entryNode: "node_43_50", edges: [[[50,50],[40,50]],[[40,50],[40,60]],[[50,60],[40,60]],[[50,60],[50,50]]], glassEdges: [[[40,50],[40,60]]] },
  { roomId: 20, name: "Room 20", color: "#4763eb", type: "office", capacity: 5, entryNode: "node_35_50", edges: [[[40,60],[30,60]],[[30,60],[30,50]],[[30,50],[40,50]],[[40,60],[40,50]]], glassEdges: [] },
  { roomId: 21, name: "Room 21", color: "#eb5d47", type: "office", capacity: 5, entryNode: "node_21_50", edges: [[[30,50],[20,50]],[[20,50],[20,60]],[[20,60],[30,60]],[[30,60],[30,50]]], glassEdges: [] },
  { roomId: 22, name: "Room 22", color: "#47eb8b", type: "office", capacity: 2, entryNode: "node_17_60", edges: [[[20,60],[15,60]]], glassEdges: [] },
  { roomId: 23, name: "Room 23", color: "#bc47eb", type: "office", capacity: 4, entryNode: "node_13_50", edges: [[[15,60],[0,60]],[[0,60],[0,50]],[[0,50],[15,50]],[[15,50],[15,60]]], glassEdges: [] },
  { roomId: 24, name: "Room 24", color: "#ebeb47", type: "lab", capacity: 12, entryNode: "node_25_37", edges: [[[15,40],[15,30]],[[15,30],[25,30]],[[25,30],[25,40]],[[25,40],[15,40]]], glassEdges: [] },
  { roomId: 25, name: "Room 25", color: "#47baeb", type: "lab", capacity: 12, entryNode: "node_23_20", edges: [[[15,30],[15,20]],[[15,20],[25,20]],[[25,20],[25,30]],[[25,30],[15,30]]], glassEdges: [] },
  { roomId: 26, name: "Room 26", color: "#eb478b", type: "office", capacity: 3, entryNode: "node_11_30", edges: [[[10,30],[10,20]],[[10,20],[15,20]],[[15,20],[15,30]],[[15,30],[10,30]]], glassEdges: [] }
];

// The walkable corridor paths you provided
export const pathEdges = [
  // --- HORIZONTAL CORRIDOR 1 (y = 15) chopped into intersections ---
  [[5, 15], [8, 15]],
  [[8, 15], [12, 15]],
  [[12, 15], [13, 15]],
  [[13, 15], [21, 15]],
  [[21, 15], [23, 15]],
  [[23, 15], [27, 15]],
  [[27, 15], [38, 15]],

  // --- HORIZONTAL CORRIDOR 2 (y = 45) chopped into intersections ---
  [[5, 45], [11, 45]],
  [[11, 45], [13, 45]],
  [[13, 45], [17, 45]],
  [[17, 45], [21, 45]],
  [[21, 45], [35, 45]],
  [[35, 45], [38, 45]],

  // --- VERTICAL CORRIDOR (x = 38) chopped into intersections ---
  [[38, 0], [38, 13]],
  [[38, 13], [38, 15]],
  [[38, 15], [38, 17]],
  [[38, 17], [38, 33]],
  [[38, 33], [38, 37]],
  [[38, 37], [38, 42]],
  [[38, 42], [38, 45]],

  // --- THE VERTICAL ROOM DROPS (Connecting doors to the corridors) ---
  [[5, 45], [5, 15]], 
  [[35, 45], [35, 50]], 
  [[21, 45], [21, 50]], 
  [[13, 45], [13, 50]], 
  [[11, 45], [11, 30]], 
  [[13, 20], [13, 15]], 
  [[23, 20], [23, 15]], 
  [[25, 37], [38, 37]], 
  [[38, 42], [40, 42]], 
  [[38, 33], [40, 33]], 
  [[8, 10], [8, 15]], 
  [[21, 15], [21, 10]], 
  [[27, 15], [27, 10]], 
  [[35, 48], [43, 48]], 
  [[43, 48], [43, 50]], 
  [[17, 45], [17, 60]], 
  [[43, 48], [50, 48]], 
  [[12, 15], [12, 0]], 
  [[38, 17], [40, 17]], 
  
  // --- MISC / GLUE EDGES ---
  [[38, 13], [46, 13]], 
  [[46, 13], [50, 13]],
  [[46, 13], [46, 10]]
];