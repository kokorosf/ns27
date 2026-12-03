import { splitAsOf } from "@/lib/as-of";

/**
 * A company's page address, made from its website: kokorosf.github.io/kaukovahti -> kokorosf-github-io-kaukovahti.
 * A Time Machine run of the same website is a separate page: antora-energy-as-of-2025-11-20.
 */
export function projectId(url: string): string {
  const { url: site, asOf } = splitAsOf(url);
  let key = site.trim();
  try {
    const x = new URL(/^https?:\/\//i.test(key) ? key : `https://${key}`);
    key = `${x.hostname.replace(/^www\./, "")}${x.pathname.replace(/\/+$/, "")}`;
  } catch {
    // not a URL: slug whatever was given
  }
  const base =
    key
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "company";
  return asOf ? `${base}-as-of-${asOf}` : base;
}

export const projectHref = (url: string) => `/companies/${projectId(url)}`;
