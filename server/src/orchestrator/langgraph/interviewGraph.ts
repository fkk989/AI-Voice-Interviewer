import { START, END, StateGraph } from "@langchain/langgraph";
import { getCheckpointer } from "./checkpointer";
import { InterviewGraphState, InterviewState } from "./interviewState";

// ── Nodes ─────────────────────────────────────────────────────────────────────
import { loadSessionNode } from "./nodes/loadSessionNode";
import { detectIntentNode } from "./nodes/detectIntentNode";
import { respondClarificationNode } from "./nodes/respondClarificationNode";
import { redirectNode } from "./nodes/redirectNode";
import { shortenQuestionNode } from "./nodes/shortenQuestionNode";
import { evaluateNode } from "./nodes/evaluateNode";
import { generateNextQuestionNode } from "./nodes/generateNextQuestionNode";
import { checkEndConditionNode } from "./nodes/checkEndConditionNode";

// ── Compiled graph singleton ──────────────────────────────────────────────────

let compiledGraph: ReturnType<typeof buildGraph> | null = null;

export async function getInterviewGraph() {
  if (compiledGraph) return compiledGraph;

  const checkpointer = await getCheckpointer();
  compiledGraph = buildGraph(checkpointer);

  return compiledGraph;
}

// ── Graph definition ──────────────────────────────────────────────────────────

function buildGraph(checkpointer: Awaited<ReturnType<typeof getCheckpointer>>) {
  const graph = new StateGraph(InterviewGraphState)

    // ── Register nodes ──────────────────────────────────────────────────
    .addNode("loadSession", loadSessionNode)
    .addNode("detectIntent", detectIntentNode)
    .addNode("respondClarification", respondClarificationNode)
    .addNode("redirect", redirectNode)
    .addNode("shortenQuestion", shortenQuestionNode)
    .addNode("evaluate", evaluateNode)
    .addNode("generateNextQuestion", generateNextQuestionNode)
    .addNode("checkEndCondition", checkEndConditionNode)

    // ── Entry point ─────────────────────────────────────────────────────
    .addEdge(START, "loadSession")
    .addEdge("loadSession", "detectIntent")

    // TODO: ADD END: __end__ for user mistakely say someting
    // ── Intent routing ──────────────────────────────────────────────────
    .addConditionalEdges("detectIntent", routeIntent, {
      clarification: "respondClarification",
      off_topic: "redirect",
      interrupted: "shortenQuestion",
      answer: "evaluate",
    })

    // ── Clarification + redirect end immediately ─────────────────────────
    .addEdge("respondClarification", END)
    .addEdge("redirect", END)
    .addEdge("shortenQuestion", END)

    // ── Answer flow ─────────────────────────────────────────────────────
    .addEdge("evaluate", "generateNextQuestion")
    .addEdge("generateNextQuestion", "checkEndCondition")

    // ── End condition routing ────────────────────────────────────────────
    .addConditionalEdges("checkEndCondition", routeEndCondition, {
      complete: END,
      continue: END, // both end — WebSocket handler reads isComplete flag
    });

  return graph.compile({ checkpointer });
}

// ── Routing functions ─────────────────────────────────────────────────────────
type IntentPossibleRoutes =
  | "clarification"
  | "off_topic"
  | "interrupted"
  | "answer";

function routeIntent(state: InterviewState): IntentPossibleRoutes {
  if (state.wasInterrupted) return "interrupted";
  if (state.intent === "clarification") return "clarification";
  if (state.intent === "off_topic") return "off_topic";
  return "answer";
}

function routeEndCondition(state: InterviewState): string {
  return state.isComplete ? "complete" : "continue";
}
