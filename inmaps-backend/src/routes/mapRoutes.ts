import express from 'express';
import type { Request, Response } from 'express';
import Floor from '../models/Floor';
import RoutingTable from '../models/RoutingTable';

const router = express.Router();

// 1. GET /api/map 
// Fetches the visual blueprint for the Canvas Engine
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const floor = await Floor.findOne({ alias: 'Ground Floor' });
    if (!floor) {
      res.status(404).json({ error: 'Map not found' });
      return;
    }
    res.json(floor);
  } catch (error) {
    console.error('Error fetching map:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. GET /api/map/route?start=node_A&end=node_B
// Instantly reconstructs the shortest path using our precomputed table
router.get('/route', async (req: Request, res: Response): Promise<void> => {
  try {
    const { start, end } = req.query;

    if (!start || !end || typeof start !== 'string' || typeof end !== 'string') {
      res.status(400).json({ error: 'Please provide valid start and end node IDs in the query.' });
      return;
    }

    // Grab the floor and the routing table
    const floor = await Floor.findOne({ alias: 'Ground Floor' });
    const routing = await RoutingTable.findOne({ floor_id: floor?._id });

    if (!floor || !routing) {
      res.status(404).json({ error: 'Routing data not found' });
      return;
    }

    // Typecast our Mongoose Mixed type back to a dictionary
    const nextTable = routing.table as Record<string, Record<string, string | null>>;

    // Check if a valid path exists
    if (!nextTable[start] || nextTable[start][end] === undefined || nextTable[start][end] === null) {
      res.status(404).json({ error: 'No walkable path found between these nodes.' });
      return;
    }

    // ⚡ O(L) Path Reconstruction (L = length of path)
    const pathIds: string[] = [start];
    let curr = start;
    
    // Hop from node to node using the dictionary until we reach the end
    while (curr !== end) {
      curr = nextTable[curr][end] as string;
      pathIds.push(curr);
    }

    // Map the logical IDs back to physical [x, y] coordinates for the frontend
    const nodeMap = new Map(floor.navigation_graph.nodes.map(n => [n.id, { x: n.x, y: n.y }]));
    
    const pathCoordinates = pathIds.map(id => {
      const nodeData = nodeMap.get(id);
      return { id, x: nodeData?.x, y: nodeData?.y };
    });

    res.json({ 
      success: true, 
      steps: pathCoordinates.length,
      path: pathCoordinates 
    });

  } catch (error) {
    console.error('Error calculating route:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;