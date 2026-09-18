import { useState, useEffect } from "react";
import axios from "axios";

// The Express API. Server runs on :5000, Vite dev server on :5173,
// so every request below is cross-origin and relies on cors() on the server.
const API_URL = "http://localhost:5000/api/notes";

function App() {
  // --- State orchestration ---------------------------------------------
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // --- Lifecycle data ingestion ----------------------------------------
  // Fetch every note once, on initial component mount.
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(API_URL);
        setNotes(data);
        setError("");
      } catch (err) {
        console.error("Failed to fetch notes:", err);
        setError(
          "Could not reach the API. Make sure the server is running on http://localhost:5000."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  // --- Controlled submission form --------------------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !content.trim()) {
      setError("Both title and content are required.");
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await axios.post(API_URL, {
        title: title.trim(),
        content: content.trim(),
      });

      // Newest note first — mirrors the server's { createdAt: -1 } ordering.
      setNotes((prev) => [data, ...prev]);

      // Clear the inputs after a successful POST.
      setTitle("");
      setContent("");
      setError("");
    } catch (err) {
      console.error("Failed to create note:", err);
      setError(err.response?.data?.message || "Failed to create the note.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Interactive deletion --------------------------------------------
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      // Synchronise local state so the card disappears immediately,
      // with no full browser refresh.
      setNotes((prev) => prev.filter((note) => note._id !== id));
      setError("");
    } catch (err) {
      console.error("Failed to delete note:", err);
      setError(
        err.response?.status === 404
          ? "That note no longer exists on the server."
          : "Failed to delete the note."
      );
    }
  };

  // --- Presentation helpers --------------------------------------------
  const formatDate = (value) =>
    new Date(value).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  return (
    <div className="app">
      <header className="app__header">
        <h1>Student Notes</h1>
        <p className="app__subtitle">MERN CRUD micro-app &middot; 2026201005</p>
      </header>

      <form className="note-form" onSubmit={handleSubmit}>
        <input
          className="note-form__input"
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="note-form__input note-form__textarea"
          placeholder="Write your note here..."
          rows="4"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button className="note-form__button" type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add Note"}
        </button>
      </form>

      {error && <p className="app__error">{error}</p>}

      <section className="notes">
        {loading ? (
          // --- Loading state ---
          <p className="notes__status">Loading notes...</p>
        ) : notes.length === 0 ? (
          // --- Empty state ---
          <p className="notes__status">No notes yet — add one above!</p>
        ) : (
          <ul className="notes__list">
            {notes.map((note) => (
              <li className="note-card" key={note._id}>
                <div className="note-card__body">
                  <h2 className="note-card__title">{note.title}</h2>
                  <p className="note-card__content">{note.content}</p>
                  <time className="note-card__date">
                    {formatDate(note.createdAt)}
                  </time>
                </div>
                <button
                  className="note-card__delete"
                  type="button"
                  onClick={() => handleDelete(note._id)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default App;
