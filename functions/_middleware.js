// Host-based routing for United For The Game.
// boys.united-for-the-game.com  -> boys' Google Form (301)
// girls.united-for-the-game.com -> girls' Google Form (301)
// www.united-for-the-game.com   -> https://united-for-the-game.com (301, path and query kept)
// *.pages.dev responses get X-Robots-Tag: noindex
// Everything else falls through to the static site.

const FORMS = {
  boys: "https://docs.google.com/forms/d/e/1FAIpQLSePlVXckshqFRbbJIevNSRCanG1snQ5WMkbiM26uis3wpOo-A/viewform",
  girls: "https://docs.google.com/forms/d/e/1FAIpQLSfdWi_WTfTcO3S3W0piuUCB4fBnPrTFHa3G9qvYtv4aIpq_Ag/viewform",
};

const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "SAMEORIGIN",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

function withHeaders(response, host) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(name, value);
  }
  if (host.endsWith(".pages.dev")) {
    headers.set("X-Robots-Tag", "noindex");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  const host = url.hostname;
  const sub = host.split(".")[0];

  if (host.endsWith("united-for-the-game.com") && FORMS[sub]) {
    return withHeaders(Response.redirect(FORMS[sub], 301), host);
  }

  if (host === "www.united-for-the-game.com") {
    const dest = new URL(url.pathname + url.search, "https://united-for-the-game.com");
    return withHeaders(Response.redirect(dest.toString(), 301), host);
  }

  const response = await next();
  return withHeaders(response, host);
}
