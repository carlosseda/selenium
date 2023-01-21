module.exports.getLocation = async function getLocation(text) {

    let location = "";

    let locations = ["alaró","alcúdia","algaida","andratx","ariany","artà","banyalbufar","binissalem","búger","bunyola","calvià","campanet","campos","can picafort","capdepera","consell","costitx","deia","escorca","esporles","estellencs","felanitx","fornalutx","inca","lloret de vistalegre","lloseta","llubí","llucmajor","manacor","mancor de la vall","maria de la salut","marratxí","montuïri","muro","palma de mallorca","petra","pollença","porreres","puigpunyent","sa pobla","ses salines","sant joan","sant llorenç des cardassar","santa eugènia","santa margalida","santa maría del camí","santanyí","selva","sencelles","sineu","sóller","son servera","valldemossa","vilafranca de bonany"];

    for (let i = 0; i < locations.length; i++) {
        
        const element = locations[i];

        if(text.indexOf(element) != -1){
            location = element;
            break;
        }
    }

    return await location;
}

