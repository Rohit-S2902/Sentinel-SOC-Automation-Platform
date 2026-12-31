
import { useEffect, useState } from "react";
import { checkBackendHealth } from "./services/api";

function BackendTest() {
  const [status, setStatus] = useState("Checking...");
  
  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setStatus(`${data.status} - ${data.message}`);
      })
      .catch(() => {
        setStatus("Backend connection failed");
      });
  }, []);

  return (
    <div>
      <h2>Backend Connection Test</h2>
      <p>{status}</p>
    </div>
  );
}

export default BackendTest;
