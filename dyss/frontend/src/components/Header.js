// frontend/src/components/Header.js
import React from 'react';

function Header() {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <span className="logo-text">dyss.</span>
        </div>
        <nav className="nav-menu">
          <button className="nav-button">DEFINE</button>
          <button className="nav-button">THIS</button>
          <button className="nav-button">GROWTH</button>
          <button className="login-button">LOGIN</button>
        </nav>
      </div>
    </header>
  );
}

export default Header;