import { useState } from 'react'
import type { FormEvent } from 'react'
import { normalizeApiError } from '@/api/client'
import { Alert, Button, FormField, Input, Modal } from '@/components/ui'
import type { Campaign, CampaignCreateInput, CampaignUpdateInput } from '@/types/campaign'
import { validateCampaignForm } from '@/utils/campaignHelpers'

interface CampaignFormModalProps {
  open: boolean
  editingCampaign: Campaign | null
  availableBudget: number
  currencyUnitLabel: string
  onClose: () => void
  onCreate: (payload: CampaignCreateInput) => Promise<void>
  onUpdate: (campaignId: string, payload: CampaignUpdateInput) => Promise<void>
}

interface FormErrors {
  id?: string
  name?: string
  cost?: string
  expected_revenue?: string
  submit?: string
}

function CampaignFormBody({
  editingCampaign,
  availableBudget,
  currencyUnitLabel,
  onClose,
  onCreate,
  onUpdate,
}: Omit<CampaignFormModalProps, 'open'>) {
  const isEditing = editingCampaign !== null
  const [customId, setCustomId] = useState(editingCampaign?.id ?? '')
  const [name, setName] = useState(editingCampaign?.name ?? '')
  const [cost, setCost] = useState(editingCampaign ? String(editingCampaign.cost) : '')
  const [expectedRevenue, setExpectedRevenue] = useState(
    editingCampaign ? String(editingCampaign.expected_revenue) : '',
  )
  const [category, setCategory] = useState(editingCampaign?.category ?? '')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const parsedCost = Number(cost)
  const parsedRevenue = Number(expectedRevenue)
  const isCostValid = Number.isInteger(parsedCost) && parsedCost > 0
  const isRevValid = Number.isInteger(parsedRevenue) && parsedRevenue >= 0
  const previewRatio = isCostValid && isRevValid ? (parsedRevenue / parsedCost).toFixed(2) : '—'
  const budgetSharePct =
    isCostValid && availableBudget > 0 ? Math.round((parsedCost / availableBudget) * 100) : null

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const validation = validateCampaignForm({
      isEditing,
      customId,
      name,
      costRaw: cost,
      revenueRaw: expectedRevenue,
    })
    if (Object.keys(validation.errors).length > 0) {
      setErrors(validation.errors)
      return
    }

    setSubmitting(true)
    setErrors({})
    try {
      if (isEditing && editingCampaign) {
        await onUpdate(editingCampaign.id, {
          name: name.trim(),
          cost: validation.parsedCost,
          expected_revenue: validation.parsedRevenue,
          category: category.trim() || null,
        })
      } else {
        await onCreate({
          id: customId.trim() || undefined,
          name: name.trim(),
          cost: validation.parsedCost,
          expected_revenue: validation.parsedRevenue,
          category: category.trim() || null,
        })
      }
      onClose()
    } catch (err) {
      setErrors({ submit: normalizeApiError(err).message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4" noValidate>
      {errors.submit && <Alert variant="error">{errors.submit}</Alert>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label={`Campaign ID ${isEditing ? '(Locked)' : '(Optional)'}`}
          htmlFor="campaign-id-input"
          error={errors.id}
        >
          <Input
            id="campaign-id-input"
            type="text"
            value={customId}
            disabled={isEditing}
            invalid={Boolean(errors.id)}
            onChange={(e) => setCustomId(e.target.value)}
            placeholder="Auto-generated if blank (e.g. A)"
          />
        </FormField>

        <FormField label="Category (Optional)" htmlFor="campaign-category-input">
          <Input
            id="campaign-category-input"
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Sponsored Search"
          />
        </FormField>
      </div>

      <FormField label="Campaign Name" htmlFor="campaign-name-input" required error={errors.name}>
        <Input
          id="campaign-name-input"
          type="text"
          value={name}
          invalid={Boolean(errors.name)}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Holiday Electronics Spotlight"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label={`Advertising Cost (${currencyUnitLabel})`}
          htmlFor="campaign-cost-input"
          required
          hint="Positive integer (>= 1)"
          error={errors.cost}
        >
          <Input
            id="campaign-cost-input"
            type="number"
            min={1}
            step={1}
            mono
            value={cost}
            invalid={Boolean(errors.cost)}
            onChange={(e) => setCost(e.target.value)}
            placeholder="e.g. 6"
          />
        </FormField>

        <FormField
          label={`Expected Revenue (${currencyUnitLabel})`}
          htmlFor="campaign-revenue-input"
          required
          hint="Non-negative integer (>= 0)"
          error={errors.expected_revenue}
        >
          <Input
            id="campaign-revenue-input"
            type="number"
            min={0}
            step={1}
            mono
            value={expectedRevenue}
            invalid={Boolean(errors.expected_revenue)}
            onChange={(e) => setExpectedRevenue(e.target.value)}
            placeholder="e.g. 10"
          />
        </FormField>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/70">
        <span className="text-slate-500 dark:text-slate-400">
          Preview ROI:{' '}
          <strong className="font-mono text-blue-600 dark:text-blue-400">{previewRatio}x</strong>
        </span>
        {budgetSharePct !== null && (
          <span
            className={`font-mono text-[11px] ${
              parsedCost > availableBudget
                ? 'font-semibold text-rose-500'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {budgetSharePct}% of B={availableBudget}
            {parsedCost > availableBudget ? ' (Exceeds Budget)' : ''}
          </span>
        )}
      </div>

      <div className="flex justify-end gap-2.5 pt-2">
        <Button variant="outline" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" isLoading={submitting}>
          {isEditing ? 'Save Changes' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  )
}

export function CampaignFormModal({
  open,
  editingCampaign,
  availableBudget,
  currencyUnitLabel,
  onClose,
  onCreate,
  onUpdate,
}: CampaignFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingCampaign ? `Edit Campaign (${editingCampaign.id})` : 'Add New Campaign'}
      description="Campaign costs and expected revenues use exact integer units for 0/1 Knapsack DP."
    >
      {open && (
        <CampaignFormBody
          key={editingCampaign?.id ?? 'new'}
          editingCampaign={editingCampaign}
          availableBudget={availableBudget}
          currencyUnitLabel={currencyUnitLabel}
          onClose={onClose}
          onCreate={onCreate}
          onUpdate={onUpdate}
        />
      )}
    </Modal>
  )
}
