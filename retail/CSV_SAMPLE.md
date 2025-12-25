# Sample CSV Format for Product Upload

## Retail Shop
```csv
name,price,stock,category,brand,size,color
T-Shirt,299,50,Clothing,Nike,M,Blue
Jeans,1299,30,Clothing,Levis,32,Black
Sneakers,2499,20,Footwear,Adidas,9,White
```

## General Store
```csv
name,price,stock,category,unit,expiryDate
Rice,50,100,Groceries,kg,2025-12-31
Sugar,45,80,Groceries,kg,2025-06-30
Oil,150,50,Groceries,liter,2025-09-15
```

## Fancy/Gift Store
```csv
name,price,stock,category,occasion,material,giftWrap
Birthday Card,50,200,Cards,Birthday,Paper,Yes
Teddy Bear,599,30,Toys,Birthday,Plush,Yes
Photo Frame,399,40,Decor,Anniversary,Wood,No
```

## Instructions

1. Create a CSV file with the appropriate headers for your shop type
2. Fill in product data row by row
3. Save the file with `.csv` extension
4. In the Products page, click "Import CSV"
5. Select your CSV file
6. Products will be automatically imported

**Note**: The `name`, `price`, and `stock` fields are required for all shop types.
