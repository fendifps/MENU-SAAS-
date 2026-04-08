// backend/controllers/ordersController.js
const db = require('../config/db');

let io = null;
const setIo = (socketIo) => { io = socketIo; };

const getRestaurantId = (req) =>
  req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;

const getAll = async (req, res) => {
  try {
    const restaurantId = getRestaurantId(req);
    const { status, date, limit = 50 } = req.query;

    let query = `
      SELECT o.*,
        json_agg(
          json_build_object(
            'id', oi.id,
            'menu_item_id', oi.menu_item_id,
            'name', oi.name,
            'price', oi.price,
            'quantity', oi.quantity,
            'notes', oi.notes
          ) ORDER BY oi.created_at
        ) FILTER (WHERE oi.id IS NOT NULL) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.restaurant_id = $1
    `;
    const params = [restaurantId];

    if (status) {
      params.push(status);
      query += ` AND o.status = $${params.length}`;
    }
    if (date) {
      params.push(date);
      query += ` AND DATE(o.created_at) = $${params.length}`;
    }

    query += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT $${params.length + 1}`;
    params.push(parseInt(limit));

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Orders getAll error:', err);
    res.status(500).json({ error: 'Error al obtener órdenes' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = getRestaurantId(req);

    const result = await db.query(
      `SELECT o.*,
        json_agg(
          json_build_object(
            'id', oi.id,
            'menu_item_id', oi.menu_item_id,
            'name', oi.name,
            'price', oi.price,
            'quantity', oi.quantity,
            'notes', oi.notes
          )
        ) FILTER (WHERE oi.id IS NOT NULL) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = $1 AND o.restaurant_id = $2
       GROUP BY o.id`,
      [id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener orden' });
  }
};

const create = async (req, res) => {
  const client = await db.pool.connect();
  try {
    const { table_number, customer_name, items, notes } = req.body;
    const restaurantId = getRestaurantId(req);

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'La orden debe tener al menos un item' });
    }

    await client.query('BEGIN');

    // Calculate total
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Create order
    const orderResult = await client.query(
      `INSERT INTO orders (restaurant_id, table_number, customer_name, notes, total_amount, status)
       VALUES ($1, $2, $3, $4, $5, 'pending') RETURNING *`,
      [restaurantId, table_number || null, customer_name || null, notes || null, total]
    );

    const order = orderResult.rows[0];

    // Insert order items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, notes)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.menu_item_id || null, item.name, item.price, item.quantity, item.notes || null]
      );
    }

    await client.query('COMMIT');

    // Fetch complete order with items
    const fullOrder = await db.query(
      `SELECT o.*,
        json_agg(json_build_object(
          'id', oi.id, 'name', oi.name, 'price', oi.price,
          'quantity', oi.quantity, 'notes', oi.notes
        )) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = $1 GROUP BY o.id`,
      [order.id]
    );

    const completeOrder = fullOrder.rows[0];

    // Emit to kitchen via Socket.io
    if (io) {
      io.to(`restaurant:${restaurantId}`).emit('new_order', completeOrder);
    }

    res.status(201).json(completeOrder);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Order create error:', err);
    res.status(500).json({ error: 'Error al crear orden' });
  } finally {
    client.release();
  }
};

const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const restaurantId = getRestaurantId(req);

    const validStatuses = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const result = await db.query(
      `UPDATE orders SET status = $1
       WHERE id = $2 AND restaurant_id = $3 RETURNING *`,
      [status, id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Orden no encontrada' });
    }

    const updatedOrder = result.rows[0];

    // Emit status update
    if (io) {
      io.to(`restaurant:${restaurantId}`).emit('order_updated', updatedOrder);
    }

    res.json(updatedOrder);
  } catch (err) {
    console.error('Order update status error:', err);
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const restaurantId = getRestaurantId(req);

    const [todayOrders, statusCounts, recentOrders, topItems] = await Promise.all([
      // Today's stats
      db.query(
        `SELECT COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
         FROM orders WHERE restaurant_id = $1 AND DATE(created_at) = CURRENT_DATE
         AND status != 'cancelled'`,
        [restaurantId]
      ),
      // Orders by status (today)
      db.query(
        `SELECT status, COUNT(*) as count
         FROM orders WHERE restaurant_id = $1 AND DATE(created_at) = CURRENT_DATE
         GROUP BY status`,
        [restaurantId]
      ),
      // Recent orders (last 10)
      db.query(
        `SELECT o.*, json_agg(json_build_object('name', oi.name, 'quantity', oi.quantity)) as items
         FROM orders o LEFT JOIN order_items oi ON o.id = oi.order_id
         WHERE o.restaurant_id = $1
         GROUP BY o.id ORDER BY o.created_at DESC LIMIT 10`,
        [restaurantId]
      ),
      // Top items today
      db.query(
        `SELECT oi.name, SUM(oi.quantity) as total_sold
         FROM order_items oi
         JOIN orders o ON oi.order_id = o.id
         WHERE o.restaurant_id = $1 AND DATE(o.created_at) = CURRENT_DATE
         AND o.status != 'cancelled'
         GROUP BY oi.name ORDER BY total_sold DESC LIMIT 5`,
        [restaurantId]
      ),
    ]);

    res.json({
      today: {
        orders: parseInt(todayOrders.rows[0].count),
        revenue: parseFloat(todayOrders.rows[0].revenue),
      },
      statusCounts: statusCounts.rows,
      recentOrders: recentOrders.rows,
      topItems: topItems.rows,
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Error al obtener dashboard' });
  }
};

module.exports = { getAll, getById, create, updateStatus, getDashboard, setIo };
