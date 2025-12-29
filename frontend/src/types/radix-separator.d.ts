declare module "@radix-ui/react-separator" {
  import * as React from "react";

  export type SeparatorProps = React.ComponentPropsWithoutRef<"div"> & {
    decorative?: boolean;
    orientation?: "horizontal" | "vertical";
  };

  export const Root: React.ForwardRefExoticComponent<
    SeparatorProps & React.RefAttributes<HTMLElement>
  >;

  export default Root;
}
