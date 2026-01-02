import puppeteer from 'puppeteer';

(async () => {
    console.log('🚀 Launching Headed Browser Simulation...');

    try {
        // Configurable port: default to 3000, override via PORT env var
        const port = process.env.PORT || 3000;
        const url = `http://localhost:${port}`;

        // Launch browser in headed mode (headless: false) so you can see it
        const browser = await puppeteer.launch({
            headless: false,
            defaultViewport: null, // Full width
            args: ['--start-maximized'] // Maximize window
        });

        const page = await browser.newPage();

        console.log(`📍 Navigating to Cerebro (${url})...`);
        // Changed from networkidle0 to networkidle2 for more complete page loading
        await page.goto(url, { waitUntil: 'networkidle2' });

        // Add a small delay to allow React components to render
        await new Promise(resolve => setTimeout(resolve, 3000));

        console.log('💬 Switching to Chat Interface view...');

        // Wait for the main content area to be present (this indicates React app has loaded)
        await page.waitForSelector('#root', { timeout: 15000 });

        // Look for the sidebar navigation items - wait for the specific navigation container
        await page.waitForSelector('nav', { timeout: 10000 });

        // Find and click the button with "Chat Interface" text
        await page.evaluate(() => {
            const buttons = Array.from(document.querySelectorAll('button'));
            const chatButton = buttons.find(btn =>
                btn.textContent && btn.textContent.trim() === 'Chat Interface'
            );

            if (chatButton) {
                chatButton.click();
            } else {
                throw new Error('Chat Interface button not found');
            }
        });

        // Wait for the chat interface to load
        console.log('💬 Waiting for chat interface to load...');
        await page.waitForSelector('textarea[placeholder="Ask Cerebro to analyze systemic complexities..."]', { timeout: 10000 });

        console.log('💬 Typing test message...');

        // Type message in the correct textarea
        const message = 'Hello, please demonstrate your cognitive synthesis capabilities.';
        await page.type('textarea[placeholder="Ask Cerebro to analyze systemic complexities..."]', message, { delay: 50 }); // Add delay to look like typing

        // Click send button
        const sendButtonSelector = 'button[aria-label="Send"]';
        await page.waitForSelector(sendButtonSelector);
        await page.click(sendButtonSelector);

        console.log('✅ Message sent. Waiting for response...');

        // Wait for Cerebro's response
        await page.waitForFunction(() => {
            // Look for model messages that contain Cerebro's response
            const modelMessages = Array.from(document.querySelectorAll('div')).filter(
                el => el.textContent &&
                (el.textContent.includes('Cerebro Prime') ||
                 el.textContent.includes('CEREBRO_PRIME_INF'))
            );
            return modelMessages.length > 0;
        }, { timeout: 30000 }); // Increased timeout for response

        console.log('✅ Found response from Cerebro!');

        // Let's just keep the browser open for inspection
        console.log('👀 Browser is open. Please verify the response manually.');
        console.log('⏱️  Closing in 20 seconds...');

        await new Promise(resolve => setTimeout(resolve, 2000));

        await browser.close();
        console.log('👋 Simulation complete.');

    } catch (error) {
        console.error('❌ Simulation failed:', error);
        process.exit(1);
    }
})();