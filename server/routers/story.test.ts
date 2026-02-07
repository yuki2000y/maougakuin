import { describe, expect, it, vi } from "vitest";
import { appRouter } from "../routers";
import type { TrpcContext } from "../_core/context";

// Mock the invokeLLM function
vi.mock("../server/_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [
      {
        message: {
          content: `魔王学院の広大な敷地を包む朝霧が、陽光に溶けていく。ギルベアは、学院の最上階に位置する自室の窓辺に立っていた。2000年の時を経て、この学院は魔族と人間が共存する学びの場として機能している。

\`\`\`json
{
  "story": "魔王学院の広大な敷地を包む朝霧が、陽光に溶けていく。ギルベアは、学院の最上階に位置する自室の窓辺に立っていた。",
  "choices": [
    {"text": "学園の朝礼に向かう", "description": "学園の朝礼に参加する"},
    {"text": "アノス様を探す", "description": "魔王様の居場所を探す"},
    {"text": "創世の魔眼で周囲を解析する", "description": "周囲の魔力を完全に解析する"}
  ],
  "location": "魔王学院・ギルベアの自室",
  "magicCostHint": 100
}
\`\`\``,
        },
      },
    ],
  })),
}));

function createContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("story router", () => {
  it("should have story router registered", () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    expect(caller.story).toBeDefined();
    expect(caller.story.generateStory).toBeDefined();
    expect(caller.story.generateChoices).toBeDefined();
  });

  it("story.generateStory should be callable", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Just verify the procedure exists and is callable
    expect(typeof caller.story.generateStory).toBe("function");
  });

  it("story.generateChoices should be callable", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);

    // Just verify the procedure exists and is callable
    expect(typeof caller.story.generateChoices).toBe("function");
  });
});
