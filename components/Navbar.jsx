"use client";

import { useState } from "react";
import { Menu, X, Youtube } from "lucide-react";
import Link from "next/link";

const links = [
  ["Home", "/#home"],
  ["Videos", "/#videos"],
  ["Livestreams", "/#live"],
  ["Character", "/#character"],
  ["Skins", "/skins"],
  ["About", "/#about"]
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="navbar">
      <Link className="brand" href="/#home" aria-label="Heroneon home" onClick={() => setOpen(false)}>
        HERONEON<span>_YT</span><i />
      </Link>
      <div className={`nav-links ${open ? "nav-open" : ""}`}>
        {links.map(([label, href]) => (
          <Link key={label} href={href} onClick={() => setOpen(false)}>{label}</Link>
        ))}
        <a className="nav-youtube" href="https://www.youtube.com/@Heroneon_YT" target="_blank" rel="noreferrer">
          <Youtube size={16} /> YouTube
        </a>
      </div>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
        {open ? <X /> : <Menu />}
      </button>
    </nav>
  );
}
