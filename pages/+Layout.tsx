import { Link } from "../components/Link.js";

export default function LayoutDefault({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <nav>
        <ul>
          <li>
            <Link href="/search">Search</Link>
          </li>
          <li>
            <Link href="/crawl">Crawl</Link>
          </li>
        </ul>
      </nav>
      {children}
    </>
  );
}
