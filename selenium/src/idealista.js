const {exec}  = require('child_process');
const {Builder, By, until} = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const net = require('net');
const readline = require('readline');

// ===============================
// 💬 PEDIR URL POR TERMINAL
// ===============================
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
})

rl.question("👉 Ingresa la URL de Idealista (máx. 1800 anuncios): ", (url) => {
  if (!url.startsWith("http")) {
    console.log("⚠️ La URL debe comenzar con http o https.")
    rl.close()
    return
  }
  rl.close()
  idealista(url)
})


// ===============================
// 🕒 FUNCIONES DE UTILIDAD
// ===============================
const sleep = ms => new Promise(r => setTimeout(r, ms))
const random = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
const media = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0
const mediana = v => {
  if (!v.length) return 0
  const s = [...v].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}
const moda = v => {
  if (!v.length) return 0
  const f = v.reduce((a, n) => ((a[n] = (a[n] || 0) + 1), a), {})
  return Number(Object.keys(f).reduce((x, y) => f[x] >= f[y] ? x : y))
}


// ===============================
// 🧠 ESPERAR PUERTO DE DEPURACIÓN
// ===============================
async function waitForPort(port = 9222, timeout = 15000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const check = () => {
      const socket = new net.Socket()
      socket
        .once("connect", () => { socket.destroy(); resolve(true) })
        .once("error", () => {
          socket.destroy()
          Date.now() - start > timeout
            ? reject(new Error("⏰ Timeout esperando puerto"))
            : setTimeout(check, 500)
        })
        .connect(port, "127.0.0.1")
    }
    check()
  })
}


// ===============================
// 🖱️ SCROLL HUMANO
// ===============================
async function humanScroll(driver) {
  for (let i = 0; i < random(3, 6); i++) {
    await driver.executeScript(`window.scrollBy(0, ${random(400, 900)});`)
    await sleep(random(800, 2000))
  }
}


// ===============================
// 🍪 ACEPTAR COOKIES
// ===============================
async function aceptarCookies(driver) {
  try {
    const boton = await driver.wait(until.elementLocated(By.id("didomi-notice-agree-button")), 6000)
    await driver.executeScript("arguments[0].scrollIntoView()", boton)
    await sleep(600)
    await boton.click()
  } catch {}
}


// ===============================
// 🧠 LIMPIEZA Y DETECCIÓN DE DIRECCIÓN
// ===============================
function parseDireccion(texto) {
  let calle = "", barrio = "", ciudad = ""
  if (!texto) return { calle, barrio, ciudad }

  let clean = texto
    .replace(/\s*–\s*/g, " - ")
    .replace(/\s*—\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim()

  // Quitar prefijos típicos
  clean = clean.replace(
    /^(piso|casa|chalet|ático|duplex|dúplex|apartamento|planta baja|villa|estudio|bungalow|adosado|loft|finca|solar|garaje|terreno|parcela|nave|local|trastero|oficina)\s*(en|de)?\s*/i,
    ""
  )

  // Dividir en partes (por coma o guion)
  const separadores = clean.includes(",") ? "," : clean.includes("-") ? "-" : null
  if (separadores) {
    const partes = clean.split(separadores).map(p => p.trim()).filter(Boolean)
    if (partes.length >= 3) [calle, barrio, ciudad] = partes
    else if (partes.length === 2) [barrio, ciudad] = partes
    else ciudad = partes[0]
  } else ciudad = clean

  // Capitalizar texto
  const cap = s => s ? s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()).trim() : ""
  return { calle: cap(calle), barrio: cap(barrio), ciudad: cap(ciudad) }
}


// ===============================
// 🚀 FUNCIÓN PRINCIPAL
// ===============================
async function idealista(urlBase) {
  const profile = "C:\\temp\\ChromeProfile"
  if (!fs.existsSync(profile)) fs.mkdirSync(profile, { recursive: true })

  console.log("🌐 Abriendo Chrome y conectando Selenium...")
  exec(`"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222 --user-data-dir="${profile}" --start-maximized`)
  await waitForPort(9222)

  const options = new chrome.Options()
  options.options_["debuggerAddress"] = "127.0.0.1:9222"

  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build()

  if (!fs.existsSync("./bbdd")) fs.mkdirSync("./bbdd", { recursive: true })
  const propiedades = []

  console.log(`📍 Zona detectada: ${urlBase}`)
  await driver.get(urlBase)
  await aceptarCookies(driver)
  await driver.wait(until.elementLocated(By.css("div.item-info-container")), 15000)

  let page = 1
  while (true) {
    console.log(`📄 Página ${page}`)
    await humanScroll(driver)

    const items = await driver.findElements(By.css("div.item-info-container"))
    if (!items.length) break

    for (const item of items) {
      try {
        const locationText = await item.findElement(By.css("a.item-link")).getText().catch(() => "")
        const priceText = await item.findElement(By.css("span.item-price")).getText().catch(() => "")
        const priceNum = parseInt(priceText.replace(/[^\d]/g, ""), 10) || null
        const link = await item.findElement(By.css("a.item-link")).getAttribute("href").catch(() => "")

        const details = await Promise.all(
          (await item.findElements(By.xpath(".//span[@class='item-detail']"))).map(d => d.getText())
        )

        let habitaciones = null, metros = null, extras = ""
        for (const d of details) {
          if (d.includes("hab")) habitaciones = parseInt(d.replace(/[^\d]/g, ""), 10)
          else if (d.includes("m²")) metros = parseInt(d.replace(/[^\d]/g, ""), 10)
          else extras += (extras ? " | " : "") + d
        }

        const description = await item.findElement(By.css("p.ellipsis")).getText().catch(() => "")
        const { calle, barrio, ciudad } = parseDireccion(locationText)

        let garaje = ""
        const extraText = extras.toLowerCase()
        if (extraText.includes("garaje") || extraText.includes("parking")) garaje = "Garaje incluido"

        propiedades.push({
          calle,
          barrio,
          ciudad,
          price_num: priceNum,
          habitaciones,
          metros,
          extras,
          description,
          garaje,
          url: link
        })
      } catch {}
    }

    let next
    try { next = await driver.findElement(By.css("li.next:not(.disabled) a")) } catch {}
    if (!next) break
    await driver.executeScript("arguments[0].scrollIntoView()", next)
    await sleep(1000)
    await next.click()
    page++
    await sleep(2000)
  }

  fs.writeFileSync("./bbdd/Todas_propiedades.json", JSON.stringify(propiedades, null, 2), "utf8")
  console.log(`💾 Guardadas ${propiedades.length} viviendas en ./bbdd/Todas_propiedades.json`)

  await driver.quit()

  // ===============================
  // 📊 CALCULAR ESTADÍSTICAS
  // ===============================
  const stats = propiedades.reduce((acc, casa) => {
    const ciudad = casa.ciudad || "Desconocido"
    const hab = casa.habitaciones || "sin_habitaciones"

    acc[ciudad] ??= {}
    acc[ciudad][hab] ??= { precios: [], metros: [] }

    if (casa.price_num) acc[ciudad][hab].precios.push(casa.price_num)
    if (casa.metros) acc[ciudad][hab].metros.push(casa.metros)

    return acc
  }, {})

  for (const ciudad in stats) {
    for (const hab in stats[ciudad]) {
      const { precios, metros } = stats[ciudad][hab]
      stats[ciudad][hab] = {
        precio: {
          media: Math.round(media(precios)),
          mediana: Math.round(mediana(precios)),
          moda: moda(precios)
        },
        metros: {
          media: Math.round(media(metros)),
          mediana: Math.round(mediana(metros)),
          moda: moda(metros)
        }
      }
    }
  }

  fs.writeFileSync("./bbdd/Estadisticas.json", JSON.stringify(stats, null, 2), "utf8")
  console.log("📈 Estadísticas guardadas en ./bbdd/Estadisticas.json")
  console.log("✅ Scraping finalizado correctamente.")
}
