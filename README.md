# Kwarko

Kwarko is a modern real-estate website built with Next.js and React. It showcases properties, services, company information, contact details, and login/signup experiences through a responsive, polished interface.

**Live demo:** https://kwarko-ruby.vercel.app

## Features

- Property listings and individual property detail pages
- Responsive navigation and footer
- About, services, and contact pages
- Login and signup with Supabase Auth
- Role-based portals for managers, landlords, caretakers and tenants
- Home-page sliders and animated sections
- AOS scroll animations and animated counters
- Bootstrap and React Icons integration
- Responsive Bootstrap-based styling

## Tech Stack

- [Next.js 16](https://nextjs.org/) — App Router
- [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Bootstrap 5](https://getbootstrap.com/)
- [AOS](https://michalsnik.github.io/aos/) — scroll animations
- [Tiny Slider](https://github.com/ganlanyuan/tiny-slider) — carousels
- [React Icons](https://react-icons.github.io/react-icons/) — icon library
- [pnpm](https://pnpm.io/) — package manager

## Project Structure

```text
app/
├── (auth)/       # Login and signup routes
├── (site)/       # Public pages and property routes
├── layout.tsx    # Root application layout
└── globals.css   # Global styles
components/
├── auth/         # Authentication components
├── home/         # Home-page sections
├── sliders/      # Slider components
├── SiteNav.tsx   # Site navigation
└── SiteFooter.tsx# Site footer
lib/
├── config.ts     # Shared configuration
└── listings.ts   # Property listing data
public/           # Static assets
styles/           # Additional styles
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- pnpm

If pnpm isn't installed, enable it with Corepack:

```bash
corepack enable pnpm
```

### Installation

```bash
git clone https://github.com/xzron/kwarko.git
cd kwarko
pnpm install
```

### Development

```bash
pnpm dev
```

Open http://localhost:3000 in your browser.

### Supabase (auth, database and role portals)

Kwarko uses [Supabase](https://supabase.com) for authentication and data. The schema lives in
`supabase/migrations/`.

This project uses a **hosted** Supabase project (no local Docker stack). Apply each migration in
order by pasting it into the dashboard's **SQL Editor**:

1. `20261202000000_roles_and_properties.sql`
2. `20261203000000_unit_types.sql`
3. `20261203010000_invitations_and_tenancy.sql`
4. `20261203020000_tenant_records.sql`
5. `20261203030000_rent_and_payments.sql`
6. `20261203040000_maintenance.sql`

Put the project URL and publishable key in `.env` (see `.env.example`) and your Vercel env vars, and add
`https://<your-domain>/auth/callback` to Auth → URL Configuration → Redirect URLs.

#### Roles and portals

Access is granted through `memberships` (user, organisation, role, optional property) and enforced in
the database with row-level security.

| Role | Scope | Portal | Sees |
| --- | --- | --- | --- |
| admin | organisation | `/portal/manager` | everything in the org, manages members |
| manager | org or property | `/portal/manager` | properties, units, leases it manages |
| landlord | property | `/portal/landlord` | its properties, units and leases |
| caretaker | property | `/portal/caretaker` | its properties, units and tenants; records move-ins and payments (confirmed by a manager) |
| tenant | property | `/portal/tenant` | only its own lease, invoices and receipts |

#### Maintenance

Tenants report repairs for their unit under **Repairs**. Caretakers and managers can log repairs for any
unit or for a common area. Staff move a request through Reported → Being fixed → Fixed (or Cancelled),
and tenants can cancel a request or reopen one that was marked fixed. A manager can ask the property's
landlord to approve an estimated cost, and the landlord approves or declines it under **Maintenance
approvals**. Every step and message is kept on the request's timeline.

#### Rent & payments

- **Invoices:** every active lease gets a rent invoice each month (`INV-2026-0001`). They are created by a
  daily `pg_cron` job, and also whenever a payments page opens. Managers can add other charges (arrears,
  water…) or cancel an invoice.
- **Payments:** cash, M-Pesa (by code), bank or other, recorded on the tenant. A manager's entry is
  confirmed straight away and gets a receipt (`RCT-2026-0001`). A caretaker's waits for a manager to confirm
  it. Payments clear the oldest invoices first; the `invoice_balances` view shows what is paid on each
  invoice.
- **Sharing:** invoices and receipts have unguessable links (`/invoice/<token>`, `/receipt/<token>`) that
  open without an account, so they can be sent to tenants on WhatsApp.
- **How tenants pay:** each property lists its paybill, till, phone or bank details. With a paybill, the
  account number is the unit, optionally prefixed (`SUN-A12`).

A new user with no memberships can create an organisation from `/portal` and becomes its admin.

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Run the production server |
| `pnpm lint` | Run ESLint |

## Production Build

```bash
pnpm build
pnpm start
```

## Deployment

Kwarko can be deployed directly to [Vercel](https://vercel.com). Import the repository, keep the default Next.js build settings, and deploy.

## Contributing

Contributions are welcome. Please open an issue to discuss a significant change before submitting a pull request.

## License

No license has been specified for this project.
