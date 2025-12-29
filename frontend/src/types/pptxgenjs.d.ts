declare module 'pptxgenjs' {
  // Minimal shim for pptxgenjs to avoid TypeScript errors during initial development.
  // Replace with proper types or install @types if available for better type safety.
  interface PptxGenJSInstance {
    author?: string;
    company?: string;
    title?: string;
    subject?: string;
    addSlide: () => any;
    writeFile: (opts: { fileName?: string }) => Promise<any>;
  }

  const PptxGenJS: {
    new (): PptxGenJSInstance;
    (): PptxGenJSInstance;
  };

  export default PptxGenJS;
}
