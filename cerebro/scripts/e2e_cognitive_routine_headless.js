import puppeteer from 'puppeteer';

(async () => {
    console.log('🚀 Launching Headless Browser for Cognitive Routine Validation...');

    try {
        // Launch browser in headless mode
        const browser = await puppeteer.launch({
            headless: true,
            defaultViewport: null,
            args: ['--start-maximized']
        });

        const page = await browser.newPage();

        console.log('📍 Navigating to Cerebro (http://localhost:3000)...');
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

        console.log('💬 Typing cognitive routine command...');

        // Wait for input selector (textarea)
        const textareaSelector = 'textarea';
        await page.waitForSelector(textareaSelector);

        // Type the research command
        const message = '/research Test Driven Development';
        await page.type(textareaSelector, message, { delay: 50 }); // Add delay to look like typing

        // Click send button
        const sendButtonSelector = 'button[aria-label="Send"]';
        await page.waitForSelector(sendButtonSelector);
        await page.click(sendButtonSelector);

        console.log('✅ Message sent. Waiting for cognitive routine response...');

        // Wait for the research message containing [RESEARCH]
        console.log('🔍 Waiting for [RESEARCH] message...');
        await page.waitForFunction(() => {
            const messages = Array.from(document.querySelectorAll('.group div'));
            return messages.some(msg => msg.textContent.includes('[RESEARCH]'));
        }, { timeout: 30000 });

        console.log('✅ Found [RESEARCH] message!');

        // Wait for the Cognitive Artifact badge
        console.log('🔍 Waiting for Cognitive Artifact badge...');
        await page.waitForFunction(() => {
            const artifactBadges = Array.from(document.querySelectorAll('.bg-blue-600'));
            return artifactBadges.some(badge =>
                badge.textContent.toLowerCase().includes('cognitive artifact')
            );
        }, { timeout: 30000 });

        console.log('✅ Found Cognitive Artifact badge!');

        console.log('✅ Cognitive Routine validation completed successfully!');

        await browser.close();
        console.log('👋 Browser closed.');

    } catch (error) {
        console.error('❌ Cognitive Routine validation failed:', error);
        process.exit(1);
    }
})();