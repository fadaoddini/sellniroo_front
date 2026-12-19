// components/News/NewsDetail.jsx

'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { 
  ArrowRight, 
  Calendar, 
  Image, 
  Newspaper,
  User,
  Building,
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Clock,
  Tag,
  Reply,
  Trash2,
  CheckCircle,
  Loader2,
  AlertTriangle,
  X,
  Plus,
  Heart as HeartOff,
  Check,
  XCircle
} from 'lucide-react';
import newsService from '@/services/newsService';
import { useAuth } from '@/contexts/AuthContext';
import { fetchSiteSettings } from '@/services/siteSettings';
import {
  DEFAULT_NEWS_SINGLE_PAGE_SETTINGS,
  normalizeNewsSinglePageSettings,
  newsSinglePageCssVars,
  resolveNewsSingleComposition,
} from '@/config/newsSinglePageSettings';
import { DEFAULT_NEWS_SINGLE_LAYOUT } from '@/config/homeLayout';
import { resolveNewsSingleLayoutWithChrome } from '@/config/siteChrome';
import PageBuilderRenderer from '@/components/layout/PageBuilderRenderer';
import { iranShareTargets } from '@/utils/iranShare';
import { getNewsHref, getNewsSlug } from '@/utils/newsSlug';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  formatNewsCount,
  formatNewsDate,
  isNewsEn,
  newsStatusLabel,
  pickNewsText,
} from '@/utils/newsI18n';
import styles from './NewsDetail.module.css';

// ✅ لینک ثابت به صفحه ال‌اس‌اف
const LSF_PAGE_URL = 'https://ariastudholding.com/%D8%A7%D9%84%D9%80%D8%A7%D8%B3%D9%80%D8%A7%D9%81';

const formatDate = (dateStr, language) =>
  formatNewsDate(dateStr, language, true);

const timeAgo = (dateStr, language) => {
  if (!dateStr) return '';
  const en = isNewsEn(language);
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return en ? 'Just now' : 'چند لحظه پیش';
    if (diff < 3600) {
      const n = Math.floor(diff / 60);
      return en ? `${n} min ago` : `${n} دقیقه پیش`;
    }
    if (diff < 86400) {
      const n = Math.floor(diff / 3600);
      return en ? `${n} h ago` : `${n} ساعت پیش`;
    }
    if (diff < 604800) {
      const n = Math.floor(diff / 86400);
      return en ? `${n} d ago` : `${n} روز پیش`;
    }
    return formatDate(dateStr, language);
  } catch {
    return dateStr;
  }
};

// ✅ تابع ساخت آدرس کامل تصویر
const getFullImageUrl = (imagePath, baseUrl) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const base = baseUrl || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  if (imagePath.startsWith('/media/')) {
    return `${base}${imagePath}`;
  }
  if (imagePath.startsWith('media/')) {
    return `${base}/${imagePath}`;
  }
  return `${base}/media/${imagePath.replace(/^\/+/, '')}`;
};

// ============================================================
// 🔹 کامپوننت Dialog/Modal سفارشی
// ============================================================
const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText, cancelText, type = 'danger', isEn = false }) => {
  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className={styles.dialogOverlay} onClick={handleOverlayClick}>
      <div className={`${styles.dialog} ${styles[type]}`}>
        <button className={styles.dialogClose} onClick={onClose}>
          <X size={20} />
        </button>
        <div className={styles.dialogIcon}>
          {type === 'danger' && <AlertTriangle size={40} />}
          {type === 'success' && <CheckCircle size={40} />}
          {type === 'warning' && <AlertTriangle size={40} />}
        </div>
        <h3 className={styles.dialogTitle}>{title}</h3>
        <p className={styles.dialogMessage}>{message}</p>
        <div className={styles.dialogActions}>
          <button className={styles.dialogCancel} onClick={onClose}>
            {cancelText || (isEn ? 'Cancel' : 'لغو')}
          </button>
          <button className={`${styles.dialogConfirm} ${styles[type]}`} onClick={onConfirm}>
            {confirmText || (isEn ? 'Confirm' : 'تأیید')}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 🔹 کامپوننت Toast
// ============================================================
const Toast = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`${styles.toast} ${styles[type]}`}>
      <div className={styles.toastIcon}>
        {type === 'success' && <CheckCircle size={20} />}
        {type === 'error' && <AlertTriangle size={20} />}
        {type === 'info' && <Plus size={20} />}
      </div>
      <span className={styles.toastMessage}>{message}</span>
      <button className={styles.toastClose} onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
};

// ============================================================
// 🔹 کامپوننت کامنت
// ============================================================
const CommentItem = ({ comment, depth = 0, onReply, onLike, onDelete, currentUser, isAdmin, language = 'fa' }) => {
  const isEn = isNewsEn(language);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment.likes || 0);

  const handleLike = async () => {
    if (liked) {
      setLikeCount(prev => prev - 1);
      setLiked(false);
    } else {
      setLikeCount(prev => prev + 1);
      setLiked(true);
      await onLike(comment.id);
    }
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim() || !onReply) return;
    setSubmitting(true);
    await onReply(comment.id, replyText);
    setReplyText('');
    setShowReplyForm(false);
    setSubmitting(false);
  };

  const isOwner = currentUser?.id === comment.user?.id;

  return (
    <div className={`${styles.commentItem} ${depth > 0 ? styles.commentNested : ''}`} style={{ marginRight: depth * 20 }}>
      <div className={styles.commentHeader}>
        <div className={styles.commentUser}>
          <div className={styles.commentAvatar}>
            {comment.user_avatar ? (
              <img src={comment.user_avatar} alt={comment.display_name} />
            ) : (
              <span>{comment.display_name?.[0] || 'U'}</span>
            )}
          </div>
          <div className={styles.commentUserInfo}>
            <span className={styles.commentUserName}>{comment.display_name || (isEn ? 'Anonymous' : 'کاربر ناشناس')}</span>
            <span className={styles.commentDate}>{comment.time_ago || timeAgo(comment.created_at, language)}</span>
          </div>
        </div>
        <div className={styles.commentActions}>
          <button className={styles.commentLikeBtn} onClick={handleLike}>
            {liked ? <Heart size={14} fill="currentColor" /> : <HeartOff size={14} />}
            <span>{likeCount}</span>
          </button>
        </div>
      </div>

      <p className={styles.commentText}>{comment.text}</p>

      <div className={styles.commentFooter}>
        {onReply ? (
          <button 
            className={styles.commentReplyBtn}
            onClick={() => setShowReplyForm(!showReplyForm)}
          >
            <Reply size={14} />
            {isEn ? 'Reply' : 'پاسخ'}
          </button>
        ) : null}
        {(isOwner || isAdmin) && (
          <button 
            className={styles.commentDeleteBtn}
            onClick={() => onDelete(comment.id)}
          >
            <Trash2 size={14} />
            {isEn ? 'Delete' : 'حذف'}
          </button>
        )}
        {isAdmin && comment.status === 'pending' && (
          <button 
            className={styles.commentApproveBtn}
            onClick={() => onDelete(comment.id, 'approve')}
          >
            <Check size={14} />
            {isEn ? 'Approve' : 'تایید'}
          </button>
        )}
      </div>

      {showReplyForm && (
        <div className={styles.replyForm}>
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={isEn ? 'Write your reply…' : 'پاسخ خود را بنویسید...'}
            rows="2"
          />
          <div className={styles.replyFormActions}>
            <button 
              className={styles.replySubmitBtn}
              onClick={handleSubmitReply}
              disabled={submitting || !replyText.trim()}
            >
              {submitting ? <Loader2 size={16} className={styles.spinner} /> : (isEn ? 'Send reply' : 'ارسال پاسخ')}
            </button>
            <button 
              className={styles.replyCancelBtn}
              onClick={() => setShowReplyForm(false)}
            >
              {isEn ? 'Cancel' : 'لغو'}
            </button>
          </div>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className={styles.commentReplies}>
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
              onReply={onReply}
              onLike={onLike}
              onDelete={onDelete}
              currentUser={currentUser}
              isAdmin={isAdmin}
              language={language}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// ============================================================
// 🔹 کامپوننت اصلی NewsDetail
// ============================================================
const NewsDetail = ({ slug }) => {
  const { user, isAuthenticated } = useAuth();
  const { language, dir } = useLanguage();
  const isEn = isNewsEn(language);
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [viewCount, setViewCount] = useState(0);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [toast, setToast] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [newsId, setNewsId] = useState(null);
  const [pageSettings, setPageSettings] = useState(() =>
    normalizeNewsSinglePageSettings(DEFAULT_NEWS_SINGLE_PAGE_SETTINGS)
  );
  const [singleLayout, setSingleLayout] = useState(DEFAULT_NEWS_SINGLE_LAYOUT);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  const commentInputRef = useRef(null);
  const shareWrapRef = useRef(null);

  // بررسی ادمین
  useEffect(() => {
    setIsAdmin(user?.is_staff || user?.is_superuser || false);
  }, [user]);

  // تنظیمات + چیدمان صفحه سینگل — از adminsettings?tab=pages → سینگل مجله
  useEffect(() => {
    let cancelled = false;
    const apply = (s) => {
      if (cancelled) return;
      setPageSettings(
        normalizeNewsSinglePageSettings(
          s?.news_single_page || DEFAULT_NEWS_SINGLE_PAGE_SETTINGS
        )
      );
      setSingleLayout(resolveNewsSingleLayoutWithChrome(s));
    };
    const reload = () => {
      fetchSiteSettings({ force: true })
        .then(apply)
        .catch(() => {
          if (!cancelled) setSingleLayout(DEFAULT_NEWS_SINGLE_LAYOUT);
        });
    };
    reload();
    const onPage = (ev) => {
      if (cancelled) return;
      if (ev?.detail) {
        setPageSettings(normalizeNewsSinglePageSettings(ev.detail));
      }
    };
    window.addEventListener('news-single-layout-changed', reload);
    window.addEventListener('news-single-page-changed', onPage);
    window.addEventListener('module-page-layout-changed:news', reload);
    window.addEventListener('module-page-layout-changed:chrome_header', reload);
    window.addEventListener('module-page-layout-changed:chrome_menu', reload);
    window.addEventListener('module-page-layout-changed:chrome_footer', reload);
    return () => {
      cancelled = true;
      window.removeEventListener('news-single-layout-changed', reload);
      window.removeEventListener('news-single-page-changed', onPage);
      window.removeEventListener('module-page-layout-changed:news', reload);
      window.removeEventListener(
        'module-page-layout-changed:chrome_header',
        reload
      );
      window.removeEventListener('module-page-layout-changed:chrome_menu', reload);
      window.removeEventListener(
        'module-page-layout-changed:chrome_footer',
        reload
      );
    };
  }, []);

  // دریافت خبر
  useEffect(() => {
    const fetchNews = async () => {
      if (!slug) {
        setError(isEn ? 'Invalid article id' : 'شناسه خبر معتبر نیست');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await newsService.getNewsBySlug(slug);
        
        if (result.success && result.data) {
          setNews(result.data);
          setNewsId(result.data.id);
          setLikeCount(result.data.like_count || 0);
          setViewCount(result.data.view_count || 0);
          
          // دریافت کامنت‌ها از API
          await fetchComments(result.data.id);

          // افزایش بازدید (slug یا id)
          const key = getNewsSlug(result.data) || slug;
          await newsService.incrementView(key).catch(() => {});
        } else {
          setError(result.error || (isEn ? 'Article not found' : 'خبر یافت نشد'));
        }
      } catch (err) {
        console.error('Error loading news:', err);
        setError(isEn ? 'Failed to load article' : 'خطا در دریافت خبر');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [slug, isEn]);

  // دریافت کامنت‌ها
  const fetchComments = useCallback(async (newsId) => {
    try {
      const result = await newsService.getComments(newsId);
      if (result.success) {
        setComments(result.data || []);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  }, []);

  // ============================================================
  // 🔹 توابع مدیریت
  // ============================================================

  // لایک کردن خبر
  const handleLike = useCallback(async () => {
    const key = getNewsSlug(news) || slug;
    if (!key) return;
    
    try {
      if (liked) {
        setLikeCount(prev => prev - 1);
        setLiked(false);
      } else {
        setLikeCount(prev => prev + 1);
        setLiked(true);
        await newsService.incrementLike(key);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
      if (liked) {
        setLikeCount(prev => prev + 1);
        setLiked(true);
      } else {
        setLikeCount(prev => prev - 1);
        setLiked(false);
      }
    }
  }, [news, slug, liked]);

  useEffect(() => {
    if (!shareOpen) return undefined;
    const onDoc = (e) => {
      if (shareWrapRef.current && !shareWrapRef.current.contains(e.target)) {
        setShareOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [shareOpen]);

  // باز/بسته منوی اشتراک + شمارش
  const handleShareToggle = useCallback(async () => {
    const key = getNewsSlug(news) || slug;
    if (!key) return;
    setShareOpen((v) => !v);
    try {
      await newsService.incrementShare(key);
    } catch {
      /* ignore */
    }
  }, [news, slug]);

  const handleCopyShare = useCallback(async () => {
    const href = news ? getNewsHref(news) : slug ? `/news/${slug}` : '';
    if (!href) return;
    const url = `${window.location.origin}${href}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setToast({
        message: isEn ? 'Article link copied' : 'لینک خبر کپی شد!',
        type: 'success',
      });
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      setToast({
        message: isEn ? 'Could not copy link' : 'کپی لینک ناموفق بود',
        type: 'error',
      });
    }
  }, [news, slug, isEn]);

  // ارسال کامنت
  const handleSubmitComment = useCallback(async () => {
    if (!commentText.trim() || !newsId) return;
    
    setSubmittingComment(true);
    
    try {
      const result = await newsService.addComment(
        newsId,
        commentText,
        null, // parent
        !isAuthenticated ? guestName : null,
        !isAuthenticated ? guestEmail : null
      );
      
      if (result.success) {
        showToast(
          isEn
            ? 'Your comment was submitted and will appear after review'
            : 'نظر شما با موفقیت ثبت شد و پس از تایید نمایش داده می‌شود',
          'success'
        );
        setCommentText('');
        setGuestName('');
        setGuestEmail('');
        setShowCommentForm(false);
        // رفرش کامنت‌ها
        await fetchComments(newsId);
      } else {
        showToast(result.error || (isEn ? 'Could not send comment' : 'خطا در ارسال نظر'), 'error');
      }
    } catch (error) {
      console.error('Error submitting comment:', error);
      showToast(isEn ? 'Could not send comment' : 'خطا در ارسال نظر', 'error');
    } finally {
      setSubmittingComment(false);
    }
  }, [commentText, newsId, isAuthenticated, guestName, guestEmail, fetchComments, isEn]);

  // پاسخ به کامنت
  const handleReply = useCallback(async (commentId, replyText) => {
    if (!newsId) return;
    
    try {
      const result = await newsService.addComment(
        newsId,
        replyText,
        commentId,
        !isAuthenticated ? guestName : null,
        !isAuthenticated ? guestEmail : null
      );
      
      if (result.success) {
        showToast(isEn ? 'Reply submitted' : 'پاسخ شما با موفقیت ثبت شد', 'success');
        await fetchComments(newsId);
      } else {
        showToast(result.error || (isEn ? 'Could not send reply' : 'خطا در ارسال پاسخ'), 'error');
      }
    } catch (error) {
      console.error('Error replying:', error);
      showToast(isEn ? 'Could not send reply' : 'خطا در ارسال پاسخ', 'error');
    }
  }, [newsId, isAuthenticated, guestName, guestEmail, fetchComments, isEn]);

  // لایک کامنت
  const handleCommentLike = useCallback(async (commentId) => {
    try {
      await newsService.likeComment(commentId);
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  }, []);

  // حذف/تایید کامنت
  const handleCommentAction = useCallback(async (commentId, action = 'delete') => {
    const actionMap = {
      delete: {
        title: isEn ? 'Delete comment' : 'حذف کامنت',
        message: isEn
          ? 'Delete this comment? This cannot be undone.'
          : 'آیا از حذف این کامنت اطمینان دارید؟ این عمل قابل بازگشت نیست.',
        confirmText: isEn ? 'Delete' : 'حذف',
        type: 'danger',
        fn: async () => {
          await newsService.deleteComment(commentId);
          await fetchComments(newsId);
          showToast(isEn ? 'Comment deleted' : 'کامنت با موفقیت حذف شد', 'success');
        }
      },
      approve: {
        title: isEn ? 'Approve comment' : 'تایید کامنت',
        message: isEn ? 'Approve this comment?' : 'آیا از تایید این کامنت اطمینان دارید؟',
        confirmText: isEn ? 'Approve' : 'تایید',
        type: 'success',
        fn: async () => {
          await newsService.approveComment(commentId);
          await fetchComments(newsId);
          showToast(isEn ? 'Comment approved' : 'کامنت با موفقیت تایید شد', 'success');
        }
      },
      reject: {
        title: isEn ? 'Reject comment' : 'رد کامنت',
        message: isEn ? 'Reject this comment?' : 'آیا از رد این کامنت اطمینان دارید؟',
        confirmText: isEn ? 'Reject' : 'رد',
        type: 'danger',
        fn: async () => {
          await newsService.rejectComment(commentId);
          await fetchComments(newsId);
          showToast(isEn ? 'Comment rejected' : 'کامنت با موفقیت رد شد', 'success');
        }
      }
    };

    const config = actionMap[action];
    if (!config) return;

    setConfirmAction(() => async () => {
      await config.fn();
      setShowConfirmDialog(false);
    });
    
    setShowConfirmDialog(true);
  }, [newsId, fetchComments, isEn]);

  // نمایش Toast
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  // بستن Toast
  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  // بستن Dialog
  const closeDialog = useCallback(() => {
    setShowConfirmDialog(false);
    setConfirmAction(null);
  }, []);

  // ============================================================
  // 🔹 رندرها
  // ============================================================

  // حالت بارگذاری
  if (loading) {
    return (
      <div className={styles.detailContainer} dir={dir} lang={isEn ? 'en' : 'fa'}>
        <div className={styles.skeletonDetail}>
          <div className={styles.skeletonImage} />
          <div className={styles.skeletonContent}>
            <div className={styles.skeletonTitle} />
            <div className={styles.skeletonMeta} />
            <div className={styles.skeletonText} />
            <div className={styles.skeletonText} />
            <div className={styles.skeletonText} style={{ width: '70%' }} />
          </div>
        </div>
      </div>
    );
  }

  // ❌ حالت خطا
  if (error || !news) {
    return (
      <div className={styles.detailContainer} dir={dir} lang={isEn ? 'en' : 'fa'}>
        <div className={styles.errorState}>
          <Newspaper size={60} className={styles.errorIcon} />
          <h3>{error || (isEn ? 'Article not found' : 'خبر یافت نشد')}</h3>
          <p>{isEn ? 'Please return to the magazine' : 'لطفاً به صفحه اخبار بازگردید'}</p>
          <Link href="/news" className={styles.backBtn}>
            {isEn ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            {isEn ? 'Back to magazine' : 'بازگشت به اخبار'}
          </Link>
        </div>
      </div>
    );
  }

  const {
    title,
    title_en,
    subtitle,
    subtitle_en,
    description,
    description_en,
    excerpt,
    excerpt_en,
    lid,
    lid_en,
    publish_date,
    source_name,
    source_link,
    featured_image_display,
    featured_image,
    images = [],
    reading_time,
    status,
    status_label,
    status_color,
    is_featured,
    is_breaking,
    is_exclusive,
    keywords = [],
    writer_name_display,
    category_detail
  } = news;

  const displayTitle = pickNewsText(title, title_en, language, isEn ? 'Untitled' : 'بدون عنوان');
  const displaySubtitle = pickNewsText(subtitle, subtitle_en, language);
  const displayExcerpt = pickNewsText(excerpt || lid, excerpt_en || lid_en, language);
  const displayBody = pickNewsText(description, description_en, language);
  const displayStatus = newsStatusLabel(status, language, status_label);
  const categoryName = pickNewsText(
    category_detail?.name,
    category_detail?.name_en,
    language
  );

  // ساخت گالری تصاویر
  const galleryImages = [];
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  
  const featuredImg = featured_image_display || featured_image;
  if (featuredImg) {
    const fullUrl = getFullImageUrl(featuredImg, baseUrl);
    if (fullUrl) {
      galleryImages.push({
        url: fullUrl,
        alt: displayTitle,
        isFeatured: true
      });
    }
  }
  
  images.forEach(img => {
    const imgUrl = img.image_display || img.image;
    if (imgUrl) {
      const fullUrl = getFullImageUrl(imgUrl, baseUrl);
      if (fullUrl && !galleryImages.some(g => g.url === fullUrl)) {
        galleryImages.push({
          url: fullUrl,
          alt: img.alt_text || displayTitle,
          isFeatured: false
        });
      }
    }
  });

  const displayImage = galleryImages.length > 0 ? galleryImages[0].url : null;

  // برچسب‌های ویژه + وضعیت
  const badges = [];
  if (is_featured) badges.push({ label: isEn ? 'Featured' : 'ویژه', className: styles.badgeFeatured });
  if (is_breaking) badges.push({ label: isEn ? 'Breaking' : 'فوری', className: styles.badgeBreaking });
  if (is_exclusive) badges.push({ label: isEn ? 'Exclusive' : 'اختصاصی', className: styles.badgeExclusive });

  const STATUS_BADGE_CLASS = {
    published: styles.badgePublished,
    draft: styles.badgeDraft,
    pending: styles.badgePending,
    review: styles.badgeReview,
    scheduled: styles.badgeScheduled,
    archived: styles.badgeArchived,
    rejected: styles.badgeRejected,
  };
  const statusBadgeClass =
    STATUS_BADGE_CLASS[status] || styles.badgeStatusNeutral;

  const ps = pageSettings;
  const canonicalPath = news ? getNewsHref(news) : slug ? `/news/${slug}` : '';
  const shareUrl =
    typeof window !== 'undefined' && canonicalPath
      ? `${window.location.origin}${canonicalPath}`
      : '';
  const shareTargets = iranShareTargets(shareUrl, displayTitle || (isEn ? 'Article' : 'خبر'), {
    share_bale: ps.share_bale,
    share_eitaa: ps.share_eitaa,
    share_rubika: ps.share_rubika,
    share_soroush: ps.share_soroush,
  });
  const showInteraction =
    ps.show_like || ps.show_comment_btn || ps.show_share;
  const showMeta =
    ps.show_meta_date ||
    ps.show_meta_reading_time ||
    ps.show_meta_views ||
    (ps.show_meta_writer && writer_name_display) ||
    (ps.show_meta_source && source_name) ||
    (ps.show_meta_category && category_detail);
  const themeStyle = newsSinglePageCssVars(ps, isEn);
  const composition = resolveNewsSingleComposition(ps);
  const layoutClass =
    composition.id === 'magazine'
      ? styles.layoutMagazine
      : composition.id === 'cover'
        ? styles.layoutCover
        : composition.id === 'split'
          ? styles.layoutSplit
          : styles.layoutClassic;
  const badgePlacement = composition.badge_placement || 'above';
  const titleOnImage = composition.title_place === 'on_image';
  const isSplit = composition.hero_style === 'split';
  const titleBeside = composition.title_place === 'beside_image';
  const leadBeside = composition.lead_place === 'beside_image';
  const metaPlacement = composition.meta_placement || ps.meta_placement || 'below_title';
  const metaOnImage = metaPlacement === 'on_image';
  const metaBeside = metaPlacement === 'beside_image';
  const metaStyleClass =
    styles[`metaStyle_${ps.meta_style || 'pills'}`] || styles.metaStyle_pills;

  const badgesNode =
    ps.show_badges && (badges.length > 0 || (ps.show_status_badge && status_label)) ? (
      <div
        className={`${styles.badgesWrapper} ${
          badgePlacement === 'on_image' ? styles.badgesOnImage : ''
        }`}
      >
        {badges.map((badge, index) => (
          <span key={index} className={`${styles.badge} ${badge.className}`}>
            {badge.label}
          </span>
        ))}
        {ps.show_status_badge && displayStatus ? (
          <span
            className={`${styles.badge} ${styles.badgeStatus} ${statusBadgeClass}`}
            style={
              !STATUS_BADGE_CLASS[status] && status_color
                ? {
                    '--badge-accent': status_color,
                    color: status_color,
                    background: `${status_color}18`,
                    borderColor: `${status_color}40`,
                  }
                : undefined
            }
          >
            <i className={styles.badgeDot} aria-hidden />
            {displayStatus}
          </span>
        ) : null}
      </div>
    ) : null;

  const titleBlock = (
    <>
      {ps.show_title ? (
        <h1 className={styles.detailTitle}>{displayTitle}</h1>
      ) : null}
      {ps.show_subtitle && displaySubtitle ? (
        <h2 className={styles.detailSubtitle}>{displaySubtitle}</h2>
      ) : null}
    </>
  );

  const metaBlock = showMeta ? (
    <div
      className={`${styles.detailMeta} ${metaStyleClass} ${
        metaBeside || ps.meta_style === 'stack' ? styles.metaVertical : ''
      }`}
      data-meta-place={metaPlacement}
      data-meta-style={ps.meta_style || 'pills'}
    >
      {ps.show_meta_date ? (
        <span className={styles.metaItem}>
          <Calendar size={14} />
          {formatDate(publish_date, language)}
        </span>
      ) : null}
      {ps.show_meta_reading_time ? (
        <span className={styles.metaItem}>
          <Clock size={14} />
          {reading_time
            ? isEn
              ? `${formatNewsCount(reading_time, language)} min read`
              : `${formatNewsCount(reading_time, language)} دقیقه مطالعه`
            : isEn
              ? 'Read time unknown'
              : 'زمان مطالعه نامشخص'}
        </span>
      ) : null}
      {ps.show_meta_views ? (
        <span className={styles.metaItem}>
          <Eye size={14} />
          {formatNewsCount(viewCount || 0, language)} {isEn ? 'views' : 'بازدید'}
        </span>
      ) : null}
      {ps.show_meta_writer && writer_name_display ? (
        <span className={styles.metaItem}>
          <User size={14} />
          {writer_name_display}
        </span>
      ) : null}
      {ps.show_meta_source && source_name ? (
        <span className={styles.metaItem}>
          <Building size={14} />
          {source_name}
          {source_link ? (
            <a
              href={source_link}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.sourceLink}
            >
              {isEn ? '(source)' : '(منبع)'}
            </a>
          ) : null}
        </span>
      ) : null}
      {ps.show_meta_category && categoryName ? (
        <span className={styles.metaItem}>
          <Tag size={14} />
          {categoryName}
        </span>
      ) : null}
    </div>
  ) : null;

  const placeMeta = (where) =>
    showMeta && metaPlacement === where ? metaBlock : null;

  const articleNode = (
    <div
      className={`${styles.detailContainer} ${styles.detailInSlot} ${layoutClass}`}
      dir={dir}
      lang={isEn ? 'en' : 'fa'}
      style={themeStyle}
      data-nsd="1"
      data-article-slot="1"
      data-nsd-layout={composition.id}
      data-badge-place={badgePlacement}
    >
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={closeToast} 
        />
      )}

      <ConfirmDialog
        isOpen={showConfirmDialog}
        onClose={closeDialog}
        onConfirm={confirmAction}
        title={isEn ? 'Delete comment' : 'حذف کامنت'}
        message={
          isEn
            ? 'Delete this comment? This cannot be undone.'
            : 'آیا از حذف این کامنت اطمینان دارید؟ این عمل قابل بازگشت نیست.'
        }
        confirmText={isEn ? 'Delete' : 'حذف'}
        cancelText={isEn ? 'Cancel' : 'لغو'}
        type="danger"
        isEn={isEn}
      />

      {ps.show_json_ld ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NewsArticle",
              "headline": displayTitle,
              "description": displayExcerpt || displayBody?.substring(0, 200),
              "datePublished": publish_date,
              "dateModified": publish_date,
              "author": {
                "@type": "Person",
                "name": writer_name_display || source_name || "سلنیرو"
              },
              "publisher": {
                "@type": "Organization",
                "name": "سلنیرو",
                "logo": {
                  "@type": "ImageObject",
                  "url": `${baseUrl}/images/logo.png`
                }
              },
              "mainEntityOfPage": {
                "@type": "WebPage",
                "@id": `${baseUrl}${canonicalPath || `/news/${slug}`}`
              },
              "image": displayImage ? [displayImage] : undefined
            })
          }}
        />
      ) : null}

      {ps.show_back_link ? (
        <div className={styles.topBar}>
          <Link href="/news" className={styles.backLink}>
            {isEn ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
            {isEn ? 'Back to magazine' : 'بازگشت به لیست اخبار'}
          </Link>
        </div>
      ) : null}

      {badgePlacement === 'above' ? badgesNode : null}

      {isSplit ? (
        <div className={styles.splitHero}>
          <div className={styles.splitMedia}>
            {ps.show_gallery && galleryImages.length > 0 && displayImage ? (
              <div className={`${styles.gallery} ${styles.galleryFlush}`}>
                <div className={styles.mainImage}>
                  <img
                    src={displayImage}
                    alt={displayTitle}
                    className={styles.mainImageInner}
                  />
                  {badgePlacement === 'on_image' ? badgesNode : null}
                  {metaOnImage ? (
                    <div className={styles.heroOverlay}>{metaBlock}</div>
                  ) : null}
                </div>
                {ps.show_thumbnails && galleryImages.length > 1 ? (
                  <div className={styles.thumbnailList}>
                    {galleryImages.map((img, index) => (
                      <div
                        key={index}
                        className={`${styles.thumbnail} ${
                          index === 0 ? styles.thumbnailActive : ''
                        }`}
                      >
                        <img src={img.url} alt={img.alt} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : (
              badgePlacement === 'on_image' ? badgesNode : null
            )}
          </div>
          <div className={styles.splitLead}>
            {placeMeta('above_title')}
            {titleBeside ? titleBlock : null}
            {placeMeta('below_title')}
            {metaBeside ? metaBlock : null}
            {placeMeta('above_excerpt')}
            {leadBeside && ps.show_excerpt && displayExcerpt ? (
              <div className={styles.detailExcerpt}>{displayExcerpt}</div>
            ) : null}
          </div>
        </div>
      ) : metaBeside &&
        ps.show_gallery &&
        galleryImages.length > 0 &&
        displayImage ? (
        <div className={styles.metaBesideRow}>
          <div
            className={`${styles.gallery} ${
              composition.hero_style === 'cover'
                ? styles.galleryCover
                : composition.hero_style === 'flush'
                  ? styles.galleryFlush
                  : ''
            }`}
          >
            <div className={styles.mainImage}>
              <img
                src={displayImage}
                alt={displayTitle}
                className={styles.mainImageInner}
              />
              {badgePlacement === 'on_image' ? badgesNode : null}
            </div>
            {ps.show_thumbnails && galleryImages.length > 1 ? (
              <div className={styles.thumbnailList}>
                {galleryImages.map((img, index) => (
                  <div
                    key={index}
                    className={`${styles.thumbnail} ${
                      index === 0 ? styles.thumbnailActive : ''
                    }`}
                  >
                    <img src={img.url} alt={img.alt} />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
          <div className={styles.metaBesideCol}>{metaBlock}</div>
        </div>
      ) : ps.show_gallery && galleryImages.length > 0 && displayImage ? (
        <div
          className={`${styles.gallery} ${
            composition.hero_style === 'cover'
              ? styles.galleryCover
              : composition.hero_style === 'flush'
                ? styles.galleryFlush
                : ''
          }`}
        >
          <div className={styles.mainImage}>
            <img
              src={displayImage}
              alt={displayTitle}
              className={styles.mainImageInner}
            />
            {badgePlacement === 'on_image' ? badgesNode : null}
            {titleOnImage || metaOnImage ? (
              <div className={styles.heroOverlay}>
                {titleOnImage && metaPlacement === 'above_title'
                  ? metaBlock
                  : null}
                {titleOnImage ? titleBlock : null}
                {metaOnImage ||
                (titleOnImage && metaPlacement === 'below_title')
                  ? metaBlock
                  : null}
              </div>
            ) : null}
          </div>

          {ps.show_thumbnails && galleryImages.length > 1 ? (
            <div className={styles.thumbnailList}>
              {galleryImages.map((img, index) => (
                <div
                  key={index}
                  className={`${styles.thumbnail} ${index === 0 ? styles.thumbnailActive : ''}`}
                >
                  <img src={img.url} alt={img.alt} />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <>
          {badgePlacement === 'on_image' ? badgesNode : null}
          {titleOnImage ? (
            <div className={styles.detailContent}>{titleBlock}</div>
          ) : null}
          {metaBeside ? (
            <div className={styles.metaBesideCol}>{metaBlock}</div>
          ) : null}
        </>
      )}

      {badgePlacement === 'below_image' ? badgesNode : null}
      {placeMeta('below_image')}

      <div className={styles.detailContent}>
        {!(isSplit && titleBeside) && !titleOnImage
          ? placeMeta('above_title')
          : null}
        {!titleOnImage && !titleBeside ? titleBlock : null}
        {!(isSplit && titleBeside) && !titleOnImage
          ? placeMeta('below_title')
          : null}

        {!(isSplit && leadBeside) ? placeMeta('above_excerpt') : null}
        {!leadBeside && ps.show_excerpt && displayExcerpt ? (
          <div className={styles.detailExcerpt}>
            {displayExcerpt}
          </div>
        ) : null}

        {ps.show_body && displayBody ? (
          <div 
            className={styles.detailContentText}
            dangerouslySetInnerHTML={{ __html: displayBody }}
          />
        ) : null}

        {ps.show_keywords && keywords && keywords.length > 0 ? (
          <div className={styles.keywordsWrapper}>
            <span className={styles.keywordsLabel}>{isEn ? 'Keywords:' : 'کلمات کلیدی:'}</span>
            <div className={styles.keywordsList}>
              {keywords.map((keyword, index) => (
                <span key={index} className={styles.keywordTag}>
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {showInteraction ? (
          <div className={styles.interactionBar}>
            {ps.show_like ? (
              <button 
                className={`${styles.interactionBtn} ${liked ? styles.interactionBtnLiked : ''}`}
                onClick={handleLike}
              >
                {liked ? <Heart size={18} fill="currentColor" /> : <HeartOff size={18} />}
                <span>{formatNewsCount(likeCount || 0, language)}</span>
              </button>
            ) : null}
            
            {ps.show_comment_btn && ps.comments_enabled ? (
              <button 
                className={styles.interactionBtn}
                onClick={() => {
                  setShowCommentForm(!showCommentForm);
                  if (!showCommentForm) {
                    setTimeout(() => commentInputRef.current?.focus(), 100);
                  }
                }}
              >
                <MessageCircle size={18} />
                <span>{formatNewsCount(comments.length || 0, language)}</span>
              </button>
            ) : null}
            
            {ps.show_share ? (
              <div className={styles.shareWrap} ref={shareWrapRef}>
                <button
                  type="button"
                  className={`${styles.interactionBtn} ${
                    shareOpen ? styles.shareBtnOn : ''
                  }`}
                  onClick={handleShareToggle}
                  aria-expanded={shareOpen}
                  aria-haspopup="menu"
                >
                  <Share2 size={18} />
                  <span>{isEn ? 'Share' : 'اشتراک‌گذاری'}</span>
                </button>
                {shareOpen ? (
                  <div className={styles.shareMenu} role="menu">
                    <p className={styles.shareMenuLabel}>{isEn ? 'Share on messengers' : 'اشتراک در پیام‌رسان'}</p>
                    <div className={styles.shareGrid}>
                      {shareTargets.map((s) => (
                        <a
                          key={s.id}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`${styles.shareItem} ${styles[`share_${s.id}`]}`}
                          role="menuitem"
                          onClick={() => setShareOpen(false)}
                        >
                          {s.label}
                        </a>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={styles.shareCopy}
                      onClick={handleCopyShare}
                    >
                      {shareCopied ? (isEn ? 'Copied' : 'کپی شد') : (isEn ? 'Copy link' : 'کپی لینک')}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}

        {ps.comments_enabled && showCommentForm ? (
          <div className={styles.commentFormWrapper}>
            <h3 className={styles.commentFormTitle}>
              <MessageCircle size={18} />
              {isEn ? 'Leave a comment' : 'ارسال نظر'}
            </h3>
            
            {!isAuthenticated && ps.allow_guest_comments ? (
              <div className={styles.commentGuestFields}>
                <input
                  type="text"
                  placeholder={isEn ? 'Your name *' : 'نام شما *'}
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className={styles.commentInput}
                  required
                />
                <input
                  type="email"
                  placeholder={isEn ? 'Email (optional)' : 'ایمیل (اختیاری)'}
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className={styles.commentInput}
                />
              </div>
            ) : null}

            {!isAuthenticated && !ps.allow_guest_comments ? (
              <p className={styles.commentGuestHint}>
                {isEn ? 'Sign in to leave a comment.' : 'برای ارسال نظر وارد حساب کاربری شوید.'}
              </p>
            ) : (
              <>
                <textarea
                  ref={commentInputRef}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={isEn ? 'Write your comment…' : 'نظر خود را بنویسید...'}
                  rows="4"
                  className={styles.commentTextarea}
                />
                
                <div className={styles.commentFormActions}>
                  <button 
                    className={styles.commentSubmitBtn}
                    onClick={handleSubmitComment}
                    disabled={
                      submittingComment ||
                      !commentText.trim() ||
                      (!isAuthenticated &&
                        (!ps.allow_guest_comments || !guestName.trim()))
                    }
                  >
                    {submittingComment ? (
                      <Loader2 size={16} className={styles.spinner} />
                    ) : (
                      <ArrowLeft size={16} />
                    )}
                    {isEn ? 'Post comment' : 'ارسال نظر'}
                  </button>
                  <button 
                    className={styles.commentCancelBtn}
                    onClick={() => setShowCommentForm(false)}
                  >
                    {isEn ? 'Cancel' : 'لغو'}
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}

        {ps.show_comments_list && comments.length > 0 ? (
          <div className={styles.commentsSection}>
            <h3 className={styles.commentsTitle}>
              <MessageCircle size={18} />
              {isEn ? 'Comments' : 'نظرات'} ({formatNewsCount(comments.length, language)})
            </h3>
            <div className={styles.commentsList}>
              {comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onReply={ps.comments_enabled ? handleReply : undefined}
                  onLike={handleCommentLike}
                  onDelete={(id, action) => handleCommentAction(id, action || 'delete')}
                  currentUser={user}
                  isAdmin={isAdmin}
                  language={language}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );

  const articleContext = {
    id: news.id,
    slug: getNewsSlug(news) || slug,
    categorySlug: news.category_detail?.slug || '',
  };

  /* فقط از چیدمان AdminWeb — بدون ظاهر پیش‌فرض قدیمی سایت */
  return (
    <PageBuilderRenderer
      layout={singleLayout}
      articleSlot={articleNode}
      articleContext={articleContext}
      dir={dir}
      lang={isEn ? 'en' : 'fa'}
      columnDir={dir === 'rtl' ? 'ltr' : 'rtl'}
    />
  );
};

export default NewsDetail;