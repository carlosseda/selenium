const dotenv = require('dotenv').config();
const { Configuration, OpenAIApi } = require('openai');

module.exports.getAnswer = async function getAnswer(prompt) {

    const configuration = new Configuration({
        apiKey:  process.env.OPENAI_API_KEY,
    });

    const openai = new OpenAIApi(configuration);

    const openAPICall = openai.createCompletion({
        model: "text-davinci-002",
        prompt: prompt,
        temperature: 0.6,
        max_tokens: 150,
    })
    .then(response => {
        return `${response.data.choices[0].text}`
    })
    .catch(error => {
        if (error.response) {
            console.log(error.response.status);
            console.log(error.response.data);
        }
    })
    
    return await openAPICall;
}


