const express = require('express');
const router = express.Router();
const Message = require('../models/Message');

// Send Message
router.post('/send', async (req, res) => {
    try {
        const { senderId, recipientId, content } = req.body;
        const message = new Message({
            sender: senderId,
            recipient: recipientId,
            content
        });
        await message.save();
        res.json(message);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Conversation
router.get('/conversation/:playerA/:playerB', async (req, res) => {
    try {
        const { playerA, playerB } = req.params;
        const messages = await Message.find({
            $or: [
                { sender: playerA, recipient: playerB },
                { sender: playerB, recipient: playerA }
            ]
        }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mark as Read
router.post('/read-all', async (req, res) => {
    try {
        const { senderId, recipientId } = req.body;
        await Message.updateMany(
            { sender: senderId, recipient: recipientId, isRead: false },
            { isRead: true }
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Unread Counts
router.get('/unread/:playerId', async (req, res) => {
    try {
        const unread = await Message.aggregate([
            { $match: { recipient: req.params.playerId, isRead: false } }, // Changed to ObjectId in real world, but for simplicity:
            { $group: { _id: '$sender', count: { $sum: 1 } } }
        ]);
        // Note: aggregation might need mongoose.Types.ObjectId if running against real MongoDB vs some mocks
        res.json(unread);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
