// A deploy replaces every page at once. Next marks prerendered HTML
// `s-maxage=31536000`, so an edge cache kept serving the previous build for a
// year and a rebuild on the host never reached readers. Revalidate within a
// minute instead. Fingerprinted files under /_next/static keep their long cache
// and are not matched by anything that uses this policy.
//
// The Cloudflare cache rule for these paths follows origin headers
// (`edge_ttl.mode: respect_origin`), so this constant is the only knob.
export const pageCacheControl = "public, max-age=0, s-maxage=60, must-revalidate"
