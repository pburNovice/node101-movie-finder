require('dotenv').config();

const express = require('express');
const morgan = require('morgan');
const axios = require('axios');


const app = express();
app.use(morgan('dev'));
// When making calls to the OMDB API make sure to append the '&apikey=8730e0e' parameter

//Cache is here:
const cache ={};

//route starts here:
app.get('/', async (request, res) => {
    const query = request.query;
        if(Object.keys(query).length === 0){
        return res.status(400).json({ error: "No query parameters provided"});
    }

//cache goes here:
const cacheKey = JSON.stringify(query);
    if (cache[cacheKey]) {
        console.log("Returning cached data");
        return res.json(cache[cacheKey].data);
    }

// OMDb grabs the api key and creates a url for the api key the search parameters.
// OMDb goes here:
    const API_KEY = process.env.OMDB_API_KEY;
    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&${new URLSearchParams(query)}`;
        console.log("URL:",url);

// axios makes the request from the OMDb and goes right after it:
try {
    const response = await axios.get(url);
     cache[cacheKey] = {
        data : response.data
     };
    return res.json(response.data);
}   
catch (error) {
    return res.status(500).json({error :"Failed to fetch from OMDb"});
}

});
module.exports = app;