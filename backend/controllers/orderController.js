import pool from '../config/db.js';

export const getOrders = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [orders] = await pool.execute(
      `SELECT o.*, 
       JSON_ARRAYAGG(
         JSON_OBJECT(
           'id', oi.id,
           'product_id', oi.product_id,
           'quantity', oi.quantity,
           'price', oi.price,
           'name', p.name,
           'image', p.image
         )
       ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [userId]
    );

    const parsedOrders = orders.map(order => ({
      ...order,
      items: order.items ? JSON.parse(order.items) : [],
    }));

    res.json(parsedOrders);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { id } = req.params;

    const [orders] = await pool.execute(
      `SELECT o.*, 
       JSON_ARRAYAGG(
         JSON_OBJECT(
           'id', oi.id,
           'product_id', oi.product_id,
           'quantity', oi.quantity,
           'price', oi.price,
           'name', p.name,
           'image', p.image
         )
       ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.id = ? AND o.user_id = ?
       GROUP BY o.id`,
      [id, userId]
    );

    if (orders.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = {
      ...orders[0],
      items: orders[0].items ? JSON.parse(orders[0].items) : [],
    };

    res.json(order);
  } catch (error) {
    next(error);
  }
};

export const createOrder = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ error: 'Please provide shipping address' });
    }

    const [cartItems] = await pool.execute(
      `SELECT c.*, p.price, p.stock 
       FROM cart c 
       JOIN products p ON c.product_id = p.id 
       WHERE c.user_id = ?`,
      [userId]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    let total = 0;
    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        return res.status(400).json({ 
          error: `Insufficient stock for ${item.name}. Available: ${item.stock}` 
        });
      }
      total += item.price * item.quantity;
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      const [orderResult] = await connection.execute(
        'INSERT INTO orders (user_id, total, status, shipping_address, payment_method) VALUES (?, ?, ?, ?, ?)',
        [userId, total, 'pending', JSON.stringify(shippingAddress), paymentMethod || 'cash']
      );

      const orderId = orderResult.insertId;

      for (const item of cartItems) {
        await connection.execute(
          'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
          [orderId, item.product_id, item.quantity, item.price]
        );

        await connection.execute(
          'UPDATE products SET stock = stock - ? WHERE id = ?',
          [item.quantity, item.product_id]
        );
      }

      await connection.execute(
        'DELETE FROM cart WHERE user_id = ?',
        [userId]
      );

      await connection.commit();
      connection.release();

      const [orders] = await pool.execute(
        `SELECT o.*, 
         JSON_ARRAYAGG(
           JSON_OBJECT(
             'id', oi.id,
             'product_id', oi.product_id,
             'quantity', oi.quantity,
             'price', oi.price,
             'name', p.name,
             'image', p.image
           )
         ) as items
         FROM orders o
         LEFT JOIN order_items oi ON o.id = oi.order_id
         LEFT JOIN products p ON oi.product_id = p.id
         WHERE o.id = ?
         GROUP BY o.id`,
        [orderId]
      );

      const order = {
        ...orders[0],
        items: orders[0].items ? JSON.parse(orders[0].items) : [],
      };

      res.status(201).json(order);
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const [orders] = await pool.execute(
      `SELECT o.*, u.name as user_name, u.email,
       JSON_ARRAYAGG(
         JSON_OBJECT(
           'id', oi.id,
           'product_id', oi.product_id,
           'quantity', oi.quantity,
           'price', oi.price,
           'name', p.name,
           'image', p.image
         )
       ) as items
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       GROUP BY o.id
       ORDER BY o.created_at DESC`
    );

    const parsedOrders = orders.map(order => ({
      ...order,
      items: order.items ? JSON.parse(order.items) : [],
    }));

    res.json(parsedOrders);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [result] = await pool.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const [orders] = await pool.execute(
      'SELECT * FROM orders WHERE id = ?',
      [id]
    );

    res.json(orders[0]);
  } catch (error) {
    next(error);
  }
};

