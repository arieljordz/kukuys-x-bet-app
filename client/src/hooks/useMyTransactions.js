import { useCallback, useEffect, useState } from "react";
import { getUserTransactions } from "../services/transactionService";

const useMyTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await getUserTransactions();
      setTransactions(
        [...(data || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
    } catch (err) {
      console.error("Failed to fetch transactions", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { transactions, loading, error, reload };
};

export default useMyTransactions;
