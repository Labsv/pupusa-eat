// Secciones del panel del dueño, en el orden de la barra lateral.
// slug "" = /panel (Inicio).
export const PANEL_SECTIONS = [
  { slug: "", label: "Inicio" },
  { slug: "modificar", label: "Modificar" },
  { slug: "comentarios", label: "Comentarios" },
  { slug: "abrir-cerrar", label: "Abrir / Cerrar" },
  { slug: "reservas", label: "Reservas" },
  { slug: "menu", label: "Menú" },
  { slug: "pedidos", label: "Pedidos" },
  { slug: "cocina", label: "Cocina" },
] as const;

export type PanelSlug = (typeof PANEL_SECTIONS)[number]["slug"];

export const panelHref = (slug: string) => (slug ? `/panel/${slug}` : "/panel");
