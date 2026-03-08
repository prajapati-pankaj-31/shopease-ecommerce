import express from 'express';
import {
  getOrders,
  getOrderById,
  createOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', createOrder);

// Admin routes
router.get('/admin/all', isAdmin, getAllOrders);
router.put('/admin/:id/status', isAdmin, updateOrderStatus);

export default router;


