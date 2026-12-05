# Frangout

## Project Overview
Frangout is a curated, non-dating friendship-circle web application designed for young adults (ages 22–30) in Delhi NCR. Users onboard with neighbourhood, availability, language, and budget preferences, get matched into small, host-led groups of 6–8 people at vetted public venues, confirm attendance across recurring weekly meetups, track their show-up reliability in their profile, and submit safety reports or post-meetup feedback.

## Technology Stack
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Backend & Database:** Supabase (PostgreSQL, Supabase Storage for profile avatars)
- **Prototyping & Code Generation:** Google AI Studio

## Environment Variables
Create a `.env` file in the root directory (you can copy `.env.example`) and configure the following variables:

| Variable Name | Purpose |
| :--- | :--- |
| `VITE_SUPABASE_URL` | The unique REST API URL of your Supabase project, used by `@supabase/supabase-js` to connect to the database and storage bucket. |
| `VITE_SUPABASE_ANON_KEY` | The public anonymous API key for your Supabase project, used to authenticate client-side read/write queries and avatar uploads. |

*(Note: Never commit your `.env` file or real secret values to version control.)*

## Setup Instructions for Running Locally

### 1. Prerequisites
- **Node.js** (v18 or higher) and **npm** installed
- A free **Supabase** project

### 2. Database & Storage Setup (Supabase)
1. Create a new project in [Supabase](https://supabase.com/).
2. Create the required tables (`users`, `circles`, `rsvps`, `feedback`, `safety_reports`, `waitlist`) and a public `avatars` storage bucket in your Supabase dashboard.
3. Copy your **Project URL** and **anon public key** from **Project Settings → API**.

### 3. Local Installation
1. Clone this repository:
   ```bash
   git clone [https://github.com/DekuGithub/Frangout1.git](https://github.com/DekuGithub/Frangout1.git)
   cd Frangout1