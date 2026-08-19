import { getPuppeteer } from '@/modules/pdf/infrastructure/puppeteer';
import { env } from '@/shared/config/env';

export async function generatePDF(html: string): Promise<Buffer> {
  const puppeteer = await getPuppeteer();
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: env.executablePath,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-background-networking',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
    ],
  });

  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: 'domcontentloaded',
  });

  await page.emulateMediaType('print');

  await page.evaluate(async () => {
    const style = document.createElement('style');
    style.textContent = document.documentElement.innerHTML;
    document.head.appendChild(style);
    await document.fonts.ready;
  });

  const pdf = await page.pdf({
    format: 'A4',

    printBackground: true,

    scale: 0.92,

    // margin: {
    //   top: '0mm',
    //   right: '0mm',
    //   bottom: '0mm',
    //   left: '0mm',
    // },

    preferCSSPageSize: true,

    timeout: 60_000,
  });

  await browser.close();

  return Buffer.from(pdf);
}
