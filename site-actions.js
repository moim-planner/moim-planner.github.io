// Registers Moim Planner's operations. The bill math is not here: the planner asks toolgiv.
import { App } from "./script.js";

export function registerActions(actions) {
  actions.register({
    name: "get_plan",
    description: "Read the outing plan: title, date, members, each round's label, cost in won and number of attendees, the saved settlement and the plan version. Call it first in every turn that needs the plan.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.page.getState(),
  });
  actions.register({
    name: "set_rounds",
    description: "Call only when the visitor asks to change the rounds. Replaces all rounds and clears the saved settlement. Returns the new plan and version, or ok false with a reason.",
    effect: "write",
    inputSchema: {
      type: "object", additionalProperties: false, required: ["rounds"],
      properties: {
        rounds: {
          type: "array", minItems: 1, maxItems: 8, description: "Every round in order.",
          items: {
            type: "object", additionalProperties: false, required: ["total", "attendees"],
            properties: {
              label: { type: "string", maxLength: 40, description: "Round name." },
              total: { type: "number", minimum: 1, maximum: 100000000, description: "Cost in won." },
              attendees: { type: "integer", minimum: 1, maximum: 60, description: "How many attended." },
            },
          },
        },
      },
    },
    execute: (args) => App.page.setRounds(args),
  });
  actions.register({
    name: "save_settlement",
    description: "Save who pays what on the plan, using only numbers returned by toolgiv in this turn. Returns the plan, or ok false with a reason.",
    effect: "write",
    inputSchema: {
      type: "object", additionalProperties: false, required: ["lines", "treasurer_keeps", "source", "expectedVersion"],
      properties: {
        lines: {
          type: "array", minItems: 1, maxItems: 10, description: "One line per group of people who pay the same.",
          items: {
            type: "object", additionalProperties: false, required: ["who", "people", "each_pays"],
            properties: {
              who: { type: "string", maxLength: 80, description: "Which rounds they attended, such as Dinner + Drinks." },
              people: { type: "integer", minimum: 1, maximum: 60, description: "How many people pay this." },
              each_pays: { type: "number", minimum: 0, maximum: 100000000, description: "Won each, from toolgiv." },
            },
          },
        },
        treasurer_keeps: { type: "number", minimum: 0, maximum: 1000000, description: "Leftover in won, from toolgiv." },
        source: { type: "string", maxLength: 300, description: "toolgiv's Source line, word for word." },
        expectedVersion: { type: "integer", minimum: 1, description: "Plan version from website_get_plan in this turn." },
      },
    },
    execute: (args) => App.page.saveSettlement(args),
  });
}
