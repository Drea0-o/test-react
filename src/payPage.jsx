import React, { useState } from "react"
import { Link } from "react-router-dom"
import axios from "axios"

function PayPage({ cart, refreshCart }) {
  const [formData, setFormData] = useState({
    address: "",
    payment: "cash",
  })
  const [isOrdered, setIsOrdered] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (cart.length === 0) return alert("Корзина пуста!")

    // Отправляем данные заказа на бэкенд
    axios
      .post("/api/checkout", formData)
      .then((res) => {
        setIsOrdered(true)
        refreshCart() // Перезапрашиваем корзину, чтобы она обнулилась в интерфейсе
      })
      .catch((err) => {
        alert("Ошибка оформления заказа!")
        console.error(err)
      })
  }

  if (isOrdered) {
    return (
      <div className="pay-page" style={{ textAlign: "center" }}>
        <h1>Заказ принят.</h1>
        <p>
          Мы свяжемся с вами для уточнения доставки по адресу:{" "}
          <b>{formData.address}</b>
        </p>
        <Link
          to="/"
          className="buy-button"
          style={{ display: "inline-block", textDecoration: "none" }}
        >
          Вернуться в магазин
        </Link>
      </div>
    )
  }

  return (
    <div className="pay-page">
      <h1>Оформление заказа</h1>
      <form onSubmit={handleSubmit} className="pay-form">
        <div className="form-group">
          <label>Адрес доставки:</label>
          <input
            type="text"
            required
            placeholder="Город, улица, дом..."
            value={formData.address}
            onChange={(e) =>
              setFormData({ ...formData, address: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label>Способ оплаты:</label>
          <select
            value={formData.payment}
            onChange={(e) =>
              setFormData({ ...formData, payment: e.target.value })
            }
          >
            <option value="cash">Наличными при получении</option>
            <option value="card">Картой при получении</option>
            <option value="online">Онлайн оплата</option>
          </select>
        </div>
        <div className="order-summary">
          <p>Позиций в заказе: {cart.length}</p>
          <button type="submit" className="buy-button">
            Подтвердить заказ
          </button>
        </div>
      </form>
    </div>
  )
}

export default PayPage
