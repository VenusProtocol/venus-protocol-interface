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
    <circle cx={16.5} cy={4.2} r={1.3} fill="currentColor" />
    <circle cx={20.2} cy={8.2} r={1.15} fill="currentColor" />
    <circle cx={20.9} cy={13.6} r={1} fill="currentColor" />
    <circle cx={18.4} cy={18.4} r={0.85} fill="currentColor" />
    <circle cx={14.3} cy={20.7} r={0.7} fill="currentColor" />
  </svg>
);

export default SvgDust;
