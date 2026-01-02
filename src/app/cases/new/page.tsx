'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { StepCategory } from '@/components/create-case/step-category'
import { StepDetails } from '@/components/create-case/step-details'
import { StepMedia, type MediaItem } from '@/components/create-case/step-media'
import { type CategoryFormValues, type DetailsFormValues } from '@/lib/validations/case'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function CreateCasePage() {
    const router = useRouter()
    const supabase = createClient()
    const [step, setStep] = useState(1)
    const [formData, setFormData] = useState<Partial<CategoryFormValues & DetailsFormValues>>({})
    const [caseId, setCaseId] = useState<string | undefined>(undefined)
    const [loading, setLoading] = useState(false)

    const handleCategorySubmit = (data: CategoryFormValues) => {
        setFormData((prev) => ({ ...prev, ...data }))
        setStep(2)
    }

    const handleDetailsSubmit = async (data: DetailsFormValues) => {
        setLoading(true)
        const finalData = { ...formData, ...data }

        try {
            const { data: { user } } = await supabase.auth.getUser()

            if (!user) {
                toast.error("You must be logged in to create a case")
                return
            }

            // Check if we are updating an existing draft or creating new
            // For now, simple creation
            const response = await fetch('/api/cases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData),
            })

            if (!response.ok) {
                throw new Error('Failed to create case')
            }

            const caseData = await response.json()
            setCaseId(caseData.id)
            toast.success("Case draft created! Please upload photos.")
            setStep(3)

        } catch (error) {
            console.error(error)
            toast.error("Failed to create case. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    const handleMediaSubmit = async (media: MediaItem[]) => {
        try {
            if (!caseId) return

            // Trigger analysis
            toast.info("Analyzing your case...")

            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ caseId }),
            })

            if (!response.ok) {
                throw new Error('Analysis request failed')
            }

            toast.success("Analysis complete!")
            router.push(`/cases/${caseId}`)
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error("Analysis failed, but your case is saved.")
            router.push('/')
        }
    }

    return (
        <div className="container max-w-2xl py-10 px-4 mx-auto">
            <div className="mb-8 space-y-2 text-center">
                <h1 className="text-3xl font-bold">New Repair Case</h1>
                <p className="text-muted-foreground">
                    Step {step} of 3
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        {step === 1 && "Select Category"}
                        {step === 2 && "Describe the Issue"}
                        {step === 3 && "Upload Media"}
                    </CardTitle>
                    <CardDescription>
                        {step === 1 && "Choose the type of repair needed so we can guide you."}
                        {step === 2 && "Provide details to help our AI diagnose the problem."}
                        {step === 3 && "Upload at least one photo of the issue."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {step === 1 && (
                        <StepCategory
                            onNext={handleCategorySubmit}
                            defaultValues={formData}
                        />
                    )}
                    {step === 2 && (
                        <StepDetails
                            onNext={handleDetailsSubmit}
                            onBack={() => setStep(1)}
                            defaultValues={formData}
                            loading={loading}
                        />
                    )}
                    {step === 3 && (
                        <StepMedia
                            caseId={caseId}
                            onBack={() => setStep(2)}
                            onComplete={handleMediaSubmit}
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
