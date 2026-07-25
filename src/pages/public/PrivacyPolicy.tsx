import { useSettings } from '../../contexts/SettingsContext';

export default function PrivacyPolicy() {
  const { settings } = useSettings();
  const siteName = settings?.siteName || 'FutureNest';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-serif font-bold text-charcoal mb-8">Privacy Policy</h1>
      <div className="prose prose-lg text-gray-600">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        <p>Welcome to {siteName}. We respect your privacy and are committed to protecting your personal data.</p>
        
        <h2>1. Information We Collect</h2>
        <p>As a content reading platform, we do not require users to create accounts. We may collect non-personally identifiable information such as browser type, operating system, and anonymous usage data to improve our services.</p>
        
        <h2>2. Cookies</h2>
        <p>We use essential cookies to ensure the basic functionality of the website and to enhance your browsing experience. You can choose to disable cookies through your individual browser options.</p>

        <h2>3. Third-Party Links</h2>
        <p>Our website may contain links to third-party websites or services (such as affiliate links). We are not responsible for the privacy practices or the content of these third-party sites.</p>

        <h2>4. Changes to This Policy</h2>
        <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.</p>

        <h2>5. Contact Us</h2>
        <p>If you have any questions about this Privacy Policy, please contact us.</p>
      </div>
    </div>
  );
}
