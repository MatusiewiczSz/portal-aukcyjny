const router = require('express').Router();
const clientProductController = require('../controllers/clientProductController');
const cartController = require('../controllers/cartController');
const orderController = require('../controllers/orderController');
const reviewController = require('../controllers/reviewController');
const requireLogin = require('../middleware/requireLogin');
const requireRole = require('../middleware/requireRole');


router.get('/products', requireLogin, requireRole('client'), clientProductController.list);
router.get('/products/:id', requireLogin, requireRole('client'), clientProductController.detail);


router.get('/cart', requireLogin, requireRole('client'), cartController.view);
router.post('/cart/add', requireLogin, requireRole('client'), cartController.add);
router.get('/cart/remove/:productId', requireLogin, requireRole('client'), cartController.remove);
router.post('/cart/update/:productId', requireLogin, requireRole('client'), cartController.updateQuantity);


router.get('/checkout', requireLogin, requireRole('client'), orderController.checkout);
router.post('/checkout', requireLogin, requireRole('client'), orderController.placeOrder);
router.get('/orders', requireLogin, requireRole('client'), orderController.myOrders);
router.get('/orders/:id', requireLogin, requireRole('client'), orderController.orderDetail);


router.post('/reviews', requireLogin, requireRole('client'), reviewController.addReview);
router.get('/products/:productId/reviews', reviewController.getProductReviews);
router.post('/reviews/:reviewId/delete', requireLogin, requireRole('client'), reviewController.deleteReview);
router.post('/reviews/:reviewId/update', requireLogin, requireRole('client'), reviewController.updateReview);

module.exports = router;