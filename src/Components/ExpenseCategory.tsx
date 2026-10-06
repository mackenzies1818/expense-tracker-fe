export enum ExpenseCategory {
  GROCERIES = "GROCERIES",
  HOUSING = "HOUSING",
  EATING_OUT = "EATING_OUT",
  TRANSPORTATION = "TRANSPORTATION",
  TOILETRIES = "TOILETRIES",
  FUN = "FUN",
  MISC = "MISC",
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.GROCERIES]: "Groceries",
  [ExpenseCategory.HOUSING]: "Housing",
  [ExpenseCategory.EATING_OUT]: "Eating Out",
  [ExpenseCategory.TRANSPORTATION]: "Transportation",
  [ExpenseCategory.TOILETRIES]: "Toiletries",
  [ExpenseCategory.FUN]: "Fun",
  [ExpenseCategory.MISC]: "Misc",
};
