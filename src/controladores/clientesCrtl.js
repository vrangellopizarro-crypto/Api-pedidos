import { conmysql } from "../bd.js";


const CAMPOS = [
    "cli_identificacion",
    "cli_nombre",
    "cli_telefono",
    "cli_correo",
    "cli_direccion",
    "cli_pais",
    "cli_ciudad"
];

//listar los clientes "select * from clientes"
export const getClientes = async (req, res) => {
    try {
        const [result] = await conmysql.query("select * from clientes");
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los clientes" });
    }
}

//buscar por id
export const getClientesXID = async (req, res) => {
    try {
        const [result] = await conmysql.query("select * from clientes where cli_id=?", [req.params.id]);
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        res.status(500).json({ message: "Error al obtener los clientes" });
    }
}

//insertar un cliente --POST
export const postCliente = async (req, res) => {
    try {
        const {
            cli_identificacion, cli_nombre, cli_telefono, cli_correo,
            cli_direccion, cli_pais, cli_ciudad
        } = req.body;

        if (!cli_identificacion || !cli_nombre) {
            return res.status(400).json({ message: "cli_identificacion y cli_nombre son obligatorios" });
        }

        const [result] = await conmysql.query(
            `insert into clientes
             (cli_identificacion, cli_nombre, cli_telefono, cli_correo, cli_direccion, cli_pais, cli_ciudad, cli_fecha_creacion)
             values (?,?,?,?,?,?,?,NOW())`,
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo,
             cli_direccion, cli_pais, cli_ciudad]
        );

        res.status(201).json({ message: "Cliente creado", cli_id: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al insertar el cliente" });
    }
}

//modificar un cliente (todos los campos) --PUT
export const putCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            cli_identificacion, cli_nombre, cli_telefono, cli_correo,
            cli_direccion, cli_pais, cli_ciudad
        } = req.body;

        if (!cli_identificacion || !cli_nombre) {
            return res.status(400).json({ message: "cli_identificacion y cli_nombre son obligatorios" });
        }

        const [result] = await conmysql.query(
            `update clientes set
                cli_identificacion=?, cli_nombre=?, cli_telefono=?, cli_correo=?,
                cli_direccion=?, cli_pais=?, cli_ciudad=?
             where cli_id=?`,
            [cli_identificacion, cli_nombre, cli_telefono, cli_correo,
             cli_direccion, cli_pais, cli_ciudad, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Cliente no encontrado" });
        }
        res.json({ message: "Cliente actualizado" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al actualizar el cliente" });
    }
}

//modificar un cliente (solo los campos enviados) --PATCH
export const patchCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const campos = Object.keys(req.body).filter(c => CAMPOS.includes(c));

        if (campos.length === 0) {
            return res.status(400).json({ message: "No se enviaron campos válidos para actualizar" });
        }

        const set = campos.map(c => `${c}=?`).join(", ");
        const valores = campos.map(c => req.body[c]);

        const [result] = await conmysql.query(
            `update clientes set ${set} where cli_id=?`,
            [...valores, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Cliente no encontrado" });
        }
        res.json({ message: "Cliente actualizado parcialmente" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al actualizar el cliente" });
    }
}

//eliminar un cliente --DELETE
export const deleteCliente = async (req, res) => {
    try {
        const [result] = await conmysql.query("delete from clientes where cli_id=?", [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Cliente no encontrado" });
        }
        res.json({ message: "Cliente eliminado" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al eliminar el cliente" });
    }
}
