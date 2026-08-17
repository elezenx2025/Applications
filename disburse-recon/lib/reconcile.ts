import type { BankLine, Disbursement, ReconRow } from './types'

export function runReconciliation(
  disbursements: Disbursement[],
  bankLines: BankLine[],
  previous: ReconRow[] = []
): ReconRow[] {
  const usedBank = new Set(
    previous.filter((row) => row.bankLine && row.status !== 'unmatched').map((row) => row.bankLine!.id)
  )
  const previousById = new Map(previous.map((row) => [row.disbursement.id, row]))

  return disbursements.map((disbursement) => {
    const existing = previousById.get(disbursement.id)
    if (existing && (existing.status === 'matched' || existing.status === 'exception') && existing.bankLine) {
      return existing
    }

    const utrMatch = disbursement.utr
      ? bankLines.find((line) => line.utr === disbursement.utr && !usedBank.has(line.id))
      : undefined

    if (utrMatch) {
      usedBank.add(utrMatch.id)
      if (Math.abs(utrMatch.credit - disbursement.amount) > 1) {
        return {
          disbursement,
          bankLine: utrMatch,
          status: 'exception',
          reason: `Amount mismatch: payout ₹${disbursement.amount.toLocaleString('en-IN')} vs bank ₹${utrMatch.credit.toLocaleString('en-IN')}`,
        }
      }
      return { disbursement, bankLine: utrMatch, status: 'matched' }
    }

    return {
      disbursement,
      status: 'unmatched',
      reason: disbursement.utr ? 'UTR not found on bank statement' : 'Payout has no UTR yet',
    }
  })
}

export function unmatchedBankLines(bankLines: BankLine[], rows: ReconRow[]): BankLine[] {
  const used = new Set(rows.filter((row) => row.bankLine).map((row) => row.bankLine!.id))
  return bankLines.filter((line) => !used.has(line.id))
}
