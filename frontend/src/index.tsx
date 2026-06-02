import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "./routes/router-provider";
import { AppRoute } from "./enums/app-route";

import QuizList from "./pages/quiz-list/QuizList";
import CreateQuiz from "./pages/create-quiz/CreateQuiz";
import QuizDetail from "./pages/quiz-details/QuizDetail";

import "./assets/css/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider
      routes={[
        {
          path: AppRoute.ROOT,
          element: <QuizList />,
        },
        {
          path: AppRoute.QUIZ_LIST,
          element: <QuizList />,
        },
        {
          path: AppRoute.QUIZ_CREATE,
          element: <CreateQuiz />,
        },
        {
          path: AppRoute.QUIZ_DETAIL,
          element: <QuizDetail />,
        },
      ]}
    />
  </StrictMode>,
);
