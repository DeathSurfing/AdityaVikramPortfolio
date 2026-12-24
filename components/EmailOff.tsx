// Cloudflare's Email Address Obfuscation rewrites mailto anchors to
// /cdn-cgi/l/email-protection, a path its edge answers with 404 to anything that
// does not run the decoder script, which the crawl audit then reports as a
// broken internal link on every page holding an address. These markers tell the
// edge to leave the address alone.
// https://developers.cloudflare.com/waf/tools/scrape-shield/email-address-obfuscation/
//
// The address is not a secret here: llms.txt, the JSON-LD, /api/profile, and the
// markdown routes all publish it, so obfuscation only ever broke the link.
//
// The marker spans are hidden so a flex or grid parent does not count them as
// items and add its gap around them.
export function EmailOff({ children }: { children: React.ReactNode }) {
  return (
    <>
      <span hidden dangerouslySetInnerHTML={{ __html: "<!--email_off-->" }} />
      {children}
      <span hidden dangerouslySetInnerHTML={{ __html: "<!--/email_off-->" }} />
    </>
  )
}
