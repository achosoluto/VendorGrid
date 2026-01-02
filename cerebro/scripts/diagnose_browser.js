import puppeteer from 'puppeteer-core';

async function diagnoseBrowser() {
  console.log('🔍 Starting browser diagnosis...');
  
  const browser = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--start-maximized']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  
  // Enable console and network logging
  page.on('console', msg => {
    console.log(`📋 CONSOLE: ${msg.type().toUpperCase()}: ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    console.log(`💥 PAGE ERROR: ${error.message}`);
  });
  
  page.on('response', response => {
    if (response.status() >= 400) {
      console.log(`🌐 NETWORK ERROR: ${response.status()} ${response.url()}`);
    }
  });
  
  page.on('requestfailed', request => {
    console.log(`🚨 REQUEST FAILED: ${request.failure().errorText} - ${request.url()}`);
  });
  
  try {
    console.log('📍 Navigating to http://localhost:3002...');
    await page.goto('http://localhost:3002', { 
      waitUntil: 'networkidle2', 
      timeout: 30000 
    });
    
    console.log('✅ Page loaded successfully');
    
    // Wait a bit for any potential errors
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    // Check if the page has content
    const title = await page.title();
    console.log(`📄 Page Title: ${title}`);
    
    const html = await page.content();
    if (html.includes('nav')) {
      console.log('✅ nav element found in HTML');
    } else {
      console.log('❌ nav element NOT found in HTML');
    }
    
    // Take a screenshot for debugging
    await page.screenshot({ path: 'debug_screenshot.png' });
    console.log('📸 Saved screenshot as debug_screenshot.png');
    
  } catch (error) {
    console.error('💥 Diagnosis failed:', error.message);
  } finally {
    await browser.close();
  }
}

diagnoseBrowser().catch(console.error);