export default function BottomBar({ children }) {
  return (
    <nav
      className="bottomBar bottomBar--adaptive safe"
      aria-label="Acciones inferiores"
    >
      <div className="bottomBar-inner glass glowline">{children}</div>
    </nav>
  );
}