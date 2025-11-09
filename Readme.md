# ProtoAI

ProtoAI is a Next.js-based project that consists of two main applications: a main application (ProtoAI-Main) and an example application (protoai-example). The project appears to be a platform for managing AI-related projects with authentication, analytics, and project management features.

## Project Structure

````
ProtoAi/
├── LICENSE
├── package.json
├── Readme.md
├── protoai-example/           # Example application
│   ├── app/
│   │   ├── api/              # API routes
│   │   │   ├── chat/
│   │   │   └── check-prompt/
│   │   ├── components/       # React components
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── public/
└── ProtoAi-Main/             # Main application
    ├── app/
    │   ├── (protected)/      # Protected routes
    │   │   ├── analytics/
    │   │   ├── dashboard/
    │   │   ├── profile/
    │   │   ├── projects/
    │   │   └── settings/
    │   ├── api/             # API routes
    │   ├── sign-in/
    │   ├── sign-up/
    │   └── sync-user/
    ├── components/          # Shared components
    │   └── ui/             # UI components
    ├── hooks/              # Custom React hooks
    ├── lib/               # Utility functions
    └── prisma/            # Database schema and migrations

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- pnpm (Package manager)
- Git

## Getting Started

### Clone the Repository

```bash
git clone https://github.com/Saksham-Goel1107/ProtoAi.git
cd ProtoAi
````

### Setting up the Main Application

1. Navigate to the main application directory:

```bash
cd ProtoAi-Main
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up your environment variables:

   - Copy the `.env.example` file to `.env` (if available)
   - Configure your database connection and other required environment variables

4. Set up the database:

```bash
pnpm prisma generate
pnpm prisma db push
```

5. Start the development server:

```bash
pnpm dev
```

The main application should now be running on [http://localhost:3000](http://localhost:3000)

### Setting up the Example Application

1. Navigate to the example application directory:

```bash
cd ../protoai-example
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up your environment variables (if required)

4. Start the development server:

```bash
pnpm dev
```

The example application should now be running on [http://localhost:3000](http://localhost:3000)

## Features

### Main Application (ProtoAI-Main)

- User Authentication (Sign-in/Sign-up)
- Protected Routes
- Project Management
- Analytics Dashboard
- User Profile Management
- Project Settings
- API Documentation
- Mobile Responsive Design

### Example Application (protoai-example)

- Chat Interface
- Prompt Checking
- Component Showcase

## Tech Stack

- **Framework**: Next.js
- **Language**: TypeScript
- **Database**: Prisma ORM
- **Styling**: TailwindCSS
- **UI Components**: Custom components with shadcn/ui
- **Authentication**: Built-in authentication system
- **State Management**: React Hooks

## Project Structure Details

### Main Application Components

- `app-sidebar.tsx`: Main navigation sidebar
- `project-card.tsx`: Card component for displaying projects
- `create-project-dialog.tsx`: Dialog for creating new projects
- `api-documentation.tsx`: API documentation component

### UI Components

The project includes several reusable UI components:

- Avatars
- Badges
- Buttons
- Cards
- Dialogs
- Dropdown Menus
- Forms
- and more...

## Development

### Available Scripts

- `pnpm dev`: Start the development server
- `pnpm build`: Build the application for production
- `pnpm start`: Start the production server
- `pnpm lint`: Run ESLint
- `pnpm prisma generate`: Generate Prisma client
- `pnpm prisma db push`: Push database changes

### Code Style

The project uses ESLint for code linting and follows TypeScript best practices. Make sure to run the linter before committing:

```bash
pnpm lint
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the terms of the LICENSE file included in the repository.
