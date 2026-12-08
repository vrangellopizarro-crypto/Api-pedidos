import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";
import { conmysql } from "../bd.js";

// 1. Verifica que la petición traiga un token válido.
//    Acepta los dos formatos (mayúsculas o minúsculas):
//       Authorization: JWT <token>      <- el que se usa en clase
//       Authorization: Bearer <token>   <- el estándar
export const verificarToken = (req, res, next) => {
    const [esquema, token] = (req.headers.authorization || "").split(" ");

    if (!token || !["jwt", "bearer"].includes((esquema || "").toLowerCase())) {
        return res.status(401).json({
            message: "Token requerido. Envíe la cabecera Authorization: JWT <token>"
        });
    }

    try {
        // Si la firma y la fecha son válidas, los datos del token quedan en req.usuario
        req.usuario = jwt.verify(token, JWT_SECRET);
        next();
    } catch (error) {
        const expirado = error.name === "TokenExpiredError";
        return res.status(401).json({
            message: expirado ? "Token expirado. Inicie sesión nuevamente" : "Token inválido"
        });
    }
}

// 2. Verifica en roles_menus si el rol del usuario puede hacer esa acción
//    GET -> ver | POST -> crear | PUT/PATCH -> editar | DELETE -> eliminar
const ACCIONES = {
    GET: "rme_ver",
    POST: "rme_crear",
    PUT: "rme_editar",
    PATCH: "rme_editar",
    DELETE: "rme_eliminar"
};

export const permiso = (menUrl) => async (req, res, next) => {
    try {
        const columna = ACCIONES[req.method];
        if (!columna) return next();

        const [rows] = await conmysql.query(
            `select rm.${columna} as permitido
             from roles_menus rm
             inner join menus m on m.men_id = rm.men_id
             where rm.rol_id = ? and m.men_url = ? and m.men_activo = 1`,
            [req.usuario.rol_id, menUrl]
        );

        if (rows.length === 0 || rows[0].permitido !== 1) {
            return res.status(403).json({
                message: `Su rol (${req.usuario.rol_nombre}) no tiene permiso para esta acción`
            });
        }
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al verificar permisos" });
    }
}
