export interface FooterNoteProps {
  label: string;
  value: string;
}

export const FooterNote: React.FC<FooterNoteProps> = ({ label, value }) => (
  <p className="shrink-0 whitespace-nowrap text-sm text-secondary">
    {label} <span className="font-semibold text-primary">{value}</span>
  </p>
);
