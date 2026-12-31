import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Gift,
  Heart,
  Music2,
  Pause,
  Play,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { getCountdownTo2027 } from "./lib/new-year-countdown";

const BASE = import.meta.env.BASE_URL;
const CARD_IMAGE = `${BASE}card.jpg`;
const MUSIC_FILE = `${BASE}music.mp3`;

const DEFAULT_MESSAGE =
  "Here's to a brand-new year full of dreams, laughter, and bright beginnings. Happy 2027!";

function getSearchParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    to: params.get("to") ?? undefined,
    from: params.get("from") ?? undefined,
    note: params.get("note") ?? undefined,
  };
}

/* ─── Floating Hearts ─── */
function FloatingHearts() {
  const hearts = Array.from({ length: 14 }, (_, i) => i);
  return (
    <div className="floating-hearts" aria-hidden="true">
      {hearts.map((i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 3;
        const duration = 4 + Math.random() * 3;
        const size = 14 + Math.random() * 12;
        return (
          <motion.div
            key={i}
            className="floating-heart"
            style={{ left: `${left}%`, fontSize: size }}
            animate={{
              y: [window.innerHeight * 1.1, -window.innerHeight * 0.2],
              x: [0, 20, -20, 0],
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            ♥
          </motion.div>
        );
      })}
    </div>
  );
}

/* ─── Sparkle Confetti ─── */
function SparkleConfetti() {
  const particles = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div className="sparkle-confetti" aria-hidden="true">
      {particles.map((i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 5;
        const duration = 3 + Math.random() * 4;
        const size = 3 + Math.random() * 4;
        const colors = ["#d4a843", "#f5f0e8", "#c05050", "#50b0a0", "#e8b840"];
        const color = colors[i % colors.length];
        return (
          <motion.div
            key={i}
            className="sparkle-particle"
            style={{
              left: `${left}%`,
              width: size,
              height: size,
              background: color,
              borderRadius: "50%",
            }}
            animate={{
              y: [-20, window.innerHeight + 50],
              x: [0, Math.random() * 40 - 20],
              opacity: [0, 1, 1, 0],
              rotate: [0, 360],
            }}
            transition={{
              duration,
              delay,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        );
      })}
    </div>
  );
}

export function App() {
  const search = getSearchParams();
  const isSharedCard = Boolean(search.to?.trim());

  const [recipient, setRecipient] = useState(search.to ?? "");
  const [sender, setSender] = useState(search.from ?? "Chayapon");
  const [message, setMessage] = useState(search.note ?? DEFAULT_MESSAGE);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicNotice, setMusicNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const [shareNotice, setShareNotice] = useState("");
  const [now, setNow] = useState<Date | null>(null);
  const musicRef = useRef<HTMLAudioElement>(null);

  /* ─── Envelope state machine ─── */
  const [opened, setOpened] = useState(false);
  const [cardRevealed, setCardRevealed] = useState(false);

  const openEnvelope = useCallback(() => {
    if (opened) return;
    setOpened(true);
    // After flap opens, reveal the full card view
    setTimeout(() => setCardRevealed(true), 1200);
  }, [opened]);

  const closeEnvelope = useCallback(() => {
    setCardRevealed(false);
    setTimeout(() => setOpened(false), 500);
  }, []);

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();
    const timerId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const countdown = now ? getCountdownTo2027(now) : null;
  const isMidnightPassed = now !== null && countdown === null;
  const snowflakes = Array.from({ length: 34 }, (_, i) => i);
  const fireworkParticles = Array.from({ length: 12 }, (_, i) => i);

  const displayRecipient = recipient.trim() || "You";
  const displaySender = sender.trim() || "Chayapon";
  const displayMessage = message.trim() || DEFAULT_MESSAGE;

  async function makeShareLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    const safeRecipient = recipient.trim().slice(0, 60);
    const safeSender = sender.trim().slice(0, 60);
    const safeMessage = message.trim().slice(0, 240);
    if (safeRecipient) params.set("to", safeRecipient);
    if (safeSender) params.set("from", safeSender);
    if (safeMessage) params.set("note", safeMessage);
    const url = new URL("/", window.location.origin);
    url.search = params.toString();
    const nextLink = url.toString();
    setShareLink(nextLink);
    try {
      await navigator.clipboard.writeText(nextLink);
      setShareNotice("Your personal card link is copied and ready to send.");
    } catch {
      setShareNotice("Your card link is ready below. Copy it to send it along.");
    }
  }

  async function copyShareLink() {
    if (!shareLink) return;
    try {
      await navigator.clipboard.writeText(shareLink);
      setShareNotice("Copied! Send your card link to someone you love.");
    } catch {
      setShareNotice("Select the link below and copy it to share your card.");
    }
  }

  async function toggleMusic() {
    const audio = musicRef.current;
    if (!audio) return;
    if (musicPlaying) {
      audio.pause();
      setMusicPlaying(false);
      setMusicNotice("Music paused.");
      return;
    }
    try {
      await audio.play();
      setMusicPlaying(true);
      setMusicNotice("A little holiday music is playing.");
    } catch {
      setMusicNotice("Music could not start. Please try the play button again.");
    }
  }

  return (
    <main className={`holiday-page${isMidnightPassed ? " celebration-mode" : ""}`}>
      {/* Snowfall */}
      <div
        className={`snowfall${snowEnabled ? "" : " snowfall--paused"}`}
        aria-hidden="true"
      >
        {snowflakes.map((flake) => (
          <span
            className={`snowflake${isMidnightPassed && flake % 4 === 0 ? " snowflake--gold" : ""}`}
            key={flake}
            style={{
              left: `${(flake * 37) % 100}%`,
              animationDelay: `-${((flake * 41) % 130) / 10}s`,
              animationDuration: `${9 + (flake % 7)}s`,
              opacity: 0.3 + ((flake * 3) % 6) / 10,
            }}
          />
        ))}
      </div>

      {/* Fireworks */}
      <div
        className={`fireworks${isMidnightPassed ? " fireworks--burst" : ""}`}
        aria-hidden="true"
      >
        {fireworkParticles.map((p) => (
          <span className="firework-particle" key={p} />
        ))}
      </div>

      {/* Floating Hearts on open */}
      <AnimatePresence>{opened && <FloatingHearts />}</AnimatePresence>

      {/* ═══════ STAGE 1: ENVELOPE ═══════ */}
      <AnimatePresence>
        {!cardRevealed && (
          <motion.div
            className="envelope-view"
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.6 }}
          >
            <header className="site-header">
              <a className="brand-lockup" href="/" aria-label="New Year 2027 card home">
                <span className="brand-seal" aria-hidden="true">
                  <Sparkles size={17} strokeWidth={1.6} />
                </span>
                <span className="brand-copy">
                  <span className="brand-name">Winter Wishes</span>
                  <span className="brand-edition">NEW YEAR EDITION · 2027</span>
                </span>
              </a>
              <button
                className="motion-toggle"
                type="button"
                onClick={() => setSnowEnabled((e) => !e)}
                aria-pressed={snowEnabled}
              >
                <Snowflake size={16} aria-hidden="true" />
                <span>{snowEnabled ? "Pause snow" : "Let it snow"}</span>
              </button>
            </header>

            <section className="welcome-block" aria-labelledby="page-title">
              <span className="eyebrow">
                <span className="eyebrow-line" />
                {isMidnightPassed ? "THE NEW YEAR IS HERE" : "RING IN THE NEW YEAR"}
                <span className="eyebrow-line" />
              </span>
              <h1 id="page-title">
                {isMidnightPassed ? (
                  <>Welcome to <em>twenty-seven.</em></>
                ) : (
                  <>Count down to <em>twenty-seven.</em></>
                )}
              </h1>
              <p>A sparkling New Year greeting made to share with the people you love.</p>
            </section>

            {/* Envelope */}
            <section className="envelope-section" aria-label="Greeting card envelope">
              <div className="envelope-stage" style={{ perspective: "1400px" }}>
                <div className="envelope-container">
                  <div className="envelope-back" />
                  <div
                    className="envelope-sides"
                    style={{
                      clipPath: "polygon(0 0, 50% 60%, 100% 0, 100% 100%, 0 100%)",
                    }}
                  />
                  <div className="envelope-front" />
                  <motion.div
                    className="envelope-flap"
                    style={{
                      transformStyle: "preserve-3d",
                      transformOrigin: "top center",
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                      zIndex: opened ? 15 : 40,
                    }}
                    animate={{ rotateX: opened ? 180 : 0 }}
                    transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
                  />
                  <AnimatePresence>
                    {!opened && (
                      <motion.button
                        className="wax-seal"
                        onClick={openEnvelope}
                        aria-label="Open envelope"
                        initial={{ scale: 0, rotate: -30 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          delay: 0.4,
                          stiffness: 200,
                          damping: 14,
                        }}
                        whileHover={{ scale: 1.08 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Heart size={22} fill="currentColor" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <AnimatePresence>
                {!opened && (
                  <motion.p
                    className="envelope-hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ delay: 1, duration: 0.5 }}
                  >
                    Tap the seal to open
                  </motion.p>
                )}
              </AnimatePresence>
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══════ STAGE 2: FULL CARD (Lovable style) ═══════ */}
      <AnimatePresence>
        {cardRevealed && (
          <motion.div
            className="fullcard-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Full-bleed fireworks background */}
            <div className="fullcard-bg">
              <img
                src={CARD_IMAGE}
                alt="Fireworks over city skyline celebrating New Year 2027"
                className="fullcard-bg-img"
              />
              <div className="fullcard-bg-overlay" />
            </div>

            {/* Sparkle confetti particles */}
            <SparkleConfetti />

            {/* Header: HAPPY NEW YEAR · 2027 */}
            <motion.div
              className="fullcard-header"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              <Heart size={16} fill="#d4a843" color="#d4a843" />
              <span className="fullcard-header-text">
                HAPPY NEW YEAR · 2027
              </span>
            </motion.div>

            {/* Floating greeting card overlay */}
            <motion.div
              className="fullcard-overlay"
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="fullcard-kicker">A LITTLE WISH, JUST FOR</span>
              <h2 className="fullcard-name">{displayRecipient}</h2>
              <p className="fullcard-message">{displayMessage}</p>
              <span className="fullcard-from">WITH LOVE, {displaySender}</span>
            </motion.div>

            {/* Countdown */}
            <motion.div
              className="fullcard-countdown"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              {countdown ? (
                <div className="countdown-timer" role="timer" aria-live="off">
                  {(
                    [
                      ["days", countdown.days],
                      ["hours", countdown.hours],
                      ["minutes", countdown.minutes],
                      ["seconds", countdown.seconds],
                    ] as const
                  ).map(([label, value]) => (
                    <div className="countdown-unit" key={label}>
                      <span className="countdown-value">{String(value).padStart(2, "0")}</span>
                      <span className="countdown-label">{label}</span>
                    </div>
                  ))}
                </div>
              ) : now ? (
                <div className="celebration-banner" role="status">
                  <span className="celebration-text">Happy New Year 2027!</span>
                </div>
              ) : null}
            </motion.div>

            {/* Bottom tag */}
            <motion.div
              className="fullcard-bottom"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.6 }}
            >
              <Sparkles size={14} />
              <span>Here's to a bright beginning</span>
              <Sparkles size={14} />
            </motion.div>

            {/* Controls */}
            <div className="fullcard-controls">
              <button
                className="fullcard-ctrl-btn"
                type="button"
                onClick={toggleMusic}
                aria-pressed={musicPlaying}
                aria-label={musicPlaying ? "Pause music" : "Play music"}
              >
                {musicPlaying ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                className="fullcard-ctrl-btn"
                type="button"
                onClick={() => setSnowEnabled((e) => !e)}
                aria-pressed={snowEnabled}
                aria-label={snowEnabled ? "Pause snow" : "Let it snow"}
              >
                <Snowflake size={18} />
              </button>
              <button
                className="close-envelope-btn fullcard-close"
                type="button"
                onClick={closeEnvelope}
              >
                Close card
              </button>
            </div>
            <p className="sr-only" aria-live="polite">{musicNotice}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── Editor / Recipient panel (below envelope when closed) ─── */}
      {!cardRevealed && (
        <section className="card-workspace" aria-label="Card settings and sharing">
          <aside className="editor-column">
            {isSharedCard ? (
              <div className="recipient-note">
                <span className="editor-kicker">A PERSONAL HELLO</span>
                <h2>This little wish is for you.</h2>
                <p>
                  Someone made this just for you. We hope it adds a little extra
                  sparkle to your New Year.
                </p>
                <div className="recipient-note-rule" />
                <button
                  className="music-button"
                  type="button"
                  onClick={toggleMusic}
                  aria-pressed={musicPlaying}
                >
                  <span className="music-button-icon" aria-hidden="true">
                    {musicPlaying ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </span>
                  <span className="music-button-copy">
                    <strong>{musicPlaying ? "Pause the music" : "Play a little music"}</strong>
                    <small>AN ORIGINAL WINTER MELODY</small>
                  </span>
                  <span className="music-play-mark" aria-hidden="true">
                    {musicPlaying ? <Pause size={15} /> : <Play size={15} />}
                  </span>
                </button>
                <p className="sr-only" aria-live="polite">{musicNotice}</p>
                <a className="make-another-link" href="/">
                  <Gift size={16} aria-hidden="true" />
                  Make a card for someone else
                </a>
              </div>
            ) : (
              <div className="editor-card">
                <div className="editor-heading">
                  <span className="editor-kicker">MAKE IT YOURS</span>
                  <h2>Write your own little wish.</h2>
                  <p>A few words can make someone's whole New Year.</p>
                </div>

                <form className="personalize-form" onSubmit={makeShareLink}>
                  <label className="field-label" htmlFor="recipient-name">
                    <span>Who are you sending it to?</span>
                    <span className="optional-note">JUST THEIR FIRST NAME</span>
                  </label>
                  <input
                    id="recipient-name"
                    type="text"
                    autoComplete="off"
                    maxLength={60}
                    placeholder="e.g. Mum, Alex, Teacher"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  />

                  <label className="field-label sender-label" htmlFor="sender-name">
                    <span>Love, from</span>
                    <span className="optional-note">YOU</span>
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    placeholder="Your name"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                  />

                  <label className="field-label message-label" htmlFor="card-message">
                    <span>Your message</span>
                    <span className="optional-note">A LITTLE LOVE NOTE</span>
                  </label>
                  <textarea
                    id="card-message"
                    rows={3}
                    maxLength={240}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <span className="character-count">{message.length}/240</span>

                  <button className="create-link-button" type="submit">
                    <span>Make my shareable card</span>
                    <Sparkles size={17} aria-hidden="true" />
                  </button>
                  <p className="share-explainer">
                    Your person gets their very own card when they open your link.
                  </p>

                  {shareLink ? (
                    <div className="share-result" aria-live="polite">
                      <div className="share-result-heading">
                        <Check size={17} aria-hidden="true" />
                        <strong>Your card link is ready</strong>
                      </div>
                      <div className="share-result-row">
                        <input
                          aria-label="Personalized card link"
                          readOnly
                          value={shareLink}
                          onFocus={(e) => e.currentTarget.select()}
                        />
                        <button
                          className="copy-link-button"
                          type="button"
                          onClick={copyShareLink}
                          aria-label="Copy card link"
                        >
                          <Copy size={17} aria-hidden="true" />
                        </button>
                      </div>
                      <p className="share-status">{shareNotice}</p>
                      <span className="share-helper">
                        Copy it into a message, email, or family chat.
                      </span>
                    </div>
                  ) : null}
                </form>

                <div className="editor-divider" />

                <button
                  className="music-button"
                  type="button"
                  onClick={toggleMusic}
                  aria-pressed={musicPlaying}
                >
                  <span className="music-button-icon" aria-hidden="true">
                    {musicPlaying ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </span>
                  <span className="music-button-copy">
                    <strong>{musicPlaying ? "Pause the music" : "Play a little music"}</strong>
                    <small>AN ORIGINAL WINTER MELODY</small>
                  </span>
                  <span className="music-play-mark" aria-hidden="true">
                    {musicPlaying ? <Pause size={15} /> : <Music2 size={16} />}
                  </span>
                </button>
                <p className="sr-only" aria-live="polite">{musicNotice}</p>
              </div>
            )}

            <p className="privacy-note">
              <Sparkles size={13} aria-hidden="true" />
              No account needed. Your greeting is tucked right into the link.
            </p>
          </aside>
        </section>
      )}

      <footer className="page-footer">
        <span className="footer-rule" />
        <p>May 2027 bring you joy, adventure, and everything you've been wishing for.</p>
        <span className="footer-year">WITH LOVE · 2027</span>
      </footer>

      <audio ref={musicRef} src={MUSIC_FILE} preload="none" loop />
    </main>
  );
}
