import { useState } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { modifyUrl } from "vike/modifyUrl";
import { isSerializedError } from "../../lib/SerializedError";
import type { Data } from "./+data";

export default function Page() {
  const pageContext = usePageContext();
  const { search: initialSearch, pages } = useData<Data>();

  const [search, setSearch] = useState(initialSearch);

  return (
    <>
      <h1>Search</h1>
      <form
        method="GET"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(modifyUrl(pageContext.urlOriginal, { search: { q: search || null } }));
        }}
      >
        <input
          type="text"
          name="q"
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
          }}
        />
        <button type="submit">Search</button>
      </form>
      {isSerializedError(pages) ? (
        <p>{pages.message}</p>
      ) : pages.length ? (
        <ol>
          {pages.map((page) => (
            <li key={page.id}>{page.url}</li>
          ))}
        </ol>
      ) : (
        "No results"
      )}
    </>
  );
}
