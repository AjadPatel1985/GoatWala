type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
};

export function SectionHeading({ eyebrow, title, description, align = "left", light }: SectionHeadingProps) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";
  const titleColor = light ? "text-white" : "text-stone-900";
  const descColor = light ? "text-gold-100/90" : "text-stone-600";
  const eyebrowColor = light ? "text-gold-300" : "text-gold-600";

  return (
    <div className={`max-w-2xl ${alignClass}`}>
      {eyebrow ? (
        <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${eyebrowColor}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`mt-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl ${titleColor}`}>{title}</h2>
      {description ? <p className={`mt-3 text-base leading-relaxed sm:text-lg ${descColor}`}>{description}</p> : null}
    </div>
  );
}
