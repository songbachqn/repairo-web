import { OpenAI } from 'openai'
import { AIProvider, TriageResult } from './types'

export class OpenAIProvider implements AIProvider {
    private openai: OpenAI

    constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        })
    }

    async analyzeCase(
        category: string,
        subcategory: string,
        description: string,
        mediaUrls: string[]
    ): Promise<TriageResult> {
        const images = mediaUrls.map((url) => {
            // Construct full URL if relative storage path
            // Note: OpenAI needs publicly accessible URLs. 
            // Supabase signed URLs or public bucket URLs work.
            const fullUrl = url.startsWith('http')
                ? url
                : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/cases/${url}`

            return {
                type: 'image_url' as const,
                image_url: {
                    url: fullUrl,
                },
            }
        })

        const response = await this.openai.chat.completions.create({
            model: 'gpt-4o', // Or 'gpt-4-turbo'
            messages: [
                {
                    role: 'system',
                    content: `You are an expert home and vehicle repair diagnostician. 
          Analyze the user's issue and provide a structured triage report.
          
          Focus on safety first. If there is immediate danger (gas, fire, deadly electrical), warn immediately with high urgency.
          
          Provide:
          - urgency: low, medium, or high
          - causes: 1-3 likely causes
          - actions_now: immediate steps to mitigate damage or safety risk
          - checks_next: diagnostic steps to narrow down the issue
          - warnings: safety hazards
          - confidence: 0.0 to 1.0 based on information clarity`,
                },
                {
                    role: 'user',
                    content: [
                        {
                            type: 'text',
                            text: `Category: ${category}\nSubcategory: ${subcategory}\nDescription: ${description}`,
                        },
                        ...images,
                    ],
                },
            ],
            response_format: {
                type: "json_schema",
                json_schema: {
                    name: "triage_result",
                    schema: {
                        type: "object",
                        properties: {
                            urgency: { type: "string", enum: ["low", "medium", "high"] },
                            causes: { type: "array", items: { type: "string" } },
                            actions_now: { type: "array", items: { type: "string" } },
                            checks_next: { type: "array", items: { type: "string" } },
                            warnings: { type: "array", items: { type: "string" } },
                            confidence: { type: "number" }
                        },
                        required: ["urgency", "causes", "actions_now", "checks_next", "warnings", "confidence"],
                        additionalProperties: false
                    },
                    strict: true
                }
            }
        })

        const content = response.choices[0].message.content
        if (!content) {
            throw new Error('No content received from AI')
        }

        return JSON.parse(content) as TriageResult
    }
}
