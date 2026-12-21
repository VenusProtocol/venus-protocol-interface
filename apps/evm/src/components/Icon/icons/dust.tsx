import type { SVGProps } from 'react';

const SvgDust = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <circle cx={6} cy={16} r={2} stroke="currentColor" strokeWidth={2} />
    <circle cx={14.5} cy={18.5} r={1.5} fill="currentColor" />
    <circle cx={17} cy={9} r={2.5} stroke="currentColor" strokeWidth={2} />
    <circle cx={9} cy={7} r={1.5} fill="currentColor" />
    <circle cx={20.5} cy={16.5} r={1} fill="currentColor" />
    <circle cx={4} cy={9.5} r={1} fill="currentColor" />
  </svg>
);

export default SvgDust;
