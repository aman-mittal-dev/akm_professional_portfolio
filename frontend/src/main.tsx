import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import AdminApp from "./admin/AdminApp"
import { ContentProvider } from "./context/ContentContext"
import "./index.css"

const isAdmin = window.location.pathname.startsWith("/admin")

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ContentProvider>{isAdmin ? <AdminApp /> : <App />}</ContentProvider>
  </React.StrictMode>,
)
