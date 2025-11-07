// ============================================
// backend/src/routes/players.js
// ============================================
import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get all players for a specific room
router.get('/room-players/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        const result = await pool.query(`
            SELECT id, name, created_at, room_id
            FROM players
            WHERE room_id = $1
            ORDER BY name ASC
        `, [roomId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a player in a specific room
router.post('/room-players/:roomId', async (req, res) => {
    try {
        const { roomId } = req.params;
        const { name } = req.body;
        
        const result = await pool.query(`
            INSERT INTO players (name, room_id)
            VALUES ($1, $2)
            ON CONFLICT (room_id, name) DO UPDATE SET name = EXCLUDED.name
            RETURNING id, name, room_id
        `, [name, roomId]);
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("--- ERROR CREATING PLAYER ---", error);
        res.status(500).json({ error: error.message });
    }
});

export default router;