import { Router } from 'express';
import {
    getClientes,
    getClientesXID,
    postCliente,
    putCliente,
    patchCliente,
    deleteCliente
} from '../controladores/clientesCrtl.js';
import { verificarToken, permiso } from '../middlewares/auth.js';

const router = Router();

// Todas las rutas de clientes exigen token y permiso del rol sobre el menú /clientes
router.use('/clientes', verificarToken, permiso('/clientes'));

router.get('/clientes', getClientes);
router.get('/clientes/:id',verificarToken ,getClientesXID);
router.post('/clientes', postCliente);
router.put('/clientes/:id', putCliente);
router.patch('/clientes/:id', patchCliente);
router.delete('/clientes/:id', deleteCliente);

export default router;