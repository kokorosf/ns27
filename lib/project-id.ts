/** A company's page address, made from its website: kokorosf.github.io/kaukovahti -> kokorosf-github-io-kaukovahti. */
export function projectId(url: string): string {
  let key = url.trim();
  try {
    const x = new URL(/^https?:\/\//i.test(key) ? key : `https://${key}`);
    key = `${x.hostname.replace(/^www\./, "")}${x.pathname.replace(/\/+$/, "")}`;
  } catch {
    // not a URL: slug whatever was given
  }
  return (
    key
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "company"
  );
}

export const projectHref = (url: string) => `/companies/${projectId(url)}`;
