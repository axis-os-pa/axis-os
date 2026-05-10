import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "AXIS OS",
  description: "Portal base de pedidos para AXIS OS"
};

const navItems = [
  { href: "/", label: "Inicio" },
  { href: "/pedido-nuevo", label: "Pedido nuevo" },
  { href: "/usar-codigo", label: "Usar codigo" },
  { href: "/variante", label: "Variante" },
  { href: "/estado-pedido", label: "Estado" }
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body suppressHydrationWarning>
        <div className="shell">
          <header className="topbar">
            <Link className="brand" href="/">
              AXIS OS
            </Link>
            <nav className="nav" aria-label="Principal">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
