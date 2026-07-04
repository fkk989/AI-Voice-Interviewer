import { InterviewState } from "../interviewState";
import { InterviewSessionModel } from "@models/interview-session.model";

export async function checkEndConditionNode(
  state: InterviewState,
): Promise<Partial<InterviewState>> {
  const isComplete =
    state.isComplete ||
    state.questionCount + 1 >= state.maxQuestions ||
    state.remainingTopics.length === 0;

  // checking which value trggred interview completion
  // console.log("state.isComplete: ", state.isComplete);
  // console.log(
  //   "state.questionCount + 1 >= state.maxQuestions: ",
  //   state.questionCount + 1 >= state.maxQuestions,
  // );
  // console.log(
  //   "state.remainingTopics.length === 0: ",
  //   state.remainingTopics.length === 0,
  // );

  if (isComplete) {
    await InterviewSessionModel.findByIdAndUpdate(state.sessionId, {
      status: "COMPLETED",
      questionCount: state.questionCount + 1,
      topicCovered: state.currentTopic,
      topicsCovered: state.topicsCovered,
      remainingTopics: state.remainingTopics,
      endedAt: new Date(),
    });
  } else {
    await InterviewSessionModel.findByIdAndUpdate(state.sessionId, {
      questionCount: state.questionCount + 1,
      topicCovered: state.currentTopic,
      topicsCovered: state.topicsCovered,
      remainingTopics: state.remainingTopics,
    });
  }

  return {
    isComplete,
    wasInterrupted: false,
  };
}
