/**
 * Photo slots. Files live in public/photos and are meant to be replaced
 * with real Hot Water Experts photos before launch.
 * Current files are design photos (stock or generated). Do not present them as named employees.
 */
export const media = {
  hero: "/photos/tech.jpg",
  heroAlt: "Technician kneeling beside a tank water heater in a garage",
  tank: "/photos/hero.jpg",
  tankAlt: "Tank water heater with copper lines in a garage",
  tankless: "/photos/tankless.jpg",
  tanklessAlt: "Wall-mounted tankless water heater",
  heatPump: "/photos/heatpump.jpg",
  heatPumpAlt: "Heat pump water heater in a garage",
  tech: "/photos/tech.jpg",
  techAlt: "Technician working on a water heater",
  techWall: "/photos/tech_wall.jpg",
  techWallAlt: "Technician at a wall-mounted water heater",
  sink: "/photos/sink.jpg",
  sinkAlt: "Kitchen sink with running water",
  logo: "/brand/logo-horizontal.png",
  logoSidebar: "/brand/logo-sidebar.png",
  logoReversed: "/brand/logo-horizontal-reversed.png",
  icon: "/brand/logo-icon.png",
  iconReversed: "/brand/logo-icon-reversed.png",
} as const;

export const heaterImages: Record<string, string> = {
  gas_tank: "/photos/gas.webp",
  electric_tank: "/photos/electric.webp",
  tankless: "/photos/tankless.webp",
  heat_pump: "/photos/hybrid.webp",
};
