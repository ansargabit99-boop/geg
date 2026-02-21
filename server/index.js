require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');
const healthRoutes = require('./routes/health');

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/gemini', require('./routes/gemini'));
app.use('/api/social', require('./routes/social'));
app.use('/api/battle', require('./routes/battle'));
app.use('/api/shop', require('./routes/shop'));
app.use('/api/guilds', require('./routes/guilds'));
// app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/guild', require('./routes/guild'));
app.use('/api/dungeon', require('./routes/dungeon'));
app.use('/api/message', require('./routes/message'));

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/solo_leveling_db')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.get('/', (req, res) => {
    res.send('Solo Leveling System API is running...');
});

// For local development
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

// Export for Vercel
module.exports = app;