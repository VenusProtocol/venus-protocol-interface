import type { SVGProps } from 'react';

const SvgDust = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M12 3a9 9 0 0 0 0 18" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    <path
      d="M12 7.5a4.5 4.5 0 0 0 0 9"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
    />
    <circle cx={16.5} cy={4.2} r={1.5} fill="currentColor" />
    <circle cx={19.8} cy={7.5} r={1.3} fill="currentColor" />
    <circle cx={21} cy={12} r={1.1} fill="currentColor" />
    <circle cx={19.8} cy={16.5} r={0.9} fill="currentColor" />
    <circle cx={16.5} cy={19.8} r={0.7} fill="currentColor" />
  </svg>
);

export default SvgDust;
