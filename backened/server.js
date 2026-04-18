import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import chatRoutes from './routes/chatRoutes.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'curalink-ai-backend',
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.send('Backend is running 🚀');
});

app.use('/api/chat', chatRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found'
  });
});

app.use((error, req, res, next) => {
  console.error('Unhandled server error:', error);
  res.status(500).json({
    error: 'Internal server error'
  });
});

async function startServer() {
  try {
    try {
      await connectDB();
    } catch (dbError) {
      console.error('MongoDB unavailable, starting in degraded mode:', dbError.message);
    }

    app.listen(port, () => {
      console.log(`Curalink AI backend listening on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
