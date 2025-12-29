declare module "next-themes" {
  import * as React from "react";

  export type Theme = "system" | "light" | "dark" | string;

  export function useTheme(): {
    theme?: Theme;
    setTheme: (theme: Theme) => void;
    systemTheme?: Theme;
    resolvedTheme?: Theme;
  };

  export const ThemeProvider: React.FC<React.PropsWithChildren<{ attribute?: string }>>;
}
