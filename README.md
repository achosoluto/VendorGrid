# Vendor Network Platform

A B2B SaaS application that creates a centralized, verified database of vendor information. A vendor maintains a single verified profile with field-level encryption of sensitive banking data, an application-enforced audit trail, and per-field data provenance.

> **Status — single-tenant today.** A vendor owns and edits their own profile. The headline "one profile shared across many enterprise customers" (multi-customer sharing + buyer-side access transparency) is **not yet implemented** — see [Roadmap](#roadmap).

## Features

### Core Functionality
- **Single Vendor Profile**: Each vendor maintains one verified profile as a single source of truth
- **Field-Level Encryption at Rest**: AES-256-GCM for sensitive banking fields (account & routing numbers)
- **Append-Only Audit Logging**: application-enforced audit trail of profile changes (cryptographic hash-chaining planned — see Roadmap)
- **Data Provenance Tracking**: Track the origin and verification method for each data point
- **Rate Limiting**: Protection against API abuse (5/20/100 requests per 15min for auth/write/read)
- **Audit Log Exports**: JSON and CSV export formats to support SOC 2 / GDPR audit workflows

### Security Features
- Authentication via Replit Auth (OIDC); MFA available when enabled on the user's Replit account
- Session-based authentication with PostgreSQL storage
- AES-256-GCM field-level encryption at rest for banking fields
- TLS encryption for data in transit
- Ownership checks: a user can only read or modify their own profile
- Comprehensive rate limiting on all endpoints

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** - Build tool and development server
- **Wouter** - Lightweight client-side routing
- **TanStack Query** - Server state management
- **Tailwind CSS** + **shadcn/ui** - Styling and component library
- **React Hook Form** + **Zod** - Form handling and validation

### Backend
- **Node.js** with **Express.js**
- **TypeScript** - Type safety
- **Drizzle ORM** - Type-safe database queries
- **Neon Serverless PostgreSQL** - Managed database
- **Passport.js** - Authentication middleware
- **Replit Auth (OIDC)** - Authentication provider

## Getting Started

### Prerequisites
- Node.js 18+ installed
- PostgreSQL database (Neon recommended)
- Replit account for authentication

### Environment Variables

Create or ensure these environment variables are set:

```bash
DATABASE_URL=postgresql://...           # PostgreSQL connection string
SESSION_SECRET=your-secret-key-here    # Secret for session cookies (auth only)
ENCRYPTION_KEY=32+char-random-secret   # Dedicated key for field-level encryption at rest (separate from SESSION_SECRET)
REPL_ID=your-repl-id                   # Replit application ID
ISSUER_URL=https://replit.com/oidc     # OIDC issuer (default)
REPLIT_DOMAINS=your-domain.com         # Allowed domains for auth
```

### Installation

```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utilities and helpers
│   │   ├── pages/         # Page components
│   │   └── App.tsx        # Main application component
│   └── index.html
├── server/                # Backend Express application
│   ├── dataIngestion/    # Data ingestion pipeline
│   ├── scripts/          # Utility scripts
│   ├── db.ts             # Database connection
│   ├── encryption.ts     # Encryption utilities
│   ├── replitAuth.ts     # Authentication setup
│   ├── routes.ts         # API routes
│   ├── storage.ts        # Database storage layer
│   └── index.ts          # Server entry point
├── shared/               # Shared code between frontend and backend
│   └── schema.ts         # Database schema and types
└── docs/                 # Documentation
    └── operational-runbooks.md
```

## Database Schema

### Core Tables

1. **users** - User accounts linked to Replit Auth
2. **vendorProfiles** - Company information, contact details, encrypted banking data
3. **auditLogs** - Immutable audit trail of all profile changes
4. **accessLogs** - Track who viewed vendor information
5. **dataProvenance** - Origin and verification method for each data point
6. **sessions** - Session storage for authentication

### Relationships

- One-to-one: Users → Vendor Profiles
- One-to-many: Vendor Profiles → Audit Logs, Access Logs, Provenance Records

## API Endpoints

### Authentication
- `GET /api/login` - Initiate login flow
- `GET /api/callback` - OAuth callback
- `GET /api/logout` - Logout user
- `GET /api/auth/user` - Get current user

### Vendor Profiles
- `GET /api/vendor-profile` - Get vendor profile for logged-in user
- `POST /api/vendor-profile` - Create vendor profile
- `PATCH /api/vendor-profile/:id` - Update vendor profile

### Audit & Compliance
- `GET /api/vendor-profile/:id/audit-logs` - Get audit logs
- `GET /api/vendor-profile/:id/audit-logs/export` - Export audit logs (JSON/CSV)
- `GET /api/vendor-profile/:id/access-logs` - Get access logs (schema present; not populated until buyer-side views ship — see Roadmap)
- `GET /api/vendor-profile/:id/provenance` - Get data provenance

### Data Ingestion (Demo)
- `POST /api/data-ingestion/start` - Start ingestion pipeline
- `GET /api/data-ingestion/status` - Get ingestion status
- `GET /api/data-ingestion/recent-activities` - Get recent activities

## Development

### Database Migrations

```bash
# Push schema changes to database
npm run db:push

# Force push (use when db:push shows data-loss warning)
npm run db:push --force
```

### Running Tests

```bash
# Run encryption tests
npx tsx server/encryption.test.ts
```

### Code Style
- TypeScript strict mode enabled
- ESLint for code quality
- Consistent formatting with Prettier

## Security Best Practices

### Encryption
- Banking information encrypted with AES-256-GCM
- Unique salt and IV per encryption operation
- Authentication tags verify data integrity

### Authentication
- MFA available when enabled on the user's Replit account
- Session-based auth with secure cookies
- Automatic token refresh
- HTTPS enforced in production

### Rate Limiting
- Auth endpoints: 5 requests/15min
- Write operations: 20 requests/15min
- Read operations: 100 requests/15min

## Audit & Provenance

### Audit Trail
- All profile changes logged append-only (application-enforced; cryptographic hash-chaining planned — see Roadmap)
- Actor, action, timestamp, and field changes tracked
- Export capability to support SOC 2 / GDPR audit workflows

### Data Provenance
- Source and verification method tracked for each field
- Complete transparency of data origins
- Timestamped provenance records

## Operational Runbooks

See `docs/operational-runbooks.md` for:
- SESSION_SECRET rotation procedures
- Audit trail review schedules
- Encryption key management
- Database backup/recovery procedures
- Security incident response

## Production Deployment

1. Set all required environment variables
2. Enable HTTPS/TLS
3. Configure rate limiting appropriately
4. Set up database backups (Neon PITR recommended)
5. Monitor audit logs for suspicious activity
6. Implement key rotation schedule

## Roadmap

- [ ] Buyer-side profile views with access-transparency logging (the multi-customer sharing pitch)
- [ ] Multi-tenant access for enterprise customers
- [ ] Cryptographic hash-chaining for tamper-evident audit logs
- [ ] Dedicated `ENCRYPTION_KEY` with versioning for zero-downtime rotation
- [ ] Encrypt or tokenize `taxId` (currently stored plaintext)
- [ ] Role-based access control (RBAC)
- [ ] Admin panel for vendor verification
- [ ] Automated alerts for suspicious audit activity
- [ ] Real-time data ingestion from government sources

## License

Proprietary - All rights reserved

## Support

For issues or questions, contact the development team.
