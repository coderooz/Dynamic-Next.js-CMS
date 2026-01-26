import { clsx } from 'clsx';

export interface HeroProps {
    title: string;
    subtitle: string;
    align: "center" | "left" | "right",
    bgImage: string;
}

export default function Hero({ title, subtitle, align = 'center', bgImage }: HeroProps) {
  return (
    <section className={clsx(
      "py-24 px-6 relative overflow-hidden",
      align === 'left' ? "text-left" : "text-center",
      "bg-slate-900 text-white"
    )}>
      {bgImage && (
        <div 
          className="absolute inset-0 opacity-20 bg-cover bg-center z-0" 
          style={{ backgroundImage: `url(${bgImage})` }} 
        />
      )}
      <div className="relative z-10 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">{title}</h1>
        <p className="text-xl text-slate-300 mb-8">{subtitle}</p>
      </div>
    </section>
  );
}