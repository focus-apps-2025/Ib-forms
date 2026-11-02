import React, { useState, useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import { Bar, Pie } from "react-chartjs-2";
import type { Question, Response } from "../../types";
import ChartTypeSelector, { ChartType } from "./ChartTypeSelector";
import MultiSelectDropdown from "./MultiSelectDropdown";
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Folder,
  Layers,
  Sparkles,
  TrendingUp,
  Percent,
  Hash,
  AlertCircle,
  Check,
} from "lucide-react";

// Add feedback types to supported chart types
const CHART_SUPPORTED_TYPES = new Set([
  "radio",
  "yesNoNA",
  "checkbox",
  "radio-image",
  "search-select",
  "slider-feedback",
  "emoji-star-feedback",
]);

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels
);

interface ResponseQuestionProps {
  question: Question;
  responses: Response[];
}

export default function ResponseQuestion({
  question,
  responses,
}: ResponseQuestionProps) {
  const [chartPreferences, setChartPreferences] = useState<
    Record<string, ChartType>
  >({});
  const [filterQuestionId, setFilterQuestionId] = useState<string | null>(null);
  const [filterValues, setFilterValues] = useState<string[]>([]);
  const [overviewMetric, setOverviewMetric] = useState<"percentage" | "count">(
    "percentage"
  );
  const [followUpModalData, setFollowUpModalData] = useState<{
    title: string;
    questions: FollowUpQuestion[];
  } | null>(null);

  // Get all questions from sections or fallback to followUpQuestions, including nested follow-ups
  const allQuestions = useMemo(() => {
    const list: any[] = [];
    if (question.sections && question.sections.length > 0) {
      question.sections.forEach((sec) => {
        if (Array.isArray(sec.questions)) {
          sec.questions.forEach((q) => {
            list.push(q);
            if (Array.isArray(q.followUpQuestions)) {
              q.followUpQuestions.forEach((fq) => list.push(fq));
            }
          });
        }
      });
    } else if (Array.isArray(question.followUpQuestions)) {
      list.push(...question.followUpQuestions);
    }
    return list;
  }, [question]);

  // Group questions by section if sections exist
  const getSectionGroupedQuestions = () => {
    if (!question.sections || question.sections.length === 0) {
      return null;
    }
    return question.sections.map((section) => ({
      sectionId: section.id,
      sectionTitle: section.title,
      questions: section.questions,
    }));
  };

  const sectionGroupedQuestions = getSectionGroupedQuestions();

  // Check if there's a Feedback Section
  const isFeedbackSection = sectionGroupedQuestions?.some(
    (section) => section.sectionTitle === "Feedback Section"
  );

  const getMainQuestions = (questions: any[]) => {
    return questions.filter((q: any) => !q.parentId && !q.showWhen?.questionId);
  };

  const getFollowUpQuestions = (questions: any[], mainQuestionId?: string) => {
    return questions.filter((q: any) => {
      if (mainQuestionId) {
        return (
          q.parentId === mainQuestionId ||
          q.showWhen?.questionId === mainQuestionId
        );
      }
      return q.parentId || q.showWhen?.questionId;
    });
  };

  const openFollowUpModal = (
    questionText: string,
    followUps: FollowUpQuestion[]
  ) => {
    if (followUps.length === 0) return;
    setFollowUpModalData({
      title: questionText,
      questions: followUps,
    });
  };

  const closeFollowUpModal = () => {
    setFollowUpModalData(null);
  };

  const renderFollowUpCards = (followUpQuestions: FollowUpQuestion[]) => {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {followUpQuestions.map((q: any) => {
          const shouldRenderChart =
            Array.isArray(q.options) &&
            q.options.length > 0 &&
            CHART_SUPPORTED_TYPES.has(q.type);
          const responses = getQuestionResponses(q.id);
          const responseCount = responses.length;
          const stats = getCorrectWrongStats(q);

          return (
            <div
              key={q.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4 gap-4">
                <div className="flex-1">
                  <h5 className="text-lg font-medium text-gray-900 dark:text-white">
                    {q.text}
                  </h5>
                  {q.description && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {q.description}
                    </p>
                  )}

                  {(q.correctAnswer ||
                    (q.correctAnswers &&
                      q.correctAnswers.length > 0)) && (
                    <div className="mt-2">
                      <p className="text-sm font-medium text-green-600 dark:text-green-400">
                        Correct Answer
                        {q.correctAnswers &&
                        q.correctAnswers.length > 1
                          ? "s"
                          : ""}
                        :{" "}
                        {q.correctAnswers &&
                        q.correctAnswers.length > 0
                          ? q.correctAnswers.join(", ")
                          : q.correctAnswer}
                      </p>
                    </div>
                  )}

                  {stats && (
                    <div className="mt-3 flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center bg-green-100 dark:bg-green-900 px-3 py-1 rounded-full">
                          <svg
                            className="w-4 h-4 text-green-600 dark:text-green-400 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm font-semibold text-green-700 dark:text-green-300">
                            {stats.correctCount} Correct
                          </span>
                        </div>
                        <div className="flex items-center bg-red-100 dark:bg-red-900 px-3 py-1 rounded-full">
                          <svg
                            className="w-4 h-4 text-red-600 dark:text-red-400 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                              clipRule="evenodd"
                            />
                          </svg>
                          <span className="text-sm font-semibold text-red-700 dark:text-red-300">
                            {stats.wrongCount} Wrong
                          </span>
                        </div>
                      </div>
                      <div className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {stats.total > 0
                          ? `${stats.accuracy.toFixed(1)}% accuracy`
                          : "0.0% accuracy"}
                      </div>
                    </div>
                  )}
                </div>
                {shouldRenderChart && (
                  <ChartTypeSelector
                    value={chartPreferences[q.id] || "bar"}
                    onChange={(type) => handleChartTypeChange(q.id, type)}
                  />
                )}
              </div>

              <div className="flex-1">
                {shouldRenderChart ? (
                  renderQuestionChart(q)
                ) : (
                  renderTextQuestionSummary(q)
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // Filter responses based on selected filters (multiple values)
  const filteredResponses = useMemo(() => {
    if (!filterQuestionId || filterValues.length === 0) return responses;
    return responses.filter((response) => {
      const answer = response.answers[filterQuestionId];
      if (Array.isArray(answer)) {
        return answer.some((item) => filterValues.includes(item));
      }
      return filterValues.includes(String(answer));
    });
  }, [responses, filterQuestionId, filterValues]);

  const getValidOptions = (options?: string[]) => {
    if (!Array.isArray(options)) return [];
    return options.filter(
      (opt) =>
        opt &&
        typeof opt === "string" &&
        opt.trim() !== "" &&
        opt.toLowerCase() !== "undefined"
    );
  };

  const primaryFilterQuestions = useMemo(() => {
    if (sectionGroupedQuestions && sectionGroupedQuestions.length > 0) {
      return sectionGroupedQuestions[0].questions;
    }
    return allQuestions || [];
  }, [sectionGroupedQuestions, allQuestions]);

  const filterableQuestions = useMemo(() => {
    return primaryFilterQuestions.filter(
      (q) => Array.isArray(q.options) && getValidOptions(q.options).length > 0
    );
  }, [primaryFilterQuestions]);

  const selectedFilterQuestion = useMemo(() => {
    if (!filterQuestionId) return null;
    return filterableQuestions.find((q) => q.id === filterQuestionId) || null;
  }, [filterQuestionId, filterableQuestions]);

  const availableFilterOptions = selectedFilterQuestion
    ? getValidOptions(selectedFilterQuestion.options)
    : [];

  const handleFilterQuestionChange = (questionId: string) => {
    setFilterQuestionId(questionId || null);
    setFilterValues([]);
  };

  const clearFilters = () => {
    setFilterQuestionId(null);
    setFilterValues([]);
  };

  const getQuestionResponses = (questionId: string) => {
    return filteredResponses
      .map((response) => response.answers?.[questionId])
      .filter((val) => val !== undefined && val !== null && val !== "");
  };

  const getCorrectWrongStats = (q: any) => {
    if (!q) return null;
    const qId = q.id || q._id;

    const correctList: string[] =
      Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0
        ? q.correctAnswers.map((c: any) => String(c).trim().toLowerCase())
        : Array.isArray(q.correctAnswer)
        ? q.correctAnswer.map((c: any) => String(c).trim().toLowerCase())
        : q.correctAnswer !== undefined &&
          q.correctAnswer !== null &&
          String(q.correctAnswer).trim() !== ""
        ? [String(q.correctAnswer).trim().toLowerCase()]
        : [];

    if (correctList.length === 0) {
      return null;
    }

    let correctCount = 0;
    let wrongCount = 0;

    filteredResponses.forEach((response) => {
      const answer =
        response.answers?.[qId] ?? (q.id ? response.answers?.[q.id] : undefined);
      if (answer === undefined || answer === null || answer === "") return;

      let isCorrect = false;

      // Handle multiple correct answers / options
      if (Array.isArray(answer)) {
        const normalizedAnswer = answer.map((a: any) =>
          String(a).trim().toLowerCase()
        );
        if (correctList.length > 1) {
          isCorrect =
            normalizedAnswer.length === correctList.length &&
            normalizedAnswer.every((a) => correctList.includes(a));
        } else {
          isCorrect = normalizedAnswer.includes(correctList[0]);
        }
      } else {
        const normalizedAnswer = String(answer).trim().toLowerCase();
        isCorrect = correctList.includes(normalizedAnswer);
      }

      if (isCorrect) {
        correctCount++;
      } else {
        wrongCount++;
      }
    });

    const total = correctCount + wrongCount;
    const accuracy = total > 0 ? (correctCount / total) * 100 : 0;

    return { correctCount, wrongCount, total, accuracy };
  };

  const getResponseDistribution = (questionId: string) => {
    const questionResponses = getQuestionResponses(questionId);
    const distribution: Record<string, number> = {};

    questionResponses.forEach((response) => {
      if (Array.isArray(response)) {
        response.forEach((value) => {
          distribution[value] = (distribution[value] || 0) + 1;
        });
      } else {
        distribution[response] = (distribution[response] || 0) + 1;
      }
    });

    return distribution;
  };

  // Update the categorizeFeedbackResponse function for star ratings:
  const categorizeFeedbackResponse = (
    questionType: string,
    responseValue: any
  ) => {
    if (!responseValue && responseValue !== 0) return null;

    // For slider-feedback (0-10)
    if (questionType === "slider-feedback") {
      const numValue = parseInt(responseValue);
      if (isNaN(numValue)) return null;

      if (numValue >= 9 && numValue <= 10) return "Promoter";
      if (numValue >= 5 && numValue <= 8) return "Passive";
      if (numValue >= 0 && numValue < 5) return "Detractor";
      return null;
    }

    // For emoji-star-feedback (1-5 stars)
    if (questionType === "emoji-star-feedback") {
      // Convert star emojis to numeric count
      let starCount = 0;

      if (typeof responseValue === "string") {
        // Count star emojis
        starCount = (responseValue.match(/⭐/g) || []).length;

        // Also check for numeric strings that might represent star counts
        if (starCount === 0) {
          const numValue = parseInt(responseValue);
          if (!isNaN(numValue) && numValue >= 1 && numValue <= 5) {
            starCount = numValue;
          }
        }
      } else if (typeof responseValue === "number") {
        starCount = responseValue;
      } else {
        starCount = parseInt(responseValue);
      }

      if (starCount === 0 || isNaN(starCount)) return null;

      if (starCount <= 2) return "Poor";
      if (starCount <= 4) return "Good";
      if (starCount === 5) return "Excellent";
      return null;
    }

    return null;
  };

  // Also add a debug function to see what responses are actually being received:
  const debugResponses = (questionId: string, q: any) => {
    const responses = getQuestionResponses(q.id);
    console.log(
      `Debug responses for ${q.type} question "${q.text}":`,
      responses
    );
    console.log(`Total responses: ${responses.length}`);
    console.log(
      `Response values:`,
      responses.map((r) => ({
        raw: r,
        type: typeof r,
        category: categorizeFeedbackResponse(q.type, r),
      }))
    );
  };
  const getFeedbackResponseDistribution = (q: any) => {
    const questionResponses = getQuestionResponses(q.id);
    const distribution: Record<string, number> = {};

    questionResponses.forEach((response) => {
      if (Array.isArray(response)) {
        response.forEach((value) => {
          const category = categorizeFeedbackResponse(q.type, value);
          if (category) {
            distribution[category] = (distribution[category] || 0) + 1;
          }
        });
      } else {
        const category = categorizeFeedbackResponse(q.type, response);
        if (category) {
          distribution[category] = (distribution[category] || 0) + 1;
        }
      }
    });

    return distribution;
  };

  // Calculate NPS Score
  const calculateNPSScore = (questionId: string) => {
    const questionResponses = getQuestionResponses(questionId);
    let promoterCount = 0;
    let detractorCount = 0;
    let totalResponses = 0;

    questionResponses.forEach((response) => {
      const numValue = parseInt(response);
      if (!isNaN(numValue)) {
        totalResponses++;
        if (numValue >= 9 && numValue <= 10) promoterCount++;
        if (numValue >= 0 && numValue <= 6) detractorCount++;
      }
    });

    if (totalResponses === 0) return 0;
    const npsScore = ((promoterCount - detractorCount) / totalResponses) * 100;
    return Math.round(npsScore);
  };

  const chartColors = [
    "rgba(59, 130, 246, 0.8)", // blue-500
    "rgba(16, 185, 129, 0.8)", // green-500
    "rgba(239, 68, 68, 0.8)", // red-500
    "rgba(217, 119, 6, 0.8)", // yellow-600
    "rgba(147, 51, 234, 0.8)", // purple-600
  ];

  // Colors for feedback categories
  const feedbackColors = {
    // NPS categories
    Promoter: "rgba(16, 185, 129, 0.8)", // green
    Passive: "rgba(217, 119, 6, 0.8)", // yellow
    Detractor: "rgba(239, 68, 68, 0.8)", // red

    // Star rating categories
    Excellent: "rgba(16, 185, 129, 0.8)", // green
    Good: "rgba(59, 130, 246, 0.8)", // blue
    Poor: "rgba(239, 68, 68, 0.8)", // red
  };

  const renderFeedbackQuestionChart = (q: any) => {
    const distribution = getFeedbackResponseDistribution(q);

    // Determine labels based on question type
    let labels = [];
    if (q.type === "slider-feedback") {
      labels = ["Promoter", "Passive", "Detractor"];
    } else if (q.type === "emoji-star-feedback") {
      labels = ["Poor", "Good", "Excellent"];
    }

    // Get data for each label
    const dataValues = labels.map((label) => distribution[label] || 0);

    // Check if we have any data to show
    const totalResponses = dataValues.reduce((a, b) => a + b, 0);

    if (totalResponses === 0) {
      // No responses in any category, show a message
      return (
        <div className="h-[200px] flex items-center justify-center">
          <div className="text-center">
            <svg
              className="w-12 h-12 mx-auto text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              No categorized responses available
            </p>
          </div>
        </div>
      );
    }

    const data = {
      labels: labels,
      datasets: [
        {
          data: dataValues,
          backgroundColor: labels.map(
            (label) => feedbackColors[label as keyof typeof feedbackColors]
          ),
          borderColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
        },
      ],
    };

    const chartType = chartPreferences[q.id] || "bar";

    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom" as const,
          labels: {
            padding: 15,
            font: {
              size: 11,
            },
            color: "rgb(107, 114, 128)",
          },
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.raw;
              const total = dataValues.reduce((a, b) => a + b, 0);
              const percentage =
                total > 0 ? ((value / total) * 100).toFixed(1) : "0";
              return `${value} responses (${percentage}%)`;
            },
          },
        },
      },
    };

    const options =
      chartType === "pie"
        ? {
            ...baseOptions,
            plugins: {
              ...baseOptions.plugins,
              datalabels: {
                formatter: (value: number, ctx: any) => {
                  // FIX: Don't show label if value is 0
                  if (value === 0) return "";

                  const total = ctx.chart.data.datasets[0].data.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  const percentage =
                    total > 0 ? ((value / total) * 100).toFixed(1) : "0";
                  return `${percentage}% (${value})`;
                },
                color: "white",
                font: { size: 10 },
              },
            },
          }
        : {
            ...baseOptions,
            indexAxis: "y" as const,
            plugins: {
              ...baseOptions.plugins,
              legend: {
                display: false,
              },
              datalabels: {
                anchor: "center",
                align: "center",
                formatter: (value: number, ctx: any) => {
                  // FIX: Don't show label if value is 0
                  if (value === 0) return "";

                  const total = ctx.chart.data.datasets[0].data.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  const percentage =
                    total > 0 ? ((value / total) * 100).toFixed(1) : "0";
                  return `${percentage}% (${value})`;
                },
                color: "white",
                font: { size: 10 },
              },
            },
            layout: {
              padding: {
                right: 40,
              },
            },
            scales: {
              x: {
                beginAtZero: true,
                grid: {
                  color: "rgba(107, 114, 128, 0.1)",
                },
                ticks: {
                  color: "rgb(107, 114, 128)",
                  font: {
                    size: 10,
                  },
                  // FIX: Remove decimal values by using integer step size
                  stepSize: 1,
                  callback: function (value: any) {
                    // Return integer values only
                    if (Number.isInteger(value)) {
                      return value;
                    }
                    return "";
                  },
                },
              },
              y: {
                grid: {
                  display: false,
                },
                ticks: {
                  color: "rgb(107, 114, 128)",
                  font: {
                    size: 10,
                  },
                },
              },
            },
          };

    return (
      <div className="h-[200px]">
        {chartType === "pie" ? (
          <Pie data={data} options={options} />
        ) : (
          <Bar data={data} options={options} />
        )}
      </div>
    );
  };

  // Also update the regular renderQuestionChart function to remove zero labels:
  const renderQuestionChart = (q: any) => {
    // If it's a feedback question in Feedback Section, use special rendering
    if (
      isFeedbackSection &&
      ["slider-feedback", "emoji-star-feedback"].includes(q.type)
    ) {
      return renderFeedbackQuestionChart(q);
    }

    // Regular chart rendering for other questions
    if (!q.options || !CHART_SUPPORTED_TYPES.has(q.type)) return null;

    const distribution = getResponseDistribution(q.id);
    const validOptions = getValidOptions(q.options);
    const totalResponses = Object.values(distribution).reduce((a, b) => a + b, 0);

    if (totalResponses === 0) {
      return (
        <div className="h-[200px] flex flex-col items-center justify-center rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-700/60 p-4 text-center">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 flex items-center justify-center mb-2 shadow-inner">
            <BarChart3 className="w-4 h-4 opacity-70" />
          </div>
          <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No responses recorded yet</p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">Visual distribution will appear as answers arrive</p>
        </div>
      );
    }

    const correctIndex = validOptions.indexOf(q.correctAnswer);
    const data = {
      labels: validOptions,
      datasets: [
        {
          data: validOptions.map((option) => distribution[option] || 0),
          backgroundColor: validOptions.map((_, idx) =>
            idx === correctIndex
              ? "rgba(16, 185, 129, 0.8)" // green-500 for correct answer
              : chartColors[idx % chartColors.length]
          ),
          borderColor: "rgba(255, 255, 255, 0.1)",
          borderWidth: 1,
        },
      ],
    };

    const chartType = chartPreferences[q.id] || "bar";

    const baseOptions = {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom" as const,
          labels: {
            padding: 15,
            font: {
              size: 11,
            },
            color: "rgb(107, 114, 128)",
          },
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.raw;
              const total = Object.values(distribution).reduce(
                (a: number, b: number) => a + b,
                0
              );
              const percentage =
                total > 0 ? ((value / total) * 100).toFixed(1) : "0";
              return `${value} responses (${percentage}%)`;
            },
          },
        },
      },
    };

    const options =
      chartType === "pie"
        ? {
            ...baseOptions,
            plugins: {
              ...baseOptions.plugins,
              datalabels: {
                formatter: (value: number, ctx: any) => {
                  // FIX: Don't show label if value is 0
                  if (value === 0) return "";

                  const total = ctx.chart.data.datasets[0].data.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  const percentage =
                    total > 0 ? ((value / total) * 100).toFixed(1) : "0";
                  return `${percentage}% (${value})`;
                },
                color: "white",
                font: { size: 10 },
              },
            },
          }
        : {
            ...baseOptions,
            indexAxis: "y" as const,
            plugins: {
              ...baseOptions.plugins,
              legend: {
                display: false,
              },
              datalabels: {
                anchor: "center",
                align: "center",
                formatter: (value: number, ctx: any) => {
                  // FIX: Don't show label if value is 0
                  if (value === 0) return "";

                  const total = ctx.chart.data.datasets[0].data.reduce(
                    (a: number, b: number) => a + b,
                    0
                  );
                  const percentage =
                    total > 0 ? ((value / total) * 100).toFixed(1) : "0";
                  return `${percentage}% (${value})`;
                },
                color: "white",
                font: { size: 10 },
              },
            },
            layout: {
              padding: {
                right: 40,
              },
            },
            scales: {
              x: {
                beginAtZero: true,
                grid: {
                  color: "rgba(107, 114, 128, 0.1)",
                },
                ticks: {
                  color: "rgb(107, 114, 128)",
                  font: {
                    size: 10,
                  },
                  // FIX: Remove decimal values for regular charts too
                  stepSize: 1,
                  callback: function (value: any) {
                    // Return integer values only
                    if (Number.isInteger(value)) {
                      return value;
                    }
                    return "";
                  },
                },
              },
              y: {
                grid: {
                  display: false,
                },
                ticks: {
                  color: "rgb(107, 114, 128)",
                  font: {
                    size: 10,
                  },
                },
              },
            },
          };

    return (
      <div className="h-[200px]">
        {chartType === "pie" ? (
          <Pie data={data} options={options} />
        ) : (
          <Bar data={data} options={options} />
        )}
      </div>
    );
  };

  // Also update the regular renderQuestionChart function to remove decimals:

  const handleChartTypeChange = (questionId: string, type: ChartType) => {
    setChartPreferences((prev) => ({
      ...prev,
      [questionId]: type,
    }));
  };

  const renderTextQuestionSummary = (q: any) => {
    const responses = getQuestionResponses(q.id);
    const responseCount = responses.length;

    return (
      <div className="mt-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
        <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
          Total Responses: {responseCount}
        </span>
      </div>
    );
  };

  // Calculate overall statistics
  const getOverallStats = () => {
    let totalCorrect = 0;
    let totalWrong = 0;
    let questionsWithAnswers = 0;

    allQuestions.forEach((q) => {
      const stats = getCorrectWrongStats(q);
      if (stats) {
        totalCorrect += stats.correctCount;
        totalWrong += stats.wrongCount;
        questionsWithAnswers++;
      }
    });

    const total = totalCorrect + totalWrong;
    const averageAccuracy = total > 0 ? (totalCorrect / total) * 100 : 0;

    return {
      totalCorrect,
      totalWrong,
      total,
      averageAccuracy,
      questionsWithAnswers,
    };
  };

  const overallStats = useMemo(
    () => getOverallStats(),
    [allQuestions, filteredResponses]
  );

  // Render overview chart showing all questions
  const renderOverviewChart = () => {
    const questionsWithStats = allQuestions
      .map((q) => ({
        question: q,
        stats: getCorrectWrongStats(q),
      }))
      .filter((item) => item.stats && item.stats.total > 0);

    const hasAnyQuizQuestions = allQuestions.some(
      (q) =>
        (q.correctAnswer !== undefined &&
          q.correctAnswer !== null &&
          String(q.correctAnswer).trim() !== "") ||
        (Array.isArray(q.correctAnswers) && q.correctAnswers.length > 0)
    );

    if (questionsWithStats.length === 0) {
      if (!hasAnyQuizQuestions) return null;
      return (
        <div className="mb-6 rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-slate-900 dark:text-white">
                  Questions Overview - Correct vs Wrong Answers
                </h5>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Comparative performance across questions
                </p>
              </div>
            </div>
          </div>
          <div className="py-10 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center text-slate-400 mb-2">
              <BarChart3 className="w-6 h-6 opacity-60" />
            </div>
            <h6 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No Quiz Submissions Yet
            </h6>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1">
              Correct vs. wrong comparative charts will automatically populate as responses are received.
            </p>
          </div>
        </div>
      );
    }

    // Identify top and challenging questions
    const sortedByAccuracy = [...questionsWithStats].sort(
      (a, b) => (b.stats?.accuracy || 0) - (a.stats?.accuracy || 0)
    );
    const topPerformer = sortedByAccuracy[0];
    const needsFocus =
      sortedByAccuracy.length > 1
        ? sortedByAccuracy[sortedByAccuracy.length - 1]
        : null;

    const isPercentage = overviewMetric === "percentage";

    const labels = questionsWithStats.map(
      (item, index) =>
        `Q${index + 1}: ${
          item.question.text.length > 45
            ? item.question.text.substring(0, 45) + "..."
            : item.question.text
        }`
    );

    const correctData = questionsWithStats.map((item) =>
      isPercentage
        ? Number(item.stats!.accuracy.toFixed(1))
        : item.stats!.correctCount
    );

    const wrongData = questionsWithStats.map((item) =>
      isPercentage
        ? Number((100 - item.stats!.accuracy).toFixed(1))
        : item.stats!.wrongCount
    );

    const data = {
      labels,
      datasets: [
        {
          label: "Correct",
          data: correctData,
          backgroundColor: "rgba(16, 185, 129, 0.88)", // emerald
          hoverBackgroundColor: "rgba(16, 185, 129, 1)",
          borderColor: "rgba(16, 185, 129, 1)",
          borderWidth: 1,
          borderRadius: 6,
        },
        {
          label: "Wrong",
          data: wrongData,
          backgroundColor: "rgba(244, 63, 94, 0.88)", // rose
          hoverBackgroundColor: "rgba(244, 63, 94, 1)",
          borderColor: "rgba(244, 63, 94, 1)",
          borderWidth: 1,
          borderRadius: 6,
        },
      ],
    };

    const options = {
      indexAxis: "y" as const,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: "bottom" as const,
          labels: {
            padding: 16,
            font: {
              size: 12,
              weight: "bold" as const,
            },
            color: document.documentElement.classList.contains("dark")
              ? "rgb(209, 213, 219)"
              : "rgb(75, 85, 99)",
            usePointStyle: true,
            pointStyle: "circle",
          },
        },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.95)",
          titleColor: "#fff",
          bodyColor: "#e2e8f0",
          borderColor: "rgba(148, 163, 184, 0.2)",
          borderWidth: 1,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: (context: any) => {
              const label = context.dataset.label || "";
              const questionIndex = context.dataIndex;
              const stats = questionsWithStats[questionIndex].stats!;
              const count =
                label === "Correct" ? stats.correctCount : stats.wrongCount;
              const pct =
                label === "Correct"
                  ? stats.accuracy.toFixed(1)
                  : (100 - stats.accuracy).toFixed(1);
              return `${label}: ${count} answers (${pct}%)`;
            },
            title: (context: any) => {
              const questionIndex = context[0].dataIndex;
              return questionsWithStats[questionIndex].question.text;
            },
          },
        },
        datalabels: {
          formatter: (value: number) => {
            if (value <= 0) return "";
            if (isPercentage && value < 10) return "";
            return isPercentage ? `${value.toFixed(0)}%` : String(value);
          },
          color: "white",
          font: {
            size: 11,
            weight: "bold" as const,
          },
          anchor: "center" as const,
          align: "center" as const,
        },
      },
      scales: {
        x: {
          stacked: true,
          beginAtZero: true,
          max: isPercentage ? 100 : undefined,
          grid: {
            color: "rgba(148, 163, 184, 0.12)",
          },
          ticks: {
            color: "rgb(148, 163, 184)",
            callback: (value: any) =>
              isPercentage ? `${value}%` : `${value}`,
          },
        },
        y: {
          stacked: true,
          grid: {
            display: false,
          },
          ticks: {
            color: document.documentElement.classList.contains("dark")
              ? "rgb(203, 213, 225)"
              : "rgb(51, 65, 85)",
            font: {
              size: 11,
              weight: "bold" as const,
            },
          },
        },
      },
    };

    const chartHeight = Math.max(340, questionsWithStats.length * 52);

    return (
      <div className="mb-6 rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        {/* Header with Switch */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Questions Overview - Correct vs Wrong Answers</span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {questionsWithStats.length} Questions
                </span>
              </h5>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Visual breakdown comparing accuracy across evaluated questions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
              <button
                type="button"
                onClick={() => setOverviewMetric("percentage")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  isPercentage
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Percent className="h-3.5 w-3.5" />
                <span>Percentage</span>
              </button>
              <button
                type="button"
                onClick={() => setOverviewMetric("count")}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  !isPercentage
                    ? "bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Hash className="h-3.5 w-3.5" />
                <span>Total Count</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Highlights Bar */}
        {(topPerformer || needsFocus) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {topPerformer && (
              <div className="px-3.5 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-800/50 flex items-center justify-between">
                <span className="font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 truncate">
                  <span>🏆</span>
                  <span className="truncate">
                    Top Scoring: {topPerformer.question.text}
                  </span>
                </span>
                <span className="ml-2 font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 shrink-0">
                  {topPerformer.stats!.accuracy.toFixed(1)}% Correct
                </span>
              </div>
            )}
            {needsFocus && needsFocus !== topPerformer && (
              <div className="px-3.5 py-2 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/50 flex items-center justify-between">
                <span className="font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1.5 truncate">
                  <span>⚠️</span>
                  <span className="truncate">
                    Needs Focus: {needsFocus.question.text}
                  </span>
                </span>
                <span className="ml-2 font-bold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 shrink-0">
                  {needsFocus.stats!.accuracy.toFixed(1)}% Correct
                </span>
              </div>
            )}
          </div>
        )}

        {/* Chart Canvas */}
        <div style={{ height: `${chartHeight}px` }}>
          <Bar data={data} options={options} />
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xl font-bold text-slate-900 dark:text-white">
            Response Distribution & Question Analytics
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Deep dive into questions, answer accuracy, and visual response distributions
          </p>
        </div>
        {filterValues.length > 0 && (
          <div className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            Showing {filteredResponses.length} of {responses.length} responses
          </div>
        )}
      </div>

      {false && filterableQuestions.length > 0 && (
        <div className="mb-6 bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700 rounded-xl p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Select Question
              </label>
              <select
                value={filterQuestionId || ""}
                onChange={(e) => handleFilterQuestionChange(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">All Questions</option>
                {filterableQuestions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.text}
                  </option>
                ))}
              </select>
            </div>
            <div>
              {selectedFilterQuestion ? (
                <MultiSelectDropdown
                  options={availableFilterOptions}
                  selectedValues={filterValues}
                  onChange={(values) => {
                    setFilterQuestionId(selectedFilterQuestion.id);
                    setFilterValues(values);
                  }}
                  placeholder={`Filter by ${selectedFilterQuestion.text}...`}
                  label="Filter Options"
                />
              ) : (
                <div className="h-full flex items-center justify-center px-4 py-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-sm text-gray-500 dark:text-gray-400">
                  Select a question to enable filters
                </div>
              )}
            </div>
          </div>
          {(filterQuestionId || filterValues.length > 0) && (
            <div className="flex flex-wrap items-center gap-3">
              {filterQuestionId && selectedFilterQuestion && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Filtering by{" "}
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedFilterQuestion.text}
                  </span>
                </span>
              )}
              {filterValues.length > 0 && (
                <button
                  onClick={clearFilters}
                  className="px-3 py-1 text-sm bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50"
                >
                  Clear Filter
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Overall Statistics Summary */}
      {overallStats.questionsWithAnswers > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner">
                <Award className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Overall Quiz & Knowledge Performance</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    Auto-Evaluated
                  </span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Comprehensive accuracy metrics aggregated across all {filteredResponses.length} submitted response(s)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  overallStats.total === 0
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    : overallStats.averageAccuracy >= 75
                    ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                    : overallStats.averageAccuracy >= 50
                    ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                    : "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    overallStats.total === 0
                      ? "bg-slate-400"
                      : overallStats.averageAccuracy >= 75
                      ? "bg-emerald-500"
                      : overallStats.averageAccuracy >= 50
                      ? "bg-amber-500"
                      : "bg-rose-500"
                  }`}
                />
                {overallStats.total === 0
                  ? "No Responses Yet"
                  : overallStats.averageAccuracy >= 75
                  ? "High Accuracy"
                  : overallStats.averageAccuracy >= 50
                  ? "Moderate Accuracy"
                  : "Needs Review"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Quiz Questions */}
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-800 transition-colors flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-100/70 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <HelpCircle className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Quiz Questions
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mt-0.5">
                  {overallStats.questionsWithAnswers}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  Configured with answer key
                </div>
              </div>
            </div>

            {/* Card 2: Total Correct */}
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Total Correct
                </div>
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {overallStats.totalCorrect}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {overallStats.total > 0
                    ? `${((overallStats.totalCorrect / overallStats.total) * 100).toFixed(1)}% of answered questions`
                    : "0 attempts"}
                </div>
              </div>
            </div>

            {/* Card 3: Total Wrong */}
            <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-800 transition-colors flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-rose-100/70 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <XCircle className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Total Wrong
                </div>
                <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-0.5">
                  {overallStats.totalWrong}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {overallStats.total > 0
                    ? `${((overallStats.totalWrong / overallStats.total) * 100).toFixed(1)}% of answered questions`
                    : "0 attempts"}
                </div>
              </div>
            </div>

            {/* Card 4: Average Accuracy */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50/70 to-blue-50/70 dark:from-indigo-950/30 dark:to-blue-950/30 border border-indigo-200/80 dark:border-indigo-800/60 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    Average Accuracy
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300">
                    {overallStats.total} Answers
                  </span>
                </div>
                <div className="text-2xl font-black text-indigo-900 dark:text-indigo-100 mt-1">
                  {overallStats.averageAccuracy.toFixed(1)}%
                </div>
              </div>
              <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 rounded-full ${
                    overallStats.averageAccuracy >= 75
                      ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                      : overallStats.averageAccuracy >= 50
                      ? "bg-gradient-to-r from-amber-500 to-yellow-400"
                      : "bg-gradient-to-r from-rose-500 to-red-400"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, overallStats.averageAccuracy)
                    )}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overview Chart */}
      {renderOverviewChart()}

      {sectionGroupedQuestions ? (
        <div className="space-y-8">
          {sectionGroupedQuestions.map((section, sectionIndex) => {
            const isThisFeedbackSection =
              section.sectionTitle === "Feedback Section";

            return (
              <div key={section.sectionId} className="space-y-4">
                {/* Sleek Section Header Banner */}
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
                      <Folder className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60">
                          Section {sectionIndex + 1}
                        </span>
                        <h4 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                          {section.sectionTitle}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {getMainQuestions(section.questions).length} questions in this section
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      Module {sectionIndex + 1} of {sectionGroupedQuestions.length}
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {getMainQuestions(section.questions).map((q, qIdx) => {
                      // For Feedback Section questions, check if they are feedback types
                      // For other sections, check regular chart support
                      const shouldRenderChart = isThisFeedbackSection
                        ? ["slider-feedback", "emoji-star-feedback"].includes(
                            q.type
                          )
                        : Array.isArray(q.options) &&
                          q.options.length > 0 &&
                          CHART_SUPPORTED_TYPES.has(q.type);

                      const responses = getQuestionResponses(q.id);
                      const responseCount = responses.length;
                      const stats = getCorrectWrongStats(q);
                      const followUps = getFollowUpQuestions(
                        section.questions,
                        q.id
                      );

                      return (
                        <div
                          key={q.id}
                          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full space-y-4"
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                  Q{qIdx + 1}
                                </span>
                                <h5 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                                  {q.text}
                                </h5>
                              </div>
                              {q.description && (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {q.description}
                                </p>
                              )}

                              {/* Show NPS Score for slider-feedback in Feedback Section */}
                              {isThisFeedbackSection &&
                                q.type === "slider-feedback" && (
                                  <div className="mt-1">
                                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900/50">
                                      NPS Score: {calculateNPSScore(q.id)}
                                    </span>
                                  </div>
                                )}

                              {(q.correctAnswer ||
                                (q.correctAnswers &&
                                  q.correctAnswers.length > 0)) && (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  <span>
                                    Correct Answer
                                    {q.correctAnswers &&
                                    q.correctAnswers.length > 1
                                      ? "s"
                                      : ""}
                                    :{" "}
                                    <strong className="font-bold">
                                      {q.correctAnswers &&
                                      q.correctAnswers.length > 0
                                        ? q.correctAnswers.join(", ")
                                        : q.correctAnswer}
                                    </strong>
                                  </span>
                                </div>
                              )}

                              {stats && (
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200/60 dark:border-emerald-900/40">
                                    <CheckCircle2 className="h-3 w-3" />
                                    <span>{stats.correctCount} Correct</span>
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold border border-rose-200/60 dark:border-rose-900/40">
                                    <XCircle className="h-3 w-3" />
                                    <span>{stats.wrongCount} Wrong</span>
                                  </span>
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold ${
                                      stats.total === 0
                                        ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                                        : stats.accuracy >= 70
                                        ? "bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200"
                                        : stats.accuracy >= 40
                                        ? "bg-amber-100/70 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200"
                                        : "bg-rose-100/70 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200"
                                    }`}
                                  >
                                    {stats.total === 0
                                      ? "0.0% accuracy"
                                      : `${stats.accuracy.toFixed(1)}% accuracy`}
                                  </span>
                                </div>
                              )}
                            </div>

                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {responseCount} response{responseCount === 1 ? "" : "s"}
                              </span>
                              {shouldRenderChart && (
                                <ChartTypeSelector
                                  value={chartPreferences[q.id] || "bar"}
                                  onChange={(type) =>
                                    handleChartTypeChange(q.id, type)
                                  }
                                />
                              )}
                            </div>
                          </div>

                          <div className="flex-1">
                            {shouldRenderChart
                              ? renderQuestionChart(q)
                              : renderTextQuestionSummary(q)}
                          </div>

                          {followUps.length > 0 && (
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                              <button
                                onClick={() =>
                                  openFollowUpModal(q.text, followUps)
                                }
                                className="w-full px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-300 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-blue-200 dark:border-blue-900/50"
                              >
                                <Layers className="w-3.5 h-3.5" />
                                <span>View Follow-ups ({followUps.length})</span>
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getMainQuestions(allQuestions).map((q, qIdx) => {
              const shouldRenderChart =
                Array.isArray(q.options) &&
                q.options.length > 0 &&
                CHART_SUPPORTED_TYPES.has(q.type);
              const responses = getQuestionResponses(q.id);
              const responseCount = responses.length;
              const stats = getCorrectWrongStats(q);
              const followUps = getFollowUpQuestions(allQuestions, q.id);

              return (
                <div
                  key={q.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full space-y-4"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          Q{qIdx + 1}
                        </span>
                        <h5 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                          {q.text}
                        </h5>
                      </div>
                      {q.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {q.description}
                        </p>
                      )}

                      {(q.correctAnswer ||
                        (q.correctAnswers && q.correctAnswers.length > 0)) && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>
                            Correct Answer
                            {q.correctAnswers && q.correctAnswers.length > 1
                              ? "s"
                              : ""}
                            :{" "}
                            <strong className="font-bold">
                              {q.correctAnswers && q.correctAnswers.length > 0
                                ? q.correctAnswers.join(", ")
                                : q.correctAnswer}
                            </strong>
                          </span>
                        </div>
                      )}

                      {stats && (
                        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-200/60 dark:border-emerald-900/40">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>{stats.correctCount} Correct</span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold border border-rose-200/60 dark:border-rose-900/40">
                            <XCircle className="h-3 w-3" />
                            <span>{stats.wrongCount} Wrong</span>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold ${
                              stats.total === 0
                                ? "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                                : stats.accuracy >= 70
                                ? "bg-emerald-100/70 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-200"
                                : stats.accuracy >= 40
                                ? "bg-amber-100/70 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200"
                                : "bg-rose-100/70 dark:bg-rose-900/40 text-rose-800 dark:text-rose-200"
                            }`}
                          >
                            {stats.total === 0
                              ? "0.0% accuracy"
                              : `${stats.accuracy.toFixed(1)}% accuracy`}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {responseCount} response{responseCount === 1 ? "" : "s"}
                      </span>
                      {shouldRenderChart && (
                        <ChartTypeSelector
                          value={chartPreferences[q.id] || "bar"}
                          onChange={(type) =>
                            handleChartTypeChange(q.id, type)
                          }
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex-1">
                    {shouldRenderChart
                      ? renderQuestionChart(q)
                      : renderTextQuestionSummary(q)}
                  </div>

                  {followUps.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={() => openFollowUpModal(q.text, followUps)}
                        className="w-full px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 text-blue-600 dark:text-blue-300 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 border border-blue-200 dark:border-blue-900/50"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>View Follow-ups ({followUps.length})</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {getMainQuestions(allQuestions).length === 0 && (
            <p className="lg:col-span-2 text-center text-gray-500 dark:text-gray-400 py-4">
              No questions available for analysis
            </p>
          )}
        </div>
      )}

      {followUpModalData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={closeFollowUpModal}
        >
          <div
            className="w-full max-w-6xl max-h-[90vh] overflow-hidden bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h5 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Follow-up Questions
                </h5>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Parent Question: {followUpModalData.title}
                </p>
              </div>
              <button
                onClick={closeFollowUpModal}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="px-6 py-6 overflow-y-auto max-h-[80vh] space-y-6">
              {renderFollowUpCards(followUpModalData.questions)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
