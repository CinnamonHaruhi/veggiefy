import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

router.put('/', async (req, res) => {
    const userId = req.user.user_id;
    const { username, full_name, email, phone_no } = req.body;

    const usernameExists = await pool.query("SELECT * FROM users WHERE username ILIKE $1 AND NOT user_id = $2",
        [username, userId]);
    if (usernameExists.rows.length > 0) {
        return res.status(400).json({ subject: 'username', message: 'Username already exists' });
    }

    const emailInUse = await pool.query("SELECT * FROM users WHERE email ILIKE $1 AND NOT user_id = $2", 
        [email, userId]);
    if (emailInUse.rows.length > 0  ) {
        return res.status(400).json({ subject: 'email', message: 'Email already in use' });
    }

    const phoneNoInUse = await pool.query("SELECT phone_no FROM users WHERE phone_no = $1 AND NOT user_id = $2",
        [phone_no, userId]);
    if (phoneNoInUse.rows.length > 0) {
        return res.status(400).json({ subject: 'phone_no', message: 'Phone number already in use' });
    }

    const userData = await pool.query(`UPDATE users SET username = $1, full_name = $2, email = $3, phone_no = $4 WHERE user_id = $5
        RETURNING user_id, username, full_name, email, phone_no, role_id`, 
        [username, full_name, email, phone_no, userId]);
    return res.status(200).json({message: 'Account successfully updated', user: userData.rows[0]});
});

export default router;