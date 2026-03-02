import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Floor from './models/Floor';
import RoutingTable from './models/RoutingTable';

dotenv.config();

const computeFloydWarshall = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI as string);
    console.log('✅ Connected to MongoDB for routing computation...');

    // 1. Fetch the floor we seeded
    const floor = await Floor.findOne({ alias: 'Ground Floor' });
    if (!floor) throw new Error("Floor not found. Did you run the seed script?");

    const nodes = floor.navigation_graph.nodes.map(n => n.id);
    const edges = floor.navigation_graph.edges;

    console.log(`🧠 Found ${nodes.length} nodes and ${edges.length} edges. Initializing matrices...`);

    // 2. Initialize Distance (dist) and Next-Node (next) matrices
    const dist: Record<string, Record<string, number>> = {};
    const next: Record<string, Record<string, string | null>> = {};

    // Setup empty grids
    for (const u of nodes) {
      dist[u] = {};
      next[u] = {};
      for (const v of nodes) {
        dist[u][v] = Infinity; // Everything is infinitely far initially
        next[u][v] = null;
      }
      dist[u][u] = 0; // Distance to itself is 0
    }

    // 3. Populate initial distances based on our actual edges
    for (const edge of edges) {
      dist[edge.source][edge.target] = edge.weight;
      next[edge.source][edge.target] = edge.target; // To go to neighbor, step to neighbor
    }

    console.log('⚙️ Running Floyd-Warshall Algorithm (O(V^3))...');

    // 4. The Core Algorithm (Triple Loop)
    for (const k of nodes) {
      for (const i of nodes) {
        for (const j of nodes) {
          // If path through 'k' is shorter than current known path from 'i' to 'j'
          if (dist[i][k] + dist[k][j] < dist[i][j]) {
            dist[i][j] = dist[i][k] + dist[k][j];
            next[i][j] = next[i][k]; // Update the next step to route through 'k'
          }
        }
      }
    }

    // 5. Save the result to the Database
    console.log('💾 Computation complete. Saving Routing Table to database...');
    
    // Upsert (update if exists, create if not)
    await RoutingTable.findOneAndUpdate(
      { floor_id: floor._id },
      { floor_id: floor._id, table: next },
      { upsert: true, new: true }
    );

    console.log('🎉 Routing Table saved successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Computation failed:', error);
    process.exit(1);
  }
};

computeFloydWarshall();