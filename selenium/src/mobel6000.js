const { Builder, By, until } = require('selenium-webdriver')
const chrome = require('selenium-webdriver/chrome')
const fs = require('fs');
const { url } = require('inspector');

async function run() {

  const chromeOptions = new chrome.Options();

  chromeOptions.addArguments('user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36')
  chromeOptions.addArguments("--disable-search-engine-choice-screen")
  chromeOptions.setUserPreferences({
    profile: {
      default_content_settings: {
        images: 2
      },
      managed_default_content_settings: {
        images: 2
      }
    }
  })

  const file = fs.readFileSync('mobel6000_products.json', 'utf-8')
  const productUrls = JSON.parse(file)

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build()
  await driver.get('https://mobel6000.com/')

  await driver.wait(until.elementLocated(By.id('c-p-bn')), 10000).then( async () => {
    await driver.findElement(By.id('c-p-bn')).click()
  }).catch( error => {
    console.log("No se ha encontrado el boton de cookies")
  })

  for (let productUrl of productUrls) {

    const productData = {
      url: productUrl.href,
      brand: productUrl.brand,
      name: "",
      description: "",
      colors: [],
      images: []
    }

    await driver.get(productUrl.href)

    const id = await driver.findElement(By.xpath("//meta[@itemprop='sku']")).getAttribute('content').catch(() => "");

    //crea un folder dentro de la carpeta ./mobel6000 con el id del producto, si existe y tiene un json dentro, salta al siguiente producto
    if (fs.existsSync(`./mobel6000/${id}`) && fs.existsSync(`./mobel6000/${id}/${id}_data.json`)) {
      console.log(`El producto ${id} ya existe, saltando...`)
      continue
    }else if (!fs.existsSync(`./mobel6000/${id}`)) {
      fs.mkdirSync(`./mobel6000/${id}`, { recursive: true })
    }

    productData.name = await driver.findElement(By.xpath("//h1")).getText().then( element => {
      return element.trim()
    }).catch( error => {
      return ""
    })

    productData.description = await driver.findElement(By.xpath("//div[contains(@class,'product-description')]"))
      .getText()
      .then(t => t.trim().replace(/\s+/g, ' '))
      .catch(() => "");

    const imageElements = await driver.findElements(By.xpath("//img[contains(@class,'thumb')]"));

    for (const imgEl of imageElements) {
      const src = await imgEl.getAttribute('src').catch(() => "");
      if (src && !productData.images.includes(src)) {
        productData.images.push(src);
      }
    }
    
    const hasVariants = await driver.findElements(By.className('product-variants')).then( elements => {
      return elements.length > 0
    }).catch( error => {
      return false
    })

    if (hasVariants) {
      const variants = await driver.findElements(By.xpath("//div[contains(@class,'product-variants')]//li"));
      const variantMeta = [];

      for (const li of variants) {
        const sr = await li.findElement(By.xpath(".//span[contains(@class,'sr-only')]"));
        const name = await driver.executeScript("return (arguments[0].textContent || '').trim();", sr);
        const style = await li.findElement(By.xpath(".//span[contains(@class,'color-show')]")).getAttribute('style').catch(async ()=> await li.findElement(By.xpath(".//span[contains(@class,'texture')]")).getAttribute('style'));

        let colorBackground = "";

        if (style) {
          const colorMatch = style.match(/background-color:\s*([^;]+)/i);
          const imageMatch = style.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/i);

          if (colorMatch) {
            colorBackground = colorMatch[1].trim();
          } else if (imageMatch) {
            colorBackground = 'https://mobel6000.com'+ imageMatch[1].trim();
          }
        }

        const variationId = await li.findElement(By.xpath(".//input")).getAttribute('value').catch(()=>"");

        if (variationId) {
          variantMeta.push({ name: name?.trim() ?? "", colorBackground, variationId });
        }
      }

      for (const v of variantMeta.reverse()) {
        const locator = By.xpath(`//div[contains(@class,'product-variants')]//li[.//input[@value='${v.variationId}']]`);
        const li = await driver.wait(until.elementLocated(locator), 10000);
        await driver.wait(until.elementIsVisible(li), 10000);
        await driver.wait(until.elementIsEnabled(li), 10000);

        // Guardar el src previo
        let prevImgSrc = "";
        try {
          prevImgSrc = await driver.findElement(By.id('zoom_product')).getAttribute('src');
        } catch {
          prevImgSrc = "";
        }

        // Clic en la variante
        try {
          await li.click();
        } catch {
          await driver.executeScript("arguments[0].click();", li);
        }

        // Esperar a que cambie la imagen o la URL (lo que ocurra primero)
        let newSrc = null;
        const startWait = Date.now();
        while (Date.now() - startWait < 15000 && !newSrc) {
          const url = await driver.getCurrentUrl();
          if (url.includes(v.variationId)) break;
          newSrc = await waitForImageChange(driver, prevImgSrc, 1000);
        }

        // Capturar imagen actual tras aplicar variante
        let finalImage = "";
        try {
          finalImage = await driver.findElement(By.id('zoom_product')).getAttribute('src');
        } catch {
          finalImage = prevImgSrc;
        }

        if (finalImage && productData.images.includes(finalImage)) {
          productData.images = productData.images.filter(img => img !== finalImage);
        }

        productData.colors.push({
          name: v.name,
          colorBackground: v.colorBackground,
          image: finalImage
        });
      }
    }

    fs.writeFileSync(`./mobel6000/${id}/${id}_data.json`, JSON.stringify(productData, null, 2), 'utf-8');
  }

  await driver.quit()
}

async function waitForImageChange(driver, prevSrc, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const img = await driver.findElement(By.id('zoom_product'));
      const newSrc = await img.getAttribute('src');
      if (newSrc && newSrc !== prevSrc) {
        return newSrc; // la imagen cambió
      }
    } catch {
      // el elemento puede no existir momentáneamente, ignoramos
    }
    await driver.sleep(200);
  }
  return null; // no cambió en el tiempo dado
}

run();

