import React, { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

// Принимаем текущего юзера (user) и функцию для его обновления (onUserUpdate)
function ProfilePage({ user, onUserUpdate }) {
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [message, setMessage] = useState("")

  // Когда компонент загрузится, подставляем имя текущего юзера в форму
  useEffect(() => {
    if (user) {
      setName(user.name)
    }
  }, [user])

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage("")

    const updateData = { name }

    // Добавляем пароль в запрос, только если он был введен
    if (password) {
      updateData.password = password
      updateData.password_confirmation = passwordConfirmation
    }

    axios
      .put("/api/user/profile", updateData)
      .then((res) => {
        // Обновляем данные пользователя в родительском компоненте App.jsx
        onUserUpdate(res.data)
        setMessage("Профиль успешно обновлен!")
        // Очищаем поля пароля
        setPassword("")
        setPasswordConfirmation("")
      })
      .catch((err) => {
        if (err.response && err.response.status === 422) {
          const errors = Object.values(err.response.data.errors).join("\n")
          setMessage(errors)
        } else {
          setMessage("Произошла ошибка при обновлении.")
        }
      })
  }

  if (!user) {
    return <h2>Загрузка...</h2>
  }

  return (
    <div className="pay-page">
      <h1>Личный кабинет</h1>
      <Link to="/" className="back-link">
        Назад в магазин
      </Link>

      <form onSubmit={handleSubmit} className="pay-form">
        <div className="form-group">
          <label>Имя:</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Новый пароль (оставьте пустым, если не хотите менять):</label>
          <input
            type="password"
            placeholder="Введите новый пароль"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Повторите новый пароль:</label>
          <input
            type="password"
            placeholder="Повторите пароль"
            value={passwordConfirmation}
            onChange={(e) => setPasswordConfirmation(e.target.value)}
          />
        </div>

        {message && (
          <p style={{ color: message.includes("успешно") ? "green" : "red" }}>
            {message}
          </p>
        )}

        <div className="order-summary">
          <button type="submit" className="buy-button">
            Сохранить изменения
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProfilePage
