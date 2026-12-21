/** Whether a header link is for the page at `pathname`, or for the section it's in. */
export const isActivePath = (href: string, pathname: string): boolean =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
