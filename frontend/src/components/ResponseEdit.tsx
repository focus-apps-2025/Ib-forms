import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import type { Question, Response } from '../types';
import QuestionRenderer from './QuestionRenderer';
import { useQuestionLogic } from '../hooks/useQuestionLogic';

interface ResponseEditProps {
  response: Response;
  question: Question;
  onSave: (updatedResponse: Response) => void;
  onCancel: () => void;
}

export default function ResponseEdit({
  response,
  question,
  onSave,
  onCancel,
}: ResponseEditProps) {
  const [answers, setAnswers] = useState(response.answers);
  const { getOrderedVisibleQuestions } = useQuestionLogic();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedResponse: Response = {
      ...response,
      answers,
      timestamp: new Date().toISOString(), // Update timestamp on edit
    };
    onSave(updatedResponse);
  };

  // Extract ALL questions recursively from sections, questions, and nested followUpQuestions
  const getAllQuestionsRecursive = (formObj: any): any[] => {
    const result: any[] = [];
    const visited = new Set<string>();

    const addQuestion = (q: any) => {
      if (!q || !q.id || visited.has(q.id)) return;
      visited.add(q.id);
      result.push(q);

      if (Array.isArray(q.followUpQuestions)) {
        q.followUpQuestions.forEach((fq: any) => addQuestion(fq));
      }
    };

    if (Array.isArray(formObj?.sections) && formObj.sections.length > 0) {
      formObj.sections.forEach((section: any) => {
        if (Array.isArray(section.questions)) {
          section.questions.forEach((q: any) => addQuestion(q));
        }
      });
    }

    if (Array.isArray(formObj?.questions)) {
      formObj.questions.forEach((q: any) => addQuestion(q));
    }

    if (Array.isArray(formObj?.followUpQuestions)) {
      formObj.followUpQuestions.forEach((fq: any) => addQuestion(fq));
    }

    return result;
  };

  const allQuestions = getAllQuestionsRecursive(question);
  const visibleQuestions = getOrderedVisibleQuestions(allQuestions, answers);

  // Map questionId -> section title for section headers
  const questionSectionMap = new Map<string, string>();
  if (Array.isArray(question?.sections)) {
    question.sections.forEach((section: any) => {
      const secTitle = section.title || section.name || "";
      if (Array.isArray(section.questions)) {
        section.questions.forEach((q: any) => {
          if (q && q.id) {
            questionSectionMap.set(q.id, secTitle);
          }
        });
      }
    });
  }

  let lastSectionTitle = "";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto m-4">
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-6 py-4 flex justify-between items-center z-10">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Edit Response
          </h3>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="response-edit-form"
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </button>
            <button
              onClick={onCancel}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <form id="response-edit-form" onSubmit={handleSubmit} className="p-6 space-y-6">
          {visibleQuestions.map((q) => {
            const sectionTitle = questionSectionMap.get(q.id);
            const showSectionHeader = Boolean(sectionTitle && sectionTitle !== lastSectionTitle);
            if (showSectionHeader && sectionTitle) {
              lastSectionTitle = sectionTitle;
            }

            return (
              <React.Fragment key={q.id}>
                {showSectionHeader && (
                  <div className="pt-4 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      {sectionTitle}
                    </h4>
                  </div>
                )}
                <div className={q.showWhen ? "pl-4 border-l-2 border-emerald-500/30 py-1" : ""}>
                  <QuestionRenderer
                    question={q}
                    value={answers[q.id]}
                    onChange={(value) => setAnswers({ ...answers, [q.id]: value })}
                  />
                </div>
              </React.Fragment>
            );
          })}
        </form>
      </div>
    </div>
  );
}