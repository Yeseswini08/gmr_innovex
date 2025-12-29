declare module '@radix-ui/react-alert-dialog' {
  import * as React from 'react';

  export const Root: React.ComponentType<any>;
  export const Trigger: React.ComponentType<any>;
  export const Portal: React.ComponentType<any>;
  export const Overlay: React.ComponentType<any> & { displayName?: string };
  export const Content: React.ComponentType<any> & { displayName?: string };
  export const Title: React.ComponentType<any> & { displayName?: string };
  export const Description: React.ComponentType<any> & { displayName?: string };
  export const Action: React.ComponentType<any> & { displayName?: string };
  export const Cancel: React.ComponentType<any> & { displayName?: string };

  export default {
    Root,
    Trigger,
    Portal,
    Overlay,
    Content,
    Title,
    Description,
    Action,
    Cancel
  } as any;
}
