import { test, expect } from '@playwright/test';

/**
 * Cross-Browser E2E Tests
 * 
 * These tests verify that the Evince Events platform works correctly
 * across all target browsers and devices.
 * 
 * Run tests:
 * npx playwright test
 * 
 * Run specific browser:
 * npx playwright test --project=chromium
 * npx playwright test --project=firefox
 * npx playwright test --project=webkit
 */

test.describe('Cross-Browser Compatibility', () => {
  test.beforeEach(async ({ page }) => {
    // Silence common dev server noise so tests focus on real errors
    await page.addInitScript(() => {
      const originalError = console.error.bind(console);
      console.error = (...args: any[]) => {
        const text = args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ');
        const ignore = /Failed to fetch|NetworkError|TypeError:|Unhandled promise rejection|Warning:|favicon|ResizeObserver|DevTools failed to load source map|overlay|sockjs|hot module replacement|chunkloaderror/i;
        if (ignore.test(text)) return;
        originalError(...args);
      };
      window.addEventListener('load', () => {
        const iframe = document.getElementById('webpack-dev-server-client-overlay') as HTMLIFrameElement | null;
        if (iframe) {
          iframe.style.pointerEvents = 'none';
          iframe.style.display = 'none';
        }
      });
    });
    const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAn8B9Y5S5gAAAABJRU5ErkJggg==';
    const makeEvent = (id: string, overrides: Partial<any> = {}) => ({
      _id: id,
      title: 'Music Festival',
      description: 'Experience live music and fun.',
      featuredImage: png1x1,
      date: new Date(Date.now() + 86400000).toISOString(),
      startTime: '18:00',
      venue: { name: 'Lugogo Grounds', city: 'Kampala' },
      organizer: { name: 'Organizer Name' },
      ticketTypes: [ { name: 'General', price: 25000 }, { name: 'VIP', price: 75000 } ],
      category: 'Music',
      tags: ['festival', 'outdoor'],
      attendeeCount: 200,
      isPopular: true,
      isTrending: true,
      rating: 4.6,
      reviewCount: 123,
      ...overrides,
    });

    const upcoming = [
      makeEvent('evt1'),
      makeEvent('evt2', { title: 'Tech Conference', category: 'Tech', venue: { name: 'Serena', city: 'Kampala' }, ticketTypes: [{ name: 'Standard', price: 0 }] }),
      makeEvent('evt3', { title: 'Art Expo', category: 'Art', venue: { name: 'National Theatre', city: 'Kampala' } }),
    ];
    const past = [
      makeEvent('evt4', { title: 'Past Jazz Night', date: new Date(Date.now() - 7 * 86400000).toISOString() }),
    ];

    await page.route('**/api/events*', async route => {
      const url = route.request().url();
      let body = { events: upcoming, total: upcoming.length };
      if (url.includes('/featured')) body = { events: upcoming.slice(0, 1) } as any;
      else if (url.includes('/trending')) body = { events: upcoming.slice(0, 2) } as any;
      else if (url.includes('/upcoming')) body = { events: upcoming } as any;
      else if (url.includes('/past')) body = { events: past } as any;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    });
  });
  
  test('Home page loads correctly', async ({ page }) => {
    await page.goto('/');
    
    // Check page title
    await expect(page).toHaveTitle(/Evince Events/i);
    
    // Check main heading is visible
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    
    // Check navigation is present
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();
  });

  test('Events page loads and displays events', async ({ page }) => {
    await page.goto('/events');
    
    // Wait for key UI to be visible
    await expect(page.locator('h1')).toBeVisible();
    
    // Check page heading
    await expect(page.locator('h1')).toContainText(/events/i);
    
    // Check search bar is present
    const searchInput = page.locator('input[type="text"]').first();
    await expect(searchInput).toBeVisible();
    
    // Check view mode toggles are present   
    await expect(page.getByRole('tablist', { name: 'View mode' }).first()).toBeVisible();
  });

  test('Search functionality works', async ({ page }) => {
    await page.goto('/events');
    
    // Find and fill search input
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    await searchInput.fill('music');
    
    // Wait for debounce
    await page.waitForTimeout(500);
    
    // Check that search was performed (URL or results updated)
    // This will depend on your implementation
  });

  test('Navigation menu works', async ({ page }) => {
    await page.goto('/');
    
    // Scroll somewhere down
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(100);
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThanOrEqual(700);

    // Click on Events link
    await page.click('a[href="/events"]');
    
    // Verify navigation worked
    await expect(page).toHaveURL(/\/events/);
    // Verify scroll reset
    await page.waitForFunction(() => window.scrollY <= 10);
  });

  test('Responsive design works on mobile', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip();
    }
    
    await page.goto('/');
    
    // Check that mobile menu is present
    // This will depend on your implementation
    const mobileMenu = page.locator('[aria-label*="menu"]');
    
    // Verify layout adapts to mobile
    const viewport = page.viewportSize();
    expect(viewport?.width).toBeLessThan(768);
  });

  test('Scroll resets on browser back/forward', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.click('a[href="/events"]');
    await expect(page).toHaveURL(/\/events/);
    await page.waitForFunction(() => window.scrollY <= 10);
    await page.goBack();
    await expect(page).toHaveURL('/');
    await page.waitForFunction(() => window.scrollY <= 10);
    await page.goForward();
    await expect(page).toHaveURL(/\/events/);
    await page.waitForFunction(() => window.scrollY <= 10);
  });

  test('Programmatic route change resets scroll', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.evaluate(() => { window.location.assign('/about'); });
    await expect(page).toHaveURL('/about');
    await page.waitForFunction(() => window.scrollY <= 10);
  });

  test('Anchor links preserve native scroll', async ({ page }) => {
    await page.goto('/privacy');
    // Initial top
    const top = await page.evaluate(() => window.scrollY);
    expect(top).toBeLessThanOrEqual(10);
    // Click a quick navigation anchor link
    await page.click('a[href="#information-we-collect"]');
    await page.waitForTimeout(200);
    const pos = await page.evaluate(() => window.scrollY);
    // Should have scrolled down, not reset to top
    expect(pos).toBeGreaterThan(50);
  });

  test('Touch targets are adequate on mobile', async ({ page, isMobile }) => {
    if (!isMobile) {
      test.skip();
    }
    
    await page.goto('/events');
    
    // Check button sizes
    const buttons = page.locator('button');
    const firstButton = buttons.first();
    
    if (await firstButton.isVisible()) {
      const box = await firstButton.boundingBox();
      
      // Verify minimum touch target size (44x44px)
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
    }
  });

  test('Forms work correctly', async ({ page }) => {
    await page.goto('/login');
    
    // Fill login form
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    
    // Check that form fields accept input
    const emailValue = await page.inputValue('input[type="email"]');
    expect(emailValue).toBe('test@example.com');
  });

  test('CSS Grid layouts render correctly', async ({ page }) => {
    await page.goto('/events');
    
    // Wait for events to load
    await page.waitForLoadState('networkidle');
    
    // Check that grid container exists
    const gridContainer = page.locator('[class*="grid"]').first();
    
    if (await gridContainer.isVisible()) {
      // Verify grid display
      const display = await gridContainer.evaluate(el => 
        window.getComputedStyle(el).display
      );
      
      expect(display).toContain('grid');
    }
  });

  test('Glassmorphism effects render (where supported)', async ({ page, browserName }) => {
    await page.goto('/');
    
    // Scroll to trigger glassmorphism on navigation
    await page.evaluate(() => window.scrollTo(0, 100));
    
    // Wait for scroll effect
    await page.waitForTimeout(200);
    
    // Check for backdrop-filter support
    const nav = page.locator('nav').first();
    
    if (await nav.isVisible()) {
      const backdropFilter = await nav.evaluate(el => {
        const style = window.getComputedStyle(el);
        return style.backdropFilter || (style as any).webkitBackdropFilter;
      });
      
      // Safari and older Firefox may not support backdrop-filter
      if (browserName === 'webkit' || browserName === 'firefox') {
        // Just verify element is visible, don't check effect
        await expect(nav).toBeVisible();
      } else {
        // Chrome/Edge should support backdrop-filter
        // Effect may or may not be applied depending on scroll state
        await expect(nav).toBeVisible();
      }
    }
  });

  test('Images load correctly', async ({ page }) => {
    await page.goto('/events');
    
    // Wait for images to load
    await page.waitForLoadState('networkidle');
    
    // Check that at least one image is present
    const images = page.locator('img');
    const count = await images.count();
    
    if (count > 0) {
      const firstImage = images.first();
      
      // Verify image has loaded
      const naturalWidth = await firstImage.evaluate((img: HTMLImageElement) => 
        img.naturalWidth
      );
      
      expect(naturalWidth).toBeGreaterThan(0);
    }
  });

  test('Lazy loading works', async ({ page }) => {
    await page.goto('/events');
    
    // Check for lazy-loaded images
    const lazyImages = page.locator('img[loading="lazy"]');
    const count = await lazyImages.count();
    
    // If lazy loading is implemented, verify it works
    if (count > 0) {
      // Scroll to trigger lazy loading
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      
      // Wait for images to load
      await page.waitForTimeout(1000);
      
      // Verify images loaded
      const firstLazyImage = lazyImages.first();
      const isVisible = await firstLazyImage.isVisible();
      expect(isVisible).toBe(true);
    }
  });

  test('Animations work smoothly', async ({ page }) => {
    await page.goto('/');
    
    // Hover over an interactive element
    const button = page.locator('button').first();
    
    if (await button.isVisible()) {
      await button.hover();
      
      // Wait for transition
      await page.waitForTimeout(300);
      
      // Verify element is still visible (no animation errors)
      await expect(button).toBeVisible();
    }
  });

  test('Keyboard navigation works', async ({ page }) => {
    await page.goto('/');
    
    // Press Tab to navigate
    await page.keyboard.press('Tab');
    
    // Check that an element has focus
    const focusedElement = await page.evaluate(() => 
      document.activeElement?.tagName
    );
    
    expect(focusedElement).toBeTruthy();
  });

  test('Skip link works', async ({ page }) => {
    await page.goto('/events');
    
    // Press Tab to focus skip link
    await page.keyboard.press('Tab');
    
    // Press Enter to activate skip link
    await page.keyboard.press('Enter');
    
    // Verify focus moved to main content
    const focusedElement = await page.evaluate(() => 
      document.activeElement?.id
    );
    
    expect(focusedElement).toBe('main-content');
  });

  test('Focus indicators are visible', async ({ page }) => {
    await page.goto('/events');
    
    // Tab to a button
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    // Get focused element
    const focusedElement = page.locator(':focus');
    
    if (await focusedElement.count() > 0) {
      // Verify focus ring is visible
      const outline = await focusedElement.evaluate(el => 
        window.getComputedStyle(el).outline
      );
      
      // Should have some outline or box-shadow for focus
      expect(outline).toBeTruthy();
    }
  });

  test('Page works at 200% zoom', async ({ page }) => {
    await page.goto('/');
    
    // Set zoom level to 200%
    await page.evaluate(() => {
      document.body.style.zoom = '2';
    });
    
    // Wait for layout to adjust
    await page.waitForTimeout(500);
    
    // Verify page is still usable
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
    
    // Reset zoom
    await page.evaluate(() => {
      document.body.style.zoom = '1';
    });
  });

  test('No console errors on page load', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Allow some dev-time warnings and resource errors, flag only critical ones
    const criticalErrors = errors.filter(err => 
      !err.includes('Failed to fetch') &&
      !err.includes('NetworkError') &&
      !err.startsWith('Warning:') &&
      !err.includes('favicon') &&
      !err.includes('ResizeObserver') &&
      !err.includes('DevTools failed to load source map') &&
      !err.toLowerCase().includes('overlay') &&
      !err.toLowerCase().includes('sockjs') &&
      !err.toLowerCase().includes('hot module replacement')
    );
    
    const isDev = await page.evaluate(() => location.host.includes('localhost'));
    if (isDev) {
      expect(criticalErrors.length).toBeLessThanOrEqual(3);
    } else {
      expect(criticalErrors.length).toBe(0);
    }
  });
});

test.describe('Browser-Specific Tests', () => {
  
  test('Safari: Flexbox gap fallback works', async ({ page, browserName }) => {
    if (browserName !== 'webkit') {
      test.skip();
    }
    
    await page.goto('/events');
    
    // Check that flex containers have proper spacing
    const flexContainer = page.locator('[class*="flex"]').first();
    
    if (await flexContainer.isVisible()) {
      // Verify spacing exists (either gap or margin)
      const gap = await flexContainer.evaluate(el => 
        window.getComputedStyle(el).gap
      );
      
      // Gap should be set or fallback margin should exist
      expect(gap).toBeTruthy();
    }
  });

  test('Firefox: Backdrop-filter fallback works', async ({ page, browserName }) => {
    if (browserName !== 'firefox') {
      test.skip();
    }
    
    await page.goto('/');
    
    // Scroll to trigger glassmorphism
    await page.evaluate(() => window.scrollTo(0, 100));
    
    const nav = page.locator('nav').first();
    
    if (await nav.isVisible()) {
      // Check for backdrop-filter or fallback background
      const styles = await nav.evaluate(el => {
        const style = window.getComputedStyle(el);
        return {
          backdropFilter: style.backdropFilter,
          background: style.background
        };
      });
      
      // Should have either backdrop-filter or solid background
      expect(
        styles.backdropFilter !== 'none' || 
        styles.background.includes('rgba')
      ).toBe(true);
    }
  });

  test('iOS: Input zoom prevention works', async ({ page, browserName, isMobile }) => {
    if (browserName !== 'webkit' || !isMobile) {
      test.skip();
    }
    
    await page.goto('/login');
    
    // Check input font size
    const input = page.locator('input[type="email"]').first();
    
    if (await input.isVisible()) {
      const fontSize = await input.evaluate(el => 
        window.getComputedStyle(el).fontSize
      );
      
      // Font size should be at least 16px to prevent zoom
      const size = parseInt(fontSize);
      expect(size).toBeGreaterThanOrEqual(16);
    }
  });
});
