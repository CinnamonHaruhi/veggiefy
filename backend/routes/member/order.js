import express from 'express';
import pool from '../../config/db.js';
import { updateQuantities } from '../../utils/calc.js';
import generateOrderNumber from '../../utils/generateOrderNumber.js';
import { validateStatus } from '../../utils/validators.js';
import { matchedData, validationResult } from 'express-validator';

const router = express.Router();

router.get('/', validateStatus(["pending", "preparing", "ready", "completed", "pending cancellation", "cancelled"]), async (req, res) => {
    const errors = validationResult(req);
    const userId = req.user.user_id;
    console.log(req.query);

    if (errors.isEmpty()) {
        const data = matchedData(req);
        const status = data.status;

        if (status) {
            const orders = await pool.query(`SELECT order_id, order_no, order_date, cancel_date, total_amount, orders.status_id, status_name, completed_date, user_id 
                FROM orders INNER JOIN statuses ON orders.status_id = statuses.status_id
                WHERE user_id = $1 AND LOWER(status_name) = ANY($2);`, 
            [userId, status]);

            return res.status(200).json(orders.rows);
        }

        const orders = await pool.query(`SELECT order_id, order_no, order_date, cancel_date, total_amount, orders.status_id, status_name, completed_date, user_id 
            FROM orders INNER JOIN statuses ON orders.status_id = statuses.status_id
            WHERE user_id = $1;`, 
        [userId]);

        return res.status(200).json(orders.rows);
    }
    
    return res.status(400).json(errors);
})

router.get('/:id', async (req, res) => {
    const parsedId = parseInt(req.params.id);

    const order = await pool.query("SELECT * FROM orders WHERE order_id = $1",
        [parsedId]);

    return res.status(200).json(order.rows[0]);
});

router.get('/:id/items', async (req, res) => {
    const parsedId = parseInt(req.params.id);

    const orderItems = await pool.query( 
        `SELECT order_item_id, order_id, product_name, order_items.quantity, order_items.status_id, price_at_order
        FROM order_items INNER JOIN products ON order_items.product_id = products.product_id
        WHERE order_id = $1`,
    [parsedId]);

    return res.status(200).json(orderItems.rows);
});

router.put('/:id/cancel', async (req, res) => {
    const parsedId = parseInt(req.params.id);
    const cancelledStatusId = 6;

    if (isNaN(parsedId)) {
        return res.status(400).json({ message: 'Bad request. Invalid ID' });;
    }

    const client = await pool.connect();
    try {
        const cancelDate = new Date();
        client.query("BEGIN");
        const data = await client.query("UPDATE orders SET status_id = $1, cancel_date = $2 WHERE order_id = $3 RETURNING order_no", 
        [cancelledStatusId, cancelDate, parsedId]);
    
        await updateQuantities(parsedId, client, true);
        await client.query("COMMIT");

        return res.status(200).json({ message: "Order cancelled", order_no: data.rows[0].order_no});
    } catch (error) { 
        await client.query("ROLLBACK");
        console.log(error);
        return res.status(400).json({message: "Something went wrong", error});
    } finally {
        client.release();
    }
    
});

router.post('/confirm', async (req, res) => {
    const client = await pool.connect();

    try {    
        const { order_items, total_amount } = req.body;
        const user_id = req.user.user_id;
        const orderNum = generateOrderNumber();

        await client.query("BEGIN");
        const orderData = await client.query("INSERT INTO orders (order_no, total_amount, user_id) VALUES ($1, $2, $3) RETURNING order_id, order_date, total_amount", 
            [orderNum, total_amount, user_id]);
        const orderId = orderData.rows[0].order_id;
        const orderDate = orderData.rows[0].order_date;
        const totalAmount = orderData.rows[0].total_amount;

        const orderItemsWithOrderId = await order_items.map(v => ({...v, order_id: orderId}));
        await client.query(`INSERT INTO order_items (order_id, product_id, quantity, price_at_order) 
            SELECT order_id, product_id, quantity, price_at_order FROM jsonb_to_recordset($1::jsonb)
            AS t (order_id int, product_id int, quantity int, price_at_order decimal)`, 
            [JSON.stringify(orderItemsWithOrderId)]);
            
        await updateQuantities(orderId, client, false);    
        await client.query("COMMIT");
        return res.status(200).json({ message: 'Order placed successfully', order_no: orderNum, order_date: orderDate, total_amount: totalAmount });
    } catch (error) {
        await client.query("ROLLBACK");
        return res.status(400).json({ message: 'Something went wrong', error });
    } finally {
        client.release();
    }
});

export default router;