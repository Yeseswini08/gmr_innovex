declare module '@radix-ui/react-avatar' {
  import * as React from 'react';

  export const Root: React.ComponentType<any> & { displayName?: string };
  export const Image: React.ComponentType<any> & { displayName?: string };
  export const Fallback: React.ComponentType<any> & { displayName?: string };

  export default {
    Root,
    Image,
    Fallback,
  } as any;
}
