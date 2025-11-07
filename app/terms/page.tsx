const TermsAndConditions = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Terms & Conditions</h1>
      <p className="text-gray-600 mb-6">Effective Date: November 2025</p>

      <p className="mb-4">
        These Terms govern your use of PhoenixHired.com. By creating an account
        or browsing our platform, you agree to these Terms.
      </p>

      <h2 className="text-2xl font-semibold mb-3">1. Accounts</h2>
      <p className="mb-4">You must:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Provide accurate information.</li>
        <li>Keep your credentials secure.</li>
        <li>Not misuse or impersonate others.</li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">2. Employers</h2>
      <p className="mb-4">
        Employers may post job listings subject to moderation. You agree not to
        post illegal, discriminatory, or misleading jobs. PhoenixHired may edit
        or remove any listing that violates these rules.
      </p>

      <h2 className="text-2xl font-semibold mb-3">3. Candidates</h2>
      <p className="mb-4">
        Candidates may upload résumés and apply to jobs. You consent to share
        your résumé and contact info with employers.
      </p>

      <h2 className="text-2xl font-semibold mb-3">4. Payments</h2>
      <p className="mb-4">
        Employers may be charged posting fees via Wish Money. All payments are
        processed securely; we do not store payment card details.
      </p>

      <h2 className="text-2xl font-semibold mb-3">5. Refunds</h2>
      <p className="mb-4">
        Refunds follow our{" "}
        <a href="/refund-policy" className="text-blue-500 underline">
          Refund & Payment Policy
        </a>
        .
      </p>

      <h2 className="text-2xl font-semibold mb-3">6. Intellectual Property</h2>
      <p className="mb-4">
        All website content, design, and trademarks belong to PhoenixHired. Job
        posts and resumes remain property of their owners but grant PhoenixHired
        limited license to display them.
      </p>

      <h2 className="text-2xl font-semibold mb-3">7. Limitation of Liability</h2>
      <p className="mb-4">
        PhoenixHired is not responsible for hiring outcomes, employer
        authenticity, or damages from use of the site.
      </p>

      <h2 className="text-2xl font-semibold mb-3">8. Termination</h2>
      <p className="mb-4">
        We may suspend or delete accounts that violate these Terms.
      </p>

      <h2 className="text-2xl font-semibold mb-3">9. Contact</h2>
      <p className="mb-4">
        For legal inquiries:{" "}
        <a href="mailto:contact@phoenixhired.com" className="text-blue-500 underline">
          contact@phoenixhired.com
        </a>
      </p>
    </div>
  );
};

export default TermsAndConditions;