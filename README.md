# Kwarko

Kwarko is a modern real-estate website built with Next.js and React. It showcases properties, services, company information, contact details, and login/signup experiences through a responsive, polished interface.

**Live demo:** https://kwarko-ruby.vercel.app

## Features

- Property listings and individual property detail pages
- Responsive navigation and footer
- About, services, and contact pages
- Login and signup interfaces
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
