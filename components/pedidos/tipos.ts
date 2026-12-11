export type Dieta = "vegetariano" | "no-vegetariano" | "huevo";
export type Proteina = "camaron" | "pescado" | "res" | "cerdo" | "loroco";
export type Categoria = "pizza" | "hamburguesas" | "ensaladas" | "sopas" | "postres" | "bebidas";
export type TipoPedido = "mesa" | "llevar" | "domicilio";

export type Producto = {
  /** Slug del nombre: minúsculas, sin tildes, guiones. Ej.: "pizza-margarita". */
  id: string;
  nombre: string;
  /** Dólares (USD). */
  precio: number;
  categoria: Categoria;
  dieta: Dieta;
  proteina?: Proteina;
  /** Ruta pública (p. ej. "/productos/pizza-margarita.webp"). Sin foto → se muestra un marcador. */
  imagen?: string;
};

export type LineaPedido = {
  producto: Producto;
  cantidad: number;
  /** Personalización, p. ej. "Aderezo: mil islas". */
  nota?: string;
};

export const DIETA_LABEL: Record<Dieta, string> = {
  vegetariano: "Vegetariano",
  "no-vegetariano": "No vegetariano",
  huevo: "Huevo",
};

export const PROTEINA_LABEL: Record<Proteina, string> = {
  camaron: "Camarón",
  pescado: "Pescado",
  res: "Res",
  cerdo: "Cerdo",
  loroco: "Loroco",
};

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  pizza: "Pizza",
  hamburguesas: "Hamburguesas",
  ensaladas: "Ensaladas",
  sopas: "Sopas",
  postres: "Postres",
  bebidas: "Bebidas",
};

/** Impuesto sobre el subtotal (el diseño muestra "Impuesto (5%)"). */
export const TASA_IMPUESTO = 0.05;

export const formatoPrecio = (n: number) => `$${n.toFixed(2)}`;
