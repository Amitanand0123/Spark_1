const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const isLoggedIn = require('../middlewares/isLoggedIn');

router.use(isLoggedIn);

router.get('/', cartController.getCart);

router.post('/add', cartController.addToCart);

router.post('/remove', cartController.removeFromCart);


module.exports = router;