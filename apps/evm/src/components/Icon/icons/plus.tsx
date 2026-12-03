import type { SVGProps } from 'react';

const SvgPlus = (props: SVGProps<SVGSVGElement>) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M12 6V18" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
    <path d="M6 12H18" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
  </svg>
);

export default SvgPlus;
