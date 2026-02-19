import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './models/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import gameRoutes from './routes/game.js';
import animalRoutes from './routes/animals.js';
import shelterRoutes from './routes/shelter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = initDB();
console.log('✅ Database ready');

app.use('/api/game', gameRoutes(db));
app.use('/api/animals', animalRoutes(db));
app.use('/api/shelter', shelterRoutes(db));
app.get('/api/health', (_,res) => res.json({status:'ok'}));

const dist = path.join(__dirname,'..','client','dist');
app.use(express.static(dist));
app.get('*', (req,res) => res.sendFile(path.join(dist,'index.html')));
app.use(errorHandler);

app.listen(PORT, () => console.log(`🐾 Paws & Hearts v3 on http://localhost:${PORT}`));
