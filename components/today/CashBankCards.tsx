import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { formatBalance } from "../../lib/format";
import { categoryColors, colors, radius } from "../../lib/theme";
import type { CashBankLedger } from "../../lib/types";

type Props = {
  ledger: CashBankLedger;
};

export function CashBankCards({ ledger }: Props) {
  return (
    <View style={styles.row}>
      <LedgerCard
        title="Cash in hand"
        icon="wallet-outline"
        balance={ledger.cashBalance}
        inAmount={ledger.dayCashIn}
        outAmount={ledger.dayCashOut}
        tintBg="#fdf3e8"
        tintIcon={categoryColors[0]}
      />
      <LedgerCard
        title="In bank"
        icon="bank-outline"
        balance={ledger.bankBalance}
        inAmount={ledger.dayBankIn}
        outAmount={ledger.dayBankOut}
        tintBg="#e8f0fd"
        tintIcon={categoryColors[1]}
      />
    </View>
  );
}

function LedgerCard({
  title,
  icon,
  balance,
  inAmount,
  outAmount,
  tintBg,
  tintIcon,
}: {
  title: string;
  icon: "wallet-outline" | "bank-outline";
  balance: number;
  inAmount: number;
  outAmount: number;
  tintBg: string;
  tintIcon: string;
}) {
  return (
    <View style={[styles.card, { backgroundColor: tintBg }]}>
      <View style={styles.head}>
        <MaterialCommunityIcons name={icon} size={18} color={tintIcon} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.balance}>{formatBalance(balance)}</Text>
      <View style={styles.flow}>
        <Text style={[styles.flowIn, { color: colors.income }]}>
          ↑ {formatBalance(inAmount)} in
        </Text>
        <Text style={[styles.flowOut, { color: colors.expense }]}>
          ↓ {formatBalance(outAmount)} out
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  card: {
    flex: 1,
    borderRadius: radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  balance: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  flow: { gap: 4 },
  flowIn: {
    fontSize: 12,
    fontWeight: "700",
  },
  flowOut: {
    fontSize: 12,
    fontWeight: "700",
  },
});