import { AIProvider, TriageResult } from './types'
import { MockAIProvider } from './mock-provider'

// In the next slice, we will import OpenAIProvider

export class AIService {
    private provider: AIProvider

    constructor() {
        // For now, default to Mock provider.
        // In Slice 7, we will check process.env.OPENAI_API_KEY
        const useRealAI = process.env.ENABLE_REAL_AI === 'true' && process.env.OPENAI_API_KEY

        if (useRealAI) {
            // this.provider = new OpenAIProvider()
            console.log('Real AI requested but not yet implemented. Using Mock.')
            this.provider = new MockAIProvider()
        } else {
            this.provider = new MockAIProvider()
        }
    }

    async analyze(
        category: string,
        subcategory: string,
        description: string,
        mediaUrls: string[] = []
    ): Promise<TriageResult> {
        return this.provider.analyzeCase(category, subcategory, description, mediaUrls)
    }
}

export const aiService = new AIService()
