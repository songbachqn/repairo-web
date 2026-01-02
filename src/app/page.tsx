import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CaseCard } from '@/components/dashboard/case-card'
import { CreateCaseButton } from '@/components/dashboard/create-case-button'
import { Wrench } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: cases } = await supabase
    .from('cases')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex items-center justify-between space-y-2 mb-8">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Manage your repair cases and view diagnostics.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <CreateCaseButton />
        </div>
      </div>

      {!cases || cases.length === 0 ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-md border border-dashed p-8 text-center animate-in fade-in-50">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent">
            <Wrench className="h-6 w-6 text-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">No cases created</h3>
          <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
            You haven&apos;t created any repair cases yet. Start by creating a new case to diagnose your home or vehicle issues.
          </p>
          <CreateCaseButton />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cases.map((c: any) => (
            <CaseCard
              key={c.id}
              id={c.id}
              category={c.category}
              subcategory={c.subcategory}
              description={c.description}
              status={c.status}
              createdAt={c.created_at}
              urgency={c.urgency}
            />
          ))}
        </div>
      )}
    </div>
  )
}
