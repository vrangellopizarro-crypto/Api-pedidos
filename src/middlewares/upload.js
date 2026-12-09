import multer from 'multer';
import path from 'path';
import { randomUUID } from 'crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'fs';
import { fileURLToPath } from 'url';

// Para obtener el directorio actual en ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const bundledUploadsDir = path.join(__dirname, '../uploads');
export const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || bundledUploadsDir);

mkdirSync(UPLOADS_DIR, { recursive: true });

// Seed bundled product images into a persistent Render disk without overwriting uploads.
if (UPLOADS_DIR !== path.resolve(bundledUploadsDir)) {
  for (const entry of readdirSync(bundledUploadsDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const source = path.join(bundledUploadsDir, entry.name);
    const destination = path.join(UPLOADS_DIR, entry.name);
    if (!existsSync(destination)) copyFileSync(source, destination);
  }
}

// Configurar destino y nombre del archivo
const storage = multer.diskStorage({
  destination: UPLOADS_DIR, // Carpeta destino
  filename: (req, file, cb) => {
    const uniqueName = `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`;
    cb(null, uniqueName);
  }
});

// Validar tipo de archivo (solo imágenes)
const fileFilter = (req, file, cb) => {
  const allowedTypes = new Map([
    ['.jpg', 'image/jpeg'],
    ['.jpeg', 'image/jpeg'],
    ['.png', 'image/png'],
    ['.gif', 'image/gif']
  ]);
  const extension = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.get(extension) === file.mimetype) {
    return cb(null, true);
  }
  cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, gif)'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // máximo 2 MB
});

export default upload;
