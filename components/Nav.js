import { profile } from "@/lib/profile";

export default function Nav() {
  return (
    <nav className="nav">
      <div className="nav-inner">
        <a className="nav-brand" href="#top">
          <span className="accent">~/</span>
          {profile.handle.toLowerCase()}
        </a>
        <ul className="nav-links">
          <li>
            <a href="#about">
              <span className="hash">#</span> about
            </a>
          </li>
          <li>
            <a href="#expertise">
              <span className="hash">#</span> expertise
            </a>
          </li>
          <li>
            <a href="#services">
              <span className="hash">#</span> services
            </a>
          </li>
          <li>
            <a href="#contact">
              <span className="hash">#</span> contact
            </a>
          </li>
        </ul>
      </div>
    </nav>
  );
}
