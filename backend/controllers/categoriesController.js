// backend/controllers/categoriesController.js
const db = require('../config/db');

const getRestaurantId = (req) =>
  req.user?.restaurantId || process.env.DEFAULT_RESTAURANT_ID;

const getAll = async (req, res) => {
  try {
    const restaurantId = getRestaurantId(req);
    const result = await db.query(
      `SELECT * FROM categories
       WHERE restaurant_id = $1 AND active = true
       ORDER BY sort_order ASC, name ASC`,
      [restaurantId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Categories getAll error:', err);
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
};

const getById = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = getRestaurantId(req);
    const result = await db.query(
      'SELECT * FROM categories WHERE id = $1 AND restaurant_id = $2',
      [id, restaurantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener categoría' });
  }
};

const create = async (req, res) => {
  try {
    const { name, description, icon, sort_order } = req.body;
    const restaurantId = req.user.restaurantId;

    if (!name) return res.status(400).json({ error: 'El nombre es requerido' });

    const result = await db.query(
      `INSERT INTO categories (restaurant_id, name, description, icon, sort_order)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [restaurantId, name, description || '', icon || 'mdi:food', sort_order || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Category create error:', err);
    res.status(500).json({ error: 'Error al crear categoría' });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, icon, sort_order, active } = req.body;
    const restaurantId = req.user.restaurantId;

    const result = await db.query(
      `UPDATE categories SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        icon = COALESCE($3, icon),
        sort_order = COALESCE($4, sort_order),
        active = COALESCE($5, active)
       WHERE id = $6 AND restaurant_id = $7 RETURNING *`,
      [name, description, icon, sort_order, active, id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar categoría' });
  }
};

const remove = async (req, res) => {
  try {
    const { id } = req.params;
    const restaurantId = req.user.restaurantId;

    // Soft delete
    const result = await db.query(
      'UPDATE categories SET active = false WHERE id = $1 AND restaurant_id = $2 RETURNING id',
      [id, restaurantId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }
    res.json({ message: 'Categoría eliminada correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar categoría' });
  }
};

module.exports = { getAll, getById, create, update, remove };
