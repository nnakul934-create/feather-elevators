/// <reference types="vite/client" />

declare module 'virtual:quotation-files' {
  export interface VirtualQuotationFile {
    name: string;
    relativePath: string;
    ext: string;
    size: number;
  }

  const files: VirtualQuotationFile[];
  export default files;
}
