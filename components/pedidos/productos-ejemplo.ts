import type { Categoria, Dieta, Producto, Proteina } from "./tipos";

const slug = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function crear(
  nombre: string,
  precio: number,
  categoria: Categoria,
  dieta: Dieta,
  proteina?: Proteina,
): Producto {
  return { id: slug(nombre), nombre, precio, categoria, dieta, proteina };
}

const conFoto = (producto: Producto): Producto => ({ ...producto, imagen: `/productos/${producto.id}.webp` });

export const PRODUCTOS_EJEMPLO: Producto[] = [
  ...[
    crear("Pizza margarita", 2.96, "pizza", "vegetariano"),
    crear("Pizza de pepperoni", 3.56, "pizza", "no-vegetariano"),
    crear("Pizza de pollo a la barbacoa", 3.92, "pizza", "no-vegetariano"),
    crear("Suprema vegetariana", 3.32, "pizza", "vegetariano"),
    crear("Pizza de champiñones y trufa", 3.72, "pizza", "vegetariano"),
    crear("Hamburguesa clásica de ternera", 2.96, "hamburguesas", "no-vegetariano", "res"),
    crear("Hamburguesa de pollo crujiente", 2.61, "hamburguesas", "no-vegetariano"),

    crear("Hamburguesa de verduras", 2.25, "hamburguesas", "vegetariano"),
    crear("Hamburguesa smash doble", 3.92, "hamburguesas", "no-vegetariano", "res"),
    crear("Hamburguesa de huevo bhurji", 2.78, "hamburguesas", "huevo"),
    crear("Hamburguesa de paneer tikka", 2.49, "hamburguesas", "vegetariano"),
    crear("Ensalada César", 2.25, "ensaladas", "vegetariano"),
    crear("Ensalada fresca de la huerta", 2.01, "ensaladas", "vegetariano"),
    crear("Ensalada griega", 2.49, "ensaladas", "vegetariano"),

    crear("Bol proteico con huevo", 2.37, "ensaladas", "huevo"),
    crear("Sopa de tomate y albahaca", 1.77, "sopas", "vegetariano"),
    crear("Crema de champiñones", 2.01, "sopas", "vegetariano"),
    crear("Caldo de pollo", 2.13, "sopas", "no-vegetariano"),
    crear("Sopa de limón y cilantro", 1.89, "sopas", "vegetariano"),
    crear("Sopa de huevo", 2.25, "sopas", "huevo"),
    crear("Brownie de chocolate", 1.77, "postres", "vegetariano"),
  ].map(conFoto),

  crear("Copa de helado con cereza", 1.89, "postres", "vegetariano"),
  crear("Cheesecake de fresa", 2.49, "postres", "vegetariano"),
  crear("Tiramisú", 2.61, "postres", "vegetariano"),
  crear("Sopa de camarones", 3.25, "sopas", "no-vegetariano", "camaron"),
  crear("Refresco de cola", 1.18, "bebidas", "vegetariano"),
  crear("Limonada con hierbabuena", 1.53, "bebidas", "vegetariano"),
  crear("Té helado de limón", 1.42, "bebidas", "vegetariano"),
  crear("Caldo de pescado", 2.49, "sopas", "no-vegetariano", "pescado"),
  crear("Hamburguesa de cerdo desmenuzado", 3.14, "hamburguesas", "no-vegetariano", "cerdo"),
  crear("Sopa de loroco", 2.01, "sopas", "vegetariano", "loroco"),
];
