import { LocaleProvider, LocaleConsumer } from '@/components/fastui/arrangement'

export function Example({ en = false } = {}) {
  return (
    <LocaleProvider locale={en ? 'en-US' : 'zh-CN'}>
      <LocaleConsumer>
        {(locale) => new Intl.NumberFormat(locale, { style: 'currency', currency: en ? 'USD' : 'CNY' }).format(1250)}
      </LocaleConsumer>
    </LocaleProvider>
  )
}
