const Product =  require('../models/productModel');

exports.addProducts = async (req, res) => {
  try {
    const productsData = JSON.parse(req.body.products); // Expecting JSON string array
    const files = req.files;

    if (!Array.isArray(productsData) || productsData.length === 0) {
      return res.status(400).json({ message: 'Products array is required' });
    }

    const productsToInsert = [];

    for (let i = 0; i < productsData.length; i++) {
      const product = productsData[i];

      if (!product.name || !product.price || !product.category || !product.description) {
        return res.status(400).json({ message: `Missing fields in product at index ${i}` });
      }

      const imageFile = files[i];
      if (!imageFile) {
        return res.status(400).json({ message: `Missing image for product at index ${i}` });
      }

      const productObj = {
        name: product.name,
        price: product.price,
        category: product.category,
        description: product.description,
        image: {
          data: imageFile.buffer,
          contentType: imageFile.mimetype,
        },
      };

      productsToInsert.push(productObj);
    }

    const createdProducts = await Product.insertMany(productsToInsert);

    res.status(201).json({ message: 'Products added successfully', products: createdProducts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// List all products
exports.listProductsFromCategory = async (req, res) => {
  try {
    const { category } = req.query;

    if (!category) {
      return res.status(400).json({ message: 'Category is required' });
    }
    
    const productsFromDB = await Product.find({ category });
    const products = productsFromDB.map(p => {
      const productObject = p.toObject();

      if (productObject.image && productObject.image.data) {
        try {
          // Convert MongoDB Binary to Buffer
          const imageBuffer = productObject.image.data.buffer || productObject.image.data;
          const imageBase64 = imageBuffer.toString('base64');
          
          // Create the data URL
          const contentType = productObject.image.contentType || 'image/png';
          productObject.imageUrl = `data:${contentType};base64,${imageBase64}`;
        } catch (imageError) {
          console.error('Error processing image:', imageError);
          productObject.imageUrl = '';
        }
      } else {
        productObject.imageUrl = ''; 
      }
      
      delete productObject.image; 

      productObject.id = productObject._id;
      delete productObject._id;

      return productObject;
    });

    res.status(200).json({ products });
  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.getProductImage = async (req, res) => {
  try {
    const { productId } = req.params;
    
    const product = await Product.findById(productId);
    
    if (!product || !product.image || !product.image.data) {
      return res.status(404).json({ message: 'Image not found' });
    }
    
    const imageBuffer = product.image.data.buffer || product.image.data;
    const contentType = product.image.contentType || 'image/png';
    
    res.set('Content-Type', contentType);
    res.send(imageBuffer);
  } catch (err) {
    console.error('Error serving image:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};