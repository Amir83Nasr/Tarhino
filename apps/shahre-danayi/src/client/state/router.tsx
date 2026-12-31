// ── CLIENT ROUTER ──────────────────────────────────────────
// Soft navigation between the hub (`/`) and worlds (`/world/`),
// keeping the document and music alive.

import {
  type AnchorHTMLAttributes,
  createContext,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { canonicalRouteUrl, parseRoute, type Route } from "./routes";

type RouterValue = {
  route: Route;
  navigate: (href: string) => void;
};

const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => {
    const initial = new URL(window.location.href);
    const canonical = canonicalRouteUrl(initial);
    if (canonical.href !== initial.href) {
      window.history.replaceState(window.history.state, "", canonical.href);
    }
    return parseRoute(canonical);
  });

  const navigate = useCallback((href: string) => {
    const canonical = canonicalRouteUrl(new URL(href, window.location.href));
    window.history.pushState({ soft: true }, "", canonical.href);
    setRoute(parseRoute(canonical));
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRoute(new URL(window.location.href)));
      window.scrollTo({ top: 0, behavior: "auto" });
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const value = useMemo<RouterValue>(() => ({ route, navigate }), [route, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) throw new Error("useRouter must be used within RouterProvider");
  return value;
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function Link({ href, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.currentTarget;
    if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
    event.preventDefault();
    navigate(href);
  };

  return <a href={href} onClick={handleClick} {...rest} />;
}
