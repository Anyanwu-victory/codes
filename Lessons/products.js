const PORT  = 3000;

const products = []


app.post('/api/products', (req, res) => {
    const {name, price, description, size, color, quantity} = req.body;
    if (!name || !price ) {
        return res.status(400).json({ error: 'Name and price are required'});

    }
    else {
        const newProduct = { id: products.length + 1, name, price, description, size, color, quantity };
        products.push(newProduct);
        res.status(201).json({ message: 'Product created successfully', product: newProduct });
    }
});

app.get('/api/products', (req, res) => {    
    res.json({ products });
});