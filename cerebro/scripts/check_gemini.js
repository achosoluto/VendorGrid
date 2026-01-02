import puppeteer from 'puppeteer-core';

async function checkGeminiUsage() {
  console.log('🔍 Checking if Gemini is being used...');
  
  const browser = await puppeteer.launch({
    headless: false,
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    args: ['--start-maximized']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  
  // Capture all console messages to look for Gemini-related activity
  page.on('console', msg => {
    const text = msg.text();
    if (text.includes('gemini') || text.includes('Gemini') || text.includes('GEMINI')) {
      console.log(`🔑 GEMINI CONSOLE: ${msg.type().toUpperCase()}: ${text}`);
    }
  });
  
  // Capture network requests to Google Gemini API
  page.on('request', request => {
    const url = request.url();
    if (url.includes('google') || url.includes('gemini') || url.includes('generativelanguage')) {
      console.log(`🌐 GEMINI REQUEST: ${request.method()} ${url}`);
    }
  });
  
  try {
    console.log('📍 Navigating to http://localhost:3002...');
    await page.goto('http://localhost:3002', { 
      waitUntil: 'networkidle2', 
      timeout: 30000 
    });
    
    console.log('✅ Page loaded successfully');
    
    // Wait a bit to see if any Gemini API calls are made
    await new Promise(resolve => setTimeout(resolve, 10000));
    
    // Check the page content for any Gemini-related elements
    const html = await page.content();
    
    if (html.includes('gemini') || html.includes('Gemini') || html.includes('GEMINI')) {
      console.log('✅ Found Gemini references in page content');
    } else {
      console.log('ℹ️ No Gemini references found in page content (this may be normal)');
    }
    
    // Check if the LLM service is working by looking for chat interface
    if (html.includes('chat') || html.includes('Chat')) {
      console.log('✅ Chat interface elements found');
    }
    
  } catch (error) {
    console.error('💥 Check failed:', error.message);
  } finally {
    await browser.close();
  }
}

checkGeminiUsage().catch(console.error);