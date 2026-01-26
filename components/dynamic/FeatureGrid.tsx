import { MetaProps } from "@/types/Models";

export default function FeatureGrid({ items, columns = 3 }: {items: MetaProps[], columns: number}) {
  return (
    <section className="py-16 px-6 bg-white">
      <div className={`max-w-7xl mx-auto grid gap-8 grid-cols-1 md:grid-cols-${columns}`}>
        {items.map((item: MetaProps, idx: number) => (
          <div key={idx} className="p-6 border rounded-xl hover:shadow-lg transition-shadow">
            <h3 className="text-xl font-semibold mb-2 text-slate-900">{item.title}</h3>
            <p className="text-slate-600">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}