let puppeteer: any;

const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  puppeteer = require('puppeteer-core');
} else {
  puppeteer = require('puppeteer');
}

export default puppeteer;
