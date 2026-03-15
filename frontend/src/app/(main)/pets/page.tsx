"use client";

import React, { useState, useEffect, useTransition } from "react";
import { PawPrint, Loader2 } from "lucide-react";
import PetCard from "@/components/pet/PetCard";
import PetFiltersComponent from "@/components/pet/PetFilters";
import Button from "@/components/ui/Button";
import { getPets } from "@/actions/pets";
import type { Pet, PetFilters } from "@/types/database";

export default function PetsPage() {
  const [pets, setPets] = useState<Pet[]>([]);
  const [filters, setFilters] = useState<PetFilters>({});
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [initialLoading, setInitialLoading] = useState(true);
  const limit = 12;

  const fetchPets = (newFilters?: PetFilters, newPage = 1, append = false) => {
    startTransition(async () => {
      const { data, count } = await getPets(newFilters || filters, newPage, limit);
      if (append) {
        setPets((prev) => [...prev, ...(data as Pet[])]);
      } else {
        setPets(data as Pet[]);
      }
      setTotalCount(count);
      setPage(newPage);
      setInitialLoading(false);
    });
  };

  useEffect(() => {
    fetchPets();
  }, []);

  const handleFiltersChange = (newFilters: PetFilters) => {
    setFilters(newFilters);
    fetchPets(newFilters, 1, false);
  };

  const handleLoadMore = () => {
    fetchPets(filters, page + 1, true);
  };

  const hasMore = pets.length < totalCount;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">浏览宠物</h1>
        <p className="text-muted">
          发现正在等待一个温暖家庭的可爱毛孩子们
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8">
        <PetFiltersComponent filters={filters} onFiltersChange={handleFiltersChange} />
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted">
          共找到 <strong className="text-foreground">{totalCount}</strong> 只宠物
        </p>
      </div>

      {/* Pet Grid */}
      {initialLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : pets.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {pets.map((pet, index) => (
              <PetCard key={pet.id} pet={pet} index={index} />
            ))}
          </div>

          {/* Load More */}
          {hasMore && (
            <div className="text-center mt-10">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                loading={isPending}
              >
                加载更多
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 bg-surface rounded-2xl border border-border">
          <PawPrint size={48} className="mx-auto text-muted mb-4" />
          <h3 className="text-lg font-semibold mb-2">没有找到匹配的宠物</h3>
          <p className="text-muted">试试调整筛选条件</p>
        </div>
      )}
    </div>
  );
}
