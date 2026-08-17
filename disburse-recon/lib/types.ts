export type DisbursementType = 'claim' | 'commission' | 'vendor' | 'refund'
export type ReconStatus = 'unmatched' | 'matched' | 'exception'

export interface Disbursement {
  id: string
  payoutRef: string
  type: DisbursementType
  beneficiary: string
  bankAccount: string
  ifsc: string
  amount: number
  valueDate: string
  utr?: string
  insurer: string
  policyOrClaim: string
}

export interface BankLine {
  id: string
  valueDate: string
  narration: string
  utr?: string
  credit: number
  accountName: string
}

export interface ReconRow {
  disbursement: Disbursement
  bankLine?: BankLine
  status: ReconStatus
  reason?: string
}
