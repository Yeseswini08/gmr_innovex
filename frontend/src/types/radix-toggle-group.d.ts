declare module "@radix-ui/react-toggle-group" {
  import * as React from "react";

  export type ToggleGroupProps = React.ComponentPropsWithoutRef<"div"> & {
    type?: "single" | "multiple";
    value?: string | string[];
    defaultValue?: string | string[];
    onValueChange?: (value: string | string[]) => void;
    disabled?: boolean;
  };

  export const Root: React.ForwardRefExoticComponent<
    ToggleGroupProps & React.RefAttributes<HTMLElement>
  >;

  export type ItemProps = React.ComponentPropsWithoutRef<"button"> & {
    value?: string;
    pressed?: boolean;
  };

  export const Item: React.ForwardRefExoticComponent<
    ItemProps & React.RefAttributes<HTMLElement>
  >;

  export default Root;
}
