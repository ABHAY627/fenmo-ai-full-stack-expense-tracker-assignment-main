import {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Receipt,
  HeartPulse,
  Gamepad2,
  MoreHorizontal,
} from "lucide-react";
import type { Category } from "../schemas";

const ICON_MAP: Record<Category, React.ReactNode> = {
  Food: <UtensilsCrossed />,
  Transport: <Car />,
  Shopping: <ShoppingBag />,
  Bills: <Receipt />,
  Health: <HeartPulse />,
  Entertainment: <Gamepad2 />,
  Other: <MoreHorizontal />,
};

export function CategoryPill({ category }: { category: Category }) {
  const cls = `cat-pill cat-pill--${category.toLowerCase()}`;
  return (
    <span className={cls}>
      <span className="cat-pill__icon">{ICON_MAP[category]}</span>
      {category}
    </span>
  );
}
