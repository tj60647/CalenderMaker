/**
 * Agent Configuration
 * 
 * Which model the assistant uses, and what we tell people about it.
 * 
 * @author Thomas J McLeish
 * @license MIT
 * @created 2026-01-26
 */

import { SYSTEM_PROMPT_V1 } from './prompts/system-v1';

export const AGENT_CONFIG = {
  name: "TimeTwin Assistant",
  model: "z-ai/glm-5.3:free",
  // zdr means "zero data retention": OpenRouter only uses a provider that keeps
  // no copy of what people write. If none is free at that moment, the request
  // fails instead of going somewhere that keeps a copy.
  provider: { zdr: true },
  modelCard: {
    description: "GLM-5.3 is an open model from Z.ai that can use tools. TimeTwin reaches its free version through OpenRouter, and asks for a provider that keeps no copy of the conversation.",
    contextWindow: 1048576,
    provider: "Z.ai, through OpenRouter",
    pricing: {
      input: "Free",
      output: "Free"
    }
  },
  baseSystemPrompt: SYSTEM_PROMPT_V1,
};
