import express from 'express';
import { conmysql } from './bd.js';
import cors from 'cors';
import { CORS_ORIGINS } from './config.js';
import { UPLOADS_DIR } from './middlewares/upload.js';

//importar rutas
import clientesRoutes from './routes/clientes.routes.js';
import productosRoutes from './routes/productos.routes.js';
import pedidosRoutes from './routes/pedidos.routes.js';
import loginRoutes from './routes/Login.routes.js';
//fin rutas

const app = express();

//permisos (CORS): debe ir antes de las rutas
app.use(cors({
    origin: CORS_ORIGINS,                                         // quién puede consumir la API
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'], // métodos permitidos
    allowedHeaders: ['Content-Type', 'Authorization']              // cabeceras permitidas
}));

app.use(express.json());

app.get('/api/health', async (_req, res) => {
    try {
        await conmysql.query('SELECT 1');
        res.status(200).json({ status: 'ok', database: 'connected' });
    } catch (error) {
        console.error('Health check database error:', error.message);
        res.status(503).json({ status: 'error', database: 'unavailable' });
    }
});

//servidor de archivos: las imágenes quedan disponibles en /uploads/...
app.use('/uploads', express.static(UPLOADS_DIR));

//indicar las rutas
app.use('/api', clientesRoutes);
app.use('/api', productosRoutes);
app.use('/api', pedidosRoutes);
app.use('/api', loginRoutes);

app.use((req, resp, next) => {
    resp.status(400).json({
        message: "endpoint not found"
    })
})
export default app;