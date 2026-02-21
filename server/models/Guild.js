const mongoose = require('mongoose');

const GuildSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    leaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    description: { type: String, default: "A gathering of hunters." },
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    xpToNextLevel: { type: Number, default: 1000 },
    members: [{
        playerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player' },
        joinedAt: { type: Date, default: Date.now },
        rank: { type: String, default: 'Member' } // 'Leader', 'Vice', 'Member'
    }],
    buffs: [{
        name: String,
        description: String,
        type: String, // 'xp_boost', 'stat_boost'
        value: Number,
        active: { type: Boolean, default: true }
    }],
    chat: [{
        senderName: String,
        message: String,
        timestamp: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('Guild', GuildSchema);
