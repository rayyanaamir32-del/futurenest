# FutureNest - Website Technical Documentation

## 1. Overview
FutureNest is a modern, responsive Single Page Application (SPA) built for a lifestyle blog focusing on home decor, smart home, and affiliate marketing. It features a public-facing reader experience and a secure administrative dashboard for content management.

## 2. Tech Stack & Architecture
- **Frontend Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM v7
- **Backend & Database**: Google Firebase
- **Language**: TypeScript

## 3. Frontend Architecture
**Layouts & Routing**
The app uses two main layouts: PublicLayout (Navbar, Footer, Reader Content) and AdminLayout (Sidebar, Admin Header). Public pages include Home, Blog, Category, Search, and informational pages (About, Privacy, Terms). Admin pages are protected and include Dashboard, Post Editor (Markdown supported), Settings Manager, and Affiliates Manager.

**Core Components**
It includes specialized components like NetworkStatus (offline detection) and AdPlacement (reusable slots matching standard IAB ad sizes).

## 4. Backend Architecture (Firebase)
The application relies entirely on Firebase Serverless infrastructure:

**Firebase Authentication**
Secures the `/admin` routes using Email/Password authentication.

**Cloud Firestore (NoSQL Database)**
Stores dynamic data. The `posts` collection holds all blog articles (with Markdown content, status, publish dates). The `settings` collection holds global application settings like site name and about texts.

**Firebase Storage**
Hosts uploaded media such as cover images and in-post images, linking their URLs in Firestore documents.

## 5. State Management & SEO
The app uses React Contexts (`AuthContext`, `SettingsContext`) to manage global state. A dedicated `useSEO` hook dynamically updates document titles, meta descriptions, and Open Graph tags for optimal search engine visibility. Content is safely rendered using `react-markdown`.

## 6. Deployment
The website compiles into static HTML/CSS/JS files via Vite. The output can be deployed to static hosting providers like Firebase Hosting, Google Cloud Run, Vercel, or Netlify.
