import bcrypt from "bcryptjs";
import { conmysql } from "./src/bd.js";

const hash = await bcrypt.hash("Admin123*", 10);
const [result] = await conmysql.query(
    "update usuarios set usr_clave = ?",
    [hash]
);
console.log("Usuarios actualizados:", result.affectedRows);
process.exit(0);