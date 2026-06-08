import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { useListProducts } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Search, Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";

const HISTORY_KEY = "boutique_search_history";
const MAX_HISTORY = 6;

function loadHistory(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(history: string[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {}
}

function addToHistory(term: string) {
  if (!term.trim()) return;
  const history = loadHistory().filter((h) => h !== term);
  saveHistory([term, ...history].slice(0, MAX_HISTORY));
}

interface Props {
  initialValue?: string;
  onSearch: (term: string) => void;
  className?: string;
}

export function SearchAutocomplete({ initialValue = "", onSearch, className }: Props) {
  const [query, setQuery] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<string[]>(loadHistory);
  const [, setLocation] = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Live suggestions — only fire when 2+ chars typed
  const { data: suggestions } = useListProducts(
    { search: query, limit: 5 },
    { query: { enabled: query.trim().length >= 2 } }
  );

  const commit = useCallback(
    (term: string) => {
      setQuery(term);
      setOpen(false);
      addToHistory(term);
      setHistory(loadHistory());
      onSearch(term);
    },
    [onSearch]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) commit(query.trim());
  };

  const handleClear = () => {
    setQuery("");
    onSearch("");
    inputRef.current?.focus();
  };

  const removeHistory = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = history.filter((h) => h !== term);
    saveHistory(next);
    setHistory(next);
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const hasSuggestions = query.trim().length >= 2 && (suggestions?.products.length ?? 0) > 0;
  const showHistory = !hasSuggestions && history.length > 0;
  const showDropdown = open && (hasSuggestions || showHistory);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            value={query}
            placeholder="Search products..."
            className="pl-9 pr-9"
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setOpen(false);
                inputRef.current?.blur();
              }
            }}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          {hasSuggestions && (
            <>
              <div className="px-3 pt-2 pb-1">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Suggestions
                </span>
              </div>
              {suggestions?.products.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent transition-colors text-left"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setLocation(`/products/${p.id}`);
                    setOpen(false);
                  }}
                >
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="w-9 h-9 rounded object-cover flex-shrink-0 border border-border"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded bg-muted flex-shrink-0 border border-border" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.category} · ${p.price.toFixed(2)}</p>
                  </div>
                </button>
              ))}
              <div className="border-t border-border mx-3 my-1" />
              <button
                type="button"
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent transition-colors text-sm text-primary font-medium"
                onMouseDown={(e) => {
                  e.preventDefault();
                  commit(query.trim());
                }}
              >
                <Search className="w-4 h-4" />
                Search for &ldquo;{query}&rdquo;
              </button>
            </>
          )}

          {showHistory && (
            <>
              <div className="px-3 pt-2 pb-1 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Recent Searches
                </span>
                <button
                  type="button"
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveHistory([]);
                    setHistory([]);
                  }}
                >
                  Clear all
                </button>
              </div>
              {history.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="w-full flex items-center gap-3 px-3 py-2 hover:bg-accent transition-colors text-left group"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commit(term);
                  }}
                >
                  <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="flex-1 text-sm">{term}</span>
                  <span
                    className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-muted transition-all"
                    onMouseDown={(e) => removeHistory(term, e)}
                  >
                    <X className="w-3 h-3 text-muted-foreground" />
                  </span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
