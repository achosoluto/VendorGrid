# SCM Portfolio Website - Development

## Project Overview

This is the development implementation of the SCM Portfolio Website, an interactive showcase of Supply Chain Management expertise, procurement optimization frameworks, and Calgary energy sector specialization.

## Technology Stack

- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4.x
- **Animations:** Framer Motion
- **Visualizations:** D3.js, Recharts, React Flow
- **Icons:** Lucide React
- **Deployment:** Vercel (recommended)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── components/            # React components
│   ├── Navigation.tsx     # Site navigation
│   ├── Footer.tsx         # Site footer
│   ├── Hero.tsx          # Hero section
│   ├── SCMFrameworks.tsx # SCM frameworks showcase
│   ├── InteractiveDemos.tsx # Interactive demonstrations
│   ├── EnergySectorTools.tsx # Energy sector tools
│   ├── AdvancedAnalytics.tsx # Analytics tools
│   ├── CaseStudies.tsx   # Case studies
│   ├── RegulatoryCompliance.tsx # Compliance frameworks
│   ├── About.tsx         # About section
│   └── Contact.tsx       # Contact form
├── data/                  # Static data files
│   ├── frameworks.json   # SCM framework definitions
│   └── case-studies.json # Case study data
├── lib/                   # Utility functions
├── types/                 # TypeScript type definitions
│   └── index.ts          # Main type definitions
└── styles/               # Additional styles (if needed)
```

## Features

### Current Implementation
- ✅ Responsive design with Tailwind CSS
- ✅ Modern UI components with Framer Motion animations
- ✅ Navigation and footer
- ✅ Hero section with statistics
- ✅ SCM frameworks showcase
- ✅ Interactive demos placeholder
- ✅ Energy sector tools
- ✅ Advanced analytics section
- ✅ Case studies
- ✅ Regulatory compliance
- ✅ About section
- ✅ Contact form
- ✅ TypeScript type safety
- ✅ SEO optimization

### Planned Features
- 🔄 Interactive SCM framework visualizations
- 🔄 Real-time data integration
- 🔄 Advanced analytics tools
- 🔄 Interactive demos and simulations
- 🔄 PWA capabilities
- 🔄 Content management system

## Development Guidelines

### Code Style
- Use TypeScript for all components
- Follow React best practices
- Use Tailwind CSS for styling
- Implement responsive design
- Ensure accessibility compliance

### Component Structure
- Use functional components with hooks
- Implement proper TypeScript interfaces
- Use Framer Motion for animations
- Follow Next.js App Router patterns

### Data Management
- Store static data in JSON files
- Use TypeScript interfaces for type safety
- Implement proper error handling

## Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - Build Command: `npm run build`
   - Output Directory: `.next`
3. Deploy automatically on push to main branch

### Other Platforms
- Netlify
- AWS Amplify
- Railway
- Render

## Performance Optimization

- Image optimization with Next.js Image component
- Code splitting with dynamic imports
- Lazy loading for heavy components
- CDN integration for static assets
- PWA implementation for offline capabilities

## SEO Features

- Meta tags and Open Graph
- Structured data (JSON-LD)
- Sitemap generation
- Robot.txt configuration
- Performance optimization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For questions or support, contact:
- Email: anthony@scmportfolio.com
- Phone: +1 (403) 123-4567
- Location: Calgary, Alberta, Canada