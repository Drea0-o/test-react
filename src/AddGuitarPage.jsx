import React, { useState } from "react"
import { Link, useNavigate, Navigate } from "react-router-dom"
import axios from "axios"

function AddGuitarPage({ user }) {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    frets: "",
    body: "",
  })
  const [imageFile, setImageFile] = useState(null)
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()

    // ВАЖНО: Для отправки файлов используем FormData, а не обычный JSON
    const data = new FormData()
    data.append("name", formData.name)
    data.append("price", formData.price)
    data.append("description", formData.description)
    data.append("frets", formData.frets)
    data.append("body", formData.body)

    axios
      .post("/api/guitars", data, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then(() => {
        alert("Гитара добавлена!")
        navigate("/") // Уходим на главную
      })
      .catch((err) =>
        alert(
          "Ошибка при загрузке. Проверьте размер файла (до 2мб) и тип (jpg/png).",
        ),
      )
  }

  if (
    !user ||
    !user.role ||
    (user.role.name !== "admin" && user.role.name !== "editor")
  ) {
    return (
      <Navigate
        to="/error"
        state={{
          code: 403,
          message:
            "Доступ запрещен! Только администраторы и редакторы могут добавлять товары.",
        }}
        replace
      />
    )
  }

  return (
    <div className="pay-page">
      <h1>Добавить новую гитару</h1>
      <Link to="/" className="back-link">
        Отмена
      </Link>

      <form onSubmit={handleSubmit} className="pay-form">
        <div className="form-group">
          <label>Название:</label>
          <input
            type="text"
            required
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Цена (₽):</label>
          <input
            type="number"
            required
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label>Описание:</label>
          <textarea
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </div>

        <button type="submit" className="buy-button">
          Опубликовать
        </button>
      </form>
    </div>
  )
}

export default AddGuitarPage
