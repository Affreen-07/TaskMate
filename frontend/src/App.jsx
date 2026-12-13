
import { useState, useEffect } from 'react';
import './App.css';
import Auth from './components/Auth';
import ResetPassword from './components/ResetPassword';

const API_URL = 'https://taskmate-s3cr.onrender.com/api/tasks';

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  });

  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // CHECK RESET PASSWORD URL
  const isResetPasswordPage =
    window.location.pathname.startsWith('/reset-password/');

  // LOGIN
  const handleLogin = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));

    setToken(data.token);
    setUser(data.user);
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setToken(null);
    setUser(null);
    setTasks([]);
    setTask('');
    setError('');
    setLoading(false);
  };

  // AUTHORIZATION HEADERS
  const getHeaders = (json = false) => ({
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`
  });

  // FETCH TASKS
  useEffect(() => {
    if (!token || isResetPasswordPage) {
      setTasks([]);
      setLoading(false);
      return;
    }

    const loadTasks = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.status === 401) {
          handleLogout();
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch tasks');
        }

        setTasks(data);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, [token]);

  // ADD TASK
  const addTask = async (e) => {
    e.preventDefault();

    if (!task.trim()) return;

    try {
      setError('');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: getHeaders(true),
        body: JSON.stringify({ title: task })
      });

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add task');
      }

      setTasks((prev) => [data, ...prev]);
      setTask('');

    } catch (err) {
      setError(err.message);
    }
  };

  // COMPLETE / UNCOMPLETE TASK
  const toggleTask = async (id, completed) => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: getHeaders(true),
        body: JSON.stringify({
          completed: !completed
        })
      });

      const updatedTask = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(updatedTask.message || 'Update failed');
      }

      setTasks((prev) =>
        prev.map((item) =>
          item._id === id ? updatedTask : item
        )
      );

    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE TASK
  const deleteTask = async (id) => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      });

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      setTasks((prev) =>
        prev.filter((item) => item._id !== id)
      );

    } catch (err) {
      setError(err.message);
    }
  };

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  // SHOW RESET PASSWORD PAGE
  if (isResetPasswordPage) {
    return (
      <div className="app">

        <div className="floating-spooks" aria-hidden="true">
          <span className="spook ghost-one">👻</span>
          <span className="spook ghost-two">👻</span>
          <span className="spook bat-one">🦇</span>
        </div>

        <ResetPassword />

      </div>
    );
  }

  // SHOW LOGIN / REGISTER SCREEN
  if (!token) {
    return (
      <div className="app">

        <div className="floating-spooks" aria-hidden="true">
          <span className="spook ghost-one">👻</span>
          <span className="spook ghost-two">👻</span>
          <span className="spook ghost-three">👻</span>
          <span className="spook bat-one">🦇</span>
          <span className="spook bat-two">🦇</span>
          <span className="spook spider spider-one">🕷️</span>
          <span className="spook spider spider-two">🕷️</span>
        </div>

        <Auth onLogin={handleLogin} />

      </div>
    );
  }

  // TASKMATE DASHBOARD
  return (
    <div className="app">

      <div className="floating-spooks" aria-hidden="true">
        <span className="spook ghost-one">👻</span>
        <span className="spook ghost-two">👻</span>
        <span className="spook ghost-three">👻</span>
        <span className="spook bat-one">🦇</span>
        <span className="spook bat-two">🦇</span>
        <span className="spook spider spider-one">🕷️</span>
        <span className="spook spider spider-two">🕷️</span>
      </div>

      <header className="header">

        <div className="pumpkin-decoration">
          🎃 🦇 🎃
        </div>

        <h1>TaskMate</h1>

        <p>Your little spooky space to stay productive ✨</p>

        <p>Welcome, {user?.name || 'User'}! 👋</p>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>

        <div className="pumpkin-decoration bottom-pumpkins">
          🕯️ 🎃 🕯️
        </div>

      </header>

      <main className="container">

        <section className="stats">

          <div className="stat-card">
            <h2>{tasks.length}</h2>
            <p>Total Tasks</p>
          </div>

          <div className="stat-card">
            <h2>{pendingCount}</h2>
            <p>Pending</p>
          </div>

          <div className="stat-card">
            <h2>{completedCount}</h2>
            <p>Completed</p>
          </div>

        </section>

        <form className="task-form" onSubmit={addTask}>

          <input
            type="text"
            placeholder="What do you need to do?"
            value={task}
            onChange={(e) => setTask(e.target.value)}
          />

          <button type="submit">
            + Add Task
          </button>

        </form>

        {error && (
          <p style={{ color: 'red', marginBottom: '15px' }}>
            {error}
          </p>
        )}

        <section className="task-section">

          <h2>My Tasks</h2>

          {loading ? (
            <p className="empty">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty">
              No tasks yet. Add your first task!
            </p>
          ) : (

            tasks.map((item) => (

              <div className="task-item" key={item._id}>

                <div className="task-info">

                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() =>
                      toggleTask(item._id, item.completed)
                    }
                  />

                  <span className={item.completed ? 'completed' : ''}>
                    {item.title}
                  </span>

                </div>

                <button
                  className="delete-btn"
                  onClick={() => deleteTask(item._id)}
                >
                  Delete
                </button>

              </div>

            ))

          )}

        </section>

      </main>

    </div>
  );
}

export default App;
