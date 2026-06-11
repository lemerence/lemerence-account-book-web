export function money(value) {
  const number = Number(value || 0)
  return number.toFixed(2)
}

export function typeText(type) {
  return type === 'INCOME' ? '收入' : '支出'
}

export function amountClass(type) {
  return type === 'INCOME' ? 'amount-income' : 'amount-expense'
}
