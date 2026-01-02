-- Create a new storage bucket for 'cases'
insert into storage.buckets (id, name, public)
values ('cases', 'cases', true);

-- Policy: Authenticated users can upload files to the 'cases' bucket
create policy "Authenticated users can upload case media"
on storage.objects for insert
to authenticated
with check ( bucket_id = 'cases' );

-- Policy: Users can view files in the 'cases' bucket
create policy "Anyone can view case media"
on storage.objects for select
to public
using ( bucket_id = 'cases' );

-- Policy: Users can update their own files (optional, but good for completeness)
create policy "Users can update own case media"
on storage.objects for update
to authenticated
using ( bucket_id = 'cases' and auth.uid() = owner );

-- Policy: Users can delete their own files
create policy "Users can delete own case media"
on storage.objects for delete
to authenticated
using ( bucket_id = 'cases' and auth.uid() = owner );
