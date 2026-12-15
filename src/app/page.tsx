import Link from "next/link";

export default function Home() {
  return (
    <main className="home-page">
      <header className="home-nav">
        <Link className="brand" href="/" aria-label="MoneyGuard home">
          <span className="brand-mark"><span>+</span></span>
          <span>MoneyGuard</span>
        </Link>
        <nav aria-label="Account">
          <Link className="home-signin" href="/login">Sign in</Link>
          <Link className="primary-button" href="/register">Create account</Link>
        </nav>
      </header>

      <section className="home-hero">
        <p className="eyebrow">YOUR MONEY, IN FOCUS</p>
        <h1>Know where your money went<span className="lime">.</span></h1>
        <p className="home-description">
          Keep everyday spending clear with a simple personal tracker for dollars and riel.
        </p>
        <div className="home-actions">
          <Link className="primary-button" href="/register">Get started</Link>
          <Link className="home-secondary" href="/login">I already have an account</Link>
        </div>
      </section>

      <section className="home-features" aria-label="MoneyGuard features">
        <article className="surface home-feature">
          <span className="home-feature-mark">៛</span>
          <h2>USD and KHR together</h2>
          <p>Track each currency separately and keep amounts easy to read.</p>
        </article>
        <article className="surface home-feature">
          <span className="home-feature-mark">◷</span>
          <h2>Spending at a glance</h2>
          <p>Review daily, weekly, and monthly patterns in one place.</p>
        </article>
        <article className="surface home-feature">
          <span className="home-feature-mark">✳</span>
          <h2>Made for everyday use</h2>
          <p>Add expenses quickly and keep your personal records organized.</p>
        </article>
      </section>

      <footer className="home-footer">A little more clarity, every day.</footer>
    </main>
  );
}
