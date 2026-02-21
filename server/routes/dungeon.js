const express = require('express');
const router = express.Router();
const Player = require('../models/Player');

const TASKS = [
    { id: 'pushups_50', description: "Do 50 Pushups", type: 'physical', difficulty: 'C' },
    { id: 'run_3km', description: "Run 3km", type: 'cardio', difficulty: 'B' },
    { id: 'meditate_10m', description: "Meditate for 10 minutes", type: 'mental', difficulty: 'C' },
    { id: 'read_chapter', description: "Read 1 Chapter of a Book", type: 'mental', difficulty: 'D' },
    { id: 'plank_2m', description: "Hold Plank for 2 minutes", type: 'physical', difficulty: 'C' }
];

// Open Dungeon Gate (Use Key)
router.post('/use-key', async (req, res) => {
    try {
        const { playerId } = req.body;
        const player = await Player.findById(playerId);

        if (!player) return res.status(404).json({ error: "Player not found" });
        if ((player.dungeonKeys || 0) <= 0) return res.status(400).json({ error: "No keys available" });

        // Consume key
        player.dungeonKeys -= 1;
        await player.save();

        // Generate Random Task
        const task = TASKS[Math.floor(Math.random() * TASKS.length)];

        res.json({
            success: true,
            task,
            message: "Gate Opened! Complete the task to claim rewards."
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Complete Dungeon Task
router.post('/complete', async (req, res) => {
    try {
        const { playerId, taskId } = req.body;
        const player = await Player.findById(playerId);

        // Simple verification for now (trust user)
        // In real app, maybe upload photo?

        // Rewards (Loot Box)
        const goldReward = Math.floor(Math.random() * 500) + 100;
        const xpReward = Math.floor(Math.random() * 200) + 50;

        // Rare Item Drop Chance
        let itemDrop = null;
        if (Math.random() < 0.2) {
            itemDrop = { itemId: 'potion_hp', name: 'Full Recovery Potion' };
        }

        player.gold += goldReward;
        player.xp += xpReward;

        if (itemDrop) {
            const existingItem = player.inventory.find(i => i.itemId === itemDrop.itemId);
            if (existingItem) existingItem.quantity += 1;
            else player.inventory.push({ ...itemDrop, quantity: 1, type: 'potion' });
        }

        await player.save();

        res.json({
            success: true,
            rewards: { gold: goldReward, xp: xpReward, item: itemDrop }
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
