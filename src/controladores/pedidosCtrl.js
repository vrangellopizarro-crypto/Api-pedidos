<<<<<<< HEAD
import { conmysql } from "../bd.js";

const ESTADOS = ["PENDIENTE", "APROBADO", "ENTREGADO", "ANULADO"];

// Flujo permitido de estados
const TRANSICIONES = {
    PENDIENTE: ["APROBADO", "ANULADO"],
    APROBADO: ["ENTREGADO", "ANULADO"],
    ENTREGADO: [],
    ANULADO: []
};

// Error "esperado" (validaciones de negocio) con su código HTTP
class ErrorNegocio extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const responderError = (res, error, mensaje) => {
    if (error instanceof ErrorNegocio) {
        return res.status(error.status).json({ message: error.message });
    }
    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Conflicto al generar el pedido, intente nuevamente" });
    }
    console.error(error);
    res.status(500).json({ message: mensaje });
}

const enteroPositivo = (v) => {
    const n = (typeof v === "string" && v.trim() !== "") ? Number(v) : v;
    return typeof n === "number" && Number.isInteger(n) && n > 0;
}

const redondear = (n) => Math.round(n * 100) / 100;

// Devuelve el pedido completo (cabecera + detalle + total) o null si no existe
const obtenerPedido = async (db, id) => {
    const [cab] = await db.query(
        `select p.ped_id, p.ped_numero, p.ped_fecha, p.ped_estado, p.ped_observacion,
                p.ped_fecha_actualizacion,
                c.cli_id, c.cli_identificacion, c.cli_nombre, c.cli_telefono, c.cli_correo,
                u.usr_id, u.usr_nombre as vendedor
         from pedidos p
         inner join clientes c on c.cli_id = p.cli_id
         inner join usuarios u on u.usr_id = p.usr_id
         where p.ped_id = ?`,
        [id]
    );
    if (cab.length === 0) return null;

    const [det] = await db.query(
        `select d.det_id, d.prod_id, pr.prod_codigo, pr.prod_nombre,
                d.det_cantidad, d.det_precio, d.det_subtotal
         from pedidos_detalle d
         inner join productos pr on pr.prod_id = d.prod_id
         where d.ped_id = ?
         order by d.det_id`,
        [id]
    );

    const detalle = det.map(d => ({
        ...d,
        det_precio: Number(d.det_precio),
        det_subtotal: Number(d.det_subtotal)
    }));

    return {
        ...cab[0],
        total_items: detalle.reduce((s, d) => s + d.det_cantidad, 0),
        total: redondear(detalle.reduce((s, d) => s + d.det_subtotal, 0)),
        detalle
    };
}

// Valida el cuerpo del POST y agrupa productos repetidos
const validarNuevoPedido = (body) => {
    const { cli_id, ped_observacion, detalle } = body || {};

    if (!enteroPositivo(cli_id)) {
        throw new ErrorNegocio(400, "cli_id es obligatorio y debe ser un número válido");
    }
    if (ped_observacion != null && (typeof ped_observacion !== "string" || ped_observacion.length > 255)) {
        throw new ErrorNegocio(400, "ped_observacion debe ser texto de máximo 255 caracteres");
    }
    if (!Array.isArray(detalle) || detalle.length === 0) {
        throw new ErrorNegocio(400, "detalle es obligatorio: envíe al menos un producto [{prod_id, cantidad}]");
    }
    if (detalle.length > 50) {
        throw new ErrorNegocio(400, "Un pedido admite máximo 50 líneas de detalle");
    }

    const items = new Map();   // prod_id -> cantidad total
    for (const linea of detalle) {
        if (!enteroPositivo(linea?.prod_id) || !enteroPositivo(linea?.cantidad)) {
            throw new ErrorNegocio(400, "Cada línea del detalle necesita prod_id y cantidad (enteros mayores a 0)");
        }
        const prodId = Number(linea.prod_id);
        items.set(prodId, (items.get(prodId) || 0) + Number(linea.cantidad));
    }

    return { cli_id: Number(cli_id), observacion: ped_observacion ?? null, items };
}

//listar pedidos --GET /pedidos?estado=&cli_id=&desde=&hasta=
export const getPedidos = async (req, res) => {
    try {
        const { estado, cli_id, desde, hasta } = req.query;
        const where = [];
        const params = [];

        if (estado) {
            const e = String(estado).toUpperCase();
            if (!ESTADOS.includes(e)) {
                throw new ErrorNegocio(400, `estado inválido. Use: ${ESTADOS.join(", ")}`);
            }
            where.push("p.ped_estado = ?");
            params.push(e);
        }
        if (cli_id) {
            if (!enteroPositivo(cli_id)) throw new ErrorNegocio(400, "cli_id debe ser un número");
            where.push("p.cli_id = ?");
            params.push(Number(cli_id));
        }
        const fechaOk = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f);
        if (desde) {
            if (!fechaOk(desde)) throw new ErrorNegocio(400, "desde debe tener formato AAAA-MM-DD");
            where.push("p.ped_fecha >= ?");
            params.push(`${desde} 00:00:00`);
        }
        if (hasta) {
            if (!fechaOk(hasta)) throw new ErrorNegocio(400, "hasta debe tener formato AAAA-MM-DD");
            where.push("p.ped_fecha <= ?");
            params.push(`${hasta} 23:59:59`);
        }

        const [result] = await conmysql.query(
            `select p.ped_id, p.ped_numero, p.ped_fecha, p.ped_estado, p.ped_observacion,
                    c.cli_id, c.cli_identificacion, c.cli_nombre,
                    u.usr_id, u.usr_nombre as vendedor,
                    (select coalesce(sum(d.det_cantidad), 0) from pedidos_detalle d where d.ped_id = p.ped_id) as total_items,
                    (select coalesce(sum(d.det_subtotal), 0) from pedidos_detalle d where d.ped_id = p.ped_id) as total
             from pedidos p
             inner join clientes c on c.cli_id = p.cli_id
             inner join usuarios u on u.usr_id = p.usr_id
             ${where.length ? "where " + where.join(" and ") : ""}
             order by p.ped_fecha desc, p.ped_id desc`,
            params
        );

        res.json({
            total: result.length,
            data: result.map(p => ({ ...p, total_items: Number(p.total_items), total: Number(p.total) }))
        });
    } catch (error) {
        responderError(res, error, "Error al obtener los pedidos");
    }
}

//buscar un pedido por id (con su detalle) --GET /pedidos/:id
export const getPedidosXID = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const pedido = await obtenerPedido(conmysql, Number(req.params.id));
        if (!pedido) throw new ErrorNegocio(404, "Pedido no encontrado");
        res.json(pedido);
    } catch (error) {
        responderError(res, error, "Error al obtener el pedido");
    }
}

//crear un pedido --POST /pedidos
// Body: { "cli_id": 1, "ped_observacion": "...", "detalle": [ { "prod_id": 1, "cantidad": 2 } ] }
// El vendedor sale del TOKEN, el precio sale de la tabla productos y el stock se descuenta.
export const postPedido = async (req, res) => {
    let conn;
    try {
        const { cli_id, observacion, items } = validarNuevoPedido(req.body);

        conn = await conmysql.getConnection();
        await conn.beginTransaction();

        // 1. El cliente debe existir y estar activo
        const [cli] = await conn.query(
            "select cli_id from clientes where cli_id = ? and cli_activo = 1",
            [cli_id]
        );
        if (cli.length === 0) throw new ErrorNegocio(404, "Cliente no encontrado o inactivo");

        // 2. Bloquear los productos del pedido para evitar vender el mismo stock dos veces
        const ids = [...items.keys()];
        const [prods] = await conn.query(
            `select prod_id, prod_nombre, prod_precio, prod_stock, prod_activo
             from productos where prod_id in (?) for update`,
            [ids]
        );
        const mapaProds = new Map(prods.map(p => [p.prod_id, p]));

        const problemas = [];
        for (const [prodId, cantidad] of items) {
            const p = mapaProds.get(prodId);
            if (!p) problemas.push(`El producto ${prodId} no existe`);
            else if (!p.prod_activo) problemas.push(`El producto "${p.prod_nombre}" está inactivo`);
            else if (p.prod_stock < cantidad) {
                problemas.push(`Stock insuficiente para "${p.prod_nombre}": disponible ${p.prod_stock}, solicitado ${cantidad}`);
            }
        }
        if (problemas.length > 0) throw new ErrorNegocio(409, problemas.join(" | "));

        // 3. Generar el número: PED-AAAA-0001, PED-AAAA-0002...
        const anio = new Date().getFullYear();
        const [ult] = await conn.query(
            "select ped_numero from pedidos where ped_numero like ? order by ped_numero desc limit 1 for update",
            [`PED-${anio}-%`]
        );
        const secuencia = ult.length ? Number(ult[0].ped_numero.split("-")[2]) + 1 : 1;
        const numero = `PED-${anio}-${String(secuencia).padStart(4, "0")}`;

        // 4. Cabecera (el vendedor es el usuario del token)
        const [cab] = await conn.query(
            "insert into pedidos (ped_numero, cli_id, usr_id, ped_observacion) values (?,?,?,?)",
            [numero, cli_id, req.usuario.usr_id, observacion]
        );
        const pedId = cab.insertId;

        // 5. Detalle con el precio actual del producto + descuento de stock
        for (const [prodId, cantidad] of items) {
            const p = mapaProds.get(prodId);
            await conn.query(
                "insert into pedidos_detalle (ped_id, prod_id, det_cantidad, det_precio) values (?,?,?,?)",
                [pedId, prodId, cantidad, p.prod_precio]
            );
            await conn.query(
                "update productos set prod_stock = prod_stock - ? where prod_id = ?",
                [cantidad, prodId]
            );
        }

        await conn.commit();

        const pedido = await obtenerPedido(conmysql, pedId);
        res.status(201).json({ message: "Pedido creado", ...pedido });
    } catch (error) {
        if (conn) await conn.rollback();   // si algo falla, no queda nada a medias
        responderError(res, error, "Error al crear el pedido");
    } finally {
        if (conn) conn.release();
    }
}

//cambiar el estado --PATCH /pedidos/:id/estado   Body: { "estado": "APROBADO" }
export const patchEstadoPedido = async (req, res) => {
    let conn;
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);

        const nuevo = typeof req.body?.estado === "string" ? req.body.estado.trim().toUpperCase() : "";
        if (!ESTADOS.includes(nuevo)) {
            throw new ErrorNegocio(400, `estado inválido. Use: ${ESTADOS.join(", ")}`);
        }

        conn = await conmysql.getConnection();
        await conn.beginTransaction();

        const [rows] = await conn.query(
            "select ped_estado from pedidos where ped_id = ? for update",
            [id]
        );
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");

        const actual = rows[0].ped_estado;
        if (!TRANSICIONES[actual].includes(nuevo)) {
            const permitidos = TRANSICIONES[actual].length ? TRANSICIONES[actual].join(", ") : "ninguno (estado final)";
            throw new ErrorNegocio(409, `No se puede pasar de ${actual} a ${nuevo}. Cambios permitidos: ${permitidos}`);
        }

        // Al anular, el stock vuelve a los productos
        if (nuevo === "ANULADO") {
            const [det] = await conn.query(
                "select prod_id, det_cantidad from pedidos_detalle where ped_id = ?",
                [id]
            );
            for (const d of det) {
                await conn.query(
                    "update productos set prod_stock = prod_stock + ? where prod_id = ?",
                    [d.det_cantidad, d.prod_id]
                );
            }
        }

        await conn.query("update pedidos set ped_estado = ? where ped_id = ?", [nuevo, id]);
        await conn.commit();

        const pedido = await obtenerPedido(conmysql, id);
        res.json({ message: `Pedido ${actual} → ${nuevo}`, ...pedido });
    } catch (error) {
        if (conn) await conn.rollback();
        responderError(res, error, "Error al cambiar el estado del pedido");
    } finally {
        if (conn) conn.release();
    }
}

//modificar la observación --PATCH /pedidos/:id   Body: { "ped_observacion": "..." }
export const patchPedido = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);
        const obs = req.body?.ped_observacion;

        if (typeof obs !== "string" || obs.length > 255) {
            throw new ErrorNegocio(400, "ped_observacion es obligatoria (texto de máximo 255 caracteres)");
        }

        const [rows] = await conmysql.query("select ped_estado from pedidos where ped_id = ?", [id]);
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");
        if (!["PENDIENTE", "APROBADO"].includes(rows[0].ped_estado)) {
            throw new ErrorNegocio(409, `No se puede modificar un pedido ${rows[0].ped_estado}`);
        }

        await conmysql.query("update pedidos set ped_observacion = ? where ped_id = ?", [obs, id]);
        res.json({ message: "Observación actualizada" });
    } catch (error) {
        responderError(res, error, "Error al actualizar el pedido");
    }
}

//eliminar un pedido --DELETE /pedidos/:id   (solo si ya está ANULADO; borra también su detalle)
export const deletePedido = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);

        const [rows] = await conmysql.query("select ped_estado from pedidos where ped_id = ?", [id]);
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");
        if (rows[0].ped_estado !== "ANULADO") {
            throw new ErrorNegocio(409, "Solo se pueden eliminar pedidos ANULADOS. Anule el pedido primero");
        }

        await conmysql.query("delete from pedidos where ped_id = ?", [id]);   // el detalle se borra en cascada
        res.json({ message: "Pedido eliminado" });
    } catch (error) {
        responderError(res, error, "Error al eliminar el pedido");
    }
=======
import { conmysql } from "../bd.js";

const ESTADOS = ["PENDIENTE", "APROBADO", "ENTREGADO", "ANULADO"];

// Flujo permitido de estados
const TRANSICIONES = {
    PENDIENTE: ["APROBADO", "ANULADO"],
    APROBADO: ["ENTREGADO", "ANULADO"],
    ENTREGADO: [],
    ANULADO: []
};

// Error "esperado" (validaciones de negocio) con su código HTTP
class ErrorNegocio extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const responderError = (res, error, mensaje) => {
    if (error instanceof ErrorNegocio) {
        return res.status(error.status).json({ message: error.message });
    }
    if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Conflicto al generar el pedido, intente nuevamente" });
    }
    console.error(error);
    res.status(500).json({ message: mensaje });
}

const enteroPositivo = (v) => {
    const n = (typeof v === "string" && v.trim() !== "") ? Number(v) : v;
    return typeof n === "number" && Number.isInteger(n) && n > 0;
}

const redondear = (n) => Math.round(n * 100) / 100;

// Devuelve el pedido completo (cabecera + detalle + total) o null si no existe
const obtenerPedido = async (db, id) => {
    const [cab] = await db.query(
        `select p.ped_id, p.ped_numero, p.ped_fecha, p.ped_estado, p.ped_observacion,
                p.ped_fecha_actualizacion,
                c.cli_id, c.cli_identificacion, c.cli_nombre, c.cli_telefono, c.cli_correo,
                u.usr_id, u.usr_nombre as vendedor
         from pedidos p
         inner join clientes c on c.cli_id = p.cli_id
         inner join usuarios u on u.usr_id = p.usr_id
         where p.ped_id = ?`,
        [id]
    );
    if (cab.length === 0) return null;

    const [det] = await db.query(
        `select d.det_id, d.prod_id, pr.prod_codigo, pr.prod_nombre,
                d.det_cantidad, d.det_precio, d.det_subtotal
         from pedidos_detalle d
         inner join productos pr on pr.prod_id = d.prod_id
         where d.ped_id = ?
         order by d.det_id`,
        [id]
    );

    const detalle = det.map(d => ({
        ...d,
        det_precio: Number(d.det_precio),
        det_subtotal: Number(d.det_subtotal)
    }));

    return {
        ...cab[0],
        total_items: detalle.reduce((s, d) => s + d.det_cantidad, 0),
        total: redondear(detalle.reduce((s, d) => s + d.det_subtotal, 0)),
        detalle
    };
}

// Valida el cuerpo del POST y agrupa productos repetidos
const validarNuevoPedido = (body) => {
    const { cli_id, ped_observacion, detalle } = body || {};

    if (!enteroPositivo(cli_id)) {
        throw new ErrorNegocio(400, "cli_id es obligatorio y debe ser un número válido");
    }
    if (ped_observacion != null && (typeof ped_observacion !== "string" || ped_observacion.length > 255)) {
        throw new ErrorNegocio(400, "ped_observacion debe ser texto de máximo 255 caracteres");
    }
    if (!Array.isArray(detalle) || detalle.length === 0) {
        throw new ErrorNegocio(400, "detalle es obligatorio: envíe al menos un producto [{prod_id, cantidad}]");
    }
    if (detalle.length > 50) {
        throw new ErrorNegocio(400, "Un pedido admite máximo 50 líneas de detalle");
    }

    const items = new Map();   // prod_id -> cantidad total
    for (const linea of detalle) {
        if (!enteroPositivo(linea?.prod_id) || !enteroPositivo(linea?.cantidad)) {
            throw new ErrorNegocio(400, "Cada línea del detalle necesita prod_id y cantidad (enteros mayores a 0)");
        }
        const prodId = Number(linea.prod_id);
        items.set(prodId, (items.get(prodId) || 0) + Number(linea.cantidad));
    }

    return { cli_id: Number(cli_id), observacion: ped_observacion ?? null, items };
}

//listar pedidos --GET /pedidos?estado=&cli_id=&desde=&hasta=
export const getPedidos = async (req, res) => {
    try {
        const { estado, cli_id, desde, hasta } = req.query;
        const where = [];
        const params = [];

        if (estado) {
            const e = String(estado).toUpperCase();
            if (!ESTADOS.includes(e)) {
                throw new ErrorNegocio(400, `estado inválido. Use: ${ESTADOS.join(", ")}`);
            }
            where.push("p.ped_estado = ?");
            params.push(e);
        }
        if (cli_id) {
            if (!enteroPositivo(cli_id)) throw new ErrorNegocio(400, "cli_id debe ser un número");
            where.push("p.cli_id = ?");
            params.push(Number(cli_id));
        }
        const fechaOk = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f);
        if (desde) {
            if (!fechaOk(desde)) throw new ErrorNegocio(400, "desde debe tener formato AAAA-MM-DD");
            where.push("p.ped_fecha >= ?");
            params.push(`${desde} 00:00:00`);
        }
        if (hasta) {
            if (!fechaOk(hasta)) throw new ErrorNegocio(400, "hasta debe tener formato AAAA-MM-DD");
            where.push("p.ped_fecha <= ?");
            params.push(`${hasta} 23:59:59`);
        }

        const [result] = await conmysql.query(
            `select p.ped_id, p.ped_numero, p.ped_fecha, p.ped_estado, p.ped_observacion,
                    c.cli_id, c.cli_identificacion, c.cli_nombre,
                    u.usr_id, u.usr_nombre as vendedor,
                    (select coalesce(sum(d.det_cantidad), 0) from pedidos_detalle d where d.ped_id = p.ped_id) as total_items,
                    (select coalesce(sum(d.det_subtotal), 0) from pedidos_detalle d where d.ped_id = p.ped_id) as total
             from pedidos p
             inner join clientes c on c.cli_id = p.cli_id
             inner join usuarios u on u.usr_id = p.usr_id
             ${where.length ? "where " + where.join(" and ") : ""}
             order by p.ped_fecha desc, p.ped_id desc`,
            params
        );

        res.json({
            total: result.length,
            data: result.map(p => ({ ...p, total_items: Number(p.total_items), total: Number(p.total) }))
        });
    } catch (error) {
        responderError(res, error, "Error al obtener los pedidos");
    }
}

//buscar un pedido por id (con su detalle) --GET /pedidos/:id
export const getPedidosXID = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const pedido = await obtenerPedido(conmysql, Number(req.params.id));
        if (!pedido) throw new ErrorNegocio(404, "Pedido no encontrado");
        res.json(pedido);
    } catch (error) {
        responderError(res, error, "Error al obtener el pedido");
    }
}

//crear un pedido --POST /pedidos
// Body: { "cli_id": 1, "ped_observacion": "...", "detalle": [ { "prod_id": 1, "cantidad": 2 } ] }
// El vendedor sale del TOKEN, el precio sale de la tabla productos y el stock se descuenta.
export const postPedido = async (req, res) => {
    let conn;
    try {
        const { cli_id, observacion, items } = validarNuevoPedido(req.body);

        conn = await conmysql.getConnection();
        await conn.beginTransaction();

        // 1. El cliente debe existir y estar activo
        const [cli] = await conn.query(
            "select cli_id from clientes where cli_id = ? and cli_activo = 1",
            [cli_id]
        );
        if (cli.length === 0) throw new ErrorNegocio(404, "Cliente no encontrado o inactivo");

        // 2. Bloquear los productos del pedido para evitar vender el mismo stock dos veces
        const ids = [...items.keys()];
        const [prods] = await conn.query(
            `select prod_id, prod_nombre, prod_precio, prod_stock, prod_activo
             from productos where prod_id in (?) for update`,
            [ids]
        );
        const mapaProds = new Map(prods.map(p => [p.prod_id, p]));

        const problemas = [];
        for (const [prodId, cantidad] of items) {
            const p = mapaProds.get(prodId);
            if (!p) problemas.push(`El producto ${prodId} no existe`);
            else if (!p.prod_activo) problemas.push(`El producto "${p.prod_nombre}" está inactivo`);
            else if (p.prod_stock < cantidad) {
                problemas.push(`Stock insuficiente para "${p.prod_nombre}": disponible ${p.prod_stock}, solicitado ${cantidad}`);
            }
        }
        if (problemas.length > 0) throw new ErrorNegocio(409, problemas.join(" | "));

        // 3. Generar el número: PED-AAAA-0001, PED-AAAA-0002...
        const anio = new Date().getFullYear();
        const [ult] = await conn.query(
            "select ped_numero from pedidos where ped_numero like ? order by ped_numero desc limit 1 for update",
            [`PED-${anio}-%`]
        );
        const secuencia = ult.length ? Number(ult[0].ped_numero.split("-")[2]) + 1 : 1;
        const numero = `PED-${anio}-${String(secuencia).padStart(4, "0")}`;

        // 4. Cabecera (el vendedor es el usuario del token)
        const [cab] = await conn.query(
            "insert into pedidos (ped_numero, cli_id, usr_id, ped_observacion) values (?,?,?,?)",
            [numero, cli_id, req.usuario.usr_id, observacion]
        );
        const pedId = cab.insertId;

        // 5. Detalle con el precio actual del producto + descuento de stock
        for (const [prodId, cantidad] of items) {
            const p = mapaProds.get(prodId);
            await conn.query(
                "insert into pedidos_detalle (ped_id, prod_id, det_cantidad, det_precio) values (?,?,?,?)",
                [pedId, prodId, cantidad, p.prod_precio]
            );
            await conn.query(
                "update productos set prod_stock = prod_stock - ? where prod_id = ?",
                [cantidad, prodId]
            );
        }

        await conn.commit();

        const pedido = await obtenerPedido(conmysql, pedId);
        res.status(201).json({ message: "Pedido creado", ...pedido });
    } catch (error) {
        if (conn) await conn.rollback();   // si algo falla, no queda nada a medias
        responderError(res, error, "Error al crear el pedido");
    } finally {
        if (conn) conn.release();
    }
}

//cambiar el estado --PATCH /pedidos/:id/estado   Body: { "estado": "APROBADO" }
export const patchEstadoPedido = async (req, res) => {
    let conn;
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);

        const nuevo = typeof req.body?.estado === "string" ? req.body.estado.trim().toUpperCase() : "";
        if (!ESTADOS.includes(nuevo)) {
            throw new ErrorNegocio(400, `estado inválido. Use: ${ESTADOS.join(", ")}`);
        }

        conn = await conmysql.getConnection();
        await conn.beginTransaction();

        const [rows] = await conn.query(
            "select ped_estado from pedidos where ped_id = ? for update",
            [id]
        );
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");

        const actual = rows[0].ped_estado;
        if (!TRANSICIONES[actual].includes(nuevo)) {
            const permitidos = TRANSICIONES[actual].length ? TRANSICIONES[actual].join(", ") : "ninguno (estado final)";
            throw new ErrorNegocio(409, `No se puede pasar de ${actual} a ${nuevo}. Cambios permitidos: ${permitidos}`);
        }

        // Al anular, el stock vuelve a los productos
        if (nuevo === "ANULADO") {
            const [det] = await conn.query(
                "select prod_id, det_cantidad from pedidos_detalle where ped_id = ?",
                [id]
            );
            for (const d of det) {
                await conn.query(
                    "update productos set prod_stock = prod_stock + ? where prod_id = ?",
                    [d.det_cantidad, d.prod_id]
                );
            }
        }

        await conn.query("update pedidos set ped_estado = ? where ped_id = ?", [nuevo, id]);
        await conn.commit();

        const pedido = await obtenerPedido(conmysql, id);
        res.json({ message: `Pedido ${actual} → ${nuevo}`, ...pedido });
    } catch (error) {
        if (conn) await conn.rollback();
        responderError(res, error, "Error al cambiar el estado del pedido");
    } finally {
        if (conn) conn.release();
    }
}

//modificar la observación --PATCH /pedidos/:id   Body: { "ped_observacion": "..." }
export const patchPedido = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);
        const obs = req.body?.ped_observacion;

        if (typeof obs !== "string" || obs.length > 255) {
            throw new ErrorNegocio(400, "ped_observacion es obligatoria (texto de máximo 255 caracteres)");
        }

        const [rows] = await conmysql.query("select ped_estado from pedidos where ped_id = ?", [id]);
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");
        if (!["PENDIENTE", "APROBADO"].includes(rows[0].ped_estado)) {
            throw new ErrorNegocio(409, `No se puede modificar un pedido ${rows[0].ped_estado}`);
        }

        await conmysql.query("update pedidos set ped_observacion = ? where ped_id = ?", [obs, id]);
        res.json({ message: "Observación actualizada" });
    } catch (error) {
        responderError(res, error, "Error al actualizar el pedido");
    }
}

//eliminar un pedido --DELETE /pedidos/:id   (solo si ya está ANULADO; borra también su detalle)
export const deletePedido = async (req, res) => {
    try {
        if (!enteroPositivo(req.params.id)) {
            throw new ErrorNegocio(400, "El id del pedido debe ser un número");
        }
        const id = Number(req.params.id);

        const [rows] = await conmysql.query("select ped_estado from pedidos where ped_id = ?", [id]);
        if (rows.length === 0) throw new ErrorNegocio(404, "Pedido no encontrado");
        if (rows[0].ped_estado !== "ANULADO") {
            throw new ErrorNegocio(409, "Solo se pueden eliminar pedidos ANULADOS. Anule el pedido primero");
        }

        await conmysql.query("delete from pedidos where ped_id = ?", [id]);   // el detalle se borra en cascada
        res.json({ message: "Pedido eliminado" });
    } catch (error) {
        responderError(res, error, "Error al eliminar el pedido");
    }
>>>>>>> 2e094ff77249a5a8fe174f06ddfe9d7bea8e01d3
}