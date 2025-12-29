declare module '@radix-ui/react-tooltip' {
  import * as React from 'react';

  export const Provider: React.ComponentType<any>;
  export const Root: React.ComponentType<any>;
  export const Trigger: React.ComponentType<any>;
  export const Content: React.ComponentType<any> & { displayName?: string };

  export default {
    Provider,
    Root,
    Trigger,
    Content
  } as any;
}
