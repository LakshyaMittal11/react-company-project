function Navbar() {
  return (
    <nav className="navbar">
      <a href="#home" className="logo">
        Motion.
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#discover">Discover</a>
        <a href="#motion">Motion</a>
        <a href="#create">Create</a>

      </div>
    </nav>
  );
}

export default Navbar;