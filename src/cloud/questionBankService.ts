import { rpc, poll } from './client';
import { QuestionItem, QuestionDifficulty, QuestionStatus, QuestionType } from '../types/question';
import { TOPIC_QUESTION_BANKS, PracticeQuestion, MultipleChoiceQuestion, TrueFalseQuestion } from '../data/practiceQuestionsData';
import { GENETICS_TOPICS, getEquivalentTopicIds } from '../data/topicsData';

const LOCAL_STORAGE_KEY = 'biogen10_central_questions_v2';

/**
 * Converts initial predefined topic question banks into standard QuestionItem array
 */
export function buildInitialQuestions(): QuestionItem[] {
  const khoi = (id: string) => (id.startsWith('b12_') ? 12 : id.startsWith('b11_') ? 11 : 10);
  const allQuestions: QuestionItem[] = [];

  Object.entries(TOPIC_QUESTION_BANKS).forEach(([topicId, bank]) => {
    // 1. Multiple choice
    bank.multipleChoice.forEach((q, index) => {
      allQuestions.push({
        id: q.id || `${topicId}_mcq_${index + 1}`,
        topicId: topicId,
        question: q.question,
        type: 'mcq',
        options: q.options.map((optText, optIdx) => ({
          id: `opt_${optIdx}`,
          text: optText,
          isCorrect: optIdx === q.correctAnswer
        })),
        correctAnswer: `opt_${q.correctAnswer}`,
        explanation: q.explanation || `Lời giải theo SGK Sinh học ${khoi(topicId)} (KNTT).`,
        difficulty: (index % 3 === 0 ? 'easy' : index % 3 === 1 ? 'medium' : 'hard') as QuestionDifficulty,
        language: 'vi',
        createdBy: 'to_chuyen_mon',
        createdByName: `Soạn theo SGK Sinh học ${khoi(topicId)}`,
        status: 'draft',
        createdAt: new Date(Date.now() - (index * 3600000)).toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    // 2. True / False
    bank.trueFalse.forEach((q, index) => {
      allQuestions.push({
        id: q.id || `${topicId}_tf_${index + 1}`,
        topicId: topicId,
        question: q.question,
        type: 'true_false',
        options: [
          { id: 'opt_true', text: 'Đúng', isCorrect: q.correctAnswer === true },
          { id: 'opt_false', text: 'Sai', isCorrect: q.correctAnswer === false }
        ],
        correctAnswer: q.correctAnswer ? 'opt_true' : 'opt_false',
        explanation: q.explanation || 'Phân tích tính đúng/sai của nhận định.',
        difficulty: (index % 2 === 0 ? 'easy' : 'medium') as QuestionDifficulty,
        language: 'vi',
        createdBy: 'to_chuyen_mon',
        createdByName: `Soạn theo SGK Sinh học ${khoi(topicId)}`,
        status: 'draft',
        createdAt: new Date(Date.now() - (index * 3600000)).toISOString(),
        updatedAt: new Date().toISOString()
      });
    });
  });

  return allQuestions;
}

// In-memory cache
let inMemoryQuestions: QuestionItem[] = (() => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn('Could not read cached questions from local storage:', e);
  }
  return buildInitialQuestions();
})();

/**
 * Get all current questions synchronously from memory/cache
 */
export function getCachedQuestions(): QuestionItem[] {
  return inMemoryQuestions;
}

/**
 * Updates memory and local storage cache
 */
function updateMemoryCache(questions: QuestionItem[]) {
  inMemoryQuestions = questions;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(questions));
  } catch (e) {
    console.warn('Could not persist questions to local storage:', e);
  }
}

export function subscribeToQuestionBank(
  onUpdate: (questions: QuestionItem[]) => void,
  _onError?: (err: Error) => void
): () => void {
  const load = async () => {
    try {
      const d = await rpc<{ questions: QuestionItem[] }>('questions.list');
      if (!d.questions.length) { onUpdate(inMemoryQuestions); return; }
      const list = [...d.questions].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      updateMemoryCache(list); onUpdate(list);
    } catch { onUpdate(inMemoryQuestions); }
  };
  void load();
  return poll(() => void load());
}

/** Chỉ admin/GV đã duyệt ghi được (máy chủ chặn); seed không ghi đè câu đã sửa. */
export async function seedInitialQuestionsToCloud(): Promise<void> {
  try { await rpc('questions.seed', { questions: buildInitialQuestions() }); }
  catch (e: any) { console.warn('Không seed được câu hỏi (cần quyền GV/admin):', e.message); }
}

export async function saveQuestionToCloud(question: QuestionItem): Promise<boolean> {
  const updatedItem: QuestionItem = { ...question, updatedAt: new Date().toISOString() };
  const idx = inMemoryQuestions.findIndex(q => q.id === question.id);
  const list = idx >= 0 ? inMemoryQuestions.map((q, i) => i === idx ? updatedItem : q) : [updatedItem, ...inMemoryQuestions];
  updateMemoryCache(list);
  await rpc('questions.save', { question: updatedItem });
  return true;
}

export async function deleteQuestionFromCloud(questionId: string): Promise<boolean> {
  updateMemoryCache(inMemoryQuestions.filter(q => q.id !== questionId));
  await rpc('questions.delete', { id: questionId });
  return true;
}

/**
 * Helper to convert a QuestionItem into a MultipleChoiceQuestion or TrueFalseQuestion
 * suitable for the student practice page (TopicDetailPage).
 */
export function convertQuestionItemToPracticeQuestion(q: QuestionItem): PracticeQuestion | null {
  if (q.type === 'mcq') {
    // Find correct index
    let correctIndex = 0;
    if (typeof q.correctAnswer === 'string') {
      if (q.correctAnswer.startsWith('opt_')) {
        const parsed = parseInt(q.correctAnswer.replace('opt_', ''), 10);
        if (!isNaN(parsed)) correctIndex = parsed;
      } else {
        const found = q.options.findIndex(opt => opt.id === q.correctAnswer || opt.text === q.correctAnswer);
        if (found >= 0) correctIndex = found;
      }
    }

    // Ensure options have A., B., C., D. prefix if not already present
    const cleanOptions = q.options.map((opt, idx) => {
      const letters = ['A. ', 'B. ', 'C. ', 'D. '];
      const trimmed = opt.text.trim();
      if (/^[A-D]\.\s*/i.test(trimmed)) {
        return trimmed;
      }
      return `${letters[idx] || ''}${trimmed}`;
    });

    const mcq: MultipleChoiceQuestion = {
      id: q.id,
      type: 'multiple_choice',
      question: q.question,
      options: cleanOptions,
      correctAnswer: correctIndex,
      explanation: q.explanation || 'Lời giải chi tiết.'
    };
    return mcq;
  } else if (q.type === 'true_false') {
    let isCorrectTrue = true;
    if (typeof q.correctAnswer === 'string') {
      if (q.correctAnswer === 'opt_false' || q.correctAnswer.toLowerCase() === 'sai' || q.correctAnswer === 'false') {
        isCorrectTrue = false;
      }
    }

    const tf: TrueFalseQuestion = {
      id: q.id,
      type: 'true_false',
      question: q.question,
      correctAnswer: isCorrectTrue,
      explanation: q.explanation || 'Phân tích nhận định.'
    };
    return tf;
  }

  return null;
}

/**
 * Gets randomized practice questions directly from the Central Question Bank
 * for a specific topic (strictly 7 MCQs + 3 True/False, or proportional based on bank).
 */
export function getPracticeQuestionsFromBank(topicId: string): PracticeQuestion[] {
  const allowedTopicIds = getEquivalentTopicIds(topicId);

  // Filter questions by topic and published status
  const topicQuestions = inMemoryQuestions.filter(
    q => allowedTopicIds.includes(q.topicId) && (q.status === 'published' || q.status === 'approved')
  );

  const mcqs = topicQuestions.filter(q => q.type === 'mcq');
  const tfs = topicQuestions.filter(q => q.type === 'true_false');

  // Shuffle
  const shuffledMcqs = [...mcqs].sort(() => 0.5 - Math.random());
  const shuffledTfs = [...tfs].sort(() => 0.5 - Math.random());

  // Pick up to 7 MCQs and 3 True/False
  const selectedMcqs = shuffledMcqs.slice(0, 7);
  const selectedTfs = shuffledTfs.slice(0, 3);

  const result: PracticeQuestion[] = [];
  selectedMcqs.forEach(q => {
    const converted = convertQuestionItemToPracticeQuestion(q);
    if (converted) result.push(converted);
  });

  selectedTfs.forEach(q => {
    const converted = convertQuestionItemToPracticeQuestion(q);
    if (converted) result.push(converted);
  });

  // If the bank has fewer than 5 questions for this topic, fallback to default topic bank
  if (result.length < 5) {
    for (const tid of allowedTopicIds) {
      if (TOPIC_QUESTION_BANKS[tid]) {
        const fallbackBank = TOPIC_QUESTION_BANKS[tid];
        const addedMcqs = fallbackBank.multipleChoice.slice(0, 7);
        const addedTfs = fallbackBank.trueFalse.slice(0, 3);
        result.push(...addedMcqs, ...addedTfs);
        if (result.length >= 10) break;
      }
    }
  }

  return result;
}
