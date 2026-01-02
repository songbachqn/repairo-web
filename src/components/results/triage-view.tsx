'use client'

import { TriageResult } from '@/lib/ai/types'
import { SeverityBadge } from './severity-badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { QuoteForm } from '@/components/results/quote-form'
import { Flame, CheckCircle2, Search, ArrowRight, ShieldAlert } from 'lucide-react'

interface TriageViewProps {
    result: TriageResult
}

export function TriageView({ result }: TriageViewProps) {
    return (
        <div className="space-y-6 animate-in slide-in-from-bottom-5 duration-500">

            {/* 1. Urgency Header */}
            <div className="flex flex-col items-center justify-center space-y-4 py-6 text-center">
                <SeverityBadge urgency={result.urgency} />
                <p className="text-muted-foreground max-w-lg">
                    Based on your inputs, our AI confidence is {Math.round(result.confidence * 100)}%.
                    {result.confidence < 0.8 && " Since it is lower than usual, please double check safely."}
                </p>
            </div>

            {/* 2. Safety Warnings (Critical) */}
            {result.warnings.length > 0 && (
                <Alert variant="destructive" className="border-red-600 bg-red-50 text-red-900">
                    <Flame className="h-4 w-4" />
                    <AlertTitle className="font-bold">Safety First</AlertTitle>
                    <AlertDescription>
                        <ul className="list-disc pl-5 space-y-1 mt-2">
                            {result.warnings.map((w, i) => (
                                <li key={i}>{w}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}

            {/* 3. Actions Grid */}
            <div className="grid gap-6 md:grid-cols-2">
                {/* Do Now */}
                <Card className="border-l-4 border-l-blue-500">
                    <CardHeader>
                        <CardTitle className="flex items-center text-blue-700">
                            <CheckCircle2 className="mr-2 h-5 w-5" />
                            Recommended Actions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {result.actions_now.map((action, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-400 shrink-0" />
                                    <span className="text-sm">{action}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                {/* Check Next */}
                <Card className="border-l-4 border-l-amber-500">
                    <CardHeader>
                        <CardTitle className="flex items-center text-amber-700">
                            <Search className="mr-2 h-5 w-5" />
                            What to Check Next
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {result.checks_next.map((check, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <div className="mt-1 h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                                    <span className="text-sm">{check}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </div>

            {/* 4. Likely Causes */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-lg">Likely Causes</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col gap-2">
                        {result.causes.map((cause, i) => (
                            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
                                <span className="font-medium">{cause}</span>
                                {i === 0 && <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">Top Match</span>}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* 5. Next Steps / Report */}
            <div className="flex flex-col items-center justify-center pt-8 space-y-4">
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        onClick={() => {
                            const url = `${window.location.origin}/reports/${result.case_id}`
                            navigator.clipboard.writeText(url)
                            // toast.success("Report link copied to clipboard!")
                            // Note: Toaster not guaranteed here if public page doesn't have it, but layout usually does.
                            // We'll assume sonner is present.
                            import('sonner').then(({ toast }) => toast.success("Report link copied to clipboard!"))
                        }}
                    >
                        Share Report Link
                    </Button>

                    {result.case_id && <QuoteForm caseId={result.case_id} />}
                </div>
                <p className="text-center text-sm text-muted-foreground">
                    Case ID: {result.case_id}
                </p>
            </div>

        </div>
    )
}
