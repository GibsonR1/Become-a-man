"use client";

import { createContext, useContext, useMemo, type ComponentType, type ReactNode } from "react";

export interface AppLinkComponentProps {
  readonly href: string;
  readonly className?: string;
  readonly children?: ReactNode;
  readonly "aria-label"?: string;
  readonly "aria-describedby"?: string;
}

type LinkComponent = ComponentType<AppLinkComponentProps>;
type RenderLink = (props: AppLinkComponentProps) => ReactNode;

function PlainLink({ href, children, ...props }: AppLinkComponentProps) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

const LinkContext = createContext<RenderLink>((props) => <PlainLink {...props} />);

/**
 * Lets the app choose the link component every pattern renders (Next's <Link> in apps/web,
 * a plain <a> by default), so packages/ui never imports the framework.
 */
export function LinkProvider({
  component,
  children,
}: {
  readonly component: LinkComponent;
  readonly children: ReactNode;
}) {
  const Component = component;
  const render = useMemo<RenderLink>(() => {
    function renderLink(props: AppLinkComponentProps) {
      return <Component {...props} />;
    }
    return renderLink;
  }, [Component]);
  return <LinkContext.Provider value={render}>{children}</LinkContext.Provider>;
}

/** An internal link rendered with the app's link component. */
export function AppLink(props: AppLinkComponentProps) {
  return useContext(LinkContext)(props);
}
