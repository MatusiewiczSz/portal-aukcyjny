const router = require('express').Router();
const sellerProductController = require('../controllers/sellerProductController');
const orderController = require('../controllers/orderController');
const reviewController = require('../controllers/reviewController');
const requireLogin = require('../middleware/requireLogin');
const requireRole = require('../middleware/requireRole');

router.get('/products/new', requireLogin, requireRole('seller'), sellerProductController.newForm);
router.get('/products', requireLogin, requireRole('seller'), sellerProductController.list);
router.post('/products', requireLogin, requireRole('seller'), sellerProductController.create);
router.get('/products/:id/edit', requireLogin, requireRole('seller'), sellerProductController.editForm);
router.post('/products/:id/edit', requireLogin, requireRole('seller'), sellerProductController.update);
router.post('/products/:id/delete', requireLogin, requireRole('seller'), sellerProductController.delete);

router.get('/orders', requireLogin, requireRole('seller'), orderController.sellerOrders);
router.post('/orders/:orderId/status', requireLogin, requireRole('seller'), orderController.updateOrderStatus);

router.get('/reviews', requireLogin, requireRole('seller'), reviewController.getSellerReviews);

module.exports = router;