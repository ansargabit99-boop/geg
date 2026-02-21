const mongoose = require('mongoose');
require('dotenv').config();
const Player = require('./models/Player');
const battleLogic = require('./routes/battle'); // We might need to mock req/res if we don't run the full server

const MONGO_URI = process.env.MONGO_URI;

async function runTest() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to DB");

        let player = await Player.findOne({ name: 'TestHunter' });
        if (!player) {
            player = new Player({
                name: 'TestHunter',
                email: 'test@example.com',
                password: 'password',
                level: 10,
                hp: 200,
                maxHp: 200,
                fitness: 50,
                iq: 120,
                bossCooldowns: {}
            });
            await player.save();
        }

        console.log(`Testing with Player: ${player.name}, Level: ${player.level}, Fitness: ${player.fitness}, IQ: ${player.iq}`);

        // Reset cooldown for test
        player.bossCooldowns = {};
        await player.save();

        // Simulate request to /start for PVE
        const bossId = 'PROCRASTINATION';

        // We will call the logic directly or via local fetch if server is running
        // Since the server is running on port 5000, let's use fetch (node 18+ has fetch)
        const response = await fetch('http://localhost:5000/api/battle/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                challengerId: player._id.toString(),
                type: 'PVE',
                bossId: bossId
            })
        });

        const data = await response.json();
        if (response.ok) {
            console.log("Battle Started Successfully");
            console.log("Result:", data.result);
            console.log("Log length:", data.battle.log.length);

            // Check for stat scaling in log (optional but good)
            const playerDmg = data.battle.log.find(l => l.includes(`${player.name} hits for`));
            console.log("Sample Damage Line:", playerDmg);

            // Re-fetch player to check cooldowns
            const updatedPlayer = await Player.findById(player._id);
            const cooldowns = updatedPlayer.bossCooldowns;
            console.log("Boss Cooldowns Map:", JSON.stringify(cooldowns));

            if (cooldowns && (cooldowns.get(bossId) || cooldowns[bossId])) {
                console.log("✅ Cooldown successfully set for", bossId);

                // Try again immediately
                console.log("Attempting to fight again during cooldown...");
                const retryRes = await fetch('http://localhost:5000/api/battle/start', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        challengerId: player._id.toString(),
                        type: 'PVE',
                        bossId: bossId
                    })
                });
                const retryData = await retryRes.json();
                if (retryRes.status === 400 && retryData.error.includes('cooldown')) {
                    console.log("✅ Cooldown logic verified: Battle blocked.");
                } else {
                    console.log("❌ Cooldown logic FAILED: Battle not blocked or different error:", retryData);
                }
            } else {
                console.log("❌ Cooldown NOT set in Player model.");
            }

        } else {
            console.error("Battle Start Failed:", data.error);
        }

    } catch (err) {
        console.error("Test Error:", err);
    } finally {
        await mongoose.disconnect();
    }
}

runTest();
