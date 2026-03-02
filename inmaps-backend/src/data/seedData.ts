// src/data/seedData.ts

// The robust room data from Phase 2
export const roomsData = [
  { roomId: 0, name: "Room 0", color: "#00ffcc", type: "office", capacity: 4, edges: [[[0, 0], [0, 10]], [[0, 10], [10, 10]], [[10, 0], [0, 0]], [[10, 10], [10, 0]]], glassEdges: [[[0, 10], [10, 10]]] },
  { roomId: 1, name: "North Staircase", color: "#aaaaaa", type: "staircase", capacity: 10, edges: [[[10, 0], [10, 10]], [[10, 10], [15, 10]], [[15, 10], [15, 0]], [[15, 0], [10, 0]]], glassEdges: [] },
  { roomId: 2, name: "Room 2", color: "#a747eb", type: "office", capacity: 6, edges: [[[15, 0], [15, 10]], [[15, 10], [25, 10]], [[25, 10], [25, 0]], [[25, 0], [15, 0]]], glassEdges: [] },
  { roomId: 3, name: "Room 3", color: "#ebd847", type: "office", capacity: 6, edges: [[[25, 10], [25, 0]], [[25, 0], [35, 0]], [[35, 10], [25, 10]], [[35, 0], [35, 10]]], glassEdges: [] },
  { roomId: 4, name: "Glass Conference Room", color: "#47cfeb", type: "conference", capacity: 20, edges: [[[35, 0], [35, 10]], [[35, 10], [40, 10]], [[40, 10], [40, 0]], [[40, 0], [35, 0]]], glassEdges: [[[35, 10], [40, 10]], [[40, 10], [40, 0]]] },
  { roomId: 5, name: "Room 5", color: "#eb479e", type: "office", capacity: 3, edges: [[[40, 0], [50, 0]], [[50, 0], [50, 10]], [[50, 10], [40, 10]], [[40, 10], [40, 0]]], glassEdges: [] },
  { roomId: 6, name: "Main Corridor", color: "#f9fafb", type: "corridor", capacity: 100, edges: [[[0, 10], [50, 10]], [[50, 10], [50, 15]], [[50, 15], [0, 15]], [[0, 15], [0, 10]]], glassEdges: [] },
  { roomId: 7, name: "Male Washroom", color: "#dcfce7", type: "washroom", capacity: 5, edges: [[[0, 20], [10, 20]], [[10, 20], [10, 30]], [[10, 30], [0, 30]], [[0, 30], [0, 20]]], glassEdges: [] },
  { roomId: 8, name: "Female Washroom", color: "#dcfce7", type: "washroom", capacity: 5, edges: [[[0, 30], [10, 30]], [[10, 30], [10, 40]], [[10, 40], [0, 40]], [[0, 40], [0, 30]]], glassEdges: [] },
  { roomId: 9, name: "Main Elevator", color: "#fbbf24", type: "elevator", capacity: 8, edges: [[[0, 40], [15, 40]], [[15, 40], [15, 50]], [[15, 50], [0, 50]], [[0, 50], [0, 40]]], glassEdges: [] },
  { roomId: 10, name: "Room 10", color: "#dd47eb", type: "office", capacity: 2, edges: [[[10, 0], [15, 0]]], glassEdges: [] },
  { roomId: 11, name: "Room 11", color: "#c7eb47", type: "office", capacity: 2, edges: [[[35, 0], [40, 0]]], glassEdges: [] },
  { roomId: 12, name: "Room 12", color: "#4799eb", type: "storage", capacity: 1, edges: [[[50, 10], [50, 15]]], glassEdges: [] },
  { roomId: 13, name: "Room 13", color: "#eb4768", type: "office", capacity: 8, edges: [[[50, 15], [40, 15]], [[40, 15], [40, 25]], [[40, 25], [50, 25]], [[50, 25], [50, 15]]], glassEdges: [] },
  { roomId: 14, name: "Room 14", color: "#47eb55", type: "office", capacity: 8, edges: [[[40, 25], [40, 35]], [[50, 35], [50, 25]], [[50, 25], [40, 25]], [[40, 35], [50, 35]]], glassEdges: [] },
  { roomId: 15, name: "Server Room", color: "#9ca3af", type: "server_room", capacity: 2, edges: [[[40, 15], [35, 15]], [[35, 15], [35, 25]], [[35, 25], [40, 25]], [[40, 25], [40, 15]]], glassEdges: [] },
  { roomId: 16, name: "South Staircase", color: "#aaaaaa", type: "staircase", capacity: 10, edges: [[[50, 25], [60, 25]], [[60, 25], [60, 35]], [[60, 35], [50, 35]], [[50, 35], [50, 25]]], glassEdges: [] },
  { roomId: 17, name: "Room 17", color: "#47ebe5", type: "office", capacity: 4, edges: [[[50, 35], [40, 35]], [[40, 35], [40, 45]], [[40, 45], [50, 45]], [[50, 45], [50, 35]]], glassEdges: [] },
  { roomId: 18, name: "Room 18", color: "#eb47c2", type: "storage", capacity: 1, edges: [[[50, 45], [50, 50]]], glassEdges: [] },
  { roomId: 19, name: "Room 19", color: "#91eb47", type: "office", capacity: 6, edges: [[[50, 50], [40, 50]], [[40, 50], [40, 60]], [[50, 60], [40, 60]], [[50, 60], [50, 50]]], glassEdges: [[[40, 50], [40, 60]]] },
  { roomId: 20, name: "Room 20", color: "#4763eb", type: "office", capacity: 5, edges: [[[40, 60], [30, 60]], [[30, 60], [30, 50]], [[30, 50], [40, 50]], [[40, 60], [40, 50]]], glassEdges: [] },
  { roomId: 21, name: "Room 21", color: "#eb5d47", type: "office", capacity: 5, edges: [[[30, 50], [20, 50]], [[20, 50], [20, 60]], [[20, 60], [30, 60]], [[30, 60], [30, 50]]], glassEdges: [] },
  { roomId: 22, name: "Room 22", color: "#47eb8b", type: "office", capacity: 2, edges: [[[20, 60], [15, 60]]], glassEdges: [] },
  { roomId: 23, name: "Room 23", color: "#bc47eb", type: "office", capacity: 4, edges: [[[15, 60], [0, 60]], [[0, 60], [0, 50]], [[0, 50], [15, 50]], [[15, 50], [15, 60]]], glassEdges: [] },
  { roomId: 24, name: "Room 24", color: "#ebeb47", type: "lab", capacity: 12, edges: [[[15, 40], [15, 30]], [[15, 30], [25, 30]], [[25, 30], [25, 40]], [[25, 40], [15, 40]]], glassEdges: [] },
  { roomId: 25, name: "Room 25", color: "#47baeb", type: "lab", capacity: 12, edges: [[[15, 30], [15, 20]], [[15, 20], [25, 20]], [[25, 20], [25, 30]], [[25, 30], [15, 30]]], glassEdges: [] },
  { roomId: 26, name: "Room 26", color: "#eb478b", type: "office", capacity: 3, edges: [[[10, 30], [10, 20]], [[10, 20], [15, 20]], [[15, 20], [15, 30]], [[15, 30], [10, 30]]], glassEdges: [] },
  { roomId: 27, name: "Room 27", color: "#5aeb47", type: "office", capacity: 3, edges: [[[30, 30], [30, 20]], [[30, 20], [35, 20]], [[35, 20], [35, 30]], [[35, 30], [30, 30]]], glassEdges: [] },
  { roomId: 28, name: "Cafeteria", color: "#fef3c7", type: "cafeteria", capacity: 50, edges: [[[25, 20], [30, 20]], [[30, 20], [30, 40]], [[30, 40], [25, 40]], [[25, 40], [25, 20]]], glassEdges: [[[25, 20], [30, 20]]] }
];

// The walkable corridor paths you provided
export const pathEdges = [
  [[5, 15], [38, 15]], [[38, 15], [38, 45]], [[5, 45], [5, 15]], 
  [[5, 45], [35, 45]], [[35, 45], [35, 50]], [[21, 45], [21, 50]], 
  [[13, 45], [13, 50]], [[11, 45], [11, 30]], [[13, 20], [13, 15]], 
  [[23, 20], [23, 15]], [[25, 37], [38, 37]], [[38, 42], [40, 42]], 
  [[38, 33], [40, 33]], [[8, 10], [8, 15]], [[21, 15], [21, 10]], 
  [[27, 15], [27, 10]], [[35, 48], [43, 48]], [[43, 48], [43, 50]], 
  [[17, 45], [17, 60]], [[43, 48], [50, 48]], [[12, 15], [12, 0]], 
  [[38, 15], [38, 0]], [[38, 17], [40, 17]], [[38, 13], [50, 13]], 
  [[46, 13], [46, 10]]
];