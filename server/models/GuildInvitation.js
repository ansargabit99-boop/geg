const mongoose = require('mongoose');

const GuildInvitationSchema = new mongoose.Schema({
    guildId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guild', required: true },
    inviterId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Player', required: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('GuildInvitation', GuildInvitationSchema);
