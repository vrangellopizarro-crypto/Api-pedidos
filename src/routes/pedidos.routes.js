<<<<<<< HEAD
import { Router } from 'express';
import {
    getPedidos,
    getPedidosXID,
    postPedido,
    patchEstadoPedido,
    patchPedido,
    deletePedido
} from '../controladores/pedidosCtrl.js';
import { verificarToken, permiso } from '../middlewares/auth.js';

const router = Router();

// Todas las rutas de pedidos exigen token y permiso del rol sobre el menú /pedidos
router.use('/pedidos', verificarToken, permiso('/pedidos'));

router.get('/pedidos', getPedidos);
router.get('/pedidos/:id', getPedidosXID);
router.post('/pedidos', postPedido);
router.patch('/pedidos/:id/estado', patchEstadoPedido);
router.patch('/pedidos/:id', patchPedido);
router.delete('/pedidos/:id', deletePedido);

=======
import { Router } from 'express';
import {
    getPedidos,
    getPedidosXID,
    postPedido,
    patchEstadoPedido,
    patchPedido,
    deletePedido
} from '../controladores/pedidosCtrl.js';
import { verificarToken, permiso } from '../middlewares/auth.js';

const router = Router();

// Todas las rutas de pedidos exigen token y permiso del rol sobre el menú /pedidos
router.use('/pedidos', verificarToken, permiso('/pedidos'));

router.get('/pedidos', getPedidos);
router.get('/pedidos/:id', getPedidosXID);
router.post('/pedidos', postPedido);
router.patch('/pedidos/:id/estado', patchEstadoPedido);
router.patch('/pedidos/:id', patchPedido);
router.delete('/pedidos/:id', deletePedido);

>>>>>>> 2e094ff77249a5a8fe174f06ddfe9d7bea8e01d3
export default router;