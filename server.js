const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Workout = require('./models/workout'); // подключаем готовую модель

const app = express();
const PORT = 3000;

// Middleware
app.use(cors()); // Enable CORS for frontend requests
app.use(express.json()); // Parse JSON bodies
app.use(express.static(__dirname)); // Serve static files (HTML, CSS, JS)

// Подключение к MongoDB (указываем базу fitness_tracker)
mongoose.connect('mongodb+srv://nekomunedavai_db_user:GUX0mW6vAsH5oBwQ@cluster0.earahty.mongodb.net/fitness_tracker?retryWrites=true&w=majority')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error(err));

// Root route - serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Status endpoint
app.get('/status', (req, res) => res.json({ status: 'OK' }));

// GET: все тренировки
app.get('/workouts', async (req, res) => {
    try {
        const workouts = await Workout.find();
        res.json(workouts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET: одна тренировка
app.get('/workouts/:id', async (req, res) => {
    try {
        const workout = await Workout.findById(req.params.id);
        if (!workout) return res.status(404).json({ message: 'Workout not found' });
        res.json(workout);
    } catch (err) {
        res.status(400).json({ message: 'Invalid ID' });
    }
});

// POST: создать тренировку
app.post('/workouts', async (req, res) => {
    const { name, type, duration } = req.body;
    
    // Validation
    if (!name || !type || !duration) {
        return res.status(400).json({ 
            message: 'All fields are required: name, type, and duration' 
        });
    }

    if (typeof duration !== 'number' || duration <= 0) {
        return res.status(400).json({ 
            message: 'Duration must be a positive number' 
        });
    }

    if (typeof name !== 'string' || name.trim().length === 0) {
        return res.status(400).json({ 
            message: 'Name must be a non-empty string' 
        });
    }

    if (typeof type !== 'string' || type.trim().length === 0) {
        return res.status(400).json({ 
            message: 'Type must be a non-empty string' 
        });
    }

    try {
        const newWorkout = await Workout.create({ 
            name: name.trim(), 
            type: type.trim(), 
            duration: parseInt(duration) 
        });
        res.status(201).json(newWorkout);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// PUT: обновить тренировку
app.put('/workouts/:id', async (req, res) => {
    const { name, type, duration } = req.body;
    
    // Validation for update
    if (duration !== undefined && (typeof duration !== 'number' || duration <= 0)) {
        return res.status(400).json({ 
            message: 'Duration must be a positive number' 
        });
    }

    if (name !== undefined && (typeof name !== 'string' || name.trim().length === 0)) {
        return res.status(400).json({ 
            message: 'Name must be a non-empty string' 
        });
    }

    if (type !== undefined && (typeof type !== 'string' || type.trim().length === 0)) {
        return res.status(400).json({ 
            message: 'Type must be a non-empty string' 
        });
    }

    try {
        const updateData = {};
        if (name !== undefined) updateData.name = name.trim();
        if (type !== undefined) updateData.type = type.trim();
        if (duration !== undefined) updateData.duration = parseInt(duration);

        const updatedWorkout = await Workout.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );
        if (!updatedWorkout) return res.status(404).json({ message: 'Workout not found' });
        res.json(updatedWorkout);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE: удалить тренировку
app.delete('/workouts/:id', async (req, res) => {
    try {
        const deletedWorkout = await Workout.findByIdAndDelete(req.params.id);
        if (!deletedWorkout) return res.status(404).json({ message: 'Workout not found' });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
