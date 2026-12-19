'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Plus,
  Trash2,
  RefreshCw,
  Save,
  GripVertical,
  LayoutTemplate,
  BoxSelect,
  Maximize2,
  ChevronUp,
  ChevronDown,
  Settings2,
  Layers,
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { fetchSiteModules } from '@/services/siteModules'
import {
  fetchSiteSettings,
  saveHomeLayout,
  saveNewsSingleLayout,
  saveNewsListLayout,
  saveJobSingleLayout,
  saveProductSingleLayout,
  saveShopListLayout,
  saveShopListLayoutVariant,
  saveProductSingleLayoutVariant,
  saveModulePageLayout,
  clearSiteSettingsCache,
} from '@/services/siteSettings'
import {
  CHROME_LAYOUT_KEYS,
  CHROME_LAYOUT_EVENT,
  createDefaultChromeLayout,
  getPageChrome,
  normalizeChromeLayout,
  normalizePageChrome,
  withPageChrome,
} from '@/config/siteChrome'
import {
  getLayoutContentTheme,
  pageContentThemeToCssVars,
  withLayoutContentTheme,
} from '@/config/pageContentThemes'
import PageChromeOptIn from './PageChromeOptIn'
import PageContentThemeOptIn from './PageContentThemeOptIn'
import { getShopLayoutModeDef } from '@/config/shopLayoutModes'
import {
  createDefaultModulePageLayout,
  createDefaultSharedInternalLayout,
  getModulePageDef,
  getSharedInternalLayoutRaw,
  isSharedInternalLayoutKey,
  normalizeModulePageLayout,
  normalizeSharedInternalLayout,
  pageKeepsOwnChrome,
  SHARED_INTERNAL_LAYOUT_EVENT,
  SHARED_INTERNAL_LAYOUT_KEY,
} from '@/config/modulePageLayouts'
import {
  DEFAULT_HOME_LAYOUT,
  DEFAULT_NEWS_SINGLE_LAYOUT,
  DEFAULT_NEWS_LIST_LAYOUT,
  DEFAULT_JOB_SINGLE_LAYOUT,
  DEFAULT_PRODUCT_SINGLE_LAYOUT,
  DEFAULT_SHOP_LIST_LAYOUT,
  PAGE_WIDTH_OPTIONS,
  SECTION_WIDTH_OPTIONS,
  SECTION_PADDING_OPTIONS,
  normalizeHomeLayout,
  normalizeNewsSingleLayout,
  normalizeNewsListLayout,
  normalizeJobSingleLayout,
  normalizeProductSingleLayout,
  normalizeShopListLayout,
  createSection,
  applyTemplateToSection,
  updateColumnSpan,
  addWidgetToColumn,
  removeWidgetFromColumn,
  updateWidgetSettings,
  findWidgetInLayout,
  moveWidgetInLayout,
} from '@/config/homeLayout'
import { SECTION_TEMPLATES } from '@/config/sectionTemplates'
import { widgetMeta } from '@/config/pageBuilderWidgets'
import { isNavWidgetType } from '@/config/navWidgetSettings'
import { isSiteTopNavWidgetType } from '@/config/siteTopNavWidgetSettings'
import { isPostJobButtonWidgetType } from '@/config/postJobButtonWidgetSettings'
import { isCustomButtonWidgetType } from '@/config/customButtonWidgetSettings'
import { isSecondhandMarketWidgetType } from '@/config/secondhandMarketWidgetSettings'
import { isSliderWidgetType } from '@/config/sliderWidgetSettings'
import {
  isNewsPageContentWidgetType,
  isNewsWidgetType,
} from '@/config/newsWidgetSettings'
import { isCtaWidgetType } from '@/config/ctaWidgetSettings'
import { isJobBoardWidgetType } from '@/config/jobBoardWidgetSettings'
import { isShopWidgetType } from '@/config/shopWidgetSettings'
import { isSoftAppsWidgetType } from '@/config/softappsWidgetSettings'
import { isRepairsWidgetType } from '@/config/repairsWidgetSettings'
import { isFestivalWidgetType } from '@/config/festivalWidgetSettings'
import { isTirparkWidgetType } from '@/config/tirparkWidgetSettings'
import WidgetFestivalSettings from './WidgetFestivalSettings'
import WidgetFestivalMatrixSettings from './WidgetFestivalMatrixSettings'
import WidgetFestivalServicesSettings from './WidgetFestivalServicesSettings'
import WidgetFestivalSponsorsSettings from './WidgetFestivalSponsorsSettings'
import WidgetTirparkSettings from './WidgetTirparkSettings'
import { isReboWidgetType } from '@/config/reboWidgetSettings'
import { isHeroWithMenuWidgetType } from '@/config/heroWithMenuSettings'
import WidgetHeroWithMenuSettings from './WidgetHeroWithMenuSettings'
import {
  isBookingCtaWidgetType,
  isBookingFormWidgetType,
  isBookingLookupWidgetType,
  isBookingServicesWidgetType,
  isBookingStaffWidgetType,
} from '@/config/bookingWidgetSettings'
import WidgetPickerDialog from './WidgetPickerDialog'
import WidgetNavSettings from './WidgetNavSettings'
import WidgetSliderSettings from './WidgetSliderSettings'
import WidgetSiteTopNavSettings from './WidgetSiteTopNavSettings'
import WidgetPostJobButtonSettings from './WidgetPostJobButtonSettings'
import WidgetCustomButtonSettings from './WidgetCustomButtonSettings'
import WidgetSecondhandMarketSettings from './WidgetSecondhandMarketSettings'
import WidgetNewsSettings from './WidgetNewsSettings'
import WidgetNewsPageSettings from './WidgetNewsPageSettings'
import WidgetNewsArticleSettings from './WidgetNewsArticleSettings'
import WidgetNewsRelatedSettings from './WidgetNewsRelatedSettings'
import WidgetCtaSettings from './WidgetCtaSettings'
import WidgetJobBoardSettings from './WidgetJobBoardSettings'
import WidgetShopSettings from './WidgetShopSettings'
import WidgetLatestProductsSettings from './WidgetLatestProductsSettings'
import WidgetShopSearchSettings from './WidgetShopSearchSettings'
import WidgetSoftAppsSettings from './WidgetSoftAppsSettings'
import WidgetRepairsSettings from './WidgetRepairsSettings'
import WidgetBookingSettings from './WidgetBookingSettings'
import WidgetBookingCtaSettings from './WidgetBookingCtaSettings'
import WidgetBookingServicesSettings from './WidgetBookingServicesSettings'
import WidgetBookingStaffSettings from './WidgetBookingStaffSettings'
import WidgetBookingLookupSettings from './WidgetBookingLookupSettings'
import WidgetReboSettings from './WidgetReboSettings'
import WidgetDeepSliderSettings from './WidgetDeepSliderSettings'
import { isDeepSliderWidgetType } from '@/config/deepSliderSettings'
import WidgetOrbitCarouselSettings from './WidgetOrbitCarouselSettings'
import { isOrbitCarouselWidgetType } from '@/config/orbitCarouselWidgetSettings'
import WidgetNobatSettings from './WidgetNobatSettings'
import WidgetSadraPixelSettings from './WidgetSadraPixelSettings'
import WidgetFeatureCardsSettings from './WidgetFeatureCardsSettings'
import WidgetVideoArchiveSettings from './WidgetVideoArchiveSettings'
import WidgetSchoolHeroBreakingSettings, {
  isSchoolHeroBreakingWidgetType,
} from './WidgetSchoolHeroBreakingSettings'
import WidgetSchoolTopStudentsSettings from './WidgetSchoolTopStudentsSettings'
import { isSchoolTopStudentsWidgetType } from '@/config/schoolTopStudentsWidgetSettings'
import WidgetSchoolClassLeadersSettings from './WidgetSchoolClassLeadersSettings'
import { isSchoolClassLeadersWidgetType } from '@/config/schoolClassLeadersWidgetSettings'
import WidgetSchoolTeacherIntroSettings from './WidgetSchoolTeacherIntroSettings'
import { isSchoolTeacherIntroWidgetType } from '@/config/schoolTeacherIntroWidgetSettings'
import WidgetSchoolCounselorIntroSettings from './WidgetSchoolCounselorIntroSettings'
import { isSchoolCounselorIntroWidgetType } from '@/config/schoolCounselorIntroWidgetSettings'
import { isFeatureCardsWidgetType } from '@/config/featureCardsWidgetSettings'
import { isVideoArchiveWidgetType } from '@/config/videoArchiveWidgetSettings'
import { isNobatWidgetType } from '@/config/nobatWidgetSettings'
import {
  LayoutDndProvider,
  DroppableColumn,
} from './SiteSkeletonDnd'
import styles from './AdminWeb.module.css'

const LAYOUT_MODE_META = {
  home: {
    empty: DEFAULT_HOME_LAYOUT,
    normalize: normalizeHomeLayout,
    settingsKey: 'home_layout',
    save: saveHomeLayout,
    event: 'home-layout-changed',
    title: 'طراحی صفحه اصلی',
    hint: 'محتوای خانه را اینجا بچینید. هدر، منو و فوتر را با سوییچ بالا از طراحی سراسری روشن کنید.',
    savedMsg: 'چیدمان صفحه ذخیره شد',
    showChromeOptIn: true,
  },
  news_single: {
    empty: DEFAULT_NEWS_SINGLE_LAYOUT,
    normalize: normalizeNewsSingleLayout,
    settingsKey: 'news_single_layout',
    save: saveNewsSingleLayout,
    event: 'news-single-layout-changed',
    title: 'طراحی صفحه سینگل خبر',
    hint: 'نمایش سینگل فقط از این چیدمان است. ویجت سینگل مجله و ویجت مطالب مرتبط مجله را جدا بچینید؛ برای موبایل ستون‌ها زیر هم می‌آیند.',
    savedMsg: 'چیدمان صفحه سینگل ذخیره شد',
  },
  news_list: {
    empty: DEFAULT_NEWS_LIST_LAYOUT,
    normalize: normalizeNewsListLayout,
    settingsKey: 'news_list_layout',
    save: saveNewsListLayout,
    event: 'news-list-layout-changed',
    title: 'طراحی صفحه لیست اخبار',
    hint: 'چیدمان /news را خودتان بچینید. ویجت «محتوای کامل لیست اخبار» را بگذارید؛ در ستون کناری «ویجت مطالب مرتبط مجله» و ویجت‌های دیگر را هم می‌توانید اضافه کنید.',
    savedMsg: 'چیدمان صفحه لیست اخبار ذخیره شد',
  },
  job_single: {
    empty: DEFAULT_JOB_SINGLE_LAYOUT,
    normalize: normalizeJobSingleLayout,
    settingsKey: 'job_single_layout',
    save: saveJobSingleLayout,
    event: 'job-single-layout-changed',
    title: 'طراحی صفحه سینگل آگهی',
    hint: 'نمایش سینگل آگهی فقط از این چیدمان است. ویجت «محتوای کامل سینگل آگهی» را بگذارید؛ برای موبایل ستون‌ها زیر هم می‌آیند.',
    savedMsg: 'چیدمان صفحه سینگل آگهی ذخیره شد',
  },
  product_single: {
    empty: DEFAULT_PRODUCT_SINGLE_LAYOUT,
    normalize: normalizeProductSingleLayout,
    settingsKey: 'product_single_layout',
    save: saveProductSingleLayout,
    event: 'product-single-layout-changed',
    title: 'طراحی صفحه سینگل محصول',
    hint: 'نمایش سینگل محصول فقط از این چیدمان است. ویجت «محتوای کامل سینگل محصول» را بگذارید؛ ویجت‌های فروشگاه را کنارش بچینید.',
    savedMsg: 'چیدمان صفحه سینگل محصول ذخیره شد',
  },
  shop_list: {
    empty: DEFAULT_SHOP_LIST_LAYOUT,
    normalize: normalizeShopListLayout,
    settingsKey: 'shop_list_layout',
    save: saveShopListLayout,
    event: 'shop-list-layout-changed',
    title: 'طراحی صفحه لیست فروشگاه',
    hint: 'چیدمان /shop فقط از اینجاست. ویجت «محتوای کامل لیست فروشگاه» را بگذارید؛ می‌توانید سبد ویژه، استوری و ویجت‌های دیگر را هم اضافه کنید.',
    savedMsg: 'چیدمان صفحه لیست فروشگاه ذخیره شد',
  },
}

function resolveLayoutModeMeta(layoutMode, moduleMap = {}) {
  const mode = String(layoutMode || 'home')
  if (mode.startsWith('chrome:')) {
    const kind = mode.slice('chrome:'.length)
    const key = CHROME_LAYOUT_KEYS[kind]
    if (key) {
      const titles = {
        header: 'هدر بالا',
        menu: 'منوی بالا',
        footer: 'فوتر سایت',
      }
      const hints = {
        header:
          'فقط ظاهر هدر را اینجا بچینید. روی هر صفحه با سوییچ «هدر بالا» در بالاترین قسمت نشان داده می‌شود.',
        menu:
          'فقط نوار منو را اینجا بچینید. روی صفحاتی که «منوی بالا» را روشن کرده‌اید، دقیقاً زیر هدر می‌آید.',
        footer:
          'فقط فوتر را اینجا بچینید. روی صفحاتی که فوتر را روشن کرده‌اید، در پایین‌ترین قسمت سایت می‌آید.',
      }
      return {
        empty: createDefaultChromeLayout(kind),
        normalize: (raw) => normalizeChromeLayout(raw, kind),
        settingsKey: 'module_page_layouts',
        getRaw: (settings) => settings?.module_page_layouts?.[key],
        save: (layout, headers) => saveModulePageLayout(key, layout, headers),
        event: CHROME_LAYOUT_EVENT[kind],
        title: titles[kind] || 'کروم سایت',
        hint: hints[kind] || 'طراحی قطعه سراسری سایت',
        savedMsg: `${titles[kind] || 'چیدمان'} ذخیره شد`,
        chromeKind: kind,
        isChromeStudio: true,
        contentWidget: null,
      }
    }
  }
  if (mode.startsWith('module:')) {
    const pageKey = mode.slice('module:'.length)
    if (isSharedInternalLayoutKey(pageKey)) {
      return {
        empty: createDefaultSharedInternalLayout(),
        normalize: (raw) => normalizeSharedInternalLayout(raw),
        settingsKey: 'module_page_layouts',
        getRaw: (settings) =>
          getSharedInternalLayoutRaw(settings?.module_page_layouts),
        save: (layout, headers) =>
          saveModulePageLayout(SHARED_INTERNAL_LAYOUT_KEY, layout, headers),
        event: SHARED_INTERNAL_LAYOUT_EVENT,
        title: 'چیدمان مشترک صفحات داخلی (قدیمی)',
        hint:
          'این حالت برای سایت‌های قدیمی نگه داشته شده. ترجیحاً هدر و منو را از تب‌های جدا طراحی کنید و روی هر صفحه سوییچ روشن کنید.',
        savedMsg: 'چیدمان مشترک صفحات داخلی ذخیره شد',
        modulePageKey: SHARED_INTERNAL_LAYOUT_KEY,
        contentWidget: null,
        isSharedInternal: true,
      }
    }
    // سینگل مجله در صفحات داخلی — همان news_single_layout
    if (pageKey === 'news_single') {
      return {
        empty: DEFAULT_NEWS_SINGLE_LAYOUT,
        normalize: normalizeNewsSingleLayout,
        settingsKey: 'news_single_layout',
        getRaw: (settings) => settings?.news_single_layout,
        save: (layout, headers) => saveNewsSingleLayout(layout, headers),
        event: 'news-single-layout-changed',
        title: 'طراحی سینگل مجله',
        hint:
          'چیدمان صفحه مطلب را خودتان بچینید. ویجت «سینگل مجله» را در ستون اصلی بگذارید و «مطالب مرتبط مجله» یا ویجت‌های دیگر را کنارش بچینید. هدر و منو را با سوییچ بالا روشن کنید.',
        savedMsg: 'چیدمان سینگل مجله ذخیره شد',
        modulePageKey: 'news_single',
        contentWidget: 'news_article',
        showChromeOptIn: true,
        usesNewsSingleLayout: true,
      }
    }
    // سینگل فروشگاه در صفحات داخلی — همان product_single_layout
    if (pageKey === 'shop_single') {
      return {
        empty: DEFAULT_PRODUCT_SINGLE_LAYOUT,
        normalize: normalizeProductSingleLayout,
        settingsKey: 'product_single_layout',
        getRaw: (settings) => settings?.product_single_layout,
        save: (layout, headers) => saveProductSingleLayout(layout, headers),
        event: 'product-single-layout-changed',
        title: 'طراحی سینگل فروشگاه',
        hint:
          'چیدمان صفحه محصول را خودتان بچینید. ویجت «محتوای کامل سینگل محصول» را در ستون اصلی بگذارید و «محصولات مشابه» یا ویجت‌های دیگر را کنارش بچینید. هدر و منو را با سوییچ بالا روشن کنید.',
        savedMsg: 'چیدمان سینگل فروشگاه ذخیره شد',
        modulePageKey: 'shop_single',
        contentWidget: 'product_article',
        showChromeOptIn: true,
        usesProductSingleLayout: true,
      }
    }
    // /shop در صفحات داخلی — همان shop_list_layout با سوییچ هدر/منو
    if (pageKey === 'shop') {
      return {
        empty: DEFAULT_SHOP_LIST_LAYOUT,
        normalize: normalizeShopListLayout,
        settingsKey: 'shop_list_layout',
        getRaw: (settings) => settings?.shop_list_layout,
        save: (layout, headers) => saveShopListLayout(layout, headers),
        event: 'shop-list-layout-changed',
        title: 'طراحی صفحه فروشگاه',
        hint:
          'محتوای /shop را اینجا بچینید. هدر و منو را با سوییچ بالا از تب‌های «هدر بالا» و «منوی بالا» روشن کنید.',
        savedMsg: 'چیدمان صفحه فروشگاه ذخیره شد',
        modulePageKey: 'shop',
        contentWidget: 'shop_page',
        showChromeOptIn: true,
        usesShopListLayout: true,
      }
    }
    const def = getModulePageDef(pageKey)
    const ownChrome = pageKeepsOwnChrome(def, moduleMap)
    const isProfile = pageKey === 'profile'
    return {
      empty: createDefaultModulePageLayout(pageKey),
      normalize: (raw) => normalizeModulePageLayout(raw, pageKey),
      settingsKey: 'module_page_layouts',
      getRaw: (settings) => settings?.module_page_layouts?.[pageKey],
      save: (layout, headers) => saveModulePageLayout(pageKey, layout, headers),
      event: def?.event || `module-page-layout-changed:${pageKey}`,
      title: def ? `طراحی ${def.label}` : `طراحی صفحه ${pageKey}`,
      hint: def
        ? pageKey === 'news'
          ? 'چیدمان لیست /news را خودتان بچینید. سکشن دو ستونه بسازید؛ در یک ستون «محتوای کامل صفحه اخبار» و در ستون دیگر ویجت‌های کناری را بگذارید. سینگل مجله صفحه جدا دارد. هدر و منو را با سوییچ بالا روشن کنید.'
          : isProfile
            ? `محتوای ${def.path} را اینجا بچینید. هدر و منو را جدا با سوییچ‌های بالا روشن/خاموش کنید.`
            : ownChrome
              ? `محتوای ${def.path} را اینجا بچینید. با سوییچ‌های هدر/منو/فوتر مشخص کنید از طراحی سراسری استفاده شود یا نه.`
              : `فقط محتوای اختصاصی ${def.path} را بچینید. هدر، منو و فوتر را با سوییچ بالای بوم روشن کنید.`
        : 'چیدمان صفحه داخلی ماژول',
      savedMsg: def
        ? `چیدمان ${def.label} ذخیره شد`
        : 'چیدمان صفحه داخلی ذخیره شد',
      modulePageKey: pageKey,
      contentWidget: def?.contentWidget || null,
      showChromeOptIn: true,
      separateHeaderMenu: isProfile,
    }
  }
  if (mode === 'shop_list' || mode.startsWith('shop_list:')) {
    const variant =
      mode === 'shop_list' ? 'default' : mode.slice('shop_list:'.length) || 'default'
    const def = getShopLayoutModeDef(variant)
    const isDefault = variant === 'default'
    return {
      empty: DEFAULT_SHOP_LIST_LAYOUT,
      normalize: normalizeShopListLayout,
      settingsKey: isDefault ? 'shop_list_layout' : 'shop_list_layouts',
      getRaw: (settings) => {
        const fromMap = settings?.shop_list_layouts?.[variant]
        if (fromMap && typeof fromMap === 'object') return fromMap
        if (isDefault) return settings?.shop_list_layout
        return null
      },
      save: (layout, headers) =>
        saveShopListLayoutVariant(variant, layout, headers, {
          alsoPublish: false,
          moduleMap,
        }),
      event: 'shop-list-layout-changed',
      title: `طراحی فروشگاه · ${def.label}`,
      hint: isDefault
        ? 'چیدمان /shop برای حالت پیش‌فرض فروشگاه. ویجت «محتوای کامل لیست فروشگاه» را بگذارید.'
        : `چیدمان /shop مخصوص «${def.label}». با فعال بودن این سیستم، همین چیدمان روی /shop دیده می‌شود. منو و CTA را مطابق همان سیستم تنظیم کنید.`,
      savedMsg: `چیدمان فروشگاه «${def.label}» ذخیره شد`,
      shopLayoutVariant: variant,
      contentWidget: 'shop_page',
      showChromeOptIn: true,
    }
  }
  if (mode === 'product_single' || mode.startsWith('product_single:')) {
    const variant =
      mode === 'product_single'
        ? 'default'
        : mode.slice('product_single:'.length) || 'default'
    const def = getShopLayoutModeDef(variant)
    const isDefault = variant === 'default'
    return {
      empty: DEFAULT_PRODUCT_SINGLE_LAYOUT,
      normalize: normalizeProductSingleLayout,
      settingsKey: isDefault ? 'product_single_layout' : 'product_single_layouts',
      getRaw: (settings) => {
        const fromMap = settings?.product_single_layouts?.[variant]
        if (fromMap && typeof fromMap === 'object') return fromMap
        if (isDefault) return settings?.product_single_layout
        return null
      },
      save: (layout, headers) =>
        saveProductSingleLayoutVariant(variant, layout, headers, {
          alsoPublish: false,
          moduleMap,
        }),
      event: 'product-single-layout-changed',
      title: `طراحی سینگل محصول · ${def.label}`,
      hint: isDefault
        ? 'چیدمان /shop/products برای حالت پیش‌فرض. ویجت «محتوای کامل سینگل محصول» را بگذارید.'
        : `چیدمان سینگل محصول مخصوص «${def.label}». با فعال بودن این سیستم روی /shop/products دیده می‌شود.`,
      savedMsg: `چیدمان سینگل «${def.label}» ذخیره شد`,
      shopLayoutVariant: variant,
      contentWidget: 'product_article',
    }
  }
  return LAYOUT_MODE_META[mode] || LAYOUT_MODE_META.home
}

/**
 * بیلدر صفحه: بوم | تنظیمات
 * layoutMode: 'home' | 'news_single' | … | 'module:repairs' | 'module:apps' | …
 */
export default function SiteSkeletonStudio({
  moduleMap: moduleMapProp = {},
  standalone = false,
  layoutMode = 'home',
}) {
  const { getAuthHeaders } = useAuth()
  const [moduleMap, setModuleMap] = useState(moduleMapProp)
  const modeMeta = resolveLayoutModeMeta(layoutMode, moduleMap)
  const emptyLayout = modeMeta.empty
  const [layout, setLayout] = useState(emptyLayout)
  const [savedLayout, setSavedLayout] = useState(emptyLayout)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedSectionId, setSelectedSectionId] = useState(null)
  const [selectedWidgetRef, setSelectedWidgetRef] = useState(null) // { sectionId, columnId, widgetId }
  const [picker, setPicker] = useState(null) // { sectionId, columnId }
  const [showTemplates, setShowTemplates] = useState(false)
  const [msg, setMsg] = useState(null)
  const [err, setErr] = useState(null)
  const layoutRef = useRef(layout)
  const savingRef = useRef(false)
  const layoutEvent = modeMeta.event
  const studioTitle = modeMeta.title
  const studioHint = modeMeta.hint
  const isHomeStudio = String(layoutMode || 'home') === 'home'
  const showChromeOptIn = !!modeMeta.showChromeOptIn
  const isChromeStudio = !!modeMeta.isChromeStudio

  useEffect(() => {
    layoutRef.current = layout
  }, [layout])

  const normalizeLayout = modeMeta.normalize

  const dirty =
    JSON.stringify(normalizeLayout(layout)) !==
    JSON.stringify(normalizeLayout(savedLayout))

  const pageThemeVars = useMemo(() => {
    if (!showChromeOptIn) return null
    const theme = getLayoutContentTheme(layout)
    if (!theme) return null
    return pageContentThemeToCssVars(theme)
  }, [layout, showChromeOptIn])

  useEffect(() => {
    setModuleMap(moduleMapProp || {})
  }, [moduleMapProp])

  const refresh = useCallback(async () => {
    setLoading(true)
    setErr(null)
    try {
      clearSiteSettingsCache()
      const [settings, mods] = await Promise.all([
        fetchSiteSettings({ force: true }),
        fetchSiteModules({ force: true }).catch(() => ({ map: {} })),
      ])
      const raw =
        typeof modeMeta.getRaw === 'function'
          ? modeMeta.getRaw(settings)
          : settings?.[modeMeta.settingsKey]
      const L = normalizeLayout(raw)
      setLayout(L)
      setSavedLayout(L)
      if (mods?.map) setModuleMap(mods.map)
      if (L.rows?.[0] && !selectedSectionId) {
        setSelectedSectionId(L.rows[0].id)
      }
    } catch (e) {
      setErr(e.message || 'بارگذاری ناموفق بود')
    } finally {
      setLoading(false)
    }
  }, [selectedSectionId, modeMeta, normalizeLayout])

  useEffect(() => {
    refresh()
    const onLayout = (ev) => {
      // هنگام ذخیرهٔ محلی خودمان، state را دوباره از event بازنویسی نکن
      // مگر بعد از اتمام save — در saveAll صریحاً set می‌کنیم
      if (savingRef.current) return
      if (ev?.detail) {
        const L = normalizeLayout(ev.detail)
        setLayout(L)
        setSavedLayout(L)
        layoutRef.current = L
      }
    }
    const onModules = () => {
      fetchSiteModules({ force: true })
        .then(({ map }) => setModuleMap(map || {}))
        .catch(() => {})
    }
    window.addEventListener(layoutEvent, onLayout)
    window.addEventListener('site-modules-changed', onModules)
    return () => {
      window.removeEventListener(layoutEvent, onLayout)
      window.removeEventListener('site-modules-changed', onModules)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutMode])

  const selectedSection =
    layout.rows?.find((r) => r.id === selectedSectionId) || null

  const selectedWidgetInfo = selectedWidgetRef
    ? findWidgetInLayout(layout, selectedWidgetRef.widgetId)
    : null

  const patchLayout = (patch) => {
    setLayout((prev) => normalizeLayout({ ...prev, ...patch }))
  }

  const updateRow = (sectionId, updater) => {
    setLayout((prev) => {
      const L = normalizeLayout(prev)
      return normalizeLayout({
        ...L,
        rows: L.rows.map((r) => (r.id === sectionId ? updater(r) : r)),
      })
    })
  }

  const addSection = (templateId = '1') => {
    const sec = createSection(templateId)
    setLayout((prev) => {
      const L = normalizeLayout(prev)
      return normalizeLayout({ ...L, rows: [...L.rows, sec] })
    })
    setSelectedSectionId(sec.id)
    setSelectedWidgetRef(null)
    setShowTemplates(false)
    setMsg('سکشن جدید اضافه شد')
  }

  const removeSection = (sectionId) => {
    setLayout((prev) => {
      const L = normalizeLayout(prev)
      return { ...L, rows: L.rows.filter((r) => r.id !== sectionId) }
    })
    if (selectedSectionId === sectionId) setSelectedSectionId(null)
    if (selectedWidgetRef?.sectionId === sectionId) setSelectedWidgetRef(null)
  }

  const moveSection = (sectionId, dir) => {
    setLayout((prev) => {
      const L = normalizeLayout(prev)
      const idx = L.rows.findIndex((r) => r.id === sectionId)
      if (idx < 0) return L
      const to = idx + dir
      if (to < 0 || to >= L.rows.length) return L
      const rows = [...L.rows]
      const [item] = rows.splice(idx, 1)
      rows.splice(to, 0, item)
      return { ...L, rows }
    })
  }

  const persistLayout = useCallback(
    async (nextLayout, successMsg) => {
      const payload = normalizeLayout(nextLayout)
      setSaving(true)
      savingRef.current = true
      setErr(null)
      setMsg(null)
      try {
        const next = await modeMeta.save(payload, getAuthHeaders())
        const normalized = normalizeLayout(next)
        setLayout(normalized)
        setSavedLayout(normalized)
        layoutRef.current = normalized
        setMsg(successMsg || modeMeta.savedMsg)
        return normalized
      } catch (e) {
        setErr(e.message || 'ذخیره ناموفق بود')
        throw e
      } finally {
        savingRef.current = false
        setSaving(false)
      }
    },
    [getAuthHeaders, modeMeta, normalizeLayout]
  )

  const saveAll = async () => {
    try {
      await persistLayout(layoutRef.current)
    } catch {
      /* err already set */
    }
  }

  const onChromeChange = (nextChrome) => {
    const next = withPageChrome(layoutRef.current, nextChrome)
    layoutRef.current = next
    setLayout(next)
    setMsg(null)
  }

  const onContentThemeChange = (theme) => {
    const next = withLayoutContentTheme(layoutRef.current, theme)
    layoutRef.current = next
    setLayout(next)
    setMsg(null)
  }

  const onPickWidget = (type) => {
    if (!picker) return
    updateRow(picker.sectionId, (sec) =>
      addWidgetToColumn(sec, picker.columnId, type)
    )
    setMsg('ویجت اضافه شد — ذخیره را بزنید')
  }

  const onMoveWidget = useCallback(
    async (move) => {
      const next = moveWidgetInLayout(layoutRef.current, move)
      layoutRef.current = next
      setLayout(next)
      if (move?.widgetId) {
        setSelectedSectionId(move.toSectionId)
        setSelectedWidgetRef({
          sectionId: move.toSectionId,
          columnId: move.toColumnId,
          widgetId: move.widgetId,
        })
      }
      try {
        await persistLayout(next, 'جابه‌جایی ذخیره شد')
      } catch {
        setMsg('جابه‌جایی انجام شد ولی ذخیره نشد — دوباره ذخیره را بزنید')
      }
    },
    [persistLayout]
  )

  const onRemoveWidget = (sectionId, columnId, widgetId) => {
    updateRow(sectionId, (sec) =>
      removeWidgetFromColumn(sec, columnId, widgetId)
    )
    if (selectedWidgetRef?.widgetId === widgetId) {
      setSelectedWidgetRef(null)
    }
  }

  const Wrap = standalone ? 'section' : 'aside'
  const wrapClass = standalone
    ? `${styles.section} ${styles.layoutStudio}`
    : styles.studioRight

  return (
    <Wrap className={wrapClass} aria-label={studioTitle}>
      <div className={styles.studioRightHead}>
        <div>
          <h2>
            <Layers size={16} />
            {studioTitle}
          </h2>
          <p>{studioHint}</p>
        </div>
        <div className={styles.studioRightActions}>
          <button
            type="button"
            className={styles.extBtnGhost}
            onClick={refresh}
            disabled={loading || saving}
          >
            <RefreshCw size={14} className={loading ? styles.spin : undefined} />
          </button>
          <button
            type="button"
            className={styles.primaryBtn}
            onClick={saveAll}
            disabled={loading || saving || !dirty}
          >
            {saving ? <RefreshCw size={14} className={styles.spin} /> : <Save size={14} />}
            ذخیره
          </button>
        </div>
      </div>

      {showChromeOptIn && !isChromeStudio ? (
        <>
          <PageChromeOptIn
            chrome={getPageChrome(layout) || normalizePageChrome({})}
            onChange={onChromeChange}
            separateHeaderMenu={!!modeMeta.separateHeaderMenu || isHomeStudio}
            title={
              modeMeta.modulePageKey === 'profile'
                ? 'هدر و منوی پروفایل'
                : isHomeStudio
                  ? 'هدر، منو و فوتر صفحه اصلی'
                  : 'هدر، منو و فوتر این صفحه'
            }
          />
          {!isHomeStudio ? (
            <PageContentThemeOptIn
              layout={layout}
              onChange={onContentThemeChange}
            />
          ) : null}
        </>
      ) : null}

      {err ? <div className={styles.lsAlert}>{err}</div> : null}
      {msg ? <div className={styles.lsOk}>{msg}</div> : null}
      {dirty ? <div className={styles.lsDirty}>تغییرات ذخیره‌نشده</div> : null}

      <div className={styles.pbShell}>
        {/* ستون راست (RTL): بوم */}
        <div className={styles.pbCanvas}>
          <div className={styles.pbPageBar}>
            <div className={styles.lbWidthToggle} role="group" aria-label="عرض صفحه">
              {PAGE_WIDTH_OPTIONS.map((opt) => {
                const on = layout.page_width === opt.id
                const Icon = opt.id === 'boxed' ? BoxSelect : Maximize2
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.lbWidthBtn} ${on ? styles.lbWidthBtnOn : ''}`}
                    onClick={() => patchLayout({ page_width: opt.id })}
                  >
                    <Icon size={13} />
                    {opt.label}
                  </button>
                )
              })}
            </div>
            <label className={styles.lbInlineField}>
              <span>عرض</span>
              <input
                type="number"
                min={640}
                max={1920}
                step={10}
                value={layout.max_width}
                disabled={layout.page_width === 'full'}
                onChange={(e) =>
                  patchLayout({ max_width: Number(e.target.value) || 1200 })
                }
              />
            </label>
          </div>

          <div
            className={`${styles.pbPage} ${layout.page_width === 'full' ? styles.pbPageFluid : ''}`}
            style={{
              ...(layout.page_width === 'boxed'
                ? { maxWidth: layout.max_width }
                : null),
              ...(pageThemeVars || null),
              ...(pageThemeVars?.['--page-bg']
                ? { background: pageThemeVars['--page-bg'] }
                : null),
            }}
          >
            {loading ? (
              <div className={styles.jbRowSkeleton} />
            ) : layout.rows.length === 0 ? (
              <div className={styles.pbEmpty}>
                <LayoutTemplate size={28} />
                <p>هنوز سکشنی ندارید</p>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  onClick={() => setShowTemplates(true)}
                >
                  <Plus size={14} />
                  افزودن اولین سکشن
                </button>
              </div>
            ) : (
              <LayoutDndProvider layout={layout} onMoveWidget={onMoveWidget}>
                {layout.rows.map((row, rowIndex) => {
                  const selected = selectedSectionId === row.id
                  return (
                    <div
                      key={row.id}
                      className={`${styles.pbSection} ${selected && !selectedWidgetRef ? styles.pbSectionOn : ''}`}
                      style={
                        row.background
                          ? { background: row.background }
                          : undefined
                      }
                      onClick={() => {
                        setSelectedSectionId(row.id)
                        setSelectedWidgetRef(null)
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setSelectedSectionId(row.id)
                          setSelectedWidgetRef(null)
                        }
                      }}
                    >
                      <div className={styles.pbSectionBar}>
                        <span>
                          <GripVertical size={12} />
                          سکشن {rowIndex + 1}
                          <small>
                            {SECTION_TEMPLATES.find((t) => t.id === row.template)?.label ||
                              row.template}
                          </small>
                        </span>
                        <div className={styles.pbSectionActs} onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            title="بالا"
                            onClick={() => moveSection(row.id, -1)}
                            disabled={rowIndex === 0}
                          >
                            <ChevronUp size={14} />
                          </button>
                          <button
                            type="button"
                            title="پایین"
                            onClick={() => moveSection(row.id, 1)}
                            disabled={rowIndex === layout.rows.length - 1}
                          >
                            <ChevronDown size={14} />
                          </button>
                          <button
                            type="button"
                            title="حذف"
                            className={styles.pbDanger}
                            onClick={() => removeSection(row.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div
                        className={styles.pbColumns}
                        style={{
                          gridTemplateColumns: (row.columns || [])
                            .map((c) => `minmax(0, ${Number(c.span) || 1}fr)`)
                            .join(' '),
                        }}
                      >
                        {row.columns.map((col) => (
                          <DroppableColumn
                            key={col.id}
                            sectionId={row.id}
                            column={col}
                            selectedWidgetId={selectedWidgetRef?.widgetId}
                            onSelectWidget={(ref) => {
                              setSelectedSectionId(ref.sectionId)
                              setSelectedWidgetRef(ref)
                            }}
                            onRemoveWidget={onRemoveWidget}
                            onAddWidget={(sectionId, columnId) =>
                              setPicker({ sectionId, columnId })
                            }
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </LayoutDndProvider>
            )}

            <button
              type="button"
              className={styles.pbAddSection}
              onClick={() => setShowTemplates(true)}
            >
              <Plus size={16} />
              افزودن سکشن
            </button>
          </div>
        </div>

        {/* ستون چپ: تنظیمات */}
        <aside className={styles.pbInspector}>
          <div className={styles.lbInspectorTabs}>
            <span className={`${styles.lbInspTab} ${styles.lbInspTabOn}`}>
              <Settings2 size={13} />
              {selectedWidgetInfo
                ? 'تنظیمات ویجت'
                : selectedSection
                  ? 'تنظیمات سکشن'
                  : 'تنظیمات صفحه'}
            </span>
          </div>

          {selectedWidgetInfo?.widget ? (
            <div className={`${styles.lbInspectorBody} ${styles.wsInspector}`}>
              <div className={styles.wsInspectorHead}>
                <div>
                  <span className={styles.wsEyebrow}>ویجت</span>
                  <h3 className={styles.lbInspTitle}>
                    {widgetMeta(selectedWidgetInfo.widget.type)?.label ||
                      selectedWidgetInfo.widget.type}
                  </h3>
                </div>
                <button
                  type="button"
                  className={styles.wsBackBtn}
                  onClick={() => setSelectedWidgetRef(null)}
                >
                  بازگشت
                </button>
              </div>

              {isNavWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetNavSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSliderWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetSliderSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSiteTopNavWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetSiteTopNavSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isPostJobButtonWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetPostJobButtonSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isCustomButtonWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetCustomButtonSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSecondhandMarketWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetSecondhandMarketSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'news_article' ? (
                <WidgetNewsArticleSettings />
              ) : selectedWidgetInfo.widget.type === 'news_related' ? (
                <WidgetNewsRelatedSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isNewsPageContentWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetNewsPageSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isNewsWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetNewsSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isCtaWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetCtaSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isJobBoardWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetJobBoardSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'shop_search_bar' ? (
                <WidgetShopSearchSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'latest_products' ? (
                <WidgetLatestProductsSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isShopWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetShopSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSoftAppsWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetSoftAppsSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isRepairsWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetRepairsSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'festival_matrix' ? (
                <WidgetFestivalMatrixSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'festival_services' ? (
                <WidgetFestivalServicesSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'festival_sponsors' ? (
                <WidgetFestivalSponsorsSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isFestivalWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetFestivalSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isTirparkWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetTirparkSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isBookingFormWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetBookingSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isBookingCtaWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetBookingCtaSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isBookingServicesWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetBookingServicesSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isBookingStaffWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetBookingStaffSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isBookingLookupWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetBookingLookupSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isHeroWithMenuWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetHeroWithMenuSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isDeepSliderWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetDeepSliderSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isOrbitCarouselWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetOrbitCarouselSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isReboWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetReboSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isNobatWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetNobatSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : selectedWidgetInfo.widget.type === 'sadra_pixel_title' ? (
                <WidgetSadraPixelSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isFeatureCardsWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetFeatureCardsSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isVideoArchiveWidgetType(selectedWidgetInfo.widget.type) ? (
                <WidgetVideoArchiveSettings
                  type={selectedWidgetInfo.widget.type}
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSchoolHeroBreakingWidgetType(
                  selectedWidgetInfo.widget.type,
                ) ? (
                <WidgetSchoolHeroBreakingSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSchoolTopStudentsWidgetType(
                  selectedWidgetInfo.widget.type,
                ) ? (
                <WidgetSchoolTopStudentsSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSchoolClassLeadersWidgetType(
                  selectedWidgetInfo.widget.type,
                ) ? (
                <WidgetSchoolClassLeadersSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSchoolTeacherIntroWidgetType(
                  selectedWidgetInfo.widget.type,
                ) ? (
                <WidgetSchoolTeacherIntroSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : isSchoolCounselorIntroWidgetType(
                  selectedWidgetInfo.widget.type,
                ) ? (
                <WidgetSchoolCounselorIntroSettings
                  settings={selectedWidgetInfo.widget.settings}
                  onChange={(patch) => {
                    if (!selectedWidgetRef) return
                    updateRow(selectedWidgetRef.sectionId, (sec) =>
                      updateWidgetSettings(
                        sec,
                        selectedWidgetRef.columnId,
                        selectedWidgetRef.widgetId,
                        patch
                      )
                    )
                  }}
                />
              ) : (
                <p className={styles.paletteHint}>
                  این ویجت فعلاً تنظیمات اختصاصی ندارد.
                </p>
              )}
            </div>
          ) : !selectedSection ? (
            <div className={styles.lbInspectorBody}>
              <p className={styles.paletteHint}>
                یک سکشن را در بوم انتخاب کنید یا سکشن جدید بسازید.
              </p>
              <div className={styles.lbStatRow}>
                <span>تعداد سکشن</span>
                <strong>{layout.rows.length}</strong>
              </div>
              <div className={styles.lbStatRow}>
                <span>عرض صفحه</span>
                <strong>{layout.page_width === 'full' ? 'Fluid' : 'Container'}</strong>
              </div>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => setShowTemplates(true)}
              >
                <Plus size={14} />
                سکشن جدید
              </button>
            </div>
          ) : (
            <div className={styles.lbInspectorBody}>
              <h3 className={styles.lbInspTitle}>سکشن انتخاب‌شده</h3>

              <div className={styles.pbTplLabel}>قالب ستون‌بندی</div>
              <div className={styles.pbTplGrid}>
                {SECTION_TEMPLATES.map((tpl) => {
                  const on = selectedSection.template === tpl.id
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      className={`${styles.pbTplCard} ${on ? styles.pbTplCardOn : ''}`}
                      onClick={() =>
                        updateRow(selectedSection.id, (sec) =>
                          applyTemplateToSection(sec, tpl.id)
                        )
                      }
                      title={tpl.desc}
                    >
                      <span className={styles.pbTplPreview} aria-hidden>
                        {tpl.spans.map((s, i) => (
                          <i key={i} style={{ flex: s }} />
                        ))}
                      </span>
                      <strong>{tpl.label}</strong>
                    </button>
                  )
                })}
              </div>

              <label className={styles.lbStackField}>
                <span className={styles.lbFieldLabel}>عرض سکشن</span>
                <select
                  value={selectedSection.width}
                  onChange={(e) => {
                    const nextWidth = e.target.value
                    updateRow(selectedSection.id, (sec) => {
                      const boxed = nextWidth === 'boxed'
                      return {
                        ...sec,
                        width: nextWidth,
                        /* Container: منو را لبه به لبه نگذار */
                        columns: boxed
                          ? (sec.columns || []).map((col) => ({
                              ...col,
                              widgets: (col.widgets || []).map((w) => {
                                if (
                                  w?.type !== 'site_top_nav' &&
                                  w?.type !== 'site_menu' &&
                                  w?.type !== 'corporate_header' &&
                                  w?.type !== 'breaking_news' &&
                                  w?.type !== 'nav_bar' &&
                                  w?.type !== 'header_menu'
                                ) {
                                  return w
                                }
                                const s =
                                  w.settings && typeof w.settings === 'object'
                                    ? { ...w.settings }
                                    : {}
                                if (
                                  w.type === 'breaking_news' ||
                                  w.type === 'nav_bar' ||
                                  w.type === 'header_menu'
                                ) {
                                  s.bar_full_bleed = false
                                  if (s.desktop && typeof s.desktop === 'object') {
                                    s.desktop = {
                                      ...s.desktop,
                                      bar_full_bleed: false,
                                    }
                                  }
                                  if (s.mobile && typeof s.mobile === 'object') {
                                    s.mobile = {
                                      ...s.mobile,
                                      bar_full_bleed: false,
                                    }
                                  }
                                } else {
                                  s.full_bleed = false
                                  if (s.desktop && typeof s.desktop === 'object') {
                                    s.desktop = {
                                      ...s.desktop,
                                      full_bleed: false,
                                    }
                                  }
                                  if (s.mobile && typeof s.mobile === 'object') {
                                    s.mobile = {
                                      ...s.mobile,
                                      full_bleed: false,
                                    }
                                  }
                                }
                                return { ...w, settings: s }
                              }),
                            }))
                          : sec.columns,
                      }
                    })
                  }}
                >
                  {SECTION_WIDTH_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.lbStackField}>
                <span className={styles.lbFieldLabel}>فاصله عمودی</span>
                <select
                  value={selectedSection.padding_y}
                  onChange={(e) =>
                    updateRow(selectedSection.id, (sec) => ({
                      ...sec,
                      padding_y: e.target.value,
                    }))
                  }
                >
                  {SECTION_PADDING_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.lbStackField}>
                <span className={styles.lbFieldLabel}>پس‌زمینه سکشن</span>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <input
                    type="color"
                    value={
                      /^#[0-9a-fA-F]{6}$/.test(
                        String(selectedSection.background || ''),
                      )
                        ? selectedSection.background
                        : '#ffffff'
                    }
                    onChange={(e) =>
                      updateRow(selectedSection.id, (sec) => ({
                        ...sec,
                        background: e.target.value,
                      }))
                    }
                    title="انتخاب رنگ پس‌زمینه"
                    style={{
                      width: 42,
                      height: 32,
                      padding: 0,
                      border: '1px solid rgba(0,0,0,0.15)',
                      borderRadius: 8,
                      cursor: 'pointer',
                      background: 'transparent',
                    }}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="#ffffff یا خالی"
                    value={selectedSection.background || ''}
                    onChange={(e) =>
                      updateRow(selectedSection.id, (sec) => {
                        const next = { ...sec }
                        const v = e.target.value.trim()
                        if (v) next.background = v.slice(0, 80)
                        else delete next.background
                        return next
                      })
                    }
                    style={{ flex: 1, minWidth: 120 }}
                  />
                  {selectedSection.background ? (
                    <button
                      type="button"
                      className={styles.wsTinyBtn}
                      onClick={() =>
                        updateRow(selectedSection.id, (sec) => {
                          const next = { ...sec }
                          delete next.background
                          return next
                        })
                      }
                    >
                      حذف رنگ
                    </button>
                  ) : null}
                </div>
                <small className={styles.paletteHint} style={{ margin: 0 }}>
                  رنگ کل سکشن (مثلاً سکشن ۲) — خالی = بدون پس‌زمینهٔ اختصاصی
                </small>
              </label>

              <div className={styles.pbTplLabel}>اندازه ستون‌ها (%)</div>
              {selectedSection.columns.map((col, i) => (
                <label key={col.id} className={styles.lbStackField}>
                  <span className={styles.lbFieldLabel}>ستون {i + 1}</span>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    step={1}
                    value={col.span}
                    onChange={(e) =>
                      updateRow(selectedSection.id, (sec) =>
                        updateColumnSpan(sec, col.id, Number(e.target.value))
                      )
                    }
                  />
                </label>
              ))}
            </div>
          )}
        </aside>
      </div>

      {/* دیالوگ انتخاب قالب سکشن */}
      {showTemplates ? (
        <div className={styles.wpOverlay} role="dialog" aria-modal="true">
          <button
            type="button"
            className={styles.wpBackdrop}
            onClick={() => setShowTemplates(false)}
            aria-label="بستن"
          />
          <div className={styles.wpDialog}>
            <header className={styles.wpHead}>
              <div>
                <h3>
                  <LayoutTemplate size={16} />
                  انتخاب قالب سکشن
                </h3>
                <p>چند ستون می‌خواهید؟ بعداً اندازه را تغییر می‌دهید</p>
              </div>
            </header>
            <div className={styles.wpBody}>
              <div className={styles.pbTplGridDialog}>
                {SECTION_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={styles.pbTplCard}
                    onClick={() => addSection(tpl.id)}
                  >
                    <span className={styles.pbTplPreview} aria-hidden>
                      {tpl.spans.map((s, i) => (
                        <i key={i} style={{ flex: s }} />
                      ))}
                    </span>
                    <strong>{tpl.label}</strong>
                    <small>{tpl.desc}</small>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <WidgetPickerDialog
        open={!!picker}
        moduleMap={moduleMap}
        layoutMode={layoutMode}
        onClose={() => setPicker(null)}
        onPick={onPickWidget}
      />
    </Wrap>
  )
}
