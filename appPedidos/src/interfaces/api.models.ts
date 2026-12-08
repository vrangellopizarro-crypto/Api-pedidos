export interface Usuario {
  usr_id: number;
  usr_usuario: string;
  usr_nombre: string;
  usr_correo: string | null;
}

export interface Rol {
  rol_id: number;
  rol_nombre: string;
  rol_descripcion: string | null;
}

export interface Menu {
  men_id: number;
  men_nombre: string;
  men_url: string | null;
  men_icono: string | null;
  men_padre: number | null;
  rme_ver: number;
  rme_crear: number;
  rme_editar: number;
  rme_eliminar: number;
  hijos: Menu[];
}

// Respuesta de POST /api/login
export interface LoginResponse {
  message: string;
  token: string;
  tipo: string;
  expira_en: string;
  usuario: Usuario;
  rol: Rol;
  total_menus: number;
  menus: Menu[];
}

export interface Cliente {
  cli_id: number;
  cli_identificacion: string;
  cli_nombre: string;
  cli_telefono: string | null;
  cli_correo: string | null;
  cli_direccion: string | null;
  cli_pais: string | null;
  cli_ciudad: string | null;
  cli_activo: number;
}

// Respuesta de GET /api/clientes
export interface ClientesResponse {
  total: number;
  data: Cliente[];
}

export interface Producto {
  prod_id: number;
  prod_codigo: string;
  prod_nombre: string;
  prod_descripcion: string | null;
  prod_stock: number | string;
  prod_precio: number | string;
  prod_activo: number | boolean;
  prod_imagen: string | null;
}

export interface ProductosResponse {
  total: number;
  data: Producto[];
}

export interface PedidoRequest {
  cli_id: number;
  ped_observacion?: string;
  detalle: { prod_id: number; cantidad: number }[];
}

export interface PedidoResponse {
  message: string;
  ped_id: number;
  ped_numero: string;
  total: number;
  total_items: number;
}

export interface PedidoListado {
  ped_id: number;
  ped_numero: string;
  ped_fecha: string;
  ped_estado: string;
  ped_observacion: string | null;
  cli_id: number;
  cli_identificacion: string;
  cli_nombre: string;
  usr_id: number;
  vendedor: string;
  total_items: number;
  total: number;
}

export interface PedidosResponse {
  total: number;
  data: PedidoListado[];
}

export interface PedidoDetalleLinea {
  det_id: number;
  prod_id: number;
  prod_codigo: string;
  prod_nombre: string;
  det_cantidad: number;
  det_precio: number;
  det_subtotal: number;
}

export interface PedidoDetalle extends PedidoListado {
  ped_fecha_actualizacion: string | null;
  cli_telefono: string | null;
  cli_correo: string | null;
  detalle: PedidoDetalleLinea[];
}
