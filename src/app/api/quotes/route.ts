import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { z } from 'zod'

const quoteSchema = z.object({
    caseId: z.string().uuid(),
    name: z.string().min(2, "Name is required"),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().min(10, "Valid phone number required").optional().or(z.literal('')),
    message: z.string().optional(),
    contactMethod: z.enum(['email', 'phone']),
}).refine(data => {
    if (data.contactMethod === 'email' && !data.email) return false;
    if (data.contactMethod === 'phone' && !data.phone) return false;
    return true;
}, {
    message: "Contact info must match preferred method",
    path: ["contactMethod"]
})

export async function POST(request: Request) {
    try {
        const json = await request.json()
        const result = quoteSchema.safeParse(json)

        if (!result.success) {
            return NextResponse.json(
                { error: "Invalid input", details: result.error.flatten() },
                { status: 400 }
            )
        }

        const { caseId, name, email, phone, message, contactMethod } = result.data

        // Use Admin Client to bypass RLS (since this might be from a public report page)
        const supabase = createAdminClient()

        // Verify case exists
        const { data: existingCase, error: caseError } = await supabase
            .from('cases')
            .select('id')
            .eq('id', caseId)
            .single()

        if (caseError || !existingCase) {
            return NextResponse.json({ error: "Case not found" }, { status: 404 })
        }

        // Insert quote request
        const { error: insertError } = await supabase
            .from('quote_requests')
            .insert({
                case_id: caseId,
                name: name,
                contact_info: {
                    email,
                    phone,
                    message,
                    preferred_method: contactMethod
                }
            })

        if (insertError) {
            console.error("Quote insert error", insertError)
            return NextResponse.json({ error: "Failed to save request" }, { status: 500 })
        }

        return NextResponse.json({ success: true })

    } catch (error) {
        console.error('Quote API error:', error)
        return NextResponse.json({ error: 'Internal Error' }, { status: 500 })
    }
}
