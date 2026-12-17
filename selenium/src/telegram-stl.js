const { Builder, By, until, Key } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');

// ========================= FUNCIÓN PRINCIPAL MODIFICADA =========================

async function example() {
 const chromeOptions = new chrome.Options();
 chromeOptions.addArguments('user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
 chromeOptions.addArguments('--disable-search-engine-choice-screen');

 const driver = await new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
 await driver.manage().setTimeouts({ script: 600_000, implicit: 0, pageLoad: 60_000 });

 const containerSel = '.MessageList';
 const outDir = path.resolve('./telegram-stl');
 if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

 try {
  const url = `https://web.telegram.org/a/#-1001393256003`;
  console.log(`Abriendo URL: ${url}`);
  await driver.get(url);

  await driver.wait(until.elementLocated(By.css(containerSel)), 60_000); 
  console.log('Contenedor de mensajes localizado. Esperando carga inicial...');
  await driver.sleep(7000); 

  // Array para almacenar TODAS las impresiones (para el JSON final)
  let allPrints = [];
  // Set para rastrear los IDs de mensajes ya procesados
  const processedMessageIds = new Set();
  
  // Ejecutar el scroll, que ahora incluye la extracción y descarga en cada ciclo
  await scrollAndProcess(driver, containerSel, outDir, allPrints, processedMessageIds);

  // Guardar el JSON con todos los datos recolectados al final
  fs.writeFileSync(`./telegram-stl.json`, JSON.stringify(allPrints, null, 2), 'utf-8');
  console.log(`\nProceso finalizado. Total de elementos descargados: ${allPrints.length}`);

 } catch (err) {
  console.error('Error en la ejecución:', err);
 } finally {
  // await driver.quit();
 }
}

// ========================= FUNCIONES DE SCROLL Y PROCESAMIENTO MODIFICADAS =========================

/**
 * Procesa los mensajes visibles, extrayendo imágenes y descargando solo los nuevos.
 */
async function processNewMessages({ driver, outDir, allPrints, processedMessageIds }) {
    // Buscar todos los elementos de mensajes
    const messages = await driver.findElements(By.css('.message-list-item'));
    const printsBatch = [];
    let newItemsCount = 0;

    for (let i = 0; i < messages.length; i++) {
        const message = messages[i];
        const messageId = await message.getAttribute('data-message-id');

        // Solo procesar si el ID es nuevo
        if (!messageId || processedMessageIds.has(messageId)) continue;

        const imageHref = await resolveFirstImageUrl(driver, message);
        if (imageHref) {
            const fileTitle = await resolveAdjacentFileTitle(messages, i);
            const printData = { imageHref, fileTitle };
            printsBatch.push(printData);
            allPrints.push(printData);
            processedMessageIds.add(messageId);
            newItemsCount++;
        }
    }

    if (printsBatch.length > 0) {
        console.log(`\n[Lote] ${printsBatch.length} mensajes nuevos encontrados. Iniciando descarga...`);
        // Ejecutar la descarga del lote
        await downloadAllPrints({ driver, prints: printsBatch, outDir, concurrency: 6, maxRetries: 4 });
        process.stdout.write(`Progreso total: ${allPrints.length} imágenes. `);
    }
    
    return { newItemsCount };
}


/**
 * Desplaza hasta el principio real y procesa los mensajes nuevos en cada ciclo.
 */
async function scrollAndProcess(driver, containerSel, outDir, allPrints, processedMessageIds) {
 const MAX_ROUNDS = 1500;      
 const STABLE_CYCLES_TO_STOP = 6; 
 const PAGE_UP_WAIT_MS = 4000;  
 const POLL_INTERVAL_MS = 500;   
 
 let stableCycles = 0;
 let lastFirstId = null;
 const container = await driver.findElement(By.css(containerSel));

 console.log('Iniciando scroll y procesamiento incremental...');

 for (let round = 0; round < MAX_ROUNDS; round++) {
  // 1. Procesar mensajes ANTES del scroll para capturar el lote inicial
    if (round === 0) {
        await processNewMessages({ driver, outDir, allPrints, processedMessageIds });
        // Intentar obtener el ID del primer mensaje tras el procesamiento inicial
        lastFirstId = await driver.executeScript(`
            const firstMsg = document.querySelector('.messages-container .message-list-item');
            return firstMsg ? firstMsg.getAttribute('data-message-id') : null;
        `);
    }

  // 2. Forzar el contenedor al top para asegurar el trigger
  await driver.executeScript(`const c = arguments[0]; if (c) c.scrollTop = 0;`, container);

  // 3. Simular Page Up
  await container.sendKeys(Key.PAGE_UP);

  // 4. Pausa aleatoria (simula un humano)
  await randomDelay(500, 1000);

    // 5. Esperar a que el indicador de carga desaparezca
    await waitForLoadingIndicatorToDisappear(driver, 8000);

  // 6. Esperar a que Telegram cargue mensajes (o timeout)
  const t0 = Date.now();
  let newFirstId = lastFirstId;
  let loaded = false;

  while (Date.now() - t0 < PAGE_UP_WAIT_MS) {
   newFirstId = await driver.executeScript(`
    const firstMsg = document.querySelector('.messages-container .message-list-item');
    return firstMsg ? firstMsg.getAttribute('data-message-id') : null;
   `);

   if (newFirstId && newFirstId !== lastFirstId) {
    loaded = true;
    break; // Nuevo lote cargado
   }
   await sleep(POLL_INTERVAL_MS); 
  }

  if (loaded) {
   stableCycles = 0; // Se cargó más: reset de ciclos estables
   lastFirstId = newFirstId;
    
    // 7. PROCESAR Y DESCARGAR el nuevo lote de mensajes
    await processNewMessages({ driver, outDir, allPrints, processedMessageIds });
  } else {
   stableCycles++; // No hubo carga nueva
  }
  
  process.stdout.write(`Progreso del scroll: Ciclo ${round + 1}. Estables: ${stableCycles}/${STABLE_CYCLES_TO_STOP}. Total Descargado: ${allPrints.length}\r`);

  // Condición de parada: varios ciclos seguidos sin carga nueva
  if (stableCycles >= STABLE_CYCLES_TO_STOP) {
   break;
  }
 }
}


/**
 * Espera a que el indicador de "cargando más mensajes" desaparezca.
 */
async function waitForLoadingIndicatorToDisappear(driver, timeoutMs = 10000) {
    // Selector común de loader en Telegram Web
    const loaderSel = '.MessageList-loading'; 
    try {
        const loader = await driver.findElement(By.css(loaderSel));
        // Espera hasta que el elemento NO esté visible (stalenessOf)
        await driver.wait(until.stalenessOf(loader), timeoutMs);
    } catch (e) {
        if (e.name === 'TimeoutError') {
            // console.warn('Advertencia: El indicador de carga persistió o se demoró demasiado. Continuando...');
        }
    }
}

// ========================= FUNCIONES AUXILIARES (Descarga y utilidades) =========================

/**
* Devuelve el mejor URL asociado a la primera imagen del mensaje.
*/
async function resolveFirstImageUrl(driver, messageEl) {
 return await driver.executeScript(`
  const root = arguments[0];
  if (!root) return null;

  // mensajes que no son imagen
  if (root.querySelector('.message-title')) return null;

  const img = root.querySelector('img.full-media');
  if (!img) return null;

  if (img.currentSrc) return img.currentSrc;
  if (img.src) return img.src;

  return null;
 `, messageEl);
}

/**
* Busca .file-title en el mensaje anterior o posterior.
*/
async function resolveAdjacentFileTitle(messages, idx) {
 const tryGetTitle = async (we) => {
  if (!we) return '';
  const els = await we.findElements(By.css('.file-title'));
  if (els.length === 0) return '';
  const txt = (await els[0].getAttribute('title')).trim(); 
  return txt || '';
 };

 if (idx - 1 >= 0) {
  const t = await tryGetTitle(messages[idx - 1]);
  if (t) return t;
 }
 if (idx + 1 < messages.length) {
  const t = await tryGetTitle(messages[idx + 1]);
  if (t) return t;
 }
 return '';
}


/* ========================= DESCARGA ========================= */

async function downloadAllPrints({ driver, prints, outDir, concurrency = 6, maxRetries = 4 }) {
 const queue = [];
 let active = 0;
 let idx = 0;
 let resolved = 0;
 const totalPrints = prints.length;

 const runNext = () => new Promise((resolve) => {
  const launch = async () => {
   if (idx >= totalPrints) return resolve();
   const myIndex = idx++;
   active++;
   const print = prints[myIndex];

   try {
    await downloadOnePrint({ driver, print, ordinal: myIndex, outDir, maxRetries });
   } catch (e) {
    console.error(`[${myIndex}] Fallo definitivo:`, e && e.message ? e.message : e);
   } finally {
    active--;
    resolved++;
    // Comentario: La salida de progreso total se maneja en scrollAndProcess
    // if (resolved % 10 === 0 || resolved === totalPrints) {
    //  process.stdout.write(`Progreso: ${resolved}/${totalPrints}\r`);
    // }
    resolve(runNext());
   }
  };
  launch();
 });

 for (let i = 0; i < concurrency; i++) queue.push(runNext());
 await Promise.all(queue);
 // process.stdout.write('\n'); // Evitamos nueva línea para que scrollAndProcess continúe la impresión
}

function sanitizeBaseName(name) {
 if (!name) return '';
 const cleaned = name
  .replace(/[<>:"/\\|?*\x00-\x1F]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, 120);
 return cleaned || '';
}

function extFromContentType(ct) {
 if (!ct) return '';
 const mime = ct.split(';')[0].trim().toLowerCase();
 switch (mime) {
  case 'image/jpeg': return '.jpg';
  case 'image/png': return '.png';
  case 'image/webp': return '.webp';
  case 'image/gif': return '.gif';
  case 'image/bmp': return '.bmp';
  case 'image/svg+xml': return '.svg';
  default: return '';
 }
}

function extFromUrl(urlStr) {
 try {
  const u = new URL(urlStr);
  const base = u.pathname.split('/').pop() || '';
  const q = base.split('?')[0].split('#')[0];
  const ext = path.extname(q).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.svg'].includes(ext)) {
   return ext === '.jpeg' ? '.jpg' : ext;
  }
  return '';
 } catch {
  return '';
 }
}

async function downloadOnePrint({ driver, print, ordinal, outDir, maxRetries }) {
 const { imageHref, fileTitle } = print;
 // IMPORTANTE: El ordinal ya no es un índice consecutivo, pero lo mantenemos para la descarga.
 const baseSanitized = sanitizeBaseName(fileTitle) || `telegram_${String(Math.floor(Math.random() * 100000)).padStart(5, '0')}`;
 let bytes, contentType;

 if (typeof imageHref === 'string' && imageHref.startsWith('blob:')) {
  const result = await extractBlobViaPage(driver, imageHref);
  if (!result) throw new Error('No fue posible leer blob: desde la página');
  bytes = Buffer.from(result.base64, 'base64');
  contentType = result.contentType || 'application/octet-stream';
 } else {
  const resp = await fetchWithRetries(imageHref, {
   maxRetries,
   backoffBaseMs: 500,
   headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; TelegramDL/1.0; +https://example.local)',
    'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
    'Referer': 'https://web.telegram.org/'
   }
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  contentType = resp.headers.get('content-type') || '';
  const ab = await resp.arrayBuffer();
  bytes = Buffer.from(ab);
 }

 let ext = extFromUrl(imageHref) || extFromContentType(contentType) || '.bin';
 const finalName = uniquePath(path.join(outDir, `${baseSanitized}${ext}`));
 fs.writeFileSync(finalName, bytes);
 console.log(`[OK] ${path.basename(finalName)} (${bytes.length} bytes)`);
}

function uniquePath(p) {
 if (!fs.existsSync(p)) return p;
 const dir = path.dirname(p);
 const base = path.basename(p, path.extname(p));
 const ext = path.extname(p);
 let i = 1;
 while (true) {
  const candidate = path.join(dir, `${base} (${i})${ext}`);
  if (!fs.existsSync(candidate)) return candidate;
  i++;
 }
}

async function fetchWithRetries(url, { maxRetries = 3, backoffBaseMs = 400, headers = {} } = {}) {
 let attempt = 0;
 while (true) {
  try {
   const resp = await fetchUniversal(url, { headers });
   if (!resp.ok && shouldRetryStatus(resp.status) && attempt < maxRetries) {
    attempt++;
    await sleep(backoffBaseMs * Math.pow(2, attempt));
    continue;
   }
   return resp;
  } catch (e) {
   if (attempt >= maxRetries) throw e;
   attempt++;
   await sleep(backoffBaseMs * Math.pow(2, attempt));
  }
 }
}

function fetchUniversal(url, opts) {
 return fetch(url, opts); 
}

function shouldRetryStatus(code) {
 return [429, 500, 502, 503, 504].includes(code);
}

/**
* Extrae un blob: URL desde la página.
*/
async function extractBlobViaPage(driver, blobUrl) {
 return await driver.executeScript(`
  const blobUrl = arguments[0];
  return new Promise(async (resolve) => {
   try {
    const r = await fetch(blobUrl);
    const ct = r.headers.get('content-type') || '';
    const buf = await r.arrayBuffer();
    let binary = '';
    const bytes = new Uint8Array(buf);
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
     binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    const base64 = btoa(binary);
    resolve({ base64, contentType: ct });
   } catch (e) {
    resolve(null);
   }
  });
 `, blobUrl);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
async function randomDelay(min, max) {
 const delay = Math.floor(Math.random() * (max - min + 1)) + min;
 await sleep(delay);
}

example();