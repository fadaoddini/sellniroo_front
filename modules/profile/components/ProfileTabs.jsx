// modules/profile/components/ProfileTabs.jsx
"use client";

import { useRef, useEffect, useCallback } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import styles from "../styles/ProfileTabs.module.css";
import {
  Briefcase,
  User,
  Send,
  Bookmark,
  Building2,
  FileText,
  Brain,
  GraduationCap,
  ShoppingBag,
  Package,
  MapPin,
  CalendarCheck,
  Wrench,
  Store,
  Cloud,
  Newspaper,
  Users,
  ClipboardList,
  LayoutDashboard,
  Search,
  MessageCircle,
  Headphones,
  AppWindow,
} from "lucide-react";

const ICONS = {
  briefcase: Briefcase,
  user: User,
  send: Send,
  bookmark: Bookmark,
  building: Building2,
  "file-text": FileText,
  brain: Brain,
  school: GraduationCap,
  shopping: ShoppingBag,
  package: Package,
  pin: MapPin,
  calendar: CalendarCheck,
  wrench: Wrench,
  store: Store,
  cloud: Cloud,
  newspaper: Newspaper,
  users: Users,
  clipboard: ClipboardList,
  layout: LayoutDashboard,
  search: Search,
  message: MessageCircle,
  headphones: Headphones,
  appwindow: AppWindow,
  store: Store,
  marketplace: Store,
};

const ProfileTabs = ({ tabs, activeTab, onChange, tone = "job" }) => {
  const { language, dir } = useLanguage();
  const isEn = String(language || "").toLowerCase().startsWith("en");
  const listRef = useRef(null);
  const btnRefs = useRef({});
  const toneClass =
    tone === "sadra"
      ? styles.toneSadra
      : tone === "basic"
        ? styles.toneBasic
        : tone === "shop"
          ? styles.toneShop
          : tone === "rebo"
            ? styles.toneRebo
            : tone === "booking"
              ? styles.toneBooking
              : tone === "repairs"
                ? styles.toneRepairs
                : tone === "festival"
                  ? styles.toneFestival
                  : tone === "school"
                    ? styles.toneSchool
                    : tone === "gym"
                      ? styles.toneGym
                      : styles.toneJob;

  useEffect(() => {
    const el = btnRefs.current[activeTab];
    if (el?.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }, [activeTab]);

  const onKeyDown = useCallback(
    (e) => {
      const idx = tabs.findIndex((t) => t.key === activeTab);
      if (idx < 0) return;
      let next = idx;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const step =
          dir === "rtl"
            ? e.key === "ArrowLeft"
              ? 1
              : -1
            : e.key === "ArrowRight"
              ? 1
              : -1;
        next = (idx + step + tabs.length) % tabs.length;
        onChange(tabs[next].key);
        btnRefs.current[tabs[next].key]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        onChange(tabs[0].key);
        btnRefs.current[tabs[0].key]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        const last = tabs[tabs.length - 1];
        onChange(last.key);
        btnRefs.current[last.key]?.focus();
      }
    },
    [tabs, activeTab, onChange, dir]
  );

  return (
    <div className={`${styles.tabsWrapper} ${toneClass}`}>
      <div
        ref={listRef}
        className={styles.tabs}
        role="tablist"
        aria-label={isEn ? "Profile sections" : "بخش‌های پروفایل"}
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab) => {
          const Icon = ICONS[tab.icon] || Briefcase;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              ref={(node) => {
                btnRefs.current[tab.key] = node;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.key}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.key}`}
              tabIndex={isActive ? 0 : -1}
              className={`${styles.tab} ${isActive ? styles.active : ""}`}
              onClick={() => onChange(tab.key)}
            >
              <Icon size={14} strokeWidth={2.15} aria-hidden />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ProfileTabs;
