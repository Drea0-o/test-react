import React, { useState, useEffect } from "react"
import { Link, Navigate } from "react-router-dom"
import axios from "axios"

function AdminPage({ user }) {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])

  // Загружаем данные при открытии страницы
  useEffect(() => {
    // Запрос на получение списка всех пользователей
    axios
      .get("/api/admin/users")
      .then((res) => setUsers(res.data))
      .catch((err) => console.error("Не удалось загрузить пользователей", err))

    // Запрос на получение всех возможных ролей
    axios
      .get("/api/roles")
      .then((res) => setRoles(res.data))
      .catch((err) => console.error("Не удалось загрузить роли", err))
  }, [])

  // Функция смены роли
  const handleRoleChange = (userId, newRoleId) => {
    axios
      .put(`/api/admin/users/${userId}/role`, { role_id: newRoleId })
      .then((res) => {
        // Обновляем список пользователей, чтобы сразу увидеть изменения
        setUsers(users.map((u) => (u.id === userId ? res.data : u)))
      })
      .catch((err) => alert("Ошибка при смене роли!"))
  }

  // ЗАЩИТА: Если текущий пользователь не админ, перекидываем его на главную
  if (!user || !user.role || user.role.name !== "admin") {
    return (
      <Navigate
        to="/error"
        state={{
          code: 403,
          message: "Доступ запрещен! У вас нет прав администратора.",
        }}
        replace
      />
    )
  }

  return (
    <div className="pay-page">
      <h1>Админ-панель: Управление пользователями</h1>
      <Link to="/" className="back-link">
        Назад в магазин
      </Link>

      <table
        style={{ width: "100%", marginTop: "20px", borderCollapse: "collapse" }}
      >
        <thead>
          <tr style={{ borderBottom: "2px solid black" }}>
            <th style={{ padding: "10px", textAlign: "left" }}>ID</th>
            <th style={{ padding: "10px", textAlign: "left" }}>Имя</th>
            <th style={{ padding: "10px", textAlign: "left" }}>Email</th>
            <th style={{ padding: "10px", textAlign: "left" }}>Роль</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "10px" }}>{u.id}</td>
              <td style={{ padding: "10px" }}>{u.name}</td>
              <td style={{ padding: "10px" }}>{u.email}</td>
              <td style={{ padding: "10px" }}>
                <select
                  value={u.role.id}
                  onChange={(e) => handleRoleChange(u.id, e.target.value)}
                  // Не даем админу снять роль с самого себя
                  disabled={u.id === user.id}
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AdminPage
