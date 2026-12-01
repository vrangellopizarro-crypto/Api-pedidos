import {config} from 'dotenv'
config();
export const BD_HOST=process.env.BD_HOST || 'localhost'
export const BD_DATABASE=process.env.BD_DATABASE || 'base20262'
export const BD_USER=process.env.BD_USER || 'root'
export const BD_PASSWORD=process.env.BD_PASSWORD || ''
export const BD_PORT=Number(process.env.BD_PORT) || 3306
export const PORT=Number(process.env.PORT) || 3000

// TiDB Cloud (y la mayoría de bases en la nube) exigen conexión cifrada.
// En XAMPP local no se define y queda en false.
export const BD_SSL=process.env.BD_SSL === 'true'


export const CORS_ORIGINS=process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
    : '*'

// ---- JWT ----
// JWT_SECRET firma los tokens: debe estar en el .env y no compartirse
export const JWT_SECRET=process.env.JWT_SECRET || 'cambiar_este_secreto_en_el_env'
export const JWT_EXPIRES=process.env.JWT_EXPIRES || '2h'

if (!process.env.JWT_SECRET) {
    console.warn('AVISO: falta JWT_SECRET en el .env, se usa un valor por defecto inseguro')
}
