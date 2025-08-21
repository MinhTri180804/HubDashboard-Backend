import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import tagRoutes from './routes/tagRoutes.js';
import todoRoutes from './routes/todoRoutes.js';
import subTodoRoutes from './routes/subTodoRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import stateRoutes from './routes/stateRoutes.js';
dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api/tags', tagRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/subtodos', subTodoRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/states', stateRoutes);

import { notFound, errorHandler } from './middlewares/errorMiddleware.js';

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running on port ${PORT}`));
