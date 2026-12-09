import { conmysql } from "../bd.js";

const CAMPOS = [
    "prod_codigo",
    "prod_nombre",
    "prod_stock",
    "prod_precio",
    "prod_activo",
    "prod_imagen"
];

//listar los productos
export const getProductos = async (req, res) => {
    try {
        const [result] = await conmysql.query("select * from productos");
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener los productos" });
    }
}

//buscar por id
export const getProductosXID = async (req, res) => {
    try {
        const [result] = await conmysql.query("select * from productos where prod_id=?", [req.params.id]);
        res.json({
            total: result.length,
            data: result
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al obtener el producto" });
    }
}

//insertar un producto --POST
export const postProducto = async (req, res) => {
    try {
        const {
            prod_codigo,
            prod_nombre,
            prod_descripcion,
            prod_stock,
            prod_stock_minimo,
            prod_precio,
            prod_activo
        } = req.body;

        // Obtener nombre de la imagen
        const imagen = req.file
            ? `/uploads/${req.file.filename}`
            : null;

        console.log("Datos del producto:", req.body);
        console.log("Archivo de imagen:", req.file);

        // Insertar producto
        const [result] = await conmysql.query(
            `INSERT INTO productos (
                prod_codigo,
                prod_nombre,
                prod_descripcion,
                prod_stock,
                prod_stock_minimo,
                prod_precio,
                prod_activo,
                prod_imagen
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                prod_codigo,
                prod_nombre,
                prod_descripcion,
                prod_stock,
                prod_stock_minimo,
                prod_precio,
                prod_activo,
                imagen
            ]
        );

        return res.status(201).json({
            ok: true,
            id: result.insertId,
            message: "Producto creado con éxito",
           
        });

    } catch (error) {
        console.error("Error al registrar producto:", error);

        return res.status(500).json({
            ok: false,
            message: "Error al registrar el producto",
            error: error.message
        });
    }
};


//modificar un producto (todos los campos) --PUT
export const putProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const { prod_codigo, prod_nombre, prod_descripcion, prod_stock,prod_stock_min, prod_precio, prod_activo, prod_imagen } = req.body;

        if (!prod_codigo || !prod_nombre) {
            return res.status(400).json({ message: "prod_codigo y prod_nombre son obligatorios" });
        }

        const imagen = req.file ? `/uploads/${req.file.filename}` : prod_imagen ?? null;

        const [result] = await conmysql.query(
            `update productos set
                prod_codigo=?, prod_nombre=?, prod_descripcion=?, prod_stock=?, prod_stock_min=?, prod_precio=?, prod_activo=?, prod_imagen=?
             where prod_id=?`,
            [prod_codigo, prod_nombre, prod_descripcion ?? null, prod_stock ?? 0, prod_stock_min ?? 0, prod_precio ?? 0, prod_activo ?? 1, imagen, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json({ message: "Producto actualizado" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al actualizar el producto" });
    }
}

// modificar un producto (solo los campos enviados) --PATCH
export const patchProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const datos = { ...req.body };

        // Si se subió una imagen con Multer, guardar su ruta en prod_imagen
        if (req.file) {
            datos.prod_imagen = `/uploads/${req.file.filename}`;
        }

        const campos = Object.keys(datos).filter(c => CAMPOS.includes(c));

        if (campos.length === 0) {
            return res.status(400).json({ message: "No se enviaron campos válidos para actualizar" });
        }

        const set = campos.map(c => `${c}=?`).join(", ");
        const valores = campos.map(c => datos[c]);

        const [result] = await conmysql.query(
            `update productos set ${set} where prod_id=?`,
            [...valores, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json({
            message: "Producto actualizado parcialmente",
            prod_imagen: datos.prod_imagen
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al actualizar el producto" });
    }
};
//eliminar un producto --DELETE
export const deleteProducto = async (req, res) => {
    try {
        const [result] = await conmysql.query("delete from productos where prod_id=?", [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }
        res.json({ message: "Producto eliminado" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al eliminar el producto" });
    }
}
