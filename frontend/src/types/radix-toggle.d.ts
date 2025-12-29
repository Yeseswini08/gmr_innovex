declare module '@radix-ui/react-toggle' {
  import * as React from 'react';

  export const Root: React.ComponentType<any> & { displayName?: string };
  export const Thumb: React.ComponentType<any>;

  export default {
    Root,
    Thumb,
  } as any;
}
