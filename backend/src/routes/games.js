// ============================================
// backend/src/routes/games.js
// ============================================
import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get room statistics
router.get('/room/:roomId/stats', async (req, res) => {
    try {
        const { roomId } = req.params;
        
        // Get room info
        const roomResult = await pool.query(
            'SELECT max_rounds FROM rooms WHERE id = $1',
            [roomId]
        );
        
        if (roomResult.rows.length === 0) {
            return res.status(404).json({ error: 'Room not found' });
        }
        
        const maxRounds = roomResult.rows[0].max_rounds;
        
        // Get player statistics
        const statsQuery = `
            WITH player_games AS (
                SELECT 
                    p.id,
                    p.name,
                    COUNT(DISTINCT g.id) as total_games,
                    COUNT(DISTINCT CASE WHEN gp.is_loser THEN g.id END) as total_losses,
                    COUNT(DISTINCT CASE 
                        WHEN gp.is_loser AND g.game_date = CURRENT_DATE 
                        THEN g.id 
                    END) as today_losses
                FROM players p
                LEFT JOIN game_participants gp ON p.id = gp.player_id
                LEFT JOIN games g ON gp.game_id = g.id AND g.room_id = $1
                GROUP BY p.id, p.name
                HAVING COUNT(DISTINCT g.id) > 0
            )
            SELECT 
                id,
                name,
                total_games,
                total_losses,
                today_losses,
                RANK() OVER (ORDER BY total_losses DESC) as rank
            FROM player_games
            ORDER BY total_losses DESC, name ASC
        `;
        
        const statsResult = await pool.query(statsQuery, [roomId]);
        
        const stats = statsResult.rows.map(row => ({
            ...row,
            max_rounds: maxRounds
        }));
        
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Record game result
router.post('/room/:roomId/record', async (req, res) => {
    const client = await pool.connect();
    
    try {
        const { roomId } = req.params;
        const { winners, losers } = req.body;
        
        if (!winners || winners.length !== 1) {
            return res.status(400).json({ error: 'Must have exactly one winner' });
        }
        
        if (!losers || losers.length === 0) {
            return res.status(400).json({ error: 'Must have at least one loser' });
        }
        
        await client.query('BEGIN');
        
        // Create game record
        const gameResult = await client.query(`
            INSERT INTO games (room_id, game_date)
            VALUES ($1, CURRENT_DATE)
            RETURNING id
        `, [roomId]);
        
        const gameId = gameResult.rows[0].id;
        
        // Insert winner
        for (const playerId of winners) {
            await client.query(`
                INSERT INTO game_participants (game_id, player_id, is_winner)
                VALUES ($1, $2, true)
            `, [gameId, playerId]);
        }
        
        // Insert losers
        for (const playerId of losers) {
            await client.query(`
                INSERT INTO game_participants (game_id, player_id, is_loser)
                VALUES ($1, $2, true)
            `, [gameId, playerId]);
        }
        
        await client.query('COMMIT');
        
        res.status(201).json({ 
            message: 'Game recorded successfully',
            gameId 
        });
    } catch (error) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

// Get game history for a room
router.get('/room/:roomId/history', async (req, res) => {
    try {
        const { roomId } = req.params;
        const { limit = 20 } = req.query;
        
        const result = await pool.query(`
            SELECT 
                g.id,
                g.game_date,
                g.created_at,
                json_agg(
                    json_build_object(
                        'player_id', p.id,
                        'player_name', p.name,
                        'is_winner', gp.is_winner,
                        'is_loser', gp.is_loser
                    )
                ) as participants
            FROM games g
            JOIN game_participants gp ON g.id = gp.game_id
            JOIN players p ON gp.player_id = p.id
            WHERE g.room_id = $1
            GROUP BY g.id, g.game_date, g.created_at
            ORDER BY g.created_at DESC
            LIMIT $2
        `, [roomId, limit]);
        
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default router;