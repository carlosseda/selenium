const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');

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
	const stream = fs.createWriteStream("./eroski.jsonl", {flags:'a'});

    let today = new Date();
    let date = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();

	await driver.get('https://supermercado.eroski.es/es/login/delivery/?zipCode=07014');
	await driver.sleep(2000);
	await driver.wait(until.elementLocated(By.xpath("//button[@id='onetrust-accept-btn-handler']")), 10000).click();
    
	await driver.findElement(By.xpath("//a[@href='#delivery-home']")).click();
	await driver.findElement(By.xpath("//a[@title='Confirmar']")).click();

    let categoriesHrefs = await driver.findElements(By.xpath("//ul[@class='nav-level-3']//li[contains(@class,'nav-item-seeall')]//a")).then( categories => {
		
		return Promise.all(categories.map( async category => {
			return await category.getAttribute('href');
		}));
	});

	await driver.sleep(2000);

	for( let categoryHref of categoriesHrefs ) {

		await driver.get(categoryHref);

		await driver.sleep(2000);
        
		await driver.wait(until.elementLocated(By.xpath("//div[contains(@class,'product-item-lineal')]")), 10000).then( async () => {

			let scrollHeight = await driver.executeScript("return document.body.scrollHeight");

			while (true){

				await driver.executeScript("window.scrollTo(0, document.body.scrollHeight)");

				await driver.sleep(3000);

				let newScrollHeight = await driver.executeScript("return document.body.scrollHeight");
				
				if(scrollHeight == newScrollHeight){
					break;
				}else{
					scrollHeight = newScrollHeight;
				}
			}
		});

		let category = await driver.findElement(By.xpath("//h1[contains(@class,'product-lineal-title')]")).getText().then( element => {
			return element.toLowerCase();
		});

		let products = await driver.findElements(By.xpath("//div[contains(@class,'product-item-lineal')]")).then( products => {
			
			return Promise.all(products.map( async product => {
				
				let productName = await product.findElement(By.xpath(".//h2[@class='product-title']/a")).getText().then( element =>{
				
					if(!element.includes(',')){

						return element.slice(0, -2).toLowerCase();

					}else{
						
						let name = element.split(',');
						name.pop();
	
						return name.join(',').toLowerCase();
					}
					
				}).catch( error => {
					return "";
				});

				let productUrl = await product.findElement(By.xpath(".//h2[@class='product-title']/a")).then( element =>{
					
					return Promise.resolve(element.getAttribute("href")).then( element => {
						return element;
					});

				}).catch( error => {
					return "";
				});

				let productWeight = await product.findElement(By.xpath(".//h2[@class='product-title']/a")).getText().then( element =>{
					
					let weight = "";

					if(element.slice(element.indexOf(',') + 1).includes(',')){

						weight = element.slice(element.indexOf(',') + 1).replace( /^\D+/g, '').split(" ").slice(-2)[0];
						
					}else{

						weight = element.split(',')[element.split(',').length - 1].split(' ').splice(-2)[0];

						if(weight.includes("x")){
							weight = weight.split("x")[0] * weight.split("x")[1];
						}
						else if(weight.includes("+")){
							weight = weight.split("+")[0] + weight.split("+")[1];
						}
						else if(weight.includes("frasco")){
							weight = element.split(',')[element.split(',').length - 1].split(' ').splice(-2)[1].slice(0, -1); 
						}
					}	
					
					return weight;

				}).catch( error => {
					return "";
				});

				let productPrice = await product.findElement(By.xpath(".//span[@class='price-now']/span[2]")).getText().then( element =>{
					return element.replace(',','.');
				}).catch( error => {
					return "";
				});

				let productWeightFormat = await product.findElement(By.xpath(".//h2[@class='product-title']/a")).getText().then( element =>{
					
					let weightFormat = "";

					if(element.slice(element.indexOf(',') + 1).includes(',')){
						weightFormat = element.slice(element.indexOf(',') + 1).replace( /^\D+/g, '').split(",").splice(-2)[1].toLowerCase();
					}else{
						weightFormat = element.split(',')[element.split(',').length - 1].split(' ').splice(-2)[1].toLowerCase();
					}

					if(weightFormat.includes("litro") || weightFormat.includes("litros")){
						weightFormat = "ml";
						productWeight = productWeight * 1000;
					}else if(weightFormat.includes("cl")){
						weightFormat = "ml";
						productWeight = productWeight * 10;
					}else if(weightFormat.includes("kg")){
						weightFormat = "g";
						productWeight = productWeight * 1000;
					}else if(weightFormat.includes("ud") || weightFormat.includes("unid.") || weightFormat.includes("pastillas")){
						weightFormat = "ud";
					}else if(weightFormat.includes("g")){
						weightFormat = "g";
					}

					return weightFormat;
					
				}).catch( error => {
					return "";
				});

				let productOffer = await product.findElement(By.xpath(".//span[contains(@class,'partner-price')]")).then( element =>{
					
					return Promise.resolve(element.getAttribute("class")).then( element => {

						if(element.includes('o_3x2x100')){
							return "3x2";
						}
	
						else if(element.includes('o_2x1x100')){
							return "2x1";
						}
	
						else if(element.includes('o_2x1x80')){
							return "segunda unidad al 80%";
						}
	
						else if(element.includes('o_2x1x70')){
							return "segunda unidad al 70%";
						}
	
						else if(element.includes('o_2x1x60')){
							return "segunda unidad al 60%";
						}
	
						else if(element.includes('o_2x1x50')){
							return "segunda unidad al 50%";
						}
	
						else if(element.includes('o_2x1x40')){
							return "segunda unidad al 40%";
						}
	
						else if(element.includes('o_2x1x30')){
							return "segunda unidad al 30%";
						}
	
						else if(element.includes('o_2x1x20')){
							return "segunda unidad al 20%";
						}
	
						else if(element.includes('o_2x1x10')){
							return "segunda unidad al 10%";
						}
					});

				}).catch( error => {
					return "";
				});

				let offerForAfiliate = await product.findElement(By.xpath(".//span[contains(@class,'partner-price')]")).then( element =>{

					return Promise.resolve(element.getAttribute("class")).then( element => {

						if(element.includes('red')){
							return 1;
						}else{
							return 0;
						}
					});

				}).catch( error => {
					return "";
				});

				let productStandardPrice = await product.findElement(By.xpath(".//span[@class='price-product']")).getText().then( element =>{
					return element.split(" ")[0].replace(',','.');
				}).catch( error => {
					return productPrice;
				});

				let productStandardWeight = await product.findElement(By.xpath(".//span[@class='quantity-product']")).getText().then( element =>{
					
					let standardWeight = element.split(" ")[1].toLowerCase();

					if(standardWeight.includes("litro") || standardWeight.includes("kilo")){
						standardWeight = 1000;
					}
					else if(standardWeight.includes("ml")){
						standardWeight = 1000;
						productStandardPrice = productStandardPrice * 10;
					}
					else if(standardWeight.includes("docena")){
						standardWeight = 12;
					}
					else if(standardWeight.includes("unidad")){
						standardWeight = 1;
					}

					return standardWeight;
					
				}).catch( error => {

					let standardWeight = productWeightFormat;

					if(standardWeight.includes("ml") || standardWeight.includes("g")){
						standardWeight = 1000;
					}
					else if(standardWeight.includes("ud")){
						standardWeight = 1;
					}

					return standardWeight;
				});

				let standardPriceCalculate = productStandardWeight * productPrice / productWeight;
				standardPriceCalculate =  Math.round(standardPriceCalculate * 100) / 100;
				
				let data =  "{\"prompt\":\"market=Eroski, category="+category+", name="+productName+", price="+productPrice+", weight="+productWeight+", weightFormat="+productWeightFormat+", offer=" + productOffer + ", offerForAfiliate=" + offerForAfiliate + ", standardPrice=" + productStandardPrice + ", standardWeight=" + productStandardWeight + ", standardPriceCalculate=" + standardPriceCalculate + ", date=" + date + ", url=" + productUrl + " -->\",\"completion\":\"En eroski puedes encontrar " + productName + " por " + productPrice + "€\"}\n";

				stream.write(data);

				return data
				
			}));			
		});
	};

	stream.end();
}

example();
