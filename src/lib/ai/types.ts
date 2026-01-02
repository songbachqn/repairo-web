export interface TriageResult {
    urgency: 'low' | 'medium' | 'high'
    causes: string[]
    actions_now: string[]
    checks_next: string[]
    warnings: string[]
    confidence: number
}

export interface AIProvider {
    analyzeCase(
        category: string,
        subcategory: string,
        description: string,
        mediaUrls: string[]
    ): Promise<TriageResult>
}
