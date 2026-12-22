import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertTriangle, Phone, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import MenuHero from '@/components/menu/MenuHero';
import CategoryBar from '@/components/menu/CategoryBar';
import ItemCard from '@/components/menu/ItemCard';
import { siteConfig } from '@/data/siteConfig';
import { useDebounce } from '@/hooks/useDebounce';
import { useScrollSpy } from '@/hooks/useScrollSpy';
import { api } from '@/lib/api';
import { animateFilterTransition, animateScrollReveals } from '@/lib/motion';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [allItems, setAllItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const gridRef = useRef(null);

  const initialCategory = searchParams.get('category') || 'all';
  const [isolatedCategory, setIsolatedCategory] = useState(initialCategory);
  const [search, setSearch] = useState('');
  const [dietary, setDietary] = useState('all');
  const [sortBy, setSortBy] = useState('menu');
  const [onlyNew, setOnlyNew] = useState(false);

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setIsolatedCategory(paramCat);
      const controls = document.getElementById('menu-controls');
      if (controls) {
        const top = controls.getBoundingClientRect().top + window.scrollY - 60;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    }
  }, [searchParams]);

  const debouncedSearch = useDebounce(search, 180);

  const fetchMenu = useCallback(() => {
    setLoading(true);
    setLoadError('');
    return api
      .getMenu()
      .then((data) => {
        setCategories(data.categories || []);
        setAllItems(data.items || []);
      })
      .catch((err) => {
        setLoadError(err.message || 'Could not reach the menu API.');
        toast.error(err.message || 'Could not load menu');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const hasMountedFilterRef = useRef(false);

  useEffect(() => {
    if (loading || loadError) return;
    return animateScrollReveals(gridRef.current, '[data-reveal]', 0.05);
  }, [loading, loadError]);

  useEffect(() => {
    if (loading || loadError) return;
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }
    return animateFilterTransition(gridRef.current, '[data-filter-item]');
  }, [isolatedCategory, dietary, sortBy, onlyNew, debouncedSearch, loading, loadError]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const cat of categories) counts[cat.id] = 0;
    for (const item of allItems) {
      counts[item.category] = (counts[item.category] || 0) + 1;
    }
    return counts;
  }, [categories, allItems]);

  const categoryLabelById = useMemo(() => {
    const map = {};
    for (const cat of categories) map[cat.id] = cat.label;
    return map;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();

    return allItems.filter((item) => {
      if (isolatedCategory !== 'all' && item.category !== isolatedCategory) return false;
      if (dietary !== 'all' && item.dietary !== dietary) return false;
      if (onlyNew && !item.isNew) return false;
      if (q) {
        const hay = `${item.name} ${item.description} ${categoryLabelById[item.category] || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, isolatedCategory, dietary, onlyNew, debouncedSearch, categoryLabelById]);

  const isPriceFlatSort = sortBy === 'price-asc' || sortBy === 'price-desc';

  const sortedFlatItems = useMemo(() => {
    const copy = [...filteredItems];
    if (sortBy === 'price-asc') {
      return copy.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return copy.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'popular') {
      return copy.sort((a, b) => Number(Boolean(b.isPopular)) - Number(Boolean(a.isPopular)));
    }
    return copy;
  }, [filteredItems, sortBy]);

  const groupedSections = useMemo(() => {
    if (isPriceFlatSort) return [];

    return categories
      .map((cat) => {
        const itemsInCat = sortedFlatItems.filter((item) => item.category === cat.id);
        return { ...cat, items: itemsInCat };
      })
      .filter((section) => section.items.length > 0);
  }, [categories, sortedFlatItems, isPriceFlatSort]);

  const visibleSectionIds = useMemo(
    () => (isolatedCategory === 'all' && !isPriceFlatSort ? groupedSections.map((s) => s.id) : []),
    [isolatedCategory, isPriceFlatSort, groupedSections]
  );

  const [scrollSpyId, setScrollSpyId] = useScrollSpy(visibleSectionIds, 210);

  const scrollToElement = (el) => {
    if (!el) return;
    const headerOffset = 188;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const handleBrowseMenu = () => {
    const controls = document.getElementById('menu-controls');
    if (controls) {
      const top = controls.getBoundingClientRect().top + window.scrollY - 62;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const handleSelectCategory = (catId) => {
    if (catId === 'all') {
      setIsolatedCategory('all');
      handleBrowseMenu();
      return;
    }

    if (isolatedCategory === 'all' && !isPriceFlatSort) {
      const targetSection = document.getElementById(`section-${catId}`);
      if (targetSection) {
        setScrollSpyId(catId);
        scrollToElement(targetSection);
        return;
      }
    }

    // Isolate when user is in isolated mode, price-sorted view, or section isn't visible under current filters
    setIsolatedCategory(catId);
    handleBrowseMenu();
  };

  const resetFilters = () => {
    setIsolatedCategory('all');
    setSearch('');
    setDietary('all');
    setSortBy('menu');
    setOnlyNew(false);
    if (searchParams.has('category')) {
      setSearchParams({});
    }
  };

  const hasActiveFilters =
    isolatedCategory !== 'all' ||
    search.trim() !== '' ||
    dietary !== 'all' ||
    sortBy !== 'menu' ||
    onlyNew;

  return (
    <div className="space-y-7">
      <MenuHero totalItems={allItems.length || 22} onBrowseMenu={handleBrowseMenu} />

      <CategoryBar
        categories={categories}
        categoryCounts={categoryCounts}
        totalCount={allItems.length || 22}
        activeCategory={isolatedCategory}
        scrollSpyId={scrollSpyId}
        onSelectCategory={handleSelectCategory}
        search={search}
        onSearchChange={setSearch}
        dietary={dietary}
        onDietaryChange={setDietary}
        sortBy={sortBy}
        onSortChange={setSortBy}
        onlyNew={onlyNew}
        onToggleOnlyNew={() => setOnlyNew((prev) => !prev)}
      />

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E2D4C0] bg-[#F1E8DA] px-3.5 py-2 text-xs">
          <span className="font-mono font-semibold tabular-nums text-[#171311]">
            Showing {filteredItems.length} of {allItems.length} items
            {isolatedCategory !== 'all'
              ? ` in ${categoryLabelById[isolatedCategory] || isolatedCategory}`
              : ''}
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-bold text-[#D92D20] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Reset Filters
          </button>
        </div>
      )}

      {/* Menu Content */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="diner-card space-y-3 rounded-xl p-3.5">
              <Skeleton className="aspect-[4/3] w-full rounded-lg bg-[#E2D4C0]/60" />
              <Skeleton className="h-5 w-2/3 bg-[#E2D4C0]/70" />
              <Skeleton className="h-3.5 w-full bg-[#E2D4C0]/50" />
              <div className="flex items-center justify-between pt-2">
                <Skeleton className="h-5 w-14 bg-[#E2D4C0]/70" />
                <Skeleton className="h-11 w-24 rounded-md bg-[#E2D4C0]/70" />
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="diner-card flex flex-col items-center rounded-2xl p-8 text-center">
          <AlertTriangle className="h-8 w-8 text-[#D92D20]" />
          <p className="mt-3 font-display text-xl font-extrabold text-[#171311]">
            Menu temporarily unavailable
          </p>
          <p className="mt-1 max-w-md text-sm text-[#5C5148]">
            {loadError} You can retry below or call our kitchen directly to order.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={fetchMenu}
              className="diner-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#171311]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry Loading Menu
            </button>
            <a
              href={siteConfig.telHref}
              className="diner-btn inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D92D20] px-4 py-2 text-xs font-extrabold text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              Call {siteConfig.phoneDisplay}
            </a>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="diner-card rounded-2xl p-10 text-center">
          <p className="font-display text-xl font-extrabold text-[#171311]">
            No dishes match your filter
          </p>
          <p className="mt-1 text-sm text-[#5C5148]">
            Try clearing your search or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="diner-btn mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#171311]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Show Full Menu
          </button>
        </div>
      ) : isPriceFlatSort ? (
        <section ref={gridRef} className="space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#E2D4C0] pb-2.5">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#171311]">
                {sortBy === 'price-asc' ? 'Lowest Price First' : 'Highest Price First'}
              </h2>
              <span className="rounded-md border border-[#171311] bg-[#F5A623] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#171311]">
                {sortedFlatItems.length}
              </span>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sortedFlatItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                categoryLabel={categoryLabelById[item.category]}
              />
            ))}
          </div>
        </section>
      ) : (
        <div ref={gridRef} className="space-y-10">
          {groupedSections.map((section) => (
            <section
              key={section.id}
              id={`section-${section.id}`}
              className="scroll-mt-44 space-y-4"
            >
              <div data-reveal className="flex items-center justify-between gap-3 border-b border-[#E2D4C0] pb-2.5">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#171311]">
                    {section.label}
                  </h2>
                  <span className="rounded-md border border-[#171311] bg-[#F1E8DA] px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-[#171311]">
                    {section.items.length}
                  </span>
                </div>

                {isolatedCategory === 'all' ? (
                  <button
                    type="button"
                    onClick={() => setIsolatedCategory(section.id)}
                    className="font-mono text-[11px] font-semibold text-[#5C5148] hover:text-[#D92D20] hover:underline"
                  >
                    Isolate {section.label} →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsolatedCategory('all')}
                    className="font-mono text-[11px] font-semibold text-[#D92D20] hover:underline"
                  >
                    ← View All Sections
                  </button>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {section.items.map((item) => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
