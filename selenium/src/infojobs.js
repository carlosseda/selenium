const { Builder, By, until } = require('selenium-webdriver')
const chrome = require('selenium-webdriver/chrome')
const fs = require('fs')

async function example() {
  const chromeOptions = new chrome.Options()

  chromeOptions.addArguments('user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
  chromeOptions.addArguments("--disable-search-engine-choice-screen")

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build()

  let url = `https://www.infojobs.net`
  await driver.get(url)

  await driver.wait(until.elementLocated(By.css('#didomi-notice-agree-button')), 30000)
  let acceptCookiesButton = await driver.findElement(By.css('#didomi-notice-agree-button'))
  await acceptCookiesButton.click()

  let page = 1
  let isActive = false
  let offersUrl = []

  while (!isActive) {
    try{
      let url = `https://www.infojobs.net/jobsearch/search-results/list.xhtml?keyword=&provinceIds=26&segmentId=&page=${page}&sortBy=PUBLICATION_DATE&onlyForeignCountry=false&sinceDate=ANY`
      await driver.get(url)

      await autoScroll(driver)
      let offers = await driver.findElements(By.css('.ij-OfferCardContent-description-title-link'))

      if(offers.length === 0){
        isActive = true
      }else{
        for (let offer of offers) {
          let offerUrl = await offer.getAttribute('href')
          offersUrl.push(offerUrl)
        }
  
        page++
      }
    }catch(error){
      console.log(error)
      isActive = true
    }
  }

  const offers = []

  for (let offerUrl of offersUrl) {

    await randomDelay(2000, 5000);
    await driver.get(offerUrl)

    let companyName = await driver.findElement(By.xpath("//h1[@id='prefijoPuesto']/following-sibling::a")).getText()

    const descriptions = await driver.findElements(By.css('#prefijoDescripcion1 p'))
    let description = ''

    let candidates;

    try {
      const candidateMessage = await driver.findElement(By.css('#candidate_application_message')).getText();
      candidates = candidateMessage.split(' ')[0];
    } catch (error) {
      if (error.name === 'NoSuchElementError') {
        candidates = "no admiten candidatos";
      } else {
        throw error;
      }
    }

    for (const desc of descriptions) {
      description += await desc.getText() + ' ' 
    }

    const offer = {
      url: offerUrl,
      titulo: await driver.findElement(By.css('h1')).getText(),
      poblacion: await driver.findElement(By.css('#prefijoPoblacion')).getText(),
      provincia: await driver.findElement(By.css('#prefijoProvincia')).getText(),
      empresa: companyName,
      descripcion: description,
      candidatos: candidates,
      fechaScraping: new Date().toISOString()
    }

    const requeriments = await driver.findElements(By.css('.inner.inner-expanded ul.list-default li'))

    for (const requeriment of requeriments) {
      let requerimentTitle = ''
      let requerimentValue = ''

      try {
        requerimentTitle = await requeriment.findElement(By.css('h3')).getText() 
      } catch (error) {
        if (error.name !== 'NoSuchElementError') {
          throw error
        }
      }

      try {
        const spanElement = await requeriment.findElement(By.css('span'))
        requerimentValue = await spanElement.getText()
      } catch (error) {
        if (error.name !== 'NoSuchElementError') {
          throw error
        }
      }

      if (!requerimentValue) {
        try {
          const ulElement = await requeriment.findElement(By.css('ul'))
          const liElements = await requeriment.findElements(By.css('ul li'))
          requerimentValue = await Promise.all(liElements.map(async (li) => await li.getText()))
        } catch (error) {
          if (error.name !== 'NoSuchElementError') {
            throw error
          }
        }
      }

      if (!requerimentValue) {
        try {
          const pElements = await requeriment.findElements(By.css('p'))
          const pTexts = await Promise.all(pElements.map(async (p) => await p.getText()))
          requerimentValue = pTexts.join(' ')
        } catch (error) {
          if (error.name !== 'NoSuchElementError') {
            throw error
          }
        }
      }

      offer[toCamelCase(requerimentTitle)] = requerimentValue
    }

    let specifications = await driver.findElements(By.css('.highlight-text .list-default li'))
    
    for (const specification of specifications) {
      const specificationTitle = await specification.findElement(By.css('h3')).getText()
      const specificationValue = await specification.findElement(By.css('span')).getText()
      offer[toCamelCase(specificationTitle)] = specificationValue
    }

    delete offer['']
    offers.push(offer)
  }

  fs.writeFileSync('infojobs.json', JSON.stringify(offers, null, 2))
}

function toCamelCase(str) {
  str = str.toLowerCase()

  str = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "")

  return str.replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, function(match, index) {
      if (+match === 0) return "" 
      return index === 0 ? match.toLowerCase() : match.toUpperCase()
  })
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

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function randomDelay(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await sleep(delay);
}

example()