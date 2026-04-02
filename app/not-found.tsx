import Link from "next/link";

export default function NotFound(): React.JSX.Element {
  return (
    <main className="shell">
      <section className="panel card">
        <h1>Analysis Not Found</h1>
        <p className="muted" style={{ marginTop: "0.6rem" }}>
          This analysis link does not exist or is no longer available.
        </p>
        <p style={{ marginTop: "0.8rem" }}>
          <Link href="/">Return to homepage</Link>
        </p>
      </section>
    </main>
  );
}
