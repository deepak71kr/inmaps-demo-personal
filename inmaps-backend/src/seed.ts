import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Building from './models/Building';
import Floor from './models/Floor';
import { roomsData, pathEdges } from './data/seedData';

dotenv.config();

// Helper to calculate distance between two points (Weight for our algorithm)
const calculateDistance = (p1: number[], p2: number[]) => {
  return Math.sqrt(Math.pow(p2[0] - p1[0], 2) + Math.pow(p2[1] - p1[1], 2));
};

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('✅ Connected to MongoDB for seeding...');

    // 1. Clear existing data
    await Building.deleteMany({});
    await Floor.deleteMany({});
    console.log('🧹 Cleared existing database records.');

    // 2. Create the Building (Campus)
    const newBuilding = await Building.create({
      name: 'BIT Mesra - Main Academic Block',
      type: 'university',
      location: { type: 'Point', coordinates: [85.4399, 23.4123] }, // Dummy GPS
      bounds: {
        type: 'Polygon',
        coordinates: [[[85.439, 23.412], [85.440, 23.412], [85.440, 23.413], [85.439, 23.413], [85.439, 23.412]]]
      },
      metadata: { opening_hours: '08:00 - 18:00', emergency_contact: '108' }
    });

    // 3. Build the Navigation Graph from raw path edges
    const graphNodes = new Map<string, any>();
    const graphEdges: any[] = [];

    pathEdges.forEach((edge) => {
      const p1 = edge[0];
      const p2 = edge[1];
      
      // Generate unique node IDs based on coordinates (e.g., "node_5_15")
      const id1 = `node_${p1[0]}_${p1[1]}`;
      const id2 = `node_${p2[0]}_${p2[1]}`;

      // Add nodes to map if they don't exist
      if (!graphNodes.has(id1)) graphNodes.set(id1, { id: id1, x: p1[0], y: p1[1], type: 'normal' });
      if (!graphNodes.has(id2)) graphNodes.set(id2, { id: id2, x: p2[0], y: p2[1], type: 'normal' });

      // Add the edge connecting them
      graphEdges.push({
        source: id1,
        target: id2,
        weight: calculateDistance(p1, p2),
        geometry: edge // Save the visual line so frontend can draw it later
      });
      
      // Since walking paths are bidirectional, add the reverse edge too
      graphEdges.push({
        source: id2,
        target: id1,
        weight: calculateDistance(p1, p2),
        geometry: [p2, p1]
      });
    });

    // 4. Create the Floor and attach the Rooms & Graph
    const newFloor = await Floor.create({
      building_id: newBuilding._id,
      level_index: 0,
      alias: 'Ground Floor',
      rooms: roomsData,
      navigation_graph: {
        nodes: Array.from(graphNodes.values()),
        edges: graphEdges
      }
    });

    // Link floor to building
    newBuilding.floors.push(newFloor._id as mongoose.Types.ObjectId);
    await newBuilding.save();

    console.log('🌱 Database seeded successfully!');
    console.log(`Created Building: ${newBuilding.name}`);
    console.log(`Created Floor: ${newFloor.alias} with ${newFloor.rooms.length} rooms and ${graphNodes.size} navigation nodes.`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();