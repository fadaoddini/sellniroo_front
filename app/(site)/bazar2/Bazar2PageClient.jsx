'use client'

import React, { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import Bazar2ListingContent from '@/components/marketplace/Bazar2ListingContent'

export default function Bazar2PageClient() {
  const searchParams = useSearchParams()
  const initial = useMemo(
    () => ({
      q: searchParams?.get('q') || '',
      brand: searchParams?.get('brand') || '',
      sort: searchParams?.get('sort') || 'newest',
      offers: searchParams?.get('offers') || 'all',
      price_min: searchParams?.get('price_min') || '',
      price_max: searchParams?.get('price_max') || '',
      year_min: searchParams?.get('year_min') || '',
      year_max: searchParams?.get('year_max') || '',
      cols: searchParams?.get('cols') || '4',
    }),
    [searchParams],
  )

  return <Bazar2ListingContent initial={initial} />
}
