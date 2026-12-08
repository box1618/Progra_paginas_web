import User from "./User.ts";
import Product from "./Product.ts";
import Category from "./Category.ts";
import Offer from "./Offer.ts";

// Category.hasMany(Product, {foreignKey:'categoryId'});
// Product.belongsTo(Category, {foreignKey: 'categoryId'})

 
export {User, Product, Category, Offer};

//solo se corrgio el export de los modelos, se agrego el modelo de 
// offers para que pueda ser usado en el backend y frontend