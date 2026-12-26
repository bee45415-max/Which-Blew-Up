export {};

declare global {
  interface Window {
    mindcase?: {
      start?: () => void;
      finish?: () => void;
    };
  }
}
