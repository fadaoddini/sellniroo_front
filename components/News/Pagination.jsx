// components/News/Pagination.jsx
'use client'

import React from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChevronLeft,
  faChevronRight,
  faEllipsis,
} from '@fortawesome/free-solid-svg-icons'
import { useLanguage } from '@/contexts/LanguageContext'
import styles from './News.module.css'

const STYLE_CLASS = {
  classic: styles.pagClassic,
  pills: styles.pagPills,
  minimal: styles.pagMinimal,
  bar: styles.pagBar,
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  variant = 'classic',
  language: languageProp,
}) => {
  const { language: ctxLanguage } = useLanguage()
  const language = languageProp || ctxLanguage
  const isEn = String(language || '').toLowerCase().startsWith('en')

  if (totalPages <= 1) return null

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page)
    }
  }

  const getVisiblePages = () => {
    const delta = 2
    const range = []
    const rangeWithDots = []
    let l

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i)
      }
    }

    for (let i = 0; i < range.length; i++) {
      if (l) {
        if (range[i] - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (range[i] - l !== 1) {
          rangeWithDots.push('...')
        }
      }
      rangeWithDots.push(range[i])
      l = range[i]
    }

    return rangeWithDots
  }

  const styleClass = STYLE_CLASS[variant] || STYLE_CLASS.classic
  const isMinimal = variant === 'minimal'
  const prevLabel = isEn ? 'Previous' : 'قبلی'
  const nextLabel = isEn ? 'Next' : 'بعدی'
  const navAria = isEn ? 'Pagination' : 'صفحه‌بندی'
  const prevAria = isEn ? 'Previous page' : 'صفحه قبلی'
  const nextAria = isEn ? 'Next page' : 'صفحه بعدی'
  const pageStatus = isEn
    ? `Page ${currentPage} of ${totalPages}`
    : `صفحه ${currentPage} از ${totalPages}`

  const PrevIcon = isEn ? faChevronLeft : faChevronRight
  const NextIcon = isEn ? faChevronRight : faChevronLeft

  return (
    <div
      className={`${styles.pagination} ${styleClass}`}
      role="navigation"
      aria-label={navAria}
      dir={isEn ? 'ltr' : 'rtl'}
    >
      <button
        type="button"
        className={`${styles.pageBtn} ${styles.pageBtnNav}`}
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label={prevAria}
      >
        <FontAwesomeIcon icon={PrevIcon} />
        {isMinimal ? <span className={styles.pagNavLabel}>{prevLabel}</span> : null}
      </button>

      {isMinimal ? (
        <span className={styles.pagStatus}>{pageStatus}</span>
      ) : (
        getVisiblePages().map((page, index) => {
          if (page === '...') {
            return (
              <span key={`dots-${index}`} className={styles.pageDots}>
                <FontAwesomeIcon icon={faEllipsis} />
              </span>
            )
          }
          return (
            <button
              type="button"
              key={page}
              className={`${styles.pageBtn} ${
                page === currentPage ? styles.pageBtnActive : ''
              }`}
              onClick={() => handlePageChange(page)}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          )
        })
      )}

      <button
        type="button"
        className={`${styles.pageBtn} ${styles.pageBtnNav}`}
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label={nextAria}
      >
        {isMinimal ? <span className={styles.pagNavLabel}>{nextLabel}</span> : null}
        <FontAwesomeIcon icon={NextIcon} />
      </button>
    </div>
  )
}

export default Pagination
