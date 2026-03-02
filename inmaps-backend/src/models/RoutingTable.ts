import mongoose, { Schema, Document } from 'mongoose';

export interface IRoutingTable extends Document {
  floor_id: mongoose.Types.ObjectId;
  // A nested dictionary: { "node_A": { "node_Z": "node_B" } }
  // Meaning: "If I am at A and want to go to Z, my next step is B"
  table: Record<string, Record<string, string | null>>;
}

const RoutingTableSchema: Schema = new Schema({
  floor_id: { type: Schema.Types.ObjectId, ref: 'Floor', required: true, unique: true },
  table: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });

export default mongoose.model<IRoutingTable>('RoutingTable', RoutingTableSchema);