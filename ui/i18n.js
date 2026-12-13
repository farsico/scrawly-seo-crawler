// Scrawly UI — bilingual layer (Persian default, English optional).
//
// The interface was written in English, in many components. Instead of
// rewriting every string in every component, this module translates the
// rendered DOM from a dictionary:
//
//   • exact phrases (the whole text of a node) are replaced;
//   • common counted phrases ("12 pages", "3 issues") are translated by rule;
//   • text added later (components re-render constantly) is translated by a
//     MutationObserver, so the language stays consistent as you navigate.
//
// Switching language sets <html lang> and <html dir> (RTL for Persian), so the
// whole layout flips. The choice is remembered in localStorage.
//
// New code should prefer `t('English text')` over hard-coded strings.

const KEY = 'scrawly-lang';
const SUPPORTED = ['fa', 'en'];
const DEFAULT_LANG = 'fa';

const FA = {
  // ---- shell / navigation -------------------------------------------------
  'Projects': 'پروژه‌ها',
  'Configuration': 'پیکربندی',
  'Settings': 'تنظیمات',
  'Select a Project': 'یک پروژه انتخاب کنید',
  'Dashboard': 'داشبورد',
  'Site Explorer': 'کاوش سایت',
  'Resources': 'منابع',
  'Titles': 'عنوان‌ها',
  'Issues & Audits': 'مشکلات و بازرسی‌ها',
  'Agentic': 'عامل هوشمند',
  'Agentic Checks': 'بررسی‌های عامل هوشمند',
  'Visualizations': 'نمایش‌های گرافیکی',
  'Compare': 'مقایسه',
  'Reports': 'گزارش‌ها',
  'Scrawly · Public Audit': 'Scrawly · بازرسی عمومی',
  'Public Audit': 'بازرسی عمومی',
  'Toggle color theme': 'تغییر پوسته رنگی',
  'Dark theme. Switch to light': 'پوسته تیره. تغییر به روشن',
  'Light theme. Switch to dark': 'پوسته روشن. تغییر به تیره',
  'Language': 'زبان',
  'App language': 'زبان برنامه',
  'Choose the interface language. The change applies immediately.':
    'زبان رابط کاربری را انتخاب کنید. تغییر بلافاصله اعمال می‌شود.',
  'Persian': 'فارسی',
  'English': 'انگلیسی',
  'Switch to English': 'تغییر به انگلیسی',
  'Switch to Persian': 'تغییر به فارسی',

  // ---- common words / buttons --------------------------------------------
  'Save': 'ذخیره',
  'Save changes': 'ذخیره تغییرات',
  'Cancel': 'انصراف',
  'Close': 'بستن',
  'Close panel': 'بستن پنل',
  'Delete': 'حذف',
  'Remove': 'حذف',
  'Open': 'باز کردن',
  'Back': 'بازگشت',
  'Next': 'بعدی',
  'Previous': 'قبلی',
  'Finish →': 'پایان →',
  'Start': 'شروع',
  'Stop': 'توقف',
  'Copy': 'کپی',
  'Copied ✓': 'کپی شد ✓',
  'Search': 'جستجو',
  'Loading…': 'در حال بارگذاری…',
  'Loading...': 'در حال بارگذاری...',
  'Saving…': 'در حال ذخیره…',
  'Saving...': 'در حال ذخیره...',
  'Testing connection…': 'در حال آزمایش اتصال…',
  'Saving + testing…': 'در حال ذخیره و آزمایش…',
  'Actions': 'اقدام‌ها',
  'Details': 'جزئیات',
  'Status': 'وضعیت',
  'Type': 'نوع',
  'URL': 'نشانی',
  'Title': 'عنوان',
  'Description': 'توضیح',
  'Severity': 'شدت',
  'Category': 'دسته',
  'Area': 'حوزه',
  'Count': 'تعداد',
  'Pages': 'صفحه‌ها',
  'Page': 'صفحه',
  'Issues': 'مشکلات',
  'Issue': 'مشکل',
  'Name': 'نام',
  'Value': 'مقدار',
  'Yes': 'بله',
  'No': 'خیر',
  'On': 'روشن',
  'Off': 'خاموش',
  'Auto': 'خودکار',
  'All': 'همه',
  'None': 'هیچ‌کدام',
  'Default': 'پیش‌فرض',
  'Custom': 'سفارشی',
  'Enabled': 'فعال',
  'Disabled': 'غیرفعال',
  'Unknown': 'نامشخص',
  'Not set': 'تعیین نشده',
  'not set': 'تعیین نشده',
  'Not configured': 'پیکربندی نشده',
  'Not connected': 'متصل نیست',
  'not connected': 'متصل نیست',
  'Connected': 'متصل',
  'Failed': 'ناموفق',
  'Success': 'موفق',
  'Warning': 'هشدار',
  'Error': 'خطا',
  'Info': 'اطلاعات',
  'New': 'جدید',
  'Edit': 'ویرایش',
  'Apply': 'اعمال',
  'Reset': 'بازنشانی',
  'Refresh': 'تازه‌سازی',
  'Retry': 'تلاش دوباره',
  'Test': 'آزمایش',
  'Download': 'دانلود',
  'Upload': 'بارگذاری',
  'Export': 'خروجی',
  'Import': 'ورودی',
  'Add': 'افزودن',
  'Create': 'ایجاد',
  'Update': 'به‌روزرسانی',
  'Run': 'اجرا',
  'View': 'نمایش',
  'Preview': 'پیش‌نمایش',
  'Show': 'نمایش',
  'Hide': 'پنهان',
  'Help': 'راهنما',
  'Help?': 'راهنما؟',
  'Learn more': 'بیشتر بدانید',
  'Read more': 'ادامه مطلب',
  'No data': 'داده‌ای نیست',
  'Custom / Unknown': 'سفارشی / نامشخص',
  'Custom (OpenAI-compatible)': 'سفارشی (سازگار با OpenAI)',
  'network error': 'خطای شبکه',
  'Network error.': 'خطای شبکه.',
  'Network error': 'خطای شبکه',
  'Request failed': 'درخواست ناموفق بود',
  'Save failed.': 'ذخیره ناموفق بود.',
  'Test failed.': 'آزمایش ناموفق بود.',
  'Not found yet.': 'هنوز پیدا نشده.',
  'test failed': 'آزمایش ناموفق بود',
  'About Scrawly': 'درباره Scrawly',
  'Send feedback': 'ارسال بازخورد',
  'Free edition': 'نسخه رایگان',
  'Managed edition': 'نسخه مدیریت‌شده',
  'Release publisher': 'منتشرکننده این نسخه',
  'Sina Ahmadi': 'سینا احمدی',
  'Proxy server': 'سرور پروکسی',
  'Routing': 'مسیر اتصال',
  'Off (system defaults)': 'خاموش (تنظیمات سیستم)',
  'AI only': 'فقط هوش مصنوعی',
  'Smart (AI and crawl fallback)': 'هوشمند (هوش مصنوعی و خزش در صورت نیاز)',
  'Smart mode connects directly first for public crawls. Remote AI calls use the proxy in both enabled modes. Local models stay direct.':
    'در حالت هوشمند، خزش عمومی ابتدا مستقیم انجام می‌شود و در صورت خطای اتصال از پروکسی کمک می‌گیرد. در هر دو حالت فعال، سرویس‌های هوش مصنوعی خارجی از پروکسی و مدل‌های محلی از اتصال مستقیم استفاده می‌کنند.',
  'Server URL (HTTP, HTTPS, SOCKS5)': 'آدرس سرور (HTTP، HTTPS یا SOCKS5)',
  'Username (optional, HTTP/HTTPS)': 'نام کاربری (اختیاری، برای HTTP و HTTPS)',
  'Proxy password': 'رمز پروکسی',
  'Saved. Leave blank to keep.': 'ذخیره شده، برای حفظ آن خالی بگذارید',
  'Credentials are saved locally. Clear the username to remove the password. The test contacts example.com through the proxy.':
    'اطلاعات ورود روی همین دستگاه ذخیره می‌شود. برای حذف رمز، نام کاربری را پاک کنید. آزمایش اتصال از طریق پروکسی به example.com درخواست می‌فرستد.',
  'Save and test proxy': 'ذخیره و آزمایش پروکسی',
  'Enter a proxy server URL with a port.': 'آدرس پروکسی را همراه با پورت وارد کنید.',
  'Check the proxy URL, port and credentials. SOCKS5 requires anonymous access.':
    'آدرس، پورت و اطلاعات ورود را بررسی کنید. برای SOCKS5 نام کاربری و رمز را خالی بگذارید.',
  'Proxy connection successful.': 'اتصال به پروکسی موفق بود.',
  'Saved, but the proxy test failed.': 'تنظیمات ذخیره شد، اما آزمایش پروکسی ناموفق بود.',
  'Proxy settings saved.': 'تنظیمات پروکسی ذخیره شد.',
  'Created by': 'ساخته‌شده توسط',
  'Contact': 'تماس',
  'Source code': 'کد منبع',
  'License': 'مجوز',
  'MIT License': 'مجوز MIT',
  'version': 'نسخه',
  'Scrawly': 'Scrawly',
  'Loading': 'در حال بارگذاری',

  // ---- dashboard ----------------------------------------------------------
  'Last crawled': 'آخرین خزش',
  'Re-crawl': 'خزش دوباره',
  'Site Health Score': 'امتیاز سلامت سایت',
  'Pages crawled': 'صفحه‌های خزیده‌شده',
  'Indexable': 'قابل ایندکس',
  'Not indexable': 'غیرقابل ایندکس',
  'not indexable': 'غیرقابل ایندکس',
  'Broken (4xx / 5xx)': 'خراب (4xx / 5xx)',
  'Total issues': 'همه مشکلات',
  'Issues by severity': 'مشکلات بر اساس شدت',
  'Issues by category': 'مشکلات بر اساس دسته',
  'Response codes': 'کدهای پاسخ',
  'Response Codes': 'کدهای پاسخ',
  'Crawl depth': 'عمق خزش',
  'pages by clicks from the start page': 'صفحه‌ها بر اساس شمار کلیک از صفحه شروع',
  'Segments': 'بخش‌ها',
  'Indexability': 'قابلیت ایندکس',
  'Fixability': 'قابلیت اصلاح',
  'how each issue can be fixed': 'روش اصلاح هر مشکل',
  'Content & performance': 'محتوا و عملکرد',
  'Top priority issues': 'مشکلات با بالاترین اولویت',
  'View all issues': 'دیدن همه مشکلات',
  'Fixed by agent': 'اصلاح‌شده توسط عامل',
  'Click to see what the agent fixed': 'برای دیدن اصلاح‌های عامل کلیک کنید',
  'Fixed by agent -': 'اصلاح‌شده توسط عامل -',
  'Site Architecture': 'معماری سایت',
  'Interactive crawl map - hover a node for details, click to inspect, drag to explore. Size + colour by any metric.':
    'نقشه تعاملی خزش؛ برای جزئیات روی یک گره بمانید، برای بررسی کلیک کنید و برای کاوش بکشید. اندازه و رنگ بر اساس هر شاخص.',
  'Excellent': 'عالی',
  'Good': 'خوب',
  'Needs work': 'نیازمند کار',
  'Poor': 'ضعیف',
  'Critical': 'بحرانی',
  'High': 'زیاد',
  'Medium': 'متوسط',
  'Low': 'کم',
  'Avg CLS': 'میانگین CLS',
  'Avg LCP': 'میانگین LCP',
  'Avg readability': 'میانگین خوانایی',
  'Avg words / page': 'میانگین واژه در هر صفحه',
  'Thin (<200 words)': 'کم‌محتوا (کمتر از ۲۰۰ واژه)',
  'Hard to Read (<30)': 'دشوارخوان (کمتر از ۳۰)',
  'Detailed (120+)': 'کامل (۱۲۰+)',
  'Below 30 Chars': 'کمتر از ۳۰ نویسه',
  'Over 60 Chars': 'بیش از ۶۰ نویسه',

  // ---- clients / home ----------------------------------------------------
  'Clients': 'مشتریان',
  '+ New Client': '+ مشتری جدید',
  'Add a client, connect its WordPress site, then run audits and guarded fixes.':
    'یک مشتری اضافه کنید، سایت وردپرس آن را متصل کنید، سپس بازرسی و اصلاح‌های ایمن را اجرا کنید.',
  'Recent audits': 'بازرسی‌های اخیر',
  'No clients yet.': 'هنوز مشتری ندارید.',
  '+ Add your first client': '+ نخستین مشتری خود را اضافه کنید',
  'WordPress connected': 'وردپرس متصل است',
  'WordPress connected!': 'وردپرس متصل شد!',
  'URL only': 'فقط نشانی',
  'Read-only audit · any site': 'بازرسی فقط‌خواندنی · هر سایتی',
  'Read-only report': 'گزارش فقط‌خواندنی',
  'Manage': 'مدیریت',
  'Set up': 'راه‌اندازی',
  'Run Audit': 'اجرای بازرسی',
  'Open Project': 'باز کردن پروژه',
  'Deleting…': 'در حال حذف…',
  'Delete audit': 'حذف بازرسی',
  'Delete this audit and all its data': 'حذف این بازرسی و همه داده‌های آن',
  'Remove client': 'حذف مشتری',
  'No crawls yet. Start a new one!': 'هنوز خزشی انجام نشده است. یکی شروع کنید!',
  'No crawls yet.': 'هنوز خزشی نیست.',
  'Waiting for the local Scrawly engine…': 'در انتظار موتور محلی Scrawly…',
  'Waiting for the local Scrawly engine...': 'در انتظار موتور محلی Scrawly...',
  'Audit': 'بازرسی',
  'pages': 'صفحه',
  'page': 'صفحه',
  'issues': 'مشکل',
  'issue': 'مشکل',
  'URLs': 'نشانی‌ها',
  'URLs.': 'نشانی‌ها.',
  'checks': 'بررسی',
  'findings': 'یافته',
  'results': 'نتیجه',
  'problems': 'مشکل',
  'critical': 'بحرانی',
  'high': 'زیاد',
  'medium': 'متوسط',
  'low': 'کم',
  'avg depth': 'میانگین عمق',
  'just now': 'همین حالا',
  'New Client': 'مشتری جدید',
  'Client': 'مشتری',
  'Done': 'پایان',
  'Connect': 'اتصال',
  'Add a website': 'افزودن وب‌سایت',
  'Name it and paste its URL. Scrawly detects the tech stack automatically and picks the best way to connect.':
    'یک نام برایش بگذارید و نشانی‌اش را جای‌گذاری کنید. Scrawly فناوری سایت را خودکار تشخیص می‌دهد و بهترین روش اتصال را انتخاب می‌کند.',
  'Site URL': 'نشانی سایت',
  'Connect the site': 'اتصال سایت',
  'Choose how Scrawly reaches': 'انتخاب روش دسترسی Scrawly به',
  'is ready': 'آماده است',
  'Run the first audit now, or come back any time from the Clients screen.':
    'همین حالا نخستین بازرسی را اجرا کنید، یا هر زمان از صفحه مشتریان برگردید.',
  'Back to Clients': 'بازگشت به مشتریان',
  'Run first audit →': 'اجرای نخستین بازرسی →',
  'Detecting…': 'در حال تشخیص…',
  'Checking…': 'در حال بررسی…',
  'Connection key': 'کلید اتصال',
  'File': 'فایل',
  'Contents': 'محتوا',
  'loading token…': 'در حال بارگذاری توکن…',
  '✓ Ownership verified': '✓ مالکیت تأیید شد',
  '✓ Ready to audit': '✓ آماده بازرسی',
  'Detected:': 'تشخیص:',
  'settings picked for you': 'تنظیم‌ها برای شما انتخاب شد',
  'Checking what the site is built with…': 'در حال بررسی فناوری ساخت سایت…',
  'Read-only deep audit.': 'بازرسی عمیق فقط‌خواندنی.',
  'Scrawly maps the architecture from the sitemap, then runs 250+ technical-SEO, GEO & crawlability checks on every page. Works on any tech stack - nothing is installed and nothing is written to the site.':
    'Scrawly معماری سایت را از نقشه سایت استخراج می‌کند، سپس بیش از ۲۵۰ بررسی سئوی فنی، GEO و قابلیت خزش را روی هر صفحه اجرا می‌کند. روی هر فناوری کار می‌کند؛ چیزی نصب نمی‌شود و چیزی در سایت نوشته نمی‌شود.',
  'Guarded fixes & the agentic layer need write access - add the WordPress Connector (or another write method) any time to unlock them.':
    'اصلاح‌های ایمن و لایه عامل هوشمند به دسترسی نوشتن نیاز دارند؛ هر زمان اتصال‌دهنده وردپرس (یا روش نوشتن دیگری) را اضافه کنید تا فعال شوند.',
  'In wp-admin → Plugins → Add New → Upload Plugin, upload and Activate.':
    'در wp-admin ← افزونه‌ها ← افزودن ← بارگذاری افزونه، فایل را بارگذاری و فعال کنید.',
  'Open the Scrawly menu, copy the Connection Key, paste below.':
    'منوی Scrawly را باز کنید، کلید اتصال را کپی کنید و پایین جای‌گذاری کنید.',
  'Prove you control': 'اثبات کنترل شما بر',
  'by placing a verification file at its root. Universal - works on any host.':
    'با گذاشتن یک فایل تأیید در ریشه آن. جهانی؛ روی هر میزبان کار می‌کند.',
  'Or add this meta tag to your homepage head:': 'یا این متاتگ را به head صفحه اصلی اضافه کنید:',
  '⬇ Download plugin (.zip)': '⬇ دانلود افزونه (.zip)',
  '6 KB · single file': '۶ کیلوبایت · یک فایل',
  'Could not connect. Check the URL and key.': 'اتصال ممکن نشد. نشانی و کلید را بررسی کنید.',
  'Enter a valid Site URL starting with https://': 'نشانی سایت معتبر وارد کنید که با https:// شروع شود',

  // ---- crawl wizard / configuration -------------------------------------
  'Start Crawl 🚀': 'شروع خزش 🚀',
  'Crawl started. Follow it in the live panel.': 'خزش آغاز شد. آن را در پنل زنده دنبال کنید.',
  'Crawl complete. Your results are ready.': 'خزش کامل شد. نتیجه‌ها آماده‌اند.',
  'Crawl stopped': 'خزش متوقف شد',
  'Crawl stopped.': 'خزش متوقف شد.',
  'Crawl depth': 'عمق خزش',
  'Max crawl depth': 'بیشترین عمق خزش',
  'Max threads (concurrency)': 'بیشترین رشته (هم‌زمانی)',
  'Max URI/s (rate cap)': 'بیشترین نشانی در ثانیه (سقف نرخ)',
  'Response timeout (s)': 'مهلت پاسخ (ثانیه)',
  'Max page size (KB)': 'بیشترین اندازه صفحه (کیلوبایت)',
  'Max URL length': 'بیشترین طول نشانی',
  'Max folder depth': 'بیشترین عمق پوشه',
  'Max query strings': 'بیشترین رشته پرس‌وجو',
  'Max links per URL': 'بیشترین پیوند در هر نشانی',
  'Limit crawl total (pages)': 'سقف کل خزش (صفحه)',
  'Limit crawl total per subdomain': 'سقف کل خزش برای هر زیردامنه',
  'Limit URLs per crawl depth': 'سقف نشانی‌ها در هر عمق خزش',
  'JavaScript rendering (Playwright)': 'رندر جاوااسکریپت (Playwright)',
  'Robots.txt mode': 'حالت robots.txt',
  'Robots User-Agent': 'عامل کاربر robots',
  'URL Handling': 'مدیریت نشانی',
  'Include URL patterns': 'الگوهای نشانی برای شمول',
  'Exclude URL patterns': 'الگوهای نشانی برای حذف',
  'Remove parameters': 'حذف پارامترها',
  'URL list': 'فهرست نشانی‌ها',
  'List mode': 'حالت فهرست',
  'Enable list mode': 'فعال‌سازی حالت فهرست',
  'Custom extraction + search': 'استخراج و جستجوی سفارشی',
  'Scope & discovery': 'دامنه و کشف',
  'Safe fixes and AI tools': 'اصلاح‌های ایمن و ابزارهای هوش مصنوعی',
  'Configuration profiles': 'پروفایل‌های پیکربندی',
  'Save page data': 'ذخیره داده صفحه',
  'Store HTML': 'ذخیره HTML',
  'Store rendered HTML': 'ذخیره HTML رندرشده',
  'Store hash value (exact dupes)': 'ذخیره مقدار هش (تکرار دقیق)',
  'Check linked files': 'بررسی فایل‌های پیوندشده',
  'Semantic analysis': 'تحلیل معنایی',
  'Semantic similarity + low relevance': 'شباهت معنایی و ارتباط کم',
  'Spelling & grammar': 'املا و دستور زبان',
  'Near-duplicate threshold (%)': 'آستانه تکرار نزدیک (٪)',
  'Similarity threshold': 'آستانه شباهت',
  'Ignore words': 'واژه‌های نادیده',
  'Ignore paginated URLs for dupes': 'نادیده‌گرفتن نشانی‌های صفحه‌بندی‌شده برای تکرار',
  'Ignore non-indexable for issues': 'نادیده‌گرفتن غیرقابل‌ایندکس‌ها در مشکلات',
  'Follow internal nofollow': 'دنبال‌کردن nofollow داخلی',
  'Crawl outside start folder': 'خزش بیرون از پوشه شروع',
  'Crawl all subdomains': 'خزش همه زیردامنه‌ها',
  'Pagination (rel next/prev)': 'صفحه‌بندی (rel next/prev)',
  'Follow hreflang alternates': 'دنبال‌کردن جایگزین‌های hreflang',
  'JavaScript error reporting': 'گزارش خطای جاوااسکریپت',
  'Doctype, lang, charset, head-element checks': 'بررسی DOCTYPE، lang، charset و عناصر head',
  'Flatten iframes': 'تخت‌سازی iframeها',
  'Flatten shadow DOM': 'تخت‌سازی shadow DOM',
  'Fetch CSS': 'دریافت CSS',
  'Fetch JavaScript': 'دریافت جاوااسکریپت',
  'Fetch media': 'دریافت رسانه',
  'Fetch PDFs': 'دریافت PDFها',
  'API enrichment - connect providers under Settings → Integrations':
    'غنی‌سازی API؛ ارائه‌دهندگان را در تنظیمات ← یکپارچه‌سازی‌ها متصل کنید',
  'PageSpeed Insights (CWV)': 'PageSpeed Insights (CWV)',
  'Google Search Console': 'Google Search Console',
  'Google Analytics 4': 'Google Analytics 4',
  'LanguageTool public API': 'API عمومی LanguageTool',
  'Local LanguageTool': 'LanguageTool محلی',
  'none (local)': 'هیچ‌کدام (محلی)',
  'credentials from .env - see Settings → Integrations': 'اعتبارنامه‌ها از .env؛ تنظیمات ← یکپارچه‌سازی‌ها را ببینید',
  'see Settings → Integrations for the backend': 'برای بک‌اند، تنظیمات ← یکپارچه‌سازی‌ها را ببینید',
  'Not installed': 'نصب نشده',
  'Not run': 'اجرا نشده',
  'Has Issues': 'دارای مشکل',
  'Has Forms': 'دارای فرم',
  'Has Conversions': 'دارای تبدیل',
  'Has GA4 Data': 'دارای داده GA4',
  'No GA4 Data': 'بدون داده GA4',
  'Sessions > 0': 'نشست بیشتر از صفر',

  // long configuration descriptions (shown as help text)
  'Cap the number of URLs crawled at each depth level. 0 = unlimited.':
    'شمار نشانی‌های خزیده‌شده در هر سطح عمق را محدود کنید. ۰ = بی‌نهایت.',
  'Cap total pages per subdomain. 0 = unlimited.': 'کل صفحه‌های هر زیردامنه را محدود کنید. ۰ = بی‌نهایت.',
  'Hard cap on total pages crawled - protects against runaway crawls on huge sites.':
    'سقف سخت کل صفحه‌های خزیده‌شده؛ محافظت در برابر خزش بی‌کنترل در سایت‌های بزرگ.',
  'How many pages to fetch in parallel. Higher = faster, but heavier on the target server.':
    'چند صفحه به‌طور هم‌زمان دریافت شود. بیشتر = سریع‌تر، اما بار بیشتر بر سرور مقصد.',
  'Throttle to at most this many requests per second, site-wide. 0 = unlimited.':
    'شمار درخواست‌ها در ثانیه را برای کل سایت محدود کنید. ۰ = بی‌نهایت.',
  'Give up waiting for a page’s response after this many seconds.':
    'پس از این تعداد ثانیه، انتظار برای پاسخ صفحه را رها کنید.',
  'Skip pages larger than this size in KB. 0 = unlimited.':
    'صفحه‌های بزرگ‌تر از این اندازه (کیلوبایت) را رد کنید. ۰ = بی‌نهایت.',
  'Skip URLs longer than this many characters (often junk / tracking URLs).':
    'نشانی‌های بلندتر از این تعداد نویسه را رد کنید (اغلب نشانی‌های مزاحم یا ردیابی).',
  'Skip URLs nested deeper than this many folders. 0 = unlimited.':
    'نشانی‌های تودرتودرتر از این تعداد پوشه را رد کنید. ۰ = بی‌نهایت.',
  'Skip URLs with more than this many query-string parameters. 0 = unlimited.':
    'نشانی‌های دارای بیش از این تعداد پارامتر پرس‌وجو را رد کنید. ۰ = بی‌نهایت.',
  'Only follow the first N links on each page. 0 = unlimited.':
    'در هر صفحه فقط N پیوند نخست را دنبال کنید. ۰ = بی‌نهایت.',
  'Treat #anchor URLs as separate pages. Usually off - they’re the same document.':
    'نشانی‌های دارای # را صفحه‌های جدا حساب کنید. معمولاً خاموش؛ آن‌ها همان سند هستند.',
  'Treat URLs as case-insensitive by lowercasing them, avoiding duplicate /Page vs /page.':
    'نشانی‌ها را حساس به بزرگی و کوچکی حروف نگیرید و آن‌ها را با حروف کوچک ذخیره کنید تا /Page و /page تکراری نشوند.',
  'Read robots.txt and /sitemap.xml to seed the crawl, so orphan pages that aren’t linked still get found.':
    'robots.txt و /sitemap.xml را بخوانید تا خزش آغاز شود؛ این‌گونه صفحه‌های یتیم که پیوندی ندارند هم پیدا می‌شوند.',
  'Crawl only sitemap URLs': 'فقط نشانی‌های نقشه سایت را خزش کن',
  'Crawl exactly the URLs you paste below - no link discovery.':
    'دقیقاً نشانی‌های واردشده در زیر را خزش کنید؛ بدون کشف پیوند.',
  'One URL per line. Only used when List mode is on.':
    'در هر خط یک نشانی. فقط وقتی حالت فهرست روشن است استفاده می‌شود.',
  'Only crawl URLs matching these regex patterns (an allowlist). Comma-separate multiple; leave blank to crawl everything not excluded.':
    'فقط نشانی‌های سازگار با این الگوهای regex را خزش کنید (فهرست مجاز). چند الگو را با ویرگول جدا کنید؛ خالی بگذارید تا همه نشانی‌های حذف‌نشده خزش شوند.',
  'URLs matching these regex patterns are never fetched - great for /wp-admin/, faceted filters or tracking params.':
    'نشانی‌های سازگار با این الگوها هرگز دریافت نمی‌شوند؛ مناسب /wp-admin/، فیلترهای چندوجهی یا پارامترهای ردیابی.',
  'Strip these query parameters from URLs before crawling (comma-sep), collapsing duplicate tracking URLs.':
    'این پارامترهای پرس‌وجو را پیش از خزش از نشانی‌ها حذف کنید (با ویرگول جدا شوند) تا نشانی‌های تکراری ردیابی یکی شوند.',
  'Language for spell-checking, e.g. en-US. "auto" reads each page’s <html lang>.':
    'زبان بررسی املا، مثلاً fa-IR یا en-US. مقدار «auto» مقدار <html lang> هر صفحه را می‌خواند.',
  'auto = from <html lang>, or e.g. en-GB': 'خودکار = از <html lang>، یا مثلاً fa-IR',
  'How to treat robots.txt: respect it, ignore it, or ignore-but-report what would have been blocked.':
    'نحوه برخورد با robots.txt: رعایت، نادیده‌گرفتن، یا نادیده‌گرفتن همراه با گزارش موارد مسدود.',
  'Which robots.txt user-agent group to obey (e.g. Googlebot rules vs the * catch-all).':
    'کدام گروه عامل کاربر در robots.txt رعایت شود (مثلاً قواعد Googlebot یا گروه * عمومی).',
  'The User-Agent header sent when crawling. Pick a preset or set a custom identity.':
    'سرآیند User-Agent هنگام خزش. یک پیش‌تنظیم انتخاب کنید یا هویت سفارشی بگذارید.',
  'Render each page in a headless browser (Playwright) to see JavaScript-built content - slower but accurate for SPAs.':
    'هر صفحه را در مرورگر بی‌سر (Playwright) رندر کنید تا محتوای ساخته‌شده با جاوااسکریپت دیده شود؛ کندتر اما دقیق‌تر برای SPAها.',
  'Only render the first N pages with the browser (the rest use raw HTML). 0 = render all.':
    'فقط N صفحه نخست را با مرورگر رندر کنید (بقیه HTML خام دارند). ۰ = رندر همه.',
  'Max time to wait for JavaScript / AJAX to finish when rendering a page.':
    'بیشترین زمان انتظار برای پایان جاوااسکریپت / AJAX هنگام رندر صفحه.',
  'Capture JavaScript console errors and warnings during rendering, surfaced per page.':
    'خطاها و هشدارهای کنسول جاوااسکریپت را هنگام رندر بگیرید و برای هر صفحه نمایش دهید.',
  'Inline same-origin iframe content into the page for analysis.':
    'محتوای iframe هم‌مبدأ را برای تحلیل درون صفحه بیاورید.',
  'Pull Web-Component shadow-DOM content into the page so its text and links are analysed.':
    'محتوای shadow DOM وب‌کامپوننت‌ها را در صفحه بیاورید تا متن و پیوندهایش تحلیل شوند.',
  'Save each page’s raw HTML in the database. Enables re-analysis but grows storage.':
    'HTML خام هر صفحه را در پایگاه‌داده ذخیره کنید. تحلیل دوباره را ممکن می‌کند اما فضا می‌گیرد.',
  'Save the browser-rendered HTML (post-JavaScript). Larger, but useful for debugging SPAs.':
    'HTML رندرشده با مرورگر (پس از جاوااسکریپت) را ذخیره کنید. بزرگ‌تر است اما برای اشکال‌زدایی SPAها مفید است.',
  'Compute a content hash per page to detect exact duplicates.':
    'برای هر صفحه هش محتوا بسازید تا تکرارهای دقیق پیدا شوند.',
  'Similarity % above which two pages are flagged near-duplicates (default 90%).':
    'درصد شباهتی که بالاتر از آن دو صفحه تقریباً تکراری شناخته می‌شوند (پیش‌فرض ۹۰٪).',
  'Cosine-similarity cutoff for flagging near-identical content by meaning.':
    'آستانه شباهت کسینوسی برای علامت‌زدن محتوای تقریباً یکسان از نظر معنا.',
  'Generate text embeddings to find semantically similar / low-relevance pages (needs an embeddings key).':
    'جاسازی‌های متنی بسازید تا صفحه‌های معنایی مشابه یا کم‌ارتباط پیدا شوند (به کلید embeddings نیاز دارد).',
  'Run a spelling / grammar check on each page’s content (needs a backend - see Settings → Integrations).':
    'املای متن هر صفحه را بررسی کنید (به بک‌اند نیاز دارد؛ تنظیمات ← یکپارچه‌سازی‌ها).',
  'Words to never flag as misspelled (comma-separated), e.g. brand names.':
    'واژه‌هایی که هرگز غلط املایی علامت نخورند (با ویرگول جدا شوند)، مثلاً نام برندها.',
  'Don’t flag paginated URLs (?page=2, /page/2/) as duplicates of page 1.':
    'نشانی‌های صفحه‌بندی‌شده (?page=2 یا /page/2/) را تکراری صفحه ۱ علامت نزن.',
  'Follow internal links marked rel="nofollow". Off by default, matching how search engines treat them.':
    'پیوندهای داخلی دارای rel="nofollow" را دنبال کن. پیش‌فرض خاموش است، مطابق رفتار موتورهای جستجو.',
  'Allow the crawl to leave the starting folder - e.g. start at /blog/ but roam the whole site.':
    'به خزش اجازه بده از پوشه شروع خارج شود؛ مثلاً از /blog/ شروع کند اما کل سایت را بگردد.',
  'Follow hreflang alternate links to also crawl language / region variants.':
    'پیوندهای جایگزین hreflang را دنبال کن تا نسخه‌های زبان / منطقه هم خزش شوند.',
  'Follow rel="amphtml" links to also crawl AMP versions.': 'پیوندهای rel="amphtml" را دنبال کن تا نسخه‌های AMP هم خزش شوند.',
  'Follow rel="next" / rel="prev" pagination links.': 'پیوندهای صفحه‌بندی rel="next" / "prev" را دنبال کن.',
  'Status-check outbound links to other domains - finds broken external links.':
    'وضعیت پیوندهای بیرونی به دامنه‌های دیگر را بررسی کن؛ پیوندهای بیرونی خراب پیدا می‌شوند.',
  'Fetch and status-check the CSS files pages load.': 'فایل‌های CSS صفحه‌ها را دریافت و وضعیت آن‌ها را بررسی کن.',
  'Fetch and status-check the JavaScript files pages load.':
    'فایل‌های جاوااسکریپت صفحه‌ها را دریافت و وضعیت آن‌ها را بررسی کن.',
  'Fetch and status-check media files (video / audio) pages load.':
    'فایل‌های رسانه (ویدیو / صدا) صفحه‌ها را دریافت و وضعیت آن‌ها را بررسی کن.',
  'Fetch PDFs and extract their document properties (title, author, page count).':
    'PDFها را دریافت کن و ویژگی‌های سند (عنوان، نویسنده، شمار صفحه) را استخراج کن.',
  'Discover and record the <img> resources pages reference.': 'منابع <img> ارجاع‌شده در صفحه‌ها را پیدا و ثبت کن.',
  'Also extract responsive image candidates from <img srcset>.': 'تصویرهای واکنش‌گرا را از <img srcset> هم استخراج کن.',
  'Run structural HTML checks: DOCTYPE, <html lang>, multiple <title>, charset, invalid <head> content.':
    'بررسی‌های ساختاری HTML: DOCTYPE، <html lang>، چند <title>، charset و محتوای نامعتبر <head>.',
  'Pull Core Web Vitals from Google PageSpeed Insights. Needs a free PageSpeed API key: add PAGESPEED_API_KEY to the .env file in the Scrawly folder (see docs/DESKTOP.md).':
    'شاخص‌های Core Web Vitals را از Google PageSpeed Insights بگیر. به کلید رایگان PageSpeed نیاز دارد: PAGESPEED_API_KEY را در فایل .env پوشه Scrawly بگذار (docs/DESKTOP.md را ببین).',
  'Pull impressions / clicks from Google Search Console for matched URLs.':
    'نمایش‌ها و کلیک‌ها را برای نشانی‌های منطبق از Google Search Console بگیر.',
  'Pull engagement metrics (sessions, conversions) from Google Analytics 4.':
    'شاخص‌های تعامل (نشست‌ها، تبدیل‌ها) را از Google Analytics 4 بگیر.',
  'Pull GA4 date range (days)': 'بازه تاریخ GA4 (روز)',
  'GA4 property ID': 'شناسه دارایی GA4',
  'GA4 date range (days)': 'بازه تاریخ GA4 (روز)',
  'How many days of GA4 data to pull (the lookback window).': 'چند روز داده GA4 گرفته شود (پنجره بازگشت).',
  'Your GA4 property ID (numeric), e.g. 123456789.': 'شناسه عددی دارایی GA4، مثلاً ۱۲۳۴۵۶۷۸۹.',
  'Custom extraction': 'استخراج سفارشی',
  'Regex replace (ordered)': 'جایگزینی regex (به‌ترتیب)',
  'Domains to treat as part of this site (your CDN hosts), so their assets count as internal.':
    'دامنه‌هایی که بخشی از این سایت حساب شوند (میزبان‌های CDN شما) تا دارایی‌هایشان داخلی به‌شمار آید.',
  'Request headers': 'سرآیندهای درخواست',
  'Pagination (rel next/prev)': 'صفحه‌بندی (rel next/prev)',
  'Default skips rel=nofollow': 'پیش‌فرض rel=nofollow را رد می‌کند',
  '0 = unlimited': '۰ = بی‌نهایت',
  '0 = render all pages': '۰ = رندر همه صفحه‌ها',
  'one per line - non-URL lines are ignored, so raw exports paste in as-is':
    'در هر خط یکی؛ خطوط غیرنشانی نادیده گرفته می‌شوند، پس خروجی خام مستقیماً جای‌گذاری می‌شود',
  'one per line: Name: value (e.g. Accept-Language: en-GB)':
    'در هر خط: نام: مقدار (مثلاً Accept-Language: en-US)',
  'regex, comma-sep - never fetched': 'regex، جداشده با ویرگول؛ هرگز دریافت نمی‌شود',
  'regex, comma-sep (allowlist)': 'regex، جداشده با ویرگول (فهرست مجاز)',
  'domains, comma-sep': 'دامنه‌ها، جداشده با ویرگول',
  'query keys, comma-sep - e.g. utm_source, ref, sid': 'کلیدهای پرس‌وجو، جداشده با ویرگول؛ مثلاً utm_source, ref, sid',
  'try trailing-slash / lowercase variants': 'گونه‌های بدون اسلش پایانی / حروف کوچک را امتحان کن',
  'follow alternates as pages': 'جایگزین‌ها را به‌عنوان صفحه دنبال کن',
  'follow rel=amphtml': 'دنبال‌کردن rel=amphtml',
  'Applied - excludes': 'اعمال شد؛ حذف شد',
  'pattern(s), JS render': 'الگو، رندر JS',
  'Credential accepted': 'اعتبارنامه پذیرفته شد',
  '✓ credential accepted': '✓ اعتبارنامه پذیرفته شد',
  'Show Advanced Settings': 'نمایش تنظیمات پیشرفته',
  'Hide Advanced Settings': 'پنهان‌کردن تنظیمات پیشرفته',

  // ---- issues / findings -------------------------------------------------
  'Search findings': 'جستجوی یافته‌ها',
  'Search findings, checks or areas…': 'جستجوی یافته‌ها، بررسی‌ها یا حوزه‌ها…',
  'Filter by area': 'فیلتر بر اساس حوزه',
  'Needs action': 'نیازمند اقدام',
  'Every page looks good.': 'همه صفحه‌ها خوب هستند.',
  'No issues 🎉': 'هیچ مشکلی نیست 🎉',
  'Re-run checks': 'اجرای دوباره بررسی‌ها',
  'Manual fix': 'اصلاح دستی',
  'Fix': 'اصلاح',
  'Fixed': 'اصلاح شد',
  'Undo': 'بازگرداندن',
  'Undo it': 'بازگرداندن آن',
  'Report-only - never auto-applied.': 'فقط گزارش؛ هرگز خودکار اعمال نمی‌شود.',
  'This issue can’t be auto-fixed.': 'این مشکل قابل اصلاح خودکار نیست.',
  'This issue affects the whole site, not specific pages.':
    'این مشکل کل سایت را تحت تأثیر قرار می‌دهد، نه صفحه‌های خاص.',
  'Needs a human decision before it is applied.': 'پیش از اعمال، به تصمیم انسان نیاز دارد.',
  'Scrawly can apply this automatically on a connected site.':
    'Scrawly می‌تواند این را در سایت متصل به‌طور خودکار اعمال کند.',
  'Copy a fix prompt for your coding agent': 'کپی درخواست اصلاح برای عامل کدنویسی',
  'Ask AI about this audit': 'پرسش از هوش مصنوعی درباره این بازرسی',
  'Summarize this audit': 'این بازرسی را خلاصه کن',
  'What should I fix first?': 'اول چه چیزی را اصلاح کنم؟',
  'Open this audit’s report': 'باز کردن گزارش این بازرسی',
  'Search': 'جستجو',
  'No problem - I’ll leave that one for now.': 'مشکلی نیست؛ فعلاً آن یکی را رها می‌کنم.',
  'This one needs a hands-on change; I’ve summarised what to do.':
    'این مورد به تغییر دستی نیاز دارد؛ کارهایی که باید بکنید را خلاصه کردم.',
  'Already working on this issue.': 'همین حالا روی این مشکل کار می‌شود.',
  'The fix could not be completed. Please try again.': 'اصلاح کامل نشد. دوباره تلاش کنید.',
  'The fix could not be started. Please try again.': 'اصلاح آغاز نشد. دوباره تلاش کنید.',
  'The fix stopped before finishing. Please try again.': 'اصلاح پیش از پایان متوقف شد. دوباره تلاش کنید.',
  'Explain the health score': 'توضیح امتیاز سلامت',
  'Open a project first': 'نخست یک پروژه باز کنید',
  'No recorded fixes for this issue.': 'هیچ اصلاح ثبت‌شده‌ای برای این مشکل نیست.',
  'Nothing recorded yet.': 'هنوز چیزی ثبت نشده.',

  // ---- public audit ------------------------------------------------------
  'Start the audit': 'شروع بازرسی',
  'Checking your pages': 'در حال بررسی صفحه‌های شما',
  'Audit started': 'بازرسی آغاز شد',
  'Your latest audit': 'آخرین بازرسی شما',
  'your latest audit': 'آخرین بازرسی شما',
  'latest audit': 'آخرین بازرسی',
  'No audit loaded': 'بازرسی بارگذاری نشده',
  'No audit loaded - open a project first': 'بازرسی بارگذاری نشده؛ نخست یک پروژه باز کنید',
  'Enter a website address to audit.': 'برای بازرسی، نشانی یک وب‌سایت را وارد کنید.',
  'Run a free, read-only audit of any website.': 'از هر وب‌سایتی بازرسی رایگان و فقط‌خواندنی بگیرید.',
  'Audit-ready': 'آماده بازرسی',
  'Check again': 'بررسی دوباره',
  'The crawl could not start. Please try again.': 'خزش آغاز نشد. دوباره تلاش کنید.',
  'The crawl could not finish. Check the address and your connection, then try again.':
    'خزش کامل نشد. نشانی و اتصال خود را بررسی کنید و دوباره تلاش کنید.',
  'This crawl cannot start right now.': 'این خزش همین حالا آغاز نمی‌شود.',
  'This audit cannot start right now.': 'این بازرسی همین حالا آغاز نمی‌شود.',
  'This crawl stopped, probably because the app was restarted. Please start it again.':
    'این خزش متوقف شد؛ احتمالاً برنامه دوباره راه‌اندازی شده است. دوباره شروع کنید.',
  'Could not start the crawl again. Please try again.': 'شروع دوباره خزش ممکن نشد. دوباره تلاش کنید.',
  'Could not find this audit to run it again.': 'این بازرسی برای اجرای دوباره پیدا نشد.',
  'Could not start the audit.': 'بازرسی آغاز نشد.',

  // ---- resources / titles / agentic -------------------------------------
  'Search resource URLs…': 'جستجوی نشانی منابع…',
  'No resources match this filter.': 'هیچ منبعی با این فیلتر سازگار نیست.',
  'No resources recorded for this crawl. (Enable CSS / JavaScript / Media under Configuration → Extraction.)':
    'هیچ منبعی برای این خزش ثبت نشده. (CSS / جاوااسکریپت / رسانه را در پیکربندی ← استخراج فعال کنید.)',
  'Fits on Google.': 'در گوگل کامل نمایش داده می‌شود.',
  'Google may cut this title off. Shorten it so it shows in full.':
    'گوگل ممکن است این عنوان را کوتاه کند. آن را کوتاه‌تر کنید تا کامل نمایش داده شود.',
  'No title found': 'عنوانی پیدا نشد',
  'No meta description found for this page.': 'برای این صفحه توضیح متایی پیدا نشد.',
  'Too thin for AI. Add the key details (what the page offers, the main names and topics) so AI can understand and recommend it.':
    'برای هوش مصنوعی بسیار کم‌محتواست. جزئیات کلیدی (آنچه صفحه ارائه می‌دهد، نام‌ها و موضوع‌های اصلی) را اضافه کنید تا هوش مصنوعی آن را بفهمد و توصیه کند.',
  'Good detail for AI. Google shows the first part; the full text still helps AI understand the page.':
    'جزئیات برای هوش مصنوعی خوب است. گوگل بخش اول را نشان می‌دهد؛ متن کامل به فهم صفحه توسط هوش مصنوعی کمک می‌کند.',
  'Too thin for AI': 'برای هوش مصنوعی کم‌محتوا',
  'Needs review': 'نیازمند بازبینی',
  'Needs attention': 'نیازمند توجه',
  'Open a project to see its agentic readiness.': 'برای دیدن آمادگی عامل هوشمند، یک پروژه باز کنید.',
  'No agentic report for this crawl yet - it predates the Agentic Checks pass.':
    'هنوز گزارش عامل هوشمندی برای این خزش نیست؛ این خزش پیش از اجرای بررسی‌های عامل هوشمند انجام شده است.',
  'Could not load the agentic report.': 'گزارش عامل هوشمند بارگذاری نشد.',
  'Could not run the checks again. Please try again.': 'اجرای دوباره بررسی‌ها ممکن نشد. دوباره تلاش کنید.',
  'This issue affects the whole site, not specific pages.': 'این مشکل کل سایت را تحت تأثیر قرار می‌دهد، نه صفحه‌های خاص.',
  'Read information': 'اطلاعات خواندن',
  'origin-level': 'سطح مبدأ',

  // ---- AI assistant ------------------------------------------------------
  'Ask the audit analyst': 'از تحلیلگر بازرسی بپرسید',
  'Audit AI assistant': 'دستیار هوش مصنوعی بازرسی',
  'Reopen audit analyst': 'بازکردن دوباره تحلیلگر بازرسی',
  'Open AI settings': 'باز کردن تنظیمات هوش مصنوعی',
  'AI provider': 'ارائه‌دهنده هوش مصنوعی',
  'AI provider saved.': 'ارائه‌دهنده هوش مصنوعی ذخیره شد.',
  'AI test failed.': 'آزمایش هوش مصنوعی ناموفق بود.',
  'AI connected!': 'هوش مصنوعی متصل شد!',
  'Failed to save AI provider.': 'ذخیره ارائه‌دهنده هوش مصنوعی ناموفق بود.',
  'Send': 'ارسال',
  'Thinking…': 'در حال فکر کردن…',
  'Provider': 'ارائه‌دهنده',
  'API format': 'قالب API',
  'Base URL': 'نشانی پایه',
  'Model': 'مدل',
  'API key': 'کلید API',
  'Test connection': 'آزمایش اتصال',
  'Anthropic (Claude)': 'Anthropic (Claude)',
  'OpenAI': 'OpenAI',
  'DeepSeek': 'DeepSeek',
  'OpenRouter': 'OpenRouter',
  'GLM / Zhipu': 'GLM / Zhipu',
  'Nara Router': 'Nara Router',
  'OpenCode': 'OpenCode',
  'OpenAI-compatible': 'سازگار با OpenAI',
  'Anthropic': 'Anthropic',
  'Pick a preset to auto-fill the endpoint and model. Choose “Custom” for any OpenAI-compatible API.':
    'یک پیش‌تنظیم انتخاب کنید تا نشانی و مدل خودکار پر شوند. برای هر API سازگار با OpenAI گزینه «سفارشی» را بزنید.',
  'The wire protocol. “Anthropic” for Claude’s Messages API; “OpenAI-compatible” for everything else.':
    'پروتکل ارتباط. برای Messages API کلود «Anthropic» و برای بقیه «سازگار با OpenAI».',
  'The API endpoint root, e.g. https://api.openai.com/v1. Presets fill this for you.':
    'ریشه نشانی API، مثلاً https://api.openai.com/v1. پیش‌تنظیم‌ها این را پر می‌کنند.',
  'The model identifier the provider expects, for example claude-sonnet-5 or gpt-4o-mini.':
    'شناسه مدلی که ارائه‌دهنده انتظار دارد، مثلاً claude-sonnet-5 یا gpt-4o-mini.',
  'Stored on this computer. Leave blank to keep the saved key when re-saving other fields.':
    'روی همین رایانه ذخیره می‌شود. برای نگه‌داشتن کلید ذخیره‌شده هنگام ذخیره دوباره، خالی بگذارید.',
  'Powers AI fix suggestions and the floating audit analyst. Bring your own key - any Anthropic or OpenAI-compatible endpoint (OpenAI, DeepSeek, OpenRouter, GLM, Nara, custom…). Your key is stored on this computer and never shown here.':
    'از پیشنهادهای اصلاح هوش مصنوعی و تحلیلگر شناور بازرسی پشتیبانی می‌کند. کلید خود را بیاورید؛ هر نقطه پایانی Anthropic یا سازگار با OpenAI (OpenAI، DeepSeek، OpenRouter، GLM، Nara، سفارشی…). کلید شما روی همین رایانه ذخیره می‌شود و هرگز اینجا نشان داده نمی‌شود.',
  'The model identifier the provider expects, for example claude-sonnet-5 or gpt-4o-mini.':
    'شناسه مدل مورد انتظار ارائه‌دهنده، مثلاً claude-sonnet-5 یا gpt-4o-mini.',
  'sk-… (leave blank to keep saved)': 'sk-… (برای نگه‌داشتن کلید ذخیره‌شده خالی بگذارید)',
  'model name': 'نام مدل',
  'https://api.example.com/v1': 'https://api.example.com/v1',
  'Bring your own': 'کلید خودتان',

  // ---- report branding / reports ----------------------------------------
  'Report branding': 'برندسازی گزارش',
  'White-label the exported Technical SEO Audit report with your own identity. Applied to every report you generate.':
    'گزارش بازرسی سئوی فنی خروجی را با هویت خودتان برند کنید. روی همه گزارش‌های ساخته‌شده اعمال می‌شود.',
  'Agency name': 'نام آژانس',
  'Accent color': 'رنگ اصلی',
  'Logo URL': 'نشانی لوگو',
  'Contact line': 'خط تماس',
  'Shown on the report cover and footer. Defaults to “Scrawly”.':
    'روی جلد و پانوشت گزارش نمایش داده می‌شود. پیش‌فرض «Scrawly» است.',
  'Your brand color, used for headings, charts and highlights in the report.':
    'رنگ برند شما، برای عنوان‌ها، نمودارها و برجسته‌سازی‌های گزارش.',
  'Optional. A public https link to your logo (PNG/SVG). Shown on the report cover.':
    'اختیاری. پیوند عمومی https به لوگوی شما (PNG/SVG). روی جلد گزارش نمایش داده می‌شود.',
  'Optional footer line - website, email or phone shown on every page.':
    'خط اختیاری پانوشت؛ وب‌سایت، ایمیل یا تلفن که در هر صفحه نمایش داده می‌شود.',
  'Your agency': 'آژانس شما',
  'hello@youragency.com': 'hello@youragency.com',
  'https://…/logo.png': 'https://…/logo.png',
  'Save branding': 'ذخیره برندسازی',
  'Report branding saved.': 'برندسازی گزارش ذخیره شد.',
  'Branding': 'برندسازی',
  'Customise branding': 'سفارشی‌سازی برندسازی',
  'Using the default Scrawly branding - add your agency name, logo and colour.':
    'از برندسازی پیش‌فرض Scrawly استفاده می‌شود؛ نام آژانس، لوگو و رنگ خود را اضافه کنید.',
  'Technical SEO Audit': 'بازرسی سئوی فنی',
  'Audit report': 'گزارش بازرسی',
  'A polished, client-ready Technical SEO Audit - white-labelled with your brand identity, generated on demand.':
    'یک بازرسی سئوی فنی حرفه‌ای و آماده برای مشتری، با برند خودتان و تولید درخواستی.',
  'Print / Save PDF': 'چاپ / ذخیره PDF',
  'Open report': 'باز کردن گزارش',
  'Open a project to preview its report.': 'برای پیش‌نمایش گزارش، یک پروژه باز کنید.',
  "What's inside": 'چه چیزی درون گزارش است',
  'Branded cover with the overall health score': 'جلد برندشده با امتیاز کلی سلامت',
  'Executive summary & key metrics': 'خلاصه مدیریتی و شاخص‌های کلیدی',
  'Severity, response-code, category & depth charts': 'نمودارهای شدت، کد پاسخ، دسته و عمق',
  'Prioritised recommendations with concrete fixes': 'توصیه‌های اولویت‌بندی‌شده با اصلاح‌های مشخص',
  'Full findings grouped by domain': 'همه یافته‌ها بر اساس دامنه',
  'Preparing your PDF…': 'در حال آماده‌سازی PDF…',
  'Could not create the PDF. Please try again.': 'ساخت PDF ممکن نشد. دوباره تلاش کنید.',
  'Could not open the report. Please try again.': 'باز کردن گزارش ممکن نشد. دوباره تلاش کنید.',
  'Report saved to your computer.': 'گزارش روی رایانه شما ذخیره شد.',
  'Could not save the export. Please try again.': 'ذخیره خروجی ممکن نشد. دوباره تلاش کنید.',
  'Building preview…': 'در حال ساخت پیش‌نمایش…',
  'Preview unavailable.': 'پیش‌نمایش در دسترس نیست.',

  // ---- compare -----------------------------------------------------------
  'Compare crawls': 'مقایسه خزش‌ها',
  'See what changed between two crawls - resolved issues, regressions, and added or removed pages.':
    'ببینید بین دو خزش چه تغییر کرده؛ مشکلات حل‌شده، بازگشت‌ها و صفحه‌های افزوده یا حذف‌شده.',
  'Baseline': 'پایه',
  'older': 'قدیمی‌تر',
  'Compared with': 'مقایسه با',
  'newer': 'جدیدتر',
  'Pick two crawls above, then press': 'دو خزش بالا را انتخاب کنید، سپس بزنید',
  'Compare failed': 'مقایسه ناموفق بود',
  'Failed to compare crawls': 'مقایسه خزش‌ها ناموفق بود',
  'New issues': 'مشکلات جدید',
  'New pages': 'صفحه‌های جدید',
  'New URLs': 'نشانی‌های جدید',
  'Missing pages': 'صفحه‌های گم‌شده',
  'Missing URLs': 'نشانی‌های گم‌شده',
  'Changed pages': 'صفحه‌های تغییرکرده',
  'Changed URLs': 'نشانی‌های تغییرکرده',
  'Missing Titles': 'عنوان‌های گم‌شده',
  'Duplicate Titles': 'عنوان‌های تکراری',
  'Missing Meta': 'متای گم‌شده',
  'Missing': 'گم‌شده',
  'Resolved': 'حل‌شده',
  'Regressions': 'بازگشت‌ها',
  'Improved': 'بهبودیافته',
  'in baseline, gone from newer': 'در پایه بود، در جدید نیست',
  "didn't exist in the baseline": 'در پایه وجود نداشت',

  // ---- feedback / about --------------------------------------------------
  'A free, open-source technical SEO and GEO crawler. Audit any website for search and AI-search readiness, see what to fix, and fix WordPress sites safely. No account, no limits, free forever.':
    'یک خزنده سئوی فنی و GEO رایگان و متن‌باز. هر وب‌سایتی را برای آمادگی در جستجو و جستجوی هوش مصنوعی بازرسی کنید، بفهمید چه چیزی را اصلاح کنید و سایت‌های وردپرس را ایمن اصلاح کنید. بدون حساب، بدون محدودیت، همیشه رایگان.',
  'Scrawly is a free, open-source technical SEO and GEO crawler and site audit tool.':
    'Scrawly یک خزنده و ابزار بازرسی سایت سئوی فنی و GEO رایگان و متن‌باز است.',
  'Your note': 'یادداشت شما',
  'Send note': 'ارسال یادداشت',
  'Write a note': 'یادداشت بنویسید',
  'Please write a note first.': 'نخست یک یادداشت بنویسید.',
  'Sending your note. This can take a few seconds.': 'در حال ارسال یادداشت. ممکن است چند ثانیه طول بکشد.',
  'Thanks, your note was sent.': 'ممنون؛ یادداشت شما ارسال شد.',
  'Could not send right now.': 'همین حالا ارسال ممکن نشد.',
  'Scrawly feedback': 'بازخورد Scrawly',
  'Feedback': 'بازخورد',
  'Write to the maintainer': 'نوشتن به نگه‌دارنده',
  'Not signed in': 'وارد نشده‌اید',

  // ---- validation / errors ----------------------------------------------
  'Could not save client.': 'ذخیره مشتری ممکن نشد.',
  'Could not remove client.': 'حذف مشتری ممکن نشد.',
  'Could not delete.': 'حذف ممکن نشد.',
  'Could not delete this audit. Please try again.': 'حذف این بازرسی ممکن نشد. دوباره تلاش کنید.',
  'Could not create profile.': 'ساخت پروفایل ممکن نشد.',
  'Could not load preset.': 'بارگذاری پیش‌تنظیم ممکن نشد.',
  'Could not save the plugin. Please try again.': 'ذخیره افزونه ممکن نشد. دوباره تلاش کنید.',
  'Could not start the Google connection.': 'شروع اتصال گوگل ممکن نشد.',
  'Could not write this one.': 'نوشتن این مورد ممکن نشد.',
  'Client Error (4xx)': 'خطای مشتری (4xx)',
  'Server Error (5xx)': 'خطای سرور (5xx)',
  'Success (2xx)': 'موفق (2xx)',
  'No Response': 'بدون پاسخ',
  'Non-indexable / broken': 'غیرقابل ایندکس / خراب',
  'Not checked': 'بررسی نشده',
  'Not set up': 'راه‌اندازی نشده',
  'Checking your pages': 'در حال بررسی صفحه‌های شما',
  'Error loading crawl data': 'خطا در بارگذاری داده خزش',
  'This version has no tracking data.': 'این نسخه داده ردیابی ندارد.',
  'Search / highlight URLs…': 'جستجو / برجسته‌سازی نشانی‌ها…',
  'Search across all columns...': 'جستجو در همه ستون‌ها...',
  'Move up (higher priority)': 'انتقال به بالا (اولویت بیشتر)',
  'New profile name:': 'نام پروفایل جدید:',
  'Profile deleted.': 'پروفایل حذف شد.',
  'Preset applied to the fields - Save As a profile to keep it.':
    'پیش‌تنظیم روی فیلدها اعمال شد؛ برای نگه‌داشتن آن، به‌عنوان پروفایل ذخیره کنید.',
  'Choose a tech stack first.': 'نخست یک فناوری انتخاب کنید.',
  'Please choose a client first, or add one from the Clients screen.':
    'نخست یک مشتری انتخاب کنید، یا از صفحه مشتریان یکی اضافه کنید.',
  'Enter a client name.': 'نام مشتری را وارد کنید.',
  'Ownership verified!': 'مالکیت تأیید شد!',
  'Verify by file': 'تأیید با فایل',
  'Prove ownership': 'اثبات مالکیت',
  'Paste the Connection Key from the plugin.': 'کلید اتصال را از افزونه جای‌گذاری کنید.',
  'Plugin saved. Upload it in WordPress under Plugins, Add New.':
    'افزونه ذخیره شد. آن را در وردپرس از بخش افزونه‌ها ← افزودن بارگذاری کنید.',
  'Disconnect Google? Scrawly will revoke the token and forget it.':
    'گوگل قطع شود؟ Scrawly توکن را باطل و فراموش می‌کند.',
  'Google disconnected.': 'گوگل قطع شد.',
  'Google connected!': 'گوگل متصل شد!',
  'Google approval timed out. Click Connect to try again.':
    'مهلت تأیید گوگل تمام شد. برای تلاش دوباره «اتصال» را بزنید.',
  'Approve access in your browser. This page updates automatically.':
    'دسترسی را در مرورگر خود تأیید کنید. این صفحه خودکار به‌روز می‌شود.',
  'Adding Google data': 'در حال افزودن داده گوگل',
  'Transform': 'تبدیل',
  'Auto-generated': 'تولید خودکار',
  'Connected · fixes enabled': 'متصل · اصلاح‌ها فعال',
  'URL only': 'فقط نشانی',
  'WordPress Connector': 'اتصال‌دهنده وردپرس',
  'WordPress connections': 'اتصال‌های وردپرس',
  'Each client connects its own WordPress site through the setup wizard, enabling guarded auto-fixes.':
    'هر مشتری از طریق ویزارد راه‌اندازی، سایت وردپرس خود را متصل می‌کند تا اصلاح‌های خودکار ایمن فعال شوند.',
  'Manage clients': 'مدیریت مشتریان',
  'Looking for crawl settings?': 'دنبال تنظیمات خزش هستید؟',
  'Depth, rendering, robots, URL include/exclude, extraction and duplicate rules live in reusable Configuration profiles.':
    'عمق، رندر، robots، شمول/حذف نشانی، استخراج و قواعد تکرار در پروفایل‌های پیکربندی قابل استفاده مجدد هستند.',
  'Open Configuration': 'باز کردن پیکربندی',
  'App-wide connections, keys and report branding. Crawl behavior - depth, rendering, URL rules, extraction - lives in':
    'اتصال‌ها، کلیدها و برندسازی گزارش در کل برنامه. رفتار خزش (عمق، رندر، قواعد نشانی، استخراج) در',
  'Configuration profiles': 'پروفایل‌های پیکربندی',
  'Integrations': 'یکپارچه‌سازی‌ها',
  'Connect the services Scrawly enriches crawls with. Secrets live in':
    'سرویس‌هایی را که Scrawly خزش‌ها را با آن‌ها غنی می‌کند متصل کنید. رازها در',
  'and are never shown here.': 'هستند و هرگز اینجا نشان داده نمی‌شوند.',
  '.env': '.env',
  'Test connection': 'آزمایش اتصال',

  // ---- API-provided categories -----------------------------------------
  'Crawlability': 'قابلیت خزش',
  'Indexability': 'قابلیت ایندکس',
  'Titles & Meta': 'عنوان‌ها و متا',
  'Titles & meta': 'عنوان‌ها و متا',
  'Canonicalization': 'کانونیکال‌سازی',
  'Content quality': 'کیفیت محتوا',
  'Structured data': 'داده ساختاریافته',
  'Internal linking': 'پیوند داخلی',
  'Performance': 'عملکرد',
  'Core Web Vitals': 'شاخص‌های Core Web Vitals',
  'AI search (GEO)': 'جستجوی هوش مصنوعی (GEO)',
  'Agentic web': 'وب عامل‌محور',
  'Security': 'امنیت',
  'Accessibility': 'دسترس‌پذیری',
  'International': 'بین‌المللی',
  'Mobile': 'موبایل',
  'Images': 'تصویرها',
  'Sitemaps': 'نقشه‌های سایت',
  'Redirects': 'تغییرمسیرها',
  'Response codes': 'کدهای پاسخ',
  'URL structure': 'ساختار نشانی',
  'JavaScript': 'جاوااسکریپت',
  'WordPress': 'وردپرس',

  // ---- remaining interface labels -----------------------------------------
  'Meta Description': 'توضیح متا',
  'Meta Robots': 'متای robots',
  'Page Titles': 'عنوان‌های صفحه',
  'All pages': 'همه صفحه‌ها',
  'All URLs': 'همه نشانی‌ها',
  'what do I fix first?': 'اول چه چیزی را اصلاح کنم؟',
  'What should I fix first?': 'اول چه چیزی را اصلاح کنم؟',
  '⚠ Orphan': '⚠ صفحه یتیم',
  'Orphans (0 inlinks)': 'صفحه‌های یتیم (۰ پیوند ورودی)',
  'Inlinks / Outlinks': 'پیوندهای ورودی / خروجی',
  '0 inlinks': '۰ پیوند ورودی',
  '✓ Branding saved.': '✓ برندسازی ذخیره شد.',
  '✓ connected': '✓ متصل شد',
  '✓ Ownership verified': '✓ مالکیت تأیید شد',
  '✗ Failed to save.': '✗ ذخیره ناموفق بود.',
  '✗ Network error.': '✗ خطای شبکه.',
  '✨ Write with AI': '✨ نوشتن با هوش مصنوعی',
  'Write with AI': 'نوشتن با هوش مصنوعی',
  'Assume pages are HTML': 'فرض کن صفحه‌ها HTML هستند',
  'attr (css)': 'ویژگی (CSS)',
  'Authenticated crawl (web-form login)': 'خزش احرازشده (ورود با فرم وب)',
  'CDNs (treat as internal)': 'CDNها (به‌عنوان داخلی)',
  'Check spelling & grammar': 'بررسی املا و دستور زبان',
  'Clicks from the start page': 'کلیک از صفحه شروع',
  'Content area + duplicates': 'ناحیه محتوا + تکرارها',
  'Crawl #fragment identifiers': 'خزش شناسه‌های #fragment',
  'Crawl only the URLs listed in the sitemap - don’t follow links to discover more.':
    'فقط نشانی‌های فهرست‌شده در نقشه سایت را خزش کن؛ پیوندها را برای کشف بیشتر دنبال نکن.',
  'descriptions too thin for AI': 'توضیح‌های بسیار کم برای هوش مصنوعی',
  'Detection confidence': 'اطمینان تشخیص',
  'detect failed': 'تشخیص ناموفق بود',
  'Discover & seed sitemap': 'کشف و بذرپاشی نقشه سایت',
  'DOCTYPE, lang, charset, head-element checks': 'بررسی DOCTYPE، lang، charset و عناصر head',
  'e.g. 498765432 - listed under Settings → Integrations':
    'مثلاً 498765432؛ در تنظیمات ← یکپارچه‌سازی‌ها فهرست شده است',
  'e.g. Acme Corp': 'مثلاً شرکت آکمی',
  'Exclude elements/classes': 'حذف عناصر/کلاس‌ها',
  'Include elements/classes': 'شامل عناصر/کلاس‌ها',
  'External links': 'پیوندهای بیرونی',
  'Extract images from IMG srcset': 'استخراج تصویرها از IMG srcset',
  'Finding and crawling pages': 'یافتن و خزش صفحه‌ها',
  'Fuzzy URL matching': 'تطبیق فازی نشانی',
  'Googlebot Desktop': 'گوگل‌بات دسکتاپ',
  'Googlebot Smartphone': 'گوگل‌بات موبایل',
  'Hide issues that only affect non-indexable pages, focusing the report on what Google sees.':
    'مشکلاتی که فقط صفحه‌های غیرقابل‌ایندکس را تحت تأثیر می‌گذارند پنهان کن تا گزارش بر آنچه گوگل می‌بیند تمرکز کند.',
  'home → sections → pages': 'خانه ← بخش‌ها ← صفحه‌ها',
  'Ignore (don\'t fetch)': 'نادیده بگیر (دریافت نکن)',
  'Ignore but report': 'نادیده بگیر اما گزارش کن',
  'Invalid Date': 'تاریخ نامعتبر',
  'less than': 'کمتر از',
  'greater than': 'بیشتر از',
  'List mode - check exactly these URLs, no link discovery':
    'حالت فهرست؛ دقیقاً همین نشانی‌ها بررسی شوند، بدون کشف پیوند',
  'Live crawl console': 'کنسول زنده خزش',
  'Local (unlimited)': 'محلی (بی‌نهایت)',
  'Log in with a web form before crawling (staging / members areas). Credentials come from .env - see Settings → Integrations.':
    'پیش از خزش با یک فرم وب وارد شوید (محیط آزمایشی / ناحیه اعضا). اعتبارنامه‌ها از .env می‌آیند؛ تنظیمات ← یکپارچه‌سازی‌ها را ببینید.',
  'Lowercase discovered URLs': 'نشانی‌های کشف‌شده را کوچک کن',
  'max depth': 'بیشترین عمق',
  'needs an embeddings provider': 'به ارائه‌دهنده embeddings نیاز دارد',
  'needs the Google connection': 'به اتصال گوگل نیاز دارد',
  'Network error saving branding.': 'خطای شبکه در ذخیره برندسازی.',
  'Network error saving client.': 'خطای شبکه در ذخیره مشتری.',
  'Network error while testing.': 'خطای شبکه هنگام آزمایش.',
  'new Critical / High issues': 'مشکلات بحرانی / زیاد جدید',
  'No -': 'خیر -',
  'no applicable checks': 'هیچ بررسی قابل اعمالی نیست',
  'No crawled pages to graph yet.': 'هنوز صفحه‌ای برای نمودار نیست.',
  'No pages to show for this audit yet.': 'هنوز صفحه‌ای برای نمایش در این بازرسی نیست.',
  'No rationale provided.': 'دلیلی ارائه نشده.',
  'Open this audit\'s report': 'باز کردن گزارش این بازرسی',
  'PDF properties': 'ویژگی‌های PDF',
  'Perform HTML validation': 'اعتبارسنجی HTML',
  'points elsewhere': 'جای دیگری اشاره می‌کند',
  'Press ⌘C': '⌘C را بزنید',
  'Public API': 'API عمومی',
  'Record the cookies each page sets.': 'کوکی‌هایی که هر صفحه می‌گذارد ثبت کن.',
  'Remove rule': 'حذف قاعده',
  'Render sample': 'رندر نمونه',
  'Respect (enforce)': 'رعایت (اجبار)',
  'Respect canonical (hide from UI)': 'رعایت canonical (پنهان در رابط)',
  'Respect noindex (hide from UI)': 'رعایت noindex (پنهان در رابط)',
  'run failed': 'اجرا ناموفق بود',
  'Saving results': 'ذخیره نتیجه‌ها',
  'Scrawly (default)': 'Scrawly (پیش‌فرض)',
  'segment name': 'نام بخش',
  'service isn\'t reachable': 'سرویس در دسترس نیست',
  'set (in .env)': 'تنظیم‌شده (در .env)',
  'Show crawl console': 'نمایش کنسول خزش',
  'Shown in chat': 'نمایش در گفتگو',
  'starts with': 'شروع با',
  'The site itself and its other audits are not affected. This cannot be undone.':
    'خود سایت و بازرسی‌های دیگرش تحت تأثیر قرار نمی‌گیرند. این کار قابل بازگشت نیست.',
  'this audit': 'این بازرسی',
  'this issue': 'این مشکل',
  'the audit': 'بازرسی',
  'titles too long for Google': 'عنوان‌های بیش از حد بلند برای گوگل',
  'Treat canonicalised pages as pointing elsewhere and de-emphasise them.':
    'صفحه‌های کانونیکال‌شده را مانند اشاره‌کننده به جای دیگر در نظر بگیر و اهمیت آن‌ها را کم کن.',
  'Treat noindex pages as non-indexable and hide them from index-focused views.':
    'صفحه‌های noindex را غیرقابل‌ایندکس بگیر و از نماهای متمرکز بر ایندکس پنهان کن.',
  'URL rewriting (applied to discovered URLs)': 'بازنویسی نشانی (روی نشانی‌های کشف‌شده اعمال می‌شود)',
  'with issues': 'دارای مشکل',
  'x ago': 'پیش',
  'your last audit': 'آخرین بازرسی شما',
  'your API catalog is missing': 'کاتالوگ API شما موجود نیست',
  'acceptance criteria and a verification command so the agent can prove the fix landed.':
    'معیارهای پذیرش و یک فرمان تأیید تا عامل بتواند اعمال اصلاح را اثبات کند.',
  'AJAX timeout (s)': 'مهلت AJAX (ثانیه)',
  'graph load failed': 'بارگذاری نمودار ناموفق بود',
  'Fetch CSS': 'دریافت CSS',
  'Fetch JavaScript': 'دریافت جاوااسکریپت',
  'Fetch media': 'دریافت رسانه',
  'Fetch PDFs': 'دریافت PDFها',
  'Doctype, lang, charset, head-element checks': 'بررسی DOCTYPE، lang، charset و عناصر head',
  '0–1 (default 0.92)': '۰ تا ۱ (پیش‌فرض ۰.۹۲)',
  'No crawled pages to graph yet.': 'هنوز صفحه‌ای برای نمودار نیست.',
  'Open a project to see its agentic readiness.': 'برای دیدن آمادگی عامل هوشمند، یک پروژه باز کنید.',
  'Extract images from IMG srcset': 'استخراج تصویرها از IMG srcset',
};

// Whole phrases that include a number. Kept separate from FA so the same
// rule works for Persian digits or Latin ones.
const COUNT_RULES = [
  [/^(\d[\d,]*)\s+pages?$/i, (m, n) => `${n} صفحه`],
  [/^(\d[\d,]*)\s+issues?$/i, (m, n) => `${n} مشکل`],
  [/^(\d[\d,]*)\s+URLs?$/i, (m, n) => `${n} نشانی`],
  [/^(\d[\d,]*)\s+checks?$/i, (m, n) => `${n} بررسی`],
  [/^(\d[\d,]*)\s+findings?$/i, (m, n) => `${n} یافته`],
  [/^(\d[\d,]*)\s+results?$/i, (m, n) => `${n} نتیجه`],
  [/^(\d[\d,]*)\s+min(?:ute)?s?\s+ago$/i, (m, n) => `${n} دقیقه پیش`],
  [/^(\d[\d,]*)\s+h(?:our)?s?\s+ago$/i, (m, n) => `${n} ساعت پیش`],
  [/^(\d[\d,]*)\s+d(?:ay)?s?\s+ago$/i, (m, n) => `${n} روز پیش`],
  [/^(\d[\d,]*)\s+of\s+(\d[\d,]*)\s+pages$/i, (m, a, b) => `${a} از ${b} صفحه`],
  [/^(\d[\d,]*)\s+of\s+(\d[\d,]*)$/, (m, a, b) => `${a} از ${b}`],
  [/^(\d[\d,]*)\s+critical\s*·\s*(\d[\d,]*)\s+high$/i, (m, a, b) => `${a} بحرانی · ${b} زیاد`],
  [/^(\d[\d,]*)\s+passed$/i, (m, n) => `${n} قبول`],
  [/^(\d[\d,]*)\s+failed$/i, (m, n) => `${n} ناموفق`],
  [/^(\d[\d,]*)\s+checks?\s+passed$/i, (m, n) => `${n} بررسی قبول شد`],
  [/^(\d[\d,]*)\s+issue(?:s)?\s+found$/i, (m, n) => `${n} مشکل پیدا شد`],
  [/^(\d[\d,]*)\s+page(?:s)?\s+found$/i, (m, n) => `${n} صفحه پیدا شد`],
  [/^(\d[\d,]*):(\d[\d,]*)$/, (m, a, b) => `${a}:${b}`],
];

// Composite strings produced with interpolated values. Translated by pattern.
const PHRASE_RULES = [
  [/^Audit of (.+) started\. Follow it in the live panel\.$/i,
    (m, host) => `بازرسی ${host} آغاز شد. آن را در پنل زنده دنبال کنید.`],
  [/^Removed (.+)\.$/i, (m, name) => `${name} حذف شد.`],
  [/^Removed (.+?)$/i, (m, name) => `${name} حذف شد`],
  [/^Deleted (.+): (\d+) pages and (\d+) findings removed\.$/i,
    (m, label, p, f) => `حذف شد ${label}: ${p} صفحه و ${f} یافته پاک شدند.`],
  [/^Loading (.+)\.\.\.$/, (m, name) => `در حال بارگذاری ${name}...`],
  [/^White-labelled as (.+?)( with your logo)?\.$/,
    (m, name, logo) => `با برند ${name}${logo ? ' و لوگوی شما' : ''} سفارشی‌سازی شده است.`],
  [/^(\d+) page(?:s)? of (\d+) since the last crawl\.?$/i,
    (m, a, b) => `${a} صفحه از ${b} از آخرین خزش.`],
  [/^Needs action \((\d+)\)$/i, (m, n) => `نیازمند اقدام (${n})`],
  [/^Showing (\d+) of (\d+)$/i, (m, a, b) => `نمایش ${a} از ${b}`],
  [/^Version (.+)$/i, (m, v) => `نسخه ${v}`],
  [/^(\d+)\s*%\s+of\s+pages$/i, (m, n) => `${n}٪ صفحه‌ها`],
  [/^· (\d+)% · settings picked for you$/i,
    (m, n) => `· ${n}٪ · تنظیم‌ها برای شما انتخاب شد`],
  [/^Audit-ready · (.+)$/,
    (m, label) => `آماده بازرسی · ${FA[label] || label}`],
  [/^✓ Connected to WordPress(?: ([\d.]+))?(?: · SEO: (.+?))?(?: · fixes (enabled|disabled on site))?$/,
    (m, version, seo, fixes) => `✓ به وردپرس متصل شد${version ? ' ' + version : ''}` +
      `${seo ? ` · سئو: ${seo}` : ''}` +
      `${fixes ? ` · اصلاح‌ها ${fixes === 'enabled' ? 'فعال' : 'غیرفعال در سایت'}` : ''}`],
];

const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
let lang = DEFAULT_LANG;
let observer = null;
const originalText = new WeakMap();
const originalAttrs = new WeakMap();

export function normalizeLang(value) {
  return SUPPORTED.includes(value) ? value : DEFAULT_LANG;
}

export function storedLang() {
  try {
    return normalizeLang(localStorage.getItem(KEY) || DEFAULT_LANG);
  } catch {
    return DEFAULT_LANG;
  }
}

export function getLanguage() {
  return lang;
}

export function isPersian() {
  return lang === 'fa';
}

/** Direct helper for new code: translate one string in the current language. */
export function t(english) {
  if (lang !== 'fa') return english;
  return translateCore(String(english).replace(/\s+/g, ' ').trim());
}

function translateCore(core) {
  if (!core) return core;
  if (Object.prototype.hasOwnProperty.call(FA, core)) return FA[core];
  for (const [re, fn] of COUNT_RULES) {
    const m = core.match(re);
    if (m) {
      const out = fn(...m);
      if (out) return out;
    }
  }
  for (const [re, fn] of PHRASE_RULES) {
    const m = core.match(re);
    if (m) {
      const out = fn(...m);
      if (out) return out;
    }
  }
  // Phrases joined by " · " — translate each part when all parts are known.
  if (core.includes(' · ')) {
    const parts = core.split(' · ');
    const translated = parts.map((p) => FA[p] || (COUNT_RULES.some(([re]) => re.test(p)) ? translateCore(p) : p));
    if (translated.some((part, i) => part !== parts[i])) return translated.join(' · ');
  }
  return core;
}

function translateText(raw) {
  if (lang !== 'fa') return raw;
  const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!match) return raw;
  const lead = match[1];
  const core = match[2].replace(/\s+/g, ' ');
  const trail = match[3];
  if (!core) return raw;
  const out = translateCore(core);
  return out === core ? raw : lead + out + trail;
}

function shouldSkip(el) {
  if (!el) return false;
  if (el.closest && el.closest('[data-i18n-skip], .mono, code, pre, textarea, script, style')) {
    // .mono often contains URLs and code; translating it would corrupt data.
    return true;
  }
  return false;
}

function translateNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const parent = node.parentElement;
    if (!parent || shouldSkip(parent)) return;
    if (['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE'].includes(parent.tagName)) return;
    const raw = node.nodeValue;
    const next = translateText(raw);
    if (next !== raw) {
      if (!originalText.has(node)) originalText.set(node, raw);
      node.nodeValue = next;
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  // Attributes (placeholder, title, aria-label) are UI text even on .mono
  // fields; translating them cannot corrupt values (only known phrases match).
  if (node.closest && node.closest('[data-i18n-skip], script, style, textarea')) return;
  for (const attr of ATTRS) {
    if (!node.hasAttribute(attr)) continue;
    const raw = node.getAttribute(attr);
    const next = translateText(raw);
    if (next !== raw) {
      const saved = originalAttrs.get(node) || {};
      if (!(attr in saved)) saved[attr] = raw;
      originalAttrs.set(node, saved);
      node.setAttribute(attr, next);
    }
  }
}

function restoreNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (originalText.has(node)) {
      node.nodeValue = originalText.get(node);
      originalText.delete(node);
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const saved = originalAttrs.get(node);
  if (saved) {
    for (const [attr, value] of Object.entries(saved)) node.setAttribute(attr, value);
    originalAttrs.delete(node);
  }
}

function restoreTree(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) { restoreNode(root); return; }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
  restoreNode(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) restoreNode(n);
  if (root.querySelectorAll) {
    for (const el of root.querySelectorAll('*')) restoreNode(el);
  }
}

function translateTree(root) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    translateNode(root);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE) translateNode(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) translateNode(n);
  if (root.querySelectorAll) {
    for (const el of root.querySelectorAll('*')) {
      if (ATTRS.some((a) => el.hasAttribute(a))) translateNode(el);
    }
  }
}

function applyDocumentLanguage(next) {
  const html = document.documentElement;
  html.lang = next === 'fa' ? 'fa' : 'en';
  html.dir = next === 'fa' ? 'rtl' : 'ltr';
  document.title = next === 'fa'
    ? 'Scrawly: بازرسی رایگان سئو و GEO سایت'
    : 'Scrawly: free SEO and GEO site audit';
  const meta = document.querySelector('meta[name="description"]');
  if (meta) {
    meta.setAttribute('content', next === 'fa'
      ? 'Scrawly یک خزنده و ابزار بازرسی سایت سئوی فنی و GEO رایگان و متن‌باز است.'
      : 'Scrawly is a free, open-source technical SEO and GEO crawler and site audit tool.');
  }
}

/** Switch language now, translate the visible page and notify components. */
export function setLanguage(next, { persist = true } = {}) {
  lang = normalizeLang(next);
  if (persist) {
    try { localStorage.setItem(KEY, lang); } catch { /* private mode */ }
  }
  applyDocumentLanguage(lang);
  // Persian: translate the visible page. English: put back the original text
  // saved before translation, so switching back is always possible.
  if (lang === 'fa') translateTree(document.body);
  else restoreTree(document.body);
  document.dispatchEvent(new CustomEvent('scrawly-languagechange', { detail: { lang } }));
  updateToggles();
}

function updateToggles() {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.textContent = lang === 'fa' ? 'EN' : 'فا';
    const label = lang === 'fa' ? 'Switch to English' : 'Switch to Persian';
    btn.title = label;
    btn.setAttribute('aria-label', label);
  });
}

export function createLanguageToggle() {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'icon-btn rail-toggle lang-toggle';
  btn.setAttribute('data-lang-toggle', '1');
  btn.setAttribute('data-i18n-skip', '1');
  btn.textContent = lang === 'fa' ? 'EN' : 'فا';
  btn.title = lang === 'fa' ? 'Switch to English' : 'Switch to Persian';
  btn.setAttribute('aria-label', btn.title);
  btn.addEventListener('click', () => setLanguage(lang === 'fa' ? 'en' : 'fa'));
  return btn;
}

function startObserver() {
  if (observer) return;
  observer = new MutationObserver((mutations) => {
    if (lang !== 'fa') return;
    for (const mut of mutations) {
      if (mut.type === 'childList') {
        for (const n of mut.addedNodes) translateTree(n);
      } else if (mut.type === 'attributes' && ATTRS.includes(mut.attributeName)) {
        translateNode(mut.target);
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
}

export function initI18n() {
  lang = storedLang();
  applyDocumentLanguage(lang);
  // The page markup is English; translate it once the DOM exists, then keep
  // translating whatever components render later.
  translateTree(document.body);
  startObserver();
  document.addEventListener('scrawly:rendered', () => translateTree(document.body));
}

export const FA_DICTIONARY = FA;
