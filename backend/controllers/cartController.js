const User = require('../models/userModel');
const Product = require('../models/productModel');

// Handles adding a new item, or incrementing/decrementing an existing item's quantity
exports.addToCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId, quantity } = req.body; // quantity can be 1 or -1

    if (!quantity || !productId) {
        return res.status(400).json({ message: 'Product ID and quantity are required' });
    }

    const user = await User.findById(userId);
    const cartItemIndex = user.cart.findIndex(item => item.productId.toString() === productId);

    if (cartItemIndex > -1) {
      // Item exists in cart, so update its quantity
      user.cart[cartItemIndex].quantity += quantity;
      if (user.cart[cartItemIndex].quantity <= 0) {
        // If quantity drops to 0 or below, remove the item
        user.cart.splice(cartItemIndex, 1);
      }
    } else if (quantity > 0) {
      // If item is new, add it to the cart
      user.cart.push({ productId, quantity });
    }

    await user.save();
    // Your frontend refetches the cart on success, so a simple success message is enough
    res.status(200).json({ message: 'Cart updated successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Fetches the full cart and formats it for the frontend
exports.getCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId).populate({
        path: 'cart.productId',
        model: 'Product'
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Process the cart to include image URLs, just like in the product controller
    const processedCart = user.cart.map(item => {
        const itemObject = item.toObject();
        if (itemObject.productId.image && itemObject.productId.image.data) {
            const imageBuffer = itemObject.productId.image.data.buffer || itemObject.productId.image.data;
            itemObject.productId.imageUrl = `data:${itemObject.productId.image.contentType};base64,${imageBuffer.toString('base64')}`;
            delete itemObject.productId.image;
        }
        return itemObject;
    });

    res.json({ cart: processedCart });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Removes an item from the cart regardless of quantity
exports.removeFromCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { productId } = req.body;
    
    await User.updateOne(
        { _id: userId },
        { $pull: { cart: { productId: productId } } }
    );

    res.json({ message: 'Product removed from cart' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};