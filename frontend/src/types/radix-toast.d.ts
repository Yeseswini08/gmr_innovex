declare module "@radix-ui/react-toast" {
  import * as React from "react";

  export type ToastProps = React.ComponentPropsWithoutRef<"div"> & {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    duration?: number;
  };

  export const Provider: React.FC<React.PropsWithChildren<{}>>;

  export const Root: React.ForwardRefExoticComponent<
    ToastProps & React.RefAttributes<HTMLElement>
  >;

  export const Title: React.FC<React.ComponentPropsWithoutRef<"div">>;
  export const Description: React.FC<React.ComponentPropsWithoutRef<"div">>;
  export const Action: React.FC<React.ComponentPropsWithoutRef<"button">>;
  export const Close: React.FC<React.ComponentPropsWithoutRef<"button">>;
  export const Viewport: React.FC<React.ComponentPropsWithoutRef<"div">>;

  export default Root;
}
