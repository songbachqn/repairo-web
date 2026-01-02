import { AIProvider, TriageResult } from './types'

export class MockAIProvider implements AIProvider {
    async analyzeCase(
        category: string,
        subcategory: string,
        description: string
    ): Promise<TriageResult> {
        // Simulate network delay
        await new Promise((resolve) => setTimeout(resolve, 1500))

        const isUrgent =
            subcategory.toLowerCase().includes('leak') ||
            subcategory.toLowerCase().includes('smoke') ||
            description.toLowerCase().includes('water')

        if (isUrgent) {
            return {
                urgency: 'high',
                causes: [
                    'Burst pipe or major seal failure',
                    'Drainage backup',
                    'Supply line rupture',
                ],
                actions_now: [
                    'Shut off main water valve immediately',
                    'Turn off electricity if water is near outlets',
                    'Move valuables to higher ground',
                ],
                checks_next: [
                    'Check water meter for movement',
                    'Inspect drywall for softening',
                    'Listen for dripping sounds in walls',
                ],
                warnings: [
                    'Risk of electrical shock - do not touch wet switches',
                    'Slip hazard present',
                    'Mold growth possible if not dried within 24h',
                ],
                confidence: 0.92,
            }
        }

        return {
            urgency: 'low',
            causes: [
                'Routine wear and tear',
                'Minor loose connection',
                'Cosmetic damage only',
            ],
            actions_now: [
                'Monitor the situation for changes',
                'Clean the affected area',
                'Take photos for records',
            ],
            checks_next: [
                'Check back in 24 hours',
                'Look for similar signs in other areas',
                'Review maintenance history',
            ],
            warnings: [
                'Wear protective gloves while inspecting',
                'Ensure good ventilation',
            ],
            confidence: 0.85,
        }
    }
}
