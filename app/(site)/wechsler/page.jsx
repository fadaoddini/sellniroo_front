import WechslerSlot from '@/components/modules/WechslerSlot'

export const metadata = {
  title: 'آزمون وکسلر | شبیه‌سازی آموزشی',
  description:
    'شبیه‌سازی آموزشی آزمون هوش وکسلر با چهار شاخص درک کلامی، استدلال ادراکی، حافظه کاری و سرعت پردازش',
  robots: { index: false, follow: false },
}

export default function WechslerPage() {
  return (
    <>
      <h1 className="sr-only">آزمون وکسلر — شبیه‌سازی آموزشی</h1>
      <WechslerSlot />
    </>
  )
}
