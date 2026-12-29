import { useTranslations } from "next-intl";
import { AssetIcon } from "@/components/market/asset-icon";
import type { Balance } from "@/lib/trading/schemas";
import { Decimal } from "./decimal";

/** What you can spend, and what is set aside for your orders. */
export function BalanceList({ balances }: { balances: Balance[] }) {
  const t = useTranslations("Portfolio");
  if (balances.length === 0) {
    return (
      <p className="px-5 text-sm text-muted-foreground">{t("balancesEmpty")}</p>
    );
  }
  return (
    <ul aria-label={t("balances")}>
      {balances.map(({ asset, available, reserved }) => (
        <li key={asset} className="flex items-center gap-3 px-5 py-2.5 text-sm">
          <AssetIcon asset={asset} />
          <span className="font-medium">{asset}</span>
          <span className="ml-auto text-right">
            <Decimal value={available} asset={asset} />
            <span className="block text-xs text-muted-foreground">
              {t("reserved")} <Decimal value={reserved} asset={asset} />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
