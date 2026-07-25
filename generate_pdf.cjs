const PDFDocument = require('pdfkit');
const fs = require('fs');

const doc = new PDFDocument({ margin: 50 });
doc.pipe(fs.createWriteStream('public/FutureNest_Architecture.pdf'));

doc.fontSize(24).text('FutureNest', { align: 'center' });
doc.fontSize(16).text('Website Technical Documentation', { align: 'center' });
doc.moveDown(2);

doc.fontSize(18).text('1. Overview', { underline: true });
doc.fontSize(12).text('FutureNest is a modern, responsive Single Page Application (SPA) built for a lifestyle blog focusing on home decor, smart home, and affiliate marketing. It features a public-facing reader experience and a secure administrative dashboard for content management.');
doc.moveDown(1);

doc.fontSize(18).text('2. Tech Stack & Architecture', { underline: true });
doc.fontSize(12).text('- Frontend Framework: React 19\n- Build Tool: Vite (Lightning fast development)\n- Styling: Tailwind CSS (Utility-first CSS framework)\n- Routing: React Router DOM v7 (Client-side routing)\n- Backend & Database: Google Firebase\n- Language: TypeScript');
doc.moveDown(1);

doc.fontSize(18).text('3. Frontend Architecture', { underline: true });
doc.fontSize(14).text('Layouts & Routing');
doc.fontSize(12).text('The app uses two main layouts: PublicLayout (Navbar, Footer, Reader Content) and AdminLayout (Sidebar, Admin Header). Public pages include Home, Blog, Category, Search, and informational pages (About, Privacy, Terms). Admin pages are protected and include Dashboard, Post Editor (Markdown supported), Settings Manager, and Affiliates Manager.');
doc.moveDown(0.5);
doc.fontSize(14).text('Core Components');
doc.fontSize(12).text('It includes specialized components like NetworkStatus (offline detection) and AdPlacement (reusable slots matching standard IAB ad sizes).');
doc.moveDown(1);

doc.fontSize(18).text('4. Backend Architecture (Firebase)', { underline: true });
doc.fontSize(12).text('The application relies entirely on Firebase Serverless infrastructure:');
doc.moveDown(0.5);
doc.fontSize(14).text('Firebase Authentication');
doc.fontSize(12).text('Secures the /admin routes using Email/Password authentication.');
doc.moveDown(0.5);
doc.fontSize(14).text('Cloud Firestore (NoSQL Database)');
doc.fontSize(12).text('Stores dynamic data. The "posts" collection holds all blog articles (with Markdown content, status, publish dates). The "settings" collection holds global application settings like site name and about texts.');
doc.moveDown(0.5);
doc.fontSize(14).text('Firebase Storage');
doc.fontSize(12).text('Hosts uploaded media such as cover images and in-post images, linking their URLs in Firestore documents.');
doc.moveDown(1);

doc.fontSize(18).text('5. State Management & SEO', { underline: true });
doc.fontSize(12).text('The app uses React Contexts (AuthContext, SettingsContext) to manage global state. A dedicated useSEO hook dynamically updates document titles, meta descriptions, and Open Graph tags for optimal search engine visibility. Content is safely rendered using react-markdown.');
doc.moveDown(1);

doc.fontSize(18).text('6. Deployment', { underline: true });
doc.fontSize(12).text('The website compiles into static HTML/CSS/JS files via Vite. The output can be deployed to static hosting providers like Firebase Hosting, Google Cloud Run, Vercel, or Netlify.');

doc.end();
