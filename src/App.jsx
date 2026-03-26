import { useState, useEffect } from "react"
import { Routes, Route, Link, useNavigate } from "react-router-dom"
import axios from "axios"
import PayPage from "./payPage"
import ProductPage from "./productPage"
import ProfilePage from "./ProfilePage"
import AdminPage from "./AdminPage"
import ErrorPage from "./ErrorPage"
import "./App.css"
import AddGuitarPage from "./AddGuitarPage"

axios.defaults.baseURL = "http://localhost:8000"
axios.defaults.withCredentials = true
axios.defaults.withXSRFToken = true
axios.defaults.headers.common["Accept"] = "application/json"

function App() {
  const navigate = useNavigate()

  const [guitars, setGuitars] = useState([])
  const [cart, setCart] = useState([])
  const [totalPrice, setTotalPrice] = useState(0)
  const [user, setUser] = useState(null)

  // Состояния для формы входа (тестовые данные из DatabaseSeeder)
  const [email, setEmail] = useState("test@example.com")
  const [password, setPassword] = useState("password")

  const [regName, setRegName] = useState("")
  const [regEmail, setRegEmail] = useState("")
  const [regPassword, setRegPassword] = useState("")
  const [regPasswordConfirmation, setRegPasswordConfirmation] = useState("")

  // 1. Загружаем каталог гитар при старте
  useEffect(() => {
    axios
      .get("/api/guitars")
      .then((res) => setGuitars(res.data))
      .catch((err) => console.error("Ошибка загрузки каталога", err))
  }, [])

  // Загрузка корзины с бэкенда
  function fetchCart() {
    axios.get("/api/cart").then((res) => {
      setCart(res.data.items || [])
      setTotalPrice(res.data.total_price || 0) // Бэкенд сам всё посчитал!
    })
  }

  // 2. Проверяем, залогинен ли юзер
  useEffect(() => {
    axios
      .get("/api/user")
      .then((res) => {
        setUser(res.data)
        fetchCart() // Если залогинен - грузим корзину
      })
      .catch(() => console.log("Гость"))
  }, [])

  function updateUser(newUserData) {
    setUser(newUserData)
  }

  // Логин
  function login(e) {
    e.preventDefault()
    // Sanctum требует сначала получить CSRF куку
    axios.get("/sanctum/csrf-cookie").then(() => {
      axios
        .post("/login", { email, password })
        .then(() => {
          axios.get("/api/user").then((res) => {
            setUser(res.data)
            fetchCart()
          })
        })
        .catch((err) => alert("Ошибка входа"))
    })
  }

  function handleRegister(e) {
    e.preventDefault()
    const regData = {
      name: regName,
      email: regEmail,
      password: regPassword,
      password_confirmation: regPasswordConfirmation,
    }

    axios.get("/sanctum/csrf-cookie").then(() => {
      axios
        .post("/register", regData)
        .then(() => {
          // После успешной регистрации Laravel сразу логинит юзера
          axios.get("/api/user").then((res) => {
            setUser(res.data)
            fetchCart() // Загружаем (пустую) корзину
          })
        })
        .catch((err) => {
          // Если есть ошибки валидации, покажем их
          if (err.response && err.response.status === 422) {
            const errors = Object.values(err.response.data.errors).join("\n")
            alert(errors)
          } else {
            console.error("ОШИБКА РЕГИСТРАЦИИ:", err.response)
            alert("Ошибка регистрации. Проверьте консоль (F12).")
          }
        })
    })
  }

  // Выход
  function logout() {
    axios.post("/logout").then(() => {
      setUser(null)
      setCart([])
      setTotalPrice(0)
    })
  }

  function deleteGuitar(id) {
    if (
      !window.confirm("Вы уверены, что хотите удалить эту гитару из каталога?")
    )
      return

    axios
      .delete("/api/guitars/" + id)
      .then(() => {
        // Убираем удаленную гитару из списка на экране
        setGuitars(guitars.filter((g) => g.id !== id))
      })
      .catch((err) => {
        if (err.response && err.response.status === 403) {
          alert("Ошибка: У вас нет прав администратора!")
        } else {
          alert("Ошибка удаления")
        }
      })
  }

  // Добавление в корзину (Бэкенд)
  function addToCart(guitar) {
    if (!user) return alert("Пожалуйста, сначала войдите в систему!")
    axios.post("/api/cart", { guitar_id: guitar.id }).then(() => {
      fetchCart() // Перезапрашиваем корзину, чтобы обновить количество и сумму
    })
  }

  // Удаление из корзины (Бэкенд)
  function removeFromCart(cartItemId) {
    axios.delete("/api/cart/" + cartItemId).then(() => {
      fetchCart()
    })
  }

  useEffect(() => {
    // Настройка перехватчика ответов Axios
    const interceptor = axios.interceptors.response.use(
      (response) => response, // Если всё ок, просто возвращаем ответ
      (error) => {
        if (error.response) {
          const status = error.response.status

          // Если это 403 (Нет прав) или 404 (Не найдено)
          if (status === 403 || status === 404) {
            navigate("/error", {
              state: {
                code: status,
                message:
                  status === 403 ? "Доступ запрещен!" : "Ресурс не найден",
              },
            })
          }
        }
        return Promise.reject(error)
      },
    )

    return () => axios.interceptors.response.eject(interceptor) // Чистим при удалении компонента
  }, [navigate])

  let cartContent
  if (cart.length === 0) {
    cartContent = <p style={{ color: "#999" }}>Пусто...</p>
  } else {
    cartContent = (
      <>
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            {/* item.guitar подтягивается благодаря with('guitar') в контроллере */}
            <span>
              {item.guitar.name}{" "}
              {item.quantity > 1 ? `(x${item.quantity})` : ""}
            </span>
            <button
              className="remove-btn"
              onClick={() => removeFromCart(item.id)}
            >
              ×
            </button>
          </div>
        ))}
        <div
          style={{
            borderTop: "2px solid #333",
            marginTop: "20px",
            paddingTop: "15px",
          }}
        >
          <h3 style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Итого:</span>
            <span>{totalPrice.toLocaleString()} ₽</span>
          </h3>
          <Link
            to="/pay"
            className="buy-button"
            style={{
              display: "block",
              textAlign: "center",
              textDecoration: "none",
              marginTop: "20px",
              background: "#28a745",
            }}
          >
            Перейти к оплате
          </Link>
        </div>
      </>
    )
  }

  return (
    <div className="shop-container">
      <div style={{ flex: 1 }}>
        <div
          style={{
            padding: "20px 40px",
            background: "#f8f9fa",
            borderBottom: "1px solid #dee2e6",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <Link to="/" className="home-button">
              <h2>Магазин гитар</h2>
            </Link>
            {user && (
              <div>
                {user &&
                  (user.role.name === "admin" ||
                    user.role.name === "editor") && (
                    <Link
                      to="/add-product"
                      style={{ marginRight: "15px", color: "blue" }}
                    >
                      + Добавить товар
                    </Link>
                  )}
                {user.role && user.role.name === "admin" && (
                  <Link to="/admin" style={{ marginRight: "15px" }}>
                    Админка
                  </Link>
                )}
                <Link to="/profile" style={{ marginRight: "15px" }}>
                  Привет, <b>{user.name}</b>!
                </Link>
                <Link to="/">
                  <button
                    onClick={logout}
                    className="buy-button"
                    style={{
                      padding: "8px 15px",
                      marginTop: 0,
                      background: "#dc3545",
                    }}
                  >
                    Выйти
                  </button>
                </Link>
              </div>
            )}
          </div>

          {!user && (
            <div
              style={{
                display: "flex",
                gap: "50px",
                borderTop: "1px dashed #ccc",
                paddingTop: "20px",
              }}
            >
              {/* Форма входа */}
              <form
                onSubmit={login}
                style={{
                  display: "flex",
                  gap: "10px",
                  flexDirection: "column",
                }}
              >
                <h4>Вход</h4>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  required
                />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Пароль"
                  required
                />
                <button
                  type="submit"
                  className="buy-button"
                  style={{ padding: "8px 15px", marginTop: 0 }}
                >
                  Войти
                </button>
              </form>

              {/* Форма регистрации */}
              <form
                onSubmit={handleRegister}
                style={{
                  display: "flex",
                  gap: "10px",
                  flexDirection: "column",
                }}
              >
                <h4>Регистрация</h4>
                <input
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Имя"
                  required
                />
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Email"
                  required
                />
                <input
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Пароль"
                  required
                />
                <input
                  type="password"
                  value={regPasswordConfirmation}
                  onChange={(e) => setRegPasswordConfirmation(e.target.value)}
                  placeholder="Повторите пароль"
                  required
                />
                <button
                  type="submit"
                  className="buy-button"
                  style={{ padding: "8px 15px", marginTop: 0 }}
                >
                  Зарегистрироваться
                </button>
              </form>
            </div>
          )}
        </div>

        <Routes>
          <Route
            path="/"
            element={
              <div className="catalog-grid">
                {guitars.map((g) => (
                  <div key={g.id} className="guitar-card">
                    <Link to={"/product/" + g.id}>
                      <img
                        src={`http://localhost:8000${g.image}`}
                        alt={g.name}
                        style={{
                          width: "100%",
                          height: "160px",
                          objectFit: "contain",
                        }}
                      />
                    </Link>
                    <h3 style={{ margin: "15px 0 5px" }}>{g.name}</h3>
                    <p>{g.price.toLocaleString()} ₽</p>

                    <div style={{ display: "flex", gap: "10px" }}>
                      <button
                        className="buy-button"
                        style={{ flex: 1 }}
                        onClick={() => addToCart(g)}
                      >
                        В корзину
                      </button>

                      {/* ПОКАЗЫВАЕМ ЭТУ КНОПКУ ТОЛЬКО ЕСЛИ ЮЗЕР — АДМИН */}
                      {user &&
                        user.role &&
                        (user.role.name === "admin" ||
                          user.role.name === "editor") && (
                          <button
                            className="buy-button"
                            style={{
                              background: "#DE5C69",
                              padding: "12px",
                              flex: "0 0 50px",
                            }}
                            onClick={() => deleteGuitar(g.id)}
                            title="Удалить гитару"
                          >
                            🗑️
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            }
          />
          <Route
            path="/product/:id"
            element={<ProductPage guitars={guitars} addToCart={addToCart} />}
          />
          <Route
            path="/pay"
            element={<PayPage cart={cart} refreshCart={fetchCart} />}
          />
          <Route
            path="/profile"
            element={<ProfilePage user={user} onUserUpdate={updateUser} />}
          />
          <Route path="/admin" element={<AdminPage user={user} />} />
          <Route path="/add-product" element={<AddGuitarPage user={user} />} />
          <Route path="/error" element={<ErrorPage />} />
          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </div>

      <div className="cart-sidebar">
        <h2 style={{ marginTop: 0 }}>Корзина</h2>
        <p>Товаров: {cart.length}</p>
        {cartContent}
      </div>
    </div>
  )
}

export default App
