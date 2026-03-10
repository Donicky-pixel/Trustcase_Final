// src/hooks/useContracts.ts
import { useState, useEffect } from 'react';
import {
  generateContract,
  signContract,
  getContract,
  getContractByProject,
  listMyContracts,
} from '@/api/contracts.api';

export function useContract(contractId?: string) {
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!contractId) return;
    setLoading(true);
    getContract(contractId)
      .then(setContract)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [contractId]);

  return { contract, loading, error, setContract };
}

export function useProjectContract(projectId?: string) {
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId) return;
    setLoading(true);
    getContractByProject(projectId)
      .then(setContract)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [projectId]);

  const generate = async (terms?: Record<string, unknown>) => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await generateContract(projectId, terms);
      setContract(data);
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || '合約生成失敗';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const sign = async () => {
    if (!contract?.id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await signContract(contract.id);
      setContract(data);
      return data;
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || err.message || '簽署失敗';
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { contract, generate, sign, loading, error };
}

export function useMyContracts(status?: string) {
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listMyContracts({ status })
      .then((res) => setContracts(res.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [status]);

  return { contracts, loading };
}
