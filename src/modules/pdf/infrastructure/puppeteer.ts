import type { Browser, PuppeteerNode } from 'puppeteer-core';

type PuppeteerModule = PuppeteerNode;

async function loadPuppeteer(): Promise<PuppeteerModule> {
  if (process.env.NODE_ENV === 'production') {
    return (await import('puppeteer-core')) as unknown as PuppeteerModule;
  }
  return (await import('puppeteer')) as unknown as PuppeteerModule;
}

let puppeteerPromise: Promise<PuppeteerModule> | null = null;

export function getPuppeteer(): Promise<PuppeteerModule> {
  puppeteerPromise ??= loadPuppeteer();
  return puppeteerPromise;
}

export type { Browser };
