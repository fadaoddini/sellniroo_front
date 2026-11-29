// utils/imageUrl.js
import Config from "@/config/config";

/**
 * ساخت URL کامل برای فایل‌های مدیا
 * @param {string} path - مسیر فایل (ممکن است نسبی یا کامل باشد)
 * @returns {string|null} - URL کامل یا null
 */
export const getFullImageUrl = (path) => {
    if (!path) return null;
    if (typeof path !== "string") return null;

    // اگر از قبل کامل است
    if (
        path.startsWith("http://") ||
        path.startsWith("https://") ||
        path.startsWith("data:") ||
        path.startsWith("blob:")
    ) {
        return path;
    }

    // ساخت URL کامل با baseUrl
    const baseUrl = (Config.baseUrl || "").replace(/\/$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
};

/**
 * نمایش لوگو/مدیا:
 * - /images/... روی فرانت (نسبی بماند)
 * - /media/... و بقیه با baseUrl بک‌اند کامل شوند
 * - http(s)/data/blob دست نخورند
 */
export const resolveMediaUrl = (path) => {
    if (!path || typeof path !== "string") return null;
    const s = path.trim();
    if (!s) return null;
    if (
        s.startsWith("http://") ||
        s.startsWith("https://") ||
        s.startsWith("data:") ||
        s.startsWith("blob:")
    ) {
        return s;
    }
    if (s.startsWith("/images/")) return s;
    return getFullImageUrl(s);
};

/**
 * ساخت URL کامل برای تصویر پروفایل
 */
export const getProfileImageUrl = (image) => {
    return getFullImageUrl(image);
};

/**
 * استخراج مسیر نسبی از URL کامل (برای ارسال به بک‌اند اگر لازم شد)
 * همیشه pathname نسبی مثل /media/... برمی‌گردد — نه URL مطلق
 */
export const getRelativePath = (url) => {
    if (!url) return null;
    if (typeof url !== "string") return null;
    const s = url.trim();
    if (!s) return null;
    if (s.startsWith("http://") || s.startsWith("https://")) {
        try {
            const u = new URL(s);
            return u.pathname + (u.search || "");
        } catch {
            return s;
        }
    }
    if (s.startsWith("data:") || s.startsWith("blob:")) return null;
    return s.startsWith("/") ? s : `/${s}`;
};