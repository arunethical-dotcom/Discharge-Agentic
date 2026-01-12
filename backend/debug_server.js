
import express from 'express';
console.log('Express imported');
const app = express();
console.log('App created');

app.get('/', (req, res) => res.send('ok'));

const PORT = 5001;
app.listen(PORT, () => {
    console.log(`Debug server running on port ${PORT}`);
});
