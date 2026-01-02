import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createCaseSchema } from '@/lib/validations/case'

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
        const body = createCaseSchema.parse(json)

        const { data: caseLink, error } = await supabase
            .from('cases')
            .insert({
                user_id: user.id,
                category: body.category,
                subcategory: body.subcategory,
                description: body.description,
                status: 'draft',
            })
            .select()
            .single()

        if (error) {
            console.error('Supabase error:', error)
            return new NextResponse('Database Error', { status: 500 })
        }

        return NextResponse.json(caseLink)
    } catch (error) {
        if (error instanceof Error) {
            console.error('API error:', error.message)
        }
        return new NextResponse('Internal Error', { status: 500 })
    }
}
