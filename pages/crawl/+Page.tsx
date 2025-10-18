import { useState } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import { navigate } from "vike/client/router";
import { modifyUrl } from "vike/modifyUrl";
import { isSerializedError } from "../../lib/SerializedError";
import type { Data } from "./+data";

export default function Page() {
  const pageContext = usePageContext();
  const { url: initialUrl, result } = useData<Data>();

  const [url, setUrl] = useState(initialUrl);

  return (
    <>
      <h1>Crawl</h1>
      <form
        method="GET"
        onSubmit={(event) => {
          event.preventDefault();
          navigate(modifyUrl(pageContext.urlOriginal, { search: { url: url || null } }));
        }}
      >
        <input
          type="text"
          inputMode="url"
          name="url"
          value={url}
          onChange={(event) => {
            setUrl(event.currentTarget.value);
          }}
        />
        <button type="submit">Crawl</button>
      </form>

      {isSerializedError(result) ? (
        <p>{result.message}</p>
      ) : result === null ? (
        "Enter a URL and submit."
      ) : (
        <>
          <pre>{result.bodyPlainText}</pre>
          <ul>
            {result.links.map((href) => (
              <li key={href}>
                <a href={modifyUrl(pageContext.urlOriginal, { search: { url: href } })}>{href}</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
