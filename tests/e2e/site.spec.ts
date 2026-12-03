import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SCREENSHOT_DIR = path.resolve(
  process.cwd(),
  'test-results/review-screenshots'
);

const EXPECTED_IMAGES = [
  '/images/hero-swfl-estate.jpg',
  '/images/tier-coastal-breeze.jpg',
  '/images/tier-gulf-estate.jpg',
  '/images/tier-sanctuary-reserve.jpg',
  '/images/showcase-coastal-lanai.jpg',
] as const;

const TIERS = [
  { id: 'coastal-breeze', name: 'Coastal Breeze', price: '$480' },
  { id: 'gulf-estate', name: 'Gulf Estate', price: '$890' },
  { id: 'sanctuary-reserve', name: 'Sanctuary Reserve', price: '$1,650' },
] as const;

interface NetworkAndErrorTracker {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  badResponses: string[];
}

function attachErrorListeners(page: Page): NetworkAndErrorTracker {
  const tracker: NetworkAndErrorTracker = {
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    badResponses: [],
  };

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const locUrl = msg.location()?.url;
      tracker.consoleErrors.push(
        locUrl ? `${msg.text()} (${locUrl})` : msg.text()
      );
    }
  });

  page.on('pageerror', (err) => {
    tracker.pageErrors.push(String(err));
  });

  page.on('requestfailed', (req) => {
    tracker.failedRequests.push(
      `${req.method()} ${req.url()} -> ${req.failure()?.errorText ?? 'unknown'}`
    );
  });

  page.on('response', (res) => {
    if (res.status() >= 400) {
      tracker.badResponses.push(`${res.status()} ${res.url()}`);
    }
  });

  return tracker;
}

function assertNoErrors(tracker: NetworkAndErrorTracker): void {
  expect(tracker.badResponses, 'Expected zero HTTP >= 400 responses').toEqual([]);
  expect(tracker.failedRequests, 'Expected zero failed network requests').toEqual([]);
  expect(tracker.pageErrors, 'Expected zero uncaught pageerror exceptions').toEqual([]);
  expect(tracker.consoleErrors, 'Expected zero console.error messages').toEqual([]);
}

async function waitForScrollStabilization(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let lastY = window.scrollY;
        let stableFrames = 0;

        function check(): void {
          const currentY = window.scrollY;
          if (Math.abs(currentY - lastY) < 0.5) {
            stableFrames += 1;
          } else {
            stableFrames = 0;
            lastY = currentY;
          }

          if (stableFrames >= 6) {
            resolve();
          } else {
            requestAnimationFrame(check);
          }
        }

        requestAnimationFrame(check);
      })
  );
}

async function scrollThroughPageToLoadImages(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const totalHeight = document.documentElement.scrollHeight;
    const step = Math.max(300, Math.floor(window.innerHeight * 0.75));
    for (let y = 0; y <= totalHeight; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo({ top: totalHeight, behavior: 'instant' as ScrollBehavior });
  });

  await page.waitForFunction(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    return (
      imgs.length > 0 &&
      imgs.every((img) => img.complete && img.naturalWidth > 0)
    );
  });
}

async function assertAllImagesHealthy(page: Page): Promise<void> {
  await scrollThroughPageToLoadImages(page);

  const imageDiagnostics = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('img')).map((img) => {
      const rect = img.getBoundingClientRect();
      return {
        src: img.getAttribute('src') ?? '',
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        renderedWidth: rect.width,
        renderedHeight: rect.height,
      };
    });
  });

  expect(imageDiagnostics.length).toBeGreaterThanOrEqual(EXPECTED_IMAGES.length);

  for (const expectedSrc of EXPECTED_IMAGES) {
    expect(
      imageDiagnostics.some((img) => img.src === expectedSrc),
      `Expected image asset ${expectedSrc} to be rendered`
    ).toBe(true);
  }

  for (const img of imageDiagnostics) {
    expect(img.complete, `Image ${img.src} complete === true`).toBe(true);
    expect(img.naturalWidth, `Image ${img.src} naturalWidth > 0`).toBeGreaterThan(0);
    expect(img.naturalHeight, `Image ${img.src} naturalHeight > 0`).toBeGreaterThan(0);
    expect(img.renderedWidth, `Image ${img.src} renderedWidth > 0`).toBeGreaterThan(0);
    expect(img.renderedHeight, `Image ${img.src} renderedHeight > 0`).toBeGreaterThan(0);

    const renderedRatio = img.renderedWidth / img.renderedHeight;
    const naturalRatio = img.naturalWidth / img.naturalHeight;
    const ratioDelta = Math.abs(renderedRatio - naturalRatio);
    expect(
      ratioDelta,
      `Image ${img.src} aspect ratio delta (${ratioDelta.toFixed(4)}) should be < 0.25`
    ).toBeLessThan(0.25);
  }
}

async function assertLayoutBoundsAndNoOverlap(
  page: Page,
  viewportLabel: string
): Promise<void> {
  await waitForScrollStabilization(page);

  const metrics = await page.evaluate(() => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;

    const getBox = (el: Element) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left,
        y: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
        text: (el.textContent ?? '').trim().slice(0, 60),
      };
    };

    const headings = Array.from(document.querySelectorAll('h1, h2')).map(getBox);

    const primaryCtas = Array.from(
      document.querySelectorAll(
        '#hero button, [data-testid^="select-tier-"], [data-testid="booking-submit-btn"]'
      )
    )
      .filter((el) => {
        const style = window.getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
      })
      .map(getBox);

    const heroButtons = Array.from(document.querySelectorAll('#hero button')).map(getBox);

    const desktopNavLinks = Array.from(
      document.querySelectorAll('header nav[aria-label="Primary navigation"] a')
    )
      .filter((el) => el.getBoundingClientRect().width > 0)
      .map(getBox);

    const headerBrand = document.querySelector('header a[href="#hero"]');
    const headerBrandBox = headerBrand ? getBox(headerBrand) : null;

    const mobileToggle = document.querySelector('[data-testid="mobile-menu-toggle"]');
    const mobileToggleBox =
      mobileToggle && mobileToggle.getBoundingClientRect().width > 0
        ? getBox(mobileToggle)
        : null;

    return {
      innerWidth,
      scrollWidth,
      headings,
      primaryCtas,
      heroButtons,
      desktopNavLinks,
      headerBrandBox,
      mobileToggleBox,
    };
  });

  expect(
    metrics.scrollWidth,
    `[${viewportLabel}] Horizontal overflow check: scrollWidth (${metrics.scrollWidth}) <= innerWidth (${metrics.innerWidth})`
  ).toBeLessThanOrEqual(metrics.innerWidth);

  for (const h of metrics.headings) {
    expect(h.width, `[${viewportLabel}] Heading "${h.text}" width > 0`).toBeGreaterThan(0);
    expect(h.height, `[${viewportLabel}] Heading "${h.text}" height > 0`).toBeGreaterThan(0);
    expect(h.x, `[${viewportLabel}] Heading "${h.text}" left >= 0`).toBeGreaterThanOrEqual(-0.5);
    expect(
      h.right,
      `[${viewportLabel}] Heading "${h.text}" right (${h.right}) <= innerWidth (${metrics.innerWidth})`
    ).toBeLessThanOrEqual(metrics.innerWidth + 0.5);
  }

  for (const cta of metrics.primaryCtas) {
    expect(cta.width, `[${viewportLabel}] CTA "${cta.text}" width > 0`).toBeGreaterThan(0);
    expect(cta.height, `[${viewportLabel}] CTA "${cta.text}" height > 0`).toBeGreaterThan(0);
    expect(cta.x, `[${viewportLabel}] CTA "${cta.text}" left >= 0`).toBeGreaterThanOrEqual(-0.5);
    expect(
      cta.right,
      `[${viewportLabel}] CTA "${cta.text}" right (${cta.right}) <= innerWidth (${metrics.innerWidth})`
    ).toBeLessThanOrEqual(metrics.innerWidth + 0.5);
  }

  const boxesOverlap = (
    a: { x: number; y: number; right: number; bottom: number },
    b: { x: number; y: number; right: number; bottom: number }
  ): boolean => {
    const overlapX = Math.min(a.right, b.right) - Math.max(a.x, b.x);
    const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.y, b.y);
    return overlapX > 1 && overlapY > 1;
  };

  for (let i = 0; i < metrics.heroButtons.length; i += 1) {
    for (let j = i + 1; j < metrics.heroButtons.length; j += 1) {
      expect(
        boxesOverlap(metrics.heroButtons[i], metrics.heroButtons[j]),
        `[${viewportLabel}] Hero CTAs must not overlap`
      ).toBe(false);
    }
  }

  for (let i = 0; i < metrics.desktopNavLinks.length; i += 1) {
    for (let j = i + 1; j < metrics.desktopNavLinks.length; j += 1) {
      expect(
        boxesOverlap(metrics.desktopNavLinks[i], metrics.desktopNavLinks[j]),
        `[${viewportLabel}] Desktop nav items must not overlap`
      ).toBe(false);
    }
    if (metrics.headerBrandBox) {
      expect(
        boxesOverlap(metrics.headerBrandBox, metrics.desktopNavLinks[i]),
        `[${viewportLabel}] Header brand and nav link must not overlap`
      ).toBe(false);
    }
  }

  if (metrics.headerBrandBox && metrics.mobileToggleBox) {
    expect(
      boxesOverlap(metrics.headerBrandBox, metrics.mobileToggleBox),
      `[${viewportLabel}] Header brand and mobile menu toggle must not overlap`
    ).toBe(false);
  }
}

test.describe('Southwest Florida Luxury Cleaning Website (Gulfstone & Linen)', () => {
  test.beforeAll(() => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  });

  test.describe('Desktop (1440x900)', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    test('renders cleanly above the fold, verifies all luxury images, and captures fold/full screenshots', async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);

      await page.goto('/', { waitUntil: 'networkidle' });

      // Semantic landmarks and single H1
      await expect(page.locator('header')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);
      await expect(page.locator('h1')).toHaveCount(1);

      // Brand & SWFL positioning above the fold
      await expect(page.getByTestId('site-header')).toContainText('Gulfstone & Linen');
      await expect(page.getByTestId('site-header')).toContainText('Southwest Florida');

      const h1 = page.locator('h1');
      await expect(h1).toBeVisible();
      await expect(h1).toContainText('5-Star Home');

      const heroSection = page.getByTestId('hero-section');
      await expect(heroSection).toContainText('NAPLES');
      await expect(heroSection).toContainText('Southwest Florida');

      const primaryHeroCta = heroSection.getByRole('button', {
        name: /See Monthly Plans/i,
      });
      await expect(primaryHeroCta).toBeVisible();

      const heroImg = heroSection.locator('img');
      await expect(heroImg).toBeVisible();
      await page.waitForFunction(() => {
        const img = document.querySelector('#hero img') as HTMLImageElement | null;
        return Boolean(img && img.complete && img.naturalWidth > 0);
      });

      // Verify H1, CTA, and hero image are within the 1440x900 fold
      const foldBoxes = await page.evaluate(() => {
        const h1El = document.querySelector('h1');
        const ctaEl = document.querySelector('#hero button');
        const imgEl = document.querySelector('#hero img');
        return {
          vh: window.innerHeight,
          h1Bottom: h1El?.getBoundingClientRect().bottom ?? 9999,
          ctaBottom: ctaEl?.getBoundingClientRect().bottom ?? 9999,
          imgBottom: imgEl?.getBoundingClientRect().bottom ?? 9999,
        };
      });
      expect(foldBoxes.h1Bottom).toBeLessThanOrEqual(foldBoxes.vh);
      expect(foldBoxes.ctaBottom).toBeLessThanOrEqual(foldBoxes.vh);
      expect(foldBoxes.imgBottom).toBeLessThanOrEqual(foldBoxes.vh);

      // Capture above-the-fold screenshot at top of page
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'desktop-fold.png'),
        fullPage: false,
      });

      // Verify all 5 luxury images load cleanly without distortion
      await assertAllImagesHealthy(page);

      // Scroll back to top and check layout + capture full-page screenshot
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
      await assertLayoutBoundsAndNoOverlap(page, 'desktop-1440');

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'desktop-full.png'),
        fullPage: true,
      });

      assertNoErrors(tracker);
    });

    test('supports interactive tier selection across all 3 tiers, quick pills, and desktop comparison matrix', async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);

      await page.goto('/', { waitUntil: 'networkidle' });

      const tierSelect = page.getByTestId('input-tier');
      const planSummary = page.getByTestId('booking-plan-summary');

      // Initial default state: gulf-estate
      await expect(page.getByTestId('tier-card-gulf-estate')).toHaveAttribute(
        'data-selected',
        'true'
      );
      await expect(page.getByTestId('select-tier-gulf-estate')).toHaveAttribute(
        'aria-pressed',
        'true'
      );
      await expect(tierSelect).toHaveValue('gulf-estate');
      await expect(planSummary).toContainText('Gulf Estate');
      await expect(planSummary).toContainText('$890');

      // 1. Test Tier Card selection buttons across all 3 tiers
      for (const tier of TIERS) {
        await page.getByTestId(`select-tier-${tier.id}`).click();
        await waitForScrollStabilization(page);

        for (const other of TIERS) {
          const expectedSelected = other.id === tier.id ? 'true' : 'false';
          await expect(page.getByTestId(`tier-card-${other.id}`)).toHaveAttribute(
            'data-selected',
            expectedSelected
          );
          await expect(page.getByTestId(`select-tier-${other.id}`)).toHaveAttribute(
            'aria-pressed',
            expectedSelected
          );
          await expect(
            page.getByTestId(`booking-tier-pill-${other.id}`)
          ).toHaveAttribute('aria-pressed', expectedSelected);
        }

        await expect(tierSelect).toHaveValue(tier.id);
        await expect(planSummary).toContainText(tier.name);
        await expect(planSummary).toContainText(tier.price);
      }

      // 2. Test Quick Tier Pills inside booking summary
      for (const tier of ['coastal-breeze', 'sanctuary-reserve', 'gulf-estate'] as const) {
        const meta = TIERS.find((t) => t.id === tier)!;
        await page.getByTestId(`booking-tier-pill-${tier}`).click();
        await expect(page.getByTestId(`booking-tier-pill-${tier}`)).toHaveAttribute(
          'aria-pressed',
          'true'
        );
        await expect(tierSelect).toHaveValue(tier);
        await expect(planSummary).toContainText(meta.name);
        await expect(planSummary).toContainText(meta.price);
        await expect(page.getByTestId(`tier-card-${tier}`)).toHaveAttribute(
          'data-selected',
          'true'
        );
      }

      // 3. Test Desktop Comparison Matrix CTA buttons
      for (const tier of TIERS) {
        const matrixBtn = page.getByTestId(`matrix-select-${tier.id}`);
        await matrixBtn.scrollIntoViewIfNeeded();
        await matrixBtn.click();
        await waitForScrollStabilization(page);

        await expect(matrixBtn).toHaveAttribute('aria-pressed', 'true');
        await expect(tierSelect).toHaveValue(tier.id);
        await expect(planSummary).toContainText(tier.name);
        await expect(planSummary).toContainText(tier.price);
      }

      // 4. Test changing <select data-testid="input-tier"> syncs back to cards & summary
      await tierSelect.selectOption('coastal-breeze');
      await expect(page.getByTestId('tier-card-coastal-breeze')).toHaveAttribute(
        'data-selected',
        'true'
      );
      await expect(planSummary).toContainText('Coastal Breeze');
      await expect(planSummary).toContainText('$480');

      assertNoErrors(tracker);
    });

    test('validates empty/invalid booking submissions, confirms valid Sanctuary Reserve submission, captures confirmation screenshot, and resets', async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);

      await page.goto('/', { waitUntil: 'networkidle' });

      // Select Sanctuary Reserve before testing validation & submission
      await page.getByTestId('select-tier-sanctuary-reserve').click();
      await waitForScrollStabilization(page);

      // Submit empty form
      await page.getByTestId('booking-submit-btn').click();

      await expect(page.getByTestId('booking-confirmation')).toHaveCount(0);
      const errorSummary = page.getByTestId('form-error-summary');
      await expect(errorSummary).toBeVisible();
      await expect(errorSummary).toHaveAttribute('role', 'alert');

      const requiredFields = [
        'fullName',
        'email',
        'phone',
        'serviceArea',
        'homeSize',
      ] as const;

      for (const field of requiredFields) {
        const errorEl = page.getByTestId(`error-${field}`);
        await expect(errorEl).toBeVisible();
        await expect(errorEl).toHaveAttribute('role', 'alert');
        await expect(page.getByTestId(`input-${field}`)).toHaveAttribute(
          'aria-invalid',
          'true'
        );
      }

      // Enter malformed email & short phone
      await page.getByTestId('input-fullName').fill('Claire Henderson');
      await expect(page.getByTestId('error-fullName')).toHaveCount(0);

      await page.getByTestId('input-email').fill('bad-email');
      await expect(page.getByTestId('error-email')).toContainText(
        /valid email address/i
      );

      await page.getByTestId('input-phone').fill('555');
      await expect(page.getByTestId('error-phone')).toContainText(
        /valid 10-digit phone number/i
      );

      // Fix all fields and verify errors clear
      await page.getByTestId('input-email').fill('claire.henderson@naplesestate.example');
      await expect(page.getByTestId('error-email')).toHaveCount(0);

      await page.getByTestId('input-phone').fill('(239) 555-0192');
      await expect(page.getByTestId('error-phone')).toHaveCount(0);

      await page.getByTestId('input-serviceArea').selectOption('Naples');
      await expect(page.getByTestId('error-serviceArea')).toHaveCount(0);

      await page
        .getByTestId('input-homeSize')
        .selectOption('4,200 – 6,500+ sq ft');
      await expect(page.getByTestId('error-homeSize')).toHaveCount(0);
      await expect(page.getByTestId('form-error-summary')).toHaveCount(0);

      // Optional fields
      await page.getByTestId('input-preferredDate').fill('2026-12-18');
      await page
        .getByTestId('input-notes')
        .fill('Port Royal gate code upon confirmation; honed travertine floors.');

      // Submit valid form
      await page.getByTestId('booking-submit-btn').click();

      const confirmation = page.getByTestId('booking-confirmation');
      await expect(confirmation).toBeVisible();
      await expect(confirmation).toContainText('Walkthrough & Plan Request Received');
      await expect(confirmation).toContainText('Sanctuary Reserve');
      await expect(confirmation).toContainText('$1,650');
      await expect(confirmation).toContainText('Claire Henderson');
      await expect(confirmation).toContainText('claire.henderson@naplesestate.example');
      await expect(confirmation).toContainText('Naples');
      await expect(confirmation).toContainText('2026-12-18');
      await expect(confirmation).toContainText('honed travertine floors');

      const refId = (
        await page.getByTestId('confirmation-reference').textContent()
      )?.trim();
      expect(refId).toMatch(/^GLF-[A-Z0-9-]+$/);

      // Scroll cleanly to #booking and capture confirmation screenshot
      await page.locator('#booking').scrollIntoViewIfNeeded();
      await waitForScrollStabilization(page);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'desktop-booking-confirmed.png'),
        fullPage: false,
      });

      // Reset to edit
      await page.getByTestId('booking-reset-btn').click();
      await expect(page.getByTestId('booking-confirmation')).toHaveCount(0);
      await expect(page.getByTestId('booking-form')).toBeVisible();
      await expect(page.getByTestId('input-fullName')).toHaveValue(
        'Claire Henderson'
      );

      assertNoErrors(tracker);
    });
  });

  test.describe('Mobile (375x812)', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('renders without horizontal overflow, toggles mobile nav, verifies images & interactive flow, and captures screenshots', async ({
      page,
    }) => {
      const tracker = attachErrorListeners(page);

      await page.goto('/', { waitUntil: 'networkidle' });

      // Semantic landmarks & above-the-fold positioning
      await expect(page.locator('header')).toHaveCount(1);
      await expect(page.locator('main')).toHaveCount(1);
      await expect(page.locator('footer')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();

      const heroCta = page
        .getByTestId('hero-section')
        .getByRole('button', { name: /See Monthly Plans/i });
      await expect(heroCta).toBeVisible();

      const mobileFoldCheck = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        const cta = document.querySelector('#hero button');
        return {
          vh: window.innerHeight,
          h1Bottom: h1?.getBoundingClientRect().bottom ?? 9999,
          ctaBottom: cta?.getBoundingClientRect().bottom ?? 9999,
        };
      });
      expect(mobileFoldCheck.h1Bottom).toBeLessThanOrEqual(mobileFoldCheck.vh);
      expect(mobileFoldCheck.ctaBottom).toBeLessThanOrEqual(mobileFoldCheck.vh);

      // Capture mobile above-the-fold screenshot
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'mobile-fold.png'),
        fullPage: false,
      });

      // Verify mobile hamburger menu toggles #mobile-nav cleanly without overflow
      const menuToggle = page.getByTestId('mobile-menu-toggle');
      await expect(menuToggle).toBeVisible();
      await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('#mobile-nav')).toHaveCount(0);

      await menuToggle.click();
      await expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#mobile-nav')).toBeVisible();
      await assertLayoutBoundsAndNoOverlap(page, 'mobile-375-menu-open');

      await menuToggle.click();
      await expect(menuToggle).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('#mobile-nav')).toHaveCount(0);

      // Verify all 5 luxury images load & aspect ratio invariant holds at 375px
      await assertAllImagesHealthy(page);

      // Scroll back to top, verify layout bounds & capture mobile full-page screenshot
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }));
      await assertLayoutBoundsAndNoOverlap(page, 'mobile-375');

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, 'mobile-full.png'),
        fullPage: true,
      });

      // Verify interactive tier selection & form validation/submission at 375px
      await page.getByTestId('select-tier-coastal-breeze').click();
      await waitForScrollStabilization(page);
      await expect(page.getByTestId('input-tier')).toHaveValue('coastal-breeze');
      await expect(page.getByTestId('booking-plan-summary')).toContainText('$480');

      await page.getByTestId('booking-submit-btn').click();
      await expect(page.getByTestId('form-error-summary')).toBeVisible();

      await page.getByTestId('booking-tier-pill-sanctuary-reserve').click();
      await page.getByTestId('input-fullName').fill('Marcus Sterling');
      await page.getByTestId('input-email').fill('marcus@marcoisland.example');
      await page.getByTestId('input-phone').fill('2395550147');
      await page.getByTestId('input-serviceArea').selectOption('Marco Island');
      await page.getByTestId('input-homeSize').selectOption('4,200 – 6,500+ sq ft');
      await page.getByTestId('booking-submit-btn').click();

      const confirmation = page.getByTestId('booking-confirmation');
      await expect(confirmation).toBeVisible();
      await expect(confirmation).toContainText('Sanctuary Reserve');
      await expect(confirmation).toContainText('$1,650');
      await expect(confirmation).toContainText('Marcus Sterling');
      await expect(page.getByTestId('confirmation-reference')).toHaveText(
        /^GLF-[A-Z0-9-]+$/
      );

      await assertLayoutBoundsAndNoOverlap(page, 'mobile-375-confirmed');

      assertNoErrors(tracker);
    });
  });
});
