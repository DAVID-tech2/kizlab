import { createContext, useContext, useEffect, useState } from 'react';

const QuoteContext = createContext(null);

export function QuoteProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kizlab_quote_cart') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('kizlab_quote_cart', JSON.stringify(items));
  }, [items]);

  function addToQuote(product) {
    setItems((prev) => {
      const existing = prev.find((i) => i.docId === product.docId);
      if (existing) {
        return prev.map((i) => (i.docId === product.docId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          docId: product.docId,
          name: product.name,
          model: product.model || '',
          category: product.category || '',
          imageUrl: product.imageUrl || null,
          qty: 1,
        },
      ];
    });
  }

  function removeFromQuote(docId) {
    setItems((prev) => prev.filter((i) => i.docId !== docId));
  }

  function updateQty(docId, qty) {
    if (qty <= 0) return removeFromQuote(docId);
    setItems((prev) => prev.map((i) => (i.docId === docId ? { ...i, qty } : i)));
  }

  function clearQuote() {
    setItems([]);
  }

  function isInQuote(docId) {
    return items.some((i) => i.docId === docId);
  }

  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <QuoteContext.Provider
      value={{
        items,
        totalCount,
        drawerOpen,
        setDrawerOpen,
        addToQuote,
        removeFromQuote,
        updateQty,
        clearQuote,
        isInQuote,
      }}
    >
      {children}
    </QuoteContext.Provider>
  );
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) throw new Error('useQuote must be used within QuoteProvider');
  return ctx;
}
