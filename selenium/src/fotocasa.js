const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const fastcsv = require('fast-csv');
const location = require('../utils/location');

async function example() {

  const chromeOptions = new chrome.Options();
  chromeOptions.addArguments('user-agent=Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0.3 Safari/605.1.15');
  chromeOptions.addArguments("--disable-search-engine-choice-screen");

  chromeOptions.setUserPreferences({
    profile:{
      default_content_settings:{
      images: 2
    },
    managed_default_content_settings:{
      images: 2
    }
  }}
  )

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();

  let today = new Date();
  let date = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();

  await driver.get('https://www.fotocasa.es');

  await driver.wait(until.elementLocated(By.css("#didomi-notice-agree-button")), 10000).click();
  
  await driver.sleep(3000);

  await driver.wait(until.elementLocated(By.css("input.sui-AtomInput-input-size-m")), 10000).sendKeys("Mallorca");
  await driver.actions().sendKeys(Key.ENTER).perform();
  await driver.sleep(3000);

  let isActive = false
  const propertiesUrl = []

  while (!isActive) {
    try{
      await autoScroll(driver)
      await driver.sleep(3000);
      let pages = await driver.wait(until.elementsLocated(By.css('.re-Pagination .sui-AtomButton'), 10000))
      let lastPage = pages[pages.length - 1]

      const lastPageClass = await lastPage.getAttribute('class');

      if(!lastPageClass.includes('sui-AtomButton--neutral')){
        isActive = true
      }else{
        await randomDelay(2000, 5000);

        const properties = await driver.findElements(By.css("article a"))

        for (let property of properties) {
          let propertyUrl = await property.getAttribute('href')
          propertiesUrl.push(propertyUrl)
        }

        await lastPage.click()
      }
    }catch(error){
      console.log(error)
      isActive = true
    }
  }

  const properties = []

  for(const propertyUrl of propertiesUrl) {
    await driver.get(propertyUrl)
  }
}

async function autoScroll(driver) {
  await driver.executeScript(`
    return new Promise((resolve, reject) => {
      let totalHeight = 0
      let distance = 500
      let timer = setInterval(() => {
        window.scrollBy(0, distance)
        totalHeight += distance

        if (totalHeight >= document.body.scrollHeight) {
          clearInterval(timer)
          resolve()
        }
      }, 100)
    })
  `)
}

async function randomDelay(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await sleep(delay);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

example();

