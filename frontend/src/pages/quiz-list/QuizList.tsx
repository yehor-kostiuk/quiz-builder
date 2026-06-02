import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppRoute } from "~/enums/app-route";

import styles from "./styles.module.css";

interface Quiz { // TODO: move to separate file
  id: string;
  title: string;
  questionsCount: number;
}

export default function QuizList() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const apiUrl = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const response = await fetch(`${apiUrl}/quizzes`);
        if (!response.ok) throw new Error("Data loading error");

        const data = await response.json();
        setQuizzes(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizzes();
  }, [apiUrl]);

  const handleDelete = async (id: string) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quiz?",
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(`${apiUrl}/quizzes/${id}`, {
        method: "DELETE", // TODO: create method in separate api file
      });

      if (response.ok) {
        setQuizzes((prev) => prev.filter((quiz) => quiz.id !== id));
      } else {
        alert("Failed to delete quiz");
      }
    } catch (err) {
      console.error("Error deleting quiz:", err);
      alert("An error occurred while deleting the quiz");
    }
  };

  if (isLoading) return <div>Loading</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>All quizzes</h1>
        <Link to={AppRoute.QUIZ_CREATE} className={styles.createBtn}>
          Create a new one
        </Link>
      </header>

      {quizzes.length === 0 ? (
        <p>There are no quizzes yet. Create the first one!</p>
      ) : (
        <ul className={styles.list}>
          {quizzes.map((quiz) => (
            <li key={quiz.id} className={styles.card}>
              <div className={styles.cardInfo}>
                <Link
                  to={AppRoute.QUIZ_DETAIL.replace(":id", quiz.id)}
                  className={styles.title}
                >
                  {quiz.title}
                </Link>
                <span className={styles.count}>
                  Questions: {quiz.questionsCount}
                </span>
              </div>
              <button
                onClick={() => handleDelete(quiz.id)}
                className={styles.deleteBtn}
                title="Delete quiz"
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
