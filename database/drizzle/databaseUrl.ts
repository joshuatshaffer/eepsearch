export function getDatabaseUrl() {
  const databaseUrl = new URL("postgres://localhost/");

  databaseUrl.username = process.env.POSTGRES_USER || "";
  databaseUrl.password = process.env.POSTGRES_PASSWORD || "";
  databaseUrl.port = process.env.POSTGRES_PORT || "";
  databaseUrl.pathname = "/" + (process.env.POSTGRES_DB || "");

  return databaseUrl;
}
