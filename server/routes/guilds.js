const express = require('express');
const router = express.Router();
const Guild = require('../models/Guild');
const Player = require('../models/Player');
const GuildInvitation = require('../models/GuildInvitation');

// Create Guild
router.post('/create', async (req, res) => {
    try {
        const { name, leaderId, description } = req.body;
        const player = await Player.findById(leaderId);
        if (player.guildId) return res.status(400).json({ error: "Already in a guild" });

        const guild = new Guild({
            name,
            leaderId,
            description,
            members: [{ playerId: leaderId, rank: 'Leader' }]
        });
        await guild.save();

        player.guildId = guild._id;
        await player.save();

        res.json(guild);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Send Invitation
router.post('/invite', async (req, res) => {
    try {
        const { guildId, inviterId, recipientId } = req.body;

        // Check if recipient is already in a guild
        const recipient = await Player.findById(recipientId);
        if (recipient.guildId) return res.status(400).json({ error: "Hunter already belongs to a guild." });

        const invitation = new GuildInvitation({ guildId, inviterId, recipientId });
        await invitation.save();
        res.json({ message: "Guild invitation dispatched." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Accept Invitation
router.post('/accept', async (req, res) => {
    try {
        const { invitationId } = req.body;
        const invite = await GuildInvitation.findById(invitationId);
        if (!invite || invite.status !== 'pending') return res.status(404).json({ error: "Invitation invalid." });

        const player = await Player.findById(invite.recipientId);
        const guild = await Guild.findById(invite.guildId);

        if (!guild) return res.status(404).json({ error: "Guild disbanded." });

        guild.members.push({ playerId: player._id });
        await guild.save();

        player.guildId = guild._id;
        await player.save();

        invite.status = 'accepted';
        await invite.save();

        res.json({ message: "Welcome to the guild." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get My Invitations
router.get('/invitations/:playerId', async (req, res) => {
    try {
        const invites = await GuildInvitation.find({ recipientId: req.params.playerId, status: 'pending' })
            .populate('guildId', 'name level')
            .populate('inviterId', 'name');
        res.json(invites);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
