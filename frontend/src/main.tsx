import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import AdminApp from "./admin/AdminApp"
import { ContentProvider } from "./context/ContentContext"
import { NotificationProvider } from "./context/NotificationContext"
import "./index.css"

const isAdmin = window.location.pathname.startsWith("/admin")

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <NotificationProvider>
      <ContentProvider mode={isAdmin ? "admin" : "public"}>
        {isAdmin ? <AdminApp /> : <App />}
      </ContentProvider>
    </NotificationProvider>
  </React.StrictMode>,
)
