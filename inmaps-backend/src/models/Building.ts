import mongoose, { Schema, Document } from 'mongoose';

export interface IBuilding extends Document {
  name: string;
  type: 'university' | 'hospital' | 'corporate' | 'transit' | 'commercial' | 'residential';
  location: {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
  bounds: {
    type: string;
    coordinates: number[][][]; // Polygon
  };
  floors: mongoose.Types.ObjectId[]; // References to Floor documents
  metadata: {
    opening_hours?: string;
    emergency_contact?: string;
  };
}

const BuildingSchema: Schema = new Schema({
  name: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['university', 'hospital', 'corporate', 'transit', 'commercial', 'residential'],
    required: true 
  },
  // GeoJSON Point for outdoor pin
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  // GeoJSON Polygon for outdoor geofence
  bounds: {
    type: { type: String, enum: ['Polygon'], default: 'Polygon' },
    coordinates: { type: [[[Number]]], required: true }
  },
  floors: [{ type: Schema.Types.ObjectId, ref: 'Floor' }],
  metadata: {
    opening_hours: { type: String },
    emergency_contact: { type: String }
  }
}, { timestamps: true });

// Index for geospatial queries (e.g., "Am I inside the campus bounds?")
BuildingSchema.index({ bounds: '2dsphere' });

export default mongoose.model<IBuilding>('Building', BuildingSchema);