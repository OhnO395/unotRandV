// ============================================
// backend/src/routes/rooms.js
// ============================================
import express from 'express';
import bcrypt from 'bcrypt';
import pool from '../config/database.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all rooms (public info only)
router.get('/', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, name, max_rounds, 
                   (password_hash IS NOT NULL) as has_password,
                   created_at
            FROM rooms
            ORDER BY created_at DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get room details
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT id, name, max_rounds, 
                   (password_hash IS NOT NULL) as has_password
            FROM rooms
            WHERE id = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Verify room password
router.post('/:id/verify', async (req, res) => {
    try {
        const { id } = req.params;
        const { password } = req.body;
        
        const result = await pool.query(
            'SELECT password_hash FROM rooms WHERE id = $1',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        const room = result.rows[0];
        
        // If no password set, allow access
        if (!room.password_hash) {
            return res.json({ valid: true });
        }
        
        // Verify password
        const valid = await bcrypt.compare(password, room.password_hash);
        res.json({ valid });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create room (admin only)
router.post('/', verifyAdmin, async (req, res) => {
    try {
        const { name, max_rounds, password } = req.body;
        
        let password_hash = null;
        if (password) {
            password_hash = await bcrypt.hash(password, 10);
        }
        
        const result = await pool.query(`
            INSERT INTO rooms (name, max_rounds, password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, name, max_rounds, 
                     (password_hash IS NOT NULL) as has_password
        `, [name, max_rounds || null, password_hash]);
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update room (admin only)
router.put('/:id', verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, max_rounds, password } = req.body;
        
        let password_hash = null;
        if (password) {
            password_hash = await bcrypt.hash(password, 10);
        }
        
        const result = await pool.query(`
            UPDATE rooms 
            SET name = COALESCE($1, name),
                max_rounds = $2,
                password_hash = COALESCE($3, password_hash)
            WHERE id = $4
            RETURNING id, name, max_rounds,
                     (password_hash IS NOT NULL) as has_password
        `, [name, max_rounds || null, password_hash, id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete room (admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(
            'DELETE FROM rooms WHERE id = $1 RETURNING id',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        res.json({ message: 'Room deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
