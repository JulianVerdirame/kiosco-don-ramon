
require('dotenv').config();

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const providerRoutes = require('./routes/providerRoutes');
<<<<<<< HEAD
const saleRoutes = require('./routes/saleRoutes');
=======
const userRoutes = require('./routes/userRoute');
>>>>>>> origin/main
const cors = require('cors');
const path = require('path');
const allowedOrigins = ['http://localhost:5173'];
app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('No permitido por CORS'));
    }
  }
}));


const connection = require('./db');

app.use(express.json());
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/providers', providerRoutes);
<<<<<<< HEAD
app.use('/api/sales', saleRoutes);
=======
app.use('/api/users', userRoutes);
>>>>>>> origin/main
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));


// Ruta principal
app.get('/', async (req, res) => {
    res.json({
        success: true,
        message: 'Bienvenido a la API de Kiosco Don Ramón'
    });
});

// Prueba de conexión con MySQL
app.get('/api/test-db', async (req, res) => {
    try {
        const [rows] = await connection.query('SELECT * FROM products');

        res.json({
            success: true,
            message: 'Conexión con MySQL exitosa',
            cantidad: rows.length,
            productos: rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: 'Error al consultar la base de datos'
        });
    }
});

// Iniciamos el servidor
app.listen(port, () => {
    console.log(`Servidor iniciado en: http://localhost:${port}`);
});
