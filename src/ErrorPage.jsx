import React from "react"
import { Link, useLocation } from "react-router-dom"

function ErrorPage() {
  const location = useLocation()
  // Берем данные из состояния перехода или ставим дефолтные (404)
  const { code, message } = location.state || {
    code: 404,
    message: "Страница не найдена",
  }

  const styles = {
    container: {
      textAlign: "center",
      padding: "100px 20px",
      fontFamily: "sans-serif",
    },
    code: { fontSize: "120px", margin: 0, color: "#dc3545" },
    message: { fontSize: "24px", color: "#666", marginBottom: "30px" },
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.code}>{code}</h1>
      <p style={styles.message}>{message}</p>
      <Link
        to="/"
        className="buy-button"
        style={{ display: "inline-block", textDecoration: "none" }}
      >
        Вернуться на главную
      </Link>
    </div>
  )
}

export default ErrorPage
