// Allowing import MDL-files
declare module '*.mdl';

declare module '*.module.css' {
  const classes: { readonly [className: string]: string };
  export default classes;
}

declare module '*.css';

declare module 'fast-dataview' {
  class FastDataView<TArrayBuffer extends ArrayBufferLike = ArrayBufferLike> extends DataView<TArrayBuffer> {}

  // prettier-ignore
  namespace FastDataView {}
  export = FastDataView;
}
