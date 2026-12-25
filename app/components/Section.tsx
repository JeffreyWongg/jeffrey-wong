type Props = { id: string; title: string; children: React.ReactNode };

export default function Section({ id, title, children }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 border-t border-line py-16">
      <h2 id={`${id}-title`} className="mb-8 text-sm uppercase tracking-widest text-muted">
        {title}
      </h2>
      {children}
    </section>
  );
}
