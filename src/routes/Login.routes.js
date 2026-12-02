import { Router } from 'express';
import { getRoles, postLogin, getMiMenu } from '../controladores/loginCtrl.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.get('/login', getRoles);                 // pública: lista de roles
router.post('/login', postLogin);               // pública: genera el token
router.get('/menu', verificarToken, getMiMenu); // menú del usuario autenticado

export default router;
