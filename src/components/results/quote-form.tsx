'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { HardHat } from 'lucide-react'

const formSchema = z.object({
    name: z.string().min(2, "Name is required"),
    email: z.string().email("Invalid email").optional().or(z.literal('')),
    phone: z.string().min(10, "Phone number too short").optional().or(z.literal('')),
    message: z.string().optional(),
    contactMethod: z.enum(['email', 'phone']),
}).refine(data => {
    if (data.contactMethod === 'email' && !data.email) return false;
    if (data.contactMethod === 'phone' && !data.phone) return false;
    return true;
}, {
    message: "Requested contact method must be provided",
    path: ["contactMethod"] // Attach error to contactMethod or create a general error
})

type FormValues = z.infer<typeof formSchema>

interface QuoteFormProps {
    caseId: string
}

export function QuoteForm({ caseId }: QuoteFormProps) {
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            contactMethod: 'email',
        }
    })

    const contactMethod = watch('contactMethod')

    const onSubmit = async (data: FormValues) => {
        setLoading(true)
        try {
            const response = await fetch('/api/quotes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, caseId }),
            })

            if (!response.ok) throw new Error('Failed to submit')

            toast.success("Quote request sent! Contractors will contact you shortly.")
            setOpen(false)
            reset()
        } catch (error) {
            console.error(error)
            toast.error("Failed to send request. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="w-full gap-2 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white border-0">
                    <HardHat className="h-4 w-4" />
                    Request Trusted Quote
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Get a Repair Quote</DialogTitle>
                    <DialogDescription>
                        Share your case details with our trusted local network.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Your Name</Label>
                        <Input id="name" {...register('name')} placeholder="Jane Doe" />
                        {errors.name && <p className="text-destructive text-xs">{errors.name.message}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label>Preferred Contact Method</Label>
                        <RadioGroup
                            defaultValue="email"
                            onValueChange={(val) => {
                                // Manual intervention for react-hook-form with shadcn RadioGroup if needed, 
                                // but usually direct input works better or controlled component.
                                // simpler to just use standard inputs or wire up Controller if complex.
                                // For speed, let's use the register on native inputs hidden/styled or just Controller.
                                // Actually, standard inputs inside label is easiest for raw HTML, but let's try shadcn way.
                                // Using hidden input for hooking for now or just force update.
                            }}
                            className="flex gap-4"
                        >
                            <div className="flex items-center space-x-2">
                                <input type="radio" id="r-email" value="email" className="accent-primary" {...register('contactMethod')} />
                                <Label htmlFor="r-email">Email</Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <input type="radio" id="r-phone" value="phone" className="accent-primary" {...register('contactMethod')} />
                                <Label htmlFor="r-phone">Phone</Label>
                            </div>
                        </RadioGroup>
                    </div>

                    {contactMethod === 'email' && (
                        <div className="grid gap-2 animate-in fade-in slide-in-from-top-1">
                            <Label htmlFor="email">Email Address</Label>
                            <Input id="email" type="email" {...register('email')} placeholder="jane@example.com" />
                            {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
                        </div>
                    )}

                    {contactMethod === 'phone' && (
                        <div className="grid gap-2 animate-in fade-in slide-in-from-top-1">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input id="phone" type="tel" {...register('phone')} placeholder="(555) 123-4567" />
                            {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor="message">Note to Contractor (Optional)</Label>
                        <Textarea id="message" {...register('message')} placeholder="Any specific availability?" />
                    </div>

                    {errors.contactMethod && <p className="text-destructive text-xs">{errors.contactMethod.message}</p>}

                    <Button type="submit" disabled={loading}>
                        {loading ? "Sending..." : "Submit Request"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
