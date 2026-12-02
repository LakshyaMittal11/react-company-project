function Navbar({ onOpen }) {
  return (
    <nav className="navbar">
      <a href="#home" className="logo">
        Portfolio.
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#projects">Projects</a>
        <a href="#about">About</a>

        <button
          className="nav-contact"
          onClick={onOpen}
        >
          Contact
        </button>
      </div>
    </nav>
  );
}

export default Navbar;