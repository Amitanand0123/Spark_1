const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;
const userRoutes = require('./routes/userRoutes');
const connectDB = require('./config/mongooseConfig');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const poolRoutes = require('./routes/poolRoutes');
// Connect to MongoDB
connectDB();

app.use(cors({
  origin: 'http://localhost:5173',
  credentials:true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/api/users',userRoutes)
app.use('/api/products', productRoutes);
app.use('/api/cart',cartRoutes)
app.use('/api/pools',poolRoutes)


app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});