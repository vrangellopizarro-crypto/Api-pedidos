import { Router } from 'express';
import upload from '../middlewares/upload.js';
import {
    getProductos,
    getProductosXID,
    postProducto,
    putProducto,
    patchProducto,
    deleteProducto
} from '../controladores/productosCtrl.js';
import { verificarToken, permiso } from '../middlewares/auth.js';

const router = Router();

// Todas las rutas de productos exigen token y permiso del rol sobre el menú /productos
router.use('/productos', verificarToken, permiso('/productos'));


router.get('/productos', getProductos);
router.get('/productos/:id', getProductosXID);
router.post('/productos',upload.single('imagen'), postProducto);
router.put('/productos/:id', upload.single('imagen'), putProducto);
router.patch('/productos/:id', upload.single('imagen'), patchProducto);
router.delete('/productos/:id', deleteProducto);

export default router;