import { formatRupees } from "../money";

export function TotalBar({
  count,
  totalPaise,
}: {
  count: number;
  totalPaise: number;
}) {
  return (
    <div className="total-bar">
      <span className="total-bar__count">
        {count} {count === 1 ? "expense" : "expenses"}
      </span>
      <span className="total-bar__amount">
        Total: {formatRupees(totalPaise)}
      </span>
    </div>
  );
}
