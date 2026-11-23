import express from 'express';
import pool from '../../config/db.js';

const router = express.Router();

router.get('/:id', async (req, res) => {
  const userID = req.params.id;
  const customer = await pool.query("SELECT user_id, full_name, username, email, phone_no FROM users WHERE user_id = $1", 
    [userID]);

  res.status(200).json(customer.rows[0]);
});

export default router