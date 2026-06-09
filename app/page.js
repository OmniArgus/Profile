import { profile } from "@/lib/profile";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";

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
                Have a contract that needs eyes before it goes live? Reach out —
                I usually respond within 24 hours.
              </p>
            </Reveal>
            <div className="contact-grid">
              <Reveal>
                <a
                  className="contact-card"
                  href={`mailto:${profile.email}`}
                >
                  <span className="contact-ico">@</span>
                  <span>
                    <span className="k">Email</span>
                    <br />
                    <span className="v">{profile.email}</span>
                  </span>
                </a>
              </Reveal>
              <Reveal delay={80}>
                <a
                  className="contact-card"
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="contact-ico">{"</>"}</span>
                  <span>
                    <span className="k">GitHub</span>
                    <br />
                    <span className="v">@{profile.githubHandle}</span>
                  </span>
                </a>
              </Reveal>
              {profile.twitter ? (
                <Reveal delay={160}>
                  <a
                    className="contact-card"
                    href={profile.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="contact-ico">x</span>
                    <span>
                      <span className="k">X / Twitter</span>
                      <br />
                      <span className="v">@{profile.twitterHandle}</span>
                    </span>
                  </a>
                </Reveal>
              ) : null}
              {profile.telegram ? (
                <Reveal delay={240}>
                  <a
                    className="contact-card"
                    href={profile.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="contact-ico">✈</span>
                    <span>
                      <span className="k">Telegram</span>
                      <br />
                      <span className="v">@{profile.telegramHandle}</span>
                    </span>
                  </a>
                </Reveal>
              ) : null}
            </div>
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
