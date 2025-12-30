const express = require('express');
const { MongoClient, ServerApiVersion } = require('mongodb');

const app = express();
const port = 3000;

app.use(express.json());

let usersCollection;

// MongoDB Atlas connection
const uri = "mongodb+srv://rubinsam10_db_user:sam123@sam.fwycw6w.mongodb.net/?appName=sam";
const client = new MongoClient(uri, {
  serverApi: { version: ServerApiVersion.v1, strict: true, deprecationErrors: true }
});

// Connect MongoDB
async function connectMongo() {
  try {
    await client.connect();
    const db = client.db("loc");
    usersCollection = db.collection("users");
    console.log("Connected to MongoDB!");
  } catch (err) {
    console.error("MongoDB connection error:", err);
  }
}
connectMongo();

// ===== REST API routes =====

// POST - create user
app.post('/api/users', async (req, res) => {
    if (!usersCollection) return res.status(500).send("MongoDB not connected yet");
    try {
        const result = await usersCollection.insertOne(req.body);
         console.log(req.body)
        res.status(201).json({ message: "User created successfully", result });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// GET - all users
app.get('/api/users', async (req, res) => {
    if (!usersCollection) return res.status(500).send("MongoDB not connected yet");
    try {
        const users = await usersCollection.find({}).toArray();
        res.status(200).json(users);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// GET - single user by name
app.get('/api/users/:name', async (req, res) => {
    if (!usersCollection) return res.status(500).send("MongoDB not connected yet");
    try {
        const user = await usersCollection.findOne({ name: req.params.name });
        if (!user) return res.status(404).send("User not found");
        console.log(user)
        res.status(200).json(user);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// PUT - update user by name
app.put('/api/users/:name', async (req, res) => {
    if (!usersCollection) return res.status(500).send("MongoDB not connected yet");
    try {
        const result = await usersCollection.updateOne(
          { name: req.params.name },
          { $set: req.body },
          { upsert: true }
        );
        res.status(200).json({ message: "User updated successfully", result });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// DELETE - delete user by name
app.delete('/api/users/:name', async (req, res) => {
    if (!usersCollection) return res.status(500).send("MongoDB not connected yet");
    try {
        const result = await usersCollection.deleteOne({ name: req.params.name });
        res.status(200).json({ message: "User deleted successfully", result });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log(`POST   -> http://localhost:${port}/api/users`);
  console.log(`GET    -> http://localhost:${port}/api/users`);
  console.log(`GET    -> http://localhost:${port}/api/users/:name`);
  console.log(`PUT    -> http://localhost:${port}/api/users/:name`);
  console.log(`DELETE -> http://localhost:${port}/api/users/:name`);
});
