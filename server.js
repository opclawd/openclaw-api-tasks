const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'db.json');

// Middleware
app.use(express.json());

// Helper functions
const readDB = () => {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { tasks: [] };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
};

// GET /tasks - List all tasks
app.get('/tasks', (req, res) => {
  const db = readDB();
  res.json({
    success: true,
    count: db.tasks.length,
    tasks: db.tasks
  });
});

// GET /tasks/:id - Get single task
app.get('/tasks/:id', (req, res) => {
  const db = readDB();
  const task = db.tasks.find(t => t.id === req.params.id);
  
  if (!task) {
    return res.status(404).json({
      success: false,
      error: 'Task not found'
    });
  }
  
  res.json({
    success: true,
    task
  });
});

// POST /tasks - Create new task
app.post('/tasks', (req, res) => {
  const { title, description, completed = false } = req.body;
  
  if (!title) {
    return res.status(400).json({
      success: false,
      error: 'Title is required'
    });
  }
  
  const db = readDB();
  
  const newTask = {
    id: Date.now().toString(),
    title,
    description: description || '',
    completed: Boolean(completed),
    createdAt: new Date().toISOString()
  };
  
  db.tasks.push(newTask);
  writeDB(db);
  
  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task: newTask
  });
});

// PUT /tasks/:id - Update task
app.put('/tasks/:id', (req, res) => {
  const { title, description, completed } = req.body;
  const db = readDB();
  const taskIndex = db.tasks.findIndex(t => t.id === req.params.id);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Task not found'
    });
  }
  
  db.tasks[taskIndex] = {
    ...db.tasks[taskIndex],
    title: title || db.tasks[taskIndex].title,
    description: description !== undefined ? description : db.tasks[taskIndex].description,
    completed: completed !== undefined ? Boolean(completed) : db.tasks[taskIndex].completed,
    updatedAt: new Date().toISOString()
  };
  
  writeDB(db);
  
  res.json({
    success: true,
    message: 'Task updated successfully',
    task: db.tasks[taskIndex]
  });
});

// DELETE /tasks/:id - Delete task
app.delete('/tasks/:id', (req, res) => {
  const db = readDB();
  const taskIndex = db.tasks.findIndex(t => t.id === req.params.id);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      success: false,
      error: 'Task not found'
    });
  }
  
  const deletedTask = db.tasks[taskIndex];
  db.tasks.splice(taskIndex, 1);
  writeDB(db);
  
  res.json({
    success: true,
    message: 'Task deleted successfully',
    task: deletedTask
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Tasks server running on http://localhost:${PORT}`);
  console.log(`📁 Database: ${DB_PATH}`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  GET    /tasks       - List all tasks');
  console.log('  GET    /tasks/:id   - Get single task');
  console.log('  POST   /tasks       - Create new task');
  console.log('  PUT    /tasks/:id   - Update task');
  console.log('  DELETE /tasks/:id   - Delete task');
  console.log('  GET    /health      - Health check');
});

module.exports = app;
