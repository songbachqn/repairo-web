'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { StepCategory } from '@/components/create-case/step-category'
import { StepDetails } from '@/components/create-case/step-details'
import { type CategoryFormValues, type DetailsFormValues } from '@/lib/validations/case'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function CreateCasePage() {
    const router = useRouter()
    const supabase = createClient()
    const [step, setStep] = useState(1)
    const [formData, setFormData] = useState<Partial<CategoryFormValues & DetailsFormValues>>({})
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

            const response = await fetch('/api/cases', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalData),
            })

            if (!response.ok) {
                throw new Error('Failed to create case')
            }

            const { id } = await response.json()
            toast.success("Case draft created!")

            // Navigate to the case view (or next step/media upload) - for now back to dashboard or stay here
            // Ideally next slice handles media, so we might want to just redirect for now or move to a "Step 3"
            router.push('/') // Temporary: go back to dashboard until we have the full flow
            router.refresh()
        } catch (error) {
            console.error(error)
            toast.error("Failed to create case. Please try again.")
        } finally {
            setLoading(false)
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
                    </CardTitle>
                    <CardDescription>
                        {step === 1 && "Choose the type of repair needed so we can guide you."}
                        {step === 2 && "Provide details to help our AI diagnose the problem."}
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
                </CardContent>
            </Card>
        </div>
    )
}
