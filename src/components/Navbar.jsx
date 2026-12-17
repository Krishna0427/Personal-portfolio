import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { href: "#home", label: "Home" },
  { href: "#about", label: "About" },
  { href: "#skills", label: "Skills" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" }
];

/**
 * Floating pill navbar with an expandable in-navbar editorial menu.
 */
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navShellRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (navShellRef.current && !navShellRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("click", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenu = () => setIsOpen(false);

  return (
    <header
      className={`nav-shell${isOpen ? " open" : ""}`}
      id="nav-shell"
      ref={navShellRef}
    >
      <nav aria-label="Primary navigation">
        <div className="nav-left">
          <button
            type="button"
            className="nav-menu-btn"
            id="nav-menu-toggle"
            aria-expanded={isOpen}
            aria-controls="nav-drawer"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen((prev) => !prev);
            }}
          >
            <span className="nav-menu-lines" aria-hidden="true">
              <span></span>
              <span></span>
            </span>
            <span>MENU</span>
          </button>
        </div>

        <a
          href="#home"
          className="nav-logo"
          aria-label="Krushna Sondhiya - Home"
          onClick={closeMenu}
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="KS Monogram"
          >
            <path d="M7 5V31" stroke="#cfa368" strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M16.5 6.5C16.5 13 13 17.5 7 18C13 18.5 16.5 23 16.5 29.5"
              stroke="#cfa368"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M29 9.5C29 6.8 26.5 5.5 23.8 5.5C21 5.5 19.5 7.2 19.5 9.6C19.5 14.5 29 14.8 29 22.5C29 26.8 26.2 30.5 22.6 30.5C20.2 30.5 18.8 29.2 18.8 27"
              stroke="#e2b676"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="29" cy="10" r="1.4" fill="#e2b676" />
          </svg>
        </a>

        <div className="nav-right">
          <a href="#contact" className="nav-contact-btn" onClick={closeMenu}>
            <span>CONTACT</span>
            <svg
              viewBox="0 0 20 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M1 7H18M18 7L12.5 1.5M18 7L12.5 12.5"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </nav>

      <div
        className={`nav-drawer${isOpen ? " open" : ""}`}
        id="nav-drawer"
        aria-hidden={!isOpen}
      >
        <div className="nav-drawer-inner">
          <div className="nav-drawer-content">
            <div className="nav-overlay-brand">
              Krushna
              <br />
              Sondhiya
            </div>
            <ul>
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={closeMenu}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="nav-overlay-footer">Developer Portfolio</div>
          </div>
        </div>
      </div>
    </header>
  );
}
