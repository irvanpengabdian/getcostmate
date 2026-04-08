import {
  Coffee,
  Droplets,
  Egg,
  Leaf,
  Milk,
  Wheat,
  type LucideIcon,
} from "lucide-react";

const ICONS: LucideIcon[] = [
  Coffee,
  Droplets,
  Wheat,
  Egg,
  Milk,
  Leaf,
];

export function RecipeIngredientIcon({ index }: { index: number }) {
  const Icon = ICONS[index % ICONS.length]!;
  return (
    <Icon
      className="h-5 w-5 text-[#43474e] dark:text-muted-foreground"
      strokeWidth={1.75}
      aria-hidden
    />
  );
}
