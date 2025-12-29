declare module "@radix-ui/react-radio-group" {
  import * as React from "react";

  export type RadioGroupProps = React.ComponentPropsWithoutRef<"div"> & {
    value?: string | number;
    defaultValue?: string | number;
    onValueChange?: (value: string) => void;
  };

  export const Root: React.ForwardRefExoticComponent<
    RadioGroupProps & React.RefAttributes<HTMLElement>
  >;

  export type RadioGroupItemProps = React.ComponentPropsWithoutRef<"div"> & {
    value?: string | number;
    disabled?: boolean;
  };

  export const Item: React.ForwardRefExoticComponent<
    RadioGroupItemProps & React.RefAttributes<HTMLElement>
  >;

  export const Indicator: React.FC<React.ComponentPropsWithoutRef<"span">>;

  export default Root;
}
