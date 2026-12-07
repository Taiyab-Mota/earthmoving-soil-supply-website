# Earthmoving & Soil Supply Services

A responsive business website for earthmoving, soil excavation, soil supply, loading, transportation, land filling, and related site-preparation services.

## Project Link

- **GitHub repository:** [Earthmoving & Soil Supply Services](https://github.com/Taiyab-Mota/earthmoving-soil-supply-website)
- **Open the website locally:** [http://127.0.0.1:5173/](http://127.0.0.1:5173/) (works on this computer while the development server is running; see [local setup](#local-setup) to start it).

## Features

- Responsive public website
- Service listing and individual service detail pages
- Customer account registration and login
- Enquiry form for available services
- Customer account page showing submitted enquiries
- Supabase authentication
- Supabase PostgreSQL database with Row Level Security
- Protected administrator login and dashboard
- Enquiry status management
- Customer profile management
- Phone, email, and WhatsApp contact actions
- Gallery lightbox and mobile navigation

## Technologies Used

### Languages

- **TypeScript** - Application logic and strongly typed components
- **TSX** - React component markup
- **HTML** - Frontend entry document
- **CSS** - Responsive layouts and visual styling
- **SQL** - Supabase database tables, policies, functions, triggers, and constraints

### Frameworks and Libraries

- **React 19** - Component-based user interface
- **React Router 7** - Routing and browser navigation
- **Vite 8** - Development server and production build tooling
- **Supabase JS** - Authentication and database access
- **Supabase Auth** - Customer and administrator authentication
- **Supabase PostgreSQL** - Customer profiles and enquiry storage
- **Oxlint** - JavaScript and TypeScript linting

## Project Structure

```text
maatibusiness website/
|-- README.md
|-- frontend/
|   |-- src/
|   |   |-- admin/           # Administrator login and dashboard
|   |   |-- assets/          # Local images and SVG assets
|   |   |-- auth/            # Authentication provider and dialogs
|   |   |-- components/      # Shared layout and service components
|   |   |-- data/            # Navigation, services, and contact details
|   |   |-- lib/             # Supabase client configuration
|   |   |-- App.tsx          # Public pages and enquiry form
|   |   |-- App.css          # Public website styles
|   |   |-- index.css        # Global styles
|   |   `-- main.tsx         # React entry point
|   |-- public/              # Public static files
|   |-- .env.example         # Example environment variables
|   |-- package.json         # Frontend dependencies and scripts
|   `-- vite.config.ts       # Vite configuration
`-- supabase/
    `-- migrations/          # PostgreSQL and Supabase setup migrations
```

## Requirements

- Node.js 20.19 or newer, or Node.js 22.12 or newer
- npm
- A Supabase project

## Local Setup

1. Open a terminal in the project directory.

2. Enter the frontend directory:

```powershell
cd frontend
```

3. Install dependencies:

```powershell
npm install
```

4. Create the local environment file:

```powershell
Copy-Item .env.example .env
```

5. Open `frontend/.env` and add the Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

The legacy Supabase anon key is also supported:

```env
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Do not commit `.env` or expose service-role keys in frontend code.

6. Start the development server:

```powershell
npm run dev
```

Open the URL printed by Vite, usually `http://127.0.0.1:5173/`.

## Supabase Setup

Apply both SQL migration files in this order through the Supabase SQL Editor:

1. `supabase/migrations/20261010181000_create_profiles_and_enquiries.sql`
2. `supabase/migrations/20261010190000_add_admin_dashboard_policies.sql`

The first migration creates:

- `profiles`
- `enquiries`
- Validation constraints
- Row Level Security policies
- Customer profile creation trigger

The second migration creates:

- Administrator authorization through Supabase `app_metadata.role`
- Administrator read access for profiles and enquiries
- Administrator update access for enquiry status

Administrator authorization must be assigned securely through Supabase Auth Admin API or the SQL Editor. Do not allow users to set their own admin role through `user_metadata`.

## Available Commands

Run these commands inside `frontend/`:

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build locally |

Create the production build with:

```powershell
npm run build
```

The generated files are stored in `frontend/dist/`.

## Contact Details

Phone, email, and WhatsApp values are managed in:

```text
frontend/src/data/contact.ts
```

Service information is managed in:

```text
frontend/src/data/services.ts
```

## Deployment

The `frontend/dist/` folder can be deployed to a static hosting provider.

Because the application uses React Router browser routes, configure the hosting provider to rewrite all page requests to `index.html`:

- `/admin`
- `/admin/login`
- `/services/soil-excavation`
- `/services/soil-transportation`

Set the Vite environment variables on the hosting provider using the same names as `.env.example`.

## GitHub

The project is already hosted in the [Earthmoving & Soil Supply Services GitHub repository](https://github.com/Taiyab-Mota/earthmoving-soil-supply-website). From the project folder, push future changes with:

```powershell
git add .
git commit -m "Describe your changes"
git push origin main
```

Before pushing, confirm that `frontend/.env` is not included and that no Supabase secrets or service-role keys are present in source files.

## License

Add a license file if the project will be distributed or shared publicly.
