const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const fastcsv = require('fast-csv');

async function example() {

    const chromeOptios = new chrome.Options();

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
	const csv = fs.createWriteStream('vera.csv', { flag: 'a' });
	csvStream.pipe(csv).on('end', () => process.exit());

    let today = new Date();
    let date = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();

	await driver.get('https://tienda.comercialvera.eu/es/3-carne');

    let category = await (await driver.findElement(By.xpath("//div[contains(@class,'block-category')]/h1")).getText()).toLowerCase();

    let pages = await driver.findElement(By.xpath("//ul[contains(@class,'page-list')]/li[5]/a")).getText();

    for (let i = 1; i <= pages; i++) {

        await driver.get('https://tienda.comercialvera.eu/es/3-carne?page=' + i);

        await driver.wait(until.elementLocated(By.xpath("//h3[contains(@class,'product-title')]/a")), 10000).then( async () => {

            let productsHrefs = await driver.findElements(By.xpath("//h3[contains(@class,'product-title')]/a")).then( products => {
            
                return Promise.all(products.map( async product => {
                    return await product.getAttribute('href');
                }));
            });

            for (let productHref of productsHrefs) {

                await driver.get(productHref);

                let productName = await driver.findElement(By.xpath("//h1[contains(@class,'product-detail-name')]")).getText().then( element =>{
				
					let name = element.split(' ');
					name.pop();

					return name.join(' ').toLowerCase();

				}).catch( error => {
					return "";
				});

                let productWeightFormat = await driver.findElement(By.xpath("//h1[contains(@class,'product-detail-name')]")).getText().then( element =>{
				
                    let weightFormat = element.split(' ')[element.split(' ').length - 1].toLowerCase();
					
                    if(weightFormat.includes("l") || weightFormat.includes("ml")){
						weightFormat = "ml";
					}else if(weightFormat.includes("cl")){
						weightFormat = "ml";
					}else if(weightFormat.includes("kg")){
						weightFormat = "g";
					}else if(weightFormat.includes("unidad") || weightFormat.includes("unidades")){
						weightFormat = "ud";
					}else if(weightFormat.includes("grs")){
						weightFormat = "g";
					}

					return weightFormat;

				}).catch( error => {
					return "";
				});

                let productWeight = await driver.findElement(By.xpath("//select[@id='group_5']//option[@selected]")).getText().then( async element =>{
					
                    let weight = "";

                    if(productWeightFormat == "ml"){
                        weight = element.replace(',','');
                    }else if(productWeightFormat == "g"){   
                        weight = element.replace(',','');
                    }else if(productWeightFormat == "ud"){
                        weight = element.split(',')[0];
                    }

                    await driver.findElement(By.xpath("//select[@id='group_5']//option[@value='4']")).click();

					return weight;

				}).catch( error => {

                    let weight = 1;

					return weight;
				});

                let productPrice = await driver.findElement(By.xpath("//div[contains(@class,'current-price')]/span")).getAttribute('content').then( element =>{
                    return element;
                }).catch( error => {
                    return "";
                });
                
                let productStandardWeight = await driver.findElement(By.xpath("//h1[contains(@class,'product-detail-name')]")).getText().then( element =>{
					
                    let weightFormat = element.split(' ')[element.split(' ').length - 1].toLowerCase();
                    let standardWeight = "";

                    if(weightFormat.includes("l") || weightFormat.includes("ml")){
						standardWeight = "1000";
					}else if(weightFormat.includes("cl")){
						standardWeight = "1000";
					}else if(weightFormat.includes("kg")){
						standardWeight = "1000";
					}else if(weightFormat.includes("unidad") || weightFormat.includes("unidades")){
						standardWeight = "1";
					}else if(weightFormat.includes("grs")){
						standardWeight = "1000";
					}

					return standardWeight;
					
				}).catch( error => {

					return "";
				});

                let productStandardPrice =  await driver.findElement(By.xpath("//div[contains(@class,'current-price')]/span")).getAttribute('content').then( element =>{
                    return element;
                }).catch( error => {
                    return "";
                });

                let standardPriceCalculate = productStandardWeight * productPrice / productWeight;
				standardPriceCalculate =  Math.round(standardPriceCalculate * 100) / 100;

                csvStream.write({ 
                    market: 'Vera',
                    category: category,
                    name: productName, 
                    weight: productWeight,
                    weight_format: productWeightFormat,
                    price: productPrice,
                    offer: '',
                    offer_type: '', 
                    offer_for_afiliate: '',
                    standard_weight: productStandardWeight,
                    standard_price: productStandardPrice,
                    standard_price_calculate: standardPriceCalculate,
                    date: date 
                });
            }
        });
    }

}

example();

