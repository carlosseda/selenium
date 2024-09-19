(async() => {
  const fs = require('fs/promises')
  const file = await fs.readFile('tecnoempleo.json', 'utf8')
  const data = JSON.parse(file)
  
  const offers = data.map(offer => {
    offer.cvsInscritosEnElProceso = parseInt(offer.cvsInscritosEnElProceso.trim())

    if(offer.formacionMinima){
      offer.formacionMinima = offer.formacionMinima.trim()
    }

    return offer
  })

  const offersFiltered = offers.filter(offer => offer.formacionMinima === 'FP2/Grado Superior' && offer.experiencia.includes('2 años'))
  
  offersFiltered.sort((a, b) => b.cvsInscritosEnElProceso - a.cvsInscritosEnElProceso)

  fs.writeFile('tecnoempleo-sin-formacion.json', JSON.stringify(offersFiltered, null, 2))
  
})()