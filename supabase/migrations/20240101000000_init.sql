-- Create profiles table
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone,
  full_name text,
  avatar_url text
);

-- Create cases table
create table cases (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  category text not null,
  subcategory text not null,
  description text,
  city text,
  status text check (status in ('draft', 'analyzing', 'complete')) default 'draft',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create case_media table
create table case_media (
  id uuid default gen_random_uuid() primary key,
  case_id uuid references cases(id) on delete cascade not null,
  storage_path text not null, -- path in bucket
  type text check (type in ('photo', 'video')) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create triage_results table
create table triage_results (
  id uuid default gen_random_uuid() primary key,
  case_id uuid references cases(id) on delete cascade not null unique,
  urgency text check (urgency in ('low', 'medium', 'high')) not null,
  causes jsonb not null, -- array of strings/objects
  actions_now jsonb not null,
  checks_next jsonb not null,
  warnings jsonb not null,
  confidence float8, -- 0.0 to 1.0
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create quote_requests table
create table quote_requests (
  id uuid default gen_random_uuid() primary key,
  case_id uuid references cases(id) on delete cascade not null,
  name text not null,
  contact_info jsonb not null, -- email, phone
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table profiles enable row level security;
alter table cases enable row level security;
alter table case_media enable row level security;
alter table triage_results enable row level security;
alter table quote_requests enable row level security;

create policy "Public profiles are viewable by everyone." on profiles for select using ( true );
create policy "Users can insert their own profile." on profiles for insert with check ( auth.uid() = id );
create policy "Users can update own profile." on profiles for update using ( auth.uid() = id );

create policy "Users can view own cases" on cases for select using ( auth.uid() = user_id );
create policy "Users can insert own cases" on cases for insert with check ( auth.uid() = user_id );
create policy "Users can update own cases" on cases for update using ( auth.uid() = user_id );

-- For media, check parent case ownership
create policy "Users can view own case media" on case_media for select using ( exists ( select 1 from cases where cases.id = case_media.case_id and cases.user_id = auth.uid() ) );
create policy "Users can insert own case media" on case_media for insert with check ( exists ( select 1 from cases where cases.id = case_media.case_id and cases.user_id = auth.uid() ) );

-- For triage, check parent case
create policy "Users can view own triage" on triage_results for select using ( exists ( select 1 from cases where cases.id = triage_results.case_id and cases.user_id = auth.uid() ) );

-- For quotes, check parent case
create policy "Users can insert own quote requests" on quote_requests for insert with check ( exists ( select 1 from cases where cases.id = quote_requests.case_id and cases.user_id = auth.uid() ) );
