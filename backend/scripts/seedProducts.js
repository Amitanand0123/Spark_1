const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

// --- START: CONFIGURE YOUR PRODUCTS HERE ---

const productsData = [
  // Electronics (Original)
  {
    name: 'High-Performance Laptop',
    price: 1200,
    category: 'Electronics',
    description: 'A powerful laptop for all your professional and gaming needs.',
    imageName: 'laptop.jpg'
  },
  {
    name: 'Ergonomic Wireless Mouse',
    price: 75,
    category: 'Electronics',
    description: 'Comfortable and responsive wireless mouse with long battery life.',
    imageName: 'mouse.png'
  },
  {
    name: 'Mechanical Gaming Keyboard',
    price: 150,
    category: 'Electronics',
    description: 'RGB mechanical keyboard with satisfying tactile feedback.',
    imageName: 'keyboard.png'
  },

  // Beauty
  {
    name: 'Hydrating Face Serum',
    price: 45,
    category: 'Beauty',
    description: 'A lightweight serum to deeply hydrate and nourish your skin.',
    imageName: 'face-serum.jpg'
  },
  {
    name: 'Volumizing Mascara',
    price: 25,
    category: 'Beauty',
    description: 'Waterproof mascara that adds volume without clumping.',
    imageName: 'mascara.png'
  },
  {
    name: 'Matte Lipstick Set',
    price: 35,
    category: 'Beauty',
    description: 'Long-lasting matte lipsticks in 5 stunning shades.',
    imageName: 'lipstick-set.jpg'
  },
  {
    name: 'Revitalizing Night Cream',
    price: 50,
    category: 'Beauty',
    description: 'Rich night cream to restore and repair while you sleep.',
    imageName: 'night-cream.jpg'
  },
  {
    name: 'Aloe Vera Gel',
    price: 20,
    category: 'Beauty',
    description: 'Soothing gel made from pure aloe vera extract.',
    imageName: 'aloe-vera.jpg'
  },
  {
    name: 'Charcoal Face Mask',
    price: 30,
    category: 'Beauty',
    description: 'Deep-cleaning mask that removes impurities and excess oil.',
    imageName: 'charcoal-mask.jpg'
  },

  // Floorcare
  {
    name: 'Smart Robot Vacuum',
    price: 299,
    category: 'Floorcare',
    description: 'Automatically cleans floors with smart navigation.',
    imageName: 'robot-vacuum.jpg'
  },
  {
    name: 'Heavy-Duty Carpet Cleaner',
    price: 180,
    category: 'Floorcare',
    description: 'Professional-grade machine for deep cleaning carpets.',
    imageName: 'carpet-cleaner.jpg'
  },
  {
    name: 'Cordless Stick Vacuum',
    price: 150,
    category: 'Floorcare',
    description: 'Lightweight and powerful cordless vacuum for quick cleanups.',
    imageName: 'stick-vacuum.jpg'
  },
  {
    name: 'Mop and Bucket Set',
    price: 40,
    category: 'Floorcare',
    description: 'Easy-wring mop system with splash guard bucket.',
    imageName: 'mop-bucket.jpg'
  },
  {
    name: 'Floor Steamer',
    price: 99,
    category: 'Floorcare',
    description: 'Steam mop to sanitize and clean hard floors effectively.',
    imageName: 'floor-steamer.jpg'
  },
  {
    name: 'Dry Sweeper Pads Pack',
    price: 18,
    category: 'Floorcare',
    description: 'Refillable dry sweeper pads for dust and hair removal.',
    imageName: 'sweeper-pads.jpg'
  },

  // Bikes
  {
    name: 'Mountain Bike Pro 29"',
    price: 800,
    category: 'Bikes',
    description: 'Sturdy mountain bike with suspension for tough terrain.',
    imageName: 'mountain-bike.jpg'
  },
  {
    name: 'City Cruiser Bike',
    price: 450,
    category: 'Bikes',
    description: 'Comfortable city bike perfect for daily commuting.',
    imageName: 'city-bike.jpg'
  },
  {
    name: 'Kids BMX Bike',
    price: 200,
    category: 'Bikes',
    description: 'Durable BMX bike built for tricks and racing.',
    imageName: 'bmx-bike.jpg'
  },
  {
    name: 'Electric Commuter Bike',
    price: 950,
    category: 'Bikes',
    description: 'Eco-friendly electric bike with pedal assist and battery.',
    imageName: 'electric-bike.jpg'
  },
  {
    name: 'Road Racing Bike',
    price: 1200,
    category: 'Bikes',
    description: 'Lightweight bike designed for speed and endurance.',
    imageName: 'racing-bike.jpg'
  },
  {
    name: 'Foldable Travel Bike',
    price: 600,
    category: 'Bikes',
    description: 'Compact and foldable bike for easy storage and transport.',
    imageName: 'foldable-bike.jpg'
  },

  // Jewelry
  {
    name: 'Sterling Silver Necklace',
    price: 120,
    category: 'Jewelry',
    description: 'Elegant silver necklace with minimalist pendant.',
    imageName: 'silver-necklace.jpg'
  },
  {
    name: 'Gold Plated Earrings',
    price: 90,
    category: 'Jewelry',
    description: 'Trendy hoop earrings with 18K gold plating.',
    imageName: 'gold-earrings.jpg'
  },
  {
    name: 'Diamond Engagement Ring',
    price: 2500,
    category: 'Jewelry',
    description: 'Stunning diamond ring with timeless design.',
    imageName: 'diamond-ring.jpg'
  },
  {
    name: 'Charm Bracelet',
    price: 70,
    category: 'Jewelry',
    description: 'Customizable bracelet with cute themed charms.',
    imageName: 'charm-bracelet.jpg'
  },
  {
    name: 'Men’s Leather Watch',
    price: 180,
    category: 'Jewelry',
    description: 'Classic leather strap watch with metal dial.',
    imageName: 'leather-watch.jpg'
  },
  {
    name: 'Pearl Pendant Set',
    price: 210,
    category: 'Jewelry',
    description: 'Sophisticated pearl necklace and earrings combo.',
    imageName: 'pearl-set.jpg'
  },

  // Tvs
  {
    name: '55" 4K Smart LED TV',
    price: 650,
    category: 'Tvs',
    description: 'Ultra HD Smart TV with built-in apps and voice control.',
    imageName: 'smart-tv.jpg'
  },
  {
    name: '65" OLED Display TV',
    price: 1200,
    category: 'Tvs',
    description: 'Vibrant OLED panel with cinematic visuals.',
    imageName: 'oled-tv.jpg'
  },
  {
    name: '43" Full HD LED TV',
    price: 350,
    category: 'Tvs',
    description: 'Budget-friendly Full HD TV with USB playback.',
    imageName: 'led-tv.jpg'
  },
  {
    name: '75" QLED 8K TV',
    price: 3000,
    category: 'Tvs',
    description: 'Massive 8K resolution with ultra-fine detail and color.',
    imageName: 'qled-tv.jpg'
  },
  {
    name: '32" Smart Android TV',
    price: 250,
    category: 'Tvs',
    description: 'Compact smart TV with Google Assistant built-in.',
    imageName: 'android-tv.jpg'
  },
  {
    name: '50" Curved UHD TV',
    price: 700,
    category: 'Tvs',
    description: 'Immersive curved screen with 4K resolution.',
    imageName: 'curved-tv.jpg'
  },

  // Kitchenware
  {
    name: 'Non-Stick Cookware Set',
    price: 130,
    category: 'Kitchenware',
    description: 'Durable and stylish non-stick pots and pans.',
    imageName: 'cookware-set.jpg'
  },
  {
    name: 'Electric Kettle 1.8L',
    price: 45,
    category: 'Kitchenware',
    description: 'Fast-boiling kettle with auto shut-off.',
    imageName: 'electric-kettle.jpg'
  },
  {
    name: 'Stainless Steel Knife Set',
    price: 70,
    category: 'Kitchenware',
    description: 'Professional knife set with sharp blades and wooden block.',
    imageName: 'knife-set.jpg'
  },
  {
    name: 'Blender & Smoothie Maker',
    price: 90,
    category: 'Kitchenware',
    description: 'Multi-speed blender with durable glass jar.',
    imageName: 'blender.jpg'
  },
  {
    name: 'Microwave Safe Dinnerware',
    price: 60,
    category: 'Kitchenware',
    description: '12-piece dinnerware set, microwave and dishwasher safe.',
    imageName: 'dinnerware.jpg'
  },
  {
    name: 'Air Fryer 4L',
    price: 110,
    category: 'Kitchenware',
    description: 'Healthier way to fry food with little to no oil.',
    imageName: 'air-fryer.jpg'
  },

  // Food
  {
    name: 'Organic Almonds Pack',
    price: 25,
    category: 'Food',
    description: 'Crunchy and nutritious raw almonds.',
    imageName: 'almonds.jpg'
  },
  {
    name: 'Dark Chocolate 70% Cocoa',
    price: 12,
    category: 'Food',
    description: 'Rich and intense dark chocolate bar.',
    imageName: 'dark-chocolate.jpg'
  },
  {
    name: 'Instant Noodles Pack',
    price: 8,
    category: 'Food',
    description: 'Delicious and easy-to-prepare instant noodles.',
    imageName: 'instant-noodles.jpg'
  },
  {
    name: 'Cold Brew Coffee Bottles',
    price: 18,
    category: 'Food',
    description: 'Refreshing cold brew coffee in convenient bottles.',
    imageName: 'cold-brew.jpg'
  },
  {
    name: 'Gluten-Free Bread Loaf',
    price: 6,
    category: 'Food',
    description: 'Soft and fresh gluten-free sandwich bread.',
    imageName: 'gluten-bread.jpg'
  },
  {
    name: 'Peanut Butter Crunchy',
    price: 10,
    category: 'Food',
    description: 'Natural peanut butter with crunchy texture.',
    imageName: 'peanut-butter.jpg'
  }
];



const API_URL = 'http://localhost:3000/api/products/add-products';
const IMAGES_DIR = path.join(__dirname, 'product-images');

const seedProducts = async () => {
  console.log('Starting product seeding process...');

  const formData = new FormData();

  // 1. Prepare the JSON string for product data
  const productsJson = productsData.map(p => ({
    name: p.name,
    price: p.price,
    category: p.category,
    description: p.description
  }));
  formData.append('products', JSON.stringify(productsJson));


  // 2. Append each image file to the form data
  for (const product of productsData) {
    const imagePath = path.join(IMAGES_DIR, product.imageName);
    if (!fs.existsSync(imagePath)) {
      console.error(`Error: Image not found at path: ${imagePath}`);
      console.error(`Please make sure the image '${product.imageName}' exists in the 'scripts/product-images' directory.`);
      return; // Stop the script if an image is missing
    }
    formData.append('images', fs.createReadStream(imagePath));
    console.log(`Attached image: ${product.imageName}`);
  }

  // 3. Make the API call
  try {
    console.log('Sending data to the server...');
    const response = await axios.post(API_URL, formData, {
      headers: {
        ...formData.getHeaders() // This sets the 'Content-Type' to 'multipart/form-data'
      }
    });

    console.log('✅ Success! Server responded:');
    console.log(response.data);

  } catch (error) {
    console.error('❌ Error sending data to the server:');
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error('Data:', error.response.data);
      console.error('Status:', error.response.status);
      console.error('Headers:', error.response.headers);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('Request:', error.request);
      console.error('\nCould not get a response from the server. Is the backend server running?');
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error Message:', error.message);
    }
  }
};

seedProducts();