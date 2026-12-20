import { expect, test, type Page } from '@playwright/test'

const password = 'Integration123!'
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P8z8BQDwAFgAI/ScL6WQAAAABJRU5ErkJggg==',
  'base64',
)

async function login(page: Page, phone: string) {
  await page.goto('/login?redirect=/account/profile')
  await page.getByLabel('شماره موبایل', { exact: false }).fill(phone)
  await page
    .getByLabel(/^رمز عبور/)
    .first()
    .fill(password)
  await page.getByRole('button', { name: 'ورود به حساب کاربری' }).click()
  await expect(page).toHaveURL((url) => url.pathname === '/account/profile')
}

async function selectOption(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

async function birthDate(page: Page) {
  await page.getByRole('button', { name: 'تاریخ تولد', exact: false }).click()
  const calendar = page.locator('[data-slot="calendar"]')
  await calendar.locator('select').nth(1).selectOption('1370')
  await calendar
    .locator('[data-slot="calendar-cell-trigger"]:not([data-disabled]):not([data-outside-view])')
    .first()
    .click()
}

test('real customer registration, paged search, empty-201 booking, persisted passengers and ticket', async ({
  page,
}) => {
  const errors: string[] = []
  const failures: string[] = []
  const searchPages: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    const url = new URL(response.url())
    if (/^\/(api|auth|profile)\//.test(url.pathname) && response.status() >= 400)
      failures.push(`${response.status()} ${url.pathname}`)
    if (url.pathname === '/api/Flights' && url.search) searchPages.push(url.search)
  })
  await page.goto('/signup')
  await page.getByLabel(/^نام /).first().fill('علی')
  await page.getByLabel('نام خانوادگی', { exact: false }).fill('رضایی')
  await page.getByLabel('شماره موبایل', { exact: false }).fill('09120000003')
  await page.getByLabel('ایمیل', { exact: false }).fill('customer@example.com')
  await birthDate(page)
  await selectOption(page, 'جنسیت', 'مرد')
  await page
    .getByLabel(/^رمز عبور/)
    .first()
    .fill(password)
  await page.getByLabel('تکرار رمز عبور', { exact: false }).fill(password)
  await page.getByRole('button', { name: 'ایجاد حساب کاربری' }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  await login(page, '09120000003')
  await page.getByLabel('نام', { exact: false }).first().fill('رضا')
  await page.getByRole('button', { name: 'ذخیرهٔ تغییرات' }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  await page.reload()
  await expect(page.getByLabel('نام', { exact: false }).first()).toHaveValue('رضا')
  await page.evaluate(() => {
    sessionStorage.setItem(
      'flightSearchParams',
      JSON.stringify({
        originAirportId: '1',
        destinationAirportId: '2',
        flightDate: '2030-01-15',
        passengers: 1,
      }),
    )
  })
  await page.goto('/flights')
  await expect(page.getByRole('article')).toHaveCount(105)
  expect(
    searchPages.some((query) => new URLSearchParams(query).get('PageNumber') === '2'),
  ).toBeTruthy()
  await page.getByRole('button', { name: 'رزرو پرواز', exact: true }).first().click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'مرحله بعد؛ اطلاعات مسافران' }).click()
  await expect(page).toHaveURL(/\/booking\/1$/)
  await page.getByLabel('نام', { exact: false }).first().fill('علی')
  await page.getByLabel('نام خانوادگی', { exact: false }).fill('رضایی')
  await page.getByLabel('کد ملی', { exact: false }).fill('1234567891')
  await birthDate(page)
  await selectOption(page, 'جنسیت', 'مرد')
  const posted = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === '/api/Bookings' &&
      response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: 'تأیید و ثبت رزرو' }).click()
  const response = await posted
  expect(response.status()).toBe(201)
  expect(await response.text()).toBe('')
  await expect(page).toHaveURL(/\/booking\/success$/)
  await page.goto('/account/bookings')
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(page.getByRole('article')).toContainText('تهران')
  await expect(page.getByRole('article')).toContainText('کیش')
  await page.getByRole('button', { name: 'مشاهده و چاپ بلیط' }).click()
  await expect(page).toHaveURL(/\/booking\/success$/)
  await page.getByRole('button', { name: 'مشاهده و دانلود بلیط' }).click()
  await expect(page.getByRole('dialog')).toContainText('1234567891')
  const remainingSeats = await page.evaluate(async () => {
    const path = '/src/services/travel.ts'
    const { travelApi } = (await import(path)) as typeof import('../../src/services/travel')
    return (await travelApi.flight(1)).availableSeats
  })
  expect(remainingSeats).toBe(179)
  expect(errors).toEqual([])
  expect(failures).toEqual([])
})

test('real profile, avatar, password change, validation errors and rejected session', async ({
  page,
}) => {
  await page.goto('/')
  const result = await page.evaluate(
    async ({ password, image }) => {
      const accountPath = '/src/services/account.ts'
      const httpPath = '/src/services/http.ts'
      const { accountApi } = (await import(
        accountPath
      )) as typeof import('../../src/services/account')
      const { ApiError } = (await import(httpPath)) as typeof import('../../src/services/http')
      await accountApi.register('customer', {
        PhoneNumber: '09120000004',
        Password: password,
        FirstName: 'تست',
        LastName: 'اتصال',
        Gender: 1,
      })
      const auth = await accountApi.login('09120000004', password)
      localStorage.setItem('token', auth.access_token)
      const before = await accountApi.profile()
      await accountApi.uploadAvatar(
        new File([Uint8Array.from(atob(image), (c) => c.charCodeAt(0))], 'avatar.png', {
          type: 'image/png',
        }),
      )
      const after = await accountApi.profile()
      const asset = await fetch(after.imageUrl!)
      await accountApi.changePassword({
        CurrentPassword: password,
        NewPassword: 'Changed123!',
        ConfirmNewPassword: 'Changed123!',
      })
      const next = await accountApi.login('09120000004', 'Changed123!')
      let validation = 0
      try {
        await accountApi.update('customer', { Gender: 9 })
      } catch (error) {
        if (error instanceof ApiError) validation = error.status
      }
      let expiredEvent = false
      window.addEventListener(
        'auth:expired',
        () => {
          expiredEvent = true
        },
        { once: true },
      )
      localStorage.setItem('token', 'invalid-test-token')
      let rejected = 0
      try {
        await accountApi.profile()
      } catch (error) {
        if (error instanceof ApiError) rejected = error.status
      }
      return {
        role: before.roleId,
        details: before.customerDetails,
        image: after.imageUrl,
        assetStatus: asset.status,
        changed: Boolean(next.access_token),
        validation,
        rejected,
        cleared: localStorage.getItem('token') === null,
        expiredEvent,
      }
    },
    { password, image: png.toString('base64') },
  )
  expect(result).toMatchObject({
    role: 3,
    details: { firstName: 'تست', gender: 1 },
    assetStatus: 200,
    changed: true,
    validation: 422,
    rejected: 401,
    cleared: true,
    expiredEvent: true,
  })
  expect(result.image).toMatch(/^\/static\/uploads\/.+\.png$/)
})

test('real admin city/airport multipart uploads and same-origin image proxy', async ({ page }) => {
  await login(page, '09120000001')
  await page.goto('/manage/cities/new')
  await page.getByLabel('نام شهر', { exact: false }).fill('شیراز آزمایشی')
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'city.png', mimeType: 'image/png', buffer: png })
  await page.getByRole('button', { name: 'ثبت شهر', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  await page.goto('/manage/airports/new')
  await selectOption(page, 'شهر', 'شیراز آزمایشی')
  await page.getByLabel('نام فرودگاه', { exact: false }).fill('فرودگاه آزمایشی')
  await page.getByLabel('کد IATA', { exact: false }).fill('TST')
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'airport.png', mimeType: 'image/png', buffer: png })
  await page.getByRole('button', { name: 'ثبت فرودگاه', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  const result = await page.evaluate(async () => {
    const path = '/src/services/travel.ts'
    const { travelApi } = (await import(path)) as typeof import('../../src/services/travel')
    const city = (await travelApi.cities()).find((city) => city.name === 'شیراز آزمایشی')!
    const airport = (await travelApi.airports()).find((airport) => airport.iataCode === 'TST')!
    return {
      cityId: city.id,
      airport: await travelApi.airport(airport.id),
      cityImage: (await fetch(city.imageUrl!)).status,
      airportImage: (await fetch(airport.imageUrl!)).status,
    }
  })
  expect(result.airport).toMatchObject({
    cityId: result.cityId,
    iataCode: 'TST',
    name: 'فرودگاه آزمایشی',
  })
  expect(result.cityImage).toBe(200)
  expect(result.airportImage).toBe(200)
})

test('real airline profile, flight creation and passenger endpoint', async ({ page }) => {
  await login(page, '09120000002')
  await expect(page.getByLabel('نام شرکت', { exact: false })).toHaveValue('هواپیمایی آزمایشی')
  await page.goto('/manage/flights/new')
  await selectOption(page, 'فرودگاه مبدأ', 'مهرآباد تهران')
  await selectOption(page, 'فرودگاه مقصد', 'فرودگاه کیش')
  await page.getByLabel('زمان پرواز', { exact: false }).fill('2030-01-16T09:00')
  await page.getByLabel('زمان فرود', { exact: false }).fill('2030-01-16T10:30')
  await page.getByLabel('شماره پرواز', { exact: false }).fill('IT-NEW')
  await page.getByRole('button', { name: 'ثبت پرواز', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  const created = await page.evaluate(async () => {
    const path = '/src/services/travel.ts'
    const { travelApi } = (await import(path)) as typeof import('../../src/services/travel')
    return travelApi.flights({
      originAirportId: '1',
      destinationAirportId: '2',
      flightDate: '2030-01-16',
      passengers: 1,
    })
  })
  expect(created).toHaveLength(1)
  expect(created[0]).toMatchObject({
    flightNumber: 'IT-NEW',
    capacity: 180,
    availableSeats: 180,
    price: 5000000,
    departureTime: '2030-01-16T05:30:00Z',
  })
  await page.goto(`/manage/flights/${created[0]!.id}/passengers`)
  await expect(page.getByRole('heading', { name: 'فهرست مسافران پرواز' })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'هنوز مسافری برای این پرواز ثبت نشده است' }),
  ).toBeVisible()
})
