declare module '@radix-ui/react-accordion' {
  import * as React from 'react';

  export const Root: React.ComponentType<any>;
  export const Item: React.ComponentType<any> & { displayName?: string };
  export const Trigger: React.ComponentType<any> & { displayName?: string };
  export const Header: React.ComponentType<any>;
  export const Content: React.ComponentType<any> & { displayName?: string };

  export default {
    Root,
    Item,
    Trigger,
    Header,
    Content,
  } as any;
}
