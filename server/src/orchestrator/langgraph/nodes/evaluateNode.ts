import { InterviewState } from "../interviewState";
import { evaluateAndGenerateNext } from "@app/services/llm/evaluator";

export async function evaluateNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  const result = await evaluateAndGenerateNext({
    sessionId: state.sessionId,
    currentQuestion: state.currentQuestion!,
    currentTopic: state.currentTopic!,
    candidateAnswer: state.candidateMessage,
    wasInterrupted: state.wasInterrupted,
    questionCount: state.questionCount,
    maxQuestions: state.maxQuestions,
    mustAskTopics: state.mustAskTopics,
    remainingTopics: state.remainingTopics,
    topicsCovered: state.topicsCovered,
    questionsCovered: state.questionsCovered,
    conversationSummary: state.conversationSummary,
    role: state.role,
    difficulty: state.difficulty,
  });

  // collect full next question text from stream
  let nextQuestionText = "";
  for await (const chunk of result.nextQuestion.stream) {
    nextQuestionText += chunk;
  }

  return {
    evaluation: result.evaluation,
    decision: result.decision,
    nextQuestionText,
    nextQuestionId: result.nextQuestion.questionId,
    nextTopic: result.nextQuestion.topic,
    isComplete: result.isComplete,
  };
}
