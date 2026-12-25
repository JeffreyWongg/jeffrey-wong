import { hero, site } from "../lib/content";

export default function Hero() {
  return (
    <section aria-label="Introduction" className="py-20">
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">{site.name}</h1>
      <p className="mt-6 text-xl">{hero.intro}</p>
      <p className="mt-4 flex items-center gap-2 text-muted">
        <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
        {hero.status}
      </p>
      <dl className="mt-10 grid grid-cols-3 border-y border-line">
        {hero.stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse py-4">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="font-mono text-3xl tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
