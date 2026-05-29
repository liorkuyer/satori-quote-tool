import React from "react";
import ReactDOM from "react-dom/client";
import QuoteTool from "./SatoriQuoteTool.jsx";
import PasswordGate from "./PasswordGate.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PasswordGate>
      <QuoteTool />
    </PasswordGate>
  </React.StrictMode>
);
