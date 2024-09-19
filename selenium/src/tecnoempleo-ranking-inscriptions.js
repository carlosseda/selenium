(async() => {
  const fs = require('fs/promises')
  const file = await fs.readFile('tecnoempleo.json', 'utf8')
  const data = JSON.parse(file)
  
  const offers = data.map(offer => {
    offer.cvsInscritosEnElProceso = parseInt(offer.cvsInscritosEnElProceso.trim())
    return offer
  })
  
  offers.sort((a, b) => b.cvsInscritosEnElProceso - a.cvsInscritosEnElProceso)

  fs.writeFile('tecnoempleo-ranking-inscriptions.json', JSON.stringify(offers, null, 2))
  
})()