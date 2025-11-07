const RefundPaymentPolicy = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Refund & Payment Policy</h1>
      <p className="text-gray-600 mb-6">Processor: Wish Money</p>

      <h2 className="text-2xl font-semibold mb-3">1. Payments</h2>
      <p className="mb-4">
        All employer transactions are processed via Wish Money through a secure
        API. You agree to pay any applicable job-posting or premium fees before
        listings go live.
      </p>

      <h2 className="text-2xl font-semibold mb-3">2. Refund Eligibility</h2>
      <p className="mb-4">Refunds are available only if:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>
          A job post fails to publish due to a technical issue on PhoenixHired’s
          side.
        </li>
        <li>Duplicate payments occur by error.</li>
      </ul>
      <p className="mb-4">Refunds are not available for:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Completed job postings or active listings.</li>
        <li>User error or incorrect information submission.</li>
      </ul>

      <h2 className="text-2xl font-semibold mb-3">3. Refund Process</h2>
      <p className="mb-4">
        Send a request to{" "}
        <a href="mailto:contact@phoenixhired.com" className="text-blue-500 underline">
          contact@phoenixhired.com
        </a>{" "}
        with:
      </p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Transaction ID</li>
        <li>Email used for payment</li>
        <li>Description of issue</li>
      </ul>
      <p className="mb-4">
        Approved refunds are processed through Wish Money within 7–10 business
        days.
      </p>
    </div>
  );
};

export default RefundPaymentPolicy;