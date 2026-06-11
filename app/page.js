import { profile } from "@/lib/profile";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import ContactGate from "@/components/ContactGate";

export default function Page() {
  return (
    <>
      <Nav />
      <main>
        <Hero />

        {/* ── About ───────────────────────────────────────────────── */}
        <section id="about">
          <div className="wrap">
            <Reveal>
              <div className="section-label">whoami</div>
              <h2 className="section-title">About</h2>
              <p className="about-text">{profile.blurb}</p>
              <p className="about-text" style={{ marginTop: 16 }}>
                Based <span className="hl">{profile.location}</span>.{" "}
                {profile.availability}. If you&apos;re shipping contracts that
                hold real value, I&apos;ll help you make sure they can&apos;t be
                drained.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── Expertise ───────────────────────────────────────────── */}
        <section id="expertise">
          <div className="wrap">
            <Reveal>
              <div className="section-label">cat skills.txt</div>
              <h2 className="section-title">Expertise</h2>
            </Reveal>
            <div className="grid">
              {profile.expertise.map((group, i) => (
                <Reveal key={group.title} delay={i * 80}>
                  <div className="card">
                    <div className="card-head">
                      <span className="tk">[+]</span>
                      <span className="card-title">{group.title}</span>
                    </div>
                    <ul>
                      {group.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Services ────────────────────────────────────────────── */}
        <section id="services">
          <div className="wrap">
            <Reveal>
              <div className="section-label">./engage</div>
              <h2 className="section-title">Services</h2>
            </Reveal>
            <div className="grid">
              {profile.services.map((s, i) => (
                <Reveal key={s.cmd} delay={i * 80}>
                  <div className="card">
                    <div className="card-head">
                      <span className="tk">$</span>
                      <span className="card-title">{s.title}</span>
                    </div>
                    <p>
                      <span className="comment">
                        # {s.cmd}
                      </span>
                      <br />
                      {s.desc}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Contact ─────────────────────────────────────────────── */}
        <section id="contact" style={{ borderBottom: "none" }}>
          <div className="wrap">
            <Reveal>
              <div className="section-label">./contact --connect</div>
              <h2 className="section-title">Get in touch</h2>
              <p
                className="about-text"
                style={{ marginBottom: 28 }}
              >
                Have a contract that needs eyes before it goes live? Send a
                message below. To keep this inbox clean, I only take messages
                from identity-verified contacts — you&apos;ll do a one-minute
                check before it reaches me.
              </p>
            </Reveal>
            <Reveal>
              <ContactGate />
            </Reveal>
            <Reveal delay={120}>
              <p className="out" style={{ marginTop: 22 }}>
                Prefer the public square? Find me on{" "}
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub @{profile.githubHandle}
                </a>
                .
              </p>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p className="sig">
            $ built with <span className="heart">♥</span> and Solidity ·{" "}
            {profile.name}
          </p>
          <p style={{ marginTop: 6 }}>
            <span className="comment">// all systems nominal</span>
          </p>
        </div>
      </footer>
    </>
  );
}
