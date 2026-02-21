const request = require('supertest');
const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');

// --- MOCKS ---

// Mock Player
const mockPlayer = {
    findById: jest.fn(),
    find: jest.fn(),
};
jest.mock('../models/Player', () => mockPlayer);

// Mock Battle
const mockBattleInstance = {
    save: jest.fn().mockResolvedValue({}),
};
const MockBattle = jest.fn().mockImplementation(() => mockBattleInstance);
jest.mock('../models/Battle', () => MockBattle);

// Mock BattleRequest
const mockBattleRequestInstance = {
    save: jest.fn().mockResolvedValue({}),
};
const mockQuery = {
    sort: jest.fn().mockReturnThis(),
    exec: jest.fn().mockResolvedValue(null),
    then: jest.fn().mockImplementation(function (callback) {
        return Promise.resolve(null).then(callback);
    })
};
// BattleRequest.findOne().sort().exec() or just BattleRequest.findOne().sort()
const MockBattleRequest = jest.fn().mockImplementation(() => mockBattleRequestInstance);
MockBattleRequest.findOne = jest.fn().mockReturnValue(mockQuery);
jest.mock('../models/BattleRequest', () => MockBattleRequest);

const battleRoutes = require('../routes/battle');
const Player = require('../models/Player');
const Battle = require('../models/Battle');
const BattleRequest = require('../models/BattleRequest');

const app = express();
app.use(express.json());
app.use('/battle', battleRoutes);

describe('Battle System API', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        // Reset query chains
        mockQuery.sort.mockReturnThis();
        mockQuery.exec.mockResolvedValue(null);
    });

    describe('POST /battle/start', () => {
        it('should return 404 if fighters are not found', async () => {
            Player.findById.mockResolvedValue(null);

            const res = await request(app)
                .post('/battle/start')
                .send({ challengerId: '123', targetId: '456', type: 'PVP' });

            expect(res.statusCode).toEqual(404);
            expect(res.body.error).toBe('Fighters not found');
        });

        it('should calculate damage and return victory result', async () => {
            const mockChallenger = {
                _id: 'c1',
                name: 'Hero',
                level: 10,
                hp: 100,
                maxHp: 100,
                fitness: 20,
                iq: 100,
                battleStats: { wins: 0, losses: 0, bossKills: 0 },
                save: jest.fn().mockResolvedValue({})
            };
            const mockDefender = {
                _id: 'd1',
                name: 'Villain',
                level: 5,
                hp: 50,
                maxHp: 50,
                fitness: 10,
                attack: 10,
                battleStats: { wins: 0, losses: 0 },
                save: jest.fn().mockResolvedValue({})
            };

            Player.findById
                .mockResolvedValueOnce(mockChallenger)
                .mockResolvedValueOnce(mockDefender);

            // Mock BattleRequest.findOne().sort() to return null
            mockQuery.sort.mockReturnThis();
            mockQuery.exec.mockResolvedValue(null);

            const res = await request(app)
                .post('/battle/start')
                .send({ challengerId: 'c1', targetId: 'd1', type: 'PVP' });

            if (res.statusCode !== 200) {
                console.error("Battle Start Error:", res.body);
            }

            expect(res.statusCode).toEqual(200);
            expect(res.body.result).toBe('VICTORY');
            expect(res.body.battle).toBeDefined();
            expect(mockChallenger.save).toHaveBeenCalled();
        });
    });
});
