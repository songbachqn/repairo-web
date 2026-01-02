import { createClient } from '@supabase/supabase-js'

// WARNING: This client has admin privileges. Use only on the server.
// Never expose SUPABASE_SERVICE_ROLE_KEY to the client.

export const createAdminClient = () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

    if (!supabaseServiceKey) {
        throw new Error('SUPABASE_SERVICE_ROLE_KEY is not defined')
    }

    return createClient(supabaseUrl, supabaseServiceKey)
}
