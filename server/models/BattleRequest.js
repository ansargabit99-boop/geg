const mongoose = require('mongoose');

const BattleRequestSchema = new mongoose.Schema({
    challengerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    battleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Battle' }, // Link to resulting battle
    createdAt: { type: Date, default: Date.now, expires: 3600 } // Auto-delete after 1 hour
});

module.exports = mongoose.model('BattleRequest', BattleRequestSchema);
