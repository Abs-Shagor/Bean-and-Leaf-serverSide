const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config()

// Connecting mongodb securely with the help of dotenv
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@userhandling.g6xehje.mongodb.net/?retryWrites=true&w=majority&appName=userHandling`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");

    // create a database with a name like “myDB”. After that make a collection inside it
    // and CRUD(Create, Read, Update, Delete) data into the collection.
    const coffeeHouseDB = client.db('coffeeHouseDB');
    const myCollection = coffeeHouseDB.collection('AllCoffees');

    // creating/posting/inserting data
    app.post('/addcoffee', async (req, res) => {
      const coffeeData = req.body;
      const result = await myCollection.insertOne(coffeeData);
      res.send(result);
    })
    // Read/get/find the data
    app.get('/coffees', async (req, res) => {
      const result = await myCollection.find().toArray();
      res.send(result);
    })
    // Read/get/find single data
    app.get('/coffees/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await myCollection.findOne(query);
      res.send(result);
    })
    // Delete a coffee
    app.delete('/coffees/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await myCollection.deleteOne(query);
      res.send(result);
    })
    // Update(PUT) a coffee details
    app.put('/coffees/:id', async (req, res) => {
      const coffee = req.body;
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const updatedData = {
        $set: {
          name: coffee.name,
          price: coffee.price,
          category: coffee.category,
          chef: coffee.chef,
          taste: coffee.taste,
          details: coffee.details,
          photo: coffee.photo,
          
        }
      }
      const options = { upsert: true }; // inert the updatedData if no data match with the query
      const result = await myCollection.updateOne(query, updatedData, options);
      res.send(result);
    })


  } finally {
    // ....
  }
}
run().catch(console.dir);

app.get('/', (re, res) => {
  res.send('Hello from server side!!!')
})
app.listen(port, () => {
  console.log(`The server is running on port: ${port}`);
});
