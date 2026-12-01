function Navbar({ reducedMotion, setReducedMotion }) {
  return (
    <nav className="navbar">
      <h2 className="logo">Motion.</h2>

      <label className="motion-toggle">
        <input
          type="checkbox"
          checked={reducedMotion}
          onChange={(e) =>
            setReducedMotion(e.target.checked)
          }
        />

        Reduce Motion
      </label>
    </nav>
  );
}

export default Navbar;