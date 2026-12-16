'use client'

import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'
import FestivalProfileHub from './FestivalProfileHub'
import styles from '../styles/ProfilePage.module.css'
import domainStyles from '../styles/DomainProfilePage.module.css'

export default function FestivalProfilePage() {
  return (
    <Suspense
      fallback={
        <div
          className={`${styles.loadingContainer} ${domainStyles.pageFestival}`}
        >
          <Loader2 className={styles.spinner} size={28} />
        </div>
      }
    >
      <FestivalProfileHub />
    </Suspense>
  )
}
