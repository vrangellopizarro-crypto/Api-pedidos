<<<<<<< HEAD
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { conmysql } from "../bd.js";
import { JWT_SECRET, JWT_EXPIRES } from "../config.js";

// Función auxiliar: devuelve los menús de un rol en forma de árbol
// roles -> roles_menus -> menus
const obtenerMenusDelRol = async (rolId) => {
    const [menus] = await conmysql.query(
        `select m.men_id, m.men_nombre, m.men_url, m.men_icono, m.men_padre, m.men_orden,
                rm.rme_ver, rm.rme_crear, rm.rme_editar, rm.rme_eliminar
         from roles_menus rm
         inner join menus m on m.men_id = rm.men_id
         where rm.rol_id = ? and rm.rme_ver = 1 and m.men_activo = 1
         order by m.men_orden, m.men_id`,
        [rolId]
    );

    const mapa = {};
    menus.forEach(m => { mapa[m.men_id] = { ...m, hijos: [] }; });

    const arbol = [];
    menus.forEach(m => {
        if (m.men_padre && mapa[m.men_padre]) {
            mapa[m.men_padre].hijos.push(mapa[m.men_id]);
        } else {
            arbol.push(mapa[m.men_id]);
        }
    });

    return { total: menus.length, arbol };
};

// GET /api/login  -> lista los roles (1, 2, 3)
export const getRoles = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            "select rol_id, rol_nombre, rol_descripcion from roles where rol_activo=1 order by rol_id"
        );
        res.json({ total: result.length, data: result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los roles" });
    }
}

// POST /api/login  -> valida usuario y clave, genera el TOKEN y devuelve el menú de SU rol

app.post('/api/login', (req, res) => {
    console.log("¡LLEGÓ LA PETICIÓN POST!"); // <--- Agrega esto
    console.log("Datos recibidos:", req.body); // <--- Y esto
    
    // ... resto de tu código
});

export const postLogin = async (req, res) => {
    try {
        const { usuario, clave } = req.body || {};

        if (!usuario || !clave) {
            return res.status(400).json({ message: "usuario y clave son obligatorios" });
        }

        const [rows] = await conmysql.query(
            `select u.usr_id, u.usr_usuario, u.usr_clave, u.usr_nombre, u.usr_correo,
                    u.rol_id, r.rol_nombre, r.rol_descripcion
             from usuarios u
             inner join roles r on r.rol_id = u.rol_id
             where u.usr_usuario = ? and u.usr_activo = 1 and r.rol_activo = 1`,
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
        }

        const user = rows[0];

        const claveOk = await bcrypt.compare(clave, user.usr_clave);
        if (!claveOk) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
        }

        // Token con datos mínimos (nunca incluir la clave)
        const token = jwt.sign(
            {
                usr_id: user.usr_id,
                usr_usuario: user.usr_usuario,
                rol_id: user.rol_id,
                rol_nombre: user.rol_nombre
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );

        const { total, arbol } = await obtenerMenusDelRol(user.rol_id);

        res.json({
            message: "Login correcto",
            token,
            tipo: "Bearer",
            expira_en: JWT_EXPIRES,
            usuario: {
                usr_id: user.usr_id,
                usr_usuario: user.usr_usuario,
                usr_nombre: user.usr_nombre,
                usr_correo: user.usr_correo
            },
            rol: {
                rol_id: user.rol_id,
                rol_nombre: user.rol_nombre,
                rol_descripcion: user.rol_descripcion
            },
            total_menus: total,
            menus: arbol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error en el login" });
    }
}

// GET /api/menu  -> (requiere token) menú del rol del usuario que inició sesión
export const getMiMenu = async (req, res) => {
    try {
        const { total, arbol } = await obtenerMenusDelRol(req.usuario.rol_id);
        res.json({
            usuario: req.usuario.usr_usuario,
            rol: req.usuario.rol_nombre,
            total_menus: total,
            menus: arbol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener el menú" });
    }
}

// GET /api/login/:rol_id  -> (requiere token) menú de un rol (consulta directa)
export const getMenusXRol = async (req, res) => {
    try {
        const rolId = Number(req.params.rol_id);
        if (!Number.isInteger(rolId) || rolId <= 0) {
            return res.status(400).json({ message: "El rol debe ser un número (1, 2 o 3)" });
        }

        const [roles] = await conmysql.query(
            "select rol_id, rol_nombre, rol_descripcion from roles where rol_id=? and rol_activo=1",
            [rolId]
        );
        if (roles.length === 0) {
            return res.status(404).json({ message: "Rol no encontrado" });
        }

        const { total, arbol } = await obtenerMenusDelRol(rolId);
        res.json({ rol: roles[0], total_menus: total, menus: arbol });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los menús del rol" });
    }
=======
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { conmysql } from "../bd.js";
import { JWT_SECRET, JWT_EXPIRES } from "../config.js";

// Función auxiliar: devuelve los menús de un rol en forma de árbol
// roles -> roles_menus -> menus
const obtenerMenusDelRol = async (rolId) => {
    const [menus] = await conmysql.query(
        `select m.men_id, m.men_nombre, m.men_url, m.men_icono, m.men_padre, m.men_orden,
                rm.rme_ver, rm.rme_crear, rm.rme_editar, rm.rme_eliminar
         from roles_menus rm
         inner join menus m on m.men_id = rm.men_id
         where rm.rol_id = ? and rm.rme_ver = 1 and m.men_activo = 1
         order by m.men_orden, m.men_id`,
        [rolId]
    );

    const mapa = {};
    menus.forEach(m => { mapa[m.men_id] = { ...m, hijos: [] }; });

    const arbol = [];
    menus.forEach(m => {
        if (m.men_padre && mapa[m.men_padre]) {
            mapa[m.men_padre].hijos.push(mapa[m.men_id]);
        } else {
            arbol.push(mapa[m.men_id]);
        }
    });

    return { total: menus.length, arbol };
};

// GET /api/login  -> lista los roles (1, 2, 3)
export const getRoles = async (req, res) => {
    try {
        const [result] = await conmysql.query(
            "select rol_id, rol_nombre, rol_descripcion from roles where rol_activo=1 order by rol_id"
        );
        res.json({ total: result.length, data: result });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los roles" });
    }
}

// POST /api/login  -> valida usuario y clave, genera el TOKEN y devuelve el menú de SU rol
export const postLogin = async (req, res) => {
    try {
        const { usuario, clave } = req.body || {};

        if (!usuario || !clave) {
            return res.status(400).json({ message: "usuario y clave son obligatorios" });
        }

        const [rows] = await conmysql.query(
            `select u.usr_id, u.usr_usuario, u.usr_clave, u.usr_nombre, u.usr_correo,
                    u.rol_id, r.rol_nombre, r.rol_descripcion
             from usuarios u
             inner join roles r on r.rol_id = u.rol_id
             where u.usr_usuario = ? and u.usr_activo = 1 and r.rol_activo = 1`,
            [usuario]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
        }

        const user = rows[0];

        const claveOk = await bcrypt.compare(clave, user.usr_clave);
        if (!claveOk) {
            return res.status(401).json({ message: "Usuario o contraseña incorrectos" });
        }

        // Token con datos mínimos (nunca incluir la clave)
        const token = jwt.sign(
            {
                usr_id: user.usr_id,
                usr_usuario: user.usr_usuario,
                rol_id: user.rol_id,
                rol_nombre: user.rol_nombre
            },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );

        const { total, arbol } = await obtenerMenusDelRol(user.rol_id);

        res.json({
            message: "Login correcto",
            token,
            tipo: "Bearer",
            expira_en: JWT_EXPIRES,
            usuario: {
                usr_id: user.usr_id,
                usr_usuario: user.usr_usuario,
                usr_nombre: user.usr_nombre,
                usr_correo: user.usr_correo
            },
            rol: {
                rol_id: user.rol_id,
                rol_nombre: user.rol_nombre,
                rol_descripcion: user.rol_descripcion
            },
            total_menus: total,
            menus: arbol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error en el login" });
    }
}

// GET /api/menu  -> (requiere token) menú del rol del usuario que inició sesión
export const getMiMenu = async (req, res) => {
    try {
        const { total, arbol } = await obtenerMenusDelRol(req.usuario.rol_id);
        res.json({
            usuario: req.usuario.usr_usuario,
            rol: req.usuario.rol_nombre,
            total_menus: total,
            menus: arbol
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener el menú" });
    }
}

// GET /api/login/:rol_id  -> (requiere token) menú de un rol (consulta directa)
export const getMenusXRol = async (req, res) => {
    try {
        const rolId = Number(req.params.rol_id);
        if (!Number.isInteger(rolId) || rolId <= 0) {
            return res.status(400).json({ message: "El rol debe ser un número (1, 2 o 3)" });
        }

        const [roles] = await conmysql.query(
            "select rol_id, rol_nombre, rol_descripcion from roles where rol_id=? and rol_activo=1",
            [rolId]
        );
        if (roles.length === 0) {
            return res.status(404).json({ message: "Rol no encontrado" });
        }

        const { total, arbol } = await obtenerMenusDelRol(rolId);
        res.json({ rol: roles[0], total_menus: total, menus: arbol });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los menús del rol" });
    }
>>>>>>> 2e094ff77249a5a8fe174f06ddfe9d7bea8e01d3
}
