const { Builder, By } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function example() {

  let driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();

    for (let i = 800437; i < 1132182; i++) {

        await driver.get(`https://www.caib.es/eboibfront/pdf/es/2023/38/${i}`);
    }
}

example();