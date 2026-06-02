import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "./styles.module.css";

interface Question {
  // TODO: move to separate file
  id: string;
  type: "BOOLEAN" | "CHECKBOX";
  text: string;
  options: string[];
}

interface Quiz {
  // TODO: move to separate file
  id: string;
  title: string;
  questions: Question[];
}

export default function QuizDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchQuizDetails = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/quizzes/${id}`,
        );

        if (!response.ok) {
          if (response.status === 404) throw new Error("Quiz not found");
          throw new Error("Error loading quiz data");
        }

        const data = await response.json();
        setQuiz(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchQuizDetails();
    }
  }, [id]);

  if (isLoading)
    return <div className={styles.loading}>Loading details...</div>;
  if (error) return <div className={styles.error}>{error}</div>;
  if (!quiz) return <div className={styles.error}>Quiz is empty</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backBtn}>
          Back to list
        </button>
        <h1>{quiz.title}</h1>
      </header>

      <div className={styles.summary}>
        Total questions: <strong>{quiz.questions.length}</strong>
      </div>

      <div className={styles.questionsList}>
        {quiz.questions.map((question, index) => (
          <div key={question.id} className={styles.questionCard}>
            <div className={styles.questionHeader}>
              <span className={styles.badge}>
                {question.type === "BOOLEAN"
                  ? "Yes / No"
                  : "Multiple Choices"}
              </span>
              <span className={styles.questionNumber}>Question {index + 1}</span>
            </div>

            <h3 className={styles.questionText}>{question.text}</h3>

            <div className={styles.optionsWrapper}>
              {question.type === "BOOLEAN" ? (
                <div className={styles.booleanOptions}>
                  <label className={styles.optionLabel}>
                    <input type="radio" disabled name={`q_${question.id}`} />{" "}
                    Yes
                  </label>
                  <label className={styles.optionLabel}>
                    <input type="radio" disabled name={`q_${question.id}`} /> No
                  </label>
                </div>
              ) : (
                <div className={styles.checkboxOptions}>
                  {question.options.map((option, optIdx) => (
                    <label key={optIdx} className={styles.optionLabel}>
                      <input type="checkbox" disabled /> {option}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
