import mongoose, { Schema, Document } from 'mongoose';

export interface IQrTag extends Document {
  building_id: mongoose.Types.ObjectId;
  floor_id: mongoose.Types.ObjectId;
  category: 'indoor' | 'outdoor';
  location: {
    node_id: string; // The graph node this QR snaps the user to
    x_offset?: number;
    y_offset?: number;
  };
  description: string;
  last_scanned: Date;
}

const QrTagSchema: Schema = new Schema({
  building_id: { type: Schema.Types.ObjectId, ref: 'Building', required: true },
  floor_id: { type: Schema.Types.ObjectId, ref: 'Floor', required: true },
  category: { type: String, enum: ['indoor', 'outdoor'], required: true },
  
  location: {
    node_id: { type: String, required: true },
    x_offset: { type: Number, default: 0 },
    y_offset: { type: Number, default: 0 }
  },
  
  description: { type: String },
  last_scanned: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model<IQrTag>('QrTag', QrTagSchema);