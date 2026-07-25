# FutureNest - Website Technical Documentation

## 1. Overview
FutureNest is a modern, responsive Single Page Application (SPA) built for a lifestyle blog focusing on home decor, smart home, and affiliate marketing. It features a public-facing reader experience and a secure administrative dashboard for content management.

## 2. Tech Stack & Architecture
- **Frontend Framework**: React 19
- **Build Tool**: Vite (Lightning fast development and optimized production builds)
- **Styling**: Tailwind CSS (Utility-first CSS framework for responsive design)
- **Routing**: React Router DOM v7 (Client-side routing)
- **Backend & Database**: Google Firebase
- **Language**: TypeScript (Provides static typing for safer, more robust code)

## 3. Frontend Architecture (React)

### Layouts
The app is divided into two primary layouts:
- `PublicLayout.tsx`: Includes the public Navbar, Footer, and main content area for readers.
- `AdminLayout.tsx`: Includes a specialized Sidebar, Admin Header, and content area for authenticated administrators.

### Core Features & Pages
**Public Pages:**
- **Home**: Landing page with featured posts and recent content.
- **Blog & Blog Details**: Displays the feed of articles and individual post views, parsing Markdown content into rich text.
- **Category & Search**: Allows users to filter posts by specific topics or search for keywords.
- **Legal/Info**: About, Contact, Privacy Policy, and Terms pages.

**Admin Dashboard (Protected Routes):**
- **AdminLogin**: Secure entry point for administrators using Firebase Auth.
- **Dashboard**: Overview of site metrics.
- **Posts Manager & Editor**: Create, read, update, and delete (CRUD) blog posts. Supports image uploading and markdown editing.
- **Settings Manager**: Manage site-wide configurations (Site Name, About text, etc.).
- **Affiliates Manager**: Centralized management for affiliate links.

### Key Components
- `NetworkStatus.tsx`: Monitors offline/online status to alert the user.
- `AdPlacement.tsx`: Reusable component structured for standard IAB ad sizes, ready for future Google AdSense integration.

## 4. Backend Architecture (Firebase)

The application relies completely on Firebase for its backend infrastructure, meaning there is no traditional server to maintain (Serverless Architecture).

### 4.1. Firebase Authentication
- Secures the `/admin` routes.
- Uses Email/Password authentication to verify the administrator.
- Managed via `src/contexts/AuthContext.tsx`.

### 4.2. Cloud Firestore (NoSQL Database)
Stores all dynamic application data in collections:
- **`posts`**: Stores blog articles. Each document contains fields like `title`, `slug`, `content` (Markdown), `excerpt`, `coverImage`, `status` (draft/published), and `publishedAt`.
- **`settings`**: Stores global application configurations.

### 4.3. Firebase Storage
- Used for hosting uploaded media.
- When an admin uploads a cover image or in-post image via the `PostEditor`, it is saved to a Firebase Storage bucket, and the download URL is saved in the Firestore database.

## 5. State Management & Contexts
- **AuthContext**: Wraps the application to provide the current authentication state and user details globally.
- **SettingsContext**: Fetches and provides global site settings from Firestore to any component that needs them (like the Site Title in the Navbar or About page).

## 6. SEO & Performance
- **SEO Hook (`useSEO.ts`)**: Dynamically updates the document `<title>`, `<meta>` descriptions, and Open Graph tags based on the current page to ensure optimal search engine visibility.
- **Image Optimization**: Utilizes standard responsive image practices and lazy loading.
- **Markdown Rendering**: Uses `react-markdown` to safely render editorial content.

## 7. Deployment & Publishing
The website is configured to be compiled into static HTML/CSS/JS files using `npm run build`. The output is placed in the `dist/` directory, which can be deployed to any static hosting provider (e.g., Google Cloud Run, Firebase Hosting, Vercel, or Netlify).
