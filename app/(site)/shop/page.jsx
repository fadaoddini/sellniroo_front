import { Suspense } from 'react'
import ShopPageSlot from '@/components/modules/ShopPageSlot'
import ShopPageClient, { ShopPageFallback } from './ShopPageClient'

export const metadata = {
  title: 'فروشگاه',
}

export default function ShopPage() {
  return (
    <ShopPageSlot>
      <Suspense
        fallback={<ShopPageFallback />}
      >
        <ShopPageClient />
      </Suspense>
    </ShopPageSlot>
  )
}
