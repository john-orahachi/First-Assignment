const express = require('express');
const multer = require('multer');


const app = express();


const PORT = 40;


let products = [];


app.use(express.json());

const imageExtensions = {
    'image/jpeg' : '.jpg',
    'image/png' : '.png',
    'image/webp' : '.webp', 
    'image/gif' : '.gif'
};
const upload = multer({
    storage: multer.memoryStorage(),
    limits : {fileSize: 5 * 1024 * 1024},
    fileFilter: (req, file, callback) => {
        if(!imageExtensions[file.mimetype]){
            const error = new Error("Upload a JPEG, PNG, WebP, or GIF image.");
            error.code = "INVALID_IMAGE_TYPE";
            return callback(error);
        }
        callback(null, true);
    },
});
// routes

app.post('/api/add', upload.single('image'), async (req, res) => {
    const {
        name: rawName,
        version: rawVersion,
        id: rawId,
      } = req.body ?? {};
      
      if (
        (typeof rawId !== "string" && typeof rawId !== "number") ||
        String(rawId).trim() === ""
      ) {
        return res.status(400).json({ message: "Enter a valid product ID." });
      }
      
      const id = String(rawId).trim();
      
      if (products.some(product => String(product.id).trim() === id)) {
        return res.status(400).json({ message: "ID already exists." });
      }
      
      if (typeof rawName !== "string" || rawName.trim() === "") {
        return res.status(400).json({ message: "Enter a valid product name." });
      }
      
      if (typeof rawVersion !== "string" || rawVersion.trim() === "") {
        return res.status(400).json({ message: "Enter a valid version." });
      }
      
      const name = rawName.trim();
      const version = rawVersion.trim();
    const image = req.file 
        ? `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
        : null;

    const product = {name: name.trim(), version : String(version).trim(), id, image};
    products.push(product);
   return res.status(201).json({message: 'Product added successfully', product});
});
        

app.put("/api/update", upload.single("image"), (req, res) => {
    const rawId = req.body?.id;
  
    if (
      (typeof rawId !== "string" && typeof rawId !== "number") ||
      String(rawId).trim() === ""
    ) {
      return res.status(400).json({ message: "Enter a valid product ID." });
    }
  
    const id = String(rawId).trim();
    const rawName = req.body?.name;
    const rawVersion = req.body?.version;
  
    if (rawName !== undefined && typeof rawName !== "string") {
      return res.status(400).json({ message: "Product name must be text." });
    }
  
    if (rawVersion !== undefined && typeof rawVersion !== "string") {
      return res.status(400).json({ message: "Version must be text." });
    }
  
    const name = typeof rawName === "string" ? rawName.trim() : "";
    const version = typeof rawVersion === "string" ? rawVersion.trim() : "";
  
    if (!name && !version && !req.file) {
      return res.status(400).json({
        message: "Provide a non-empty name, version, or image to update.",
      });
    }
  
    const productIndex = products.findIndex(
      product => String(product.id).trim() === id
    );
  
    if (productIndex === -1) {
      return res.status(404).json({ message: "Product not found." });
    }
  
    if (name) {
      products[productIndex].name = name;
    }
  
    if (version) {
      products[productIndex].version = version;
    }
  
    if (req.file) {
      products[productIndex].image =
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }
  
    return res.status(200).json({ message: "Product updated successfully." });
  });

app.delete('/api/delete', (req, res) => {
    const rawId = req.body?.id;
    if((typeof rawId !== 'string' && typeof rawId !== 'number') || String(rawId).trim() === ''){
       return res.status(400).json({message: "Enter a valid product ID"});
        
    }

    const id = String(rawId).trim();
    
    const productExists = products.some(product => String(product.id).trim() === id);
    if(!productExists){
       return res.status(404).json({message: "Product not found."});
    }
    products = products.filter(product => (product.id).trim() !== id);
   return res.status(200).json({message: 'Product deleted successfully.'});
});

app.get('/api/allProducts', (req, res)=>{
    return res.status(200).json({ products });
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
      return next(error);
    }
  
    if (error instanceof multer.MulterError) {
      const isTooLarge = error.code === "LIMIT_FILE_SIZE";
  
      return res.status(isTooLarge ? 413 : 400).json({
        message: isTooLarge
          ? "Image must be 5 MB or smaller."
          : error.message,
      });
    }
  
    if (error.code === "INVALID_IMAGE_TYPE") {
      return res.status(400).json({ message: error.message });
    }
  
    console.error(error);
    return res.status(500).json({
      message: "The upload could not be processed.",
    });
  });

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
