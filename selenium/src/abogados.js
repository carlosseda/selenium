const { Builder, By } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const { URL } = require('url');

async function example() {

  const chromeOptions = new chrome.Options();
  chromeOptions.addArguments("--disable-search-engine-choice-screen");

  let driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
  const users = []

  for (let i = 10; i < 7411; i++) {

    await driver.get(`https://www.icaib.org/guia-judicial-web/?ncolegiado=${i}&nombre=&apellido1=&apellido2=`);
    
    const user = {};

    try {

      user.name = await driver.findElement(By.xpath("//tbody/tr[1]/td[1]")).getText();
      user.surname = await driver.findElement(By.xpath("//tbody/tr[1]/td[2]")).getText();
      user.identifyNumber = await driver.findElement(By.xpath("//tbody/tr[1]/td[3]")).getText();
      user.onService = await driver.findElement(By.xpath("//tbody/tr[1]/td[4]")).getText();
      user.startingServiceDate = await driver.findElement(By.xpath("//tbody/tr[1]/td[5]")).getText();

      if(user.onService == "Ejerciente"){
        user.onService = 1;
      }else{
        user.onService = 0;
      }

    } catch (error) {
      continue;
    }

    try {

      await driver.findElement(By.xpath("//button[@type='submit']")).click();
      await driver.sleep(500);

      const currentUrl = await driver.getCurrentUrl();
      const parsedUrl = new URL(currentUrl);
      user.colegiado = parsedUrl.searchParams.get('colegiado');

      try{
          user.email = await driver.findElement(By.xpath("//a[contains(@href,'mailto')]")).getText();
      }catch(error){
          user.email = "";
      }

      let data = await driver.findElement(By.xpath("//tbody/tr[1]/td[1]")).getText();

      if(data.indexOf("Teléfono: ") != -1){
        user.telephone = data.substring(
        data.indexOf("Teléfono: ") + 10,
        data.lastIndexOf("Teléfono: ") + 19
        ).replace(/(\r\n|\n|\r)/gm, "");
      }

      if(data.indexOf("Móvil: ") != -1){
        user.mobile = data.substring(
        data.indexOf("Móvil: ") + 7,
        data.lastIndexOf("Móvil: ") + 16
        ).replace(/(\r\n|\n|\r)/gm, "");
      }

      if(data.indexOf("Población: ") != -1){
        let locationPostalCode = data.substring(
        data.indexOf("Población: ") + 11,
        data.lastIndexOf("Provincia:")
        );

        user.postalCode = locationPostalCode.split(" ")[0];
        user.location = locationPostalCode.split(" ").slice(1).join(" ").replace(/(\r\n|\n|\r)/gm, "");
      }

      if(data.indexOf("Dirección: ") != -1){
        user.address = data.substring(
        data.indexOf("Dirección: ") + 11,
        data.lastIndexOf("Población:")
        ).replaceAll(',','.').replace(/(\r\n|\n|\r)/gm, "");
      }

      users.push(user);

    } catch (error) {

      users.push(user);
      continue;
    }
  }

  fs.writeFileSync('abogados.json', JSON.stringify(users, null, 2));
  await driver.quit();
}

example();