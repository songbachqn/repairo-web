import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { TriageView } from '@/components/results/triage-view'
import { Card, CardContent } from '@/components/ui/card'
import { Wrench } from 'lucide-react'
import Link from 'next/link'

export default async function ReportPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = createAdminClient()

    // Fetch case details (public/admin read)
    const { data: c } = await supabase
        .from('cases')
        .select('*')
        .eq('id', id)
        .single()

    if (!c) {
        return notFound()
    }

    // Fetch Triage Results
    const { data: triage } = await supabase
        .from('triage_results')
        .select('*')
        .eq('case_id', id)
        .single()

    if (!triage) {
        // If no triage result, maybe it's not ready or doesn't exist.
        // For a public report, we probably only want to show if complete.
        return notFound()
    }

    return (
        <div className="min-h-screen bg-gray-50/50">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur px-4 py-3">
                <div className="container mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2">
                        <Wrench className="h-6 w-6" />
                        <span className="font-bold">Repairo</span>
                    </Link>
                    <Link href="/" className="text-sm font-medium hover:underline">
                        Create your own case
                    </Link>
                </div>
            </header>

            <main className="container mx-auto py-10 px-4 max-w-3xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold mb-2">Repair Analysis Report</h1>
                    <p className="text-muted-foreground">{c.category} / {c.subcategory}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                        Generated {new Date(triage.created_at).toLocaleDateString()}
                    </p>
                </div>

                <TriageView result={triage} />

            </main>
        </div>
    )
}
