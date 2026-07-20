-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create Departments Table
create table public.departments (
    id uuid default uuid_generate_v4() primary key,
    name text not null unique,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Profiles Table (Linked to Auth.Users)
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    nip text unique,
    full_name text not null,
    role text not null check (role in ('admin', 'employee')) default 'employee',
    department_id uuid references public.departments(id) on delete set null,
    position text,
    base_salary numeric(15, 2) not null default 0.00,
    allowance numeric(15, 2) not null default 0.00,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create Attendances Table
create table public.attendances (
    id uuid default uuid_generate_v4() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    date date not null,
    status text not null check (status in ('present', 'sick', 'leave', 'absent')) default 'present',
    check_in time without time zone,
    check_out time without time zone,
    overtime_hours numeric(4, 2) default 0.00 not null check (overtime_hours >= 0),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (profile_id, date)
);

-- Create Payslips Table
create table public.payslips (
    id uuid default uuid_generate_v4() primary key,
    profile_id uuid references public.profiles(id) on delete cascade not null,
    period_month integer not null check (period_month between 1 and 12),
    period_year integer not null check (period_year > 2000),
    base_salary numeric(15, 2) not null default 0.00 check (base_salary >= 0),
    allowance numeric(15, 2) not null default 0.00 check (allowance >= 0),
    overtime_pay numeric(15, 2) not null default 0.00 check (overtime_pay >= 0),
    deductions numeric(15, 2) not null default 0.00 check (deductions >= 0), -- General deductions (e.g. unpaid absences)
    tax_deduction numeric(15, 2) not null default 0.00 check (tax_deduction >= 0), -- PPh 21
    bpjs_deduction numeric(15, 2) not null default 0.00 check (bpjs_deduction >= 0), -- BPJS Kesehatan + Ketenagakerjaan
    net_salary numeric(15, 2) not null default 0.00 check (net_salary >= 0),
    status text not null check (status in ('draft', 'paid')) default 'draft',
    paid_at timestamp with time zone,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique (profile_id, period_month, period_year)
);

-- Set up Row Level Security (RLS)
alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.attendances enable row level security;
alter table public.payslips enable row level security;

-- Policies for Departments
create policy "Allow read access for authenticated users" on public.departments
    for select to authenticated using (true);

create policy "Allow full access for admin users" on public.departments
    for all to authenticated using (
        exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    );

-- Policies for Profiles
create policy "Allow employees to view their own profile" on public.profiles
    for select to authenticated using (auth.uid() = id);

create policy "Allow admins full access to profiles" on public.profiles
    for all to authenticated using (
        exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    );

-- Policies for Attendances
create policy "Allow employees to view their own attendance" on public.attendances
    for select to authenticated using (auth.uid() = profile_id);

create policy "Allow admins full access to attendances" on public.attendances
    for all to authenticated using (
        exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    );

-- Policies for Payslips
create policy "Allow employees to view their own payslips" on public.payslips
    for select to authenticated using (auth.uid() = profile_id);

create policy "Allow admins full access to payslips" on public.payslips
    for all to authenticated using (
        exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
    );

-- Trigger: Automatically create a profile when a new user signs up in auth.users
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, nip, full_name, role, base_salary, allowance)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nip', 'NIP-' || to_char(now(), 'YYYYMMDDHH24MISS')),
    coalesce(new.raw_user_meta_data->>'full_name', 'New Employee'),
    coalesce(new.raw_user_meta_data->>'role', 'employee'),
    coalesce((new.raw_user_meta_data->>'base_salary')::numeric, 4000000.00), -- default IDR 4,000,000
    coalesce((new.raw_user_meta_data->>'allowance')::numeric, 500000.00)    -- default IDR 500,000
  );
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Index for performance (scalability unit check)
create index idx_attendances_profile_date on public.attendances(profile_id, date);
create index idx_payslips_profile_period on public.payslips(profile_id, period_month, period_year);
create index idx_profiles_role on public.profiles(role);
