import { useSettings } from '../../contexts/SettingsContext';

export default function Terms() {
  const { settings } = useSettings();
  const siteName = settings?.siteName || 'FutureNest';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-serif font-bold text-charcoal mb-8">Terms and Conditions</h1>
      <div className="prose prose-lg text-gray-600">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        <p>Please read these terms and conditions carefully before using {siteName}.</p>
        
        <h2>1. Acceptance of Terms</h2>
        <p>By accessing or using our website, you agree to be bound by these Terms. If you disagree with any part of the terms, then you may not access the service.</p>
        
        <h2>2. Intellectual Property</h2>
        <p>The service and its original content, features, and functionality are and will remain the exclusive property of {siteName} and its licensors. Our content is protected by copyright, trademark, and other laws.</p>

        <h2>3. Affiliate Disclosure</h2>
        <p>Some of the links on this website are affiliate links. This means if you click on the link and purchase the item, we will receive an affiliate commission at no extra cost to you. We only recommend products or services we believe will add value to our readers.</p>

        <h2>4. User Content</h2>
        <p>Currently, our platform does not allow user comments or account creation. If this changes in the future, you retain all your ownership rights in your content, but you grant us a license to use it.</p>

        <h2>5. Termination</h2>
        <p>We may terminate or suspend access to our service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>

        <h2>6. Changes</h2>
        <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time.</p>
      </div>
    </div>
  );
}
