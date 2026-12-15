// PDFs live in public/assets/brochures/. To add one, drop the file there and add a row.
const BASE = '/assets/brochures/';

export const BROCHURES = [
  ['Liquid Filling System', 'liquid-filling-system.pdf', '6.6 MB'],
  ['Pharmaceutical Machines', 'pharmaceutical-machines.pdf', '3.5 MB'],
  ['Overwrapping & Binding Machine', 'overwrapping-binding-machine.pdf', '109 KB'],
  ['Flow Wrapping', 'flow-wrapping.pdf', '633 KB'],
  ['Shrink/Sleeve Applicator & Labelling Machine', 'shrink-sleeve-applicator-labelling.pdf', '842 KB'],
  ['Shrink/Wrapping Machine', 'shrink-wrapping-machine.pdf', '524 KB'],
  ['Packaging', 'packaging.pdf', '7.3 MB'],
  ['Packaging 1', 'packaging-1.pdf', '4.7 MB'],
  ['Autocoder', 'autocoder.pdf', '66 KB'],
  ['Handcoder', 'handcoder.pdf', '63 KB'],
].map(([title, file, size]) => ({ title, size, url: BASE + file }));
