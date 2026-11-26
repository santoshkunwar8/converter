import { formatCurrency } from "@/lib/format";

/** Principal-vs-interest bar and a year-by-year table for a fixed-payment loan. */
export function LoanBreakdown({
  principal,
  annualRate,
  months,
  payment,
}: {
  principal: number;
  annualRate: number;
  months: number;
  payment: number;
}) {
  const interest = Math.max(0, payment * months - principal);
  const principalShare = Math.round((principal / (principal + interest)) * 1000) / 10;

  const years: { year: number; principal: number; interest: number; balance: number }[] = [];
  let balance = principal;
  for (let month = 0; month < months; month++) {
    if (month % 12 === 0) years.push({ year: years.length + 1, principal: 0, interest: 0, balance });
    const row = years[years.length - 1];
    const monthInterest = balance * (annualRate / 1200);
    const monthPrincipal = Math.min(balance, payment - monthInterest);
    balance -= monthPrincipal;
    row.interest += monthInterest;
    row.principal += monthPrincipal;
    row.balance = Math.max(0, balance);
  }

  return (
    <div className="mt-5 space-y-4">
      <div>
        <div
          role="img"
          aria-label={`Principal ${principalShare}%, interest ${Math.round((100 - principalShare) * 10) / 10}% of total payable`}
          className="flex h-3 overflow-hidden rounded-full bg-secondary"
        >
          <span className="bg-primary" style={{ width: `${principalShare}%` }} />
          <span className="flex-1 bg-chart-2" />
        </div>
        <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-primary" /> Principal
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-chart-2" /> Interest
          </span>
        </div>
      </div>

      <details className="rounded-2xl border border-border bg-card px-4">
        <summary className="cursor-pointer py-3.5 font-medium">Year-by-year breakdown</summary>
        <div className="overflow-x-auto pb-4">
          <table className="w-full text-right font-mono text-[13px]">
            <thead className="text-muted-foreground">
              <tr>
                <th className="py-2 text-left font-medium">Year</th>
                <th className="py-2 pl-3 font-medium">Principal</th>
                <th className="py-2 pl-3 font-medium">Interest</th>
                <th className="py-2 pl-3 font-medium">Balance</th>
              </tr>
            </thead>
            <tbody>
              {years.map((row) => (
                <tr key={row.year} className="border-t border-border">
                  <td className="py-2 text-left">{row.year}</td>
                  <td className="py-2 pl-3">{formatCurrency(row.principal, 0)}</td>
                  <td className="py-2 pl-3">{formatCurrency(row.interest, 0)}</td>
                  <td className="py-2 pl-3">{formatCurrency(row.balance, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
