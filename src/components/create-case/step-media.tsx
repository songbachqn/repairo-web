'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import { ImageIcon, VideoIcon, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

export interface MediaItem {
    path: string
    url: string
    type: 'photo' | 'video'
}

interface StepMediaProps {
    caseId?: string
    onBack: () => void
    onComplete: (media: MediaItem[]) => void
}

export function StepMedia({ caseId, onBack, onComplete }: StepMediaProps) {
    const [uploading, setUploading] = useState(false)
    const [progress, setProgress] = useState(0)
    const [media, setMedia] = useState<MediaItem[]>([])
    const supabase = createClient()

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'photo' | 'video') => {
        try {
            if (!e.target.files || e.target.files.length === 0) {
                return
            }

            const file = e.target.files[0]
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `${caseId}/${fileName}`

            setUploading(true)
            setProgress(0)

            // Simulate progress for better UX since Supabase client doesn't give granular progress callback easily in v2
            // In a real app with large files, we'd want a more robust uploader like Uppy or TUS
            const interval = setInterval(() => {
                setProgress((prev) => {
                    if (prev >= 90) return prev;
                    return prev + 10;
                });
            }, 100);

            const { error: uploadError } = await supabase.storage
                .from('cases')
                .upload(filePath, file)

            clearInterval(interval);
            setProgress(100);

            if (uploadError) {
                throw uploadError
            }

            // Get public URL
            const { data: { publicUrl } } = supabase.storage.from('cases').getPublicUrl(filePath)

            const newItem: MediaItem = {
                path: filePath,
                url: publicUrl,
                type: type,
            }

            setMedia((prev) => [...prev, newItem])
            toast.success(`${type === 'photo' ? 'Photo' : 'Video'} uploaded!`)

            // Save media record to DB
            if (caseId) {
                const { error: dbError } = await supabase
                    .from('case_media')
                    .insert({
                        case_id: caseId,
                        storage_path: filePath,
                        type: type,
                    })

                if (dbError) {
                    console.error('Failed to save media metadata', dbError)
                    toast.error('Failed to save media metadata, but file uploaded.')
                }
            }

        } catch (error) {
            console.error(error)
            toast.error('Error uploading file')
        } finally {
            setUploading(false)
            setProgress(0)
        }
    }

    const removeMedia = async (index: number) => {
        // Delete from state (and ideally storage/db too, implementing optimistic delete for now)
        setMedia((prev) => prev.filter((_, i) => i !== index))
    }

    const hasPhoto = media.some(m => m.type === 'photo')

    return (
        <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
                {/* Photo Upload */}
                <Card className="border-dashed border-2">
                    <CardContent className="flex flex-col items-center justify-center py-6 text-center">
                        <div className="mb-4 rounded-full bg-primary/10 p-3">
                            <ImageIcon className="h-6 w-6 text-primary" />
                        </div>
                        <Label htmlFor="photo-upload" className="mb-2 text-sm font-semibold cursor-pointer hover:underline">
                            Upload a Photo (Required)
                        </Label>
                        <p className="text-xs text-muted-foreground mb-4">
                            Clear image of the problem area.
                        </p>
                        <Input
                            id="photo-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleUpload(e, 'photo')}
                            disabled={uploading}
                        />
                        <Button variant="secondary" size="sm" onClick={() => document.getElementById('photo-upload')?.click()} disabled={uploading}>
                            Select Photo
                        </Button>
                    </CardContent>
                </Card>

                {/* Video Upload */}
                <Card className="border-dashed border-2">
                    <CardContent className="flex flex-col items-center justify-center py-6 text-center">
                        <div className="mb-4 rounded-full bg-primary/10 p-3">
                            <VideoIcon className="h-6 w-6 text-primary" />
                        </div>
                        <Label htmlFor="video-upload" className="mb-2 text-sm font-semibold cursor-pointer hover:underline">
                            Upload a Video (Optional)
                        </Label>
                        <p className="text-xs text-muted-foreground mb-4">
                            Detailed view or sound of the issue (max 30s).
                        </p>
                        <Input
                            id="video-upload"
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={(e) => handleUpload(e, 'video')}
                            disabled={uploading}
                        />
                        <Button variant="secondary" size="sm" onClick={() => document.getElementById('video-upload')?.click()} disabled={uploading}>
                            Select Video
                        </Button>
                    </CardContent>
                </Card>
            </div>

            {uploading && (
                <div className="space-y-2">
                    <div className="flex items-center text-sm text-muted-foreground">
                        <Loader2 className="mr-2 h-3 w-3 animate-spin" /> Uploading...
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>
            )}

            {/* Media List */}
            {media.length > 0 && (
                <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
                    {media.map((item, index) => (
                        <div key={index} className="relative group rounded-md border text-center">
                            {item.type === 'photo' ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={item.url} alt="Uploaded evidence" className="h-32 w-full object-cover rounded-md" />
                            ) : (
                                <div className="h-32 w-full bg-neutral-100 flex items-center justify-center rounded-md">
                                    <VideoIcon className="h-8 w-8 text-neutral-400" />
                                </div>
                            )}
                            <button
                                onClick={() => removeMedia(index)}
                                className="absolute top-1 right-1 bg-white/80 p-1 rounded-full hover:bg-white text-destructive border shadow-sm transition-opacity opacity-0 group-hover:opacity-100"
                            >
                                <X className="h-4 w-4" />
                            </button>
                            <div className="p-2 text-xs font-medium text-muted-foreground capitalize">
                                {item.type}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={onBack} disabled={uploading}>
                    Back
                </Button>
                <Button onClick={() => onComplete(media)} disabled={!hasPhoto || uploading}>
                    {uploading ? 'Uploading...' : 'Finish & Analyze'}
                </Button>
            </div>
        </div>
    )
}
