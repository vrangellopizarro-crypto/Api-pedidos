import { Router } from 'express';
import { getRoles, postLogin} from '../controladores/loginCtrl.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.get('/login', getRoles);                 // pública: lista de roles
router.post('/login', postLogin);               // pública: genera el token


export default router;
