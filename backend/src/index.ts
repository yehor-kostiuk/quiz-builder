import express, { Request, Response } from "express";
import cors from "cors";
import { prisma } from "./prisma";

const app = express();

app.use(cors());
app.use(express.json());

app.post("/quizzes", async (req: Request, res: Response): Promise<any> => {
  try {
    const { title, questions } = req.body;

    if (!title || !questions || questions.length === 0) {
      return res
        .status(400)
        .json({ error: "Title and at least one question are required" });
    }

    const newQuiz = await prisma.quiz.create({
      data: {
        title,
        questions: {
          create: questions.map((q: any) => ({
            type: q.type,
            text: q.text,
            options: q.options || [],
          })),
        },
      },
      include: {
        questions: true,
      },
    });

    return res.status(201).json(newQuiz);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to create quiz" });
  }
});

app.get("/quizzes", async (req: Request, res: Response): Promise<any> => {
  try {
    const quizzes = await prisma.quiz.findMany({
      select: {
        id: true,
        title: true,
        _count: {
          select: { questions: true },
        },
      },
    });

    const formattedQuizzes = quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      questionsCount: q._count.questions,
    }));

    return res.json(formattedQuizzes);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Failed to fetch quizzes" });
  }
});

app.get(
  "/quizzes/:id",
  async (req: Request<{ id: string }>, res: Response): Promise<any> => {
    try {
      const { id } = req.params;

      const quiz = await prisma.quiz.findUnique({
        where: { id },
        include: { questions: true },
      });

      if (!quiz) {
        return res.status(404).json({ error: "Quiz not found" });
      }

      return res.json(quiz);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to fetch quiz details" });
    }
  },
);

app.delete(
  "/quizzes/:id",
  async (req: Request<{ id: string }>, res: Response): Promise<any> => {
    try {
      const { id } = req.params;

      await prisma.quiz.delete({
        where: { id },
      });

      return res.status(204).send();
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Failed to delete quiz" });
    }
  },
);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
