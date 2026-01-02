export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    updated_at: string | null
                    full_name: string | null
                    avatar_url: string | null
                }
                Insert: {
                    id: string
                    updated_at?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                }
                Update: {
                    id?: string
                    updated_at?: string | null
                    full_name?: string | null
                    avatar_url?: string | null
                }
            }
            cases: {
                Row: {
                    id: string
                    user_id: string
                    category: string
                    subcategory: string
                    description: string | null
                    city: string | null
                    status: 'draft' | 'analyzing' | 'complete'
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    category: string
                    subcategory: string
                    description?: string | null
                    city?: string | null
                    status?: 'draft' | 'analyzing' | 'complete'
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    category?: string
                    subcategory?: string
                    description?: string | null
                    city?: string | null
                    status?: 'draft' | 'analyzing' | 'complete'
                    created_at?: string
                }
            }
            case_media: {
                Row: {
                    id: string
                    case_id: string
                    storage_path: string
                    type: 'photo' | 'video'
                    created_at: string
                }
                Insert: {
                    id?: string
                    case_id: string
                    storage_path: string
                    type: 'photo' | 'video'
                    created_at?: string
                }
                Update: {
                    id?: string
                    case_id?: string
                    storage_path?: string
                    type?: 'photo' | 'video'
                    created_at?: string
                }
            }
            triage_results: {
                Row: {
                    id: string
                    case_id: string
                    urgency: 'low' | 'medium' | 'high'
                    causes: Json
                    actions_now: Json
                    checks_next: Json
                    warnings: Json
                    confidence: number | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    case_id: string
                    urgency: 'low' | 'medium' | 'high'
                    causes: Json
                    actions_now: Json
                    checks_next: Json
                    warnings: Json
                    confidence?: number | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    case_id?: string
                    urgency?: 'low' | 'medium' | 'high'
                    causes?: Json
                    actions_now?: Json
                    checks_next?: Json
                    warnings?: Json
                    confidence?: number | null
                    created_at?: string
                }
            }
        }
    }
}
