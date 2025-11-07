// ============================================
// backend/src/routes/players.js
// ============================================
import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get all players
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, name, created_at
            FROM players
            ORDER BY name ASC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create player
router.post('/', async (req, res) => {
    try {
        const { name } = req.body;
        
        const result = await pool.query(`
            INSERT INTO players (name)
            VALUES ($1)
            ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
            RETURNING id, name
        `, [name]);
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;