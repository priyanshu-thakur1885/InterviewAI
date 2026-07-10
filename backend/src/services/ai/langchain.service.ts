import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { AIMessage, HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import { z } from 'zod';

let chatModel: ChatGoogleGenerativeAI | null = null;

const JSON_RESPONSE_RULES = `
You must respond with ONLY valid JSON.
Do not include markdown code fences, explanations, or any text outside the JSON object.
Use double quotes for all keys and string values.
Use null for missing optional string fields and empty arrays [] for missing lists.`;

const JSON_RETRY_RULES = `
Your previous response was not valid JSON or did not match the required schema.
Return ONLY a corrected JSON object. No markdown, no commentary, no code fences.`;

function getChatModel(): ChatGoogleGenerativeAI {
  if (!chatModel) {
    chatModel = new ChatGoogleGenerativeAI({
      apiKey: env.GOOGLE_API_KEY,
      model: env.GEMINI_MODEL,
      temperature: 0.2,
      maxOutputTokens: 8192,
    });
  }
  return chatModel;
}

function zodTypeToJsonShape(schema: z.ZodTypeAny): unknown {
  if (schema instanceof z.ZodNullable || schema instanceof z.ZodOptional) {
    return zodTypeToJsonShape(schema._def.innerType as z.ZodTypeAny);
  }
  if (schema instanceof z.ZodString) return 'string';
  if (schema instanceof z.ZodNumber) return 'number';
  if (schema instanceof z.ZodBoolean) return 'boolean';
  if (schema instanceof z.ZodArray) {
    return [zodTypeToJsonShape(schema._def.type as z.ZodTypeAny)];
  }
  if (schema instanceof z.ZodObject) {
    const shape = schema._def.shape() as Record<string, z.ZodTypeAny>;
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(shape)) {
      result[key] = zodTypeToJsonShape(value);
    }
    return result;
  }
  return 'unknown';
}

function buildJsonSchemaInstruction(schema: z.ZodTypeAny): string {
  const shape = JSON.stringify(zodTypeToJsonShape(schema), null, 2);
  return `${JSON_RESPONSE_RULES}

The JSON object must match this exact structure (types shown as examples):
${shape}`;
}

function extractMessageText(message: AIMessage): string {
  const { content } = message;
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object' && 'text' in part) {
          return String((part as { text: string }).text);
        }
        return '';
      })
      .join('');
  }
  return String(content);
}

function extractJsonFromText(text: string): unknown {
  const trimmed = text.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // fall through
  }

  const codeBlockMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (codeBlockMatch) {
    return JSON.parse(codeBlockMatch[1].trim());
  }

  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) {
    return JSON.parse(trimmed.slice(start, end + 1));
  }

  throw new Error('No valid JSON object found in model response');
}

function formatZodErrors(error: z.ZodError): string {
  return error.errors.map((e) => `${e.path.join('.') || 'root'}: ${e.message}`).join('; ');
}

function isParseOrValidationError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.message.includes('Schema validation failed') ||
    error.message.includes('No valid JSON object found') ||
    error.message.includes('JSON')
  );
}

function toAiAppError(error: unknown): AppError {
  const message = error instanceof Error ? error.message : String(error);

  if (message.includes('429') || message.toLowerCase().includes('quota')) {
    return new AppError(
      'Gemini API rate limit reached. Please wait a minute and try again, or check your API quota.',
      429
    );
  }

  if (message.includes('401') || message.toLowerCase().includes('api key')) {
    return new AppError('Invalid or missing Gemini API key. Check GOOGLE_API_KEY in backend .env.', 503);
  }

  return new AppError(`AI request failed: ${message}`, 502);
}

async function invokeModel(systemPrompt: string, humanPrompt: string): Promise<string> {
  const model = getChatModel();
  const response = await model.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(humanPrompt),
  ]);
  return extractMessageText(response as AIMessage);
}

function parseAndValidate<T extends z.ZodTypeAny>(
  rawText: string,
  schema: T
): z.infer<T> {
  const parsed = extractJsonFromText(rawText);
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`Schema validation failed: ${formatZodErrors(result.error)}`);
  }
  return result.data;
}

export async function invokeStructured<T extends z.ZodTypeAny>(
  systemPrompt: string,
  humanPrompt: string,
  schema: T
): Promise<z.infer<T>> {
  const schemaInstruction = buildJsonSchemaInstruction(schema);
  const fullSystemPrompt = `${systemPrompt}\n\n${schemaInstruction}`;

  try {
    const rawText = await invokeModel(fullSystemPrompt, humanPrompt);
    return parseAndValidate(rawText, schema);
  } catch (firstError) {
    if (!isParseOrValidationError(firstError)) {
      throw toAiAppError(firstError);
    }

    const retrySystemPrompt = `${fullSystemPrompt}\n\n${JSON_RETRY_RULES}`;
    const retryHumanPrompt = [
      humanPrompt,
      '',
      'Previous error:',
      firstError instanceof Error ? firstError.message : 'Invalid JSON response',
    ].join('\n');

    try {
      const retryRawText = await invokeModel(retrySystemPrompt, retryHumanPrompt);
      return parseAndValidate(retryRawText, schema);
    } catch (retryError) {
      if (!isParseOrValidationError(retryError)) {
        throw toAiAppError(retryError);
      }

      console.error('========== AI ERROR ==========');
      console.error(retryError);
      console.error('==============================');

      const message =
        retryError instanceof Error
          ? retryError.message
          : 'Failed to parse structured response from Gemini';

      throw new AppError(`AI response parsing failed: ${message}`, 502);
    }
  }
}