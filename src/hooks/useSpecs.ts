// src/hooks/useSpecs.ts
import { useState } from 'react';
import {
  generateSpec,
  confirmSpec,
  specChat,
  specEstimate,
  analyzeIntake,
  applyIntake,
} from '@/api/specs.api';

export function useSpecGenerate() {
  const [loading, setLoading] = useState(false);
  const [spec, setSpec] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = async (payload: {
    description: string;
    project_id?: string;
    budget_range?: { min: number; max: number };
    tech_stack?: string[];
    intake_result?: Record<string, unknown>;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const data = await generateSpec(payload);
      setSpec(data);
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || 'AI 生成失敗';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const confirm = async (specId: string) => {
    setLoading(true);
    try {
      const data = await confirmSpec(specId);
      setSpec(data);
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { generate, confirm, spec, loading, error };
}

export function useSpecChat() {
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: 'user' | 'ai'; content: string; suggestions?: string[] }>
  >([]);

  const send = async (message: string, context?: Record<string, unknown>) => {
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setLoading(true);
    try {
      const data = await specChat({ message, context });
      setMessages((prev) => [
        ...prev,
        {
          role: 'ai',
          content: data.reply,
          suggestions: data.suggestions,
        },
      ]);
      return data;
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { role: 'ai', content: '抱歉，AI 回覆失敗，請重試。' },
      ]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { send, messages, loading };
}

export function useSpecEstimate() {
  const [loading, setLoading] = useState(false);
  const [estimate, setEstimate] = useState<any>(null);

  const getEstimate = async (payload: {
    spec_id?: string;
    description?: string;
    complexity?: 'low' | 'medium' | 'high';
  }) => {
    setLoading(true);
    try {
      const data = await specEstimate(payload);
      setEstimate(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  return { getEstimate, estimate, loading };
}

export function useIntake() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyze = async (input: string, budget?: { min: number; max: number }) => {
    setLoading(true);
    try {
      const data = await analyzeIntake({ input, preferred_budget: budget });
      setResult(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const apply = async (intakeId: string) => {
    setLoading(true);
    try {
      const data = await applyIntake(intakeId);
      return data;
    } finally {
      setLoading(false);
    }
  };

  return { analyze, apply, result, loading };
}
