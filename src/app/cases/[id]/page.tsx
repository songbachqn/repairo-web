import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TriageView } from '@/components/results/triage-view'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'

export default async function CasePage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return notFound()
    }

    // Fetch case details
    const { data: c } = await supabase
        .from('cases')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

    if (!c) {
        return notFound()
    }

    // Fetch Triage Results if available
    const { data: triage } = await supabase
        .from('triage_results')
        .select('*')
        .eq('case_id', id)
        .single()

    // Fetch Media
    const { data: media } = await supabase
        .from('case_media')
        .select('*')
        .eq('case_id', id)

    return (
        <div className="container mx-auto py-10 px-4 max-w-4xl">
            <div className="mb-6">
                <Link href="/" className="flex items-center text-sm text-muted-foreground hover:text-foreground">
                    <ChevronLeft className="mr-1 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Main Content: Triage or Status */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-start justify-between">
                        <h1 className="text-3xl font-bold">{c.category} / {c.subcategory}</h1>
                        <Badge variant={c.status === 'complete' ? 'default' : 'secondary'}>
                            {c.status}
                        </Badge>
                    </div>

                    {triage ? (
                        <TriageView result={triage} />
                    ) : (
                        <Card>
                            <CardContent className="py-10 text-center text-muted-foreground">
                                {c.status === 'analyzing' ? (
                                    <p>Analysis in progress...</p>
                                ) : (
                                    <p>No analysis results available yet. Check back soon.</p>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Sidebar: Case Details & Media */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Case Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
                                <p className="text-sm mt-1">{c.description}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-muted-foreground">Created</h4>
                                <p className="text-sm mt-1">{new Date(c.created_at).toLocaleDateString()}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {media && media.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Evidence</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 gap-2">
                                {media.map((m: any) => (
                                    <div key={m.id} className="relative aspect-square bg-muted rounded-md overflow-hidden">
                                        {m.type === 'photo' ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/cases/${m.storage_path}`}
                                                alt="Case evidence"
                                                className="object-cover w-full h-full"
                                            />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-xs">Video</div>
                                        )}
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    )
}
