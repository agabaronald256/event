/** Build same-site URLs from FRONTEND_URL, accepting either a full URL or a bare host. */
export function getFrontendUrl(path = '/') {
  const configured = String(process.env.FRONTEND_URL || '').trim();
  if (!configured) throw new Error('FRONTEND_URL is required to build customer-facing links');

  const withScheme = /^https?:\/\//i.test(configured)
    ? configured
    : `${process.env.NODE_ENV === 'production' ? 'https' : 'http'}://${configured}`;
  const base = new URL(withScheme);
  if (process.env.NODE_ENV === 'production' && base.protocol !== 'https:') {
    throw new Error('FRONTEND_URL must use HTTPS in production');
  }

  return new URL(path.startsWith('/') ? path : `/${path}`, base.origin).toString();
}
