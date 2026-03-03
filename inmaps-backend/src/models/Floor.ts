import mongoose, { Schema, Document } from 'mongoose';

// Reusable coordinate types
type Point = [number, number];
type Edge = [Point, Point];

export interface IFloor extends Document {
  building_id: mongoose.Types.ObjectId;
  level_index: number;
  alias: string;
  
  // Visuals & Logic (From Phase 2 robust data)
  rooms: {
    roomId: number;
    name: string;
    color: string;
    type: string; // 'office', 'staircase', 'washroom', etc.
    capacity?: number;
    entryNode: { type: String },
    edges: Edge[];
    glassEdges: Edge[];
  }[];

  // The "Brain" (For Floyd-Warshall pathfinding)
  navigation_graph: {
    // Logical intersections and room entries
    nodes: {
      id: string;
      x: number;
      y: number;
      type: 'normal' | 'room_entry' | 'junction' | 'stairs_up' | 'stairs_down' | 'elevator' | 'exit';
      amenity?: string; 
    }[];
    // Walkable paths connecting nodes (this will use your provided path data)
    edges: {
      source: string; // node ID
      target: string; // node ID
      weight: number; // distance/cost
      attributes?: string[]; // e.g., 'accessible', 'stairs'
      geometry?: Edge; // the literal visual path [ [x1,y1], [x2,y2] ] you provided
    }[];
  };
}

const FloorSchema: Schema = new Schema({
  building_id: { type: Schema.Types.ObjectId, ref: 'Building', required: true },
  level_index: { type: Number, required: true },
  alias: { type: String, required: true }, // e.g., "Ground Floor"

  rooms: [{
    roomId: { type: Number, required: true },
    name: { type: String, required: true },
    color: { type: String, required: true },
    type: { type: String, required: true },
    capacity: { type: Number },
    entryNode: { type: String },
    // Storing arrays of coordinate arrays: [[[x,y], [x,y]], ...]
    edges: { type: [[[Number]]], default: [] },
    glassEdges: { type: [[[Number]]], default: [] }
  }],

  navigation_graph: {
    nodes: [{
      id: { type: String, required: true },
      x: { type: Number, required: true },
      y: { type: Number, required: true },
      type: { 
        type: String, 
        enum: ['normal', 'room_entry', 'junction', 'stairs_up', 'stairs_down', 'elevator', 'ramp', 'exit'],
        default: 'normal'
      },
      amenity: { type: String }
    }],
    edges: [{
      source: { type: String, required: true },
      target: { type: String, required: true },
      weight: { type: Number, required: true }, // Used by Floyd-Warshall
      attributes: [{ type: String }],
      geometry: { type: [[Number]] } // The [ [x1, y1], [x2, y2] ] visual line
    }]
  }
}, { timestamps: true });

export default mongoose.model<IFloor>('Floor', FloorSchema);