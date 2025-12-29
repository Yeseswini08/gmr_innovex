// Minimal global declarations so the editor/TS server reliably
// recognizes Radix UI modules used in the project.

declare module "@radix-ui/react-toast" {
  import * as React from "react";
  export const Provider: React.FC<React.PropsWithChildren<{}>>;
  export const Root: React.ForwardRefExoticComponent<any>;
  export const Viewport: React.ForwardRefExoticComponent<any>;
  export const Title: React.ForwardRefExoticComponent<any>;
  export const Description: React.ForwardRefExoticComponent<any>;
  export const Action: React.ForwardRefExoticComponent<any>;
  export const Close: React.ForwardRefExoticComponent<any>;
  export default Root;
}

declare module "@radix-ui/react-separator" {
  import * as React from "react";
  export const Root: React.ForwardRefExoticComponent<any>;
  export default Root;
}

declare module "@radix-ui/react-toggle-group" {
  import * as React from "react";
  export const Root: React.ForwardRefExoticComponent<any>;
  export const Item: React.ForwardRefExoticComponent<any>;
  export default Root;
}
