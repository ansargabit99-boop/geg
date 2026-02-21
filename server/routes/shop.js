const express = require('express');
const router = express.Router();
const Player = require('../models/Player');

const SHOP_ITEMS = [
    { id: 'potion_hp', name: 'Full Recovery Potion', type: 'potion', price: 100, description: 'Restores HP to MAX' },
    { id: 'key_dungeon', name: 'Dungeon Key', type: 'key', price: 500, description: 'Unlocks an Instant Dungeon' },
    { id: 'gear_weights', name: 'Weighted Clothing', type: 'gear', price: 1000, description: 'Training effectively +10%' },
    { id: 'shadow_orb', name: 'Shadow Orb', type: 'consumable', price: 2000, description: 'Increases Shadow Extraction chance' }
];

// Get Shop Items
router.get('/items', (req, res) => {
    res.json(SHOP_ITEMS);
});

// Buy Item
router.post('/buy', async (req, res) => {
    try {
        const { playerId, itemId } = req.body;
        const player = await Player.findById(playerId);
        if (!player) return res.status(404).json({ error: "Player not found" });

        const item = SHOP_ITEMS.find(i => i.id === itemId);
        if (!item) return res.status(404).json({ error: "Item not found" });

        if (player.gold < item.price) {
            return res.status(400).json({ error: "Not enough gold" });
        }

        player.gold -= item.price;

        // Handle immediate effects or add to inventory
        if (item.type === 'potion' && item.id === 'potion_hp') {
            player.hp = player.maxHp;
        } else if (item.type === 'key') {
            player.dungeonKeys = (player.dungeonKeys || 0) + 1;
        } else {
            // Add to generic inventory
            const existingItem = player.inventory.find(i => i.itemId === itemId);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                player.inventory.push({
                    itemId: item.id,
                    name: item.name,
                    type: item.type,
                    quantity: 1,
                    effect: item.description
                });
            }
        }

        await player.save();
        res.json({ success: true, player, message: `Purchased ${item.name}` });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
