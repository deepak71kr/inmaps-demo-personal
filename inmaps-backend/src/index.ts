import express from 'express';
import type { Express, Request, Response } from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import mapRoutes from './routes/mapRoutes'; // <-- Import your new routes

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Basic health check
app.get('/', (req: Request, res: Response) => {
  res.send('InMaps Backend API is running!');
});

// Attach our map endpoints to the /api/map prefix
app.use('/api/map', mapRoutes); 

const mongoURI = process.env.MONGODB_URI as string;

mongoose.connect(mongoURI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(port, () => {
      console.log(`🚀 Server is running on port ${port}`);
      console.log(`🗺️  Map Endpoint: http://localhost:${port}/api/map`);
    });
  })
  .catch((error) => {
    console.error('❌ Error connecting to MongoDB:', error);
  });