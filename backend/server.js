
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/authRoutes');
const passwordRoutes = require('./routes/passwordRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/password', passwordRoutes);
app.use('/api/tasks', taskRoutes);

// Test API
app.get('/', (req, res) => {
    res.send('TaskMate Backend is Running!');
});

// Health check API
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend is working successfully!',
        status: 'OK'
    });
});

// Start server after database connection
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
