import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate } from "react-router-dom";
import { AppRoute } from "~/enums/app-route";

import styles from "./styles.module.css";

const quizSchema = z // TODO: move to separate validation file
  .object({
    title: z.string().min(3, "The name must contain at least 3 characters."),
    questions: z
      .array(
        z.object({
          type: z.enum(["BOOLEAN", "CHECKBOX"]),
          text: z
            .string()
            .min(5, "The question text must contain at least 5 characters"),
          optionsString: z.string().optional(),
        }),
      )
      .min(1, "Add at least one question"),
  })
  .superRefine((data, ctx) => {
    data.questions.forEach((q, index) => {
      if (q.type === "CHECKBOX") {
        const opts =
          q.optionsString
            ?.split(",")
            .map((s) => s.trim())
            .filter(Boolean) || [];
        if (opts.length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter at least 2 options separated by a comma",
            path: ["questions", index, "optionsString"],
          });
        }
      }
    });
  });

type QuizFormValues = z.infer<typeof quizSchema>;

export default function CreateQuiz() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<QuizFormValues>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      title: "",
      questions: [{ type: "BOOLEAN", text: "", optionsString: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  const watchQuestions = watch("questions");

  const onSubmit = async (data: QuizFormValues) => {
    setIsSubmitting(true);
    setServerError(null);

    const payload = {
      title: data.title,
      questions: data.questions.map((q) => ({
        type: q.type,
        text: q.text,
        options:
          q.type === "CHECKBOX"
            ? q.optionsString
                ?.split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : [],
      })),
    };

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/quizzes`, {
        method: "POST", // TODO: create method in separate api file
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Error creating quiz");

      navigate(AppRoute.ROOT || "/");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => navigate(-1)} className={styles.backBtn}>
          Back
        </button>
        <h1>Create Quiz</h1>
      </header>

      {serverError && <div className={styles.errorAlert}>{serverError}</div>}

      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="title">Quiz Name</label>
          <input
            id="title"
            {...register("title")}
            placeholder="For example: React Fundamentals"
            className={errors.title ? styles.inputError : ""}
          />
          {errors.title && (
            <span className={styles.errorText}>{errors.title.message}</span>
          )}
        </div>

        <hr className={styles.divider} />

        <div className={styles.questionsList}>
          <h3>Questions ({fields.length})</h3>
          {errors.questions?.root && (
            <span className={styles.errorText}>
              {errors.questions.root.message}
            </span>
          )}

          {fields.map((field, index) => {
            const currentType = watchQuestions[index]?.type || "BOOLEAN";

            return (
              <div key={field.id} className={styles.questionCard}>
                <div className={styles.questionHeader}>
                  <span className={styles.questionNumber}>
                    Question {index + 1}
                  </span>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className={styles.removeBtn}
                    >
                      Delete
                    </button>
                  )}
                </div>

                <div className={styles.questionBody}>
                  <div className={styles.formGroup}>
                    <label>Question Type</label>
                    <select {...register(`questions.${index}.type` as const)}>
                      <option value="BOOLEAN">Yes / No (BOOLEAN)</option>
                      <option value="CHECKBOX">
                        Several options (CHECKBOX)
                      </option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Question Text</label>
                    <input
                      {...register(`questions.${index}.text` as const)}
                      placeholder="Enter the question..."
                    />
                    {errors.questions?.[index]?.text && (
                      <span className={styles.errorText}>
                        {errors.questions[index]?.text?.message}
                      </span>
                    )}
                  </div>

                  {currentType === "CHECKBOX" && (
                    <div className={styles.formGroup}>
                      <label>Answer Options (enter comma-separated)</label>
                      <input
                        {...register(
                          `questions.${index}.optionsString` as const,
                        )}
                        placeholder="Option 1, Option 2, Option 3"
                      />
                      {errors.questions?.[index]?.optionsString && (
                        <span className={styles.errorText}>
                          {errors.questions[index]?.optionsString?.message}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() =>
              append({ type: "BOOLEAN", text: "", optionsString: "" })
            }
            className={styles.addBtn}
          >
            Add Question
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className={styles.submitBtn}
          >
            {isSubmitting ? "Saving..." : "Create Quiz"}
          </button>
        </div>
      </form>
    </div>
  );
}
