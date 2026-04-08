import type { CSSProperties } from "react";

function heroGradient(id: string): CSSProperties {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const hue = h % 320;
  const hue2 = (h * 7) % 320;
  return {
    background: `linear-gradient(135deg, hsl(${hue} 42% 22%) 0%, hsl(${hue2} 45% 38%) 100%)`,
  };
}

export function RecipeDetailHero({
  recipeId,
  productName,
  category,
  coverImageUrl,
}: {
  recipeId: string;
  productName: string;
  category: string | null;
  coverImageUrl?: string | null;
}) {
  const cat = category?.trim();
  const cover = coverImageUrl?.trim();

  return (
    <section className="relative mb-6 h-64 w-full overflow-hidden rounded-2xl shadow-sm md:h-80">
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0 scale-105"
          style={heroGradient(recipeId)}
          aria-hidden
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-10">
        {cat ? (
          <span className="mb-2 w-fit rounded-full bg-[#1a365d]/45 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#86a0cd] backdrop-blur-md">
            {cat}
          </span>
        ) : null}
        <h2 className="font-[family-name:var(--font-heading)] text-3xl font-extrabold tracking-tight text-white md:text-5xl">
          {productName}
        </h2>
      </div>
    </section>
  );
}
