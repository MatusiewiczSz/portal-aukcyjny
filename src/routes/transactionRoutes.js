const router = require('express').Router();
const controller = require('../controllers/transactionController');
const requireLogin = require('../middleware/requireLogin');
const requireRole = require('../middleware/requireRole');


router.get('/new', requireLogin, requireRole('manager'), controller.newForm);
router.post('/', requireLogin, requireRole('manager'), controller.create);

router.get('/list', requireLogin, controller.list);

module.exports = router;