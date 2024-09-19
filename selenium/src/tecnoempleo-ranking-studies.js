const fs = require('fs/promises');

const synonyms = {
  ".net-core": ".net",
  "net-core": ".net",
  "vb-net": "vb.net",
  "vb6": "vb.net",
  "reactjs": "react",
  "react.js": "react",
  "typescript-": "typescript",
  "nodejs": "node",
  "node-js": "node",
  "node.js": "node",
  "node.js.": "node",
  "sql-python": "python",
  "sqlserver": "sql-server",
  "microsoft-office 365": "office-365",
  "office-m365": "office-365",
  "visual-basic": "vb.net",
  "mvc4": "mvc",
  "sap-co": "sap",
  "sap-ps": "sap",
  "sap-fi": "sap",
  "sap-hcm": "sap",
  "sap-ariba": "sap",
  "sap-ewm": "sap",
  "sap-successfactors": "sap",
  "sap-mm": "sap",
  "sap-py": "sap",
  "sap-sd": "sap",
  "sap-is u": "sap",
  "sap-s/4hana": "sap",
  "sap-wm": "sap",
  "react-native": "react",
  "asp-.net": ".net",
  "asp.net": ".net",
  "apirest": "api",
  "api-rest": "api",
  "rest-api": "rest",
  "graphql": "api",
  "mlops": "machine-learning",
  "big-data": "data",
  "data-science": "data",
  "sql-db2": "db2",
  "db2-sto": "db2"
};

const unifyTechnologies = (data, synonyms) => {
  const unifiedData = {};

  for (const [key, value] of Object.entries(data)) {
    const unifiedKey = synonyms[key] || key;

    if (unifiedData[unifiedKey]) {
      unifiedData[unifiedKey] += value;
    } else {
      unifiedData[unifiedKey] = value;
    }
  }

  return unifiedData;
};

async function example() {
  const data = await fs.readFile('tecnoempleo.json', 'utf-8');
  const offers = JSON.parse(data);

  let ranking = offers.reduce((acc, offer) => {
    if(offer.tecnologias.includes('javascript')) {
      const nivelProfesional = offer.formacionMinima ? offer.formacionMinima.toLowerCase().trim() : 'noEspecificado';
      if (!acc[nivelProfesional]) {
        acc[nivelProfesional] = 1;
      } else {
        acc[nivelProfesional]++;
      }
    }
    
    return acc;
  }, {});

  ranking = unifyTechnologies(ranking, synonyms);

  const rankingArray = Object.entries(ranking);
  rankingArray.sort((a, b) => b[1] - a[1]);
  ranking = Object.fromEntries(rankingArray);

  await fs.writeFile('tecnoempleo-ranking-studies.json', JSON.stringify(ranking, null, 2));
}

example();
