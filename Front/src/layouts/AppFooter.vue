<template>
  <footer class="no-print mt-auto border-t bg-white py-7">
    <div
      class="page-container flex flex-col items-center justify-between gap-4 text-center text-xs leading-6 text-muted-foreground sm:flex-row sm:text-right"
    >
      <p>کلیه حقوق این سایت محفوظ و متعلق به شرکت خدمات گردشگری است.</p>
      <div class="flex gap-5">
        <RouterLink to="/flights" class="hover:text-primary">جست‌وجوی پرواز</RouterLink
        ><RouterLink to="/signup/airline" class="hover:text-primary"
          >ثبت‌نام شرکت هواپیمایی</RouterLink
        >
      </div>
    </div>
  </footer>
</template>
