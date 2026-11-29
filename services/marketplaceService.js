import axios from 'axios'
import Config from '@/config/config'

const authHeaders = () => {
  if (typeof window === 'undefined') return {}
  const token = localStorage.getItem('accessToken')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

const marketplaceService = {
  async getPublicListings(params = {}) {
    try {
      const res = await axios.get(Config.endpoints.marketplace.listings(params))
      return {
        success: true,
        data: res.data?.data || [],
        meta: res.data?.meta || null,
      }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در بارگذاری بازارچه',
        data: [],
        meta: null,
      }
    }
  },


  async getListing(id) {
    try {
      const res = await axios.get(Config.endpoints.marketplace.listing(id))
      return { success: true, data: res.data?.data || null }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'آگهی پیدا نشد',
      }
    }
  },

  async getMyListings() {
    try {
      const res = await axios.get(Config.endpoints.marketplace.myListings(), {
        headers: authHeaders(),
      })
      return { success: true, data: res.data?.data || [] }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا',
        data: [],
      }
    }
  },

  async createListing(payload) {
    try {
      const res = await axios.post(
        Config.endpoints.marketplace.myListings(),
        payload,
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null, message: res.data?.message }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در ثبت آگهی',
        errors: e.response?.data?.errors,
      }
    }
  },

  async updateListing(id, payload) {
    try {
      const res = await axios.patch(
        Config.endpoints.marketplace.myListing(id),
        payload,
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در ویرایش',
        errors: e.response?.data?.errors,
      }
    }
  },

  async closeListing(id) {
    try {
      await axios.delete(Config.endpoints.marketplace.myListing(id), {
        headers: authHeaders(),
      })
      return { success: true }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در بستن آگهی',
      }
    }
  },

  async uploadImages(id, files) {
    try {
      const form = new FormData()
      const list = Array.from(files || [])
      list.forEach((f) => form.append('images', f))
      const res = await axios.post(
        Config.endpoints.marketplace.myListingImages(id),
        form,
        {
          headers: {
            ...authHeaders(),
            'Content-Type': 'multipart/form-data',
          },
        },
      )
      return { success: true, data: res.data?.data || [] }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در آپلود تصویر',
      }
    }
  },

  async getOffers(id, params = {}) {
    try {
      const res = await axios.get(
        Config.endpoints.marketplace.offers(id, params),
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || [] }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در دریافت پیشنهادها',
        data: [],
      }
    }
  },

  async submitOffer(id, payload) {
    try {
      const res = await axios.post(
        Config.endpoints.marketplace.offers(id),
        payload,
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null, message: res.data?.message }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در ثبت پیشنهاد',
        errors: e.response?.data?.errors,
      }
    }
  },

  async adminListings(params = {}) {
    try {
      const res = await axios.get(
        Config.endpoints.marketplace.adminListings(params),
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || [] }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا',
        data: [],
      }
    }
  },

  async adminCreate(payload) {
    try {
      const res = await axios.post(
        Config.endpoints.marketplace.adminListings(),
        payload,
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null, message: res.data?.message }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در ایجاد',
        errors: e.response?.data?.errors,
      }
    }
  },

  async adminUpdate(id, payload) {
    try {
      const res = await axios.patch(
        Config.endpoints.marketplace.adminListing(id),
        payload,
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در ویرایش',
        errors: e.response?.data?.errors,
      }
    }
  },

  async adminDelete(id) {
    try {
      await axios.delete(Config.endpoints.marketplace.adminListing(id), {
        headers: authHeaders(),
      })
      return { success: true }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در حذف',
      }
    }
  },

  async adminApprove(id) {
    try {
      const res = await axios.post(
        Config.endpoints.marketplace.adminApprove(id),
        {},
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در تایید',
      }
    }
  },

  async adminReject(id, reason = '') {
    try {
      const res = await axios.post(
        Config.endpoints.marketplace.adminReject(id),
        { reason },
        { headers: authHeaders() },
      )
      return { success: true, data: res.data?.data || null }
    } catch (e) {
      return {
        success: false,
        error: e.response?.data?.message || 'خطا در رد',
      }
    }
  },
}

export default marketplaceService
