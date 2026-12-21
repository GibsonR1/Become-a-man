/**
 * The cookie that keeps the desktop sidebar collapsed between visits. It lives outside the
 * "use client" shell so the server layout reads the real string, not a client reference.
 */
export const SIDEBAR_COOKIE = "bam_sidebar";

/** Whether a stored cookie value means "collapsed". */
export function isSidebarCollapsed(value: string | undefined): boolean {
  return value === "collapsed";
}
