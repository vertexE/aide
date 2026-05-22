type NavItem = {
  index: string;
  label: string;
  active?: boolean;
};

type NavHeaderProps = {
  items: NavItem[];
};

export function NavHeader({ items }: NavHeaderProps) {
  return (
    <header className="nav-header" aria-label="Primary">
      {items.map((item) => (
        <button
          key={`${item.index}-${item.label}`}
          className={`nav-link${item.active ? " is-active" : ""}`}
          type="button"
        >
          <span>[{item.index} {item.label}]</span>
        </button>
      ))}
    </header>
  );
}
