const express = require('express');
const router = express.Router();
const Guild = require('../models/Guild');
const Player = require('../models/Player');

// Create Guild
router.post('/create', async (req, res) => {
    try {
        const { playerId, name, description } = req.body;
        const player = await Player.findById(playerId);

        if (!player) return res.status(404).json({ error: "Player not found" });
        if (player.guildId) return res.status(400).json({ error: "Already in a guild" });
        if (player.level < 10) return res.status(400).json({ error: "Must be Level 10 to create guild" });

        const existingGuild = await Guild.findOne({ name });
        if (existingGuild) return res.status(400).json({ error: "Guild name taken" });

        const guild = new Guild({
            name,
            description,
            leaderId: playerId,
            members: [{ playerId, rank: 'Leader' }]
        });
        await guild.save();

        player.guildId = guild._id;
        player.gold -= 1000; // Cost to create? Maybe add later
        await player.save();

        res.json(guild);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Join Guild
router.post('/join', async (req, res) => {
    try {
        const { playerId, guildId } = req.body;
        const player = await Player.findById(playerId);
        const guild = await Guild.findById(guildId);

        if (!player || !guild) return res.status(404).json({ error: "Not found" });
        if (player.guildId) return res.status(400).json({ error: "Already in a guild" });

        guild.members.push({ playerId, rank: 'Member' });
        await guild.save();

        player.guildId = guild._id;
        await player.save();

        res.json({ success: true, message: `Joined ${guild.name}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Guild Details
router.get('/:guildId', async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.guildId)
            .populate('members.playerId', 'name level rank job');
        if (!guild) return res.status(404).json({ error: "Guild not found" });
        res.json(guild);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// List Guilds
router.get('/', async (req, res) => {
    try {
        const guilds = await Guild.find().limit(10).select('name level members');
        res.json(guilds.map(g => ({
            ...g.toObject(),
            memberCount: g.members.length
        })));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
