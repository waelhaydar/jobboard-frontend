const CookiePolicy = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Cookie Policy</h1>

      <p className="mb-4">We use cookies to:</p>
      <ul className="list-disc list-inside mb-4 ml-4">
        <li>Keep you signed in.</li>
        <li>Remember preferences.</li>
        <li>Analyze traffic (anonymous).</li>
      </ul>

      <p className="mb-4">
        You can disable cookies via your browser, but certain features may stop
        working. We do not use third-party advertising cookies.
      </p>
    </div>
  );
};

export default CookiePolicy;