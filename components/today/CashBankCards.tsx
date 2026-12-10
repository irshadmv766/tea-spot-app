import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

import { formatBalance } from "../../lib/format";
import { colors, dashboard, radius } from "../../lib/theme";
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
        watermark="cash-multiple"
        balance={ledger.cashBalance}
        inAmount={ledger.dayCashIn}
        outAmount={ledger.dayCashOut}
        tintBg={dashboard.cashCardBg}
        tintIcon={dashboard.cashAccent}
      />
      <LedgerCard
        title="In bank"
        icon="bank-outline"
        watermark="bank"
        balance={ledger.bankBalance}
        inAmount={ledger.dayBankIn}
        outAmount={ledger.dayBankOut}
        tintBg={dashboard.bankCardBg}
        tintIcon={dashboard.bankAccent}
      />
    </View>
  );
}

function LedgerCard({
  title,
  icon,
  watermark,
  balance,
  inAmount,
  outAmount,
  tintBg,
  tintIcon,
}: {
  title: string;
  icon: "wallet-outline" | "bank-outline";
  watermark: "cash-multiple" | "bank";
  balance: number;
  inAmount: number;
  outAmount: number;
  tintBg: string;
  tintIcon: string;
}) {
  return (
    <View style={[styles.card, { backgroundColor: tintBg }]}>
      <MaterialCommunityIcons
        name={watermark}
        size={64}
        color={`${tintIcon}28`}
        style={styles.watermark}
      />
      <View style={styles.head}>
        <MaterialCommunityIcons name={icon} size={18} color={tintIcon} />
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.balance}>{formatBalance(balance)}</Text>
      <View style={styles.flow}>
        <View style={styles.flowRow}>
          <MaterialCommunityIcons
            name="arrow-up-bold"
            size={14}
            color={colors.income}
          />
          <Text style={[styles.flowIn, { color: colors.income }]}>
            {formatBalance(inAmount)} in
          </Text>
        </View>
        <View style={styles.flowRow}>
          <MaterialCommunityIcons
            name="arrow-down-bold"
            size={14}
            color={colors.expense}
          />
          <Text style={[styles.flowOut, { color: colors.expense }]}>
            {formatBalance(outAmount)} out
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  card: {
    flex: 1,
    borderRadius: radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    overflow: "hidden",
    minHeight: 140,
  },
  watermark: {
    position: "absolute",
    right: -6,
    bottom: -8,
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
    marginBottom: 10,
  },
  flow: { gap: 4 },
  flowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  flowIn: {
    fontSize: 12,
    fontWeight: "700",
  },
  flowOut: {
    fontSize: 12,
    fontWeight: "700",
  },
});