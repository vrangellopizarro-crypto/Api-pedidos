import { Router } from 'express';
import { getRoles, postLogin, getMiMenu, getMenusXRol } from '../controladores/loginCtrl.js';
import { verificarToken } from '../middlewares/auth.js';

const router = Router();

router.get('/login', getRoles);                              // pública: lista de roles
router.post('/login', postLogin);                            // pública: genera el token
router.get('/menu', verificarToken, getMiMenu);              // menú del usuario autenticado
router.get('/login/:rol_id', verificarToken, getMenusXRol);  // menú de un rol: /api/login/1
router.get('/menus/:rol_id', verificarToken, getMenusXRol);  // misma consulta, ruta alternativa

export default router;