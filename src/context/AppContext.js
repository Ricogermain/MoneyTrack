// src/context/AppContext.js
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Keys ───────────────────────────────────────────────────────────────────
const STORAGE_KEYS = {
  USER: '@moneytrack_user',
  TRANSACTIONS: '@moneytrack_transactions',
  CURRENT_USER_ID: '@moneytrack_current_user_id',
};

// ─── Initial state ───────────────────────────────────────────────────────────
const initialState = {
  user: null,
  transactions: [],
  isAuthenticated: false,
  isLoading: true,
};

// ─── Reducer ─────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'LOGIN':
      return { ...state, user: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false, transactions: [] };
    case 'SET_TRANSACTIONS':
      return { ...state, transactions: action.payload };
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'UPDATE_USER':
      return { ...state, user: { ...state.user, ...action.payload } };
    default:
      return state;
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function hashPassword(password) {
  // Simple hash for demo — use bcrypt in production
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return hash.toString(16);
}

// ─── Context ─────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Restore session on mount ──────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const currentUserId = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
        if (currentUserId) {
          const usersRaw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
          const users = usersRaw ? JSON.parse(usersRaw) : [];
          const user = users.find((u) => u.id === currentUserId);
          if (user) {
            dispatch({ type: 'LOGIN', payload: user });
            const txRaw = await AsyncStorage.getItem(`@transactions_${currentUserId}`);
            dispatch({ type: 'SET_TRANSACTIONS', payload: txRaw ? JSON.parse(txRaw) : [] });
          }
        }
      } catch (e) {
        console.warn('Session restore error:', e);
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    })();
  }, []);

  // ── Persist transactions when they change ─────────────────────────────────
  useEffect(() => {
    if (state.user) {
      AsyncStorage.setItem(
        `@transactions_${state.user.id}`,
        JSON.stringify(state.transactions)
      ).catch(console.warn);
    }
  }, [state.transactions, state.user]);

  // ─── Auth actions ─────────────────────────────────────────────────────────
  const register = async ({ name, email, password, currency = 'Ar', monthlyBudget = 0 }) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    const users = usersRaw ? JSON.parse(usersRaw) : [];
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Un compte avec cet email existe déjà.');
    }
    const newUser = {
      id: generateId(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash: hashPassword(password),
      currency,
      monthlyBudget: parseFloat(monthlyBudget) || 0,
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify([...users, newUser]));
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, newUser.id);
    dispatch({ type: 'LOGIN', payload: newUser });
    dispatch({ type: 'SET_TRANSACTIONS', payload: [] });
  };

  const login = async ({ email, password }) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    const users = usersRaw ? JSON.parse(usersRaw) : [];
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) throw new Error('Aucun compte trouvé avec cet email.');
    if (user.passwordHash !== hashPassword(password)) throw new Error('Mot de passe incorrect.');
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, user.id);
    const txRaw = await AsyncStorage.getItem(`@transactions_${user.id}`);
    dispatch({ type: 'LOGIN', payload: user });
    dispatch({ type: 'SET_TRANSACTIONS', payload: txRaw ? JSON.parse(txRaw) : [] });
  };

  const logout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_USER_ID);
    dispatch({ type: 'LOGOUT' });
  };

  const updateUser = async (updates) => {
    const usersRaw = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    const users = usersRaw ? JSON.parse(usersRaw) : [];
    const updated = users.map((u) => (u.id === state.user.id ? { ...u, ...updates } : u));
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    dispatch({ type: 'UPDATE_USER', payload: updates });
  };

  // ─── Transaction actions ──────────────────────────────────────────────────
  const addTransaction = (tx) => {
    const newTx = { ...tx, id: generateId(), createdAt: new Date().toISOString() };
    dispatch({ type: 'ADD_TRANSACTION', payload: newTx });
    return newTx;
  };

  const deleteTransaction = (id) => dispatch({ type: 'DELETE_TRANSACTION', payload: id });

  const updateTransaction = (tx) => dispatch({ type: 'UPDATE_TRANSACTION', payload: tx });

  // ─── Computed values ──────────────────────────────────────────────────────
  const getTotalIncome = (transactions = state.transactions) =>
    transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const getTotalExpense = (transactions = state.transactions) =>
    transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const getBalance = (transactions = state.transactions) =>
    getTotalIncome(transactions) - getTotalExpense(transactions);

  const getThisMonthTransactions = () => {
    const now = new Date();
    return state.transactions.filter((t) => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
  };

  const getBudgetProgress = () => {
    if (!state.user?.monthlyBudget || state.user.monthlyBudget <= 0) return null;
    const monthExpenses = getTotalExpense(getThisMonthTransactions());
    return {
      spent: monthExpenses,
      budget: state.user.monthlyBudget,
      percent: Math.min((monthExpenses / state.user.monthlyBudget) * 100, 100),
      isOver: monthExpenses > state.user.monthlyBudget,
    };
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        register,
        login,
        logout,
        updateUser,
        addTransaction,
        deleteTransaction,
        updateTransaction,
        getTotalIncome,
        getTotalExpense,
        getBalance,
        getThisMonthTransactions,
        getBudgetProgress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
