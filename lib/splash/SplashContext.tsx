import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { asMeasurable, type MeasurableNode } from "./measure";

type HeaderRect = { x: number; y: number; width: number; height: number };

type SplashContextValue = {
  showAnimatedSplash: boolean;
  splashFinished: boolean;
  allowDashboardEntrance: boolean;
  headerLogoHidden: boolean;
  initialDataReady: boolean;
  notifyInitialDataReady: () => void;
  registerHeaderLogoNode: (node: unknown) => void;
  measureHeaderLogo: () => Promise<HeaderRect | null>;
  onSplashExitStart: () => void;
  onSplashFinished: () => void;
};

const SplashContext = createContext<SplashContextValue | null>(null);

type ProviderProps = {
  showAnimatedSplash: boolean;
  children: ReactNode;
};

export function SplashProvider({
  showAnimatedSplash,
  children,
}: ProviderProps) {
  const headerNodeRef = useRef<MeasurableNode | null>(null);
  const [initialDataReady, setInitialDataReady] = useState(false);
  const [allowDashboardEntrance, setAllowDashboardEntrance] = useState(
    !showAnimatedSplash
  );
  const [splashFinished, setSplashFinished] = useState(!showAnimatedSplash);
  const [headerLogoHidden, setHeaderLogoHidden] = useState(showAnimatedSplash);

  const registerHeaderLogoNode = useCallback((node: unknown) => {
    headerNodeRef.current = asMeasurable(node);
  }, []);

  const measureHeaderLogo = useCallback((): Promise<HeaderRect | null> => {
    return new Promise((resolve) => {
      const node = headerNodeRef.current;
      if (!node) {
        resolve(null);
        return;
      }
      node.measureInWindow((x, y, width, height) => {
        resolve({ x, y, width, height });
      });
    });
  }, []);

  const notifyInitialDataReady = useCallback(() => {
    setInitialDataReady(true);
  }, []);

  const onSplashExitStart = useCallback(() => {
    setAllowDashboardEntrance(true);
  }, []);

  const onSplashFinished = useCallback(() => {
    setSplashFinished(true);
    setHeaderLogoHidden(false);
  }, []);

  const value = useMemo(
    () => ({
      showAnimatedSplash,
      splashFinished,
      allowDashboardEntrance,
      headerLogoHidden,
      initialDataReady,
      notifyInitialDataReady,
      registerHeaderLogoNode,
      measureHeaderLogo,
      onSplashExitStart,
      onSplashFinished,
    }),
    [
      showAnimatedSplash,
      splashFinished,
      allowDashboardEntrance,
      headerLogoHidden,
      initialDataReady,
      notifyInitialDataReady,
      registerHeaderLogoNode,
      measureHeaderLogo,
      onSplashExitStart,
      onSplashFinished,
    ]
  );

  return (
    <SplashContext.Provider value={value}>{children}</SplashContext.Provider>
  );
}

export function useSplash(): SplashContextValue {
  const ctx = useContext(SplashContext);
  if (!ctx) {
    throw new Error("useSplash must be used within SplashProvider");
  }
  return ctx;
}

export function useSplashOptional(): SplashContextValue | null {
  return useContext(SplashContext);
}