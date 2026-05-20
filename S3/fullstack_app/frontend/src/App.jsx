import { useState, useEffect } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import './index.css'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [user, setUser] = useState(null)
  const [view, setView] = useState('login') // 'login', 'register', 'dashboard', 'edit', 'create'
  const [formData, setFormData] = useState({ username: '', password: '', email: '', is_active: true })
  const [editingId, setEditingId] = useState(null)
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const API_URL = 'http://127.0.0.1:8000/api/auth'

  useEffect(() => {
    if (token) {
      setView('dashboard')
      fetchUsers()
    }
  }, [token])

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/users`)
      const data = await response.json()
      setUsers(data)
    } catch (err) {
      console.error("Error al obtener usuarios:", err)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const loadToast = toast.loading('Validando tus datos...')
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: formData.username, password: formData.password })
      })

      const data = await response.json()

      if (response.ok) {
        setToken(data.access_token)
        setUser({ username: data.username, email: data.email })
        localStorage.setItem('token', data.access_token)
        setView('dashboard')
        toast.success(`¡Hola de nuevo, ${data.username}! 👋`, { id: loadToast })
      } else {
        const msg = data.detail || 'Credenciales incorrectas'
        setError(msg)
        toast.error(msg, { id: loadToast })
      }
    } catch (err) {
      setError('Sin conexión con el servidor')
      toast.error('Error de red', { id: loadToast })
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    
    const esEdicion = view === 'edit'
    const esRegistro = view === 'register'
    const endpoint = esEdicion ? `/users/${editingId}` : '/register'
    const metodo = esEdicion ? 'PUT' : 'POST'
    
    const loadToast = toast.loading(esEdicion ? 'Guardando cambios...' : 'Creando cuenta...')

    try {
      const response = await fetch(`${API_URL}${endpoint}`, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            username: formData.username,
            email: formData.email,
            password: formData.password
        })
      })

      const data = await response.json()

      if (response.ok) {
        toast.success(esEdicion ? 'Usuario actualizado ✨' : 'Usuario creado correctamente ✅', { id: loadToast })
        if (esRegistro) {
            setView('login')
        } else {
            setView('dashboard')
            fetchUsers()
        }
        setFormData({ username: '', password: '', email: '', is_active: true })
        setEditingId(null)
      } else {
        let mensaje = 'No se pudo completar la acción'
        if (Array.isArray(data.detail)) {
            mensaje = data.detail[0].msg
        } else if (typeof data.detail === 'string') {
            mensaje = data.detail
        }
        setError(mensaje)
        toast.error(mensaje, { id: loadToast })
      }
    } catch (err) {
      setError('Error al conectar con la API')
      toast.error('Fallo de conexión', { id: loadToast })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('¿Seguro que deseas eliminar este usuario?')) return
    
    const loadToast = toast.loading('Borrando registro...')
    try {
      const response = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' })
      if (response.ok) {
        setUsers(users.filter(u => u.id !== id))
        toast.success('Usuario eliminado permanentemente', { id: loadToast })
      } else {
        toast.error('Error al intentar borrar', { id: loadToast })
      }
    } catch (err) {
      toast.error('Error de comunicación', { id: loadToast })
    }
  }

  const handleToggleActive = async (id) => {
    try {
      const response = await fetch(`${API_URL}/users/${id}/toggle-active`, { method: 'PATCH' })
      if (response.ok) {
        const data = await response.json()
        setFormData(prev => ({ ...prev, is_active: data.is_active }))
        fetchUsers()
        toast.success(data.is_active ? 'Cuenta activada ✅' : 'Cuenta deshabilitada 🔒')
      }
    } catch (err) {
      toast.error('Error de servidor')
    }
  }

  const startEdit = (u) => {
    setEditingId(u.id)
    setFormData({ username: u.username, email: u.email, password: '', is_active: u.is_active })
    setView('edit')
    setError('')
  }

  const handleLogout = () => {
    setToken('')
    setUser(null)
    localStorage.removeItem('token')
    setView('login')
    toast('Sesión cerrada correctamente', { icon: '🔒' })
  }

  const toastOptions = {
    duration: 4000,
    style: {
      background: '#1e293b',
      color: '#fff',
      padding: '16px 24px',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      fontSize: '15px',
      fontWeight: '500',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
      maxWidth: '500px',
    },
    success: { iconTheme: { primary: '#4ade80', secondary: '#1e293b' } },
    error: { iconTheme: { primary: '#f87171', secondary: '#1e293b' } }
  }

  return (
    <>
      <Toaster position="top-center" toastOptions={toastOptions} containerStyle={{ top: 40 }} />
      
      {view === 'dashboard' ? (
        <div className="card" style={{ maxWidth: '900px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1>Panel de Control</h1>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => { setView('create'); setFormData({username:'', email:'', password:'', is_active: true}); setError('') }} style={{ width: 'auto', background: 'var(--primary)', padding: '0.5rem 1rem' }}>
                + Nuevo Usuario
              </button>
              <button onClick={handleLogout} style={{ width: 'auto', background: '#ef4444', padding: '0.5rem 1rem' }}>
                Salir
              </button>
            </div>
          </div>
          <p className="subtitle">Gestión de accesos y perfiles de usuario</p>
          
          <div style={{ textAlign: 'left', marginTop: '2rem', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '1rem' }}>Usuario</th>
                  <th style={{ padding: '1rem' }}>Correo</th>
                  <th style={{ padding: '1rem' }}>Estado</th>
                  <th style={{ padding: '1rem' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 ? (
                  <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No hay datos disponibles</td></tr>
                ) : users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '1rem' }}>{u.username}</td>
                    <td style={{ padding: '1rem' }}>{u.email}</td>
                    <td style={{ padding: '1rem' }}>
                        <span className={`alert ${u.is_active ? 'alert-success' : 'alert-error'}`} style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}>
                          {u.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                    </td>
                    <td style={{ padding: '1rem', display: 'flex', gap: '0.5rem' }}>
                      <button onClick={() => startEdit(u)} style={{ background: '#3b82f6', padding: '0.4rem', fontSize: '0.8rem' }}>
                        Editar
                      </button>
                      <button onClick={() => handleDelete(u.id)} style={{ background: '#ef4444', padding: '0.4rem', fontSize: '0.8rem' }}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card">
          <h1>
            {view === 'login' ? 'Acceso' : view === 'register' ? 'Registro' : view === 'create' ? 'Nuevo Usuario' : 'Editar Perfil'}
          </h1>
          <p className="subtitle">
            {view === 'login' ? 'Entra para gestionar el sistema' : 'Completa los campos requeridos'}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={view === 'login' ? handleLogin : handleAction}>
            <div className="form-group">
              <label>Nombre de Usuario</label>
              <input 
                type="text" 
                placeholder="Escribe el usuario" 
                required
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>

            {(view !== 'login') && (
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email" 
                  placeholder="ejemplo@correo.com" 
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            )}

            <div className="form-group">
              <label>{view === 'edit' ? 'Contraseña (déjala vacía si no quieres cambiarla)' : 'Contraseña'}</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                required={view !== 'edit'}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>

            {view === 'edit' && (
                <div className="form-group" style={{ marginBottom: '2rem' }}>
                    <label>Estado de la cuenta</label>
                    <button 
                        type="button"
                        onClick={() => handleToggleActive(editingId)}
                        className={`alert ${formData.is_active ? 'alert-success' : 'alert-error'}`}
                        style={{ width: '100%', cursor: 'pointer', border: '1px solid var(--border)', fontWeight: 'bold' }}
                    >
                        {formData.is_active ? 'USUARIO ACTIVO (Click para deshabilitar)' : 'USUARIO INACTIVO (Click para activar)'}
                    </button>
                </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? 'Cargando...' : view === 'login' ? 'Iniciar Sesión' : view === 'register' ? 'Registrarme' : 'Guardar Usuario'}
            </button>

            {(view === 'edit' || view === 'create') && (
              <button type="button" onClick={() => setView('dashboard')} style={{ background: 'transparent', border: '1px solid var(--border)', marginTop: '0.5rem' }}>
                Regresar al Listado
              </button>
            )}
          </form>

          {(view === 'login' || view === 'register') && (
            <p className="footer-text">
              {view === 'login' ? '¿No tienes cuenta?' : '¿Ya tienes una?'}
              <a href="#" className="link" onClick={(e) => {
                e.preventDefault()
                setView(view === 'login' ? 'register' : 'login')
                setError('')
              }}>
                {view === 'login' ? 'Crea una aquí' : 'Ingresa ahora'}
              </a>
            </p>
          )}
        </div>
      )}
    </>
  )
}

export default App
