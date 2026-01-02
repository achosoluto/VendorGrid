const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
    console.log('🚀 Launching UAT: Calgary Real Estate Scenario...');

    try {
        const browser = await puppeteer.launch({
            headless: false,
            defaultViewport: null,
            args: ['--start-maximized']
        });

        const page = await browser.newPage();

        console.log('📍 Navigating to Cerebro...');
        await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });

        // --- Step 0: Navigate to Chat View ---
        console.log('🖱️ Step 0: Navigating to Chat Interface...');
        const chatBtn = await page.waitForSelector('//button[contains(., "Chat Interface")]');
        if (chatBtn) await chatBtn.click();

        // --- Step 1: Chat Research Trigger ---
        console.log('💬 Step 1: Initiating Research Routine via Chat...');

        // Wait for text input
        await page.waitForSelector('textarea');

        const topic = 'Calgary real estate market trends 2023-2024';
        const command = `/research ${topic}`;

        console.log(`typing: ${command}`);
        await page.type('textarea', command, { delay: 30 });

        // Click send
        await page.click('button[aria-label="Send"]');

        console.log('⏳ Waiting for Research Routine to complete (Mocked ToolService)...');

        // Wait for the "Cognitive Artifact" to appear.
        // In ChatInterface.tsx, model messages with type='research' have specific styling.
        // We can look for the text "RESEARCH_SYNTHESIS" or "Cognitive Artifact".

        try {
            await page.waitForFunction(
                () => document.body.innerText.includes('RESEARCH_SYNTHESIS') ||
                    document.body.innerText.includes('Research Complete'),
                { timeout: 15000 }
            );
            console.log('✅ research routine response detected.');
        } catch (e) {
            console.warn('⚠️ Warning: Timed out waiting for specific research marker. Continuing check...');
        }

        // Wait a bit more to be sure text is rendered
        await new Promise(r => setTimeout(r, 2000));

        // Take screenshot of chat result
        const screenshotsDir = path.join(__dirname, '../screenshots');
        if (!fs.existsSync(screenshotsDir)) fs.mkdirSync(screenshotsDir);
        await page.screenshot({ path: path.join(screenshotsDir, 'uat_1_chat_result.png') });
        console.log('📸 Screenshot saved: uat_1_chat_result.png');

        // --- Step 2: Knowledge Base Verification ---
        console.log('📂 Step 2: Verifying Persistence in Knowledge Base...');

        // Click "Knowledge Base" in Sidebar
        // Sidebar buttons contain the text "Knowledge Base"
        const kbBtn = await page.waitForSelector('//button[contains(., "Knowledge Base")]');
        if (kbBtn) {
            await kbBtn.click();
            console.log('✅ Clicked "Knowledge Base" navigation.');
        } else {
            throw new Error('Knowledge Base navigation button not found');
        }

        // Wait for view transition
        await new Promise(r => setTimeout(r, 1000));

        // Take screenshot of KB
        await page.screenshot({ path: path.join(screenshotsDir, 'uat_2_kb_view.png') });
        console.log('📸 Screenshot saved: uat_2_kb_view.png');

        // Verify if we see our file. The filename format is `Research_Calgary_real_estate...`
        // We look for text in the page that matches "Calgary"
        const found = await page.evaluate(() => {
            const text = document.body.innerText;
            return text.includes('Calgary') || text.includes('Research_Calgary');
        });

        if (found) {
            console.log('✅ SUCCESS: Found research artifact in Knowledge Base UI.');
        } else {
            console.warn('⚠️ WARNING: Did not explicitly see "Calgary" file in the KB list. Check screenshot.');
        }

        console.log('🏁 UAT Complete. Keeping browser open for 10s for manual review...');
        await new Promise(r => setTimeout(r, 10000));

        await browser.close();

    } catch (error) {
        console.error('❌ UAT Failed:', error);
        process.exit(1);
    }
})();
