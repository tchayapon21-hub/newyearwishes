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
import { useEffect, useRef, useState, type FormEvent } from "react";

import { getCountdownTo2027 } from "./lib/new-year-countdown";

/*
 * Assets — place these files in the public/ folder:
 *   public/card.jpg          — the greeting card artwork
 *   public/music.mp3         — background winter instrumental
 *
 * You can download originals from the Lovable preview while it's live:
 *   https://id-preview--fd1d80c7-e7c6-4a2c-b611-3d0a9364bf0c.lovable.app
 */
const CARD_IMAGE = "/card.jpg";
const MUSIC_FILE = "/music.mp3";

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

  useEffect(() => {
    const updateTime = () => setNow(new Date());
    updateTime();
    const timerId = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const countdown = now ? getCountdownTo2027(now) : null;
  const isMidnightPassed = now !== null && countdown === null;
  const snowflakes = Array.from({ length: 34 }, (_, index) => index);
  const fireworkParticles = Array.from({ length: 12 }, (_, index) => index);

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
              animationDelay: `-${(flake * 41) % 130 / 10}s`,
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
          onClick={() => setSnowEnabled((enabled) => !enabled)}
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
        <p>
          A sparkling New Year greeting made to share with the people you love.
        </p>
      </section>

      <section className="card-workspace" aria-label="Your New Year greeting card">
        <div className="card-column">
          <div className="countdown-heading">
            <span className="countdown-icon" aria-hidden="true">
              <Sparkles size={16} />
            </span>
            <span>{countdown ? "COUNTING DOWN TO 2027" : "A NEW YEAR IS HERE"}</span>
            <span className="countdown-date">LOCAL MIDNIGHT · DEC 31</span>
          </div>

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
          ) : (
            <p className="countdown-arrived" aria-label="Getting your countdown ready">
              ✨ &nbsp;The year is almost sparkling
            </p>
          )}

          <article className="greeting-card" aria-label="Animated card preview">
            <img
              className="card-artwork"
              src={CARD_IMAGE}
              alt="Fireworks, Christmas tree, Santa, a puppy, snowman, and village celebrating New Year 2027"
              fetchPriority="high"
            />
            <div className="card-vignette" aria-hidden="true" />
            <div className="card-top-label">
              <span>NEW YEAR 2027</span>
              <Heart size={13} fill="currentColor" aria-hidden="true" />
            </div>
            <div className="personal-greeting">
              <span className="personal-greeting-kicker">
                A LITTLE WISH, JUST FOR
              </span>
              <span className="personal-greeting-name">
                {recipient.trim() || "YOU"}
              </span>
              <span className="personal-greeting-note">
                {message.trim() || DEFAULT_MESSAGE}
              </span>
              <span className="personal-greeting-from">
                WITH LOVE{sender.trim() ? `, ${sender.trim()}` : ""}
              </span>
            </div>
            <div className="card-bottom-glint" aria-hidden="true">
              <Sparkles size={15} />
              <span>Here's to a brilliant new year</span>
              <Sparkles size={15} />
            </div>
          </article>

          <div className="card-caption">
            <span className="caption-flourish" aria-hidden="true">✦</span>
            <span>
              {isMidnightPassed
                ? "Cheers to a wonderful 2027"
                : isSharedCard
                  ? `A little wish for ${recipient}`
                  : "A keepsake full of New Year magic"}
            </span>
            <span className="caption-flourish" aria-hidden="true">✦</span>
          </div>
        </div>

        <aside className="editor-column" aria-label="Card settings and sharing">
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
                  onChange={(event) => setRecipient(event.target.value)}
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
                  onChange={(event) => setSender(event.target.value)}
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
                  onChange={(event) => setMessage(event.target.value)}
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
                        onFocus={(event) => event.currentTarget.select()}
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

      <footer className="page-footer">
        <span className="footer-rule" />
        <p>May 2027 bring you joy, adventure, and everything you've been wishing for.</p>
        <span className="footer-year">WITH LOVE · 2027</span>
      </footer>

      <audio ref={musicRef} src={MUSIC_FILE} preload="none" loop />
    </main>
  );
}
