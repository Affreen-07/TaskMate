
import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api/tasks';

function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // GET: Fetch tasks from MongoDB
  const fetchTasks = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch tasks when the component loads
  useEffect(() => {
    fetchTasks();
  }, []);

  // POST: Add a new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!task.trim()) return;

    try {
      setError('');

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: task
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add task');
      }

      setTasks((prevTasks) => [data, ...prevTasks]);
      setTask('');

    } catch (err) {
      setError(err.message);
    }
  };

  // PUT: Update task completion
  const toggleTask = async (id, completed) => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          completed: !completed
        })
      });

      const updatedTask = await response.json();

      if (!response.ok) {
        throw new Error(updatedTask.message || 'Update failed');
      }

      setTasks((prevTasks) =>
        prevTasks.map((item) =>
          item._id === id ? updatedTask : item
        )
      );

    } catch (err) {
      setError(err.message);
    }
  };

  // DELETE: Remove a task
  const deleteTask = async (id) => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed');
      }

      setTasks((prevTasks) =>
        prevTasks.filter((item) => item._id !== id)
      );

    } catch (err) {
      setError(err.message);
    }
  };

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  return (
    <div className="app">
      <div className="floating-spooks" aria-hidden="true">
  <span className="spook ghost-one">👻</span>
  <span className="spook ghost-two">👻</span>
  <span className="spook ghost-three">👻</span>
  <span className="spook bat-one">🦇</span>
  <span className="spook bat-two">🦇</span>
  <span className="spook ghost-four">👻</span>
  <span className="spook spider spider-one">🕷️</span>
<span className="spook spider spider-two">🕷️</span>
<span className="spook spider spider-three">🕷️</span>
<span className="spook spider spider-four">🕷️</span>
</div>

      <header className="header">
  <div className="pumpkin-decoration">
    🎃 🦇 🎃
  </div>

  <h1>TaskMate</h1>

  <p>Your little spooky space to stay productive ✨</p>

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

                  <span
                    className={
                      item.completed ? 'completed' : ''
                    }
                  >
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
