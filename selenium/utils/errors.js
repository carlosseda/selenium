const fs = require('fs');

async function errors() {

    fs.readFile('eroski.jsonl', 'utf8', (err, data) => {

        if (err) {
            console.error(err);
            return;
        }else{
            let rows = data.toString().split("\n");

            for (let i = 0; i < rows.length; i++) {
                
                if(rows[i].includes("standardPriceCalculate=NaN")){

                    let url = rows[i].substring(
                        rows[i].indexOf("url=") + 4, 
                        rows[i].lastIndexOf(" -->")
                    ) + "\n";

                    fs.appendFile('price-errors.txt', url, function (err) {
                        if (err) throw err;
                    });
                }

                if(rows[i].includes("name=,")){

                    let url = rows[i].substring(
                        rows[i].indexOf("url=") + 4, 
                        rows[i].lastIndexOf(" -->")
                    ) + "\n";

                    fs.appendFile('name-errors.txt', url, function (err) {
                        if (err) throw err;
                    });
                }

                 if(rows[i].includes("url= -->")){

                    let url = rows[i].substring(
                        rows[i].indexOf("name=") + 5, 
                        rows[i].lastIndexOf(", price")
                    ) + "\n";

                    fs.appendFile('url-errors.txt', url, function (err) {
                        if (err) throw err;
                    });
                }
            }
        }
    });
}

errors();

