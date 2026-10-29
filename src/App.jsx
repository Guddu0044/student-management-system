import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(false);

  const [loginForm, setLoginForm] = useState({
    username: "",
    password: ""
  });

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);//
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const studentsPerPage = 4;

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: ""
  });

  const [editId, setEditId] = useState(null);

  const API = "http://localhost:8080/students";

  const handleLogin = (e) => {
    e.preventDefault();

    if (loginForm.username === "admin" && loginForm.password === "1234") {
      setIsLogin(true);
    } else {
      alert("Wrong username or password");
    }
  };

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(""), 3000);
  };

  const loadStudents = async () => {
    setLoading(true);
    const res = await fetch(API);
    const data = await res.json();
    setStudents(data);
    setLoading(false);
  };

  useEffect(() => {
    if (isLogin) {
      loadStudents();
    }
  }, [isLogin]);

  const addStudent = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.course) {
      alert("Please fill all fields");
      return;
    }

    if (editId !== null) {
      await fetch(`${API}/${editId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      setEditId(null);
      showMessage("Student Updated Successfully ✅");
    } else {
      await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      showMessage("Student Added Successfully ✅");
    }

    setForm({ name: "", email: "", course: "" });
    loadStudents();
  };

  const deleteStudent = async (id) => {
    await fetch(`${API}/${id}`, {
      method: "DELETE"
    });

    showMessage("Student Deleted Successfully ✅");
    loadStudents();
  };

  const editStudent = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course
    });

    setEditId(student.id);
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase()) ||
    student.course.toLowerCase().includes(search.toLowerCase())
  );

  const lastIndex = currentPage * studentsPerPage;
  const firstIndex = lastIndex - studentsPerPage;
  const currentStudents = filteredStudents.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  if (!isLogin) {
    return (
      <div className="login-container">
        <form className="login-box" onSubmit={handleLogin}>
          <h1>Admin Login</h1>

          <input
            type="text"
            placeholder="Username"
            value={loginForm.username}
            onChange={(e) =>
              setLoginForm({ ...loginForm, username: e.target.value })
            }
          />

          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={(e) =>
              setLoginForm({ ...loginForm, password: e.target.value })
            }
          />

          <button type="submit">Login</button>

          <p className="login-hint">
            Username: admin | Password: 1234
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className={darkMode ? "container dark" : "container"}>
      <h1>Student Management System</h1>

       <button
    className="dark-btn"
    onClick={() => setDarkMode(!darkMode)}
  >
    {darkMode ? "Light Mode ☀️" : "Dark Mode 🌙"}
  </button>

  <button
    className="logout-btn"
    onClick={() => setIsLogin(false)}
  >
    Logout
  </button>



      {message && <p className="success-message">{message}</p>}

      <form onSubmit={addStudent}>
        <input
          type="text"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          type="text"
          placeholder="Course"
          value={form.course}
          onChange={(e) => setForm({ ...form, course: e.target.value })}
        />

        <button type="submit">
          {editId !== null ? "Update Student" : "Add Student"}
        </button>
      </form>

      <input
        type="text"
        placeholder="Search by name, email, or course"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="search-box"
      />

      <p className="student-count">
        Total Students: {filteredStudents.length}
      </p>

      {loading ? (
        <div className="spinner"></div>
      ) : (
        <>
          {currentStudents.map((student) => (
            <div className="student-card" key={student.id}>
              <h2>{student.name}</h2>
              <p>Email: {student.email}</p>
              <p>Course: {student.course}</p>

              <button onClick={() => editStudent(student)}>
                Edit
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteStudent(student.id)}
              >
                Delete
              </button>
            </div>
          ))}

          <div className="pagination">
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default App;