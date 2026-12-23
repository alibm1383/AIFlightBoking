import { expect, test, type Page } from '@playwright/test'
import { mockApi, session, searchSession, token } from './fixtures/api'

async function selectOption(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label, exact: true }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}
async function selectDate(page: Page, label: string, pastYear?: string) {
  await page.getByRole('button', { name: label, exact: false }).click()
  const calendar = page.locator('[data-slot="calendar"]')
  await expect(calendar).toBeVisible()
  if (pastYear) await calendar.locator('select').nth(1).selectOption(pastYear)
  await calendar
    .locator('[data-slot="calendar-cell-trigger"]:not([data-disabled]):not([data-outside-view])')
    .first()
    .click()
}

test('home, Persian calendar, search query, sorting and accessible flight dialog', async ({
  page,
}) => {
  const requests = await mockApi(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'مقایسه و رزرو پروازهای ارزان' })).toBeVisible()
  await page.screenshot({ path: test.info().outputPath('home-desktop.png'), fullPage: true })
  await selectOption(page, 'فرودگاه مبدأ', 'مهرآباد تهران (THR)')
  await selectOption(page, 'فرودگاه مقصد', 'فرودگاه کیش (KIH)')
  await selectDate(page, 'تاریخ پرواز')
  await page.getByRole('button', { name: 'جست‌وجو', exact: true }).click()
  await expect(page).toHaveURL(/\/flights$/)
  await expect(page.getByRole('article')).toHaveCount(2)
  expect(
    requests.some((r) =>
      /^\/api\/Flights\?SourceId=1&DestinationId=2&DepartureDate=\d{4}-\d{2}-\d{2}&PageSize=100&PageNumber=1$/.test(
        r.path,
      ),
    ),
  ).toBeTruthy()
  await page.getByRole('tab', { name: 'کمترین قیمت' }).click()
  await expect(page.getByRole('article').first()).toContainText('IR-712')
  await page.getByRole('button', { name: 'جزئیات پرواز' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy()
  }
  await page.screenshot({ path: test.info().outputPath('page.png'), fullPage: true })
  expect(errors).toEqual([])
})

test('guest login continues booking, validates national code and posts the booking API contract', async ({
  page,
}) => {
  const requests = await mockApi(page)
  await searchSession(page)
  await page.goto('/flights')
  await page.getByRole('button', { name: 'رزرو پرواز', exact: true }).first().click()
  await expect(page.getByRole('button', { name: 'ورود و ادامهٔ رزرو' })).toBeDisabled()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'ورود و ادامهٔ رزرو' }).click()
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await page.getByLabel('شماره موبایل', { exact: false }).fill('09123456789')
  await page
    .getByLabel(/^رمز عبور/)
    .first()
    .fill('testpassword')
  await page.getByRole('button', { name: 'ورود به حساب کاربری' }).click()
  await expect(page).toHaveURL(/\/booking\/11$/)
  await page.getByLabel('نام', { exact: false }).first().fill('علی')
  await page.getByLabel('نام خانوادگی', { exact: false }).fill('رضایی')
  await page.getByLabel('کد ملی', { exact: false }).fill('1111111111')
  await selectDate(page, 'تاریخ تولد', '1370')
  await selectOption(page, 'جنسیت', 'مرد')
  await page.getByRole('button', { name: 'تأیید و ثبت رزرو' }).click()
  await expect(page.getByRole('alert')).toContainText('کد ملی')
  expect(requests.filter((r) => r.method === 'POST' && r.path === '/api/Bookings')).toHaveLength(0)
  // Generate a valid non-repeated Iranian national code for the fixture.
  const prefix = '123456789'
  const remainder = [...prefix].reduce((sum, d, i) => sum + Number(d) * (10 - i), 0) % 11
  const nationalCode = `${prefix}${remainder < 2 ? remainder : 11 - remainder}`
  await page.getByLabel('کد ملی', { exact: false }).fill(nationalCode)
  await page.getByRole('button', { name: 'تأیید و ثبت رزرو' }).click()
  await expect(page).toHaveURL(/\/booking\/success$/)
  const posted = requests.filter((r) => r.method === 'POST' && r.path === '/api/Bookings')
  expect(posted).toHaveLength(1)
  expect(JSON.parse(posted[0]!.body!)).not.toHaveProperty('userId')
  expect(JSON.parse(posted[0]!.body!)).toMatchObject({
    flightId: 11,
    passengers: [{ firstName: 'علی', lastName: 'رضایی', nationalCode, gender: 0 }],
  })
  const login = requests.find((r) => r.path === '/auth/login')!
  expect(new URLSearchParams(login.body!).get('grant_type')).toBe('password')
  await page.getByRole('button', { name: 'مشاهده و دانلود بلیط' }).click()
  await expect(page.getByRole('dialog')).toContainText(nationalCode)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('#app')).toBeHidden()
  await expect(page.locator('.print-ticket')).toBeVisible()
  const printed = await page.getByRole('dialog').boundingBox()
  expect(printed?.y).toBeGreaterThanOrEqual(0)
  expect(printed?.x).toBeGreaterThanOrEqual(0)
  expect(printed?.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.screenshot({ path: test.info().outputPath('ticket-print.png'), fullPage: true })
})

test('account pages, profile contract and ticket history use account and travel APIs', async ({
  page,
}) => {
  const requests = await mockApi(page)
  await session(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/account/profile')
  await expect(page.getByLabel('نام', { exact: false }).first()).toHaveValue('علی')
  await page.getByLabel('نام', { exact: false }).first().fill('رضا')
  await page.getByRole('button', { name: 'ذخیرهٔ تغییرات' }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  expect(
    JSON.parse(requests.find((r) => r.path === '/profile/update/customer')!.body!),
  ).toMatchObject({ FirstName: 'رضا', Gender: 0, Email: 'ali@example.com' })
  await page.getByRole('button', { name: 'تغییر رمز عبور', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto('/account/bookings')
  await page.getByRole('button', { name: 'مشاهده و چاپ بلیط' }).click()
  await expect(page).toHaveURL(/\/booking\/success$/)
  expect(requests.some((r) => r.path === '/api/Bookings/91/passengers')).toBeTruthy()
  for (const path of [
    '/account/payments',
    '/account/travelers',
    '/account/settings',
    '/account/delete',
  ]) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    await page.setViewportSize({ width: 375, height: 900 })
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBeTruthy()
  }
  await page.screenshot({ path: test.info().outputPath('page.png'), fullPage: true })
  expect(errors).toEqual([])
})

test('role guards and admin city/airport multipart contracts', async ({ page }) => {
  const requests = await mockApi(page, 1)
  await session(page, 1)
  await page.goto('/manage/cities/new')
  await page.getByLabel('نام شهر', { exact: false }).fill('شیراز')
  await page.locator('input[type="file"]').setInputFiles({
    name: 'city.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIW2P8z8BQDwAFgAI/ScL6WQAAAABJRU5ErkJggg==',
      'base64',
    ),
  })
  await page.getByRole('button', { name: 'ثبت شهر', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  expect(requests.find((r) => r.method === 'POST' && r.path === '/api/Cities')!.body).toContain(
    'name="Name"',
  )
  await page.goto('/manage/airports/new')
  await selectOption(page, 'شهر', 'تهران')
  await page.getByLabel('نام فرودگاه', { exact: false }).fill('فرودگاه آزمایشی')
  await page.getByLabel('کد IATA', { exact: false }).fill('tst')
  await page
    .locator('input[type="file"]')
    .setInputFiles({ name: 'airport.png', mimeType: 'image/png', buffer: Buffer.from('image') })
  await page.getByRole('button', { name: 'ثبت فرودگاه', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  const multipart = requests.find((r) => r.method === 'POST' && r.path === '/api/Airports')!.body!
  expect(multipart).toContain('name="CityId"')
  expect(multipart).toContain('name="IataCode"')
  expect(multipart).toContain('TST')
  await page.goto('/manage/flights/new')
  await expect(page).toHaveURL(/\/account\/profile$/)
})

test('airline registration, flight defaults and passenger endpoint', async ({ page }) => {
  const requests = await mockApi(page, 2)
  await page.goto('/signup/airline')
  await page.getByLabel('نام شرکت هواپیمایی', { exact: false }).fill('شرکت هواپیمایی آزمایشی')
  await page.getByLabel('شماره موبایل', { exact: false }).fill('09123456789')
  await page
    .getByLabel(/^رمز عبور/)
    .first()
    .fill('testpassword')
  await page.getByLabel('تکرار رمز عبور', { exact: false }).fill('testpassword')
  await page.getByRole('button', { name: 'ایجاد حساب کاربری' }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  expect(
    JSON.parse(requests.find((r) => r.path === '/auth/register/airline')!.body!),
  ).toMatchObject({ CompanyName: 'شرکت هواپیمایی آزمایشی', PhoneNumber: '09123456789' })
  await page.evaluate((token) => localStorage.setItem('token', token), token(2))
  await page.goto('/manage/flights/new')
  await selectOption(page, 'فرودگاه مبدأ', 'مهرآباد تهران')
  await selectOption(page, 'فرودگاه مقصد', 'فرودگاه کیش')
  await page.getByLabel('زمان پرواز', { exact: false }).fill('2027-01-15T09:00')
  await page.getByLabel('زمان فرود', { exact: false }).fill('2027-01-15T10:30')
  await page.getByLabel('شماره پرواز', { exact: false }).fill('IR-100')
  await page.getByRole('button', { name: 'ثبت پرواز', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  const flightBody = JSON.parse(
    requests.find((r) => r.method === 'POST' && r.path === '/api/Flights')!.body!,
  )
  expect(flightBody).not.toHaveProperty('airlineId')
  expect(flightBody).not.toHaveProperty('availableSeats')
  expect(flightBody).toMatchObject({
    sourceId: 1,
    destinationId: 2,
    capacity: 180,
    price: 5000000,
    departureTime: '2027-01-15T05:30:00.000Z',
  })
  await page.goto('/manage/flights/11/passengers')
  await expect(page.getByRole('cell', { name: 'علی رضایی' })).toBeVisible()
  expect(requests.some((r) => r.path === '/api/Flights/11/passengers')).toBeTruthy()
})

test('network failures, expired sessions, unknown routes and mobile menu', async ({ page }) => {
  await mockApi(page)
  await page.route('**/api/Airports', (route) => route.abort('failed'))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('ارتباط با سرور')
  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'باز کردن منو' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.goto('/account/profile')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  await page.goto('/missing-page')
  await expect(page.getByRole('heading', { name: 'صفحهٔ مورد نظر پیدا نشد' })).toBeVisible()
})

test('customer registration preserves PascalCase fields and Persian birth-date conversion', async ({
  page,
}) => {
  const requests = await mockApi(page)
  await page.goto('/signup')
  await page.getByLabel(/^نام /).first().fill('علی')
  await page.getByLabel('نام خانوادگی', { exact: false }).fill('رضایی')
  await page.getByLabel('شماره موبایل', { exact: false }).fill('۰۹۱۲۳۴۵۶۷۸۹')
  await page.getByLabel('ایمیل', { exact: false }).fill('ali@example.com')
  await selectDate(page, 'تاریخ تولد', '1370')
  await selectOption(page, 'جنسیت', 'مرد')
  await page
    .getByLabel(/^رمز عبور/)
    .first()
    .fill('testpassword')
  await page.getByLabel('تکرار رمز عبور', { exact: false }).fill('testpassword')
  await page.getByRole('button', { name: 'ایجاد حساب کاربری' }).click()
  await expect(page.getByRole('status')).toContainText('با موفقیت')
  const body = JSON.parse(requests.find((r) => r.path === '/auth/register/customer')!.body!)
  expect(body).toMatchObject({
    FirstName: 'علی',
    LastName: 'رضایی',
    PhoneNumber: '09123456789',
    Gender: 0,
    Email: 'ali@example.com',
  })
  expect(body.BirthDate).toMatch(/^199[12]-\d{2}-\d{2}$/)
})

test('expired token and HTTP 401 clear the session and protect account routes', async ({
  page,
}) => {
  await mockApi(page)
  await page.addInitScript(() => {
    localStorage.setItem(
      'token',
      `header.${btoa(JSON.stringify({ user_id: 3, exp: 1 }))}.signature`,
    )
  })
  await page.goto('/account/profile')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull()
  await page.evaluate((value) => localStorage.setItem('token', value), token())
  await page.route('**/profile/me', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      body: JSON.stringify({ detail: 'نشست منقضی شده' }),
    }),
  )
  await page.goto('/account/bookings')
  await expect(page).toHaveURL(/\/login\?redirect=/)
  expect(await page.evaluate(() => localStorage.getItem('token'))).toBeNull()
})
