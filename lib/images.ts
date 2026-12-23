/**
 * A ?v= URL changes whenever the image does, so browsers and the CDN can keep
 * it for a year. Without one, revalidate every time.
 */
export function imageCache(request: Request) {
  return new URL(request.url).searchParams.has("v")
    ? "public, max-age=31536000, immutable"
    : "no-cache";
}
