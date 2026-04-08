// backend/controllers/menuItemsController.js
const db = require('../config/db');
const path = require('path');
const fs = require('fs');

const getRestaurantId = (req) =>
  req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;

const getAll = async (req, res) => {
  try {
    const restaurantId = getRestaurantId(req);
    const { category_id, available } = req.query;

    let query = `
      SELECT mi.*, c.name as category_name, c.icon as category_icon
      FROM menu_items mi
      LEFT JOIN categories c ON mi.category_id = c.id
      WHERE mi.restaurant_id = $1
    `;
    const params = [restaurantId];

    if (category_id) {
      params.push(category_id);
      query += ` AND mi.category_id = $${params.length}`;
    }
    if (available !== undefined) {
      params.push(available === 'true');
      query += ` AND mi.available = $${params.length}`;
    }

    query += ' ORDER BY c.sort_order ASC, mi.sort_order ASC, mi.name ASC';

    const result = await db.query(query, params);

    const items = result.rows.map((item) => ({
      ...item,
      image_url: item.image_url
        ? item.image_url.startsWith('http')
          ? item.image_url
          : `${req.protocol}://${req.get('host')}/${item.image_url}`
        : null,
    }));

    res.json(items);
  } catch (err) {
    console.error('MenuItems getAll error:', err);
    res.status(500).json({ error: 'Error al obtener items del menú' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = getRestaurantId(req);

    const result = await db.query(
      `SELECT mi.*, c.name as category_name
       FROM menu_items mi
       LEFT JOIN categories c ON mi.category_id = c.id
       WHERE mi.id = $1 AND mi.restaurant_id = $2`,
      [id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener item' });
  }
};

const create = async (req, res) => {
  try {
    const { name, description, price, category_id, available, featured, sort_order } = req.body;
    const restaurantId = req.user.restaurantId;

    if (!name || !price) {
      return res.status(400).json({ error: 'Nombre y precio son requeridos' });
    }

    let image_url = null;
    if (req.file) {
      image_url = `uploads/${req.file.filename}`;
    }

    const result = await db.query(
      `INSERT INTO menu_items
        (restaurant_id, category_id, name, description, price, image_url, available, featured, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [
        restaurantId,
        category_id || null,
        name,
        description || '',
        parseFloat(price),
        image_url,
        available !== 'false',
        featured === 'true',
        parseInt(sort_order) || 0,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('MenuItem create error:', err);
    res.status(500).json({ error: 'Error al crear item del menú' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = req.user.restaurantId;
    const { name, description, price, category_id, available, featured, sort_order } = req.body;

    // Get current item to handle image replacement
    const current = await db.query(
      'SELECT * FROM menu_items WHERE id = $1 AND restaurant_id = $2',
      [id, restaurantId]
    );

    if (current.rows.length === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }

    let image_url = current.rows[0].image_url;

    if (req.file) {
      // Delete old image if it's a local file
      if (image_url && !image_url.startsWith('http')) {
        const oldPath = path.join(__dirname, '..', image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      image_url = `uploads/${req.file.filename}`;
    }

    const result = await db.query(
      `UPDATE menu_items SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        category_id = COALESCE($4, category_id),
        image_url = $5,
        available = COALESCE($6, available),
        featured = COALESCE($7, featured),
        sort_order = COALESCE($8, sort_order)
       WHERE id = $9 AND restaurant_id = $10 RETURNING *`,
      [
        name || null,
        description || null,
        price ? parseFloat(price) : null,
        category_id || null,
        image_url,
        available !== undefined ? available === 'true' || available === true : null,
        featured !== undefined ? featured === 'true' || featured === true : null,
        sort_order ? parseInt(sort_order) : null,
        id,
        restaurantId,
      ]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('MenuItem update error:', err);
    res.status(500).json({ error: 'Error al actualizar item' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = req.user.restaurantId;

    const result = await db.query(
      'DELETE FROM menu_items WHERE id = $1 AND restaurant_id = $2 RETURNING *',
      [id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Item no encontrado' });
    }

    // Delete image file if local
    const item = result.rows[0];
    if (item.image_url && !item.image_url.startsWith('http')) {
      const filePath = path.join(__dirname, '..', item.image_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    res.json({ message: 'Item eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar item' });
  }
};

module.exports = { getAll, getById, create, update, remove };
