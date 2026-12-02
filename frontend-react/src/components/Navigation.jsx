import logoutIcon from "../assets/logout.png";

function Navigation({ page, onNavigate, onLogout, busy }) {
  return (
    <nav className="navigation" aria-label="Main navigation">
      <h2 className="navigation-brand">BabyLog</h2>

      {[
        ["home", "Home"],
        ["timeline", "Timeline"],
        ["profile", "Baby Profile"],
        ["transfer", "Import / Export"],
      ].map(([value, label]) => (
        <button
          key={value}
          className={page === value ? "active" : ""}
          onClick={() => onNavigate(value)}
          disabled={busy}
        >
          {label}
        </button>
      ))}

      <button className="logout-button" onClick={onLogout} disabled={busy}>
        <img src={logoutIcon} alt="" />
        {busy ? "Logging out..." : "Log out"}
      </button>
    </nav>
  );
}

export default Navigation;