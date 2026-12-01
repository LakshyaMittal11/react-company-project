function Navbar() {
  return (
    <nav className="navbar">
      <a href="#home" className="logo">
        Motion.
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#features">Features</a>
        <a href="#about">About</a>
      </div>
    </nav>
  );
}

export default Navbar;