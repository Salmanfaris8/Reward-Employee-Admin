import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App";
import "./styles/index.css";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <>
      <App />
      
      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="light" // ✅ white theme
        toastStyle={{
          backgroundColor: "#ffffff",
          color: "#111",
          borderRadius: "10px",
          border: "1px solid #eee"
        }}
      />
    </>
  </React.StrictMode>
);