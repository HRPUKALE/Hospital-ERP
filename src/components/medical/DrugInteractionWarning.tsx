import { CriticalAlert } from './CriticalAlert'
import { DrugInteraction } from '@/services/mock/medicationData'

interface DrugInteractionWarningProps {
  interactions: DrugInteraction[]
  onAcknowledge?: () => void
  showOverrideInfo?: boolean
}

export function DrugInteractionWarning({ interactions, onAcknowledge, showOverrideInfo = false }: DrugInteractionWarningProps) {
  if (interactions.length === 0) return null

  const criticalInteractions = interactions.filter(i => i.severity === 'Severe' || i.severity === 'High')
  const moderateInteractions = interactions.filter(i => i.severity === 'Moderate' || i.severity === 'Mild')

  return (
    <div className="space-y-4">
      {criticalInteractions.length > 0 && (
        <CriticalAlert
          title="CRITICAL DRUG INTERACTION DETECTED"
          message={
            <div className="space-y-2">
              {criticalInteractions.map((interaction, index) => (
                <div key={index} className="border-l-4 border-red-500 pl-3">
                  <p className="font-semibold">
                    {interaction.withDrug}: {interaction.effect}
                  </p>
                  <p className="text-sm mt-1">{interaction.recommendation}</p>
                </div>
              ))}
              {showOverrideInfo && (
                <p className="text-sm font-semibold mt-2">
                  ⚠️ Override permission required. This interaction requires documented justification.
                </p>
              )}
            </div>
          }
          type="critical"
          dismissible={false}
        />
      )}

      {moderateInteractions.length > 0 && (
        <CriticalAlert
          title="Drug Interaction Warning"
          message={
            <div className="space-y-2">
              {moderateInteractions.map((interaction, index) => (
                <div key={index} className="border-l-4 border-orange-500 pl-3">
                  <p className="font-semibold">
                    {interaction.withDrug}: {interaction.effect}
                  </p>
                  <p className="text-sm mt-1">{interaction.recommendation}</p>
                </div>
              ))}
            </div>
          }
          type="warning"
          dismissible={true}
          onDismiss={onAcknowledge}
        />
      )}
    </div>
  )
}

