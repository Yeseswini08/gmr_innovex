declare module "input-otp" {
  import * as React from "react";

  export interface OTPSlot {
    char?: React.ReactNode;
    hasFakeCaret?: boolean;
    isActive?: boolean;
  }

  export interface OTPInputContextValue {
    slots: OTPSlot[];
  }

  export const OTPInputContext: React.Context<OTPInputContextValue>;

  export const OTPInput: React.ComponentType<any>;

  export default OTPInput;
}
