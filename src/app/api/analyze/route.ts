import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { aiService } from '@/lib/ai/service'

export async function POST(request: Request) {
    try {
        const supabase = await createClient()
        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        const json = await request.json()
        const { caseId } = json

        if (!caseId) {
            return new NextResponse('Missing caseId', { status: 400 })
        }

        // Fetch case data
        const { data: caseData, error: caseError } = await supabase
            .from('cases')
            .select('*')
            .eq('id', caseId)
            .eq('user_id', user.id)
            .single()

        if (caseError || !caseData) {
            return new NextResponse('Case not found', { status: 404 })
        }

        // Fetch media (optional)
        const { data: mediaData } = await supabase
            .from('case_media')
            .select('storage_path')
            .eq('case_id', caseId)

        const mediaPaths = mediaData?.map(m => m.storage_path) || []

        // Update status to analyzing
        await supabase.from('cases').update({ status: 'analyzing' }).eq('id', caseId)

        // Call AI Service
        const result = await aiService.analyze(
            caseData.category,
            caseData.subcategory,
            caseData.description || '',
            mediaPaths
        )

        // Attach ID for UI
        result.case_id = caseId

        // Save results
        const { error: saveError } = await supabase.from('triage_results').insert({
            case_id: caseId,
            urgency: result.urgency,
            causes: result.causes,
            actions_now: result.actions_now,
            checks_next: result.checks_next,
            warnings: result.warnings,
            confidence: result.confidence
        })

        if (saveError) {
            console.error('Save triage error', saveError)
            return new NextResponse('Failed to save results', { status: 500 })
        }

        // Update status to complete
        await supabase.from('cases').update({ status: 'complete' }).eq('id', caseId)

        return NextResponse.json(result)

    } catch (error) {
        console.error('Analysis error:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
