// Minimal global JSX types for editor/TS sanity when @types/react isn't installed yet.
// This file is safe to keep; when you install @types/react it will be ignored in favor
// of the official types.

declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}
