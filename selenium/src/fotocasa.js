const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const fastcsv = require('fast-csv');
const location = require('../utils/location');

async function example() {

    const chromeOptios = new chrome.Options();
    chromeOptios.addArguments("--disable-search-engine-choice-screen");
  
	  chromeOptios.setUserPreferences({
			profile:{
				default_content_settings:{
				images: 2
			},
			managed_default_content_settings:{
				images: 2
			}
		}}
  	)

    const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptios).build();
    const csvStream = fastcsv.format({ headers: true });
    const csv = fs.createWriteStream('fotocasa.csv', { flag: 'a' });
    csvStream.pipe(csv).on('end', () => process.exit());

    let today = new Date();
    let date = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();

	  await driver.get('https://www.fotocasa.es/es/alquiler/viviendas/illes-balears-provincia/mallorca/l');

    await driver.wait(until.elementLocated(By.xpath("//div[contains(@class,'sui-TcfFirstLayer-buttons')]/button[@data-testid='TcfAccept']")), 10000).click();

    await driver.executeScript('document.body.style.zoom="1%"');

    await driver.sleep(2000);

    let pages = await driver.wait(until.elementLocated(By.xpath("//ul[@class='sui-MoleculePagination']/li[6]/a/span")), 10000).getText();

    for (let i = 1; i <= pages; i++) {

        await driver.get('https://www.fotocasa.es/es/alquiler/viviendas/illes-balears-provincia/mallorca/l/' + i);

        await driver.executeScript('document.body.style.zoom="1%"');

        await driver.sleep(10000);

        await await driver.findElements(By.xpath("//section[contains(@class,'re-SearchResult')]/article")).then( products => {

            return Promise.all(products.map( async product => {

                let productName = await product.findElement(By.xpath(".//span[contains(@class,'re-CardTitle')]")).getText().then( element =>{
			
					return element.toLowerCase();

				}).catch( error => {
					return "";
				});

                let productType = await product.findElement(By.xpath(".//span[contains(@class,'re-CardTitle')]/strong")).getText().then( element =>{
			
					return element.toLowerCase();

				}).catch( error => {
					return "";
				});

                let productPrice = await product.findElement(By.xpath(".//span[contains(@class,'re-CardPrice')]")).getText().then( element =>{
			
					return element.split(" ")[0];

				}).catch( error => {
					return "";
				});

                let productRooms = await product.findElement(By.xpath(".//ul[contains(@class,'re-CardFeaturesWithIcons-wrapper')]/li[1]/span")).getText().then( element =>{
			
					return element.split(" ")[0];

				}).catch( error => {
					return "";
				});

                if(productRooms == ""){

                    productRooms = await product.findElement(By.xpath(".//ul[contains(@class,'re-CardFeatures-wrapper')]/li[1]")).getText().then( element =>{
			
					    return element.split(" ")[0];

                    }).catch( error => {
                        return "";
                    });
                }

                let productArea = await product.findElement(By.xpath(".//ul[contains(@class,'re-CardFeaturesWithIcons-wrapper')]/li[3]/span")).getText().then( element =>{
			
					return element.split(" ")[0];

				}).catch( error => {
					return "";
				});

                if(productArea == ""){

                    productArea = await product.findElement(By.xpath(".//ul[contains(@class,'re-CardFeatures-wrapper')]/li[3]")).getText().then( element =>{
			
					    return element.split(" ")[0].replace("ª","");

                    }).catch( error => {
                        return "";
                    });
                }

                let productUrl =  await product.findElement(By.xpath(".//a[contains(@class,'re-CardPackPremium-carousel')]")).getAttribute('href').then( element =>{

                    return element;

				}).catch( error => {
					return "";
				});

                if(productUrl == ""){

                    productUrl = await product.findElement(By.xpath(".//a[contains(@class,'re-CardPackAdvance-slider')]")).getAttribute('href').then( element =>{
                
                        return element;

                    }).catch( error => {
                        return "";
                    });
                }
                 
                if(productUrl == ""){

                    productUrl = await product.findElement(By.xpath(".//a[contains(@class,'re-CardPackBasic-slider')]")).getAttribute('href').then( element =>{
                
                        return element;

                    }).catch( error => {
                        return "";
                    });
                }

                if(productUrl == ""){

                    productUrl = await product.findElement(By.xpath(".//a[contains(@class,'re-CardPackMinimal-slider')]")).getAttribute('href').then( element =>{
                
                        return element;

                    }).catch( error => {
                        return "";
                    });
                }

                let productPricePerArea = (productPrice.replace('.','') / productArea).toFixed(2);
                let productLocation = await location.getLocation(productName);

                csvStream.write({ 
                    market: 'fotocasa',
                    option: 'alquiler',
                    type: productType,
                    location: productLocation,
                    price: productPrice,
                    rooms: productRooms,
                    area: productArea,
                    price_area: productPricePerArea,
                    url: productUrl,
                    date: date 
                });
            }));
        });
    }

}

example();

