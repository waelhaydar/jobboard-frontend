const PrivacyPolicy = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
      <p className="text-gray-600 mb-6">Last updated: November 2025</p>

      <p className="mb-4">
        PhoenixHired (“we,” “our,” or “us”) operates the website{" "}
        <a href="https://phoenixhired.com" className="text-blue-500 underline">
          https://phoenixhired.com
        </a>{" "}
        (“Platform”). We respect your privacy and are committed to protecting
        your personal information.
      </p>

      <h2 className="text-2xl font-semibold mb-3">1. Information We Collect</h2>
      <p className="mb-4">We collect:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>
          Personal information when you register as a Candidate or Employer
          (name, email, phone, company details).
        </li>
        <li>
          Job posting and application data (résumés, job titles, descriptions,
          and metadata).
        </li>
        <li>
          Payment and billing details (via Wish Money secure gateway).
        </li>
        <li>
          Technical data such as IP address, browser type, and usage analytics
          (for performance & security).
        </li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">2. How We Use Your Information</h2>
      <p className="mb-4">We use your data to:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Provide and improve our services.</li>
        <li>Match candidates with job opportunities.</li>
        <li>Process payments for job postings or premium listings.</li>
        <li>Communicate account or application updates.</li>
        <li>Ensure compliance with our Terms of Service.</li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">3. Data Retention</h2>
      <p className="mb-4">
        Your data is kept as long as your account is active. You can request
        deletion at any time by contacting{" "}
        <a href="mailto:contact@phoenixhired.com" className="text-blue-500 underline">
          contact@phoenixhired.com
        </a>
        .
      </p>

      <h2 className="text-2xl font-semibold mb-3">4. Data Security</h2>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>All data is stored securely and transmitted over HTTPS.</li>
        <li>
          Payments are processed externally by Wish Money, and we do not store
          credit card information.
        </li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">5. Sharing Information</h2>
      <p className="mb-4">We share information only:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Between employers and candidates as part of the hiring process.</li>
        <li>
          With trusted service providers for hosting, analytics, and payments.
        </li>
      </ul>
      <p className="mb-4">We never sell your personal data.</p>

      <h2 className="text-2xl font-semibold mb-3">6. Your Rights</h2>
      <p className="mb-4">You may request:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>A copy of your stored data.</li>
        <li>Correction or deletion of personal data.</li>
        <li>Account removal.</li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">7. Cookies</h2>
      <p className="mb-4">
        PhoenixHired uses cookies for authentication, analytics, and improving
        user experience. See our{" "}
        <a href="/cookie-policy" className="text-blue-500 underline">
          Cookie Policy
        </a>{" "}
        for details.
      </p>

      <h2 className="text-2xl font-semibold mb-3">8. Contact</h2>
      <p className="mb-4">
        For privacy inquiries:{" "}
        <a href="mailto:contact@phoenixhired.com" className="text-blue-500 underline">
          contact@phoenixhired.com
        </a>
      </p>
    </div>
  );
};

export default PrivacyPolicy;